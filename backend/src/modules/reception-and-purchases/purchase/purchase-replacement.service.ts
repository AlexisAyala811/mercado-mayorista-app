import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';

import { AuditService } from '../../../shared/audit/audit.service.js';
import type { SessionIdentity } from '../../identity/application/ports/session-identity-reader.js';
import { WeighingUseCases } from '../reception/application/weighing-use-cases.js';
import { ReceptionEntity } from '../reception/entities/reception.entity.js';
import { ManagerWeighingUnitOfWork } from '../reception/infrastructure/postgres-weighing.js';
import { ReceptionService } from '../reception/reception.service.js';
import { PurchaseSettlementEntity } from './entities/purchase-settlement.entity.js';
import type { ReplacePurchaseDto } from './http/replace-purchase.dto.js';
import { PurchaseService } from './purchase.service.js';

// Spec 031 (CL-31-24): editing a purchase in Anote replaces it. In one
// transaction the original purchase is voided with its reason and the
// corrected one is recorded (reception, sacks, closed weighing and
// settlement), so no fact is erased and nothing is left half done.
@Injectable()
export class PurchaseReplacementService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
    private readonly receptions: ReceptionService,
    private readonly purchases: PurchaseService,
  ) {}

  replace(identity: SessionIdentity, id: string, input: ReplacePurchaseDto) {
    const codes = [
      input.voidOperationId,
      input.reception.clientOperationId,
      ...input.sacks.map((sack) => sack.clientOperationId),
      input.closeOperationId,
      input.settlement.clientOperationId,
    ];
    if (new Set(codes).size !== codes.length)
      throw new UnprocessableEntityException(
        'Cada paso de la corrección necesita un código distinto.',
      );
    return this.dataSource.transaction(async (manager) => {
      await manager.query(
        'SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))',
        [identity.businessId, `replace:${id}`],
      );
      const original = await manager
        .getRepository(PurchaseSettlementEntity)
        .findOne({ where: { businessId: identity.businessId, id } });
      if (!original) throw new NotFoundException('Compra no encontrada.');
      const repeated = original.voidOperationId === input.voidOperationId;

      await this.purchases.voidWith(manager, identity, id, {
        clientOperationId: input.voidOperationId,
        expectedPurchaseVersion: input.expectedPurchaseVersion,
        expectedReceptionVersion: input.expectedReceptionVersion,
        reason: input.reason,
      });
      const reception = await this.receptions.createWith(
        manager,
        identity,
        input.reception,
      );
      const weighing = new WeighingUseCases(
        new ManagerWeighingUnitOfWork(manager, this.audit),
      );
      for (const sack of input.sacks) {
        await weighing.register.execute(
          identity,
          reception.id,
          Object.assign({}, sack, {
            expectedReceptionVersion: await version(manager, reception.id),
          }),
        );
      }
      await weighing.close.execute(identity, reception.id, {
        clientOperationId: input.closeOperationId,
        expectedReceptionVersion: await version(manager, reception.id),
      });
      const settlement = await this.purchases.settleWith(
        manager,
        identity,
        reception.id,
        Object.assign({}, input.settlement, {
          expectedReceptionVersion: await version(manager, reception.id),
        }),
      );
      if (!repeated) {
        await this.audit.record(manager, {
          action: 'purchase.replaced',
          actorUserId: identity.userId,
          businessId: identity.businessId,
          details: {
            reason: input.reason,
            replacementSettlementId: settlement.id,
          },
          resourceId: original.id,
          resourceType: 'purchase-settlement',
        });
      }
      return settlement;
    });
  }
}

async function version(manager: EntityManager, receptionId: string) {
  const reception = await manager
    .getRepository(ReceptionEntity)
    .findOneByOrFail({ id: receptionId });
  return reception.version;
}

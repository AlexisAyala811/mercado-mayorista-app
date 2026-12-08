import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AccountEntity } from '../../accounts/entities/account.entity.js';
import { AccountInstallmentEntity } from '../../accounts/entities/account-installment.entity.js';
import { CashMovementEntity } from '../../accounts/entities/cash-movement.entity.js';
import { AuditModule } from '../../../shared/audit/audit.module.js';
import { IdentityModule } from '../../identity/identity.module.js';
import { InventoryLotEntity } from '../../../retired/inventory/entities/inventory-lot.entity.js';
import { InventoryMovementEntity } from '../../../retired/inventory/entities/inventory-movement.entity.js';
import { InventoryLotValuationEntity } from '../../../retired/inventory/entities/inventory-lot-valuation.entity.js';
import { ReceptionEntity } from '../reception/entities/reception.entity.js';
import { ReceptionSackEntity } from '../reception/entities/reception-sack.entity.js';
import { PurchaseSettlementLotEntity } from './entities/purchase-settlement-lot.entity.js';
import { PurchaseSettlementEntity } from './entities/purchase-settlement.entity.js';
import { PurchaseController } from './purchase.controller.js';
import { ReceptionModule } from '../reception/reception.module.js';
import { PurchaseReplacementService } from './purchase-replacement.service.js';
import { PurchaseService } from './purchase.service.js';

@Module({
  controllers: [PurchaseController],
  imports: [
    AuditModule,
    IdentityModule,
    ReceptionModule,
    TypeOrmModule.forFeature([
      PurchaseSettlementEntity,
      PurchaseSettlementLotEntity,
      ReceptionEntity,
      ReceptionSackEntity,
      InventoryLotEntity,
      InventoryMovementEntity,
      InventoryLotValuationEntity,
      AccountEntity,
      AccountInstallmentEntity,
      CashMovementEntity,
    ]),
  ],
  providers: [PurchaseService, PurchaseReplacementService],
})
export class PurchaseModule {}

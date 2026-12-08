import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import request from 'supertest';
import type { DataSource } from 'typeorm';

import { configureHttpApplication } from '../src/configure-http-application.js';
import { AuditEventEntity } from '../src/shared/audit/audit-event.entity.js';
import { DelegationEntity } from '../src/modules/identity/entities/delegation.entity.js';
import { BusinessEntity } from '../src/modules/identity/entities/business.entity.js';
import { UserEntity, UserRole } from '../src/modules/identity/entities/user.entity.js';
import { PasswordHasher } from '../src/modules/identity/security/password-hasher.js';
import { PurchaseSettlementEntity } from '../src/modules/reception-and-purchases/purchase/entities/purchase-settlement.entity.js';
import { ReceptionEntity } from '../src/modules/reception-and-purchases/reception/entities/reception.entity.js';
import { ReceptionSackEntity } from '../src/modules/reception-and-purchases/reception/entities/reception-sack.entity.js';

// Spec 031 (CL-31-24): editing a purchase in Anote replaces it. In one
// transaction the original is voided with its reason and the corrected
// reception, sacks, weighing and settlement are recorded; a retry answers the
// same settlement and a failing step leaves the original untouched.
describe('Purchase replacement (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  let owner: string;
  let assistant: string;
  let providerId: string;
  let canchan: string;
  let primera: string;
  let segunda: string;
  const password = `Strong-${randomUUID()}`;
  const prefix = `preplace-${randomUUID()}`;

  const http = () => request(app.getHttpServer());
  const post = (token: string, path: string, body: object) =>
    http().post(path).set('Authorization', `Bearer ${token}`).send(body);
  const receivedOn = '2026-11-30';

  async function purchase() {
    const reception = (
      await post(owner, '/api/v1/receptions', {
        clientOperationId: randomUUID(),
        expectedVarietyIds: [canchan],
        providerId,
        receivedOn,
      }).expect(201)
    ).body as { id: string; version: number };
    let version = reception.version;
    for (const grossWeightKg of ['105', '108', '103']) {
      await post(owner, `/api/v1/receptions/${reception.id}/sacks`, {
        clientOperationId: randomUUID(),
        expectedReceptionVersion: version,
        grossWeightKg,
        qualityId: primera,
        tareKg: '0',
        varietyId: canchan,
      }).expect(201);
      version += 1;
    }
    const closed = (
      await post(owner, `/api/v1/receptions/${reception.id}/close-weighing`, {
        clientOperationId: randomUUID(),
        expectedReceptionVersion: version,
      }).expect(201)
    ).body as { version: number };
    const settlement = (
      await post(owner, `/api/v1/purchases/receptions/${reception.id}/settlement`, {
        advancesCents: 0,
        clientOperationId: randomUUID(),
        discountsCents: 0,
        expectedReceptionVersion: closed.version,
        installments: [],
        lots: [{ priceBasis: 'kilogram', qualityId: primera, unitPriceCents: 500, varietyId: canchan }],
        paymentMode: 'cash',
      }).expect(201)
    ).body as { id: string; version: number };
    const settled = await dataSource.getRepository(ReceptionEntity).findOneByOrFail({ id: reception.id });
    return { receptionVersion: settled.version, settlement };
  }

  function replacement(original: Awaited<ReturnType<typeof purchase>>) {
    return {
      closeOperationId: randomUUID(),
      expectedPurchaseVersion: original.settlement.version,
      expectedReceptionVersion: original.receptionVersion,
      reason: 'Una calidad estaba mal',
      reception: { clientOperationId: randomUUID(), expectedVarietyIds: [canchan], providerId, receivedOn },
      sacks: [
        { clientOperationId: randomUUID(), grossWeightKg: '105', qualityId: primera, tareKg: '0', varietyId: canchan },
        { clientOperationId: randomUUID(), grossWeightKg: '108', qualityId: segunda, tareKg: '0', varietyId: canchan },
        { clientOperationId: randomUUID(), grossWeightKg: '103', qualityId: primera, tareKg: '0', varietyId: canchan },
      ],
      settlement: {
        advancesCents: 0,
        clientOperationId: randomUUID(),
        discountsCents: 0,
        installments: [],
        lots: [
          { priceBasis: 'kilogram', qualityId: primera, unitPriceCents: 500, varietyId: canchan },
          { priceBasis: 'kilogram', qualityId: segunda, unitPriceCents: 400, varietyId: canchan },
        ],
        paymentMode: 'cash',
      },
      voidOperationId: randomUUID(),
    };
  }

  beforeAll(async () => {
    dataSource = (await import('../src/platform/database/data-source.js')).default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });
    const hash = await new PasswordHasher().hash(password);
    const business = await dataSource
      .getRepository(BusinessEntity)
      .save(dataSource.getRepository(BusinessEntity).create({ displayName: 'Reemplazo compra', isActive: true }));
    const users = dataSource.getRepository(UserEntity);
    for (const [suffix, role] of [
      ['owner', UserRole.Wholesaler],
      ['assistant', UserRole.Assistant],
    ] as const)
      await users.save(
        users.create({ businessId: business.id, isActive: true, passwordHash: hash, role, username: `${prefix}-${suffix}` }),
      );
    // The Encargado signs in only with a current delegation.
    const [ownerUser, assistantUser] = await Promise.all(
      ['owner', 'assistant'].map((suffix) => users.findOneByOrFail({ username: `${prefix}-${suffix}` })),
    );
    await dataSource.getRepository(DelegationEntity).save({
      assistantUserId: assistantUser!.id,
      authorizedByUserId: ownerUser!.id,
      businessId: business.id,
      expiresAt: new Date(Date.now() + 3_600_000),
      reason: 'Prueba E2E de corrección',
      revokedAt: null,
      startsAt: new Date(Date.now() - 60_000),
    });
    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();
    const login = async (suffix: string) =>
      (
        (await http().post('/api/v1/auth/sessions').send({ password, username: `${prefix}-${suffix}` }).expect(201))
          .body as { accessToken: string }
      ).accessToken;
    owner = await login('owner');
    assistant = await login('assistant');
    providerId = (await post(owner, '/api/v1/catalog/providers', { name: `Miguel ${prefix}` }).expect(201)).body.id;
    canchan = (await post(owner, '/api/v1/catalog/varieties', { name: `Canchán ${prefix}` }).expect(201)).body.id;
    primera = (await post(owner, '/api/v1/catalog/qualities', { name: `Primera ${prefix}` }).expect(201)).body.id;
    segunda = (await post(owner, '/api/v1/catalog/qualities', { name: `Segunda ${prefix}` }).expect(201)).body.id;
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('voids the original and records the corrected purchase with its sacks and lots', async () => {
    const original = await purchase();
    const body = replacement(original);

    const created = (await post(owner, `/api/v1/purchases/${original.settlement.id}/replace`, body).expect(201))
      .body as { id: string; grossAmountCents: string; receptionId: string };
    const repeated = (await post(owner, `/api/v1/purchases/${original.settlement.id}/replace`, body).expect(201))
      .body as { id: string };

    expect(repeated.id).toBe(created.id);
    expect(created.grossAmountCents).toBe('147200');
    const settlements = dataSource.getRepository(PurchaseSettlementEntity);
    expect((await settlements.findOneByOrFail({ id: original.settlement.id })).state).toBe('voided');
    const sacks = await dataSource
      .getRepository(ReceptionSackEntity)
      .find({ order: { sequence: 'ASC' }, where: { receptionId: created.receptionId } });
    expect(sacks.map((sack) => [sack.sequence, sack.netWeightKg, sack.qualityId])).toEqual([
      [1, '105.000', primera],
      [2, '108.000', segunda],
      [3, '103.000', primera],
    ]);
    const reception = await dataSource.getRepository(ReceptionEntity).findOneByOrFail({ id: created.receptionId });
    expect(reception).toMatchObject({ receivedOn, state: 'settled' });
    const audit = await dataSource
      .getRepository(AuditEventEntity)
      .find({ where: { action: 'purchase.replaced', resourceId: original.settlement.id } });
    expect(audit).toHaveLength(1);
    expect(audit[0]!.details).toMatchObject({ replacementSettlementId: created.id });
  });

  it('leaves the original untouched when a step fails and refuses other roles', async () => {
    const original = await purchase();
    const body = replacement(original);
    await post(assistant, `/api/v1/purchases/${original.settlement.id}/replace`, body).expect(403);
    // A lot without its sacks makes the settlement fail after the void.
    const failing = { ...body, settlement: { ...body.settlement, lots: [body.settlement.lots[0]] } };
    await post(owner, `/api/v1/purchases/${original.settlement.id}/replace`, failing).expect((response) => {
      expect(response.status).toBeGreaterThanOrEqual(400);
    });
    const kept = await dataSource.getRepository(PurchaseSettlementEntity).findOneByOrFail({ id: original.settlement.id });
    expect(kept.state).toBe('confirmed');
    const orphan = await dataSource
      .getRepository(ReceptionEntity)
      .count({ where: { clientOperationId: body.reception.clientOperationId } });
    expect(orphan).toBe(0);
    await post(owner, `/api/v1/purchases/${original.settlement.id}/replace`, { ...body, closeOperationId: body.voidOperationId }).expect(422);
  });
});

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
import { SaleEntity } from '../src/modules/sales/entities/sale.entity.js';

// Spec 031 (CL-31-24): editing a sale in Anote replaces it. The original is
// voided with its reason and the corrected sale keeps the original date, in
// one transaction; a retry answers the same sale.
describe('Sale replacement (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  let owner: string;
  let assistant: string;
  let outsider: string;
  let buyerId: string;
  let varietyId: string;
  const password = `Strong-${randomUUID()}`;
  const prefix = `replace-${randomUUID()}`;

  const http = () => request(app.getHttpServer());
  const get = (token: string, path: string) =>
    http().get(path).set('Authorization', `Bearer ${token}`);
  const post = (token: string, path: string, body: object) =>
    http().post(path).set('Authorization', `Bearer ${token}`).send(body);
  const saleBody = (sacks: number, unitPriceCents: number) => ({
    buyerId,
    clientOperationId: randomUUID(),
    destinationDepartment: 'Lima',
    discountsCents: 0,
    freightIncludedInTotal: false,
    installments: [],
    lines: [
      { priceBasis: 'sack', sacks, unitPriceCents, varietyId, weightKg: String(sacks * 50) },
    ],
    paymentMode: 'cash',
  });

  beforeAll(async () => {
    dataSource = (await import('../src/platform/database/data-source.js')).default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });
    const hash = await new PasswordHasher().hash(password);
    const businesses = dataSource.getRepository(BusinessEntity);
    const users = dataSource.getRepository(UserEntity);
    const mine = await businesses.save(businesses.create({ displayName: 'Reemplazo A', isActive: true }));
    const other = await businesses.save(businesses.create({ displayName: 'Reemplazo B', isActive: true }));
    for (const [businessId, suffix, role] of [
      [mine.id, 'owner', UserRole.Wholesaler],
      [mine.id, 'assistant', UserRole.Assistant],
      [other.id, 'outsider', UserRole.Wholesaler],
    ] as const)
      await users.save(
        users.create({ businessId, isActive: true, passwordHash: hash, role, username: `${prefix}-${suffix}` }),
      );
    // The Encargado signs in only with a current delegation.
    const [ownerUser, assistantUser] = await Promise.all(
      ['owner', 'assistant'].map((suffix) => users.findOneByOrFail({ username: `${prefix}-${suffix}` })),
    );
    await dataSource.getRepository(DelegationEntity).save({
      assistantUserId: assistantUser!.id,
      authorizedByUserId: ownerUser!.id,
      businessId: mine.id,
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
    outsider = await login('outsider');
    buyerId = (await post(owner, '/api/v1/catalog/buyers', { name: 'Comprador reemplazo' }).expect(201)).body.id;
    varietyId = (await post(owner, '/api/v1/catalog/varieties', { name: `Canchán ${prefix}` }).expect(201)).body.id;
  });

  afterAll(async () => {
    if (app) await app.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('voids the original and records the corrected sale with the original date', async () => {
    const original = (await post(owner, '/api/v1/sales', saleBody(2, 10000)).expect(201)).body as SaleEntity;
    const earlier = new Date('2026-11-30T15:00:00Z');
    await dataSource.getRepository(SaleEntity).update({ id: original.id }, { createdAt: earlier });
    const replacement = {
      ...saleBody(3, 12000),
      expectedSaleVersion: original.version,
      reason: 'Se corrigió el número de sacos',
      voidOperationId: randomUUID(),
    };

    const created = (await post(owner, `/api/v1/sales/${original.id}/replace`, replacement).expect(201))
      .body as SaleEntity;
    const repeated = (await post(owner, `/api/v1/sales/${original.id}/replace`, replacement).expect(201))
      .body as SaleEntity;

    expect(repeated.id).toBe(created.id);
    expect(created.id).not.toBe(original.id);
    expect(created.totalAmountCents).toBe('36000');
    const voided = (await get(owner, `/api/v1/sales/${original.id}`).expect(200)).body as { sale: SaleEntity };
    expect(voided.sale.state).toBe('voided');
    const stored = await dataSource.getRepository(SaleEntity).findOneByOrFail({ id: created.id });
    expect(stored.createdAt.toISOString()).toBe(earlier.toISOString());
    const audit = await dataSource
      .getRepository(AuditEventEntity)
      .find({ where: { action: 'sale.replaced', resourceId: original.id } });
    expect(audit).toHaveLength(1);
    expect(audit[0]!.details).toMatchObject({ replacementSaleId: created.id });
  });

  it('rejects a reused code with other data, a stale version and other roles or businesses', async () => {
    const original = (await post(owner, '/api/v1/sales', saleBody(1, 10000)).expect(201)).body as SaleEntity;
    const replacement = {
      ...saleBody(2, 10000),
      expectedSaleVersion: original.version,
      reason: 'Corrección',
      voidOperationId: randomUUID(),
    };
    await post(assistant, `/api/v1/sales/${original.id}/replace`, replacement).expect(403);
    await post(outsider, `/api/v1/sales/${original.id}/replace`, replacement).expect(404);
    await post(owner, `/api/v1/sales/${original.id}/replace`, { ...replacement, expectedSaleVersion: original.version + 5 }).expect(409);
    await post(owner, `/api/v1/sales/${original.id}/replace`, replacement).expect(201);
    await post(owner, `/api/v1/sales/${original.id}/replace`, { ...replacement, lines: saleBody(4, 10000).lines }).expect(409);
    const stillOne = await dataSource
      .getRepository(SaleEntity)
      .count({ where: { clientOperationId: replacement.clientOperationId } });
    expect(stillOne).toBe(1);
  });
});

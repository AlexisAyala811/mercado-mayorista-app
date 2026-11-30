import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import request from 'supertest';
import type { DataSource } from 'typeorm';

import { configureHttpApplication } from '../src/configure-http-application.js';
import { BusinessEntity } from '../src/modules/identity/entities/business.entity.js';
import { UserEntity, UserRole } from '../src/modules/identity/entities/user.entity.js';
import { PasswordHasher } from '../src/modules/identity/security/password-hasher.js';

// Spec 028 on PostgreSQL: what the full review of the app found in the server.
// Purchase report by variety priced from the settlement lots, alerts with a
// civil due date and the counterparty name, the reason of a voided sale in its
// detail, and the responsible username in the audit.
describe('Review fixes (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  const username = `rv-${randomUUID()}`.slice(0, 40);
  const password = `Strong-${randomUUID()}`;
  let token = '';
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date());

  const http = () => request(app.getHttpServer());
  const post = (path: string, body: object) =>
    http().post(`/api/v1${path}`).set('Authorization', `Bearer ${token}`).send(body);
  const get = (path: string) =>
    http().get(`/api/v1${path}`).set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    dataSource = (await import('../src/platform/database/data-source.js')).default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });
    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();
    const business = await dataSource.getRepository(BusinessEntity).save({ displayName: 'Revisión', isActive: true });
    await dataSource.getRepository(UserEntity).save({
      businessId: business.id,
      isActive: true,
      passwordHash: await new PasswordHasher().hash(password),
      role: UserRole.Wholesaler,
      username,
    });
    token = (await http().post('/api/v1/auth/sessions').send({ password, username }).expect(201)).body.accessToken as string;
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('prices purchases by variety, lists alerts with names and dates, keeps the void reason and names the actor', async () => {
    const variety = (await post('/catalog/varieties', { name: `Canchán ${username}` }).expect(201)).body.id as string;
    const provider = (await post('/catalog/providers', { name: `Proveedor ${username}` }).expect(201)).body as { id: string; name: string };
    const buyer = (await post('/catalog/buyers', { name: `Comprador ${username}`, creditLimitCents: 10_000_000 }).expect(201)).body as { id: string; name: string };

    // Two sacks of 50 kg net, settled on credit at S/ 1.30 per kg = S/ 130.00.
    const reception = (await post('/receptions', {
      clientOperationId: randomUUID(), driverName: 'Conductor', expectedVarietyIds: [variety], providerId: provider.id, receivedOn: today,
    }).expect(201)).body as { id: string; version: number };
    let version = reception.version;
    for (let index = 0; index < 2; index++) {
      const added = (await post(`/receptions/${reception.id}/sacks`, {
        clientOperationId: randomUUID(), expectedReceptionVersion: version, grossWeightKg: '51', tareKg: '1', varietyId: variety,
      }).expect(201)).body as { version?: number; reception?: { version: number } };
      version = added.version ?? added.reception?.version ?? version + 1;
    }
    const closed = (await post(`/receptions/${reception.id}/close-weighing`, { clientOperationId: randomUUID(), expectedReceptionVersion: version }).expect(201)).body as { version: number };
    await post(`/purchases/receptions/${reception.id}/settlement`, {
      advancesCents: 0, clientOperationId: randomUUID(), discountsCents: 0, expectedReceptionVersion: closed.version,
      installments: [{ amountCents: 13_000, dueOn: '2020-01-15' }],
      lots: [{ priceBasis: 'kilogram', qualityId: null, unitPriceCents: 130, varietyId: variety }],
      paymentMode: 'credit',
    }).expect(201);

    const varieties = (await get(`/reports/rows?operation=purchase&from=${today}&to=${today}&report=variety`).expect(200)).body as { items: { id: string; subtotal: string | null; sacks: string }[] };
    expect(varieties.items.find((row) => row.id === variety)).toMatchObject({ sacks: '2', subtotal: '13000' });

    const alerts = (await get(`/reports/alerts?asOf=${today}&through=${today}`).expect(200)).body as { accountAlerts: { dueOn: string; counterpartyName: string | null; status: string }[] };
    expect(alerts.accountAlerts).toContainEqual(expect.objectContaining({ counterpartyName: provider.name, dueOn: '2020-01-15', status: 'overdue' }));

    const sale = (await post('/sales', {
      buyerId: buyer.id, clientOperationId: randomUUID(), destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false,
      installments: [], lines: [{ priceBasis: 'sack', sacks: 1, unitPriceCents: 9_000, varietyId: variety, weightKg: '50' }], paymentMode: 'cash',
    }).expect(201)).body as { id: string; version: number };
    const confirmed = (await get(`/sales/${sale.id}`).expect(200)).body as { sale: { voidReason: string | null } };
    expect(confirmed.sale.voidReason).toBeNull();
    await post(`/sales/${sale.id}/void`, { clientOperationId: randomUUID(), expectedSaleVersion: sale.version, reason: 'Registrada por error' }).expect(201);
    const voided = (await get(`/sales/${sale.id}`).expect(200)).body as { sale: { state: string; voidReason: string | null } };
    expect(voided.sale).toMatchObject({ state: 'voided', voidReason: 'Registrada por error' });

    const audit = (await get('/audit/events?action=sale.voided&limit=5').expect(200)).body as { items: { actorUsername: string | null }[] };
    expect(audit.items[0]?.actorUsername).toBe(username);
  });
});

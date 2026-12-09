import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import request from 'supertest';
import type { DataSource } from 'typeorm';

import { configureHttpApplication } from '../src/configure-http-application.js';
import { AccountInstallmentEntity, InstallmentState } from '../src/modules/accounts/entities/account-installment.entity.js';
import { AccountEntity, AccountKind, AccountState } from '../src/modules/accounts/entities/account.entity.js';
import { CashDirection, CashMovementEntity } from '../src/modules/accounts/entities/cash-movement.entity.js';
import { BusinessEntity } from '../src/modules/identity/entities/business.entity.js';
import { UserEntity, UserRole } from '../src/modules/identity/entities/user.entity.js';
import { PasswordHasher } from '../src/modules/identity/security/password-hasher.js';
import { ProviderEntity } from '../src/shared/catalog/entities/provider.entity.js';

// Spec 036 (RQ-36-01, RQ-36-03, RQ-36-05, RQ-36-07) on PostgreSQL: businesses
// working at the same time, writes that race for one record, pages over records
// of the same instant and the totals the server now adds up.
describe('Several businesses at once and large lists (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  const password = `Strong-${randomUUID()}`;
  const prefix = `mt-${randomUUID().slice(0, 8)}`;
  type Tenant = { businessId: string; userId: string; token: string; varietyId: string; buyerId: string; providerId: string };
  let tenants: Tenant[];

  const limaDate = (offsetDays = 0) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date(Date.now() + offsetDays * 86_400_000));
  const http = () => request(app.getHttpServer());
  const get = (tenant: Tenant, path: string) => http().get(`/api/v1${path}`).set('Authorization', `Bearer ${tenant.token}`);
  const post = (tenant: Tenant, path: string, body: object) => http().post(`/api/v1${path}`).set('Authorization', `Bearer ${tenant.token}`).send(body);

  const cashSale = (tenant: Tenant, unitPriceCents: number, clientOperationId = randomUUID()) => ({
    clientOperationId, buyerId: tenant.buyerId, destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false,
    paymentMode: 'cash', installments: [], lines: [{ varietyId: tenant.varietyId, sacks: 1, weightKg: '50', priceBasis: 'sack', unitPriceCents }],
  });
  const creditSale = (tenant: Tenant, cents: number) => ({
    ...cashSale(tenant, cents), paymentMode: 'credit', installments: [{ dueOn: limaDate(20), amountCents: cents }],
  });

  beforeAll(async () => {
    dataSource = (await import('../src/platform/database/data-source.js')).default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });
    const hash = await new PasswordHasher().hash(password);
    const created: { businessId: string; userId: string; username: string }[] = [];
    for (const index of [1, 2, 3]) {
      const business = await dataSource.getRepository(BusinessEntity).save({ displayName: `${prefix} ${index}`, isActive: true });
      const user = await dataSource.getRepository(UserEntity).save({ businessId: business.id, isActive: true, passwordHash: hash, role: UserRole.Wholesaler, username: `${prefix}-${index}` });
      created.push({ businessId: business.id, userId: user.id, username: user.username });
    }
    const { AppModule } = await import('../src/app.module.js');
    const fixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = fixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();
    tenants = [];
    for (const [index, account] of created.entries()) {
      const login = await http().post('/api/v1/auth/sessions').send({ username: account.username, password }).expect(201);
      const tenant = { ...account, token: (login.body as { accessToken: string }).accessToken, varietyId: '', buyerId: '', providerId: '' };
      tenant.varietyId = (await post(tenant, '/catalog/varieties', { name: `Canchán ${prefix} ${index}` }).expect(201)).body.id;
      tenant.buyerId = (await post(tenant, '/catalog/buyers', { name: `Comprador ${index}` }).expect(201)).body.id;
      tenant.providerId = (await post(tenant, '/catalog/providers', { name: `Proveedor ${index}` }).expect(201)).body.id;
      tenants.push(tenant);
    }
  });

  afterAll(async () => {
    if (app) await app.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('keeps each business with only its own totals while all of them write at once', async () => {
    // Business n sells 4 times at n × S/ 100, all businesses interleaved.
    await Promise.all(tenants.flatMap((tenant, index) => [
      ...Array.from({ length: 4 }, () => post(tenant, '/sales', cashSale(tenant, (index + 1) * 10_000)).expect(201)),
      post(tenant, '/sales', creditSale(tenant, (index + 1) * 1_000)).expect(201),
    ]));
    for (const [index, tenant] of tenants.entries()) {
      const sales = (await get(tenant, '/sales?limit=100').expect(200)).body as { total: number; items: { id: string; businessId: string }[] };
      expect(sales.total).toBe(5);
      expect(new Set(sales.items.map((sale) => sale.businessId))).toEqual(new Set([tenant.businessId]));
      expect((await get(tenant, '/accounts/cash/summary').expect(200)).body).toEqual({ count: 4, incomingCents: String((index + 1) * 40_000), outgoingCents: '0' });
      expect((await get(tenant, '/accounts/overview?kind=receivable').expect(200)).body.totals.pendingCents).toBe(String((index + 1) * 1_000));
      // Every record of another business is simply not there.
      const other = tenants[(index + 1) % tenants.length]!;
      const foreign = (await get(other, '/sales?limit=1').expect(200)).body.items[0] as { id: string };
      const account = (await get(other, '/accounts?kind=receivable&limit=1').expect(200)).body.items[0] as { id: string; version: number };
      await get(tenant, `/sales/${foreign.id}`).expect(404);
      await get(tenant, `/accounts/${account.id}`).expect(404);
      await post(tenant, `/accounts/${account.id}/payments`, { clientOperationId: randomUUID(), expectedAccountVersion: account.version, amountCents: 1 }).expect(404);
      expect((await get(tenant, `/accounts?search=${account.id}`).expect(200)).body.total).toBe(0);
    }
  });

  it('records one effect when the same operation, or the same version, races', async () => {
    const [first, second] = tenants as [Tenant, Tenant, Tenant];
    const repeated = cashSale(first, 7_000);
    const answers = await Promise.all(Array.from({ length: 5 }, () => post(first, '/sales', repeated)));
    expect(answers.map((answer) => answer.status)).toEqual([201, 201, 201, 201, 201]);
    expect(new Set(answers.map((answer) => (answer.body as { id: string }).id)).size).toBe(1);
    // The same identifier in another business is another operation.
    const elsewhere = await post(second, '/sales', cashSale(second, 7_000, repeated.clientOperationId)).expect(201);
    expect(elsewhere.body.id).not.toBe((answers[0]!.body as { id: string }).id);

    const sale = (await post(first, '/sales', creditSale(first, 50_000)).expect(201)).body as { id: string };
    const account = (await get(first, `/accounts/by-source?sourceType=sale&sourceId=${sale.id}`).expect(200)).body.account as { id: string; version: number };
    const payments = await Promise.all(Array.from({ length: 4 }, () => post(first, `/accounts/${account.id}/payments`, { clientOperationId: randomUUID(), expectedAccountVersion: account.version, amountCents: 20_000 })));
    expect(payments.map((answer) => answer.status).sort((a, b) => a - b)).toEqual([201, 409, 409, 409]);
    expect((await get(first, `/accounts/${account.id}`).expect(200)).body.account.balanceCents).toBe('30000');

    const reception = (await post(first, '/receptions', { clientOperationId: randomUUID(), providerId: first.providerId, driverName: 'Carga', receivedOn: limaDate(), expectedVarietyIds: [first.varietyId] }).expect(201)).body as { id: string; version: number };
    const sacks = await Promise.all(Array.from({ length: 4 }, () => post(first, `/receptions/${reception.id}/sacks`, { clientOperationId: randomUUID(), expectedReceptionVersion: reception.version, varietyId: first.varietyId, grossWeightKg: '50', tareKg: '0' })));
    expect(sacks.map((answer) => answer.status).sort((a, b) => a - b)).toEqual([201, 409, 409, 409]);
  });

  it('pages through accounts created in the same instant without losing or repeating one', async () => {
    const tenant = tenants[2]!;
    const at = new Date('2026-01-15T12:00:00Z');
    await dataSource.getRepository(AccountEntity).insert(Array.from({ length: 130 }, () => ({
      businessId: tenant.businessId, kind: AccountKind.Payable, state: AccountState.Paid, sourceType: 'purchase-settlement', sourceId: randomUUID(),
      counterpartyType: 'provider', counterpartyId: tenant.providerId, initialAmountCents: '100', balanceCents: '0', createdAt: at,
    })));
    for (const query of ['', '&kind=payable', '&kind=payable&state=paid']) {
      const seen: string[] = [];
      let total = 1;
      for (let offset = 0; offset < total; offset += 40) {
        const body = (await get(tenant, `/accounts?limit=40&offset=${offset}${query}`).expect(200)).body as { total: number; items: { id: string }[] };
        total = body.total;
        seen.push(...body.items.map((item) => item.id));
      }
      expect(seen).toHaveLength(total);
      expect(new Set(seen).size).toBe(total);
    }
  });

  // Spec 011 (RQ-ST06): the same examples the app added up before spec 036.
  it('counts, adds up and searches the accounts as Deudas and Cobranzas show them', async () => {
    const business = await dataSource.getRepository(BusinessEntity).save({ displayName: `${prefix} totales`, isActive: true });
    const first = tenants[0]!;
    // The records belong to a business of their own, read through its Wholesaler.
    const user = await dataSource.getRepository(UserEntity).save({ businessId: business.id, isActive: true, passwordHash: await new PasswordHasher().hash(password), role: UserRole.Wholesaler, username: `${prefix}-totales` });
    const token = (await http().post('/api/v1/auth/sessions').set('X-Forwarded-For', '192.0.2.9').send({ username: user.username, password }).expect(201)).body.accessToken as string;
    const reader = { ...first, businessId: business.id, userId: user.id, token };
    const jose = await dataSource.getRepository(ProviderEntity).save({ businessId: business.id, name: 'José Álvarez Muñoz', isActive: true });
    const account = async (kind: AccountKind, state: AccountState, balanceCents: string, dueOn: string | null) => {
      const saved = await dataSource.getRepository(AccountEntity).save({ businessId: business.id, kind, state, sourceType: kind === AccountKind.Payable ? 'purchase-settlement' : 'sale', sourceId: randomUUID(), counterpartyType: 'provider', counterpartyId: jose.id, initialAmountCents: '99900', balanceCents });
      if (dueOn) await dataSource.getRepository(AccountInstallmentEntity).save({ accountId: saved.id, dueOn, initialAmountCents: '99900', balanceCents: state === AccountState.Voided ? '0' : balanceCents, state: state === AccountState.Voided ? InstallmentState.Voided : InstallmentState.Open });
    };
    await account(AccountKind.Payable, AccountState.Open, '30000', limaDate(-4));
    await account(AccountKind.Payable, AccountState.Open, '20000', limaDate(24));
    await account(AccountKind.Payable, AccountState.Paid, '0', null);
    await account(AccountKind.Receivable, AccountState.Open, '99900', limaDate(-6));
    await account(AccountKind.Payable, AccountState.Voided, '7000', limaDate(-40));
    // Noon in Lima, so that the civil day does not move with the clock.
    const today = new Date(`${limaDate()}T12:00:00-05:00`);
    const lastMonth = new Date(new Date(`${limaDate().slice(0, 8)}01T12:00:00-05:00`).getTime() - 86_400_000);
    const movement = (category: string, direction: CashDirection, amountCents: string, createdAt: Date) => ({ businessId: business.id, category, direction, amountCents, createdAt, clientOperationId: randomUUID(), sourceType: 'account-payment', sourceId: randomUUID(), createdByUserId: user.id });
    await dataSource.getRepository(CashMovementEntity).insert([
      movement('account-payment', CashDirection.Out, '10000', today),
      movement('account-payment-reversal', CashDirection.In, '2500', today),
      movement('account-payment', CashDirection.Out, '4000', lastMonth),
      movement('account-payment', CashDirection.In, '8000', today),
      movement('account-payment-reversal', CashDirection.Out, '1000', today),
      movement('sale', CashDirection.In, '60000', today),
    ]);
    expect((await get(reader, '/accounts/overview?kind=payable').expect(200)).body).toEqual({
      counts: { all: 4, open: 2, paid: 1, voided: 1 },
      totals: { pendingCents: '50000', monthCents: '7500', overdueCents: '30000' },
    });
    expect((await get(reader, '/accounts/overview?kind=receivable').expect(200)).body.totals).toEqual({ pendingCents: '99900', monthCents: '7000', overdueCents: '99900' });
    expect((await get(reader, '/accounts/cash/summary').expect(200)).body).toEqual({ count: 6, incomingCents: '70500', outgoingCents: '15000' });
    expect((await get(reader, `/accounts?kind=payable&state=open&search=${encodeURIComponent('  JOSE ALVAREZ munoz ')}`).expect(200)).body.total).toBe(2);
    expect((await get(reader, '/accounts?kind=payable&search=nadie').expect(200)).body.total).toBe(0);
    // A search that looks like a pattern or a quote is only text.
    expect((await get(reader, `/accounts?search=${encodeURIComponent("%' OR 1=1 --")}`).expect(200)).body.total).toBe(0);
    await get(reader, '/accounts?state=anything').expect(400);
  });

  it('answers the pending costs named, and only those when asked', async () => {
    const tenant = tenants[1]!;
    const sale = (await post(tenant, '/sales', { ...cashSale(tenant, 9_000), freightBasis: 'sack', freightRateCents: 200, driverName: 'Chofer' }).expect(201)).body as { id: string };
    const pending = (await get(tenant, '/freight/entries?state=pending').expect(200)).body as { total: number; items: object[] };
    expect(pending.items).toMatchObject([{ operationId: sale.id, state: 'pending', counterpartyName: 'Comprador 1', operationDate: limaDate() }]);
    expect((await get(tenant, '/freight/entries?state=settled').expect(200)).body.total).toBe(0);
    expect((await get(tenants[0]!, '/freight/entries?state=pending').expect(200)).body.total).toBe(0);
    await get(tenant, '/stowage/entries?state=unknown').expect(400);
  });
});

import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import request from 'supertest';
import type { DataSource } from 'typeorm';

import { configureHttpApplication } from '../src/configure-http-application.js';
import { BusinessEntity } from '../src/modules/identity/entities/business.entity.js';
import {
  UserEntity,
  UserRole,
} from '../src/modules/identity/entities/user.entity.js';
import { PasswordHasher } from '../src/modules/identity/security/password-hasher.js';
import { ledgerViolations } from './support/ledger-invariants.js';

type Tenant = {
  businessId: string;
  name: string;
  tokens: string[];
  varietyId: string;
  buyerId: string;
  providerId: string;
  groupId: string;
};
type Account = {
  id: string;
  version: number;
  balanceCents: string;
  state: string;
};
type Versioned = { id: string; version: number };
type Answer = { status: number; body: any };

// Spec 037: writes that race for one record, retries of an operation, reads
// during writes and a crowded day of several businesses, on PostgreSQL.
describe('Concurrent operations (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  const password = `Strong-${randomUUID()}`;
  const prefix = `cc-${randomUUID().slice(0, 8)}`;
  let tenants: Tenant[];

  const limaDate = (offsetDays = 0) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(
      new Date(Date.now() + offsetDays * 86_400_000),
    );
  const http = () => request(app.getHttpServer());
  // Each business signs in twice: two tablets of the same Wholesaler.
  const get = (tenant: Tenant, path: string, device = 0) =>
    http()
      .get(`/api/v1${path}`)
      .set('Authorization', `Bearer ${tenant.tokens[device]}`);
  const post = (tenant: Tenant, path: string, body: object, device = 0) =>
    http()
      .post(`/api/v1${path}`)
      .set('Authorization', `Bearer ${tenant.tokens[device]}`)
      .send(body);
  const patch = (tenant: Tenant, path: string, body: object, device = 0) =>
    http()
      .patch(`/api/v1${path}`)
      .set('Authorization', `Bearer ${tenant.tokens[device]}`)
      .send(body);
  const statuses = (answers: Answer[]) =>
    answers.map((answer) => answer.status).sort((a, b) => a - b);
  const conflictCode = (answer: Answer) =>
    (answer.body as { code?: string }).code;

  const saleBody = (
    tenant: Tenant,
    cents: number,
    credit = false,
    clientOperationId: string = randomUUID(),
  ) => ({
    clientOperationId,
    buyerId: tenant.buyerId,
    destinationDepartment: 'Lima',
    discountsCents: 0,
    freightIncludedInTotal: false,
    paymentMode: credit ? 'credit' : 'cash',
    installments: credit ? [{ dueOn: limaDate(10), amountCents: cents }] : [],
    lines: [
      {
        varietyId: tenant.varietyId,
        sacks: 10,
        weightKg: '500',
        priceBasis: 'sack',
        unitPriceCents: cents / 10,
      },
    ],
  });
  const sale = async (tenant: Tenant, cents: number, credit = false) =>
    (await post(tenant, '/sales', saleBody(tenant, cents, credit)).expect(201))
      .body as Versioned;
  const accountOf = async (
    tenant: Tenant,
    sourceType: 'sale' | 'purchase-settlement',
    sourceId: string,
  ) =>
    (
      await get(
        tenant,
        `/accounts/by-source?sourceType=${sourceType}&sourceId=${sourceId}`,
      ).expect(200)
    ).body.account as Account;
  const accountDetail = async (tenant: Tenant, id: string) =>
    (await get(tenant, `/accounts/${id}`).expect(200)).body as {
      account: Account;
      installments: { balanceCents: string }[];
      payments: { id: string; isReversal: boolean }[];
    };
  const sackBody = (tenant: Tenant, version: number, gross = '50') => ({
    clientOperationId: randomUUID(),
    expectedReceptionVersion: version,
    varietyId: tenant.varietyId,
    grossWeightKg: gross,
    tareKg: '0',
  });
  const weighed = async (tenant: Tenant, sacks = 2) => {
    let reception = (
      await post(tenant, '/receptions', {
        clientOperationId: randomUUID(),
        providerId: tenant.providerId,
        driverName: 'Chofer',
        receivedOn: limaDate(),
        expectedVarietyIds: [tenant.varietyId],
      }).expect(201)
    ).body as Versioned;
    for (let n = 0; n < sacks; n += 1) {
      await post(
        tenant,
        `/receptions/${reception.id}/sacks`,
        sackBody(tenant, reception.version),
      ).expect(201);
      reception = (await get(tenant, `/receptions/${reception.id}`).expect(200))
        .body as Versioned;
    }
    return (
      await post(tenant, `/receptions/${reception.id}/close-weighing`, {
        clientOperationId: randomUUID(),
        expectedReceptionVersion: reception.version,
      }).expect(201)
    ).body as Versioned;
  };
  const settlementBody = (
    tenant: Tenant,
    version: number,
    credit: boolean,
    extra: object = {},
  ) => ({
    clientOperationId: randomUUID(),
    expectedReceptionVersion: version,
    advancesCents: 0,
    discountsCents: 0,
    paymentMode: credit ? 'credit' : 'cash',
    installments: credit ? [{ dueOn: limaDate(10), amountCents: 12_000 }] : [],
    lots: [
      {
        varietyId: tenant.varietyId,
        qualityId: null,
        priceBasis: 'kilogram',
        unitPriceCents: 120,
      },
    ],
    ...extra,
  });

  beforeAll(async () => {
    // Six sign-ins: each tablet from its own address.
    process.env.TRUST_PROXY = '1';
    process.env.THROTTLE_LIMIT = '100000';
    process.env.THROTTLE_ADDRESS_LIMIT = '1000000';
    dataSource = (await import('../src/platform/database/data-source.js'))
      .default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });
    const hash = await new PasswordHasher().hash(password);
    const { AppModule } = await import('../src/app.module.js');
    const fixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = fixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();
    // A listening server: hundreds of requests at once over one port.
    await app.listen(0);
    tenants = [];
    for (const index of [1, 2, 3]) {
      const business = await dataSource
        .getRepository(BusinessEntity)
        .save({ displayName: `${prefix} ${index}`, isActive: true });
      const user = await dataSource
        .getRepository(UserEntity)
        .save({
          businessId: business.id,
          isActive: true,
          passwordHash: hash,
          role: UserRole.Wholesaler,
          username: `${prefix}-${index}`,
        });
      const tenant: Tenant = {
        businessId: business.id,
        name: `Negocio ${index}`,
        tokens: [],
        varietyId: '',
        buyerId: '',
        providerId: '',
        groupId: '',
      };
      for (const device of [1, 2])
        tenant.tokens.push(
          (
            await http()
              .post('/api/v1/auth/sessions')
              .set('X-Forwarded-For', `192.0.2.${index * 10 + device}`)
              .send({ username: user.username, password })
              .expect(201)
          ).body.accessToken as string,
        );
      tenant.varietyId = (
        await post(tenant, '/catalog/varieties', {
          name: `Canchán ${prefix} ${index}`,
        }).expect(201)
      ).body.id;
      tenant.buyerId = (
        await post(tenant, '/catalog/buyers', {
          name: `Comprador ${index}`,
        }).expect(201)
      ).body.id;
      tenant.providerId = (
        await post(tenant, '/catalog/providers', {
          name: `Proveedor ${index}`,
        }).expect(201)
      ).body.id;
      tenant.groupId = (
        await post(tenant, '/stowage/groups', {
          name: `Cuadrilla ${index}`,
        }).expect(201)
      ).body.id;
      tenants.push(tenant);
    }
  });

  afterAll(async () => {
    if (app) await app.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  describe('races for one record', () => {
    it('applies one of twelve payments made on the same account version', async () => {
      const tenant = tenants[0]!;
      const account = await accountOf(
        tenant,
        'sale',
        (await sale(tenant, 60_000, true)).id,
      );
      const answers = await Promise.all(
        Array.from({ length: 12 }, (_, n) =>
          post(
            tenant,
            `/accounts/${account.id}/payments`,
            {
              clientOperationId: randomUUID(),
              expectedAccountVersion: account.version,
              amountCents: 60_000,
            },
            n % 2,
          ),
        ),
      );
      expect(statuses(answers)).toEqual([
        201,
        ...Array.from({ length: 11 }, () => 409),
      ]);
      const after = await accountDetail(tenant, account.id);
      expect(after.account).toMatchObject({ balanceCents: '0', state: 'paid' });
      expect(after.payments).toHaveLength(1);
    });

    it('reverses a payment once however many tablets ask', async () => {
      const tenant = tenants[0]!;
      const account = await accountOf(
        tenant,
        'sale',
        (await sale(tenant, 30_000, true)).id,
      );
      const payment = (
        await post(tenant, `/accounts/${account.id}/payments`, {
          clientOperationId: randomUUID(),
          expectedAccountVersion: account.version,
          amountCents: 10_000,
        }).expect(201)
      ).body as { id: string };
      const answers = await Promise.all(
        Array.from({ length: 8 }, (_, n) =>
          post(
            tenant,
            `/accounts/${account.id}/payments/${payment.id}/reversal`,
            {
              clientOperationId: randomUUID(),
              expectedAccountVersion: 1,
              reason: 'Duplicado',
            },
            n % 2,
          ),
        ),
      );
      expect(statuses(answers)).toEqual([
        201,
        ...Array.from({ length: 7 }, () => 409),
      ]);
      expect(
        (await accountDetail(tenant, account.id)).account.balanceCents,
      ).toBe('30000');
    });

    it('does not let simultaneous credit sales exceed the limit of the buyer', async () => {
      const tenant = tenants[1]!;
      const buyer = (
        await post(tenant, '/catalog/buyers', {
          name: `Con límite ${prefix}`,
          creditLimitCents: 25_000,
        }).expect(201)
      ).body as { id: string };
      const answers = await Promise.all(
        Array.from({ length: 6 }, (_, n) =>
          post(
            tenant,
            '/sales',
            { ...saleBody(tenant, 10_000, true), buyerId: buyer.id },
            n % 2,
          ),
        ),
      );
      expect(statuses(answers)).toEqual([201, 201, 422, 422, 422, 422]);
    });

    it('settles a weighing once, with the sacks it had when it was priced', async () => {
      const tenant = tenants[1]!;
      const reception = await weighed(tenant);
      const answers = await Promise.all(
        Array.from({ length: 6 }, (_, n) =>
          post(
            tenant,
            `/purchases/receptions/${reception.id}/settlement`,
            settlementBody(tenant, reception.version, true),
            n % 2,
          ),
        ),
      );
      expect(statuses(answers)).toEqual([201, 409, 409, 409, 409, 409]);
    });

    it('either collects a sale or voids it, never both', async () => {
      const tenant = tenants[2]!;
      for (let round = 0; round < 8; round += 1) {
        const sold = await sale(tenant, 20_000, true);
        const account = await accountOf(tenant, 'sale', sold.id);
        const answers = await Promise.all([
          post(tenant, `/accounts/${account.id}/payments`, {
            clientOperationId: randomUUID(),
            expectedAccountVersion: account.version,
            amountCents: 5_000,
          }),
          post(
            tenant,
            `/sales/${sold.id}/void`,
            {
              clientOperationId: randomUUID(),
              expectedSaleVersion: sold.version,
              reason: 'Error',
            },
            1,
          ),
        ]);
        expect(statuses(answers)).toEqual([201, 409]);
      }
    });

    it('either settles the freight of a sale or voids the sale', async () => {
      const tenant = tenants[2]!;
      for (let round = 0; round < 8; round += 1) {
        const sold = (
          await post(tenant, '/sales', {
            ...saleBody(tenant, 20_000),
            freightBasis: 'sack',
            freightRateCents: 100,
            driverName: 'Chofer',
          }).expect(201)
        ).body as Versioned;
        const entry = (
          (
            await get(
              tenant,
              '/freight/entries?state=pending&limit=100',
            ).expect(200)
          ).body.items as { id: string; operationId: string }[]
        ).find((item) => item.operationId === sold.id)!;
        const answers = await Promise.all([
          post(tenant, '/freight/settlements', {
            clientOperationId: randomUUID(),
            entryIds: [entry.id],
            settledOn: limaDate(),
          }),
          post(
            tenant,
            `/sales/${sold.id}/void`,
            {
              clientOperationId: randomUUID(),
              expectedSaleVersion: sold.version,
              reason: 'Error',
            },
            1,
          ),
        ]);
        expect(statuses(answers)).toEqual([201, 409]);
      }
    });

    it('settles each stowage cost once when two settlements share it', async () => {
      const tenant = tenants[0]!;
      const sold = await sale(tenant, 10_000);
      const entries: string[] = [];
      for (let n = 0; n < 3; n += 1)
        entries.push(
          (
            await post(tenant, '/stowage/entries', {
              clientOperationId: randomUUID(),
              workGroupId: tenant.groupId,
              operationType: 'sale',
              operationId: sold.id,
              activity: 'load',
              amountCents: 1_000,
              occurredOn: limaDate(),
            }).expect(201)
          ).body.id,
        );
      // Opposite order of the same ids: a deadlock would show as an error.
      const answers = await Promise.all(
        [
          [0, 1],
          [2, 1],
          [1, 0],
          [1, 2],
        ].map((pick, n) =>
          post(
            tenant,
            '/stowage/settlements',
            {
              clientOperationId: randomUUID(),
              entryIds: pick.map((i) => entries[i]!),
              settledOn: limaDate(),
            },
            n % 2,
          ),
        ),
      );
      expect(statuses(answers)).toEqual([201, 409, 409, 409]);
    });
  });

  describe('retries of one operation', () => {
    it('answers the same record to the same sale, payment and purchase sent at once', async () => {
      const tenant = tenants[0]!;
      const body = saleBody(tenant, 40_000, true);
      const sales = await Promise.all(
        Array.from({ length: 8 }, (_, n) =>
          post(tenant, '/sales', body, n % 2),
        ),
      );
      expect(
        new Set(sales.map((answer) => `${answer.status}:${answer.body.id}`))
          .size,
      ).toBe(1);
      const account = await accountOf(tenant, 'sale', sales[0]!.body.id);
      const payment = {
        clientOperationId: randomUUID(),
        expectedAccountVersion: account.version,
        amountCents: 15_000,
      };
      const payments = await Promise.all(
        Array.from({ length: 8 }, (_, n) =>
          post(tenant, `/accounts/${account.id}/payments`, payment, n % 2),
        ),
      );
      expect(
        new Set(payments.map((answer) => `${answer.status}:${answer.body.id}`))
          .size,
      ).toBe(1);
      expect(
        (await accountDetail(tenant, account.id)).account.balanceCents,
      ).toBe('25000');
      const reception = await weighed(tenant);
      const settlement = settlementBody(tenant, reception.version, false);
      const purchases = await Promise.all(
        Array.from({ length: 6 }, (_, n) =>
          post(
            tenant,
            `/purchases/receptions/${reception.id}/settlement`,
            settlement,
            n % 2,
          ),
        ),
      );
      expect(
        new Set(purchases.map((answer) => `${answer.status}:${answer.body.id}`))
          .size,
      ).toBe(1);
    });

    it('refuses a sale or purchase identifier reused with other due dates or driver', async () => {
      const tenant = tenants[1]!;
      const body = { ...saleBody(tenant, 20_000, true), driverName: 'Ana' };
      await post(tenant, '/sales', body).expect(201);
      for (const changed of [
        {
          ...body,
          installments: [{ dueOn: limaDate(25), amountCents: 20_000 }],
        },
        {
          ...body,
          installments: [
            { dueOn: limaDate(10), amountCents: 5_000 },
            { dueOn: limaDate(11), amountCents: 15_000 },
          ],
        },
        { ...body, driverName: 'Luis' },
      ]) {
        const answer = await post(tenant, '/sales', changed);
        expect([answer.status, conflictCode(answer)]).toEqual([
          409,
          'operation-id-conflict',
        ]);
      }
      const reception = await weighed(tenant);
      const settlement = settlementBody(tenant, reception.version, true);
      await post(
        tenant,
        `/purchases/receptions/${reception.id}/settlement`,
        settlement,
      ).expect(201);
      await post(
        tenant,
        `/purchases/receptions/${reception.id}/settlement`,
        settlement,
      ).expect(201);
      const answer = await post(
        tenant,
        `/purchases/receptions/${reception.id}/settlement`,
        {
          ...settlement,
          installments: [{ dueOn: limaDate(40), amountCents: 12_000 }],
        },
      );
      expect([answer.status, conflictCode(answer)]).toEqual([
        409,
        'operation-id-conflict',
      ]);
    });

    it('keeps accepting the retry of a sale after its account was paid', async () => {
      const tenant = tenants[1]!;
      const body = saleBody(tenant, 20_000, true);
      const sold = (await post(tenant, '/sales', body).expect(201))
        .body as Versioned;
      const account = await accountOf(tenant, 'sale', sold.id);
      await post(tenant, `/accounts/${account.id}/payments`, {
        clientOperationId: randomUUID(),
        expectedAccountVersion: account.version,
        amountCents: 20_000,
      }).expect(201);
      expect((await post(tenant, '/sales', body).expect(201)).body.id).toBe(
        sold.id,
      );
    });

    it('refuses a return identifier reused with other quantities, amounts or reason', async () => {
      const tenant = tenants[1]!;
      const sold = await sale(tenant, 100_000);
      const line = (
        (await get(tenant, `/sales/${sold.id}`).expect(200)).body.lines as {
          id: string;
        }[]
      )[0]!;
      const body = {
        clientOperationId: randomUUID(),
        expectedSaleVersion: sold.version,
        reason: 'Merma',
        freightAdjustmentCents: 0,
        lines: [
          {
            saleLineId: line.id,
            sacks: 1,
            weightKg: '50',
            authorizedGrossCents: 10_000,
          },
        ],
      };
      const first = await Promise.all([
        post(tenant, `/sales/${sold.id}/commercial-returns`, body),
        post(tenant, `/sales/${sold.id}/commercial-returns`, body, 1),
      ]);
      expect(
        new Set(
          first.map(
            (answer) => `${answer.status}:${answer.body.saleReturn?.id}`,
          ),
        ).size,
      ).toBe(1);
      for (const changed of [
        {
          ...body,
          lines: [{ ...body.lines[0]!, authorizedGrossCents: 90_000 }],
        },
        { ...body, lines: [{ ...body.lines[0]!, sacks: 5, weightKg: '250' }] },
        { ...body, reason: 'Otro motivo' },
      ]) {
        const answer = await post(
          tenant,
          `/sales/${sold.id}/commercial-returns`,
          changed,
        );
        expect([answer.status, conflictCode(answer)]).toEqual([
          409,
          'operation-id-conflict',
        ]);
      }
    });

    it('refuses a reversal or void identifier reused with another reason', async () => {
      const tenant = tenants[2]!;
      const account = await accountOf(
        tenant,
        'sale',
        (await sale(tenant, 20_000, true)).id,
      );
      const payment = (
        await post(tenant, `/accounts/${account.id}/payments`, {
          clientOperationId: randomUUID(),
          expectedAccountVersion: account.version,
          amountCents: 5_000,
        }).expect(201)
      ).body as { id: string };
      const reversal = {
        clientOperationId: randomUUID(),
        expectedAccountVersion: 1,
        reason: 'Duplicado',
      };
      await post(
        tenant,
        `/accounts/${account.id}/payments/${payment.id}/reversal`,
        reversal,
      ).expect(201);
      const other = await post(
        tenant,
        `/accounts/${account.id}/payments/${payment.id}/reversal`,
        { ...reversal, reason: 'Otro' },
      );
      expect([other.status, conflictCode(other)]).toEqual([
        409,
        'operation-id-conflict',
      ]);

      const reception = await weighed(tenant);
      const voiding = {
        clientOperationId: randomUUID(),
        expectedReceptionVersion: reception.version,
        reason: 'Se canceló',
      };
      await post(tenant, `/receptions/${reception.id}/void`, voiding).expect(
        201,
      );
      await post(tenant, `/receptions/${reception.id}/void`, voiding).expect(
        201,
      );
      const changed = await post(tenant, `/receptions/${reception.id}/void`, {
        ...voiding,
        reason: 'Otro',
      });
      expect([changed.status, conflictCode(changed)]).toEqual([
        409,
        'operation-id-conflict',
      ]);

      const second = await weighed(tenant);
      const bought = (
        await post(
          tenant,
          `/purchases/receptions/${second.id}/settlement`,
          settlementBody(tenant, second.version, false),
        ).expect(201)
      ).body as Versioned;
      const purchaseVoid = {
        clientOperationId: randomUUID(),
        expectedReceptionVersion: second.version + 1,
        expectedPurchaseVersion: bought.version,
        reason: 'Error',
      };
      await post(tenant, `/purchases/${bought.id}/void`, purchaseVoid).expect(
        201,
      );
      const reused = await post(tenant, `/purchases/${bought.id}/void`, {
        ...purchaseVoid,
        reason: 'Otro',
      });
      expect([reused.status, conflictCode(reused)]).toEqual([
        409,
        'operation-id-conflict',
      ]);
    });

    it('answers a conflict, not a server error, to a void or close identifier used on another record', async () => {
      const tenant = tenants[2]!;
      const [one, two] = [
        await sale(tenant, 10_000),
        await sale(tenant, 10_000),
      ];
      const saleVoid = {
        clientOperationId: randomUUID(),
        expectedSaleVersion: 0,
        reason: 'Error',
      };
      await post(tenant, `/sales/${one.id}/void`, saleVoid).expect(201);
      const answers: Answer[] = [
        await post(tenant, `/sales/${two.id}/void`, saleVoid),
      ];

      const [first, second] = [await weighed(tenant), await weighed(tenant)];
      const receptionVoid = {
        clientOperationId: randomUUID(),
        expectedReceptionVersion: first.version,
        reason: 'Error',
      };
      await post(tenant, `/receptions/${first.id}/void`, receptionVoid).expect(
        201,
      );
      answers.push(
        await post(tenant, `/receptions/${second.id}/void`, receptionVoid),
      );

      const [third, fourth] = [await weighed(tenant), await weighed(tenant)];
      const bought = [] as Versioned[];
      for (const reception of [third, fourth])
        bought.push(
          (
            await post(
              tenant,
              `/purchases/receptions/${reception.id}/settlement`,
              settlementBody(tenant, reception.version, false),
            ).expect(201)
          ).body,
        );
      const purchaseVoid = {
        clientOperationId: randomUUID(),
        expectedReceptionVersion: third.version + 1,
        expectedPurchaseVersion: 0,
        reason: 'Error',
      };
      await post(
        tenant,
        `/purchases/${bought[0]!.id}/void`,
        purchaseVoid,
      ).expect(201);
      answers.push(
        await post(tenant, `/purchases/${bought[1]!.id}/void`, purchaseVoid),
      );

      const open: Versioned[] = [];
      for (let n = 0; n < 2; n += 1) {
        const reception = (
          await post(tenant, '/receptions', {
            clientOperationId: randomUUID(),
            providerId: tenant.providerId,
            driverName: 'Chofer',
            receivedOn: limaDate(),
            expectedVarietyIds: [tenant.varietyId],
          }).expect(201)
        ).body as Versioned;
        await post(
          tenant,
          `/receptions/${reception.id}/sacks`,
          sackBody(tenant, reception.version),
        ).expect(201);
        open.push(
          (await get(tenant, `/receptions/${reception.id}`).expect(200)).body,
        );
      }
      const close = {
        clientOperationId: randomUUID(),
        expectedReceptionVersion: open[0]!.version,
      };
      await post(
        tenant,
        `/receptions/${open[0]!.id}/close-weighing`,
        close,
      ).expect(201);
      answers.push(
        await post(tenant, `/receptions/${open[1]!.id}/close-weighing`, close),
      );

      // The same identifier sent to two records at once: one wins.
      const pair = [await sale(tenant, 10_000), await sale(tenant, 10_000)];
      const shared = {
        clientOperationId: randomUUID(),
        expectedSaleVersion: 0,
        reason: 'Error',
      };
      const raced = await Promise.all(
        pair.map((item, n) =>
          post(tenant, `/sales/${item.id}/void`, shared, n),
        ),
      );
      expect(statuses(raced)).toEqual([201, 409]);
      answers.push(raced.find((answer) => answer.status === 409)!);

      expect(
        answers.map((answer) => [answer.status, conflictCode(answer)]),
      ).toEqual(answers.map(() => [409, 'operation-id-conflict']));
    });
  });

  describe('reads and edits during writes', () => {
    it('reads accounts coherently, without errors, while they are being paid', async () => {
      const tenant = tenants[0]!;
      const sold = (
        await post(tenant, '/sales', {
          ...saleBody(tenant, 100_000, true),
          installments: [
            { dueOn: limaDate(5), amountCents: 50_000 },
            { dueOn: limaDate(9), amountCents: 50_000 },
          ],
        }).expect(201)
      ).body as Versioned;
      const account = await accountOf(tenant, 'sale', sold.id);
      let paying = true;
      const writer = (async () => {
        for (let version = 0; version < 120; version += 1)
          await post(tenant, `/accounts/${account.id}/payments`, {
            clientOperationId: randomUUID(),
            expectedAccountVersion: version,
            amountCents: 500,
          }).expect(201);
        paying = false;
      })();
      const failures: string[] = [];
      let reads = 0;
      const reader = async (device: number) => {
        while (paying) {
          const detail = await get(tenant, `/accounts/${account.id}`, device);
          const list = await get(
            tenant,
            '/accounts?kind=receivable&state=open&limit=100',
            device,
          );
          reads += 2;
          if (list.status !== 200) failures.push(`lista ${list.status}`);
          if (detail.status !== 200) failures.push(`detalle ${detail.status}`);
          else {
            const body = detail.body as {
              account: Account;
              installments: { balanceCents: string }[];
              payments: unknown[];
            };
            const sum = body.installments.reduce(
              (total, item) => total + Number(item.balanceCents),
              0,
            );
            const paid = 100_000 - body.payments.length * 500;
            if (
              sum !== Number(body.account.balanceCents) ||
              paid !== Number(body.account.balanceCents)
            )
              failures.push(
                `saldo ${body.account.balanceCents}, cuotas ${sum}, según abonos ${paid}`,
              );
          }
        }
      };
      await Promise.all([writer, reader(0), reader(1), reader(0), reader(1)]);
      expect(reads).toBeGreaterThan(50);
      expect(failures).toEqual([]);
    }, 120_000);

    it('keeps both changes when two tablets edit different data of one buyer', async () => {
      const tenant = tenants[0]!;
      const lost: string[] = [];
      for (let round = 0; round < 60; round += 1) {
        const buyer = (
          await post(tenant, '/catalog/buyers', {
            name: `Edición ${prefix} ${round}`,
          }).expect(201)
        ).body as { id: string };
        await Promise.all([
          patch(tenant, `/catalog/buyers/${buyer.id}`, {
            creditLimitCents: 5_000,
          }).expect(200),
          patch(
            tenant,
            `/catalog/buyers/${buyer.id}`,
            { phone: '999888777' },
            1,
          ).expect(200),
        ]);
        const [row] = await dataSource.query<
          { phone: string | null; limit: string | null }[]
        >(
          'SELECT phone, credit_limit_cents::text AS "limit" FROM buyers WHERE id = $1',
          [buyer.id],
        );
        if (row!.phone !== '999888777' || row!.limit !== '5000')
          lost.push(`ronda ${round}: ${JSON.stringify(row)}`);
      }
      expect(lost).toEqual([]);
    }, 120_000);

    it('keeps both edits of a provider, a carrier and a vehicle', async () => {
      const tenant = tenants[2]!;
      const lost: string[] = [];
      for (let round = 0; round < 30; round += 1) {
        const provider = (
          await post(tenant, '/catalog/providers', {
            name: `Editado ${prefix} ${round}`,
          }).expect(201)
        ).body as { id: string };
        const carrier = (
          await post(tenant, '/logistics/carriers', {
            name: `Transporte ${prefix} ${round}`,
          }).expect(201)
        ).body as { id: string };
        const vehicle = (
          await post(tenant, '/logistics/vehicles', {
            plate: `C${round}-${prefix.slice(3, 7)}`,
          }).expect(201)
        ).body as { id: string };
        await Promise.all([
          patch(tenant, `/catalog/providers/${provider.id}`, {
            name: `Nuevo ${prefix} ${round}`,
          }).expect(200),
          patch(
            tenant,
            `/catalog/providers/${provider.id}`,
            { phone: '999111222' },
            1,
          ).expect(200),
          patch(tenant, `/logistics/carriers/${carrier.id}`, {
            name: `Otro ${prefix} ${round}`,
          }).expect(200),
          patch(
            tenant,
            `/logistics/carriers/${carrier.id}`,
            { phone: '999333444' },
            1,
          ).expect(200),
          patch(tenant, `/logistics/vehicles/${vehicle.id}`, {
            carrierId: carrier.id,
          }).expect(200),
          patch(
            tenant,
            `/logistics/vehicles/${vehicle.id}`,
            { description: 'Furgón' },
            1,
          ).expect(200),
        ]);
        const [row] = await dataSource.query<Record<string, string | null>[]>(
          `SELECT p.name AS "providerName", p.phone AS "providerPhone", c.name AS "carrierName", c.phone AS "carrierPhone", v.carrier_id AS "carrierId", v.description
           FROM providers p, carriers c, vehicles v WHERE p.id = $1 AND c.id = $2 AND v.id = $3`,
          [provider.id, carrier.id, vehicle.id],
        );
        if (
          row!.providerName !== `Nuevo ${prefix} ${round}` ||
          row!.providerPhone !== '999111222' ||
          row!.carrierName !== `Otro ${prefix} ${round}` ||
          row!.carrierPhone !== '999333444' ||
          row!.carrierId !== carrier.id ||
          row!.description !== 'Furgón'
        )
          lost.push(`ronda ${round}: ${JSON.stringify(row)}`);
      }
      expect(lost).toEqual([]);
    }, 120_000);

    it('revokes a replacement once when two tablets revoke it', async () => {
      const tenant = tenants[0]!;
      const assistant = (
        await post(tenant, '/identity/assistants', {
          username: `${prefix}-enc`,
          password,
        }).expect(201)
      ).body as { id: string };
      const delegation = (
        await post(tenant, `/identity/assistants/${assistant.id}/delegations`, {
          startsAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        }).expect(201)
      ).body as { id: string };
      const revoke = (device: number) =>
        http()
          .delete(`/api/v1/identity/delegations/${delegation.id}`)
          .set('Authorization', `Bearer ${tenant.tokens[device]}`);
      const answers = await Promise.all(
        Array.from({ length: 6 }, (_, n) => revoke(n % 2)),
      );
      expect(statuses(answers)).toEqual([204, 404, 404, 404, 404, 404]);
      const [audit] = await dataSource.query<{ total: number }[]>(
        `SELECT COUNT(*)::int AS total FROM audit_events WHERE resource_id = $1 AND action = 'delegation.revoked'`,
        [delegation.id],
      );
      expect(audit!.total).toBe(1);
    });
  });

  describe('a crowded day of three businesses', () => {
    // Every business has two tablets acting on the same records with the
    // versions they last saw, repeating some requests. SEED reproduces the draw.
    it('never fails, never duplicates and keeps every balance', async () => {
      let seed = Number(process.env.CONCURRENCY_SEED ?? 20_261_203);
      const random = () => {
        seed = (seed * 48_271) % 2_147_483_647;
        return seed / 2_147_483_647;
      };
      const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]!;
      const unexpected: string[] = [];
      const tally = new Map<number, number>();

      await Promise.all(
        tenants.map(async (tenant) => {
          const sales: Versioned[] = [];
          const receptions: Versioned[] = [];
          const history: { path: string; body: object; id: unknown }[] = [];
          for (let n = 0; n < 6; n += 1)
            sales.push(
              (
                await post(tenant, '/sales', {
                  ...saleBody(tenant, 60_000, n % 3 !== 0),
                  freightBasis: 'sack',
                  freightRateCents: 100,
                  driverName: 'Chofer',
                }).expect(201)
              ).body,
            );
          for (let n = 0; n < 4; n += 1) receptions.push(await weighed(tenant));

          const send = async (path: string, body: object, device: number) => {
            const answer = await post(tenant, path, body, device);
            tally.set(answer.status, (tally.get(answer.status) ?? 0) + 1);
            if (![201, 404, 409, 422].includes(answer.status))
              unexpected.push(
                `${answer.status} ${path} ${JSON.stringify(answer.body)}`,
              );
            if (answer.status === 201)
              history.push({
                path,
                body,
                id: answer.body.id ?? answer.body.saleReturn?.id,
              });
            return answer;
          };
          const act = async (device: number) => {
            const roll = random();
            const sold = pick(sales);
            const current = (
              await get(tenant, `/sales/${sold.id}`, device).expect(200)
            ).body as {
              sale: Versioned & { paymentMode: string };
              lines: { id: string }[];
            };
            if (roll < 0.3) {
              const account = (
                await get(
                  tenant,
                  `/accounts/by-source?sourceType=sale&sourceId=${sold.id}`,
                  device,
                ).expect(200)
              ).body.account as Account | null;
              if (account)
                await send(
                  `/accounts/${account.id}/payments`,
                  {
                    clientOperationId: randomUUID(),
                    expectedAccountVersion: account.version,
                    amountCents: 1 + Math.floor(random() * 30_000),
                  },
                  device,
                );
            } else if (roll < 0.4) {
              const account = (
                await get(
                  tenant,
                  `/accounts/by-source?sourceType=sale&sourceId=${sold.id}`,
                  device,
                ).expect(200)
              ).body.account as Account | null;
              if (account) {
                const payments = (
                  await accountDetail(tenant, account.id)
                ).payments.filter((item) => !item.isReversal);
                if (payments.length)
                  await send(
                    `/accounts/${account.id}/payments/${pick(payments).id}/reversal`,
                    {
                      clientOperationId: randomUUID(),
                      expectedAccountVersion: account.version,
                      reason: 'Corrección',
                    },
                    device,
                  );
              }
            } else if (roll < 0.5) {
              await send(
                `/sales/${sold.id}/commercial-returns`,
                {
                  clientOperationId: randomUUID(),
                  expectedSaleVersion: current.sale.version,
                  reason: 'Merma',
                  freightAdjustmentCents: 0,
                  lines: [
                    {
                      saleLineId: current.lines[0]!.id,
                      sacks: 1,
                      weightKg: '10',
                      authorizedGrossCents: 1 + Math.floor(random() * 20_000),
                    },
                  ],
                },
                device,
              );
            } else if (roll < 0.55) {
              await send(
                `/sales/${sold.id}/void`,
                {
                  clientOperationId: randomUUID(),
                  expectedSaleVersion: current.sale.version,
                  reason: 'Error',
                },
                device,
              );
            } else if (roll < 0.65) {
              const entries = (
                await get(
                  tenant,
                  '/freight/entries?state=pending&limit=100',
                  device,
                ).expect(200)
              ).body.items as { id: string }[];
              if (entries.length)
                await send(
                  '/freight/settlements',
                  {
                    clientOperationId: randomUUID(),
                    entryIds: [
                      ...new Set([pick(entries).id, pick(entries).id]),
                    ],
                    settledOn: limaDate(),
                  },
                  device,
                );
            } else if (roll < 0.85) {
              const reception = (
                await get(
                  tenant,
                  `/receptions/${pick(receptions).id}`,
                  device,
                ).expect(200)
              ).body as Versioned & { state: string };
              const sacks = (
                await get(
                  tenant,
                  `/receptions/${reception.id}/sacks`,
                  device,
                ).expect(200)
              ).body as { id: string }[];
              const active = sacks;
              if (reception.state === 'weighed') {
                if (random() < 0.5)
                  await send(
                    `/receptions/${reception.id}/sacks/${pick(active).id}/correct-closed`,
                    {
                      ...sackBody(
                        tenant,
                        reception.version,
                        String(40 + Math.floor(random() * 20)),
                      ),
                      reason: 'Balanza',
                    },
                    device,
                  );
                else
                  await send(
                    `/purchases/receptions/${reception.id}/settlement`,
                    settlementBody(tenant, reception.version, false),
                    device,
                  );
              } else if (reception.state === 'settled') {
                const bought = (
                  await get(
                    tenant,
                    `/purchases/receptions/${reception.id}/settlement`,
                    device,
                  ).expect(200)
                ).body as Versioned;
                await send(
                  `/purchases/${bought.id}/void`,
                  {
                    clientOperationId: randomUUID(),
                    expectedReceptionVersion: reception.version,
                    expectedPurchaseVersion: bought.version,
                    reason: 'Error',
                  },
                  device,
                );
              }
            } else if (history.length) {
              // A tablet that did not hear the answer sends the same operation again.
              const earlier = pick(history);
              const again = await post(
                tenant,
                earlier.path,
                earlier.body,
                device,
              );
              const id = again.body.id ?? again.body.saleReturn?.id;
              if (again.status !== 201 || id !== earlier.id)
                unexpected.push(
                  `reintento ${again.status} ${earlier.path} ${JSON.stringify(again.body)}`,
                );
            }
          };
          for (let wave = 0; wave < 25; wave += 1)
            await Promise.all(Array.from({ length: 6 }, (_, n) => act(n % 2)));
        }),
      );

      expect(unexpected).toEqual([]);
      expect(tally.get(201) ?? 0).toBeGreaterThan(30);
      expect(
        await ledgerViolations(
          dataSource,
          tenants.map((tenant) => tenant.businessId),
        ),
      ).toEqual([]);
      process.stdout.write(
        `concurrency day ${JSON.stringify(Object.fromEntries(tally))}\n`,
      );
    }, 240_000);
  });
  // Runs last: it needs the movements and the voided sales of the day above.
  describe('the database as the last barrier', () => {
    const ids = () => tenants.map((tenant) => tenant.businessId);

    it('refuses a second cash movement of a category for the same origin', async () => {
      await expect(
        dataSource.query(
          `INSERT INTO cash_movements (business_id, client_operation_id, direction, category, amount_cents, source_type, source_id, created_by_user_id)
           SELECT business_id, gen_random_uuid(), direction, category, amount_cents, source_type, source_id, created_by_user_id
           FROM cash_movements WHERE business_id = ANY($1) LIMIT 1`,
          [ids()],
        ),
      ).rejects.toMatchObject({
        driverError: {
          code: '23505',
          constraint: 'uq_cash_movements_business_category_source',
        },
      });
    });

    it('migrates a database with voided sales, taking each reason from the audit', async () => {
      const reasons = () =>
        dataSource.query<{ id: string; reason: string | null }[]>(
          `SELECT id, void_reason AS reason FROM sales WHERE business_id = ANY($1) AND state = 'voided' ORDER BY id`,
          [ids()],
        );
      const before = await reasons();
      expect(before.length).toBeGreaterThan(0);
      expect(before.every((sale) => sale.reason)).toBe(true);
      await dataSource.undoLastMigration({ transaction: 'all' });
      await dataSource.runMigrations({ transaction: 'all' });
      expect(await reasons()).toEqual(before);
      expect(await ledgerViolations(dataSource, ids())).toEqual([]);
    });
  });
});

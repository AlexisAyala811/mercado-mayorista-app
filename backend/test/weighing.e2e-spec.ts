import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import request from 'supertest';
import { IsNull, type DataSource } from 'typeorm';

import { AuditEventEntity } from '../src/shared/audit/audit-event.entity.js';
import type { AuditService } from '../src/shared/audit/audit.service.js';
import { configureHttpApplication } from '../src/configure-http-application.js';
import type { SessionIdentity } from '../src/modules/identity/application/ports/session-identity-reader.js';
import { BusinessEntity } from '../src/modules/identity/entities/business.entity.js';
import { UserEntity, UserRole } from '../src/modules/identity/entities/user.entity.js';
import { PasswordHasher } from '../src/modules/identity/security/password-hasher.js';
import { RegisterSackWeight } from '../src/modules/reception-and-purchases/reception/application/register-sack-weight.js';
import { ReceptionEntity } from '../src/modules/reception-and-purchases/reception/entities/reception.entity.js';
import { ReceptionSackEntity } from '../src/modules/reception-and-purchases/reception/entities/reception-sack.entity.js';
import { PostgresWeighingUnitOfWork } from '../src/modules/reception-and-purchases/reception/infrastructure/postgres-weighing.js';

// Spec 002, T226: the weighing use case guarantees on PostgreSQL — concurrent
// resends of one order, operation-id conflicts and rollback when auditing fails.
describe('Sack weighing (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  let token: string;
  let identity: SessionIdentity;
  let varietyId: string;
  const password = `Strong-${randomUUID()}`;
  const prefix = `pe-${randomUUID()}`;

  const http = () => request(app.getHttpServer());
  const post = (path: string, body: object) =>
    http().post(path).set('Authorization', `Bearer ${token}`).send(body);

  async function newReception() {
    const providerId = (
      await post('/api/v1/catalog/providers', {
        name: `Proveedor ${randomUUID().slice(0, 8)}`,
      }).expect(201)
    ).body.id;
    return (
      await post('/api/v1/receptions', {
        clientOperationId: randomUUID(),
        driverName: 'Conductor E2E',
        expectedVarietyIds: [varietyId],
        providerId,
        receivedOn: new Intl.DateTimeFormat('en-CA', {
          timeZone: 'America/Lima',
        }).format(new Date()),
      }).expect(201)
    ).body as { id: string; version: number };
  }
  const sack = (version: number, overrides: object = {}) => ({
    clientOperationId: randomUUID(),
    expectedReceptionVersion: version,
    grossWeightKg: '52.5',
    tareKg: '0.5',
    varietyId,
    ...overrides,
  });

  beforeAll(async () => {
    dataSource = (await import('../src/platform/database/data-source.js')).default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });

    const businesses = dataSource.getRepository(BusinessEntity);
    const users = dataSource.getRepository(UserEntity);
    const business = await businesses.save(
      businesses.create({ displayName: 'Pesaje E2E', isActive: true }),
    );
    const user = await users.save(
      users.create({
        businessId: business.id,
        isActive: true,
        passwordHash: await new PasswordHasher().hash(password),
        role: UserRole.Wholesaler,
        username: prefix,
      }),
    );
    identity = {
      businessId: business.id,
      businessName: business.displayName,
      expiresAt: new Date(Date.now() + 3_600_000),
      role: UserRole.Wholesaler,
      sessionId: randomUUID(),
      userId: user.id,
      username: prefix,
    };

    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();
    token = (
      await http()
        .post('/api/v1/auth/sessions')
        .send({ password, username: prefix })
        .expect(201)
    ).body.accessToken;
    varietyId = (
      await post('/api/v1/catalog/varieties', {
        name: `Peruanita ${prefix}`,
      }).expect(201)
    ).body.id;
  });

  afterAll(async () => {
    if (app) await app.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  // Spec 031 (CL-31-19): the driver is optional; blank is saved as none and a blank driver is still refused in the table.
  it('records a reception without a driver and keeps refusing a blank one in the table', async () => {
    const providerId = (
      await post('/api/v1/catalog/providers', { name: `Proveedor ${randomUUID().slice(0, 8)}` }).expect(201)
    ).body.id;
    const receivedOn = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date());
    const body = { clientOperationId: randomUUID(), driverName: '  ', expectedVarietyIds: [varietyId], providerId, receivedOn };
    const created = (await post('/api/v1/receptions', body).expect(201)).body as { id: string; driverName: string | null };
    expect(created.driverName).toBeNull();
    const retried = (await post('/api/v1/receptions', { ...body, driverName: undefined }).expect(201)).body as { id: string };
    expect(retried.id).toBe(created.id);
    await expect(
      dataSource.query('UPDATE "receptions" SET "driver_name" = $1 WHERE "id" = $2', [' ', created.id]),
    ).rejects.toThrow(/ck_receptions_driver_name_nonblank/);
  });

  it('answers five simultaneous resends of one order with one sack and one audit event', async () => {
    const reception = await newReception();
    const order = sack(reception.version);
    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        post(`/api/v1/receptions/${reception.id}/sacks`, order).expect(201),
      ),
    );
    const ids = new Set(responses.map((response) => response.body.id));
    expect(ids.size).toBe(1);
    expect(responses[0]!.body).toMatchObject({
      grossWeightKg: '52.500',
      tareKg: '0.500',
      netWeightKg: '52.000',
      sequence: 1,
    });

    const sacks = await dataSource
      .getRepository(ReceptionSackEntity)
      .find({ where: { receptionId: reception.id } });
    expect(sacks).toHaveLength(1);
    const events = await dataSource.getRepository(AuditEventEntity).find({
      where: { action: 'reception.sack-added', resourceId: sacks[0]!.id },
    });
    expect(events).toHaveLength(1);
  });

  it('rejects the order id with another weight and an outdated reception version', async () => {
    const reception = await newReception();
    const order = sack(reception.version);
    await post(`/api/v1/receptions/${reception.id}/sacks`, order).expect(201);

    const reused = await post(`/api/v1/receptions/${reception.id}/sacks`, {
      ...order,
      grossWeightKg: '60',
    }).expect(409);
    expect(reused.body.code).toBe('operation-id-conflict');
    const outdated = await post(
      `/api/v1/receptions/${reception.id}/sacks`,
      sack(reception.version),
    ).expect(409);
    expect(outdated.body.code).toBe('reception-version-conflict');

    expect(
      await dataSource
        .getRepository(ReceptionSackEntity)
        .count({ where: { receptionId: reception.id } }),
    ).toBe(1);
  });

  it('rolls back the sack and the reception version when the audit event fails', async () => {
    const reception = await newReception();
    const failingAudit = {
      record: async () => {
        throw new Error('audit unavailable');
      },
    } as unknown as AuditService;
    const useCase = new RegisterSackWeight(
      new PostgresWeighingUnitOfWork(dataSource, failingAudit),
    );
    await expect(
      useCase.execute(identity, reception.id, sack(reception.version)),
    ).rejects.toThrow('audit unavailable');

    expect(
      await dataSource
        .getRepository(ReceptionSackEntity)
        .count({ where: { receptionId: reception.id } }),
    ).toBe(0);
    const stored = await dataSource
      .getRepository(ReceptionEntity)
      .findOneByOrFail({ id: reception.id });
    expect(stored.version).toBe(reception.version);
  });
  it('corrects, withdraws and closes over HTTP, closing once under five simultaneous resends', async () => {
    const reception = await newReception();
    const url = `/api/v1/receptions/${reception.id}`;
    const first = (await post(`${url}/sacks`, sack(0)).expect(201)).body;
    const second = (await post(`${url}/sacks`, sack(1)).expect(201)).body;

    const corrected = (
      await http()
        .patch(`${url}/sacks/${first.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(sack(2, { grossWeightKg: '50' }))
        .expect(200)
    ).body;
    expect(corrected).toMatchObject({
      correctedFromSackId: first.id,
      netWeightKg: '49.500',
      sequence: 1,
    });
    await post(`${url}/sacks/${second.id}/void`, {
      clientOperationId: randomUUID(),
      expectedReceptionVersion: 3,
      reason: 'Saco duplicado',
    }).expect(201);

    const close = {
      clientOperationId: randomUUID(),
      expectedReceptionVersion: 4,
    };
    const closes = await Promise.all(
      Array.from({ length: 5 }, () =>
        post(`${url}/close-weighing`, close).expect(201),
      ),
    );
    expect(new Set(closes.map((response) => response.body.version))).toEqual(
      new Set([5]),
    );
    const closedEvents = await dataSource.getRepository(AuditEventEntity).find({
      where: { action: 'reception.weighing-closed', resourceId: reception.id },
    });
    expect(closedEvents).toHaveLength(1);
    expect(closedEvents[0]!.details).toMatchObject({
      sackCount: 1,
      totalWeightKg: '49.500',
      varietyCount: 1,
    });

    const reason = 'Tara mal registrada';
    const fixed = (
      await post(`${url}/sacks/${corrected.id}/correct-closed`, {
        ...sack(5, { grossWeightKg: '50', tareKg: '1' }),
        reason,
      }).expect(201)
    ).body;
    expect(fixed).toMatchObject({
      correctionReason: reason,
      netWeightKg: '49.000',
    });
    const active = await dataSource
      .getRepository(ReceptionSackEntity)
      .find({ where: { receptionId: reception.id, voidedAt: IsNull() } });
    expect(active.map((item) => item.id)).toEqual([fixed.id]);
  });
});

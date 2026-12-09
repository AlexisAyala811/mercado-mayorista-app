import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import request from 'supertest';
import type { DataSource } from 'typeorm';

import { configureHttpApplication } from '../src/configure-http-application.js';
import { BusinessEntity } from '../src/modules/identity/entities/business.entity.js';
import { SessionEntity } from '../src/modules/identity/entities/session.entity.js';
import { UserEntity, UserRole } from '../src/modules/identity/entities/user.entity.js';
import { PasswordHasher } from '../src/modules/identity/security/password-hasher.js';
import { AuditEventEntity } from '../src/shared/audit/audit-event.entity.js';

// Spec 001 (HU07, HU12) over HTTP on PostgreSQL: the Mayorista manages the
// assistants of the business, and every change that removes access closes the
// open sessions. The tests share state and run in order. The login limit is
// five per minute, so the whole file signs in exactly five times.
describe('Assistant accounts and replacements (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  let owner: string;
  let outsider: string;
  let businessId: string;
  let assistantId: string;
  let assistantToken: string;
  let delegationId: string;
  const password = `Strong-${randomUUID()}`;
  const assistantPassword = `Helper-${randomUUID()}`;
  const newPassword = `Reset-${randomUUID()}`;
  const prefix = `as-${randomUUID().slice(0, 18)}`;
  const assistantName = `${prefix}-assistant`;

  const http = () => request(app.getHttpServer());
  const as = (token: string) => ({
    delete: (path: string) => http().delete(path).set('Authorization', `Bearer ${token}`),
    get: (path: string) => http().get(path).set('Authorization', `Bearer ${token}`),
    patch: (path: string, body: object) => http().patch(path).set('Authorization', `Bearer ${token}`).send(body),
    post: (path: string, body: object) => http().post(path).set('Authorization', `Bearer ${token}`).send(body),
  });
  const login = (username: string, secret: string) =>
    http().post('/api/v1/auth/sessions').send({ password: secret, username });
  const replacement = () => ({
    expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
    startsAt: new Date(Date.now() - 60_000).toISOString(),
  });
  const auditCount = (action: string) =>
    dataSource.getRepository(AuditEventEntity).countBy({ action, businessId, resourceId: assistantId });

  beforeAll(async () => {
    dataSource = (await import('../src/platform/database/data-source.js')).default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });

    const hash = await new PasswordHasher().hash(password);
    const businesses = dataSource.getRepository(BusinessEntity);
    const users = dataSource.getRepository(UserEntity);
    const mine = await businesses.save(businesses.create({ displayName: 'Negocio Encargados E2E', isActive: true }));
    const other = await businesses.save(businesses.create({ displayName: 'Negocio ajeno E2E', isActive: true }));
    businessId = mine.id;
    for (const [id, suffix] of [[mine.id, 'owner'], [other.id, 'outsider']] as const)
      await users.save(users.create({ businessId: id, isActive: true, passwordHash: hash, role: UserRole.Wholesaler, username: `${prefix}-${suffix}` }));

    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();

    owner = ((await login(`${prefix}-owner`, password).expect(201)).body as { accessToken: string }).accessToken;
    outsider = ((await login(`${prefix}-outsider`, password).expect(201)).body as { accessToken: string }).accessToken;
  });

  afterAll(async () => {
    await app?.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('creates an assistant without exposing the password hash, and rejects a duplicate or a short password', async () => {
    const created = await as(owner)
      .post('/api/v1/identity/assistants', { password: assistantPassword, username: assistantName })
      .expect(201);
    assistantId = (created.body as { id: string }).id;
    expect(created.body).toMatchObject({ businessId, isActive: true, role: 'assistant', username: assistantName });
    expect(JSON.stringify(created.body)).not.toMatch(/passwordHash|password_hash|scrypt/);

    await as(owner).post('/api/v1/identity/assistants', { password: assistantPassword, username: assistantName.toUpperCase() }).expect(409);
    await as(owner).post('/api/v1/identity/assistants', { password: 'short', username: `${prefix}-second` }).expect(400);

    const mine = await as(owner).get('/api/v1/identity/assistants?limit=100').expect(200);
    expect((mine.body as { items: { id: string }[] }).items.map((item) => item.id)).toEqual([assistantId]);
    expect(JSON.stringify(mine.body)).not.toMatch(/passwordHash|password_hash/);
    expect(await auditCount('assistant.created')).toBe(1);
  });

  it('keeps another business away from the assistant', async () => {
    const theirs = await as(outsider).get('/api/v1/identity/assistants?limit=100').expect(200);
    expect(JSON.stringify(theirs.body)).not.toContain(assistantId);
    await as(outsider).patch(`/api/v1/identity/assistants/${assistantId}/password`, { password: newPassword }).expect(404);
    await as(outsider).delete(`/api/v1/identity/assistants/${assistantId}`).expect(404);
    await as(outsider).post(`/api/v1/identity/assistants/${assistantId}/delegations`, replacement()).expect(404);
  });

  it('closes every open session when the wholesaler resets the password', async () => {
    await as(owner).post(`/api/v1/identity/assistants/${assistantId}/delegations`, replacement()).expect(201);
    assistantToken = ((await login(assistantName, assistantPassword).expect(201)).body as { accessToken: string }).accessToken;
    await as(assistantToken).get('/api/v1/auth/session').expect(200);
    // The assistant cannot manage accounts.
    await as(assistantToken).post('/api/v1/identity/assistants', { password: newPassword, username: `${prefix}-third` }).expect(403);

    await as(owner).patch(`/api/v1/identity/assistants/${assistantId}/password`, { password: newPassword }).expect(204);

    await as(assistantToken).get('/api/v1/auth/session').expect(401);
    const stored = await dataSource.getRepository(UserEntity).findOne({ select: { id: true, passwordHash: true }, where: { id: assistantId } });
    await expect(new PasswordHasher().verify(newPassword, stored!.passwordHash)).resolves.toBe(true);
    await expect(new PasswordHasher().verify(assistantPassword, stored!.passwordHash)).resolves.toBe(false);
    expect(await auditCount('assistant.password-reset')).toBe(1);
  });

  it('closes the session when the replacement is revoked, and revokes it only once', async () => {
    assistantToken = ((await login(assistantName, newPassword).expect(201)).body as { accessToken: string }).accessToken;
    const listed = await as(owner).get('/api/v1/identity/delegations?limit=100').expect(200);
    delegationId = (listed.body as { items: { id: string; revokedAt: string | null }[] }).items.find((item) => item.revokedAt === null)!.id;

    await as(outsider).delete(`/api/v1/identity/delegations/${delegationId}`).expect(404);
    await as(assistantToken).get('/api/v1/auth/session').expect(200);
    await as(owner).delete(`/api/v1/identity/delegations/${delegationId}`).expect(204);

    await as(assistantToken).get('/api/v1/auth/session').expect(401);
    await as(owner).delete(`/api/v1/identity/delegations/${delegationId}`).expect(404);
    const after = await as(owner).get('/api/v1/identity/delegations?limit=100').expect(200);
    expect((after.body as { items: { id: string; revokedAt: string | null }[] }).items.find((item) => item.id === delegationId)!.revokedAt).not.toBeNull();
  });

  it('closes the sessions and blocks the login of a deactivated assistant', async () => {
    await as(owner).post(`/api/v1/identity/assistants/${assistantId}/delegations`, replacement()).expect(201);
    const sessions = dataSource.getRepository(SessionEntity);
    const open = await sessions.save(
      sessions.create({
        expiresAt: new Date(Date.now() + 60 * 60_000),
        revokedAt: null,
        tokenHash: createHash('sha256').update(randomBytes(32)).digest('hex'),
        userId: assistantId,
      }),
    );

    await as(owner).delete(`/api/v1/identity/assistants/${assistantId}`).expect(204);

    expect((await sessions.findOneByOrFail({ id: open.id })).revokedAt).not.toBeNull();
    await login(assistantName, newPassword).expect(401);
    await as(owner).delete(`/api/v1/identity/assistants/${assistantId}`).expect(404);
    await as(owner).patch(`/api/v1/identity/assistants/${assistantId}/password`, { password: assistantPassword }).expect(422);
    const listed = await as(owner).get('/api/v1/identity/assistants?limit=100').expect(200);
    expect((listed.body as { items: { isActive: boolean }[] }).items).toEqual([expect.objectContaining({ isActive: false })]);
    expect(await auditCount('assistant.deactivated')).toBe(1);
  });
});

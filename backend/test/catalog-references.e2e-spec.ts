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
import { AuditEventEntity } from '../src/shared/audit/audit-event.entity.js';

// RF03 and RF04 (and the carriers of spec 004) over HTTP on PostgreSQL, with the catalog cache switched on as
// in production (spec 013): the Mayorista edits and deactivates references,
// the change is visible on the very next read, and nobody else can make it.
describe.each([
  { audit: 'provider', path: 'catalog/providers' },
  { audit: 'buyer', path: 'catalog/buyers' },
  { audit: 'potato-variety', path: 'catalog/varieties' },
  { audit: 'carrier', path: 'logistics/carriers' },
])('Catalog references: $path (PostgreSQL)', ({ audit, path }) => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  let owner: string;
  let outsider: string;
  let assistant: string;
  let businessId: string;
  let id: string;
  const password = `Strong-${randomUUID()}`;
  const prefix = `cat-${randomUUID().slice(0, 18)}`;
  const first = `Referencia ${randomUUID().slice(0, 8)}`;
  const second = `Segunda ${randomUUID().slice(0, 8)}`;
  const renamed = `Renombrada ${randomUUID().slice(0, 8)}`;

  const http = () => request(app.getHttpServer());
  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
  const list = async (token: string) =>
    ((await http().get(`/api/v1/${path}?limit=100`).set(auth(token)).expect(200)).body as { items: { id: string; name: string }[] }).items;
  const create = (token: string, name: string) => http().post(`/api/v1/${path}`).set(auth(token)).send({ name });
  const patch = (token: string, target: string, body: object) => http().patch(`/api/v1/${path}/${target}`).set(auth(token)).send(body);
  const remove = (token: string, target: string) => http().delete(`/api/v1/${path}/${target}`).set(auth(token));

  beforeAll(async () => {
    dataSource = (await import('../src/platform/database/data-source.js')).default;
    if (!dataSource.isInitialized) await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });

    const hash = await new PasswordHasher().hash(password);
    const businesses = dataSource.getRepository(BusinessEntity);
    const users = dataSource.getRepository(UserEntity);
    const mine = await businesses.save(businesses.create({ displayName: `Referencias E2E ${path}`, isActive: true }));
    const other = await businesses.save(businesses.create({ displayName: `Referencias ajenas ${path}`, isActive: true }));
    businessId = mine.id;
    for (const [business, suffix] of [[mine.id, 'owner'], [other.id, 'outsider']] as const)
      await users.save(users.create({ businessId: business, isActive: true, passwordHash: hash, role: UserRole.Wholesaler, username: `${prefix}-${suffix}` }));

    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();

    const login = async (username: string) =>
      ((await http().post('/api/v1/auth/sessions').send({ password, username }).expect(201)).body as { accessToken: string }).accessToken;
    owner = await login(`${prefix}-owner`);
    outsider = await login(`${prefix}-outsider`);
    const helper = (await http().post('/api/v1/identity/assistants').set(auth(owner)).send({ password, username: `${prefix}-helper` }).expect(201)).body as { id: string };
    await http()
      .post(`/api/v1/identity/assistants/${helper.id}/delegations`)
      .set(auth(owner))
      .send({ expiresAt: new Date(Date.now() + 3_600_000).toISOString(), startsAt: new Date(Date.now() - 60_000).toISOString() })
      .expect(201);
    assistant = await login(`${prefix}-helper`);
  });

  afterAll(async () => {
    await app?.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('shows an edit on the very next read, even with the list cached', async () => {
    expect(await list(owner)).toEqual([]);
    id = ((await create(owner, first).expect(201)).body as { id: string }).id;
    expect((await list(owner)).map((item) => item.name)).toEqual([first]);

    await patch(owner, id, { name: `  ${renamed}  ` }).expect(200);
    expect((await list(owner)).map((item) => item.name)).toEqual([renamed]);
    expect((await list(assistant)).map((item) => item.name)).toEqual([renamed]);
  });

  it('rejects an empty change and a name already used by an active reference', async () => {
    const other = ((await create(owner, second).expect(201)).body as { id: string }).id;
    await patch(owner, id, {}).expect(400);
    await patch(owner, other, { name: renamed }).expect(409);
    await create(owner, renamed).expect(409);
    expect((await list(owner)).map((item) => item.name).sort()).toEqual([renamed, second].sort());
  });

  it('gives the assistant reading only and another business nothing', async () => {
    await create(assistant, 'No debe crearse').expect(403);
    await patch(assistant, id, { name: 'No' }).expect(403);
    await remove(assistant, id).expect(403);
    await patch(outsider, id, { name: 'Ajeno' }).expect(404);
    await remove(outsider, id).expect(404);
    expect(await list(outsider)).toEqual([]);
    expect((await list(owner)).find((item) => item.id === id)?.name).toBe(renamed);
  });

  // Spec 033: the sale sheet clears a phone by sending it empty.
  (audit === 'potato-variety' ? it.skip : it)('clears an optional phone when it is sent empty', async () => {
    const created = (await http().post(`/api/v1/${path}`).set(auth(owner)).send({ name: `Con teléfono ${randomUUID().slice(0, 8)}`, phone: '988000111' }).expect(201)).body as { id: string; phone: string | null };
    expect(created.phone).toBe('988000111');
    await patch(owner, created.id, { phone: '' }).expect(200);
    const stored = (await list(owner)).find((item) => item.id === created.id) as { phone?: string | null } | undefined;
    expect(stored?.phone).toBeNull();
  });

  it('removes a deactivated reference from the next read and audits each change once', async () => {
    await remove(owner, id).expect(204);
    expect((await list(owner)).map((item) => item.id)).not.toContain(id);
    await patch(owner, id, { name: 'Otra' }).expect(404);
    await remove(owner, id).expect(404);
    // The name of an inactive reference can be used again.
    await create(owner, renamed).expect(201);

    const events = dataSource.getRepository(AuditEventEntity);
    expect(await events.countBy({ action: `${audit}.updated`, businessId, resourceId: id })).toBe(1);
    expect(await events.countBy({ action: `${audit}.deactivated`, businessId, resourceId: id })).toBe(1);
  });
});

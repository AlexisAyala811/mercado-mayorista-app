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

// Spec 036 (RQ-36-02): tablets behind one address do not spend each other's
// requests, the address still has a ceiling and passwords stay protected.
describe('Rate limit per session and per address (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  let tokens: string[];
  const password = `Strong-${randomUUID()}`;
  const prefix = `rl-${randomUUID().slice(0, 8)}`;
  const previous = { session: process.env.THROTTLE_LIMIT, address: process.env.THROTTLE_ADDRESS_LIMIT };
  const http = () => request(app.getHttpServer());
  const varieties = (token: string) => http().get('/api/v1/catalog/varieties').set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    process.env.THROTTLE_LIMIT = '3';
    process.env.THROTTLE_ADDRESS_LIMIT = '8';
    dataSource = (await import('../src/platform/database/data-source.js')).default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });
    const hash = await new PasswordHasher().hash(password);
    const business = await dataSource.getRepository(BusinessEntity).save({ displayName: prefix, isActive: true });
    for (const index of [1, 2, 3])
      await dataSource.getRepository(UserEntity).save({ businessId: business.id, isActive: true, passwordHash: hash, role: UserRole.Wholesaler, username: `${prefix}-${index}` });
    const { AppModule } = await import('../src/app.module.js');
    const fixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = fixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();
    tokens = [];
    for (const index of [1, 2, 3])
      tokens.push((await http().post('/api/v1/auth/sessions').send({ username: `${prefix}-${index}`, password }).expect(201)).body.accessToken as string);
  });

  afterAll(async () => {
    process.env.THROTTLE_LIMIT = previous.session;
    process.env.THROTTLE_ADDRESS_LIMIT = previous.address;
    if (previous.session === undefined) delete process.env.THROTTLE_LIMIT;
    if (previous.address === undefined) delete process.env.THROTTLE_ADDRESS_LIMIT;
    if (app) await app.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('counts each session apart and stops the address at its ceiling', async () => {
    const [first, second, third] = tokens as [string, string, string];
    for (let n = 0; n < 3; n += 1) await varieties(first).expect(200);
    await varieties(first).expect(429);
    // Another tablet behind the same address still works.
    for (let n = 0; n < 3; n += 1) await varieties(second).expect(200);
    // 3 accepted of the first and 3 of the second: the ceiling of 8 leaves two
    // for the third, although its own session would allow three.
    await varieties(third).expect(200);
    await varieties(third).expect(200);
    await varieties(third).expect(429);
  });

  it('keeps passwords limited by address even with an invented token', async () => {
    // The three sign-ins above and two more fill the five of the minute.
    for (let n = 0; n < 2; n += 1)
      await http().post('/api/v1/auth/sessions').set('Authorization', `Bearer invented-${n}`).send({ username: `${prefix}-1`, password: 'wrong-password-here' }).expect(401);
    await http().post('/api/v1/auth/sessions').set('Authorization', 'Bearer invented-again').send({ username: `${prefix}-1`, password: 'wrong-password-here' }).expect(429);
  });
});

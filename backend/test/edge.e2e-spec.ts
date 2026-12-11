import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import type { DataSource } from 'typeorm';

import { configureHttpApplication } from '../src/configure-http-application.js';

// Spec 038: the API as it runs behind a CDN and the proxy of the host. Every
// request arrives through «client, edge, router»: with one trusted hop,
// Express takes the router as the client.
describe('Behind a CDN (PostgreSQL)', () => {
  let dataSource: DataSource;
  let app: NestExpressApplication<Server>;
  const routers = ['10.20.0.1', '10.20.0.2'];

  const through = (client: string, router: number) =>
    request(app.getHttpServer())
      .post('/api/v1/auth/sessions')
      .set('X-Forwarded-For', `${client}, 172.70.1.1, ${routers[router % 2]}`)
      .set('CF-Connecting-IP', client)
      .send({
        username: 'nadie-en-la-cdn',
        password: 'Contrasena-incorrecta-1',
      });

  beforeAll(async () => {
    process.env.TRUST_PROXY = '1';
    process.env.CLIENT_ADDRESS_HEADER = 'cf-connecting-ip';
    process.env.THROTTLE_SHARED_CREDENTIALS = 'true';
    dataSource = (await import('../src/platform/database/data-source.js'))
      .default;
    await dataSource.initialize();
    await dataSource.runMigrations({ transaction: 'all' });
    const { AppModule } = await import('../src/app.module.js');
    const fixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = fixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app);
    await app.init();
  });

  afterAll(async () => {
    process.env.THROTTLE_SHARED_CREDENTIALS = 'false';
    if (app) await app.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it.each([
    '/api/v1/health/live',
    '/api/v1/catalog/varieties',
    '/api/v1/no-existe',
  ])('tells every cache not to keep %s', async (path) => {
    const answer = await request(app.getHttpServer()).get(path);
    expect(answer.headers['cache-control']).toBe('private, no-store');
  });

  it('keeps the policy a resource declares for itself', async () => {
    const answer = await request(app.getHttpServer())
      .get('/api/v1/health/ready')
      .expect(200);
    expect(answer.headers['cache-control']).toContain('no-store');
  });

  it('counts sign-ins by client, whatever proxy carries them', async () => {
    const statuses: number[] = [];
    for (let n = 0; n < 7; n += 1)
      statuses.push((await through('203.0.113.10', n)).status);
    expect(statuses).toEqual([401, 401, 401, 401, 401, 429, 429]);
  });

  // Spec 041: two instances over one database share the sign-in count.
  it('counts the sign-ins of every instance together', async () => {
    const { AppModule } = await import('../src/app.module.js');
    const fixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const second = fixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(second);
    await second.init();
    try {
      const statuses: number[] = [];
      for (let n = 0; n < 7; n += 1)
        statuses.push(
          (
            await request((n % 2 ? second : app).getHttpServer())
              .post('/api/v1/auth/sessions')
              .set('X-Forwarded-For', '203.0.113.55, 172.70.1.1, 10.20.0.1')
              .set('CF-Connecting-IP', '203.0.113.55')
              .send({
                username: 'nadie-en-dos',
                password: 'Contrasena-incorrecta-1',
              })
          ).status,
        );
      expect(statuses).toEqual([401, 401, 401, 401, 401, 429, 429]);
      const stored = await dataSource.query<{ key: string }[]>(
        'SELECT "key" FROM "rate_limit_windows"',
      );
      expect(stored.map((row) => row.key).join()).not.toContain('203.0.113.55');
    } finally {
      await second.close();
    }
  });

  it('does not make another client pay for it behind the same proxies', async () => {
    expect((await through('203.0.113.99', 0)).status).toBe(401);
    expect((await through('203.0.113.99', 1)).status).toBe(401);
  });
});

import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import type { Server } from 'node:http';
import { configureHttpApplication } from '../src/configure-http-application.js';

describe('Health (e2e)', () => {
  let app: INestApplication<Server>;

  beforeAll(async () => {
    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureHttpApplication(app as NestExpressApplication);
    await app.init();
  });

  it('reports process and database readiness', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/health/live')
      .expect(200)
      .expect({ status: 'ok' });
    await request(app.getHttpServer()).get('/api/v1/health/ready').expect(200);
  });

  // Spec 029: only GET / answers outside the api/v1 prefix.
  it('serves the public landing page at the domain root and nothing else', async () => {
    const page = await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /text\/html/);
    expect(page.headers['content-security-policy']).toContain("default-src 'none'");
    expect(page.text).toContain('base de datos conectada');
    await request(app.getHttpServer())
      .get('/fondo-mercado.webp')
      .expect(200)
      .expect('Content-Type', /image\/webp/);
    await request(app.getHttpServer()).get('/health/ready').expect(404);
    await request(app.getHttpServer()).post('/').expect(404);
  });

  afterAll(async () => {
    if (app) await app.close();
  });
});

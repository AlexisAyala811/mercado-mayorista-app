import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { applyOperationSummaries } from './platform/openapi/operation-summaries.js';

import { ApiExceptionFilter } from './platform/common/http/api-exception.filter.js';
import { parseTrustProxy } from './platform/config/environment.schema.js';
import { requestContextMiddleware } from './platform/common/http/request-context.middleware.js';

export function configureHttpApplication(app: NestExpressApplication) {
  const config = app.get(ConfigService);
  const origins = config
    .getOrThrow<string>('CORS_ORIGINS')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.set(
    'trust proxy',
    parseTrustProxy(config.getOrThrow<string>('TRUST_PROXY')),
  );
  // Spec 029: only the public landing page answers at the domain root.
  app.setGlobalPrefix('api/v1', {
    exclude: [
      { method: RequestMethod.GET, path: '/' },
      { method: RequestMethod.GET, path: 'fondo-mercado.webp' },
    ],
  });
  app.useSecurityHeaders();
  app.use(requestContextMiddleware);
  app.useBodyParser('json', { limit: '100kb' });
  app.useBodyParser('urlencoded', { extended: true, limit: '100kb' });
  app.enableShutdownHooks();
  app.enableCors({ origin: origins });
  app.useGlobalPipes(
    new ValidationPipe({
      forbidNonWhitelisted: true,
      transform: true,
      whitelist: true,
    }),
  );
  app.useGlobalFilters(new ApiExceptionFilter(app.get(HttpAdapterHost)));

  if (config.getOrThrow<boolean>('OPENAPI_ENABLED')) {
    const openApiConfig = new DocumentBuilder()
      .setTitle('Mercado API')
      .setDescription(
        'Contrato central para la gestión comercial mayorista de papa.',
      )
      .setVersion('1.0.0')
      .addBearerAuth(
        { bearerFormat: 'opaque', scheme: 'bearer', type: 'http' },
        'session',
      )
      .build();
    const documentFactory = () => {
      const document = SwaggerModule.createDocument(app, openApiConfig);
      applyOperationSummaries(document);
      return document;
    };
    SwaggerModule.setup('api/v1/docs', app, documentFactory, {
      jsonDocumentUrl: 'api/v1/openapi.json',
      raw: ['json'],
    });
  }
}

import { Controller, Get, Header, StreamableFile } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

import { MARKET_WEBP_BASE64 } from './landing-background.js';
import { renderLandingPage } from './landing-page.js';

const marketPhoto = Buffer.from(MARKET_WEBP_BASE64, 'base64');

// Spec 029: GET / and its background photo, outside the api/v1 prefix (see
// configureHttpApplication). Public, read-only and without session: the page
// only checks that the database answers, with a short limit so a slow
// database never blocks it.
@ApiExcludeController()
@Controller()
export class LandingController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'no-store')
  @Header(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  )
  async page(): Promise<string> {
    return renderLandingPage(await this.databaseReady());
  }

  @Get('fondo-mercado.webp')
  @Header('Content-Type', 'image/webp')
  @Header('Cache-Control', 'public, max-age=86400')
  photo(): StreamableFile {
    return new StreamableFile(marketPhoto);
  }

  private async databaseReady(): Promise<boolean> {
    try {
      await Promise.race([
        this.dataSource.query('SELECT 1'),
        new Promise((_resolve, reject) =>
          setTimeout(() => reject(new Error('timeout')), 2000),
        ),
      ]);
      return true;
    } catch {
      return false;
    }
  }
}

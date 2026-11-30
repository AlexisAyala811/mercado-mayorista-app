import { Controller, Get, Header } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

import { renderLandingPage } from './landing-page.js';

// Spec 029: GET / outside the api/v1 prefix (see configureHttpApplication).
// Public, read-only and without session: it only checks that the database
// answers, with a short limit so a slow database never blocks the page.
@ApiExcludeController()
@Controller()
export class LandingController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'no-store')
  @Header(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  )
  async page(): Promise<string> {
    return renderLandingPage(await this.databaseReady());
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

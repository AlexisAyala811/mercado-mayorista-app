import { APP_DOWNLOAD_URL, REPOSITORY_URL, renderLandingPage } from './landing-page.js';

describe('Landing page (spec 029)', () => {
  it('shows the project, the live status and the public links', () => {
    const html = renderLandingPage(true);
    expect(html).toContain('<html lang="es">');
    expect(html).toContain('MAÑAY');
    expect(html).toContain('Servidor en línea · base de datos conectada');
    expect(html).toContain(`href="${APP_DOWNLOAD_URL}"`);
    expect(html).toContain(`href="${REPOSITORY_URL}"`);
    expect(html).toContain('href="/api/v1/health/ready"');
  });

  it('says when the database does not answer', () => {
    expect(renderLandingPage(false)).toContain('base de datos no disponible por ahora');
  });

  it('carries no scripts', () => {
    expect(renderLandingPage(true)).not.toMatch(/<script/i);
  });
});

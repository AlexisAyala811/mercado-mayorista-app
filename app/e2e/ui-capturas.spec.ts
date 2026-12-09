import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

import { apiAs, limaDate, operationId, readSeed, storedToken, unique } from './api';
import { signIn } from './sign-in';
import { measureScreen, type Measure } from './ui-medicion';

// Spec 035: screenshots and measurements of every screen at the reference
// sizes. It runs only when UI_SHOTS_DIR says where to leave them.
const target = process.env.UI_SHOTS_DIR;
const sizes = {
  'movil-360': { width: 360, height: 800 },
  'movil-horizontal': { width: 800, height: 360 },
  'tablet-vertical': { width: 800, height: 1280 },
  'tablet-horizontal': { width: 1280, height: 800 },
} as const;
const routes = [
  'home', 'purchase-flow', 'sale-flow', 'purchase-history', 'sales-history', 'logistics', 'debts', 'collections',
  'analytics', 'reports', 'cost-settlements', 'receipts', 'messaging', 'administration', 'audit', 'sync-queue',
];

/** The app scrolls inside a view: grow the window so one picture holds it all. */
async function shoot(page: Page, name: string, size: { width: number; height: number }) {
  const result: Measure = await measureScreen(page);
  const extra = await page.evaluate(() => Math.max(0, ...Array.from(document.querySelectorAll('*')).map((node) => (/(auto|scroll)/.test(getComputedStyle(node).overflowY) && node.clientHeight > innerHeight / 3 ? node.scrollHeight - node.clientHeight : 0))));
  await page.screenshot({ path: `${target}/${name}-visible.png` });
  await page.setViewportSize({ width: size.width, height: Math.min(size.height + extra, 4000) });
  await page.waitForTimeout(250);
  const whole = await measureScreen(page);
  for (const key of ['contrast', 'small', 'overflow', 'cut', 'unnamed', 'tiny'] as const) {
    const seen = new Set(result[key].map((item) => item.text + item.detail));
    result[key].push(...whole[key].filter((item) => !seen.has(item.text + item.detail)));
  }
  await page.screenshot({ path: `${target}/${name}.png` });
  writeFileSync(`${target}/${name}.json`, JSON.stringify(result));
  await page.setViewportSize(size);
}

test.describe('capturas de interfaz', () => {
  test.skip(!target, 'Define UI_SHOTS_DIR para capturar.');
  test.setTimeout(900_000);

  test.beforeAll(async () => {
    if (!target) return;
    mkdirSync(target, { recursive: true });
    // Long names, large amounts and an overdue debt: the data that breaks layouts.
    const api = await apiAs(storedToken());
    const seed = readSeed();
    const suffix = unique();
    const buyer = await api.post('/catalog/buyers', { name: `Comercializadora y Distribuidora Agrícola Santa Rosa ${suffix}`, phone: '987654321', destinationDepartment: 'Madre de Dios' });
    await api.post('/sales', {
      clientOperationId: operationId(), buyerId: buyer.id, destinationDepartment: 'Madre de Dios', discountsCents: 0, freightIncludedInTotal: false,
      paymentMode: 'credit', installments: [{ dueOn: limaDate(-3), amountCents: 12_345_600 }],
      lines: [{ varietyId: seed.varieties[0]!.id, sacks: 800, weightKg: '41152', priceBasis: 'kilogram', unitPriceCents: 300 }],
    });
    await api.dispose();
  });

  for (const [device, size] of Object.entries(sizes)) {
    test(`sesión de Mayorista en ${device}`, async ({ page }) => {
      await page.setViewportSize(size);
      for (const route of routes) {
        await page.goto(`/${route}`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(400);
        await shoot(page, `${route}--${device}`, size);
      }
      await page.goto('/home');
      await page.getByRole('tab', { name: 'Venta' }).click();
      await page.waitForTimeout(300);
      await shoot(page, `home-venta--${device}`, size);
      // Windows over a screen.
      await page.goto('/sale-flow');
      await page.waitForLoadState('networkidle');
      await page.getByRole('button', { name: 'Añadir lote o variedad' }).click();
      await page.waitForTimeout(400);
      await shoot(page, `dialogo-lote--${device}`, size);
      await page.goto('/purchase-history');
      await page.waitForLoadState('networkidle');
      await page.getByRole('button', { name: /^Abonar a / }).first().click();
      await page.waitForTimeout(600);
      await shoot(page, `dialogo-abono--${device}`, size);
    });

    test(`estados de carga, vacío y error en ${device}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.route('**/api/v1/sales**', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ statusCode: 500, message: 'Error interno de prueba.' }) }));
      await page.goto('/sales-history');
      await page.waitForTimeout(1500);
      await shoot(page, `estado-error--${device}`, size);
      await page.unroute('**/api/v1/sales**');
      let release = () => {};
      const held = new Promise<void>((resolve) => { release = resolve; });
      await page.route('**/api/v1/logistics/**', async (route) => { await held; await route.continue(); });
      await page.goto('/logistics');
      await page.waitForTimeout(900);
      await shoot(page, `estado-carga--${device}`, size);
      release();
      await page.waitForLoadState('networkidle');
      await page.unrouteAll({ behavior: 'wait' });
      await page.goto('/purchase-history');
      await page.waitForLoadState('networkidle');
      await page.getByRole('textbox', { name: 'Buscar compras por proveedor' }).fill('zzzz sin resultados');
      await page.waitForTimeout(1200);
      await shoot(page, `estado-vacio--${device}`, size);
    });

    test(`acceso y Administrador en ${device}`, async ({ browser }) => {
      const context = await browser.newContext({ storageState: { cookies: [], origins: [] }, viewport: size });
      const page = await context.newPage();
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await shoot(page, `acceso--${device}`, size);
      if (device === 'tablet-horizontal' || device === 'movil-360') {
        await signIn(page, process.env.E2E_ADMIN_USERNAME!, process.env.E2E_ADMIN_PASSWORD!);
        await expect(page.getByRole('heading', { name: 'Comerciantes' }).first()).toBeVisible();
        await page.waitForLoadState('networkidle');
        await shoot(page, `merchants--${device}`, size);
      }
      await context.close();
    });
  }
});

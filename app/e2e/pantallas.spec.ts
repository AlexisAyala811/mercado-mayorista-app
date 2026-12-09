import { expect, test } from '@playwright/test';

import { watchFailures } from './failures';

// Spec 034: every screen of the Wholesaler opens against the real API without
// a failed request, a script error or an error message on screen. Opening is
// not proof that a screen works: the writing flows are in escrituras.spec.ts.
const routes = [
  'home', 'purchase-flow', 'purchase-history', 'sale-flow', 'sales-history', 'logistics', 'debts', 'collections',
  'analytics', 'reports', 'cost-settlements', 'receipts', 'messaging', 'administration', 'audit', 'sync-queue',
];

test('los catálogos se gestionan dentro de las operaciones: /catalog lleva al menú', async ({ page }) => {
  await page.goto('/catalog');
  await expect(page).toHaveURL(/\/home/);
});

for (const route of routes)
  test(`la pantalla ${route} carga sus datos sin errores`, async ({ page }) => {
    const failures = watchFailures(page);
    await page.goto(`/${route}`);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(new RegExp(`/${route}`));
    await expect(page.getByRole('alert').filter({ visible: true })).toHaveCount(0);
    expect(failures).toEqual([]);
  });

for (const [route, tabs] of [
  ['analytics', ['Rendimiento por variedad', 'Estimaciones y publicaciones', 'Pizarra de precios']],
  ['reports', ['Venta', 'Compra']],
  ['debts', ['Cuentas por cobrar (clientes)']],
] as const)
  test(`las pestañas de ${route} cargan sin errores`, async ({ page }) => {
    const failures = watchFailures(page);
    await page.goto(`/${route}`);
    await page.waitForLoadState('networkidle');
    for (const name of tabs) {
      await page.getByRole('tab', { name }).click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(300);
      await expect(page.getByRole('alert').filter({ visible: true })).toHaveCount(0);
    }
    expect(failures).toEqual([]);
  });

test('«¿Olvidaste tu contraseña?» explica a quién acudir', async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto('/');
  const help = page.getByText(/pide al Mayorista que la restablezca/);
  await expect(help).toHaveCount(0);
  await page.getByRole('button', { name: '¿Olvidaste tu contraseña?' }).click();
  await expect(help).toBeVisible();
  await context.close();
});

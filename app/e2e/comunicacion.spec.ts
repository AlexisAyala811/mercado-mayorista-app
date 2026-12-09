import { expect, test } from '@playwright/test';

import { apiAs, limaDate, readSeed, storedToken, unique } from './api';
import { watchFailures } from './failures';

// Spec 034: messaging with real data, and a sale captured without a network.
test('Mensajería: los avisos salen de las cuentas guardadas', async ({ page }) => {
  const failures = watchFailures(page);
  const seed = readSeed();
  await page.goto('/messaging');
  await page.waitForLoadState('networkidle');
  await page.getByRole('textbox', { name: 'Vencimientos hasta (dd/mm/aaaa)' }).fill(limaDate(30).split('-').reverse().join('/'));
  await page.getByRole('button', { name: 'Consultar avisos' }).click();
  await expect(page.getByText(seed.buyer.name).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText(seed.provider.name).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText(/Vence: \d{2}\/\d{2}\/\d{4}/).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText(/T05:00:00/)).toHaveCount(0);
  expect(failures).toEqual([]);
});

test('Auditoría: las operaciones guardadas dejan rastro consultable', async ({ page }) => {
  const failures = watchFailures(page);
  const api = await apiAs(storedToken());
  const name = `Auditada ${unique()}`;
  const variety = await api.post('/catalog/varieties', { name });
  const events = (await api.get('/audit/events?limit=20')).items as Array<{ resourceId: string; action: string }>;
  expect(events.some((event) => event.resourceId === variety.id)).toBe(true);
  await page.goto('/audit');
  await page.waitForLoadState('networkidle');
  await expect(page.getByText(/variety/i).filter({ visible: true }).first()).toBeVisible();
  expect(failures).toEqual([]);
  await api.dispose();
});

test('sin conexión: la venta queda pendiente y al sincronizar llega una sola vez', async ({ page, context }) => {
  const seed = readSeed();
  const api = await apiAs(storedToken());
  const count = async () => (await api.get('/sales?limit=100')).items.filter((item: any) => item.buyerName === seed.buyer.name && item.totalAmountCents === '12300').length;
  await page.goto('/sale-flow');
  await page.waitForLoadState('networkidle');
  await page.getByRole('textbox', { name: 'Nombre del cliente / comprador' }).fill(seed.buyer.name);
  await page.getByRole('textbox', { name: 'Peso del saco 1 (kg)' }).fill('41');
  await page.getByRole('textbox', { name: 'Precio por kilogramo, lote A (S/)' }).fill('3.00');
  await page.getByRole('textbox', { name: 'Destino' }).fill('Lima');
  await page.getByRole('radio', { name: 'Contado' }).click();

  await context.setOffline(true);
  await page.getByRole('button', { name: 'Guardar venta' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirmar venta' }).click();
  await expect(page.getByText(/pendiente/i).filter({ visible: true }).first()).toBeVisible();
  expect(await count()).toBe(0);

  await context.setOffline(false);
  await expect.poll(async () => {
    const sync = page.getByRole('button', { name: 'Sincronizar pendientes' });
    if (await sync.isVisible().catch(() => false)) await sync.click({ timeout: 1000 }).catch(() => undefined);
    return count();
  }, { timeout: 30_000, intervals: [2000] }).toBe(1);
  await page.waitForTimeout(1500);
  expect(await count(), 'no se duplica').toBe(1);
  await api.dispose();
});

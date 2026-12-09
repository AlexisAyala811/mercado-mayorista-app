import { expect, test } from '@playwright/test';

import { apiAs, limaDate, operationId, readSeed, storedToken, unique } from './api';
import { watchFailures } from './failures';

// Spec 036: lists longer than a page, in the screen and against the real API.
const buyerName = `Lista larga ${unique()}`;

test.beforeAll(async () => {
  const api = await apiAs(storedToken());
  const seed = readSeed();
  const buyer = await api.post('/catalog/buyers', { name: buyerName, destinationDepartment: 'Lima' });
  // The oldest account, found only by searching or by asking for more pages.
  for (let index = 0; index < 55; index += 1)
    await api.post('/sales', {
      clientOperationId: operationId(), buyerId: index === 0 ? buyer.id : seed.buyer.id, destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false,
      paymentMode: 'credit', installments: [{ dueOn: limaDate(9), amountCents: 1000 }],
      lines: [{ varietyId: seed.varieties[0]!.id, sacks: 1, weightKg: '10', priceBasis: 'kilogram', unitPriceCents: 100 }],
    });
  await api.dispose();
});

test('Cobranzas pide una página, encuentra en el servidor y trae el resto al pedirlo', async ({ page }) => {
  const failures = watchFailures(page);
  const requests: string[] = [];
  page.on('request', (request) => { if (request.url().includes('/api/v1/accounts')) requests.push(new URL(request.url()).pathname + new URL(request.url()).search); });
  await page.goto('/collections');
  await page.waitForLoadState('networkidle');
  const cards = page.getByRole('button', { name: /^Ver detalle de/ });
  await expect(cards).toHaveCount(50);
  expect(requests.filter((path) => path.includes('limit=')).every((path) => path.includes('limit=50'))).toBe(true);
  expect(requests.length, 'totales, una página y la caja').toBe(3);
  await page.getByRole('textbox', { name: 'Comprador o referencia' }).fill(buyerName);
  await expect(cards).toHaveCount(1);
  await page.getByRole('button', { name: 'Limpiar búsqueda de cuentas' }).click();
  await expect(cards).toHaveCount(50);
  await page.getByRole('button', { name: /^Cargar más cuentas/ }).click();
  await expect.poll(() => cards.count()).toBeGreaterThan(50);
  expect(failures).toEqual([]);
});

test('Flete y estiba abre con pocas peticiones y alcanza las operaciones anteriores', async ({ page }) => {
  const failures = watchFailures(page);
  let requests = 0;
  page.on('request', (request) => { if (request.url().includes('/api/v1/')) requests += 1; });
  await page.goto('/cost-settlements');
  await page.waitForLoadState('networkidle');
  expect(requests).toBeLessThan(15);
  await page.getByRole('button', { name: 'Compra o venta', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const older = dialog.getByRole('radio', { name: 'Ver operaciones anteriores' });
  const before = await dialog.getByRole('radio').count();
  await older.click();
  await expect(dialog.getByRole('radio', { name: new RegExp(buyerName) })).toHaveCount(1);
  expect(await dialog.getByRole('radio').count()).toBeGreaterThan(before - 1);
  expect(failures).toEqual([]);
});

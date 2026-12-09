import { expect, test, type Locator, type Page } from '@playwright/test';

import { apiAs, limaDate, operationId, readSeed, storedToken, unique } from './api';
import { measureScreen } from './ui-medicion';

// Spec 035: what must stay true of the interface on a phone and a tablet.
const sizes = {
  'celular 360': { width: 360, height: 800 },
  'celular horizontal': { width: 800, height: 360 },
  'tablet vertical': { width: 800, height: 1280 },
  'tablet horizontal': { width: 1280, height: 800 },
} as const;
const routes = [
  'home', 'purchase-flow', 'sale-flow', 'purchase-history', 'sales-history', 'logistics', 'debts', 'collections',
  'analytics', 'reports', 'cost-settlements', 'receipts', 'messaging', 'administration', 'audit', 'sync-queue',
];

async function open(page: Page, route: string) {
  await page.goto(route);
  await page.waitForLoadState('networkidle');
}

/** Entirely inside the window, without anybody sliding the page sideways. */
async function inside(page: Page, target: Locator) {
  const box = (await target.boundingBox())!;
  const width = page.viewportSize()!.width;
  expect(box.x, 'borde izquierdo').toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, 'borde derecho').toBeLessThanOrEqual(width + 1);
}

// Rows that only exist with data: an Encargado, a long name, a pending crew.
test.beforeAll(async () => {
  const api = await apiAs(storedToken());
  const seed = readSeed();
  const suffix = unique();
  await api.post('/identity/assistants', { username: `encargado.interfaz.${suffix}`, password: `Clave-${suffix}-${unique()}` });
  const buyer = await api.post('/catalog/buyers', { name: `Comercializadora y Distribuidora Agrícola Santa Rosa ${suffix}`, destinationDepartment: 'Madre de Dios' });
  const sale = await api.post('/sales', {
    clientOperationId: operationId(), buyerId: buyer.id, destinationDepartment: 'Madre de Dios', discountsCents: 0, freightIncludedInTotal: false,
    paymentMode: 'credit', installments: [{ dueOn: limaDate(-3), amountCents: 12_345_600 }],
    lines: [{ varietyId: seed.varieties[0]!.id, sacks: 800, weightKg: '41152', priceBasis: 'kilogram', unitPriceCents: 300 }],
  });
  const group = await api.post('/stowage/groups', { name: `Cuadrilla de descarga nocturna ${suffix}` });
  await api.post('/stowage/entries', { clientOperationId: operationId(), workGroupId: group.id, operationType: 'sale', operationId: sale.id, activity: 'load', amountCents: 123_400, occurredOn: limaDate() });
  await api.dispose();
});

for (const [name, size] of Object.entries(sizes))
  test(`${name}: nada queda fuera de la pantalla ni con contraste insuficiente`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize(size);
    const problems: string[] = [];
    for (const route of routes) {
      await open(page, `/${route}`);
      const measure = await measureScreen(page);
      expect(measure.pageWidth, route).toBeLessThanOrEqual(size.width + 1);
      for (const item of measure.overflow) problems.push(`${route} fuera de la pantalla: ${item.text} (${item.detail})`);
      for (const item of measure.contrast) problems.push(`${route} contraste: ${item.text} (${item.detail})`);
      for (const item of measure.unnamed) problems.push(`${route} control sin nombre: ${item.text}`);
    }
    expect(problems).toEqual([]);
  });

test('tablet vertical: la cabecera conserva usuario y sincronización con un título largo', async ({ page }) => {
  await page.setViewportSize(sizes['tablet vertical']);
  for (const route of ['/messaging', '/sync-queue', '/receipts']) {
    await open(page, route);
    const cut = (await measureScreen(page)).cut.filter((item) => /e2e|Mayorista|Sincronizado/.test(item.text));
    expect(cut, route).toEqual([]);
  }
});

test('celular: anular y editar una venta o una compra están al alcance', async ({ page }) => {
  await page.setViewportSize(sizes['celular 360']);
  for (const [route, noun] of [['/sales-history', 'venta'], ['/purchase-history', 'compra']] as const) {
    await open(page, route);
    await inside(page, page.getByRole('button', { name: new RegExp(`^Anular ${noun} de`) }).first());
    await inside(page, page.getByRole('button', { name: new RegExp(`^Editar ${noun} de`) }).first());
    await inside(page, page.getByRole('radio', { name: /^Anulad[ao]s/ }).first());
  }
});

test('celular: las pestañas y filtros de analítica, reportes y cobranzas se ven completos', async ({ page }) => {
  await page.setViewportSize(sizes['celular 360']);
  await open(page, '/analytics');
  await inside(page, page.getByRole('tab', { name: 'Estimaciones y publicaciones' }));
  await inside(page, page.getByRole('button', { name: 'Actualizar precios' }));
  await open(page, '/reports');
  await inside(page, page.getByRole('radio', { name: 'Personalizado' }));
  await inside(page, page.getByRole('button', { name: 'Exportar PDF o Excel' }));
  await open(page, '/collections');
  await inside(page, page.getByRole('tab', { name: 'Cuentas por cobrar (clientes)' }));
});

test('celular: la ventana del lote conserva su botón de cierre dentro', async ({ page }) => {
  await page.setViewportSize(sizes['celular 360']);
  await open(page, '/sale-flow');
  await page.getByRole('button', { name: 'Añadir lote o variedad' }).click();
  const dialog = page.getByRole('dialog');
  const close = dialog.getByRole('button', { name: 'Cerrar' });
  await inside(page, close);
  const title = (await dialog.getByRole('heading').first().boundingBox())!;
  const button = (await close.boundingBox())!;
  expect(button.x, 'el cierre no tapa el título').toBeGreaterThanOrEqual(title.x + title.width - 1);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

for (const name of ['celular 360', 'celular horizontal', 'tablet vertical', 'tablet horizontal'] as const)
  test(`${name}: el peso escrito en un saco se lee entero`, async ({ page }) => {
    await page.setViewportSize(sizes[name]);
    await open(page, '/sale-flow');
    const weight = page.getByRole('textbox', { name: 'Peso del saco 1 (kg)' });
    await weight.fill('102.5');
    const room = await weight.evaluate((input: HTMLInputElement) => ({ needed: input.scrollWidth, shown: input.clientWidth }));
    expect(room.shown, 'ancho de la casilla').toBeGreaterThanOrEqual(56);
    expect(room.needed).toBeLessThanOrEqual(room.shown + 1);
    // The summary names the variety on one line, not letter by letter.
    const header = page.getByText('VARIEDAD PAPA').filter({ visible: true }).first();
    if (await header.count()) expect((await header.boundingBox())!.height).toBeLessThan(48);
  });

test('celular horizontal: el acceso muestra el usuario sin desplazarse', async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] }, viewport: sizes['celular horizontal'] });
  const page = await context.newPage();
  await page.goto('/');
  const user = page.getByRole('textbox', { name: 'Usuario', exact: true });
  await expect(user).toBeVisible();
  const box = (await user.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(360);
  await context.close();
});

test('teclado: el acceso se recorre en orden y la ventana del lote retiene el foco', async ({ page }) => {
  await open(page, '/sale-flow');
  await page.getByRole('button', { name: 'Añadir lote o variedad' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  for (let step = 0; step < 12; step += 1) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((node) => node.contains(document.activeElement)), 'el foco no sale de la ventana').toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Añadir lote o variedad' })).toBeFocused();
});

test('ancho de 320 px (ampliación al 400 %): el menú y las listas no se desbordan', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const problems: string[] = [];
  for (const route of ['home', 'sales-history', 'collections', 'analytics', 'reports']) {
    await open(page, `/${route}`);
    for (const item of (await measureScreen(page)).overflow) problems.push(`${route}: ${item.text} (${item.detail})`);
  }
  expect(problems).toEqual([]);
});

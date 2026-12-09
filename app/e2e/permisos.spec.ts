import { expect, test, type Browser, type Page } from '@playwright/test';

import { apiAs, apiUrl, limaDate, operationId, readSeed, storedToken, unique, type Api } from './api';
import { watchFailures } from './failures';
import { signIn } from './sign-in';

// Spec 034: who may do what, in the screens and above all in the server. A
// hidden button proves nothing: each refusal is asked to the API directly.
let wholesaler: Api;
test.beforeAll(async () => { wholesaler = await apiAs(storedToken()); });
test.afterAll(async () => { await wholesaler.dispose(); });

const wholesalerSales = async () => (await wholesaler.get('/sales?limit=1')).items as Array<{ id: string }>;

async function freshPage(browser: Browser) {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] }, viewport: { width: 1280, height: 800 } });
  return { context, page: await context.newPage() };
}

const tokenOf = async (page: Page) =>
  (await page.evaluate(() => JSON.parse(localStorage.getItem('mercado.session.v1') ?? '{}') as { accessToken?: string })).accessToken!;

test('sin sesión la API rechaza todo menos la salud', async ({ playwright }) => {
  const anonymous = await playwright.request.newContext();
  for (const path of ['/sales', '/accounts', '/catalog/providers', '/audit/events', '/admin/merchants'])
    expect((await anonymous.get(`${apiUrl}${path}`)).status(), path).toBe(401);
  expect((await anonymous.get(`${apiUrl}/health/ready`)).status()).toBe(200);
  await anonymous.dispose();
});

test('el Mayorista no entra a la administración de comerciantes', async ({ page }) => {
  await page.goto('/merchants');
  await expect(page.getByRole('heading', { name: 'Comerciantes' })).toHaveCount(0);
  expect(await wholesaler.status('get', '/admin/merchants')).toBe(403);
});

test('Encargado: se crea y autoriza en pantalla, solo registra y pierde el acceso al revocar', async ({ page, browser }) => {
  const username = `encargado.${unique()}`;
  const password = `Clave-${unique()}-${unique()}`;
  await page.goto('/administration');
  await page.waitForLoadState('networkidle');
  await page.getByRole('textbox', { name: 'Usuario', exact: true }).fill(username);
  await page.getByRole('textbox', { name: 'Contraseña', exact: true }).fill(password);
  await page.getByRole('button', { name: 'Crear Encargado' }).click();
  await expect.poll(async () => (await wholesaler.get('/identity/assistants?limit=100')).items.some((item: any) => item.username === username)).toBe(true);

  // The row of the new Encargado, then the form below.
  const row = page.locator('div').filter({ has: page.getByText(username, { exact: true }) }).filter({ has: page.getByRole('button', { name: 'Autorizar reemplazo' }) }).last();
  await row.getByRole('button', { name: 'Autorizar reemplazo' }).click();
  await expect(row.getByRole('button', { name: 'Seleccionado' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Motivo' }).fill('Reemplazo de prueba');
  await page.getByRole('button', { name: 'Autorizar reemplazo' }).last().click();
  const delegations = async () => (await wholesaler.get('/identity/delegations?limit=100')).items.filter((item: any) => item.reason === 'Reemplazo de prueba' && !item.revokedAt);
  await expect.poll(async () => (await delegations()).length).toBeGreaterThan(0);

  const other = await freshPage(browser);
  const failures = watchFailures(other.page);
  await signIn(other.page, username, password);
  await expect(other.page.getByRole('heading', { name: /^Menú principal de MAÑAY/ })).toBeVisible();
  await other.page.waitForLoadState('networkidle');
  for (const module of ['Ver compras', 'Carros', 'Deudas', 'Analítica', 'Reportes'])
    await expect(other.page.getByRole('button', { name: module, exact: true })).toHaveCount(0);
  expect(failures, 'el menú del Encargado no pide nada prohibido').toEqual([]);
  await other.page.goto('/reports');
  await expect(other.page.getByText('Total inversión en compras')).toHaveCount(0);

  const assistant = await apiAs(await tokenOf(other.page));
  for (const path of ['/sales', '/sales/summary', '/purchases/history', '/receptions', '/accounts', '/accounts/cash/movements', '/reports/overdue-accounts', '/audit/events', '/identity/assistants', '/stowage/entries', '/freight/entries', '/messaging/share-attempts', '/admin/merchants'])
    expect(await assistant.status('get', path), path).toBe(403);
  expect(await assistant.status('post', '/identity/assistants', { username: 'x'.repeat(8), password: 'Clave-larga-de-prueba' })).toBe(403);
  expect(await assistant.status('post', '/catalog/varieties', { name: `Prohibida ${unique()}` })).toBe(403);
  // What the Encargado is allowed: registering a sale during the replacement.
  const seed = readSeed();
  const sale = await assistant.post('/sales', {
    clientOperationId: operationId(), buyerId: seed.buyer.id, destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false,
    paymentMode: 'cash', installments: [], lines: [{ varietyId: seed.varieties[0]!.id, sacks: 1, weightKg: '50', priceBasis: 'kilogram', unitPriceCents: 100 }],
  });
  expect(await assistant.status('post', `/sales/${sale.id}/void`, { clientOperationId: operationId(), expectedSaleVersion: 0, reason: 'No permitido' })).toBe(403);

  const [delegation] = await delegations();
  await page.reload();
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Revocar' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Revocar' }).click();
  await expect.poll(async () => (await delegations()).some((item: any) => item.id === delegation.id)).toBe(false);
  await expect.poll(() => assistant.status('get', '/catalog/varieties')).toBe(401);
  await assistant.dispose();
  await other.context.close();
});

test('Administrador: crea un comerciante, que cambia su clave temporal; suspenderlo corta el acceso', async ({ browser }) => {
  const admin = await freshPage(browser);
  const failures = watchFailures(admin.page);
  await signIn(admin.page, process.env.E2E_ADMIN_USERNAME!, process.env.E2E_ADMIN_PASSWORD!);
  await expect(admin.page.getByRole('heading', { name: 'Comerciantes' }).first()).toBeVisible();

  const businessName = `Negocio ${unique()}`;
  const username = `mayorista.${unique()}`;
  const temporary = `Temporal-${unique()}-${unique()}`;
  await admin.page.getByRole('textbox', { name: 'Nombre del negocio' }).fill(businessName);
  await admin.page.getByRole('textbox', { name: 'Usuario del Mayorista' }).fill(username);
  await admin.page.getByRole('textbox', { name: 'Contraseña temporal' }).first().fill(temporary);
  await admin.page.getByRole('button', { name: 'Crear comerciante' }).click();
  await expect(admin.page.getByText('Entrega estos datos al Mayorista')).toBeVisible();
  await admin.page.getByRole('button', { name: 'Ya la entregué' }).click();
  const adminApi = await apiAs(await tokenOf(admin.page));
  const merchant = async () => (await adminApi.get(`/admin/merchants?limit=100`)).items.find((item: any) => item.displayName === businessName);
  expect(await merchant()).toBeTruthy();
  // The Administrator sees accounts, never the commercial data of a business.
  for (const path of ['/sales', '/accounts', '/catalog/providers', '/audit/events'])
    expect(await adminApi.status('get', path), path).toBe(403);

  const newcomer = await freshPage(browser);
  await signIn(newcomer.page, username, temporary);
  await expect(newcomer.page.getByRole('heading', { name: 'Crea tu contraseña' })).toBeVisible();
  const own = await apiAs(await tokenOf(newcomer.page));
  expect(await own.status('get', '/catalog/providers'), 'sin cambiar la clave no opera').toBe(403);
  const definitive = `Definitiva-${unique()}-${unique()}`;
  await newcomer.page.getByRole('textbox', { name: 'Contraseña temporal' }).fill(temporary);
  await newcomer.page.getByRole('textbox', { name: 'Contraseña nueva', exact: true }).fill(definitive);
  await newcomer.page.getByRole('textbox', { name: 'Repite la contraseña nueva' }).fill(definitive);
  await newcomer.page.getByRole('button', { name: 'Guardar contraseña' }).click();
  // The layer sits over the menu: only its disappearance proves the change.
  await expect(newcomer.page.getByRole('heading', { name: 'Crea tu contraseña' })).toHaveCount(0);
  const operating = await apiAs(await tokenOf(newcomer.page));
  expect((await operating.get('/catalog/providers')).total, 'un negocio nuevo no ve datos de otro').toBe(0);
  // With the id of a real sale of the other business: nothing comes back.
  const storedSale = (await wholesalerSales())[0]!;
  expect(await operating.get(`/accounts/by-source?sourceType=sale&sourceId=${storedSale.id}`)).toEqual({ account: null });
  expect(await operating.status('get', `/sales/${storedSale.id}`)).toBe(404);

  await admin.page.getByRole('textbox', { name: 'Buscar comerciante' }).fill(businessName);
  await admin.page.getByRole('textbox', { name: 'Buscar comerciante' }).press('Enter');
  const row = admin.page.locator('div').filter({ has: admin.page.getByText(businessName, { exact: true }) }).filter({ has: admin.page.getByRole('button', { name: 'Ver soporte' }) }).last();
  await row.getByRole('button', { name: 'Ver soporte' }).click();
  await admin.page.getByRole('textbox', { name: 'Motivo' }).fill('Suspensión de prueba');
  await admin.page.getByRole('button', { name: 'Suspender', exact: true }).click();
  await admin.page.getByRole('dialog').getByRole('button', { name: 'Suspender' }).click();
  await expect.poll(() => operating.status('get', '/catalog/providers')).toBe(401);
  expect(failures).toEqual([]);
  for (const resource of [adminApi, own, operating]) await resource.dispose();
  await admin.context.close();
  await newcomer.context.close();
});

test('la API valida lo que la pantalla no debería enviar', async () => {
  const seed = readSeed();
  const sale = {
    clientOperationId: operationId(), buyerId: seed.buyer.id, destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false,
    paymentMode: 'credit', installments: [{ dueOn: limaDate(3), amountCents: 1 }],
    lines: [{ varietyId: seed.varieties[0]!.id, sacks: 1, weightKg: '50', priceBasis: 'kilogram', unitPriceCents: 100 }],
  };
  expect(await wholesaler.status('post', '/sales', sale), 'cuotas que no suman el total').toBe(422);
  expect(await wholesaler.status('post', '/sales', { ...sale, paymentMode: 'cash', installments: [], businessId: seed.buyer.id }), 'no se acepta el negocio del cliente').toBe(400);
  expect(await wholesaler.status('post', '/sales', { ...sale, paymentMode: 'cash', installments: [], lines: [{ ...sale.lines[0], unitPriceCents: 1.5 }] }), 'céntimos fraccionarios').toBe(400);
  const accepted = { ...sale, paymentMode: 'cash', installments: [] };
  const first = await wholesaler.post('/sales', accepted);
  expect((await wholesaler.post('/sales', accepted)).id, 'el reintento devuelve la misma venta').toBe(first.id);
  expect(await wholesaler.status('post', '/sales', { ...accepted, destinationDepartment: 'Cusco' }), 'mismo identificador, otros datos').toBe(409);
});

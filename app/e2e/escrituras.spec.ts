import { expect, test, type Page } from '@playwright/test';

import { apiAs, limaDate, operationId, readSeed, storedToken, unique, type Api } from './api';
import { watchFailures } from './failures';

// Spec 034 (T1505 of spec 015): the flows that write. Each one is done in the
// screen as a person would and then checked in the real API, which reads from
// PostgreSQL. A screen that only looks right fails here.
let api: Api;
let failures: string[];
test.beforeAll(async () => { api = await apiAs(storedToken()); });
test.afterAll(async () => { await api.dispose(); });
test.beforeEach(({ page }) => { failures = watchFailures(page); });
test.afterEach(() => { expect(failures, 'peticiones fallidas o errores de la pantalla').toEqual([]); });

const open = async (page: Page, route: string) => {
  await page.goto(route);
  await page.waitForLoadState('networkidle');
};
const confirmDialog = (page: Page, button: string) => page.getByRole('dialog').getByRole('button', { name: button, exact: true }).click();
const cashMovements = async () => (await api.get('/accounts/cash/movements?limit=100')).items as Array<{ direction: string; amountCents: string; sourceId: string }>;
const accountOf = async (sourceId: string) => {
  const items = (await api.get('/accounts?limit=100')).items as Array<{ id: string; sourceId: string; balanceCents: string; state: string; version: number }>;
  return items.find((item) => item.sourceId === sourceId)!;
};

/** A credit sale of its own, so a flow never depends on another one. */
async function creditSale(extra: object = {}) {
  const seed = readSeed();
  const buyer = await api.post('/catalog/buyers', { name: `Comprador ${unique()}`, destinationDepartment: 'Lima' });
  const sale = await api.post('/sales', {
    clientOperationId: operationId(), buyerId: buyer.id, destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false,
    paymentMode: 'credit', installments: [{ dueOn: limaDate(7), amountCents: 30000 }],
    lines: [{ varietyId: seed.varieties[0]!.id, sacks: 6, weightKg: '300', priceBasis: 'kilogram', unitPriceCents: 100 }], ...extra,
  });
  return { buyer, sale };
}

test('compra al contado: proveedor nuevo, saco pesado, caja y catálogo quedan en la base', async ({ page }) => {
  const providerName = `Productor ${unique()}`;
  await open(page, '/purchase-flow');
  await page.getByRole('textbox', { name: 'Nombre del proveedor / productor' }).fill(providerName);
  await page.getByRole('textbox', { name: 'Conductor' }).fill('Chofer E2E');
  await page.getByRole('textbox', { name: 'Peso bruto (kg)' }).first().fill('52');
  await page.getByRole('button', { name: 'Añadir saco' }).click();
  await page.getByRole('textbox', { name: 'Precio por kilogramo, lote A (S/)' }).fill('1.50');
  await page.getByRole('radio', { name: 'Contado' }).click();
  await page.getByRole('button', { name: 'Guardar compra' }).first().click();
  await expect(page.getByRole('dialog')).toContainText('¿Guardar la compra?');
  await confirmDialog(page, 'Guardar compra');

  await expect.poll(async () => (await api.get(`/purchases/history?limit=100`)).items.find((item: any) => item.providerName === providerName)?.totalCents ?? null, { timeout: 20_000 }).not.toBeNull();
  const purchase = (await api.get('/purchases/history?limit=100')).items.find((item: any) => item.providerName === providerName);
  expect(purchase.totalCents).toBe('7800');
  expect((await cashMovements()).filter((item) => item.sourceId === purchase.settlementId)).toEqual([expect.objectContaining({ direction: 'out', amountCents: '7800' })]);
  const providers = (await api.get('/catalog/providers?limit=100')).items.filter((item: any) => item.name === providerName);
  expect(providers).toHaveLength(1);
});

test('venta a crédito: comprador nuevo, total y cuenta por cobrar quedan en la base', async ({ page }) => {
  const buyerName = `Cliente ${unique()}`;
  await open(page, '/sale-flow');
  await page.getByRole('textbox', { name: 'Nombre del cliente / comprador' }).fill(buyerName);
  await page.getByRole('textbox', { name: 'Peso del saco 1 (kg)' }).fill('50');
  await page.getByRole('textbox', { name: 'Peso del saco 2 (kg)' }).fill('50');
  await page.getByRole('textbox', { name: 'Precio por kilogramo, lote A (S/)' }).fill('2.00');
  await page.getByRole('textbox', { name: 'Destino' }).fill('Lima');
  await page.getByRole('radio', { name: 'Crédito' }).click();
  await page.getByRole('button', { name: 'Agregar cuota' }).click();
  await page.getByRole('button', { name: /^Vencimiento cuota 1/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: /hoy/i }).first().click();
  await page.getByRole('textbox', { name: 'Importe cuota 1 (S/)' }).fill('200');
  await page.getByRole('button', { name: 'Guardar venta' }).first().click();
  await expect(page.getByRole('dialog')).toContainText('¿Confirmar la venta?');
  await confirmDialog(page, 'Confirmar venta');

  await expect.poll(async () => (await api.get('/sales?limit=100')).items.some((item: any) => item.buyerName === buyerName), { timeout: 20_000 }).toBe(true);
  const sale = (await api.get('/sales?limit=100')).items.find((item: any) => item.buyerName === buyerName);
  expect(sale).toMatchObject({ totalAmountCents: '20000', sacks: 2, weightKg: '100.000', paymentMode: 'credit' });
  expect(await accountOf(sale.id)).toMatchObject({ balanceCents: '20000', state: 'open' });
});

// CL-31-15: Ver compras has no «Abonar»; payments to producers are made in Deudas.
test('abono a una compra desde Deudas: baja el saldo y queda un solo pago', async ({ page }) => {
  const seed = readSeed();
  const before = (await api.get('/purchases/history?limit=100')).items.find((item: any) => item.providerName === seed.provider.name);
  const owed = await accountOf(before.settlementId);
  await open(page, '/debts');
  await page.getByRole('button', { name: `Abonar: ${seed.provider.name}, referencia ${owed.id}` }).click();
  await page.getByRole('textbox', { name: 'Pago al proveedor (S/)' }).fill('25');
  await page.getByRole('button', { name: 'Confirmar importe' }).click();
  await confirmDialog(page, 'Registrar pago');
  await expect.poll(async () => (await accountOf(before.settlementId)).balanceCents).toBe(String(Number(before.balanceCents) - 2500));
  const account = await accountOf(before.settlementId);
  expect((await api.get(`/accounts/${account.id}`)).payments).toEqual([expect.objectContaining({ amountCents: '2500', isReversal: false })]);
});

test('cobro y reverso desde Cobranzas: el saldo baja, vuelve y quedan los dos movimientos', async ({ page }) => {
  const { buyer, sale } = await creditSale();
  await open(page, '/collections');
  await page.getByRole('button', { name: new RegExp(`^Registrar cobro: ${buyer.name}`) }).click();
  await page.getByRole('textbox', { name: 'Cobro al comprador (S/)' }).fill('120');
  await page.getByRole('button', { name: 'Confirmar importe' }).click();
  await confirmDialog(page, 'Registrar cobro');
  await expect.poll(async () => (await accountOf(sale.id)).balanceCents).toBe('18000');

  await page.getByRole('button', { name: 'Revertir' }).click();
  await page.getByRole('textbox', { name: 'Motivo del reverso' }).fill('Cobro registrado por error');
  await page.getByRole('button', { name: 'Confirmar reverso' }).click();
  await confirmDialog(page, 'Revertir');
  await expect.poll(async () => (await accountOf(sale.id)).balanceCents).toBe('30000');
  const detail = await api.get(`/accounts/${(await accountOf(sale.id)).id}`);
  expect(detail.payments.map((payment: any) => payment.isReversal).sort()).toEqual([false, true]);
});

test('un cobro mayor que el saldo no se envía', async ({ page }) => {
  const { buyer, sale } = await creditSale();
  await open(page, '/collections');
  await page.getByRole('button', { name: new RegExp(`^Registrar cobro: ${buyer.name}`) }).click();
  await page.getByRole('textbox', { name: 'Cobro al comprador (S/)' }).fill('999');
  await page.getByRole('button', { name: 'Confirmar importe' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText(/supera|mayor/i).filter({ visible: true }).first()).toBeVisible();
  expect((await accountOf(sale.id)).balanceCents).toBe('30000');
});

test('anular una venta exige motivo y compensa la cuenta sin borrar el hecho', async ({ page }) => {
  const { buyer, sale } = await creditSale();
  await open(page, '/sales-history');
  await page.getByRole('button', { name: `Anular venta de ${buyer.name}` }).click();
  await page.getByRole('textbox', { name: 'Motivo' }).fill('Pedido cancelado por el cliente');
  await page.getByRole('button', { name: 'Anular venta', exact: true }).click();
  await page.getByRole('dialog').getByRole('button').last().click();
  await expect.poll(async () => (await api.get(`/sales/${sale.id}`)).sale.state).toBe('voided');
  expect((await accountOf(sale.id)).state).toBe('voided');
});

test('anular una compra desde Ver compras exige motivo y la deja anulada', async ({ page }) => {
  const seed = readSeed();
  const provider = await api.post('/catalog/providers', { name: `Proveedor ${unique()}` });
  const reception = await api.post('/receptions', { clientOperationId: operationId(), providerId: provider.id, driverName: 'Chofer', receivedOn: limaDate(), expectedVarietyIds: [seed.varieties[0]!.id] });
  await api.post(`/receptions/${reception.id}/sacks`, { clientOperationId: operationId(), expectedReceptionVersion: reception.version, varietyId: seed.varieties[0]!.id, grossWeightKg: '50', tareKg: '0' });
  const closed = await api.post(`/receptions/${reception.id}/close-weighing`, { clientOperationId: operationId(), expectedReceptionVersion: reception.version + 1 });
  const purchase = await api.post(`/purchases/receptions/${reception.id}/settlement`, { clientOperationId: operationId(), expectedReceptionVersion: closed.version, advancesCents: 0, discountsCents: 0, paymentMode: 'cash', installments: [], lots: [{ varietyId: seed.varieties[0]!.id, qualityId: null, priceBasis: 'kilogram', unitPriceCents: 100 }] });

  await open(page, '/purchase-history');
  await page.getByRole('button', { name: `Anular compra de ${provider.name}` }).click();
  await page.getByRole('textbox', { name: 'Motivo' }).fill('Carga devuelta al productor');
  await page.getByRole('button', { name: 'Anular compra', exact: true }).click();
  await confirmDialog(page, 'Anular');
  await expect.poll(async () => (await api.get(`/purchases/history?limit=100`)).items.find((item: any) => item.settlementId === purchase.id)?.receptionState).toBe('voided');
  const movements = (await cashMovements()).filter((item) => item.sourceId === purchase.id);
  expect(movements.map((item) => item.direction).sort()).toEqual(['in', 'out']);
});

test('Carros: registrar transportista y vehículo los guarda en el catálogo', async ({ page }) => {
  const name = `Transportes ${unique()}`;
  const plate = `T${unique().slice(0, 5).toUpperCase()}`;
  await open(page, '/logistics');
  await page.getByRole('button', { name: 'Registrar carro' }).click();
  await page.getByRole('textbox', { name: 'Nombre' }).fill(name);
  await page.getByRole('textbox', { name: 'Teléfono' }).fill('955000111');
  await page.getByRole('button', { name: 'Registrar transportista' }).click();
  await expect.poll(async () => (await api.get('/logistics/carriers?limit=100')).items.some((item: any) => item.name === name)).toBe(true);
  await page.getByRole('textbox', { name: 'Placa' }).fill(plate);
  await page.getByRole('button', { name: 'Registrar vehículo' }).click();
  await expect.poll(async () => (await api.get('/logistics/vehicles?limit=100')).items.some((item: any) => item.plate === plate)).toBe(true);
});

test('Flete y estiba: grupo, jornada y liquidación salen de caja una sola vez', async ({ page }) => {
  const { buyer, sale } = await creditSale({ freightBasis: 'sack', freightRateCents: 200, driverName: 'Chofer flete', vehicleId: (await api.get('/logistics/vehicles?limit=1')).items[0].id });
  const group = `Cuadrilla ${unique()}`;
  await open(page, '/cost-settlements');
  await page.getByRole('textbox', { name: 'Nuevo grupo' }).fill(group);
  await page.getByRole('button', { name: 'Crear grupo' }).click();
  await expect.poll(async () => (await api.get('/stowage/groups?limit=100')).items.some((item: any) => item.name === group)).toBe(true);

  await page.getByRole('button', { name: 'Grupo', exact: true }).click();
  await page.getByRole('dialog').getByRole('radio', { name: group }).click();
  await page.getByRole('button', { name: 'Compra o venta', exact: true }).click();
  // The choice names the buyer: two sales of the same day and amount differ.
  await page.getByRole('dialog').getByRole('radio', { name: new RegExp(buyer.name) }).click();
  await page.getByRole('textbox', { name: 'Importe (S/)' }).fill('15');
  await page.getByRole('button', { name: 'Registrar estiba' }).click();
  const entries = async () => (await api.get('/stowage/entries?limit=100')).items.filter((item: any) => item.operationId === sale.id);
  await expect.poll(async () => (await entries()).length).toBe(1);

  // The pending entry says whose operation and which crew it is.
  await page.getByRole('checkbox', { name: new RegExp(`${buyer.name}.*${group}`) }).click();
  await page.getByRole('button', { name: 'Revisar liquidación de estibas' }).click();
  await confirmDialog(page, 'Liquidar');
  await expect.poll(async () => (await entries())[0]?.state).toBe('settled');
  expect((await cashMovements()).filter((item) => item.amountCents === '1500' && item.direction === 'out').length).toBeGreaterThan(0);
});

test('los comprobantes se previsualizan desde el historial de documentos', async ({ page }) => {
  await open(page, '/receipts');
  const pdf = page.waitForResponse((response) => /\/receipts\/(purchases|sales)\/.+\.pdf$/.test(response.url()));
  // The receipts of voided operations are listed but cannot be opened.
  await page.getByRole('button', { name: /^Ver comprobante:/, disabled: false }).first().click();
  const response = await pdf;
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
});

test('Reportes: la descarga entrega un archivo', async ({ page }) => {
  await open(page, '/reports');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar PDF o Excel' }).click();
  await page.getByRole('button', { name: 'Descargar Detalle de operaciones (Excel)' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.xlsx$/);
});

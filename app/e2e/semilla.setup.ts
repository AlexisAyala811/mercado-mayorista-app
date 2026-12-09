import { expect, test as setup } from '@playwright/test';
import { writeFileSync } from 'node:fs';

import { apiAs, limaDate, operationId, seedFile, storedToken, unique, type Seed } from './api';

// Spec 034: the data the read tests need, created through the real API on the
// disposable database: a credit purchase of two varieties with its vehicle and
// a credit sale with a payment.
setup('prepara los datos de prueba', async () => {
  const api = await apiAs(storedToken());
  const suffix = unique();

  const provider = await api.post('/catalog/providers', { name: `Proveedor semilla ${suffix}`, phone: '966111222' });
  const buyer = await api.post('/catalog/buyers', { name: `Comprador semilla ${suffix}`, phone: '966333444', destinationDepartment: 'Lima' });
  const varieties = [
    await api.post('/catalog/varieties', { name: `Canchán ${suffix}` }),
    await api.post('/catalog/varieties', { name: `Yungay ${suffix}` }),
  ];
  const plate = `E2E-${suffix.slice(0, 3).toUpperCase()}`;
  const vehicle = await api.post('/logistics/vehicles', { plate });

  const reception = await api.post('/receptions', {
    clientOperationId: operationId(), providerId: provider.id, vehicleId: vehicle.id, driverName: 'Conductor semilla',
    receivedOn: limaDate(), expectedVarietyIds: varieties.map((variety) => variety.id),
  });
  let version: number = reception.version;
  for (const variety of varieties) {
    await api.post(`/receptions/${reception.id}/sacks`, { clientOperationId: operationId(), expectedReceptionVersion: version, varietyId: variety.id, grossWeightKg: '50', tareKg: '0' });
    version += 1;
  }
  const closed = await api.post(`/receptions/${reception.id}/close-weighing`, { clientOperationId: operationId(), expectedReceptionVersion: version });
  await api.post(`/purchases/receptions/${reception.id}/settlement`, {
    clientOperationId: operationId(), expectedReceptionVersion: closed.version, advancesCents: 0, discountsCents: 0,
    paymentMode: 'credit', installments: [{ dueOn: limaDate(10), amountCents: 10000 }],
    lots: varieties.map((variety) => ({ varietyId: variety.id, qualityId: null, priceBasis: 'kilogram', unitPriceCents: 100 })),
  });

  const sale = await api.post('/sales', {
    clientOperationId: operationId(), buyerId: buyer.id, destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false,
    paymentMode: 'credit', installments: [{ dueOn: limaDate(15), amountCents: 20000 }],
    lines: [{ varietyId: varieties[0].id, sacks: 4, weightKg: '200', priceBasis: 'kilogram', unitPriceCents: 100 }],
  });
  expect(sale.id).toBeTruthy();
  await api.dispose();

  const seed: Seed = { provider: { id: provider.id, name: provider.name }, buyer: { id: buyer.id, name: buyer.name }, varieties: varieties.map(({ id, name }) => ({ id, name })), plate };
  writeFileSync(seedFile, JSON.stringify(seed));
});

// Spec 036: several businesses in one disposable database for the load test.
// `negocios` creates each business and its Wholesaler; `datos` gives each one
// its catalog, a credit purchase and a credit sale through the running API.
//   node preparar.mjs negocios 10
//   node preparar.mjs datos http://127.0.0.1:3100/api/v1 salida.json 10
// Needs `npm run build`, the DATABASE_* variables and LOAD_PASSWORD.
import { writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const database = process.env.DATABASE_NAME ?? '';
if (!/test|carga/.test(database)) throw new Error('Solo en una base desechable (nombre con "test" o "carga").');
const password = process.env.LOAD_PASSWORD;
if (!password || password.length < 12) throw new Error('Define LOAD_PASSWORD (12 caracteres o más).');
const [command, ...args] = process.argv.slice(2);
const username = (index) => `carga.negocio${String(index).padStart(2, '0')}`;

if (command === 'negocios') {
  const dist = new URL('../../../dist/', import.meta.url);
  const dataSource = (await import(new URL('platform/database/data-source.js', dist))).default;
  const { BusinessEntity } = await import(new URL('modules/identity/entities/business.entity.js', dist));
  const { UserEntity, UserRole } = await import(new URL('modules/identity/entities/user.entity.js', dist));
  const { PasswordHasher } = await import(new URL('modules/identity/security/password-hasher.js', dist));
  await dataSource.initialize();
  await dataSource.runMigrations({ transaction: 'all' });
  const hash = await new PasswordHasher().hash(password);
  for (let index = 1; index <= Number(args[0] ?? 10); index += 1) {
    const business = await dataSource.getRepository(BusinessEntity).save({ displayName: `Negocio de carga ${index}`, isActive: true });
    await dataSource.getRepository(UserEntity).save({ businessId: business.id, isActive: true, passwordHash: hash, role: UserRole.Wholesaler, username: username(index) });
  }
  await dataSource.destroy();
  console.log('negocios creados');
} else if (command === 'datos') {
  const [base, output, count = '10'] = args;
  const today = new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
  const later = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  const tenants = [];
  for (let index = 1; index <= Number(count); index += 1) {
    let token;
    const call = async (method, path, body) => {
      // One address per business, as each tablet has its own behind the proxy.
      const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.200.0.${index}`, ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
      if (!response.ok) throw new Error(`${method} ${path} ${response.status} ${await response.text()}`);
      return response.json();
    };
    token = (await call('POST', '/auth/sessions', { username: username(index), password })).accessToken;
    const businessId = (await call('GET', '/auth/session')).businessId;
    const varieties = [];
    for (const name of ['Canchán', 'Yungay', 'Perricholi']) varieties.push((await call('POST', '/catalog/varieties', { name: `${name} ${index}` })).id);
    const providers = [];
    const buyers = [];
    for (let n = 1; n <= 3; n += 1) {
      providers.push((await call('POST', '/catalog/providers', { name: `Proveedor ${index}-${n}` })).id);
      buyers.push((await call('POST', '/catalog/buyers', { name: `Comprador ${index}-${n}`, destinationDepartment: 'Lima' })).id);
    }
    const reception = await call('POST', '/receptions', { clientOperationId: randomUUID(), providerId: providers[0], driverName: 'Conductor', receivedOn: today, expectedVarietyIds: [varieties[0]] });
    await call('POST', `/receptions/${reception.id}/sacks`, { clientOperationId: randomUUID(), expectedReceptionVersion: reception.version, varietyId: varieties[0], grossWeightKg: '50', tareKg: '0' });
    const closed = await call('POST', `/receptions/${reception.id}/close-weighing`, { clientOperationId: randomUUID(), expectedReceptionVersion: reception.version + 1 });
    await call('POST', `/purchases/receptions/${reception.id}/settlement`, { clientOperationId: randomUUID(), expectedReceptionVersion: closed.version, advancesCents: 0, discountsCents: 0, paymentMode: 'credit', installments: [{ dueOn: later, amountCents: 5000 }], lots: [{ varietyId: varieties[0], qualityId: null, priceBasis: 'kilogram', unitPriceCents: 100 }] });
    const sale = await call('POST', '/sales', { clientOperationId: randomUUID(), buyerId: buyers[0], destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false, paymentMode: 'credit', installments: [{ dueOn: later, amountCents: 5000 }], lines: [{ varietyId: varieties[0], sacks: 1, weightKg: '50', priceBasis: 'kilogram', unitPriceCents: 100 }] });
    tenants.push({ index, username: username(index), businessId, varieties, providers, buyers, saleId: sale.id, receptionId: reception.id });
  }
  writeFileSync(output, JSON.stringify(tenants));
  console.log(`datos de ${tenants.length} negocios`);
} else throw new Error('Uso: preparar.mjs negocios N | datos <url> <salida> N');

// Spec 041: load test against the deployed API with ONE test business.
// The business and its Wholesaler are created beforehand with
// `npm run bootstrap:wholesaler`; this script only uses the public API:
//   1. opens the sessions slowly (sign-in allows 5 per minute and address),
//   2. creates a small catalog and one purchase and one sale of that business,
//   3. runs k6 by steps and writes the summaries in the evidence folder.
//   node produccion.mjs --url https://host/api/v1 --usuario carga.prueba --clave-archivo clave.txt --salida carpeta --niveles 10,25,50 --hold 60s
// Writes are permanent (no facts are deleted): keep the levels small.
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, item, index, all) => (item.startsWith('--') ? [...pairs, [item.slice(2), all[index + 1]]] : pairs), []));
const base = (args.url ?? '').replace(/\/+$/, '');
if (!base.startsWith('https://')) throw new Error('--url debe ser https://… /api/v1');
const levels = (args.niveles ?? '10,25,50').split(',').map(Number);
const password = readFileSync(args['clave-archivo'], 'utf8').trim();
const output = args.salida;
const work = args.trabajo;
mkdirSync(output, { recursive: true });
mkdirSync(work, { recursive: true });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function call(method, path, body, token) {
  const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!response.ok) throw new Error(`${method} ${path} ${response.status} ${(await response.text()).slice(0, 200)}`);
  return response.json();
}

// 1. Sessions: one per virtual user, 13 s apart so the sign-in limit holds.
const most = Math.max(...levels);
const tokens = [];
for (let n = 1; n <= most; n += 1) {
  for (let attempt = 1; ; attempt += 1) {
    try { tokens.push((await call('POST', '/auth/sessions', { username: args.usuario, password })).accessToken); break; } catch (error) {
      if (attempt >= 3 || !/ 429 /.test(String(error))) throw error;
      await wait(65_000);
    }
  }
  if (n < most) await wait(13_000);
}
console.log(`${tokens.length} sesiones abiertas`);

// 2. Data of the test business.
const token = tokens[0];
const today = new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
const later = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
const businessId = (await call('GET', '/auth/session', undefined, token)).businessId;
const varieties = [];
for (const name of ['Canchán', 'Yungay', 'Perricholi']) varieties.push((await call('POST', '/catalog/varieties', { name: `${name} 1` }, token)).id);
const providers = [];
const buyers = [];
for (let n = 1; n <= 3; n += 1) {
  providers.push((await call('POST', '/catalog/providers', { name: `Proveedor 1-${n}` }, token)).id);
  buyers.push((await call('POST', '/catalog/buyers', { name: `Comprador 1-${n}`, destinationDepartment: 'Lima' }, token)).id);
}
const reception = await call('POST', '/receptions', { clientOperationId: randomUUID(), providerId: providers[0], driverName: 'Conductor', receivedOn: today, expectedVarietyIds: [varieties[0]] }, token);
await call('POST', `/receptions/${reception.id}/sacks`, { clientOperationId: randomUUID(), expectedReceptionVersion: reception.version, varietyId: varieties[0], grossWeightKg: '50', tareKg: '0' }, token);
const closed = await call('POST', `/receptions/${reception.id}/close-weighing`, { clientOperationId: randomUUID(), expectedReceptionVersion: reception.version + 1 }, token);
await call('POST', `/purchases/receptions/${reception.id}/settlement`, { clientOperationId: randomUUID(), expectedReceptionVersion: closed.version, advancesCents: 0, discountsCents: 0, paymentMode: 'credit', installments: [{ dueOn: later, amountCents: 5000 }], lots: [{ varietyId: varieties[0], qualityId: null, priceBasis: 'kilogram', unitPriceCents: 100 }] }, token);
const sale = await call('POST', '/sales', { clientOperationId: randomUUID(), buyerId: buyers[0], destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false, paymentMode: 'credit', installments: [{ dueOn: later, amountCents: 5000 }], lines: [{ varietyId: varieties[0], sacks: 1, weightKg: '50', priceBasis: 'kilogram', unitPriceCents: 100 }] }, token);
const tenantsFile = join(work, 'negocio.json');
const tokensFile = join(work, 'sesiones.json');
writeFileSync(tenantsFile, JSON.stringify([{ index: 1, username: args.usuario, businessId, varieties, providers, buyers, saleId: sale.id, receptionId: reception.id }]));
writeFileSync(tokensFile, JSON.stringify(tokens));
console.log('datos del negocio de prueba creados');

// 3. Steps. The tokens file stays in the work folder, never in the evidence.
const table = [];
for (const level of levels) {
  const summary = join(output, `k6-${level}.json`);
  const run = await new Promise((done) => {
    const child = spawn('k6', ['run', '--quiet', '--no-color', '-e', `TENANTS=${tenantsFile}`, '-e', `TOKENS=${tokensFile}`, '-e', `VUS=${level}`, '-e', `HOLD=${args.hold ?? '60s'}`, '-e', `SUMMARY=${summary}`, '-e', `BASE_URL=${base}`, join(import.meta.dirname, 'escenario-produccion.k6.js')], { stdio: ['ignore', 'pipe', 'pipe'] });
    let text = '';
    child.stdout.on('data', (chunk) => { text += chunk; });
    child.stderr.on('data', (chunk) => { text += chunk; });
    child.on('exit', (code) => done({ code, text }));
  });
  const metrics = JSON.parse(readFileSync(summary, 'utf8')).metrics;
  const value = (name, key) => metrics[name]?.values?.[key] ?? 0;
  const row = {
    vus: level, solicitudes: value('http_reqs', 'count'), rps: Number(value('http_reqs', 'rate').toFixed(1)),
    medianaMs: Math.round(value('http_req_duration', 'med')), p95Ms: Math.round(value('http_req_duration', 'p(95)')), p99Ms: Math.round(value('http_req_duration', 'p(99)')), maxMs: Math.round(value('http_req_duration', 'max')),
    erroresPct: Number((value('http_req_failed', 'rate') * 100).toFixed(2)), rechazosPorLimite: value('rechazos_por_limite', 'count'),
    comprobacionesPct: Number((value('checks', 'rate') * 100).toFixed(2)), k6: run.code,
  };
  table.push(row);
  console.log(JSON.stringify(row));
  await wait(20_000);
}
writeFileSync(join(output, 'resumen.json'), JSON.stringify({ at: new Date().toISOString(), url: base, negocio: 'uno de prueba', niveles: table }, null, 2));
console.log('listo');

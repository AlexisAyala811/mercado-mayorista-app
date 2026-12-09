// Spec 036: what two instances of the API over one database really share, and
// what each keeps to itself: sessions, repeated operations, racing writes, the
// catalog cache and the request limit.
//   node dos-instancias.mjs negocios.json salida.json
// Needs `npm run build`, a database prepared with preparar.mjs, the DATABASE_*
// variables and LOAD_PASSWORD.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [tenantsFile, output] = process.argv.slice(2);
const tenant = JSON.parse(readFileSync(tenantsFile, 'utf8'))[0];
const backend = fileURLToPath(new URL('../../../', import.meta.url));
const ttl = 3;
const ports = [3101, 3102];
const env = { ...process.env, NODE_ENV: 'test', SESSION_TTL_MINUTES: '60', EVIDENCE_RETENTION_YEARS: '5', CORS_ORIGINS: 'http://127.0.0.1:8090', OPENAPI_ENABLED: 'false', CATALOG_CACHE_TTL_SECONDS: String(ttl), THROTTLE_LIMIT: '5' };
const processes = ports.map((port) => spawn(process.execPath, ['dist/main.js'], { cwd: backend, env: { ...env, PORT: String(port) }, stdio: 'ignore' }));
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const results = [];
const note = (check, observed) => { results.push({ check, observed }); console.log(`${check}: ${observed}`); };
let token;
const call = async (port, method, path, body) => {
  const response = await fetch(`http://127.0.0.1:${port}/api/v1${path}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: response.status, body: response.status === 204 ? null : await response.json() };
};
try {
  for (const port of ports)
    for (let attempt = 0; !(await fetch(`http://127.0.0.1:${port}/api/v1/health/ready`).then((r) => r.ok, () => false)); attempt += 1) {
      if (attempt > 90) throw new Error('La API no respondió.');
      await wait(1000);
    }
  const [a, b] = ports;
  token = (await call(a, 'POST', '/auth/sessions', { username: tenant.username, password: process.env.LOAD_PASSWORD })).body.accessToken;
  const session = await call(b, 'GET', '/auth/session');
  assert.equal(session.status, 200);
  note('Sesión creada en una instancia y usada en la otra', 'válida');

  const sale = { clientOperationId: randomUUID(), buyerId: tenant.buyers[0], destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false, paymentMode: 'cash', installments: [], lines: [{ varietyId: tenant.varieties[0], sacks: 1, weightKg: '50', priceBasis: 'sack', unitPriceCents: 9000 }] };
  const [first, second] = await Promise.all([call(a, 'POST', '/sales', sale), call(b, 'POST', '/sales', sale)]);
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  assert.equal(first.body.id, second.body.id);
  note('La misma venta enviada a la vez a las dos instancias', 'un solo registro');

  const count = async (port) => (await call(port, 'GET', '/catalog/varieties?limit=100')).body.total;
  const before = await count(b);
  assert.equal((await call(a, 'POST', '/catalog/varieties', { name: `Nueva ${randomUUID().slice(0, 8)}` })).status, 201);
  const atOnce = await count(b);
  await wait((ttl + 1) * 1000);
  const later = await count(b);
  assert.equal(atOnce, before);
  assert.equal(later, before + 1);
  note('Variedad creada en una instancia, vista desde la otra', `no al instante (copia en memoria); sí pasado el plazo de ${ttl} s`);

  // A fresh minute for the limiter of a route nobody has asked yet.
  const answers = [];
  for (let n = 0; n < 12; n += 1) answers.push((await call(ports[n % 2], 'GET', '/logistics/carriers')).status);
  const accepted = answers.filter((status) => status === 200).length;
  assert.equal(accepted, 10);
  note('Límite de 5 por minuto repartiendo entre dos instancias', `aceptó ${accepted}: cada instancia cuenta por su lado`);
  writeFileSync(output, JSON.stringify(results, null, 1));
} finally {
  for (const child of processes) child.kill();
}

// Spec 036: tablets of several businesses working at once: sign-in, catalogs,
// search and paging, settlements and reports, weighing and purchase, sale, and
// attempts to read another business's operation.
//   k6 run -e TENANTS=negocios.json -e LOAD_PASSWORD=... -e VUS=50 escenario.k6.js
// Options: BASE_URL, HOLD (1m), RAMP (15s), SUMMARY, SAME_IP=1 (every tablet
// behind one address, as on a shared market network).
// Only against a disposable database. The API needs TRUST_PROXY=1.
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import exec from 'k6/execution';

const base = (__ENV.BASE_URL || 'http://127.0.0.1:3100/api/v1').replace(/\/+$/, '');
const users = Number(__ENV.VUS || 10);
const tenants = JSON.parse(open(__ENV.TENANTS));
// Production (spec 036): one test business and sessions opened beforehand, slowly, because sign-in allows 5 per minute and address.
const preopened = __ENV.TOKENS ? JSON.parse(open(__ENV.TOKENS)) : null;
const leaks = new Counter('fugas_entre_negocios');
const limited = new Counter('rechazos_por_limite');

export const options = {
  setupTimeout: '5m',
  stages: [
    { duration: __ENV.RAMP || '15s', target: users },
    { duration: __ENV.HOLD || '1m', target: users },
    { duration: '5s', target: 0 },
  ],
  summaryTrendStats: ['avg', 'med', 'p(95)', 'p(99)', 'max'],
  thresholds: {
    http_req_duration: ['p(95)<3000'],
    http_req_failed: ['rate<0.01'],
    fugas_entre_negocios: ['count==0'],
  },
};

const own = (n) => `10.${Math.floor(n / 62500) + 1}.${Math.floor(n / 250) % 250}.${(n % 250) + 1}`;
// SAME_IP shares the address of the requests, not of the sign-ins, whose limit
// per address is measured apart.
const address = (n) => (__ENV.SAME_IP ? '10.99.0.1' : own(n));
const headers = (n, token) => ({ 'Content-Type': 'application/json', 'X-Forwarded-For': token ? address(n) : own(n), ...(token ? { Authorization: `Bearer ${token}` } : {}) });
// Expected refusals (another business's record) are not failures of the test.
const refusal = http.expectedStatuses(403, 404);

function signIn(tenant, n) {
  const response = http.post(`${base}/auth/sessions`, JSON.stringify({ username: tenant.username, password: __ENV.LOAD_PASSWORD }), { headers: headers(n), tags: { name: 'inicio de sesión' } });
  return response.status === 201 ? response.json('accessToken') : null;
}

export function setup() {
  // One session per simulated user, as every tablet has its own: the request
  // limit counts by session (spec 036).
  if (preopened) {
    if (preopened.length < users) throw new Error(`Faltan sesiones abiertas: hay ${preopened.length} y se piden ${users}.`);
  }
  const tokens = [];
  for (let user = 1; user <= users && !preopened; user += 1) tokens.push(signIn(tenants[user % tenants.length], 2000 + user));
  if (!preopened && tokens.some((token) => !token)) throw new Error('No se pudo iniciar alguna sesión.');
  const today = new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
  const start = new Date(Date.now() - 95 * 86_400_000).toISOString().slice(0, 10);
  return { tokens: preopened ?? tokens, today, start, month: `${today.slice(0, 8)}01` };
}

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
}

export default function (data) {
  const vu = exec.vu.idInTest;
  const position = vu % tenants.length;
  const tenant = tenants[position];
  const token = data.tokens[(vu - 1) % data.tokens.length];
  const params = (name, extra = {}) => ({ headers: headers(vu, token), tags: { name }, ...extra });
  const read = (name, path) => {
    const response = http.get(`${base}${path}`, params(name));
    if (response.status === 429) limited.add(1);
    check(response, { [`${name} responde 200`]: (r) => r.status === 200 });
    if (response.status === 200) {
      const items = response.json('items');
      if (Array.isArray(items)) leaks.add(items.filter((item) => item.businessId && item.businessId !== tenant.businessId).length);
    }
    return response;
  };
  const write = (name, path, body) => {
    const response = http.post(`${base}${path}`, JSON.stringify(body), params(name));
    if (response.status === 429) limited.add(1);
    check(response, { [`${name} responde 201`]: (r) => r.status === 201 });
    return response.status === 201 ? response.json() : null;
  };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const roll = Math.random() * 100;

  if (roll < 25) {
    read('catálogo de variedades', '/catalog/varieties?limit=100&offset=0');
    read('catálogo de compradores', '/catalog/buyers?limit=100&offset=0');
    read('catálogo de proveedores', '/catalog/providers?limit=100&offset=0');
  } else if (roll < 50) {
    const offset = Math.floor(Math.random() * 8) * 20;
    read('historial de compras', `/purchases/history?limit=20&offset=${offset}`);
    read('búsqueda de ventas', `/sales?limit=20&offset=0&search=${encodeURIComponent(`Comprador ${tenant.index}`)}`);
    read('totales de ventas', `/sales/summary?from=${data.start}&to=${data.today}`);
  } else if (roll < 70) {
    read('cuentas', `/accounts?limit=100&offset=${Math.floor(Math.random() * 3) * 100}`);
    read('liquidación', `/purchases/receptions/${tenant.receptionId}/settlement`);
    read('resumen de compras', `/reports/operation-overview?operation=purchase&from=${data.month}&to=${data.today}`);
    read('movimientos de caja', '/accounts/cash/movements?limit=100&offset=0');
  } else if (roll < 82) {
    const variety = pick(tenant.varieties);
    const reception = write('recepción', '/receptions', { clientOperationId: uuid(), providerId: pick(tenant.providers), driverName: 'Carga', receivedOn: data.today, expectedVarietyIds: [variety] });
    if (reception) {
      let version = reception.version;
      for (let n = 0; n < 3; n += 1) {
        if (write('pesaje', `/receptions/${reception.id}/sacks`, { clientOperationId: uuid(), expectedReceptionVersion: version, varietyId: variety, grossWeightKg: '50', tareKg: '0' })) version += 1;
      }
      const closed = write('cierre de pesaje', `/receptions/${reception.id}/close-weighing`, { clientOperationId: uuid(), expectedReceptionVersion: version });
      if (closed) write('compra', `/purchases/receptions/${reception.id}/settlement`, { clientOperationId: uuid(), expectedReceptionVersion: closed.version, advancesCents: 0, discountsCents: 0, paymentMode: 'cash', installments: [], lots: [{ varietyId: variety, qualityId: null, priceBasis: 'kilogram', unitPriceCents: 120 }] });
    }
  } else if (roll < 95) {
    write('venta', '/sales', { clientOperationId: uuid(), buyerId: pick(tenant.buyers), destinationDepartment: 'Lima', discountsCents: 0, freightIncludedInTotal: false, paymentMode: 'cash', installments: [], lines: [{ varietyId: pick(tenant.varieties), sacks: 2, weightKg: '100', priceBasis: 'kilogram', unitPriceCents: 150 }] });
  } else if (roll < 98 && !preopened) {
    check({ token: signIn(tenant, vu) }, { 'inicio de sesión': (result) => Boolean(result.token) });
  } else if (tenants.length > 1) {
    const other = tenants[(position + 1) % tenants.length];
    const response = http.get(`${base}/sales/${other.saleId}`, params('acceso ajeno', { responseCallback: refusal }));
    if (response.status === 200) leaks.add(1);
    check(response, { 'otro negocio recibe 404': (r) => r.status === 404 });
  } else {
    read('catálogo de variedades', '/catalog/varieties?limit=100&offset=0');
  }
  sleep(1.5 + Math.random() * 2);
}

// k6 copies what setup() returned into the summary: tokens never reach the file.
export function handleSummary(data) {
  const { setup_data: _tokens, ...evidence } = data;
  const value = (metric, key) => data.metrics[metric]?.values?.[key] ?? 0;
  const output = { stdout: `VUS=${users} solicitudes=${value('http_reqs', 'count')} rps=${value('http_reqs', 'rate').toFixed(1)} p95=${Math.round(value('http_req_duration', 'p(95)'))}ms fallidas=${(value('http_req_failed', 'rate') * 100).toFixed(2)}% fugas=${value('fugas_entre_negocios', 'count')}\n` };
  if (__ENV.SUMMARY) output[__ENV.SUMMARY] = JSON.stringify(evidence);
  return output;
}

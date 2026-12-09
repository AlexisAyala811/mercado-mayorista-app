// Spec 036: times each read of one business over a large disposable database and
// counts the rows PostgreSQL read by whole-table scans to answer it.
//   node consultas-bd.mjs negocios.json salida.json
// Needs `npm run build`, the DATABASE_* variables and LOAD_PASSWORD.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const [tenantsFile, output] = process.argv.slice(2);
const tenant = JSON.parse(readFileSync(tenantsFile, 'utf8'))[0];
const backend = fileURLToPath(new URL('../../../', import.meta.url));
const port = 3100;
const base = `http://127.0.0.1:${port}/api/v1`;
const api = spawn(process.execPath, ['dist/main.js'], { cwd: backend, stdio: 'ignore', env: { ...process.env, NODE_ENV: 'test', PORT: String(port), THROTTLE_LIMIT: '100000', SESSION_TTL_MINUTES: '60', EVIDENCE_RETENTION_YEARS: '5', CORS_ORIGINS: 'http://127.0.0.1:8090', OPENAPI_ENABLED: 'false' } });
const database = new pg.Client({ database: process.env.DATABASE_NAME, host: process.env.DATABASE_HOST, password: process.env.DATABASE_PASSWORD, port: Number(process.env.DATABASE_PORT), user: process.env.DATABASE_USER });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
try {
  for (let attempt = 0; !(await fetch(`${base}/health/ready`).then((r) => r.ok, () => false)); attempt += 1) {
    if (attempt > 90) throw new Error('La API no respondió.');
    await wait(1000);
  }
  await database.connect();
  const login = await fetch(`${base}/auth/sessions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: tenant.username, password: process.env.LOAD_PASSWORD }) });
  const { accessToken } = await login.json();
  const today = new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
  const month = `${today.slice(0, 8)}01`;
  const year = new Date(Date.now() - 95 * 86_400_000).toISOString().slice(0, 10);
  const paths = [
    '/purchases/history?limit=20&offset=0', '/purchases/history?limit=20&offset=2000', `/purchases/history?limit=20&offset=0&search=Proveedor`,
    `/purchases/history/summary?from=${year}&to=${today}`, '/sales?limit=20&offset=0', '/sales?limit=20&offset=2000', `/sales?limit=20&offset=0&search=Comprador`,
    `/sales/summary?from=${year}&to=${today}`, '/receptions?limit=100&offset=0', '/accounts?limit=100&offset=0', '/accounts?limit=100&offset=4000', '/accounts/cash/movements?limit=100&offset=0',
    `/reports/operation-overview?operation=purchase&from=${month}&to=${today}`, `/reports/rows?operation=sale&from=${month}&to=${today}&report=detail&limit=20&offset=0`,
    `/reports/rows?operation=purchase&from=${month}&to=${today}&report=variety&limit=20&offset=0`, `/reports/commercial-summary?from=${month}&to=${today}`,
    '/accounts/overview?kind=payable', '/accounts?kind=payable&limit=50&offset=0', '/accounts?kind=receivable&search=comprador&limit=50&offset=0', '/accounts/cash/summary', '/freight/entries?state=pending&limit=100&offset=0',
    `/reports/export?operation=sale&from=${year}&to=${today}&report=detail`, `/reports/export?operation=sale&from=${year}&to=${today}&report=summary`,
    '/audit/events?limit=50&offset=0', '/analytics/filters/providers?limit=100&offset=0', '/catalog/buyers?limit=100&offset=0', '/freight/entries?limit=100&offset=0', '/messaging/recipients',
  ];
  const scans = async () => (await database.query(`select coalesce(sum(seq_tup_read), 0)::bigint rows from pg_stat_user_tables`)).rows[0].rows;
  const results = [];
  for (const path of paths) {
    const times = [];
    let status;
    let bytes;
    await database.query('select pg_stat_force_next_flush()');
    await wait(1100);
    const before = BigInt(await scans());
    for (let n = 0; n < 5; n += 1) {
      const started = performance.now();
      const response = await fetch(base + path, { headers: { Authorization: `Bearer ${accessToken}` } });
      bytes = (await response.arrayBuffer()).byteLength;
      status = response.status;
      times.push(performance.now() - started);
    }
    await wait(1200);
    const read = (BigInt(await scans()) - before) / 5n;
    times.sort((a, b) => a - b);
    const row = { path: path.replace(today, 'hoy').replace(/from=[\d-]+/, 'from=…'), status, medianaMs: Math.round(times[2]), kb: Math.round(bytes / 1024), filasPorBarrido: Number(read) };
    results.push(row);
    console.log(JSON.stringify(row));
  }
  writeFileSync(output, JSON.stringify(results, null, 1));
} finally {
  await database.end().catch(() => undefined);
  api.kill();
}

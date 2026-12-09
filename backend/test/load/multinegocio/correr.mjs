// Spec 036: runs the whole load measurement on a disposable database: creates
// the businesses and their volume, starts one or two instances of the API,
// runs k6 at each level and samples CPU, memory and PostgreSQL connections.
//   node correr.mjs --salida <carpeta> --niveles 10,50,100,200 --instancias 1
// Options: --hold 60s, --copias 200, --negocios 10, --misma-ip, --sin-preparar
// Needs `npm run build`, k6 in PATH, the DATABASE_* variables and LOAD_PASSWORD.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map((part) => { const [key, ...value] = part.trim().split(' '); return [key, value.join(' ') || true]; }));
const here = fileURLToPath(new URL('./', import.meta.url));
const backend = fileURLToPath(new URL('../../../', import.meta.url));
const output = args.salida;
if (!output) throw new Error('Falta --salida <carpeta>.');
mkdirSync(output, { recursive: true });
const levels = String(args.niveles ?? '10,50,100,200').split(',').map(Number);
const instances = Number(args.instancias ?? 1);
const businesses = String(args.negocios ?? 10);
const tenantsFile = join(output, 'negocios.json');
const base = 'http://127.0.0.1:3100/api/v1';
const env = {
  ...process.env, NODE_ENV: 'test', TRUST_PROXY: '1', SESSION_TTL_MINUTES: '480', EVIDENCE_RETENTION_YEARS: '5',
  CORS_ORIGINS: 'http://127.0.0.1:8090', OPENAPI_ENABLED: 'false',
  // The production limit per address and the production pool of one instance.
  THROTTLE_LIMIT: process.env.THROTTLE_LIMIT ?? '100', DATABASE_POOL_SIZE: process.env.DATABASE_POOL_SIZE ?? '10',
};
const run = (script, scriptArgs, extra = {}) => {
  const result = spawnSync(process.execPath, [script, ...scriptArgs], { cwd: backend, env: { ...env, ...extra }, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`${script}: ${result.stderr || result.stdout}`);
  return result.stdout;
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

if (!args['sin-preparar']) console.log(run(join(here, 'preparar.mjs'), ['negocios', businesses]).trim().split('\n').at(-1));

const processes = [];
const logs = [];
const start = (script, scriptArgs, extra) => {
  const child = spawn(process.execPath, [script, ...scriptArgs], { cwd: backend, env: { ...env, ...extra }, stdio: ['ignore', 'pipe', 'pipe'] });
  const log = { text: '' };
  child.stdout.on('data', (chunk) => { if (/slow query|ERROR/.test(chunk)) log.text += chunk; });
  child.stderr.on('data', (chunk) => { log.text += chunk; });
  processes.push(child);
  logs.push(log);
  return child;
};
const apiPorts = instances === 1 ? [3100] : Array.from({ length: instances }, (_, index) => 3101 + index);
const apis = apiPorts.map((port) => start('dist/main.js', [], { PORT: String(port) }));
if (instances > 1) start(join(here, '..', 'balanceador.mjs'), ['3100', ...apiPorts.map(String)], {});

const database = new pg.Client({ database: env.DATABASE_NAME, host: env.DATABASE_HOST, password: env.DATABASE_PASSWORD, port: Number(env.DATABASE_PORT), user: env.DATABASE_USER });
try {
  for (let attempt = 0; ; attempt += 1) {
    const ready = await Promise.all(apiPorts.map((port) => fetch(`http://127.0.0.1:${port}/api/v1/health/ready`).then((r) => r.ok, () => false)));
    if (ready.every(Boolean)) break;
    if (attempt > 90) throw new Error('La API no respondió.');
    await wait(1000);
  }
  if (!args['sin-preparar']) {
    console.log(run(join(here, 'preparar.mjs'), ['datos', base, tenantsFile, businesses]).trim());
    run(join(here, '..', 'sembrar-volumen.mjs'), [], { COPIES: String(args.copias ?? 200), SPREAD_DAYS: '90' });
    console.log('volumen sembrado');
  }
  await database.connect();
  const size = await database.query(`select (select count(*)::int from receptions) receptions, (select count(*)::int from sales) sales, (select count(*)::int from accounts) accounts, (select count(*)::int from audit_events) audit, pg_database_size(current_database())::bigint bytes`);
  console.log('volumen', JSON.stringify(size.rows[0]));
  const table = [];
  for (const level of levels) {
    const samples = [];
    let previous = null;
    let sampling = true;
    const sampler = (async () => {
      while (sampling) {
        const connections = await database.query(`select count(*)::int total, count(*) filter (where state = 'active')::int active, count(*) filter (where wait_event_type = 'Lock')::int locked from pg_stat_activity where datname = current_database() and pid <> pg_backend_pid()`);
        const ids = apis.map((child) => child.pid).join(',');
        const usage = spawnSync('powershell', ['-NoProfile', '-Command', `Get-Process -Id ${ids} | ForEach-Object { "$($_.CPU);$($_.WorkingSet64)" }`], { encoding: 'utf8' }).stdout.trim().split(/\r?\n/).map((line) => line.replace(/,/g, '.').split(';').map(Number));
        const now = { at: Date.now(), cpu: usage.reduce((sum, [cpu]) => sum + cpu, 0), memory: usage.reduce((sum, [, bytes]) => sum + bytes, 0) };
        if (previous) samples.push({ cpuPercent: ((now.cpu - previous.cpu) * 100000) / (now.at - previous.at), memoryMb: now.memory / 1048576, ...connections.rows[0] });
        previous = now;
        await wait(2000);
      }
    })();
    const summary = join(output, `k6-${level}.json`);
    const logStart = logs.map((log) => log.text.length);
    const k6 = await new Promise((done) => {
      const child = spawn('k6', ['run', '--quiet', '--no-color', '-e', `TENANTS=${tenantsFile}`, '-e', `VUS=${level}`, '-e', `HOLD=${args.hold ?? '60s'}`, '-e', `SUMMARY=${summary}`, '-e', `BASE_URL=${base}`, ...(args['misma-ip'] ? ['-e', 'SAME_IP=1'] : []), join(here, 'escenario.k6.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
      let text = '';
      child.stdout.on('data', (chunk) => { text += chunk; });
      child.stderr.on('data', (chunk) => { text += chunk; });
      child.on('exit', (code) => done({ code, text }));
    });
    sampling = false;
    await sampler;
    const metrics = JSON.parse(readFileSync(summary, 'utf8')).metrics;
    const value = (name, key) => metrics[name]?.values?.[key] ?? 0;
    const top = (key) => Math.round(Math.max(0, ...samples.map((sample) => sample[key])));
    const mean = (key) => Math.round(samples.reduce((sum, sample) => sum + sample[key], 0) / Math.max(1, samples.length));
    const slow = logs.map((log, index) => log.text.slice(logStart[index]).split('slow query').length - 1).reduce((a, b) => a + b, 0);
    const row = {
      vus: level, instancias: instances, solicitudes: value('http_reqs', 'count'), rps: Number(value('http_reqs', 'rate').toFixed(1)),
      promedioMs: Math.round(value('http_req_duration', 'avg')), medianaMs: Math.round(value('http_req_duration', 'med')), p95Ms: Math.round(value('http_req_duration', 'p(95)')), p99Ms: Math.round(value('http_req_duration', 'p(99)')), maxMs: Math.round(value('http_req_duration', 'max')),
      erroresPct: Number((value('http_req_failed', 'rate') * 100).toFixed(2)), rechazosPorLimite: value('rechazos_por_limite', 'count'), fugas: value('fugas_entre_negocios', 'count'),
      comprobacionesPct: Number((value('checks', 'rate') * 100).toFixed(2)),
      cpuMediaPct: mean('cpuPercent'), cpuMaxPct: top('cpuPercent'), memoriaMaxMb: top('memoryMb'), conexionesMax: top('total'), activasMax: top('active'), bloqueadasMax: top('locked'), consultasLentas: slow, k6: k6.code,
    };
    table.push(row);
    console.log(JSON.stringify(row));
    writeFileSync(join(output, 'resumen.json'), JSON.stringify({ volumen: size.rows[0], filas: table }, null, 1));
    writeFileSync(join(output, `k6-${level}.txt`), k6.text);
    writeFileSync(join(output, 'consultas-lentas.log'), logs.map((log) => log.text).join('\n'));
    await wait(5000);
  }
} finally {
  await database.end().catch(() => undefined);
  for (const child of processes) child.kill();
}

// Spec 034: prepares a disposable database and starts the real API for the
// end-to-end tests: migrations, one Wholesaler, one Administrator, server.
// It refuses any database whose name does not say it is a test one.
// Needs `npm run build` in backend/ and the DATABASE_* variables.
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const backend = fileURLToPath(new URL('../../backend/', import.meta.url));
const required = ['DATABASE_NAME', 'DATABASE_PASSWORD', 'E2E_USERNAME', 'E2E_PASSWORD', 'E2E_ADMIN_USERNAME', 'E2E_ADMIN_PASSWORD'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) fail(`Faltan variables: ${missing.join(', ')}.`);
if (!process.env.DATABASE_NAME.includes('test')) fail('La base de las pruebas end to end debe llevar "test" en el nombre.');

const env = {
  ...process.env,
  NODE_ENV: 'test',
  PORT: process.env.E2E_API_PORT ?? '3100',
  CORS_ORIGINS: `http://127.0.0.1:${process.env.E2E_WEB_PORT ?? 8090}`,
  SESSION_TTL_MINUTES: process.env.SESSION_TTL_MINUTES ?? '60',
  EVIDENCE_RETENTION_YEARS: process.env.EVIDENCE_RETENTION_YEARS ?? '5',
  // The whole suite comes from one address; the sign-in limit stays as it is.
  // A measurement may set the production limit instead.
  THROTTLE_LIMIT: process.env.THROTTLE_LIMIT ?? '5000',
  THROTTLE_ADDRESS_LIMIT: process.env.THROTTLE_ADDRESS_LIMIT ?? '100000',
  BOOTSTRAP_BUSINESS_NAME: 'Negocio E2E',
  BOOTSTRAP_USERNAME: process.env.E2E_USERNAME,
  BOOTSTRAP_PASSWORD: process.env.E2E_PASSWORD,
  BOOTSTRAP_ADMIN_USERNAME: process.env.E2E_ADMIN_USERNAME,
  BOOTSTRAP_ADMIN_PASSWORD: process.env.E2E_ADMIN_PASSWORD,
};

run(['node_modules/typeorm/cli.js', 'migration:run', '-d', 'dist/platform/database/data-source.js']);
// A second start over the same database is refused by the scripts themselves.
run(['dist/platform/database/bootstrap-wholesaler.js'], { optional: true });
run(['dist/platform/database/bootstrap-admin.js'], { optional: true });

const server = spawn(process.execPath, ['dist/main.js'], { cwd: backend, env, stdio: 'inherit' });
server.on('exit', (code) => process.exit(code ?? 1));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill(signal));

function run(args, { optional = false } = {}) {
  const result = spawnSync(process.execPath, args, { cwd: backend, env, stdio: optional ? 'pipe' : 'inherit' });
  if (result.status === 0) return;
  if (optional && String(result.stderr).includes('Bootstrap refused')) return;
  fail(`Falló: node ${args.join(' ')}\n${String(result.stderr ?? '')}`);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

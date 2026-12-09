// Spec 038 (RQ-38-04): read-only checks of a domain of the project.
// Usage: node .github/scripts/check-domain.mjs manay-api.onrender.com
import { Resolver } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

const host = process.argv[2];
if (!host || !/^[a-z0-9.-]+$/i.test(host)) {
  console.error('Uso: node .github/scripts/check-domain.mjs <dominio>');
  process.exit(2);
}

const dns = new Resolver();
let failures = 0;
const report = (state, check, detail) => {
  if (state === 'FALLA') failures += 1;
  console.log(`${state.padEnd(6)} ${check}: ${detail}`);
};
const expect = (ok, check, detail) => report(ok ? 'OK' : 'FALLA', check, detail);

function get(path, { secure = true, options = {} } = {}) {
  const send = secure ? httpsRequest : httpRequest;
  const startedAt = performance.now();
  return new Promise((resolve, reject) => {
    const call = send(
      { host, path, method: 'GET', timeout: 90_000, headers: { 'user-agent': 'check-domain', 'accept-encoding': 'br, gzip' }, ...options },
      (response) => {
        const certificate = secure ? response.socket.getPeerCertificate() : undefined;
        const protocol = secure ? response.socket.getProtocol() : undefined;
        let bytes = 0;
        response.on('data', (chunk) => (bytes += chunk.length));
        response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, certificate, protocol, bytes, ms: Math.round(performance.now() - startedAt) }));
      },
    );
    call.on('timeout', () => call.destroy(new Error('sin respuesta en 90 s')));
    call.on('error', reject);
    call.end();
  });
}

async function records(type) {
  try {
    return await dns.resolve(host, type);
  } catch {
    return [];
  }
}

const [cname, ipv4, ipv6] = [await records('CNAME'), await records('A'), await records('AAAA')];
report('DATO', 'CNAME', cname.join(', ') || 'sin registro propio');
expect(ipv4.length > 0, 'resuelve por IPv4', ipv4.join(', ') || 'sin respuesta');
report('DATO', 'IPv6 (AAAA)', ipv6.join(', ') || 'sin registros');

const first = await get('/api/v1/health/ready');
expect(first.status === 200, 'API y base disponibles', `${first.status} en ${first.ms} ms (incluye el arranque si estaba dormida)`);
const days = Math.floor((new Date(first.certificate.valid_to) - Date.now()) / 86_400_000);
expect(days > 14, 'certificado', `${first.certificate.issuer?.O}, vence en ${days} días`);
expect(['TLSv1.2', 'TLSv1.3'].includes(first.protocol), 'versión de TLS', first.protocol);
expect(/max-age=\d{7,}/.test(first.headers['strict-transport-security'] ?? ''), 'HSTS', first.headers['strict-transport-security'] ?? 'ausente');
for (const version of ['TLSv1', 'TLSv1.1']) {
  const accepted = await get('/api/v1/health/live', { options: { minVersion: version, maxVersion: version, ciphers: 'DEFAULT@SECLEVEL=0' } }).then(() => true, () => false);
  expect(!accepted, `${version} rechazado`, accepted ? 'el servidor lo acepta' : 'rechazado');
}

const plain = await get('/', { secure: false });
expect([301, 308].includes(plain.status) && (plain.headers.location ?? '').startsWith(`https://${host}`), 'HTTP redirige a HTTPS', `${plain.status} → ${plain.headers.location ?? 'sin destino'}`);

for (const path of ['/api/v1/health/live', '/api/v1/catalog/varieties']) {
  const answer = await get(path);
  const policy = answer.headers['cache-control'] ?? '';
  expect(/no-store/.test(policy), `la API no se guarde (${path})`, policy || 'sin Cache-Control');
  expect(answer.headers['cf-cache-status'] !== 'HIT', `la CDN no sirve la API (${path})`, answer.headers['cf-cache-status'] ?? 'sin cabecera de CDN');
}

const home = await get('/');
report(home.status === 200 ? 'OK' : 'FALLA', 'página de inicio', `${home.status}, ${home.bytes} bytes ${home.headers['content-encoding'] ?? 'sin comprimir'}`);
const photos = [];
for (let n = 0; n < 3; n += 1) photos.push(await get('/fondo-mercado.webp'));
const cacheStates = photos.map((photo) => photo.headers['cf-cache-status'] ?? '—');
expect(cacheStates.includes('HIT'), 'la CDN sirve la foto desde caché', `${cacheStates.join(', ')}; ${photos[0].headers['cache-control'] ?? 'sin Cache-Control'}`);

// One client must spend a single count: if the remaining requests do not fall
// one by one, the API is taking different addresses for the same client.
const remaining = [];
for (let n = 0; n < 8; n += 1) remaining.push(Number((await get('/api/v1/health/live')).headers['x-ratelimit-remaining']));
if (remaining.some(Number.isNaN)) report('DATO', 'límite de solicitudes', 'sin cabeceras de límite');
else expect(remaining.every((value, n) => n === 0 || value === remaining[n - 1] - 1), 'el límite sigue a un mismo cliente', remaining.join(', '));

// A client that writes the header of the CDN must not obtain a fresh count.
const forged = await get('/api/v1/health/live', { options: { headers: { 'user-agent': 'check-domain', 'cf-connecting-ip': '198.51.100.23' } } });
const refused = forged.status === 403;
expect(refused || Number(forged.headers['x-ratelimit-remaining']) < remaining.at(-1), 'no se puede inventar la dirección', refused ? 'la CDN rechaza con 403 a quien envía CF-Connecting-IP' : `${forged.status}, quedan ${forged.headers['x-ratelimit-remaining'] ?? '—'}`);

console.log(failures ? `\n${failures} comprobaciones fallan.` : '\nTodas las comprobaciones pasan.');
process.exit(failures ? 1 : 0);

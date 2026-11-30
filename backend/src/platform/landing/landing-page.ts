import { LOGO_PNG_BASE64 } from './landing-logo.js';

// Spec 029: the public page of the project domain. Plain HTML with inline
// styles and inline SVG icons, no scripts and no private data: what MAÑAY is,
// whether the server and its database answer, and where to download the app.

export const APP_DOWNLOAD_URL =
  'https://github.com/AlexisAyala811/mercado-mayorista-app/releases/latest/download/MANAY.apk';
export const REPOSITORY_URL =
  'https://github.com/AlexisAyala811/mercado-mayorista-app';
export const RELEASES_URL = `${REPOSITORY_URL}/releases/latest`;

const icon = (path: string) =>
  `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

const icons = {
  scale: icon('<path d="M12 3v3"/><path d="M5 8h14"/><path d="M7 8l-3 7a3 3 0 0 0 6 0z"/><path d="M17 8l-3 7a3 3 0 0 0 6 0z"/><path d="M12 6v14"/><path d="M8 21h8"/>'),
  cart: icon('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>'),
  wallet: icon('<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 7l11-3v3"/><path d="M16 13h2"/>'),
  report: icon('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 17v-3"/><path d="M12 17v-5"/><path d="M15 17v-2"/>'),
  offline: icon('<path d="M3 3l18 18"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 12.9a10 10 0 0 1 4-2.6"/><path d="M19 12.9a10 10 0 0 0-3.3-2.3"/><path d="M2 8.8a15 15 0 0 1 4.2-2.6"/><path d="M22 8.8A15 15 0 0 0 10.6 5"/><path d="M12 20h.01"/>'),
  chart: icon('<path d="M4 19h16"/><path d="M4 15l5-5 4 4 7-7"/><path d="M15 7h5v5"/>'),
  phone: icon('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
  server: icon('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01"/><path d="M7 16.5h.01"/>'),
  database: icon('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'),
  gear: icon('<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  download: icon('<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>'),
};

const features = [
  ['scale', 'Pesaje saco por saco', 'Anota el peso bruto y la tara de cada saco en la cancha. Los kilos y totales se calculan solos.'],
  ['cart', 'Compras y ventas', 'Liquida al productor y despacha al comprador al contado o a crédito, con cuotas y flete.'],
  ['wallet', 'Deudas y cobranzas', 'Saldos por pagar y por cobrar, abonos parciales y estado de cuenta del comprador.'],
  ['report', 'Reportes PDF y Excel', 'Consolidado del periodo por variedad, proveedor y comprador, listo para compartir.'],
  ['offline', 'Funciona sin conexión', 'Lo registrado sin internet espera en una cola cifrada y se envía al volver la red.'],
  ['chart', 'Analítica de precios', 'Pizarra semanal de precios pactados por variedad y diferencia entre venta y compra.'],
] as const;

const steps = [
  ['1', 'Pesa', 'En la tablet o el celular, saco por saco, aun sin internet.'],
  ['2', 'Liquida', 'Precio por kilo o por saco, al contado o con cuotas.'],
  ['3', 'Comparte', 'Ticket PDF por WhatsApp o correo y reportes del mes.'],
] as const;

export function renderLandingPage(databaseReady: boolean): string {
  const status = databaseReady
    ? { css: 'ok', text: 'Servidor en línea · base de datos conectada' }
    : { css: 'down', text: 'Servidor en línea · base de datos no disponible por ahora' };
  const logo = `data:image/png;base64,${LOGO_PNG_BASE64}`;
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="MAÑAY: gestión comercial para acopiadores mayoristas de papa. Pesaje saco por saco, compras, ventas, cobranzas y reportes desde Android.">
<title>MAÑAY · Gestión comercial de papa</title>
<link rel="icon" href="${logo}">
<style>
:root{color-scheme:light dark;--deep:#0f2a1c;--deep2:#173b28;--leaf:#2bb673;--leaf-ink:#0b3d24;--mint:#bff0d4;--paper:#f6f8f4;--card:#ffffff;--ink:#14301f;--soft:#4a5d51;--line:#dfe8e1;--tint:#e8f5ed}
@media (prefers-color-scheme:dark){:root{--paper:#0d1712;--card:#14221a;--ink:#e7f0ea;--soft:#a9bcb0;--line:#24372b;--tint:#16301f}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.55}
a{color:inherit}.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
.hero{background:linear-gradient(100deg,rgba(9,28,18,.94) 0%,rgba(11,36,23,.82) 42%,rgba(11,36,23,.38) 100%),url('/fondo-mercado.jpg') center 35%/cover no-repeat,var(--deep);color:#eef7f1;padding-bottom:96px;min-height:min(92vh,860px)}
@media (max-width:899px){.hero{background:linear-gradient(180deg,rgba(9,28,18,.9) 0%,rgba(9,28,18,.82) 55%,rgba(9,28,18,.95) 100%),url('/fondo-mercado.jpg') center/cover no-repeat,var(--deep)}}
h1,.lead{text-shadow:0 2px 18px rgba(0,0,0,.35)}
nav{display:flex;align-items:center;justify-content:space-between;padding:20px 0}
.brand{display:flex;align-items:center;gap:12px;font-weight:800;letter-spacing:.5px;font-size:20px;text-decoration:none}
.brand img{width:44px;height:44px;border-radius:12px;background:#fff}
.nav-cta{display:none}
@media (min-width:640px){.nav-cta{display:inline-flex}}
.grid{display:grid;gap:40px;align-items:center;padding-top:32px}
@media (min-width:900px){.grid{grid-template-columns:1.1fr .9fr}}
.pill{display:inline-flex;align-items:center;gap:8px;font-size:14px;padding:7px 14px;border-radius:999px}
.pill .dot{width:9px;height:9px;border-radius:50%}
.ok{background:rgba(43,182,115,.16);color:var(--mint)}.ok .dot{background:var(--leaf);box-shadow:0 0 0 4px rgba(43,182,115,.25)}
.down{background:rgba(229,99,82,.18);color:#ffd2cb}.down .dot{background:#e56352}
h1{font-size:clamp(34px,5vw,56px);line-height:1.08;margin:18px 0 16px;letter-spacing:-.5px}
h1 span{color:var(--leaf)}
.lead{font-size:19px;color:#d9e9df;max-width:560px;margin:0 0 28px}
.btn{display:inline-flex;align-items:center;gap:10px;padding:14px 22px;border-radius:12px;text-decoration:none;font-weight:700;font-size:16px;border:1.5px solid transparent}
.btn-primary{background:var(--leaf);color:var(--leaf-ink)}.btn-primary:hover{background:#3fcb88}
.btn-ghost{border-color:rgba(255,255,255,.28);color:#eef7f1}.btn-ghost:hover{background:rgba(255,255,255,.08)}
.actions{display:flex;flex-wrap:wrap;gap:12px}
.meta{margin-top:18px;font-size:14px;color:#bcd6c6}
.photo-credit{position:absolute;right:20px;bottom:12px;margin:0;font-size:12px;color:rgba(238,247,241,.6)}
.hero{position:relative}
.device{background:#0b1f14;border:1px solid rgba(255,255,255,.12);border-radius:28px;padding:14px;box-shadow:0 30px 60px rgba(0,0,0,.35);max-width:420px;margin:0 auto;width:100%}
.screen{background:#f6f8f4;color:#14301f;border-radius:18px;overflow:hidden}
.screen-top{background:#14301f;color:#e7f2ea;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;font-size:14px}
.screen-top b{font-size:16px}
.ticket{padding:18px}
.ok-badge{display:inline-flex;align-items:center;gap:6px;background:#e3f4ea;color:#145c38;font-size:13px;font-weight:700;padding:5px 10px;border-radius:999px}
.row{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px dashed #d4ded7;font-size:15px}
.row span:first-child{color:#58695f}
.total{display:flex;justify-content:space-between;align-items:baseline;margin-top:14px}
.total b{font-size:28px;color:#0f6e3e}
.sacks{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:14px 0 4px}
.sack{background:#e8f5ed;border:1px solid #cfe6d8;border-radius:8px;text-align:center;padding:6px 0;font-size:13px;font-weight:700;color:#14301f}
section{padding:72px 0}
.eyebrow{color:var(--leaf);font-weight:800;letter-spacing:2px;font-size:13px;text-transform:uppercase}
h2{font-size:clamp(26px,3.4vw,38px);margin:8px 0 12px;letter-spacing:-.3px}
.sub{color:var(--soft);font-size:17px;max-width:640px;margin:0 0 36px}
.features{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:24px}
.ico{width:52px;height:52px;border-radius:14px;background:var(--tint);color:var(--leaf);display:flex;align-items:center;justify-content:center;margin-bottom:14px}
.card h3{margin:0 0 6px;font-size:18px}.card p{margin:0;color:var(--soft);font-size:15px}
.steps{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.step{position:relative;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:24px 24px 24px 84px}
.num{position:absolute;left:24px;top:24px;width:42px;height:42px;border-radius:50%;background:var(--leaf);color:var(--leaf-ink);font-weight:800;display:flex;align-items:center;justify-content:center;font-size:18px}
.step h3{margin:0 0 4px;font-size:18px}.step p{margin:0;color:var(--soft);font-size:15px}
.band{background:var(--tint)}
.stack{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.tech{display:flex;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}
.tech .ico{margin:0;flex:none}.tech b{display:block}.tech span{color:var(--soft);font-size:14px}
.cta{background:linear-gradient(rgba(9,28,18,.86),rgba(9,28,18,.86)),url('/fondo-mercado.jpg') center 60%/cover no-repeat,var(--deep);color:#eef7f1;border-radius:24px;padding:44px 28px;text-align:center}
.cta h2{color:#fff}.cta p{color:#c9ddd1;margin:0 auto 24px;max-width:560px}
footer{padding:28px 0 40px;color:var(--soft);font-size:14px;text-align:center}
footer a{color:var(--leaf)}
code{font-family:ui-monospace,Consolas,monospace;font-size:13px}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav>
<a class="brand" href="/"><img src="${logo}" alt="">MAÑAY</a>
<a class="btn btn-ghost nav-cta" href="${APP_DOWNLOAD_URL}">${icons.download} Descargar</a>
</nav>
<div class="grid">
<div>
<span class="pill ${status.css}" role="status"><span class="dot"></span>${status.text}</span>
<h1>Del pesaje en la cancha <span>a la cobranza</span>, en una sola app</h1>
<p class="lead">MAÑAY reemplaza el cuaderno del acopiador mayorista de papa: pesa saco por saco, compra, vende, cobra y genera reportes desde tu tablet o celular Android.</p>
<div class="actions">
<a class="btn btn-primary" href="${APP_DOWNLOAD_URL}">${icons.download} Descargar la app gratis</a>
<a class="btn btn-ghost" href="${RELEASES_URL}">Novedades de la versión</a>
</div>
<p class="meta">Para Android · Funciona sin conexión · Tus datos respaldados en la nube</p>
<p class="photo-credit">Foto: mercado mayorista de papa</p>
</div>
<div class="device" aria-hidden="true">
<div class="screen">
<div class="screen-top"><b>Compra registrada</b><span>30/11/2026</span></div>
<div class="ticket">
<span class="ok-badge">✓ Guardado en el servidor</span>
<div class="sacks"><div class="sack">51 kg</div><div class="sack">52 kg</div><div class="sack">49 kg</div><div class="sack">50 kg</div><div class="sack">50 kg</div></div>
<div class="row"><span>Proveedor</span><b>Comunidad Ccochaccasa</b></div>
<div class="row"><span>Variedad</span><b>Canchán · Primera</b></div>
<div class="row"><span>Peso neto</span><b>252 kg</b></div>
<div class="row"><span>Precio</span><b>S/ 1.40 / kg</b></div>
<div class="total"><span>Total a pagar</span><b>S/ 352.80</b></div>
</div>
</div>
</div>
</div>
</div>
</header>

<main>
<section>
<div class="wrap">
<div class="eyebrow">Todo el negocio</div>
<h2>Lo que hoy anotas en papel, ahora en orden</h2>
<p class="sub">Pensada para el ritmo del centro de acopio: rápida de usar con una mano, con letra grande y sin depender de la señal.</p>
<div class="features">
${features.map(([key, title, text]) => `<div class="card"><div class="ico">${icons[key]}</div><h3>${title}</h3><p>${text}</p></div>`).join('\n')}
</div>
</div>
</section>

<section class="band">
<div class="wrap">
<div class="eyebrow">Cómo funciona</div>
<h2>Tres pasos y la operación queda registrada</h2>
<p class="sub">El servidor calcula los saldos y guarda cada movimiento con su responsable: nada se borra, todo queda en la auditoría.</p>
<div class="steps">
${steps.map(([n, title, text]) => `<div class="step"><div class="num">${n}</div><h3>${title}</h3><p>${text}</p></div>`).join('\n')}
</div>
</div>
</section>

<section>
<div class="wrap">
<div class="eyebrow">Arquitectura desplegada</div>
<h2>Integrado, desplegado y verificado en cada cambio</h2>
<p class="sub">La app se comunica por HTTPS con la API; cada cambio pasa por pruebas automáticas antes de llegar a producción.</p>
<div class="stack">
<div class="tech"><div class="ico">${icons.phone}</div><div><b>App Android</b><span>Expo · React Native</span></div></div>
<div class="tech"><div class="ico">${icons.server}</div><div><b>API en Render</b><span>NestJS · Docker</span></div></div>
<div class="tech"><div class="ico">${icons.database}</div><div><b>PostgreSQL 17</b><span>Supabase</span></div></div>
<div class="tech"><div class="ico">${icons.gear}</div><div><b>CI/CD</b><span>GitHub Actions</span></div></div>
</div>
</div>
</section>

<section style="padding-top:0">
<div class="wrap">
<div class="cta">
<h2>Lleva tu acopio en el bolsillo</h2>
<p>Descarga MAÑAY, instálala en tu Android e ingresa con la cuenta que te entregue el soporte.</p>
<div class="actions" style="justify-content:center">
<a class="btn btn-primary" href="${APP_DOWNLOAD_URL}">${icons.download} Descargar MANAY.apk</a>
<a class="btn btn-ghost" href="${REPOSITORY_URL}">Ver el repositorio</a>
</div>
</div>
</div>
</section>
</main>

<footer>
<div class="wrap">MAÑAY · Gestión comercial de papa · API pública en <code>/api/v1</code> · <a href="/api/v1/health/ready">estado del servidor</a></div>
</footer>
</body>
</html>`;
}

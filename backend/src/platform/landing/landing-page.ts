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
.hero{position:relative;overflow:hidden;color:#eef7f1;min-height:min(94vh,900px);display:flex;flex-direction:column;background:#0b2416}
.hero-bg{position:absolute;inset:0;background:url('/fondo-mercado.webp') center 40%/cover no-repeat;transform:scale(1.06);animation:drift 24s ease-in-out infinite alternate}
.hero-shade{position:absolute;inset:0;background:linear-gradient(95deg,rgba(7,24,15,.93) 0%,rgba(9,30,19,.78) 38%,rgba(9,30,19,.30) 72%,rgba(9,30,19,.12) 100%),linear-gradient(0deg,rgba(7,24,15,.65) 0%,rgba(7,24,15,0) 35%)}
.hero>.wrap{position:relative;z-index:1;width:100%;flex:1;display:flex;flex-direction:column}
@keyframes drift{from{transform:scale(1.06) translate(0,0)}to{transform:scale(1.12) translate(-1.5%,-1%)}}
@media (max-width:899px){.hero-shade{background:linear-gradient(180deg,rgba(7,24,15,.86) 0%,rgba(7,24,15,.74) 50%,rgba(7,24,15,.92) 100%)}}
h1,.lead{text-shadow:0 2px 22px rgba(0,0,0,.45)}
nav{display:flex;align-items:center;justify-content:space-between;padding:20px 0}
.brand{display:flex;align-items:center;gap:12px;font-weight:800;letter-spacing:.5px;font-size:20px;text-decoration:none}
.brand img{width:44px;height:44px;border-radius:12px;background:#fff}
.nav-cta{display:none}
@media (min-width:640px){.nav-cta{display:inline-flex}}
.grid{flex:1;display:flex;flex-direction:column;justify-content:center;max-width:680px;padding:24px 0 96px}
.pill{display:inline-flex;align-items:center;gap:8px;font-size:14px;padding:7px 14px;border-radius:999px}
.pill .dot{width:9px;height:9px;border-radius:50%}
.ok{background:rgba(43,182,115,.16);color:var(--mint)}.ok .dot{background:var(--leaf);box-shadow:0 0 0 4px rgba(43,182,115,.25)}
.down{background:rgba(229,99,82,.18);color:#ffd2cb}.down .dot{background:#e56352}
h1{font-size:clamp(36px,5.6vw,64px);line-height:1.04;margin:20px 0 18px;letter-spacing:-1px}
h1 span{color:var(--leaf)}
.lead{font-size:20px;color:#e2efe7;max-width:600px;margin:0 0 30px}
.btn{display:inline-flex;align-items:center;gap:10px;padding:15px 24px;border-radius:14px;text-decoration:none;font-weight:700;font-size:16px;border:1.5px solid transparent;transition:transform .2s ease,background .2s ease,box-shadow .2s ease}
.btn:hover{transform:translateY(-2px)}
.btn-primary{position:relative;background:var(--leaf);color:var(--leaf-ink);animation:glow 2.4s ease-in-out infinite}.btn-primary:hover{background:#3fcb88;animation-play-state:paused;box-shadow:0 10px 30px rgba(43,182,115,.45)}
.btn-primary svg{animation:dip 1.6s ease-in-out infinite}
.btn-primary::after{content:'';position:absolute;inset:-4px;border-radius:18px;border:2px solid rgba(63,203,136,.7);opacity:0;animation:ring 2.4s ease-out infinite}
@keyframes glow{0%,100%{box-shadow:0 0 0 0 rgba(43,182,115,.0),0 8px 24px rgba(43,182,115,.25)}50%{box-shadow:0 0 0 6px rgba(43,182,115,.18),0 10px 34px rgba(43,182,115,.45)}}
@keyframes dip{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(4px)}}
@keyframes ring{0%{opacity:.8;transform:scale(1)}80%,100%{opacity:0;transform:scale(1.12)}}
.btn-ghost{border-color:rgba(255,255,255,.28);color:#eef7f1}.btn-ghost:hover{background:rgba(255,255,255,.08)}
.actions{display:flex;flex-wrap:wrap;gap:12px}
.meta{margin-top:20px;font-size:14px;color:#c6dccf}
.facts{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.fact{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(6px);padding:8px 14px;border-radius:999px;font-size:14px;color:#e8f3ec}
.fact svg{width:18px;height:18px;color:var(--leaf)}
.rise{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}.d1{animation-delay:.08s}.d2{animation-delay:.18s}.d3{animation-delay:.28s}.d4{animation-delay:.4s}
@keyframes rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.card,.step,.tech{transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
.card:hover,.step:hover,.tech:hover{transform:translateY(-4px);box-shadow:0 14px 34px rgba(20,48,31,.12);border-color:rgba(43,182,115,.45)}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
.photo-credit{position:absolute;right:20px;bottom:14px;margin:0;font-size:12px;color:rgba(238,247,241,.55);z-index:1}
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
.cta{background:linear-gradient(rgba(8,26,17,.84),rgba(8,26,17,.84)),url('/fondo-mercado.webp') center 60%/cover no-repeat,var(--deep);color:#eef7f1;border-radius:24px;padding:56px 28px;text-align:center}
.cta h2{color:#fff}.cta p{color:#c9ddd1;margin:0 auto 24px;max-width:560px}
footer{padding:28px 0 40px;color:var(--soft);font-size:14px;text-align:center}
footer a{color:var(--leaf)}
code{font-family:ui-monospace,Consolas,monospace;font-size:13px}
</style>
</head>
<body>
<header class="hero">
<div class="hero-bg" aria-hidden="true"></div>
<div class="hero-shade" aria-hidden="true"></div>
<div class="wrap">
<nav>
<a class="brand" href="/"><img src="${logo}" alt="">MAÑAY</a>
<a class="btn btn-ghost nav-cta" href="${APP_DOWNLOAD_URL}">${icons.download} Descargar</a>
</nav>
<div class="grid">
<div>
<span class="pill ${status.css} rise" role="status"><span class="dot"></span>${status.text}</span>
<h1 class="rise d1">Del pesaje en la cancha <span>a la cobranza</span>, en una sola app</h1>
<p class="lead rise d2">MAÑAY reemplaza el cuaderno del acopiador mayorista de papa: pesa saco por saco, compra, vende, cobra y genera reportes desde tu tablet o celular Android.</p>
<div class="actions rise d3">
<a class="btn btn-primary" href="${APP_DOWNLOAD_URL}">${icons.download} Descargar la app gratis</a>
<a class="btn btn-ghost" href="${RELEASES_URL}">Novedades de la versión</a>
</div>
<div class="facts rise d4"><span class="fact">${icons.scale} Pesaje saco por saco</span><span class="fact">${icons.offline} Funciona sin internet</span><span class="fact">${icons.report} Reportes PDF y Excel</span></div>
<p class="photo-credit">Foto: mercado mayorista de papa</p>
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

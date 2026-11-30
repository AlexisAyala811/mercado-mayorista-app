// Spec 029: the public page of the project domain. Plain HTML with inline
// styles, no scripts and no private data: what MAÑAY is, whether the server
// and its database answer, and where to download the app.

export const APP_DOWNLOAD_URL =
  'https://github.com/AlexisAyala811/mercado-mayorista-app/releases/latest/download/MANAY.apk';
export const REPOSITORY_URL =
  'https://github.com/AlexisAyala811/mercado-mayorista-app';
export const RELEASES_URL = `${REPOSITORY_URL}/releases/latest`;

export function renderLandingPage(databaseReady: boolean): string {
  const status = databaseReady
    ? { css: 'ok', text: 'Servidor en línea · base de datos conectada' }
    : { css: 'down', text: 'Servidor en línea · base de datos no disponible por ahora' };
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MAÑAY · Gestión comercial de papa</title>
<style>
:root{color-scheme:light dark;--bg:#f5f8f4;--card:#ffffff;--ink:#14301f;--soft:#4a5a50;--line:#d8e2da;--accent:#1f7a4d;--okbg:#e3f4ea;--okink:#145c38;--downbg:#fdecea;--downink:#8a1f17}
@media (prefers-color-scheme:dark){:root{--bg:#0f1a14;--card:#16241c;--ink:#e6efe9;--soft:#b2c4b8;--line:#2a3d31;--accent:#5fd39a;--okbg:#173a27;--okink:#9fe6bf;--downbg:#3a1a17;--downink:#f4b4ac}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.55}
main{max-width:720px;margin:0 auto;padding:40px 16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:28px}
.brand{display:flex;align-items:center;gap:14px;margin-bottom:18px}
.mark{width:52px;height:52px;border-radius:14px;background:var(--accent);color:var(--card);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:24px}
h1{margin:0;font-size:26px}.sub{margin:0;color:var(--soft);font-size:15px}
.status{display:inline-block;border-radius:8px;padding:6px 12px;font-size:14px;margin:4px 0 18px}
.ok{background:var(--okbg);color:var(--okink)}.down{background:var(--downbg);color:var(--downink)}
p{color:var(--soft)}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin:20px 0}
a.btn{display:inline-block;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:600;border:1px solid var(--line);color:var(--ink)}
a.primary{background:var(--accent);border-color:var(--accent);color:var(--card)}
ul{list-style:none;padding:16px 0 0;margin:0;border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;color:var(--soft);font-size:14px}
footer{margin-top:16px;font-size:13px;color:var(--soft);text-align:center}
</style>
</head>
<body>
<main>
<div class="card">
<div class="brand"><div class="mark" aria-hidden="true">M</div><div><h1>MAÑAY</h1><p class="sub">Gestión comercial de papa · centro de acopio</p></div></div>
<span class="status ${status.css}" role="status">${status.text}</span>
<p>App Android para registrar el pesaje saco por saco, las compras, las ventas, los cobros y pagos, los costos de flete y estiba, y los reportes del negocio. La app funciona sin conexión y se sincroniza con este servidor.</p>
<div class="actions">
<a class="btn primary" href="${APP_DOWNLOAD_URL}">Descargar la app (APK)</a>
<a class="btn" href="${RELEASES_URL}">Novedades de la versión</a>
<a class="btn" href="${REPOSITORY_URL}">Ver el repositorio</a>
</div>
<ul>
<li>App: Android (Expo · React Native)</li>
<li>API: Render (NestJS · Docker)</li>
<li>Base de datos: Supabase (PostgreSQL 17)</li>
<li>CI/CD: GitHub Actions</li>
</ul>
</div>
<footer>API pública en <code>/api/v1</code> · estado en <a href="/api/v1/health/ready">/api/v1/health/ready</a></footer>
</main>
</body>
</html>`;
}

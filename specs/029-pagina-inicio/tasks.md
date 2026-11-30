# Tareas 029: Página de inicio en el dominio del proyecto

**Especificación:** [spec 029](spec.md) · **Estado:** implementada y publicada en Render el 30 de noviembre de 2026

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T2901** `GET /` con la página de inicio, fuera del prefijo `api/v1`. Evidencia: [`landing.controller.ts`](../../backend/src/platform/landing/landing.controller.ts), [`landing-page.ts`](../../backend/src/platform/landing/landing-page.ts) y [`landing-page.spec.ts`](../../backend/src/platform/landing/landing-page.spec.ts); el 30 nov 2026, en local, `GET /` respondió 200 `text/html` con la CSP y «base de datos conectada», `/api/v1/health/ready` 200 y otra ruta 404.
- [x] **T2902** Prueba e2e en PostgreSQL. Evidencia: [`health.e2e-spec.ts`](../../backend/test/health.e2e-spec.ts); suite e2e 78/78 y unitarias 373/373 el 30 nov 2026.
- [x] **T2903** Página publicada en `https://manay-api.onrender.com`. Evidencia: tras el [despliegue del 30 nov 2026](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/46447979498), la raíz respondió 200 con «base de datos conectada» y `/api/v1/health/ready` siguió en 200.
- [x] **T2904** Portada sin la tarjeta de ejemplo, fondo con la foto original en WebP de 1800 px (`/fondo-mercado.webp`) y botón de descarga animado solo con CSS, que respeta `prefers-reduced-motion`. Evidencia: el 30 nov 2026, en local, la portada se revisó a 1280×800 y 375×812; corren las animaciones `glow`, `dip`, `ring` y `drift`; `health.e2e-spec.ts` 2/2 y `landing-page.spec.ts` 3/3. Publicada tras el [despliegue del 30 nov 2026](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/46463240704): `https://manay-api.onrender.com/` muestra la portada nueva, `/fondo-mercado.webp` responde 200 y `/api/v1/health/ready` sigue en 200.

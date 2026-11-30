# Tareas 029: Página de inicio en el dominio del proyecto

**Especificación:** [spec 029](spec.md) · **Estado:** implementada en la rama `feat/029-pagina-inicio` el 30 de noviembre de 2026

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T2901** `GET /` con la página de inicio, fuera del prefijo `api/v1`. Evidencia: [`landing.controller.ts`](../../backend/src/platform/landing/landing.controller.ts), [`landing-page.ts`](../../backend/src/platform/landing/landing-page.ts) y [`landing-page.spec.ts`](../../backend/src/platform/landing/landing-page.spec.ts); el 30 nov 2026, en local, `GET /` respondió 200 `text/html` con la CSP y «base de datos conectada», `/api/v1/health/ready` 200 y otra ruta 404.
- [x] **T2902** Prueba e2e en PostgreSQL. Evidencia: [`health.e2e-spec.ts`](../../backend/test/health.e2e-spec.ts); suite e2e 78/78 y unitarias 373/373 el 30 nov 2026.
- [ ] **T2903** Página publicada en `https://manay-api.onrender.com`.

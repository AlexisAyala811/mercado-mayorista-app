# Plan 038: Dominio, DNS y CDN

[Especificación](spec.md) · 3 de diciembre de 2026

| Requisito | Cambio |
| --- | --- |
| RQ-38-01 | `request-context.middleware.ts` pone `Cache-Control: private, no-store` en `/api/`; los controladores con `@Header` o `response.set` la sustituyen |
| RQ-38-02 | `rate-limit.ts` recibe la cabecera configurada; `environment.schema.ts` valida `CLIENT_ADDRESS_HEADER`; `render.yaml` la activa |
| RQ-38-03 | Sin cambio de código: `onrender.com` sigue activo; la dirección de la API de nuevas APK se cambia en `app-release.yml` cuando exista el dominio |
| RQ-38-04 | `.github/scripts/check-domain.mjs`, solo `GET`, sin dependencias |
| RQ-38-05 | Pasos manuales descritos en el informe |

La página de inicio (spec 029) está en `main` y ya declara `no-store` para el HTML y `public, max-age=86400` para la foto: es compatible con una CDN y no se modifica en esta rama.

## Verificación

1. `edge.e2e-spec.ts`: reproducir H-38-03 y H-38-04 antes de corregir y comprobarlos después.
2. Backend: tipos, lint, unitarias, e2e completa y build.
3. El script contra producción antes de cualquier cambio, como línea base.

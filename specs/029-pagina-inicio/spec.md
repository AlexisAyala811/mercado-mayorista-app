# Especificación 029: Página de inicio en el dominio del proyecto

**Estado:** aprobada por el usuario el 30 de noviembre de 2026 («SI», tras ver la maqueta)
**Origen:** el curso pide la «URL del dominio del proyecto». El dominio desplegado es `manay-api.onrender.com`, pero su raíz respondía 404 porque la API vive en `/api/v1`. Quien abría el dominio pensaba que el proyecto no funcionaba.

## Objetivo

Que `https://manay-api.onrender.com` muestre una página pública de MAÑAY con el estado del servidor y de la base de datos, y los enlaces para descargar la app y ver el repositorio.

## Funcionalidades

1. **`GET /` fuera del prefijo de la API.** Responde una página HTML en español: qué es MAÑAY, el estado «Servidor en línea · base de datos conectada» (o «no disponible por ahora»), y los enlaces «Descargar la app (APK)», «Novedades de la versión» y «Ver el repositorio».
2. **Estado en vivo.** La página consulta la base con `SELECT 1` y un límite de 2 segundos, para que una base lenta no la bloquee.
3. **Sin cambios en la API.** Todo lo demás sigue en `/api/v1`; cualquier otra ruta fuera del prefijo sigue respondiendo 404.

## Decisiones

- **CL-29-01 · Página estática del servidor.** HTML con estilos en línea, sin scripts ni recursos externos, servido por el mismo NestJS (`setGlobalPrefix` con `exclude` de `GET /`). No hay otro servicio que desplegar.
- **CL-29-02 · Cabeceras.** `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'…`, `Cache-Control: no-store` y fuera del contrato OpenAPI (`@ApiExcludeController`).
- **CL-29-03 · Sin datos privados.** La página no muestra datos de negocios ni de usuarios, ni versiones internas.

## Criterios de aceptación

1. `GET /` responde 200 con `text/html` y la CSP indicada.
2. Con la base disponible dice «base de datos conectada».
3. `/api/v1/health/ready` sigue respondiendo 200; `/health/ready` sin prefijo y `POST /` responden 404.
4. Pasan `tsc`, `lint`, pruebas unitarias y e2e del backend.

## Documentos afectados

`backend/src/platform/landing/`, `backend/src/platform/health/health.module.ts`, `backend/src/configure-http-application.ts`, `backend/test/health.e2e-spec.ts`, `README.md` y el índice de specs.

## Cambio del 30 nov 2026 · portada

A pedido del usuario se quita de la portada la tarjeta «Compra registrada», el fondo pasa a la foto original en WebP de 1800 px y el botón de descarga se anima (brillo, anillo y flecha). Todo es CSS: la CSP sigue sin permitir scripts y las animaciones se apagan con `prefers-reduced-motion`.

# Plan 036: Escalabilidad del frontend y del backend

**Especificación:** [spec 036](spec.md) · **Plan escrito el 2 y 3 de diciembre de 2026.**

## Enfoque

1. Medir antes de cambiar: peticiones por pantalla con volumen, carga k6 con varios negocios y tiempo de cada consulta sobre 25 000 operaciones.
2. Corregir solo lo que la medición demuestra.
3. Fijar cada corrección con una prueba y volver a medir con los mismos guiones.

## Piezas

| Pieza | Archivo |
| --- | --- |
| Orden único de los listados | servicios de cuentas, caja, flete, estiba, logística, catálogo, reemplazos y comerciantes |
| Límite por sesión y techo por dirección | `backend/src/platform/common/http/rate-limit.ts`, `app.module.ts`, `THROTTLE_ADDRESS_LIMIT` |
| Cuentas filtradas, totales y caja en el servidor | `accounts.service.ts`, `accounts.controller.ts` (`GET /accounts/overview`, `GET /accounts/cash/summary`) |
| Costos pendientes nombrados | `cost-entry-query.dto.ts`, `platform/common/database/operation-labels.ts` |
| Pantallas | `accounts-screen.tsx`, `accounts-overview.tsx`, `cost-settlements-screen.tsx`, `cost-operations-api.ts`, `report-rows-api.ts` |
| Carga con varios negocios | `backend/test/load/multinegocio/` |
| Medición de pantallas | `app/e2e/escala-medicion.spec.ts` |

## Compatibilidad

- `GET /accounts` sigue aceptando solo `limit` y `offset`; `kind`, `state` y `search` son opcionales.
- Las entradas de flete y estiba ganan `operationDate` y `counterpartyName`, y el filtro opcional `state`.
- Sin migraciones de base de datos.
- Una APK anterior sigue funcionando con la API nueva.

## Decisiones

- **Sin Redis.** El estado que queda por instancia es la caché de catálogos (hasta 60 s de retraso, nunca en saldos) y los contadores del límite (se multiplican por el número de instancias). Ninguno rompe una regla a esta escala.
- **Sin índices nuevos.** Con 25 000 compras y ventas y 50 000 cuentas ninguna consulta medida pasa de 100 ms.
- **El límite de inicio de sesión no cambia** (5 por minuto y dirección): es una protección.

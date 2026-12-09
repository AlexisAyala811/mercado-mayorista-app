# Plan 034: Auditoría funcional y pruebas de extremo a extremo

**Especificación:** [spec 034](spec.md) · **Plan escrito el 2 de diciembre de 2026.**

## Enfoque

1. Comparar las rutas que la app envía con el contrato `docs/api/openapi.json` y buscar controles sin acción y datos fijos.
2. Preparar una base desechable, la API real y la app exportada a web.
3. Abrir cada pantalla y registrar peticiones fallidas y errores.
4. Escribir un flujo por operación, comprobando el resultado en la API.
5. Corregir lo hallado con el menor cambio posible y fijarlo con prueba.

## Piezas

| Pieza | Archivo |
| --- | --- |
| Preparar la base y arrancar la API | `app/e2e/api-server.mjs` |
| Llamadas a la API, datos de partida, sesión y vigilancia de errores | `app/e2e/api.ts`, `semilla.setup.ts`, `sesion.setup.ts`, `sign-in.ts`, `failures.ts` |
| Pantallas y pestañas | `app/e2e/pantallas.spec.ts` |
| Flujos que escriben | `app/e2e/escrituras.spec.ts` |
| Roles, aislamiento y validación en el servidor | `app/e2e/permisos.spec.ts` |
| Mensajería, auditoría y sin conexión | `app/e2e/comunicacion.spec.ts` |
| Integración continua | `.github/workflows/e2e.yml` |
| Correcciones | `sale-flow-screen.tsx`, `sale-sheet.tsx`, `purchase-sheet.tsx`, `purchase-history-screen.tsx`, `cost-settlements-screen.tsx`, `messaging-screen.tsx`, `report-charts.tsx`, `reports.service.ts` |

## Decisiones

- El límite de cinco inicios de sesión por minuto queda encendido; la prueba espera cuando lo alcanza.
- `api-server.mjs` se niega a usar una base cuyo nombre no contenga `test`.
- Las contraseñas de prueba se generan en cada corrida y no se guardan en el repositorio.
- El aviso de mensajería gana el campo `counterpartyName`; es un añadido compatible con la versión anterior.

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| La web no es Android | Se declara lo no cubierto |
| Las pruebas comparten una base y un orden | Cada flujo que escribe crea sus datos; los de lectura usan la semilla |
| El flujo de GitHub no se ha ejecutado | T3409 abierta hasta verlo en verde |

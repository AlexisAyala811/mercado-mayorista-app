# Verificación del alcance del Encargado en la API

> **Spec:** [001](../../specs/001-authentication-and-authorisation/spec.md), sección del 1 de diciembre de 2026 · **Fecha:** 1 de diciembre de 2026 · **Hallazgo:** H01 del [informe](informe-hallazgos-analisis-2026-12-01.md)

La API dejó de responderle al Encargado en nueve rutas de historial y comprobantes, y una prueba fija la lista completa de rutas que sí le quedan abiertas. Las 374 pruebas unitarias del backend y las 88 e2e en PostgreSQL 17 pasan.

## Qué se cambió

Se declaró `@Roles(UserRole.Wholesaler)` en estas rutas, que antes admitían también al Encargado:

| Ruta | Archivo |
| --- | --- |
| `GET /purchases/history`, `/purchases/history/summary`, `/purchases/payment-status` | `modules/reception-and-purchases/purchase/purchase.controller.ts` |
| `GET /sales`, `/sales/summary` | `modules/sales/sales.controller.ts` |
| `GET /receptions` | `modules/reception-and-purchases/reception/reception.controller.ts` |
| `GET /receipts/purchases/{id}.pdf`, `/receipts/sales/{id}.pdf`, `/receipts/sale-returns/{id}.pdf` | `modules/documents/receipts.controller.ts` (la clase completa pasó a Mayorista) |

No se tocó ninguna ruta del flujo de registro del Encargado. Antes de cerrarlas se comprobó que la app no las llama con una sesión de Encargado: los historiales y comprobantes solo se abren desde pantallas que ya exigen ser Mayorista, y `listReceptions` no lo usa ninguna pantalla.

## Pruebas

| Prueba | Qué comprueba | Resultado |
| --- | --- | --- |
| `backend/src/modules/identity/http/assistant-route-access.spec.ts` | Recorre los 20 controladores de negocio y exige que las rutas abiertas al Encargado sean exactamente una lista de 20 | **Antes del cambio falló** con las nueve rutas sobrantes; **después pasa** |
| `backend/test/authorization-http-scenarios.ts`, «keeps history and documents out of the assistant role» | Contra PostgreSQL: el Encargado recibe `403` en las nueve rutas; el Mayorista recibe `200` en historial de compras y ventas; el Encargado sigue abriendo una recepción (`404` por no existir, no `403`) | Pasa. Repetida sola con su nombre: 1 prueba aprobada |

## Resultados de las suites completas

| Suite | Resultado |
| --- | --- |
| `npm test` en el backend | 78 suites y 374 pruebas en verde |
| `npm run test:e2e` en el backend, con PostgreSQL 17 portable | 11 suites y 88 pruebas en verde |
| `npx tsc --noEmit --incremental false` | Sin errores |
| `npm run lint` | Sin avisos en los archivos nuevos |

## Qué no demuestra

- **Tablet.** No se probó con un Encargado real en el dispositivo que no pierde ninguna pantalla de su flujo (queda abierta la última tarea de la spec).
- **Rutas que siguen abiertas.** `GET /receptions/{id}`, `/receptions/{id}/sacks`, `GET /sales/{id}` y la liquidación de una recepción siguen disponibles para el Encargado porque su flujo de registro las necesita (HU02 y HU03 le piden conocer el líquido y la venta que registra).
- **Postman.** No se amplió la colección de Postman; la comprobación HTTP la hace la prueba e2e.

## Pruebas de las reglas que no estaban protegidas (hallazgo H12)

Se añadieron junto con la corrección de seguridad, sin cambiar código de producción.

| Regla | Prueba | Qué comprueba |
| --- | --- | --- |
| RN18 | `src/modules/identity/application/delegation.service.spec.ts` (4 pruebas) | Un reemplazo que termina antes de empezar, que se superpone con otro (`409`) o de un Encargado ajeno (`404`) se rechaza sin guardar ni auditar; uno válido se guarda y se audita. **Se comprobó que falla** al quitar la regla de superposición y se restauró |
| RN15 | `test/commercial-database-scenarios.ts` (3 pruebas) | Solo el Mayorista confirma una devolución; el ajuste de flete no supera lo cobrado (3001 se rechaza y 3000 se acepta); el importe autorizado no supera el pendiente de la línea (187501 se rechaza y 187500 se acepta) |
| RN26 | `test/commercial-database-scenarios.ts` (2 pruebas) y `test/accounts-database-scenarios.ts` (1 prueba) | Con una auditoría que falla, una venta a crédito, una liquidación de compra y un abono no dejan venta, cuenta, caja, flete, liquidación ni cuotas cambiadas, y la recepción sigue en pesaje con su versión |

Las pruebas de `commercial-database-scenarios.ts` se registran en dos suites e2e, por eso las 6 pruebas nuevas suman 11 al conteo (77 a 88). Las de RN15 y RN26 no se sometieron a una prueba de mutación como la de RN18; sus aserciones incluyen un control positivo (por ejemplo, 3000 centavos se aceptan) para que no pasen por vacío.

## Otros cambios sin efecto de comportamiento

- **H09:** las cuatro operaciones de `/inventory/*` quedan marcadas como obsoletas (`@ApiOperation({ deprecated: true })`) en el código y en `docs/api/openapi.json`, con un resumen que dice que responden `410`. La prueba `operation-summaries.spec.ts` sigue en verde.
- **H11:** `GET /catalog/qualities`, `/catalog/origins`, `/logistics/carriers` y `/logistics/vehicles` declaran ahora `@Roles(Mayorista, Encargado)`. Antes quedaban abiertas por el comportamiento por omisión del guard.
- **H08:** el párrafo duplicado de `specs/` quedó en `user-stories.md` y las otras cuatro copias son un enlace.

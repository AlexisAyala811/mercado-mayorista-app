# Matriz de trazabilidad

> **Proyecto:** Gestión comercial mayorista de papa · **Entregable:** 1 · **Versión:** 1.1 · **Actualización:** 1 de diciembre de 2026

Une cada problema con su objetivo, historia, requisito, funcionalidad y prueba. Los problemas (P) y objetivos (OBJ) están en [problema, objetivos y alcance](00-problema-objetivos-alcance.md); las historias (HU) y los requisitos (RF), en [historias](02-historias-del-usuario.md) y [requisitos funcionales](03-requisitos-funcionales.md).

## Qué significa cada columna de estado

| Columna | Valores |
| --- | --- |
| Implementación | **Completa** si el requisito está cubierto por el código; **Parcial** si falta una parte, que se nombra |
| Verificación | **Automática**: hay pruebas unitarias o e2e. **HTTP**: además se comprobó con Postman contra la API. Ninguna fila tiene verificación **en tablet** ni **con usuarios**: esa evidencia no existe todavía |

La verificación automática se ejecutó el 1 de diciembre de 2026:

| Suite | Resultado |
| --- | --- |
| Backend, unitarias (`npm test`) | 77 suites y 369 pruebas, todas en verde |
| App, Jest (`npm test -- --runInBand`) | 113 suites y 763 pruebas: 762 en verde. `tests/sales/sale-sheet.test.tsx` superó el límite de 5 s mientras corrían otras dos suites a la vez, y repetida sola pasó (9 de 9) |

No se ejecutaron en esta revisión las pruebas e2e del backend (necesitan PostgreSQL) ni las de Playwright de la app; su último resultado está en los archivos de [`docs/sdd/`](../sdd/) y en la CI.

Rutas: las pruebas del backend están en [`backend/src`](../../backend/src) junto a su código, las e2e en [`backend/test`](../../backend/test) y las de la app en [`app/tests`](../../app/tests).

## Problema → objetivo → requisito → funcionalidad → prueba

| RF | Problema | Objetivo | Historia | Funcionalidad (API y pantalla) | Pruebas | Implementación |
| --- | --- | --- | --- | --- | --- | --- |
| RF01 | P07 | OBJ07 | HU07 | `/auth/session(s)`, `/auth/password`; inicio de sesión | `modules/identity/application/create-session.use-case.spec.ts`, `verify-credentials.use-case.spec.ts`, `http/session-auth.guard.spec.ts`; `app/tests/auth/`; Postman: cerrar sesión invalida el acceso y el sexto inicio en un minuto responde `429`; `test/identity-assistants.e2e-spec.ts`; `app/tests/auth/session-storage.test.ts` | Completa · HTTP |
| RF02 | P07 | OBJ07 | HU07, HU12 | `/identity/assistants`, `/identity/delegations`; `administration` | `modules/identity/application/delegation.service.spec.ts`, `http/roles.guard.spec.ts`; `app/tests/administration/replacement.test.tsx`; Postman: el Encargado no entra sin reemplazo y pierde la sesión al revocarlo; `test/identity-assistants.e2e-spec.ts` | Completa · HTTP |
| RF28 | P09 | OBJ09 | HU17 | `/admin/merchants/*`; `merchants` | `test/merchant-administration.e2e-spec.ts`; `app/tests/merchants/merchant-administration.test.tsx`; Postman `administrador` | Completa en API y app; faltan celular y despliegue · HTTP |
| RF03 | P01 | OBJ01 | HU01, HU02, HU03 | `/catalog/providers`, `/catalog/buyers`; `catalog` | `shared/catalog/catalog.service.spec.ts`; `app/tests/catalogs/catalog-api.test.ts`; `test/catalog-references.e2e-spec.ts` | Completa · Automática |
| RF04 | P01, P05 | OBJ01 | HU01, HU03 | `/catalog/varieties`, `/qualities`, `/origins`; `catalog` | `shared/catalog/characteristics.service.spec.ts`, `commercial-snapshot.spec.ts`; `app/tests/catalogs/characteristic-fields.test.tsx`; `test/catalog-references.e2e-spec.ts` (variedades) | Completa · Automática |
| RF05 | P01 | OBJ02 | HU01 | `POST /receptions`; `purchase-flow` | `modules/reception-and-purchases/reception/reception.service.spec.ts`; `app/tests/reception/reception-domain.test.ts` | Completa · Automática |
| RF06 | P01, P04 | OBJ02 | HU01 | `POST /receptions/{id}/sacks` | `reception-and-purchases/reception/application/weighing-use-cases.spec.ts`, `sack-weight.spec.ts`; `platform/common/domain/sack-weights.spec.ts` | Completa · Automática |
| RF06A | P04 | OBJ02, OBJ03 | HU01 | `GET /receptions/{id}`, `PATCH` y anulación de sacos | `reception-and-purchases/reception/reception.service.spec.ts`; `app/tests/reception/reception-recovery.test.ts` | Completa · Automática |
| RF06B | P02, P04 | OBJ02 | HU01 | `POST /receptions/{id}/close-weighing`, `correct-closed` | `reception-and-purchases/reception/reception.service.spec.ts`; `test/commerce-without-inventory.e2e-spec.ts` (cerrar el pesaje no crea existencias) | Completa · Automática |
| RF07 | P02, P04 | OBJ02, OBJ03 | HU02 | `/purchases/receptions/{id}/settlement`; `purchase-flow` | `reception-and-purchases/purchase/purchase.service.spec.ts`, `reception-and-purchases/purchase/domain/purchase-lots.spec.ts`; `platform/common/domain/commercial-calculation.spec.ts`; `test/purchase-lots.e2e-spec.ts` | Completa · Automática |
| RF10 | P01, P02 | OBJ02 | HU03 | `POST /sales`; `sale-flow` | `modules/sales/sales.service.spec.ts`, `http/sale.dto.spec.ts`; `test/commerce-without-inventory.e2e-spec.ts`; `app/tests/sales/` | Completa · Automática |
| RF11 | P04 | OBJ03 | HU03 | Validación de descuentos y límite de crédito por comprador en la venta, con autorización del Mayorista para excederlo (RN11) | `modules/sales/sales.service.spec.ts` | **Parcial:** no existe un límite de descuento configurable (CL-RQ03) |
| RF12 | P08 | OBJ10 | HU10 | `/receipts/{purchases,sales,sale-returns}/{id}.pdf`, `/receipts/history/{kind}`; `receipts` | `modules/documents/pdf-receipt.renderer.spec.ts`, `receipts-characteristics.spec.ts`, `receipt-history.spec.ts`; `modules/identity/http/assistant-route-access.spec.ts` (el Encargado no obtiene comprobantes); `app/tests/receipts/` | Completa · Automática |
| RF13 | P03 | OBJ04 | HU03, HU04, HU08 | `/accounts`, `/accounts/{id}`; `debts` | `modules/accounts/accounts.service.spec.ts`; `test/accounts-database-scenarios.ts`; `app/tests/accounts/` | Completa · Automática |
| RF14 | P03 | OBJ04 | HU02, HU04 | Cuotas de la liquidación y de `/accounts` | `reception-and-purchases/purchase/domain/payment-status.spec.ts`, `accounts.service.spec.ts`; `test/purchase-payment-status.e2e-spec.ts` | Completa · Automática |
| RF15 | P02, P03 | OBJ02, OBJ04 | HU08, HU09 | `/accounts/{id}/payments`, `/reversal`, `/freight/*`, `/stowage/*`; `collections`, `cost-settlements` | `modules/accounts/accounts.service.spec.ts`, `logistics-costs/freight/freight.service.spec.ts`, `logistics-costs/stowage/stowage.service.spec.ts`; `app/tests/logistics/`, `app/tests/history/account-payment.test.tsx` | Completa · Automática |
| RF16 | P03 | OBJ04 | HU14 | `/reports/alerts`, `/reports/overdue-accounts`, `/messaging/alerts`; banner de sincronización | `reports-and-analytics/reports/reports.service.spec.ts`, `messaging/messaging.spec.ts`; `app/tests/sync/sync-banner.test.tsx` | Completa · Automática |
| RF17 | P02, P05 | OBJ05 | — (sin historia propia; ver criterios) | `/reports/rows`, `/export`, `/operation-overview`, `/commercial-summary`; `reports` | `reports-and-analytics/reports/report-export.spec.ts`, `report-page.spec.ts`, `report-workbook.spec.ts`, `reports-scope.spec.ts`; `app/tests/reports/`; `reports-and-analytics/reports/report-export-render.spec.ts` | Completa · Automática |
| RF18 | P05 | OBJ05, OBJ06 | HU06 | `/reports/price-history`, `/analytics/series`; `analytics` | `reports-and-analytics/analytics/analytics-calculation.spec.ts`, `historical-price-snapshots.spec.ts`; `app/tests/analytics/weekly-comparisons.test.ts` | Completa · Automática |
| RF19 | P05 | OBJ06 | HU06 | `/analytics/readiness`, `/evaluations`, `/publications`; `analytics` | `reports-and-analytics/analytics/prediction-readiness.spec.ts`, `predictive-engine.spec.ts`, `analytics-evaluation.service.spec.ts`; `test/analytics.e2e-spec.ts` | **Parcial:** spec 007 con tareas T707–T710 abiertas · Automática |
| RF20 | P05 | OBJ06 | HU06 | `/analytics/publications/{id}/outcomes`; `analytics` | `reports-and-analytics/analytics/publication-outcome.spec.ts`, `publication-candidate.spec.ts`, `publication-availability.spec.ts`; `app/tests/analytics/publication-outcome.test.tsx` | **Parcial:** igual que RF19 · Automática |
| RF21 | P04, P06 | OBJ03 | HU05 | Cola cifrada de la tablet; `/operations/{clientOperationId}`; `sync-queue` | `platform/common/domain/operation-replay.spec.ts`, `shared/operations/operations.service.spec.ts`; `app/tests/sync/`; Postman: cinco envíos, un registro | Completa; falta la prueba instrumental en Android · HTTP |
| RF22 | P07 | OBJ07 | HU05, HU13 | `/audit/events`; `audit` | `shared/audit/audit-query.spec.ts`, `foreign-access.spec.ts`; `app/tests/administration/audit-screen.test.tsx`; Postman: intento entre negocios auditado | Completa · HTTP |
| RF23 | P03, P08 | OBJ04, OBJ10 | HU14 | `/messaging/share-attempts`, `/messaging/alerts`; `messaging` | `modules/messaging/messaging.spec.ts`; `app/tests/messaging/messaging-screen.test.tsx` | Completa (envío manual) · Automática |
| RF24 | P02 | OBJ05 | HU11 | `/purchases/history`, `/sales`, `/receptions`; `purchase-history`, `sales-history` | `sales/http/sales-history-query.dto.spec.ts`, `reception-and-purchases/reception/http/receptions-history-query.dto.spec.ts`, `platform/common/http/page-query.dto.spec.ts`; `modules/identity/http/assistant-route-access.spec.ts` (el Encargado no obtiene historial); `app/tests/history/`, `app/tests/sales/sales-history.test.tsx` | Completa · Automática |
| RF25 | P08 | OBJ10 | HU15 | `/messaging/recipients`, `/messaging/share-attempts`; `messaging` | `modules/messaging/messaging.spec.ts`; `app/tests/messaging/attachment.test.ts`, `native-sharing.test.ts`, `web-sharing.test.ts` | Completa · Automática |
| RF26 | P08 | OBJ10 | HU15 | Registro de intentos en `/messaging/share-attempts` | `modules/messaging/messaging.spec.ts` | Completa · Automática |
| RF27 | P03, P08 | OBJ04, OBJ10 | HU16 | `/receipts/buyer-statements/{buyerId}` (`.pdf`, `.png`); `buyer-statement` | `modules/documents/buyer-statement/buyer-statement.spec.ts`, `buyer-statement.api.spec.ts`, `buyer-statement.documents.spec.ts`; `test/buyer-statement.e2e-spec.ts`; `app/tests/accounts/buyer-statement.test.tsx`; `app/tests/receipts/statement-sharing.test.ts` | Completa en API y app; faltan T944 (dispositivo) y T950 (Figma) · Automática |

RF08 y RF09 (control de existencias) están retirados. Las rutas `/inventory/*` siguen en el contrato OpenAPI, pero responden `410 Gone` sin leer ni cambiar nada (`retired/inventory/inventory-scope.spec.ts`).

## Casos de uso → historia → requisito → regla → API

Los casos de uso están descritos en [procesos y casos de uso](10-procesos-y-casos-de-uso.md) y las reglas, en [reglas de negocio](11-reglas-de-negocio.md). Las pruebas de cada requisito están en la tabla de arriba.

| Caso de uso | Historia | Requisitos | Reglas | API principal |
| --- | --- | --- | --- | --- |
| CU01 | HU17 | RF28 | RN21 | `POST /admin/merchants` |
| CU02 | HU17 | RF28 | RN21 | `/admin/merchants/{id}/suspend`, `reactivate`, `password-reset`, `sessions/revoke` |
| CU03 | HU07 | RF01 | RN19, RN21, RN22 | `/auth/sessions`, `/auth/session` |
| CU04 | HU07 | RF01 | RN21 | `PATCH /auth/password` |
| CU05 | HU12 | RF02 | RN18 | `/identity/assistants` |
| CU06 | HU12 | RF02 | RN18, RN19 | `/identity/delegations` |
| CU07 | HU01, HU03 | RF03, RF04 | RN20 | `/catalog/*`, `/logistics/*` |
| CU08 | HU01 | RF05 | RN24 | `POST /receptions` |
| CU09 | HU01, HU05 | RF06, RF06A, RF06B | RN01, RN04, RN25 | `/receptions/{id}/sacks`, `close-weighing` |
| CU10 | HU01 | RF06A, RF06B | RN05 | `/receptions/{id}/sacks/{sackId}/correct-closed` |
| CU11 | HU02 | RF07, RF14 | RN02, RN06–RN09, RN24, RN26 | `/purchases/receptions/{id}/settlement` |
| CU12 | HU02 | RF07 | RN14 | `/receptions/{id}/void`, `/purchases/{id}/void` |
| CU13 | HU03 | RF10, RF11, RF13 | RN09–RN11, RN24 | `POST /sales` |
| CU14 | HU03 | RF10 | RN14 | `POST /sales/{id}/void` |
| CU15 | HU03 | RF10, RF12 | RN15 | `POST /sales/{id}/commercial-returns` |
| CU16 | HU08 | RF13, RF15 | RN12, RN24 | `POST /accounts/{id}/payments` |
| CU17 | HU08 | RF15 | RN13 | `/accounts/{id}/payments/{paymentId}/reversal` |
| CU18 | HU04, HU14 | RF13, RF14, RF16 | RN23 | `/accounts`, `/accounts/cash/movements`, `/reports/alerts` |
| CU19 | HU09 | RF15 | RN16 | `/freight/*` |
| CU20 | HU09 | RF15 | RN17 | `/stowage/*` |
| CU21 | HU10 | RF12 | RN20, RN23 | `/receipts/{purchases,sales,sale-returns}/{id}.pdf` |
| CU22 | HU16 | RF27 | RN30 | `/receipts/buyer-statements/{buyerId}` |
| CU23 | HU15 | RF23, RF25, RF26 | RN29 | `/messaging/*` |
| CU24 | HU11 | RF17, RF24 | RN20 | `/reports/*`, `/purchases/history`, `/sales`, `/receptions` |
| CU25 | HU06 | RF18, RF19, RF20 | RN31 | `/analytics/*` |
| CU26 | HU13 | RF22 | RN27 | `GET /audit/events` |
| CU27 | HU05 | RF21 | RN24, RN28 | `/operations/{clientOperationId}` y la cola local de la app |

## Cobertura de problemas y objetivos

| Problema | Objetivos | Requisitos que lo resuelven | ¿Quedó cubierto? |
| --- | --- | --- | --- |
| P01 Información dispersa | OBJ01, OBJ02 | RF03–RF06B, RF10 | Sí, en funcionalidad. No se midió con comerciantes |
| P02 Reconstruir y comprobar operaciones | OBJ02, OBJ05 | RF06B, RF07, RF10, RF15, RF17, RF24 | Sí, en funcionalidad |
| P03 Conciliar deudas y cobros | OBJ04 | RF13–RF16, RF23, RF27 | Sí, en funcionalidad |
| P04 Errores y duplicidades | OBJ03 | RF06, RF06A, RF07, RF11, RF21 | Parcial: RF11 incompleto y el tiempo ahorrado no está medido |
| P05 Análisis de precios | OBJ05, OBJ06 | RF17–RF20 | Parcial: la estimación depende del historial (CL-08) |
| P06 Conectividad irregular | OBJ03 | RF21 | Sí, en funcionalidad; falta la prueba de 2 horas sin red en tablet (AC02) |
| P07 Delegación y responsabilidad | OBJ07 | RF01, RF02, RF22 | Sí |
| P08 Constancias y saldos hacia terceros | OBJ10 | RF12, RF23, RF25–RF27 | Sí, falta la prueba en dispositivo (T944) |
| P09 Varios comerciantes | OBJ08, OBJ09 | RF28 | Sí en API y app; faltan celular y despliegue |

## Atributos de calidad (requisitos no funcionales)

| AC | Requisito | Problema | Evidencia | Estado |
| --- | --- | --- | --- | --- |
| AC01 | Peso guardado en menos de 1 s; p95 central menor a 3 s con 20 usuarios | P01, P06 | [k6 del Sprint 2](../sdd/verificacion-sprint2-2026-11-18.md) | Central cumple; **peso en tablet sin medir** |
| AC02 | Dos horas sin Internet; servicio de 99,5 % mensual | P06 | Cola cifrada implementada | **Sin validación prolongada ni monitoreo** |
| AC03 | Cinco reintentos, un único efecto | P04 | 35 pruebas e2e y [Postman](../sdd/verificacion-postman-escenarios-2026-11-21.md) | Cumple |
| AC04 | Datos de otro negocio no se exponen | P07, P09 | Pruebas de aislamiento y Postman | Cumple |
| AC05 | 90 % de usuarios piloto registra un cargamento sin ayuda | P01 | — | **Pendiente: no hay evaluación con usuarios** |
| AC06 | De 20 a 40 usuarios, una instancia más | P09 | [Segunda instancia](../sdd/verificacion-segunda-instancia-2026-11-17.md) | Cumple en el equipo de desarrollo; producción corre una instancia |
| AC07 | Cambio de estiba localizado | P09 | Revisión de dependencias y pruebas del módulo | Verificable; sin medición formal |
| AC08 | RPO de 24 h y RTO de 4 h | P04 | Respaldo y restauración sobre base de prueba | **Falta el simulacro con tiempos medidos** |

## Hallazgos que dejó esta matriz

| Hallazgo | Tratamiento |
| --- | --- |
| RF03, RF17 y RF28 no tenían historia en la tabla de trazabilidad | RF03 se asocia a HU01–HU03; RF28 a la nueva HU17; RF17 no tiene historia propia y gana criterios de aceptación propios en [requisitos funcionales](03-requisitos-funcionales.md) |
| HU10, HU15 y HU16 no tenían objetivo | Se añade OBJ10, pendiente de confirmación |
| El texto de brechas decía que RF27 estaba pendiente de implementar | Corregido: está implementado |
| RF11 promete límites configurables que no existen | Se mantiene como brecha abierta (CL-RQ03) |
| Ningún problema, necesidad ni objetivo se validó con comerciantes | Se declara en cada tabla y se propone cerrarlo en CL-RQ01 |
| La API respondía al Encargado en nueve rutas de historial y comprobantes que la matriz de autorización le niega | Corregido el 1 de diciembre de 2026 y fijado por prueba ([informe de hallazgos](../sdd/informe-hallazgos-analisis-2026-12-01.md), H01) |
| El límite de crédito con autorización del Mayorista no estaba documentado | Documentado como RN11 |

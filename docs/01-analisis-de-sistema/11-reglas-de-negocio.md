# Reglas de negocio

> **Proyecto:** Gestión comercial mayorista de papa · **Entregable:** 1 · **Versión:** 1.1 · **Actualización:** 1 de diciembre de 2026

Catálogo de las reglas que el sistema aplica, contrastado el 1 de diciembre de 2026 con el código del backend. Cada regla indica dónde está implementada y qué prueba la ejercita. Los procesos que las usan están en [procesos y casos de uso](10-procesos-y-casos-de-uso.md); los requisitos, en [requisitos funcionales](03-requisitos-funcionales.md).

Rutas: el código está en [`backend/src`](../../backend/src) y las pruebas e2e en [`backend/test`](../../backend/test).

## Cómo leer el estado

| Estado | Significa |
| --- | --- |
| **Documentada** | La regla ya estaba escrita en la documentación y coincide con el código |
| **Documentada ahora** | El código la aplicaba y la documentación no la mencionaba |
| **Corregida** | La documentación y el código se contradecían; se ajustó el código al requisito aprobado |

Cada regla indica la prueba que la protege. Una regla sin prueba propia se marcaría como **«sin prueba dedicada identificada»**; al 1 de diciembre de 2026 no queda ninguna.

## Cálculo y datos

| ID | Regla | Código | Pruebas | Estado |
| --- | --- | --- | --- | --- |
| RN01 | El peso se expresa en kilogramos, es positivo y admite hasta tres decimales | `platform/common/domain/fixed-decimal.ts`, `sack-weights.ts`; `sales/sales.service.ts` | `platform/common/domain/fixed-decimal.spec.ts`, `sack-weights.spec.ts`; `reception-and-purchases/reception/application/weighing-use-cases.spec.ts` | Documentada (CL-07) |
| RN02 | El dinero se guarda en céntimos y se opera con `BigInt`, con redondeo mitad hacia arriba | `platform/common/domain/commercial-calculation.ts` | `platform/common/domain/commercial-calculation.spec.ts`, `proportional-allocation.spec.ts` | Documentada (CL-07) |
| RN03 | Compras y ventas son registros independientes: no hay stock, lotes de existencias ni bloqueo por disponibilidad. Las rutas `/inventory/*` responden `410` | `retired/inventory/inventory.controller.ts` | `retired/inventory/inventory-scope.spec.ts`; `reception-and-purchases/purchase/purchase-without-inventory.spec.ts`; `test/commerce-without-inventory.e2e-spec.ts` | Documentada (ADR-01) |

## Recepción y compra

| ID | Regla | Código | Pruebas | Estado |
| --- | --- | --- | --- | --- |
| RN04 | Cerrar el pesaje exige al menos un saco vigente; sin sacos responde `422` | `reception-and-purchases/reception/application/close-weighing.ts` | `reception-and-purchases/reception/application/weighing-use-cases.spec.ts` (rechaza cerrar sin sacos activos) | Documentada (HU01) |
| RN05 | Tras el cierre solo el Mayorista corrige un saco, con motivo, y solo antes de liquidar la compra | `reception-and-purchases/reception/application/correct-closed-sack-weight.ts`; rol en `reception.controller.ts` | `test/weighing.e2e-spec.ts` (corrige, retira y cierra por HTTP) | Documentada |
| RN06 | Solo se liquida una recepción con pesaje cerrado, aún sin liquidar y con la versión esperada; si cambió, `409 reception-version-conflict` | `reception-and-purchases/purchase/purchase.service.ts` | `reception-and-purchases/purchase/purchase.service.spec.ts`; `test/weighing.e2e-spec.ts` | Documentada (CL-04) |
| RN07 | Líquido = bruto − flete (solo si lo asume el proveedor) − adelantos − descuentos. Si es negativo, `422` | `reception-and-purchases/purchase/domain/purchase-lots.ts` (`purchaseLiquidCents`) | `reception-and-purchases/purchase/domain/purchase-lots.spec.ts`; `test/purchase-lots.e2e-spec.ts` | Documentada |
| RN08 | La compra lleva un precio único o lotes con precio propio, nunca ambos. La base y la tarifa del flete se indican juntas, y quién asume el flete solo se indica si hay flete | `reception-and-purchases/purchase/purchase.service.ts` | `reception-and-purchases/purchase/domain/purchase-lots.spec.ts`; `test/purchase-lots.e2e-spec.ts` | Documentada (spec 010) |
| RN09 | El pago al contado no admite vencimientos; a crédito exige al menos uno y deben sumar el total (compra y venta) | `purchase.service.ts`; `sales/sales.service.ts` | `sales/sales.service.spec.ts`; `accounts/accounts.service.spec.ts` | Documentada (HU02, HU03) |

## Venta y cuentas

| ID | Regla | Código | Pruebas | Estado |
| --- | --- | --- | --- | --- |
| RN10 | En una venta no se repite la combinación de variedad, calidad y procedencia; sacos y peso son positivos; los descuentos no superan el importe | `sales/sales.service.ts` | `sales/sales.service.spec.ts` | Documentada (RF11, CL-13) |
| RN11 | **Límite de crédito.** En una venta a crédito, el saldo abierto del comprador más el total no puede superar su límite. Si lo supera, la venta se rechaza (`422`), salvo que se pida autorización expresa; solo el Mayorista puede darla (`403` si la pide el Encargado) y queda anotada en la auditoría con el saldo previo y el resultante | `sales/sales.service.ts` (`validateCredit`) | `sales/sales.service.spec.ts`; `test/commercial-database-scenarios.ts` | **Documentada ahora** |
| RN12 | Un abono solo se admite en una cuenta abierta y no puede superar el saldo; se reparte entre las cuotas y es idempotente | `accounts/accounts.service.ts` (`registerPayment`) | `accounts/accounts.service.spec.ts`; `test/accounts-database-scenarios.ts` | Documentada (HU08) |
| RN13 | Un abono se revierte una sola vez y el reverso no puede exceder la cuota original | `accounts/accounts.service.ts` (`reversePayment`) | `accounts/accounts.service.spec.ts`; `test/accounts-database-scenarios.ts` | Documentada |
| RN14 | Anular una compra o venta exige motivo, y antes hay que revertir los abonos vigentes y no haber liquidado su flete; una venta con devoluciones no se anula. Se compensa sin borrar y sus cuotas pasan a `voided` | `purchase.service.ts`, `sales.service.ts` (`void`) | `test/commercial-database-scenarios.ts`; `test/voided-credit-and-isolation.e2e-spec.ts` | Documentada |
| RN15 | Una devolución comercial la confirma solo el Mayorista, sobre una venta confirmada, y no supera lo vendido ni el importe pendiente; el ajuste de flete no supera lo cobrado | `sales/sale-returns.service.ts` | `test/commercial-database-scenarios.ts`: solo el Mayorista; cantidad devuelta acumulada; importe autorizado contra el pendiente de la línea; ajuste de flete contra lo cobrado | Documentada (CL-12) |

## Logística

| ID | Regla | Código | Pruebas | Estado |
| --- | --- | --- | --- | --- |
| RN16 | El flete nace pendiente con la compra o la venta que lo origina y se liquida con una salida de caja; un registro ya liquidado no se liquida de nuevo | `logistics-costs/freight/freight.service.ts` | `logistics-costs/freight/freight.service.spec.ts` | Documentada (HU09) |
| RN17 | Los grupos de estiba tienen nombre único entre los activos; un registro de estiba liquidado no se vuelve a liquidar | `logistics-costs/stowage/stowage.service.ts` | `logistics-costs/stowage/stowage.service.spec.ts` | Documentada |

## Acceso y seguridad

| ID | Regla | Código | Pruebas | Estado |
| --- | --- | --- | --- | --- |
| RN18 | Un reemplazo dura como máximo 24 horas, termina después de empezar, no se superpone con otro y se puede revocar; al revocarlo se cierran las sesiones del Encargado | `identity/application/delegation.service.ts` | `identity/application/delegation.service.spec.ts`: más de 24 horas, fin anterior al inicio, superposición (`409`), Encargado ajeno (`404`) y alta correcta | Documentada (CL-05) |
| RN19 | El Encargado solo inicia sesión con un reemplazo vigente y su sesión dura hasta el menor entre el tiempo de sesión y el fin del reemplazo. La API revalida en cada petición | `identity/application/create-session.use-case.ts`; `identity/infrastructure/typeorm-session-identity.reader.ts` | `identity/application/create-session.use-case.spec.ts`; `test/authorization-http-scenarios.ts` | Documentada |
| RN20 | **Alcance del Encargado.** Solo registra pesajes, compras y ventas y selecciona referencias existentes; no accede a historiales, comprobantes, cuentas, reportes, mensajería, auditoría ni administración. Las rutas que le quedan abiertas son una lista cerrada | Roles de cada controlador | `identity/http/assistant-route-access.spec.ts`; `test/authorization-http-scenarios.ts` | **Corregida** el 1 de diciembre de 2026 |
| RN21 | Una contraseña temporal solo permite crear la contraseña propia (`403 password-change-required`) | `identity/http/session-auth.guard.ts` | `identity/http/session-auth.guard.spec.ts`; `test/merchant-administration.e2e-spec.ts` | Documentada (CL-23-03) |
| RN22 | El inicio de sesión admite 5 intentos por minuto y por origen; el sexto responde `429` | `identity/http/identity.controller.ts` | `test/authorization-http-scenarios.ts` | Documentada |
| RN23 | `businessId` sale siempre de la sesión. Consultar un recurso de otro negocio responde `404` sin revelar que existe y queda auditado como `authorization.cross-business-denied` | `shared/audit/foreign-access.ts` y cada servicio | `shared/audit/foreign-access.spec.ts`; `test/voided-credit-and-isolation.e2e-spec.ts` | Documentada (AC04) |

## Integridad, auditoría y sincronización

| ID | Regla | Código | Pruebas | Estado |
| --- | --- | --- | --- | --- |
| RN24 | Toda escritura lleva `clientOperationId`: repetirla da el mismo resultado y reutilizarlo con otros datos da `409 operation-id-conflict` | `platform/common/domain/operation-replay.ts`; cada servicio | `platform/common/domain/operation-replay.spec.ts`; `test/weighing.e2e-spec.ts` | Documentada (CL-04) |
| RN25 | Un cambio con una versión desactualizada responde `409` y no sobrescribe | Cada servicio | `platform/common/http/api-exception.filter.spec.ts`; `test/weighing.e2e-spec.ts` | Documentada (CL-04) |
| RN26 | Las operaciones con dinero se guardan en una sola transacción con sus efectos y su auditoría | Servicios de compras, ventas, cuentas y logística | `test/weighing.e2e-spec.ts` (pesaje); `test/commercial-database-scenarios.ts` (venta a crédito y liquidación de compra); `test/accounts-database-scenarios.ts` (abono): si falla la auditoría no queda nada guardado | Documentada |
| RN27 | La auditoría no se puede modificar: PostgreSQL rechaza `UPDATE` y `DELETE` de los eventos | Migraciones de auditoría | `test/authorization-http-scenarios.ts` | Documentada (CL-10) |
| RN28 | En la app, una operación en cola se envía como máximo cinco veces; `401`, `403` o `409` pasan a revisión y otros rechazos a «rechazada» | `app/src/domain/sync/sync-operation.ts` | `app/tests/sync/sync-operation.test.ts` | Documentada ahora en [estados](../03-diseño-de-software/diagramas-de-estados.md) |

## Documentos, mensajería y analítica

| ID | Regla | Código | Pruebas | Estado |
| --- | --- | --- | --- | --- |
| RN29 | Un envío admite PDF, DOC, DOCX o imagen de hasta 20 MiB; el intento pasa de preparado a compartición solicitada o fallido, y nunca se afirma entrega | `messaging/share-rules.ts` | `messaging/messaging.spec.ts` | Documentada (HU15) |
| RN30 | El estado de cuenta incluye solo compradores, solo cuentas con saldo pendiente y siempre al momento actual | `documents/buyer-statement/` | `documents/buyer-statement/buyer-statement.spec.ts`; `test/buyer-statement.e2e-spec.ts` | Documentada (CL-EC01–03) |
| RN31 | La estimación de precios solo se habilita cuando el historial cumple CL-08 | `reports-and-analytics/analytics/prediction-readiness.ts` | `reports-and-analytics/analytics/prediction-readiness.spec.ts` | Documentada (CL-08) |

## Excepciones comunes a todas las reglas

| Código | Cuándo | Ejemplo |
| --- | --- | --- |
| `400` / `422` | El dato incumple una regla de entrada o de negocio | Descuentos mayores al importe |
| `401` | Sin sesión, sesión vencida o Encargado sin reemplazo | Reemplazo revocado |
| `403` | El rol no puede hacer la acción | Encargado pide un comprobante |
| `404` | El recurso no existe o es de otro negocio | Venta de otro comerciante |
| `409` | Estado, versión o UUID en conflicto | Anular una venta con cobros vigentes |
| `410` | Función retirada | `/inventory/*` |
| `429` | Demasiados intentos | Sexto inicio de sesión en un minuto |

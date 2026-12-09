# Plan 037: Concurrencia e idempotencia

[Especificación](spec.md) · 3 de diciembre de 2026

## Controles por hallazgo

| Hallazgo | Control | Dónde |
| --- | --- | --- |
| H-37-01 a 03 | Comparar en el reintento todos los datos del comando | `sales.service.ts`, `purchase.service.ts`, `sale-returns.service.ts`, `accounts.service.ts`, `reception.service.ts` |
| H-37-04 | Con el bloqueo asesor ya tomado, comprobar si el identificador pertenece a otro registro del negocio antes de escribir. La restricción única queda como última barrera | anulaciones de venta, compra, recepción y saco; cierre de pesaje |
| H-37-05 | `dataSource.transaction('REPEATABLE READ', …)` y todas las consultas con su `manager` ([documentación de TypeORM](https://typeorm.io/docs/advanced-topics/transactions/)) | `accounts.service.ts` |
| H-37-06 | Leer con `pessimistic_write` antes de modificar | `catalog.service.ts`, `logistics.service.ts` |
| H-37-07 | Bloquear el reemplazo antes de comprobar su estado | `delegation.service.ts` |
| RQ-37-06 | Índice único `(business_id, category, source_id)` en `cash_movements` | migración nueva |
| CL-CO02 | Columna `sales.void_reason`, nula, rellenada desde la auditoría | la misma migración |
| H-37-08 | Evento `hold` en la cola: vuelve a pendiente sin contar el envío | `sync-operation.ts`, `sync-queue-provider.tsx` |

## Compatibilidad de la migración

Solo añade una columna nula y un índice; la versión anterior de la API sigue funcionando. El índice falla si ya hubiera movimientos repetidos: no se borra nada automáticamente. La consulta de comprobación previa queda en la auditoría.

## Orden de bloqueos

Identificador de operación (bloqueo asesor) → registro de origen → cuenta → flete. Los controles nuevos no invierten este orden.

## Verificación

1. `concurrency.e2e-spec.ts`: las 17 pruebas, más las que cubran compra, recepción, cierre y caja.
2. Reglas de consistencia sobre todos los negocios al terminar.
3. Backend: tipos, lint, unitarias, e2e completa, build.
4. App: tipos, lint, Jest y recorridos de Playwright.

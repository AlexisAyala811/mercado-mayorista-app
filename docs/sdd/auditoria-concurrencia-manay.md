# Auditoría de concurrencia e idempotencia de MAÑAY

**Fecha:** 3 de diciembre de 2026 · **Spec:** [037](../../specs/037-concurrencia/spec.md) · **Entorno:** PostgreSQL 17 portable y API local en Windows 11. No se probó contra Render, Supabase ni una tablet física.

## Resumen

Los controles sobre el dinero ya resistían las carreras principales: no se reprodujo ningún doble pago, doble reverso, doble liquidación ni saldo descuadrado. Sí se reprodujeron **siete defectos** en reintentos, consultas y ediciones, y se encontró uno más en la cola sin conexión. Los ocho quedan corregidos y cubiertos por pruebas.

## Aislamiento y bloqueos

| Control | Uso |
| --- | --- |
| `READ COMMITTED` (valor de PostgreSQL) | Escrituras |
| `REPEATABLE READ` | Lecturas que deben salir de un solo instante: reportes, analítica, estado de cuenta, historial de comprobantes y, desde esta spec, cuentas |
| `SERIALIZABLE` | No se usa; no se encontró un caso que lo necesite |
| `pg_advisory_xact_lock(negocio, identificador)` | Serializa los reintentos de una misma operación |
| `FOR UPDATE` (`pessimistic_write`) | Cuenta, venta, compra, recepción, comprador al vender, registros de flete y estiba al liquidar; desde esta spec, edición de catálogo y logística y revocación de reemplazos |
| Versión esperada (`expected…Version`) | Rechaza con `409` una acción preparada sobre datos antiguos |

## Restricciones únicas

| Restricción | Impide |
| --- | --- |
| `(business_id, client_operation_id)` en ventas, compras, abonos, devoluciones, sacos, recepciones y liquidaciones | Registrar dos veces una operación |
| `uq_accounts_source` | Dos cuentas para un mismo origen |
| `uq_account_payments_single_reversal` | Revertir dos veces un pago |
| `uq_purchase_settlements_reception` | Liquidar dos veces una recepción |
| Identificadores de anulación y cierre | Reutilizarlos; ahora responden `409` antes de llegar a la restricción |
| `uq_cash_movements_business_category_source` (**nueva**) | Dos movimientos de caja del mismo tipo para un origen |

## Límites transaccionales

Cada operación con dinero confirma en **una sola transacción** el hecho, sus líneas, la cuenta o el movimiento de caja, el flete derivado y la auditoría. Una prueba existente fuerza el fallo de la auditoría y comprueba que no queda nada a medias. El comprobante de una devolución se genera después de confirmar: si fallara, la devolución queda registrada y el reintento lo genera.

## Hallazgos

| ID | Defecto | Antes | Después |
| --- | --- | --- | --- |
| H-37-01 | Venta o compra: el identificador reutilizado con otros vencimientos o conductor se daba por bueno | `201` | `409` |
| H-37-02 | Devolución: igual con otros importes o motivo | `201` | `409` |
| H-37-03 | Reverso y anulaciones: igual con otro motivo | `201` | `409` |
| H-37-04 | Mismo identificador de anulación en dos registros a la vez | `500` | `201` y `409` |
| H-37-05 | Consultar cuentas durante cobros | 19 y 47 errores | Sin errores y con saldos coherentes |
| H-37-06 | Dos ediciones simultáneas de un comprador | Se perdió un campo en 3 de 60 rondas | 60 de 60 conservan ambos |
| H-37-07 | Revocar un reemplazo seis veces a la vez | Seis éxitos | Un éxito, cinco `404`, una auditoría |
| H-37-08 | `429` rechazaba la operación pendiente y gastaba un envío | Detectado en el código | Sigue pendiente y no gasta envíos |

La edición de proveedores, transportistas y vehículos tenía el mismo patrón que H-37-06. Se corrigió y se probó en 30 rondas, pero no se midió antes.

## Qué ya resistía

Doce pagos sobre la misma versión (se registra uno), ocho reversos (uno), ventas simultáneas contra el límite de crédito (se respeta), seis liquidaciones de un pesaje (una), cobro contra anulación, liquidación de flete contra anulación, liquidaciones de estiba solapadas y reintentos simultáneos de una misma operación.

## Pruebas

[`concurrency.e2e-spec.ts`](../../backend/test/concurrency.e2e-spec.ts), 20 pruebas con tres negocios y dos sesiones por negocio:

- carreras sobre un mismo registro;
- reintentos idénticos y alterados;
- consultas y ediciones durante escrituras;
- un «día de trabajo»: 450 acciones (25 tandas de 6 por negocio) con ventas, cobros, reversos, devoluciones, anulaciones, flete, pesajes, correcciones, compras y reintentos, todo mezclado;
- la base como última barrera: movimiento de caja repetido y migración sobre ventas ya anuladas.

Al terminar se comprueban [13 reglas de consistencia](../../backend/test/support/ledger-invariants.ts): saldos iguales a sus cuotas y a abonos menos reversos y devoluciones, un movimiento de caja por cada hecho y en su sentido, liquidaciones que suman sus registros, y lotes iguales a los sacos vigentes.

La semilla fija qué acción toca cada vez (`CONCURRENCY_SEED`); el orden real en que llegan a la base varía entre ejecuciones, que es lo que se quiere probar. Se ejecutó con cuatro semillas.

```powershell
npm run test:e2e -- concurrency
```

Resultados: [antes](evidencia-concurrencia-2026-12-03/antes-sin-corregir.txt) (7 fallan, 10 pasan) y [después](evidencia-concurrencia-2026-12-03/despues-corregido.txt) (20 pasan).

## Verificación sin regresiones

| Comprobación | Resultado |
| --- | --- |
| Backend: tipos y build | Correctos |
| Backend: unitarias | 408 de 408 |
| Backend: e2e completa en PostgreSQL | 141 pasan, 1 omitida |
| App: tipos, lint y Jest | Correctos; 799 de 799 |
| Playwright (navegador) | 73 pasan, 13 omitidas |

La e2e completa del backend se ejecutó antes de dar formato a los archivos nuevos; después se repitieron las pruebas de concurrencia y migraciones (51 de 51).

## Antes de desplegar

La migración `202612080033` añade `sales.void_reason` y el índice único de caja. Si la base ya tuviera un movimiento repetido, la migración falla entera y no cambia nada. Conviene comprobarlo antes en Supabase; **no se ha comprobado en producción**:

```sql
SELECT business_id, category, source_id, COUNT(*)
FROM cash_movements GROUP BY 1, 2, 3 HAVING COUNT(*) > 1;
```

Debe devolver cero filas.

## Pendiente y limitaciones

- Anular una venta o compra no anula su estiba, y se puede registrar estiba sobre una operación anulada: decisión de negocio ([CL-CO07](../../specs/037-concurrencia/spec.md)).
- Dos personas que cambian el mismo campo de un catálogo: gana la última, sin aviso.
- `authorizeCreditLimitOverride` no se compara en el reintento: es un permiso, no un dato registrado.
- No se probaron el cambio de contraseña contra su reinicio por el Administrador, ni un corte de la base a mitad de una transacción.
- Falta integrar `main`, pasar la CI y repetir en un entorno de ensayo desplegado.

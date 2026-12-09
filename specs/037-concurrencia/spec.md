# Especificación 037: Concurrencia e idempotencia

**Estado:** implementada y probada en local el 3 de diciembre de 2026; quedan abiertas las [tareas](tasks.md) T3711 y T3712. Pedida por el usuario («criterio 9»: auditar las operaciones concurrentes y PostgreSQL 17) · **Fecha:** 3 de diciembre de 2026
**Origen:** rúbrica del curso, criterio 9

## Objetivo

Que ninguna combinación de usuarios, reintentos o sincronizaciones simultáneas registre dos veces un hecho, pierda un cambio, deje una operación a medias o descuadre saldos y caja. Un conflicto se informa; no se oculta ni se resuelve duplicando.

**Trazabilidad:** AC01, AC02 y AC03 de los [atributos de calidad](../../docs/01-analisis-de-sistema/04-atributos-de-calidad.md); specs [005](../005-offline-synchronisation-and-audit/spec.md) y [036](../036-escalabilidad/spec.md).

## Línea base medida antes de cambiar

[`concurrency.e2e-spec.ts`](../../backend/test/concurrency.e2e-spec.ts) contra PostgreSQL 17 con tres negocios y dos sesiones cada uno: **10 pruebas pasan y 7 fallan** en el código sin cambios (3 de diciembre de 2026, [extracto](../../docs/sdd/evidencia-concurrencia-2026-12-03/antes-sin-corregir.txt)).

| ID | Hallazgo reproducido | Medida |
| --- | --- | --- |
| H-37-01 | El identificador de una venta, reutilizado con otros vencimientos o conductor, responde `201` como si fuera el mismo | `201` en lugar de `409` |
| H-37-02 | El identificador de una devolución comercial, reutilizado con otros importes, cantidades o motivo, responde `201` | `201` en lugar de `409` |
| H-37-03 | Reversos y anulaciones aceptan el mismo identificador con otro motivo | `201` en lugar de `409` |
| H-37-04 | El mismo identificador de anulación sobre dos registros a la vez termina en error interno | `500` en lugar de `409` |
| H-37-05 | Consultar cuentas mientras se registran pagos falla | 19 errores en el listado y 47 en el detalle durante 120 pagos |
| H-37-06 | Dos ediciones simultáneas de un comprador pierden una | El teléfono se perdió en 3 de 60 rondas |
| H-37-07 | Revocar un reemplazo seis veces a la vez tiene éxito seis veces | Seis `204` |

Revisado en el código, no medido antes de corregir: la liquidación de compra no compara vencimientos en el reintento (igual que H-37-01); las anulaciones de recepción y compra no comparan el motivo; el cierre de pesaje con un identificador usado en otra recepción llega a la restricción única como `500`; la edición de proveedores, variedades, vehículos y transportistas repite el patrón de H-37-06.

| ID | Hallazgo en la cola sin conexión (código de la app) |
| --- | --- |
| H-37-08 | Una respuesta `429` (límite de solicitudes) deja la operación como **rechazada** y gasta uno de sus cinco envíos, aunque el servidor no la procesó |

Lo que ya resistió: doce pagos sobre la misma versión, ocho reversos, el límite de crédito, la doble liquidación de un pesaje, cobro contra anulación, liquidación de flete contra anulación, liquidaciones de estiba solapadas, reintentos simultáneos de una misma operación y 450 acciones mezcladas de tres negocios sin errores `5xx` ni duplicados.

## Requisitos

| ID | Requisito |
| --- | --- |
| RQ-37-01 | Un reintento idéntico devuelve el mismo resultado; el mismo identificador con cualquier dato del comando distinto responde `409 operation-id-conflict` |
| RQ-37-02 | Un identificador de anulación o cierre ya usado en otro registro del negocio responde `409 operation-id-conflict`, también si llegan a la vez |
| RQ-37-03 | Consultar cuentas durante escrituras responde `200` con saldo, cuotas, abonos y versión de un mismo instante |
| RQ-37-04 | Las ediciones simultáneas de un mismo registro de catálogo o logística no pierden campos |
| RQ-37-05 | Un reemplazo se revoca una sola vez y deja una sola auditoría |
| RQ-37-06 | La base impide dos movimientos de caja del mismo tipo para el mismo origen |
| RQ-37-07 | La cola sin conexión no gasta envíos ni marca como rechazada una operación que el servidor no llegó a procesar por límite de solicitudes |
| RQ-37-08 | Con varios negocios y usuarios a la vez, los saldos, las cuentas, la caja y las liquidaciones cumplen las [reglas de consistencia](../../backend/test/support/ledger-invariants.ts) |

## Aclaraciones y decisiones (3 de diciembre de 2026)

Decisiones técnicas tomadas al implementar; no cambian reglas de negocio.

| ID | Decisión |
| --- | --- |
| CL-CO01 | Datos que definen cada comando y se comparan en el reintento: venta, además de lo ya comparado, vencimientos y conductor; compra, vencimientos; devolución, motivo, ajuste de flete y líneas; reverso y anulaciones, motivo. No se comparan las versiones esperadas ni `authorizeCreditLimitOverride`, que es un permiso y no un dato registrado |
| CL-CO02 | El motivo de anulación de una venta solo estaba en la auditoría: se guarda en `sales.void_reason`, rellenado desde la auditoría para las ventas ya anuladas. Si una fila antigua no lo tiene, el motivo no se compara |
| CL-CO03 | Las lecturas de cuentas se hacen en una transacción `REPEATABLE READ`: ven un solo instante. Sustituye al error «Las cuentas cambiaron durante la consulta» |
| CL-CO04 | Se mantiene `READ COMMITTED` para las escrituras, con bloqueo de fila, bloqueo asesor por identificador de operación y restricciones únicas. No se adopta `SERIALIZABLE`: no se encontró un caso que lo necesite |
| CL-CO05 | La edición de catálogo y logística bloquea la fila antes de leerla. Dos personas que cambian el **mismo** campo siguen aplicando «gana la última», sin versión visible; añadirla cambiaría la interfaz y no se pidió |
| CL-CO06 | `429`: la operación sigue pendiente, no cuenta como envío y la cola se detiene hasta el siguiente ciclo. `408`: resultado desconocido, sigue pendiente y cuenta como envío. Los errores `5xx` no cambian: pueden haber llegado a procesarse y siguen contando para el límite de cinco de la [spec 005](../005-offline-synchronisation-and-audit/spec.md) |

## Preguntas abiertas para el negocio

| ID | Pregunta |
| --- | --- |
| CL-CO07 | Anular una venta o compra no anula sus registros de estiba, y se puede registrar estiba sobre una operación anulada. ¿Es correcto porque el trabajo se hizo, o debe impedirse? No se cambia sin respuesta |

## Criterios de aceptación

**Escenario: doble pago**
- **Dados** varios pagos simultáneos sobre la misma versión de una cuenta
- **Cuando** llegan al servidor
- **Entonces** solo uno se registra y los demás reciben `409`.

**Escenario: reintento alterado**
- **Dada** una operación registrada
- **Cuando** llega el mismo identificador con otro dato
- **Entonces** responde `409 operation-id-conflict` y no cambia nada.

**Escenario: consulta durante cobros**
- **Mientras** se registran pagos
- **Cuando** se consultan la lista y el detalle
- **Entonces** responden `200` y el saldo coincide con las cuotas.

**Escenario: red saturada**
- **Dada** una operación pendiente
- **Cuando** el servidor responde `429`
- **Entonces** sigue pendiente con los mismos envíos gastados.

**Escenario: tres negocios a la vez**
- **Cuando** venden, cobran, devuelven, anulan, pesan, compran y liquidan a la vez
- **Entonces** no hay errores `5xx` ni duplicados y se cumplen todas las reglas de consistencia.

## Fuera de alcance

- Cambiar reglas de negocio (CL-CO07 queda abierta).
- Control de versión visible en la edición de catálogos.
- Pruebas contra producción.

# Tareas 005: operación offline, sincronización y auditoría

**Estado:** activo para implementación secuencial

## Definición y diseño

- [x] T501 Definir identidad idempotente, orden de cola, conflictos, respuesta perdida y rechazo central. **Resuelto por CL-04.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [registro de decisiones](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md#registro-de-decisiones); [operation-replay.spec.ts](../../backend/src/platform/common/domain/operation-replay.spec.ts).
- [x] T502 Definir vigencia y revocación de reemplazo con operaciones creadas offline. **Resuelto por CL-05.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [registro de decisiones](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md#registro-de-decisiones); [authorization-http-scenarios.ts](../../backend/test/authorization-http-scenarios.ts).
- [x] T503 Definir conservación, cifrado, recuperación y descarte de caché y pendientes. **Resuelto por CL-06 e implementado con cola cifrada, separación por identidad y descarte razonado.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [registro de decisiones](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md#registro-de-decisiones); [encrypted-queue-storage.test.ts](../../app/tests/sync/encrypted-queue-storage.test.ts).
- [x] T504 Definir retención, protección y consulta de eventos de auditoría, archivos y derivados. **Resuelto por CL-10.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [registro de decisiones](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md#registro-de-decisiones); [audit-query.spec.ts](../../backend/src/shared/audit/audit-query.spec.ts).
- [x] T505 Diseñar DS-040 y DS-041 y añadir estados de sincronización a los flujos operativos. **Indicador global y detalle textual de pendiente, sincronizando, confirmado, rechazado y revisión implementados.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [sync-banner.test.tsx](../../app/tests/sync/sync-banner.test.tsx); [sync-queue-screen.test.tsx](../../app/tests/sync/sync-queue-screen.test.tsx).

## Implementación vertical, después de decisiones

- [x] T506 Crear modelos y máquina de estados puros para pendientes, confirmaciones, rechazos y auditoría. **Implementada con transiciones validadas, intentos, mensajes, marcas de tiempo y referencia central.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [sync-operation.test.ts](../../app/tests/sync/sync-operation.test.ts).
- [x] T507 Implementar almacenamiento local protegido y separación por usuario y negocio. **Archivo AES-GCM y clave en SecureStore separados por negocio y usuario; cerrar sesión bloquea la cola sin borrarla.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [native-queue-storage.test.ts](../../app/tests/sync/native-queue-storage.test.ts); [encrypted-queue-storage.test.ts](../../app/tests/sync/encrypted-queue-storage.test.ts).
- [x] T508 Implementar la cola y el reintento idempotente contra los contratos centrales. **FIFO, mismo UUID, máximo cinco intentos y resolución de referencias entre recepción, sacos, cierre y liquidación.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [serial-executor.test.ts](../../app/tests/sync/serial-executor.test.ts); [sync-provider.test.tsx](../../app/tests/sync/sync-provider.test.tsx).
- [x] T509 Implementar revalidación central, reconciliación y recuperación autorizada. **Consulta `/operations` antes de reenviar o descartar, con conflicto 409 enviado a revisión y permisos revalidados por la API.** *Evidencia relacionada (enlazada el 1 de diciembre de 2026):* [operations.service.spec.ts](../../backend/src/shared/operations/operations.service.spec.ts); [sync-provider.test.tsx](../../app/tests/sync/sync-provider.test.tsx).
- [x] T510 Integrar indicadores y detalle de estado en compras, ventas, cuentas y pagos. **Compras, ventas, inventario, cuentas, flete y estiba encolan mutaciones idempotentes al perder conexión; el indicador global y la pantalla de detalle permanecen visibles.** **Nota ([ADR-01](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md#adr-01--retiro-del-control-de-existencias), 7 de octubre de 2026):** la mutación de inventario se retiró; compras, ventas, cuentas, flete y estiba siguen encolándose de forma idempotente ([`sync-provider.test.tsx`](../../app/tests/sync/sync-provider.test.tsx)).

## Verificación y convergencia

- [x] T511a Probar reintentos, respuesta perdida y conflicto sin duplicar efectos, en la máquina de estados, el proveedor de sincronización y el servidor. *Evidencia (1 de diciembre de 2026):* [sync-operation.test.ts](../../app/tests/sync/sync-operation.test.ts); [sync-provider.test.tsx](../../app/tests/sync/sync-provider.test.tsx); [operation-id-conflict.test.tsx](../../app/tests/sync/operation-id-conflict.test.tsx); [weighing.e2e-spec.ts](../../backend/test/weighing.e2e-spec.ts) (idempotencia en PostgreSQL).
- [ ] T511b Recorrido instrumental en Android: cinco reintentos y cierre abrupto durante un envío comercial. Evidencia previa y límites en `docs/sdd/frontend-web-verification.md`.
- [x] T512a Probar la restauración del registro «Sincronizando», la clave perdida sin sustitución, la cola inválida, la identidad ajena, los duplicados y el almacenamiento no disponible sin sobrescribir. *Evidencia (1 de diciembre de 2026):* [sync-provider.test.tsx](../../app/tests/sync/sync-provider.test.tsx); [encrypted-queue-storage.test.ts](../../app/tests/sync/encrypted-queue-storage.test.ts); [native-queue-storage.test.ts](../../app/tests/sync/native-queue-storage.test.ts).
- [ ] T512b Evidencia instrumental en Android: cifrado AES real, conservación del archivo tras una escritura interrumpida, reinicio y cierre de sesión.
- [x] T513a Probar la consulta de auditoría: filtros, paginación, respuestas tardías y restricción al Mayorista, con límites civiles, orden y negocio en el servidor. *Evidencia (1 de diciembre de 2026):* [audit-query.spec.ts](../../backend/src/shared/audit/audit-query.spec.ts); [audit-screen.test.tsx](../../app/tests/administration/audit-screen.test.tsx); [audit-api.test.ts](../../app/tests/administration/audit-api.test.ts); [verificación](../../docs/sdd/verificacion-auditoria-paginada-2026-10-26.md).
- [ ] T513b Recorridos instrumentales y auditoría real de todos los intentos denegados. Depende de T504 y T509.
- [ ] T514 Probar estados y recuperación en tablet. **La interfaz ofrece reintento para pendientes/conflictos, consulta central después del quinto envío y descarte razonado para pendientes, conflictos y rechazos. La acción tras cinco intentos y su error tienen pruebas de pantalla; falta evidencia táctil en Android.**
- [ ] T515 Comparar requisito, Figma, implementación y evidencias; corregir divergencias. **Depende de T511–T514.**




## Evidencia adicional del 5 de octubre de 2026

Recepción offline completa verificada desde Expo Web con cifrado y almacenamiento reales, cinco operaciones conservadas tras recarga y nuevo acceso, confirmación ordenada contra API/PostgreSQL y lote central único de 102 kg. Evidencia y límites en `docs/sdd/frontend-web-verification.md`. Complementa T511/T512; no cierra sus requisitos Android, respuesta perdida ni el resto de escenarios.

## Trazabilidad complementaria aprobada el 7 de octubre de 2026

Referencia: `specs/user-stories.md`. Integrar en las verificaciones existentes, sin duplicar funcionalidades ni declarar completadas tareas por su documentación.

- [x] Verificar HU05: Reenvío sin duplicación y revalidación de rol/reemplazo. *Evidencia (1 de diciembre de 2026):* [operation-replay.spec.ts](../../backend/src/platform/common/domain/operation-replay.spec.ts); [weighing.e2e-spec.ts](../../backend/test/weighing.e2e-spec.ts) (cinco reenvíos simultáneos, un registro); [authorization-http-scenarios.ts](../../backend/test/authorization-http-scenarios.ts) (reemplazo revocado: sesión rechazada).
- [x] Verificar HU13: Consultar responsable, fecha, acción y motivo sin alterar auditoría. *Evidencia (1 de diciembre de 2026):* [audit-query.spec.ts](../../backend/src/shared/audit/audit-query.spec.ts); [authorization-http-scenarios.ts](../../backend/test/authorization-http-scenarios.ts) (PostgreSQL rechaza modificar o borrar eventos).

## Corte de catálogos tras reinicio
- [x] Extraer almacenamiento cifrado compartido conservando formatos/nombres de cola; verificar regresiones del adaptador web y del adaptador de archivos nativos. **Pruebas aprobadas; no equivale a Android instalado. Evidencia: `docs/sdd/verificacion-catalogos-offline-2026-10-08.md`.**
- [x] Consultar catálogos completos, guardar copia por usuario/negocio y recuperar solo ante fallo de conexión con sesión vigente. **Pruebas de contrato/servicio y navegador real aprobadas, con conservación de datos ante errores.**
- [ ] Integrar avisos de origen y guardado en compra/venta; verificar reinicio offline, reconexión y rechazo central, sin declarar confirmaciones locales. **Implementado; navegador recupera catálogos y una venta nueva se conserva/confirmó una vez. Rechazos centrales cubiertos por servicio. La revalidación ya conserva sincronización en navegador y Android con cero pendientes; falta conjunto de recorridos con operaciones/catálogos reales en Android y duración.**

## Impacto de Mensajería y notificaciones — 26 de octubre de 2026

La especificación 008 incorpora HU15/RF25–26 y centraliza avisos HU14. Cuentas conserva saldos y vencimientos; Reportes conserva los endpoints previos por compatibilidad; Android comparte adjuntos por decisión del Mayorista. No ampliar permisos del Encargado, alterar importes ni reutilizar la cola comercial para enviar mensajes. Las referencias previas a canal pendiente se sustituyen por WhatsApp/correo mediante compartición manual; envío automático no aprobado.

## Integridad de reintentos — 29 de octubre de 2026

- [x] Rechazar con `409 operation-id-conflict` un UUID reutilizado con datos distintos en recepciones, sacos, compras, ventas, devoluciones, abonos, reversos, estiba y flete; conservar el resultado original y no aplicar efectos. `backend/src/platform/common/domain/operation-replay.ts`; 10 pruebas nuevas (reutilización en cuenta, importe, reverso, venta, comprador, proveedor y registros de flete). Evidencia: [verificación del backend](../../docs/sdd/verificacion-backend-2026-10-29.md).
- [x] Ejecutar las e2e en PostgreSQL de forma secuencial: las suites compartían la base y migraban en paralelo. 35/35 en local y en la CI de los PR #1 y #2.
- [ ] Tratar `409 operation-id-conflict` en la cola cifrada de Android: no reintentar, mostrar la orden en revisión y reenviar con UUID nuevo solo tras confirmación. Verificar en tablet.
  - **Implementado el 21 nov 2026** (rama `feat/005-conflicto-uuid`):
    - **Antes:** «Reintentar» consultaba el servidor por el mismo UUID, encontraba el registro con los otros datos y marcaba la operación como confirmada. Así se perdían los datos nuevos sin avisar.
    - **Revisión:** la operación queda en revisión con el código `operation-id-conflict` y un mensaje que explica qué hacer. Ni el envío automático ni «Reintentar» la reenvían ni la recuperan de ese registro.
    - **«Reenviar como nueva»:** el botón pide confirmación y advierte que, si la operación ya está registrada, se duplicaría. Al confirmar se crea una copia con UUID nuevo, también en `clientOperationId`, que conserva su lugar en la cola. Las operaciones que esperaban a la original (por ejemplo, sacos de una recepción) pasan a esperar a la copia. La original queda descartada como evidencia.
    - **Descarte:** no consulta el registro central de ese UUID.
    - **Otros 409** (versión o saldo) siguen como antes.
  - **Pruebas:** `app/tests/sync/operation-id-conflict.test.tsx` (7) y `app/tests/sync/sync-queue-conflict-screen.test.tsx` (2). Suite completa: 110 archivos y 751 pruebas en verde; `tsc` y `expo lint` sin errores.
  - **Falta** verificarlo en la tablet con un conflicto real.

## Impacto del frontend MAÑAY — 4 de noviembre de 2026

Aclaraciones CL-FM15, CL-FM16 en [aclaraciones del frontend MAÑAY](../../docs/sdd/aclaraciones-frontend-manay-2026-11-04.md). Implementado con la spec 011 y cerrado el 7 de noviembre de 2026.

- [x] Pantalla «Pendientes de envío» con estado, reintento y descarte con motivo. **Hecho:** spec 011, fase 5 (T1142). Evidencia: [cierre del 7 de noviembre de 2026](../../docs/sdd/verificacion-cuotas-anuladas-2026-11-07.md).
- [x] Aviso de conflicto ante `409` sin reintento automático. **Hecho:** spec 011, fase 5 (T1142), y prueba de la cola con lotes. Evidencia: [cierre del 7 de noviembre de 2026](../../docs/sdd/verificacion-cuotas-anuladas-2026-11-07.md).

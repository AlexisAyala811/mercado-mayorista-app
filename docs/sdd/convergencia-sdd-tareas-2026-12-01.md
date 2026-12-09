# Convergencia SDD: estado de cada tarea

> **Fecha:** 1 de diciembre de 2026 · **Informe:** [informe de convergencia SDD](informe-convergencia-sdd-2026-12-01.md) · **Spec:** [032](../../specs/032-convergencia-sdd/spec.md)

Lista **todas** las tareas de las 32 especificaciones, con su estado. Lo generó un script a partir de los archivos `tasks.md`; la clasificación de lo que bloquea cada tarea abierta es automática y se revisó a mano en las nueve que quedaron como «implementables o por revisar».

## Cómo leer los estados

| Estado | Significa |
| --- | --- |
| con evidencia | Cerrada, y su bloque enlaza una prueba, una verificación o un archivo |
| sin evidencia enlazable | Cerrada, pero su bloque no enlaza evidencia. Falta enlazarla o reabrirla |
| sustituida (ADR-01) | Cerrada, pero describía una función retirada el 7 de octubre de 2026 |
| dispositivo, Figma o usuario | Abierta: exige una tablet, Figma o una persona |
| convergencia (depende de otras) | Abierta: compara requisito, Figma y código, y depende de las tareas de dispositivo |
| infraestructura o despliegue | Abierta: exige despliegue, producción u otro servidor |
| decisión del usuario | Abierta: la decide el usuario |
| implementable o por revisar | Abierta: se podría hacer, pero no es una tarea suelta |
| fuera del repositorio | Abierta: está fuera del repositorio |
| condicionada a un dato futuro | Abierta: depende de un dato que aún no existe |

Las tareas sin identificador propio aparecen como `#n`, por su orden dentro del archivo.

## 001-authentication-and-authorisation

Origen: esta rama. Estado declarado: backend e interfaz móvil implementados y probados con pruebas automáticas (revisado el 1 de diciembre de 2026); pendientes la verificación e

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| #1 | Cerrada | sin evidencia enlazable | Recuperar el vector original de User e incorporarlo a MENU con geometría de fuente y adaptación compacta. Sin  |
| T017 | Abierta | dispositivo, Figma o usuario | Verificar el nuevo User montado en MENU a 1440×1024 y 360×800, nombres largos, árbol accesible y Android. Las  |
| T001 | Cerrada | con evidencia | Registrar la decisión aprobada de plataforma y actualizar la decisión 001. Completada con decisiones 001 y 002 |
| T002 | Cerrada | con evidencia | Definir los contratos de identidad, sesión, negocio, rol y reemplazo con la tarea documental. Resuelto por CL- |
| T003 | Cerrada | con evidencia | Definir conservación, borrado y recuperación de datos locales de sesión y pendientes. Resuelto por CL-06 y CL- |
| T004 | Cerrada | con evidencia | Completar la matriz de autorización por recurso y operación; incluir accesos denegados auditables. Resuelto po |
| T005 | Abierta | dispositivo, Figma o usuario | Diseñar en Figma los estados de acceso válido, credenciales no válidas, sesión vencida y autorización insufici |
| #8 | Cerrada | sin evidencia enlazable | Se implementó la composición adaptable del acceso con Usuario, Contraseña, acción principal, ayuda y aviso de  |
| #9 | Cerrada | sin evidencia enlazable | Se implementó validación local de campos obligatorios con mensajes no reveladores y pruebas automatizadas. |
| #10 | Cerrada | con evidencia | El backend implementa verificación scrypt, sesiones opacas revocables, guard Bearer, consulta y cierre de sesi |
| #11 | Cerrada | sin evidencia enlazable | La interfaz móvil crea, consulta y revoca la sesión mediante la API; conserva el token en SecureStore, revalid |
| T006 | Cerrada | con evidencia | Crear el esqueleto de la aplicación con TypeScript estricto y rutas públicas/protegidas. Implementado con Expo |
| T007 | Cerrada | sin evidencia enlazable | Implementar modelos y reglas puras de sesión y matriz de permisos. Sesión, expiración y matriz central de módu |
| T008 | Cerrada | con evidencia | Implementar el repositorio de identidad y almacenamiento seguro de sesión. API real y SecureStore en Android;  |
| T009 | Cerrada | con evidencia | Implementar el flujo visual de inicio de sesión según la especificación y Figma. Incluye carga, credenciales i |
| T010 | Cerrada | con evidencia | Proteger navegación, recursos y operaciones; registrar y mostrar accesos denegados sin filtrar datos. El menú  |
| T011 | Cerrada | con evidencia | Implementar cierre de sesión y recuperación segura de pendientes. Cierre local, revocación central y recuperac |
| T017 | Abierta | convergencia (depende de otras) | Converger MENU con sus activos/fontes originales y navegación autorizada. Composición adaptable implementada:  |
| T012a | Cerrada | con evidencia | Probar en el servidor las reglas de rol, negocio y reemplazo con casos de acceso y denegación. *Evidencia (1 d |
| T012b | Abierta | dispositivo, Figma o usuario | Repetir en tablet Android que el Encargado solo ve Compras y Ventas y recibe un estado de acceso restringido a |
| T013a | Cerrada | con evidencia | Probar en el servidor el aislamiento por negocio y la auditoría de los intentos no autorizados. *Evidencia (1  |
| T013b | Abierta | dispositivo, Figma o usuario | Verificar la presentación móvil de los accesos denegados. |
| T014 | Abierta | dispositivo, Figma o usuario | Probar inicio, errores, sesión vencida, cierre y restauración en tablet. Android API 36, 1280 × 800: login rea |
| T014 | Cerrada | sin evidencia enlazable | Observar en Android el bloqueo por sesión vencida, mensaje de reingreso y nuevo acceso QA con identidad centra |
| T015 | Abierta | dispositivo, Figma o usuario | Comparar especificación, Figma, código y evidencias de prueba; registrar y corregir diferencias. Depende de T0 |
| T016 | Abierta | dispositivo, Figma o usuario | Verificar que las opciones excluyentes de precio, flete, pago y actividad anuncien rol/estado, y que las selec |
| #27 | Cerrada | con evidencia | Verificar HU07: Inicio/cierre y revocación de sesión; navegación por rol. *Evidencia (1 de diciembre de 2026): |
| #28 | Cerrada | con evidencia | Verificar HU12: Reemplazo autorizado máximo 24 horas, revocación y revalidación central. *Evidencia (1 de dici |
| #29 | Cerrada | con evidencia | Conservar Stack/pantalla detrás de Modal bloqueante durante revalidación, manteniendo gates iniciales y rechaz |
| #30 | Cerrada | sin evidencia enlazable | Descartar resultados posteriores a logout/invalidation/expiry y serializar persistencia; probar lectura/escrit |
| #31 | Cerrada | con evidencia | Ofrecer revalidación de sesión local sin pendientes y verificar ruta actual en navegador/Android. Navegador y  |
| #32 | Cerrada | sin evidencia enlazable | Limitar el vencimiento persistido/devuelto de nuevas sesiones del Encargado al fin del reemplazo aprobado. |
| #33 | Cerrada | con evidencia | Aplicar el límite efectivo al revalidar sesiones anteriores sin modificar sus registros; seis pruebas adiciona |
| #34 | Abierta | dispositivo, Figma o usuario | Verificar el recorrido Android del Encargado al vencer su reemplazo; las pruebas con repositorios simulados no |
| #35 | Cerrada | con evidencia | Vincular el evento 401 al token rechazado y conservar la sesión nueva ante respuestas tardías de la anterior.  |
| #36 | Cerrada | con evidencia | Ofrecer reintento visible, conservar bloqueo mientras falla retirada y evitar restauración/reingreso; tipos, l |
| #37 | Abierta | dispositivo, Figma o usuario | Verificar esta recuperación frente a un fallo de almacenamiento real en Android; la simulación no acredita bor |
| #38 | Cerrada | sin evidencia enlazable | Recuperar contexto completo de 62:79 y usar los dos SVG originales e Inter local; verificar tarjeta, campos y  |
| #39 | Cerrada | con evidencia | Adaptar a 360×800 y comprobar desplazamiento, mensajes completos y ausencia de desbordamiento horizontal. Evid |
| #40 | Abierta | dispositivo, Figma o usuario | Validar nuevo aspecto, teclado, aumento de fuente y estados de error/expiración/denegación en Android; no cerr |
| #41 | Cerrada | sin evidencia enlazable | Corregir superposición de títulos/imágenes de MENU al 200 % observada en Android, usando flujo y altura automá |
| #42 | Cerrada | con evidencia | Registrar authorization.cross-business-denied en consultas de detalle de venta, cuenta, recepción, liquidación |
| #43 | Cerrada | sin evidencia enlazable | Configurar TRUST_PROXY para el límite de inicio de sesión y desactivar OpenAPI por defecto en producción. 7 pr |
| #44 | Cerrada | con evidencia | Prueba e2e HTTP con dos negocios que compruebe el evento de auditoría y la ausencia de datos del otro negocio. |
| #45 | Abierta | infraestructura o despliegue | Verificar el límite de 5 intentos por cliente detrás del proxy HTTPS de producción, cuando exista el entorno. |
| #46 | Cerrada | con evidencia | Registrar en desarrollo solo el SQL de cada consulta, sin parámetros enlazados (hash de contraseña, tokens, da |
| #47 | Cerrada | con evidencia | Cerrar al Encargado las nueve rutas de historial y comprobantes: GET /purchases/history, /purchases/history/su |
| #48 | Cerrada | con evidencia | Prueba HTTP: el Encargado recibe 403 en esas rutas, el Mayorista recibe 200 y el Encargado sigue abriendo una  |
| #49 | Abierta | dispositivo, Figma o usuario | Comprobar en tablet que el Encargado no pierde ninguna pantalla de su flujo de registro. La app ya oculta esas |

## 002-reception-weighing-and-purchase-settlement

Origen: esta rama. Estado declarado: reconciliada el 7 de octubre de 2026 (sin lotes ni existencias); backend e interfaz móvil implementados y probados (revisado el 1 de diciemb

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| #1 | Cerrada | sin evidencia enlazable | Revisar recepción inicial web a 360 × 800: obligatorios, proveedor contextual, cancelación/descarte y conserva |
| T201 | Cerrada | con evidencia | Documentar máquina de estados de recepción y lote, incluida corrección y anulación. Resuelto por CL-07. *Evide |
| T202 | Cerrada | con evidencia | Aprobar unidad, tara, precisión y redondeo de peso y dinero con ejemplos. Resuelto por CL-07. *Evidencia relac |
| T203 | Cerrada | con evidencia | Definir contratos de operación idempotente, rechazo y conflicto para recepción y liquidación. Resuelto por CL- |
| T204 | Cerrada | con evidencia | Definir permisos de crear, corregir, cerrar, liquidar y anular para el Encargado. Resuelto por CL-05. *Evidenc |
| T205 | Cerrada | con evidencia | Diseñar DS-010 a DS-014: captura, corrección, cierre y liquidación. Implementados los cuatro pasos táctiles y  |
| #7 | Cerrada | sin evidencia enlazable | Se implementó la composición adaptable del primer paso de DS-010 con fecha, proveedor, teléfono, vehículo, con |
| #8 | Cerrada | sin evidencia enlazable | Se implementó la composición del segundo paso con captura rápida, detalle virtualizado y resumen recibido desd |
| #9 | Cerrada | sin evidencia enlazable | El backend implementa recepciones borrador aisladas por negocio, validación de catálogos, clientOperationId y  |
| #10 | Cerrada | sin evidencia enlazable | El backend implementa captura, corrección, retiro, cierre versionado, lote pendiente, liquidación y efectos tr |
| #11 | Cerrada | sin evidencia enlazable | La aplicación móvil conecta catálogos, recepción, pesaje con tara, corrección previa al cierre, cierre explíci |
| #12 | Cerrada | sin evidencia enlazable | La confirmación móvil presenta importes calculados por la API; la interfaz no confirma ni replica efectos de i |
| T206 | Cerrada | con evidencia | Crear entidades y reglas puras de recepción, saco, totales y promedios. Implementado en la API y cálculos de d |
| T207 | Cerrada | sin evidencia enlazable | Implementar captura consecutiva y corrección trazable de sacos. Implementado antes y después del cierre, previ |
| T208 | Cerrada | con evidencia | Implementar cierre idempotente y creación de lote asociada. Implementado con lote pending. Nota (ADR-01, 7 de  |
| T209 | Cerrada | con evidencia | Implementar liquidación, flete, adelantos, descuentos y condiciones de pago. Implementado. Liquidación móvil g |
| T210 | Cerrada | con evidencia | Integrar inventario, cuentas, caja, estiba y auditoría mediante operaciones autorizadas. Contratos centrales i |
| T211 | Abierta | convergencia (depende de otras) | Persistir operaciones abiertas y pendientes, y mostrar sincronización. Recepción, sacos, corrección previa al  |
| #19 | Cerrada | con evidencia | Adaptar pesaje/liquidación a texto ampliado, completar detalle cerrado/resumen provisional en compacto y compr |
| #20 | Cerrada | con evidencia | Incorporar el SVG original User de COMPRA en la cabecera compartida y comprobar sus dos llamadas en Android 12 |
| T212 | Cerrada | con evidencia | Probar reglas de peso, totales, importes, flete, adelantos y saldo con ejemplos aprobados. PostgreSQL verifica |
| T213 | Cerrada | con evidencia | Probar corrección, cierre, reintento y respuesta perdida sin duplicar lote ni efectos. Cierre, respuesta perdi |
| T214 | Abierta | dispositivo, Figma o usuario | Medir captura consecutiva en tablet y comprobar accesibilidad de los estados. Depende de T207 y T205. |
| T215 | Abierta | convergencia (depende de otras) | Comparar requisito, Figma, implementación y evidencias; corregir divergencias. Depende de T212–T214. |
| T216 | Cerrada | con evidencia | Registrar la prioridad de reproducir MERCADO y los valores verificados del contexto COMPRA, sin imponer la pro |
| T217 | Abierta | infraestructura o despliegue | Aplicar los valores visuales verificados a compra mediante componentes reutilizables y verificar el resultado  |
| T218 | Abierta | convergencia (depende de otras) | Reproducir composición, tipografía y activos exactos de COMPRA para tablet, con adaptación compacta y flujos a |
| T219 | Abierta | convergencia (depende de otras) | Comparar LOGIN, MENU y restantes interfaces por marco, dejando evidencia de diferencias y correcciones. La pal |
| T220 | Cerrada | sin evidencia enlazable | Permitir continuar recepciones centrales abiertas desde el historial, usando estado/sacos/versiones vigentes y |
| T221 | Abierta | dispositivo, Figma o usuario | Recuperar captura local desde la cola cifrada después de reiniciar sin API, conservando nombres, sacos, correc |
| #31 | Cerrada | con evidencia | Verificar HU01–HU02: Captura y liquidación sin existencias. *Evidencia (1 de diciembre de 2026):* weighing.e2e |
| #32 | Abierta | dispositivo, Figma o usuario | Verificar HU11: Consultar historial de recepciones/compras por fecha o participante. Implementado y verificado |
| #33 | Cerrada | con evidencia | Verificar Atrás del sistema Android en el AVD 1280 × 800: confirmar salida con datos iniciales, cancelar conse |
| #34 | Cerrada | con evidencia | Conservar campos/referencias de una compra nueva al desmontar su ruta dentro de la misma sesión y mostrar avis |
| #35 | Abierta | dispositivo, Figma o usuario | Verificar protección de salida y recuperación en Android y ventas; la copia de datos iniciales no sobrevive a  |
| #36 | Abierta | convergencia (depende de otras) | Implementar y verificar filtros/paginación centrales y pantalla por fecha de recepción, proveedor y estado; co |
| #37 | Cerrada | sin evidencia enlazable | Complementar la salida inicial con la guardia web compartida y verificar Atrás real: aviso antes del cambio de |
| #38 | Cerrada | sin evidencia enlazable | Extender la protección de ruta a pesaje y liquidación, conservando edición al cancelar y acción interceptada a |
| #39 | Abierta | dispositivo, Figma o usuario | Verificar la extensión en navegador real y Android, incluida escritura en curso, Atrás/Adelante y salida sin e |
| T222 | Cerrada | con evidencia | Extraer las reglas de peso a common/domain/sack-weights.ts como función pura con error de dominio. *Verificaci |
| T223 | Cerrada | con evidencia | Crear el modelo SackWeight y usarlo en la comparación de reintentos. *Verificación:* mismo peso con otra escri |
| T224 | Cerrada | con evidencia | Crear el caso de uso RegisterSackWeight con los contratos WeighingRepository, WeighingAudit y WeighingUnitOfWo |
| T225 | Cerrada | con evidencia | Pruebas de contrato con adaptador en memoria: cinco reenvíos → un saco y una auditoría; mismo UUID con otro pe |
| T226 | Cerrada | con evidencia | Las mismas garantías sobre PostgreSQL: e2e HTTP de reenvíos y conflicto, y rollback real cuando falla la audit |
| T227 | Cerrada | con evidencia | Actualizar principios de diseño, C4 nivel 4 y verificación con evidencia. Hecho en texto: principios de diseño |
| #46 | Cerrada | con evidencia | Redibujar solid-modulo-pesaje.svg y nivel4-clases.svg con RegisterSackWeight, SackWeight y los contratos; rend |
| T228 | Cerrada | con evidencia | Extraer los contratos a application/weighing-ports.ts y ampliarlos (sacos activos, reemplazo, retiro, versión, |
| T229 | Cerrada | con evidencia | Casos de uso CorrectSackWeight, CorrectClosedSackWeight, VoidSack y CloseWeighing, agrupados en WeighingUseCas |
| T230 | Cerrada | con evidencia | Pruebas de contrato en memoria de las cuatro operaciones. *Verificación:* corrección conserva secuencia; reenv |
| T231 | Cerrada | con evidencia | E2E HTTP en PostgreSQL: corregir, retirar, cerrar con cinco envíos simultáneos (un único evento de cierre) y c |
| #51 | Cerrada | con evidencia | Especificar y planificar la compra con varias líneas («Lote A / Lote B»), cada una con variedad, base (kilo o  |
| #52 | Cerrada | con evidencia | Especificar la elección del flete en la liquidación: descontado al proveedor o asumido por el Mayorista. Hecho |
| T1121 | Cerrada | con evidencia | Captura de bruto y tara por saco en kilos enteros y diseño para 200 o más sacos (lista, ir al saco N, totales  |

## 003-sales-dispatch-and-inventory

Origen: esta rama. Estado declarado: alcance reconciliado el 7 de octubre de 2026; backend e interfaz móvil implementados y probados (revisado el 1 de diciembre de 2026); pendie

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T314 | Cerrada | sin evidencia enlazable | Revisar preparación de venta web en teléfono; mostrar cuotas en revisión y distinguir controles de quitar/impo |
| T301 | Cerrada | sustituida (ADR-01) | ~~T301 Definir elegibilidad, reserva y liberación de lote para venta. Resuelto por CL-07.~~ Sustituida por ADR |
| T302 | Cerrada | con evidencia | Definir política de conflicto de inventario y confirmación central de ventas. Resuelto por CL-04. Nota (ADR-01 |
| T303 | Cerrada | con evidencia | Definir límites de descuento, precio, crédito, devolución, merma y anulación. CL-12 aprobó el efecto financier |
| T304 | Cerrada | con evidencia | Definir permisos efectivos del Encargado para ventas y despachos. Resuelto por CL-05. *Evidencia relacionada ( |
| T305 | Cerrada | con evidencia | Diseñar DS-020 a DS-023: venta, despacho, disponibilidad, historial y estados. Venta, despacho, disponibilidad |
| T306 | Cerrada | con evidencia | Crear reglas puras de disponibilidad, líneas de venta, totales y descuentos. Implementado en el dominio centra |
| T307 | Cerrada | sustituida (ADR-01) | ~~T307 Implementar borrador de venta y selección de lotes con validación inmediata. La app valida sacos, peso, |
| T308 | Cerrada | sustituida (ADR-01) | ~~T308 Implementar reserva y confirmación idempotente de venta y despacho. La confirmación central bloquea y v |
| T309 | Cerrada | sustituida (ADR-01) | ~~T309 Integrar movimientos de inventario, cobro o saldo y auditoría. Implementado.~~ Sustituida por ADR-01 el |
| T310 | Cerrada | con evidencia | Implementar anulación, devolución o merma mediante ajustes trazables. Incluye devolución comercial idempotente |
| T311 | Cerrada | sin evidencia enlazable | Integrar comprobante de venta y estados de sincronización. Contrato central implementado; nueva venta, anulaci |
| T312 | Cerrada | con evidencia | Probar disponibilidad, límites de crédito, descuentos y cálculos con ejemplos aprobados. Pruebas unitarias y P |
| T313 | Cerrada | con evidencia | Probar conflictos, reintentos y respuesta perdida sin duplicar stock, cobro o saldo. Versión obsoleta, rollbac |
| T314 | Abierta | dispositivo, Figma o usuario | Probar venta, despacho, anulación y comprobante en tablet. Parcial: navegación nativa a Ventas, aviso al salir |
| T315 | Abierta | convergencia (depende de otras) | Comparar requisito, Figma, implementación y evidencias; corregir divergencias. Depende de T312–T314. |
| #17 | Cerrada | con evidencia | Verificar HU03: Registrar venta/despacho sin validación ni descuento de stock. *Evidencia (1 de diciembre de 2 |
| #18 | Abierta | dispositivo, Figma o usuario | Verificar HU11: Consultar historial de ventas/despachos por fecha o participante. Implementado y probado en we |
| SI-04 | Cerrada | con evidencia | Migración conservadora de variedad por línea y contratos sin lote; validar backfill, unicidad nueva y aislamie |
| SI-05 | Cerrada | con evidencia | Confirmación/anulación/devolución sin acceso a existencias/valoraciones, conservando pagos y auditoría. *Evide |
| SI-06 | Abierta | implementable o por revisar | Formulario de variedades sin /inventory; validaciones, resumen, catálogos vacíos/reintento y cola duradera. |
| SI-07 | Abierta | implementable o por revisar | Comprobantes, reportes, series y suficiencia por variedad de línea. |
| SI-08 | Abierta | dispositivo, Figma o usuario | API/PostgreSQL, web/Android, offline y comparación contra Figma. |
| #24 | Cerrada | con evidencia | Reiniciar historial/detalle/borradores por token; descartar guardado, envío y lectura tardíos sin navegar desd |
| #25 | Cerrada | con evidencia | Implementar protección del borrador al volver/remover ruta/reemplazar detalle y reinicio de motivo/flete entre |
| #26 | Cerrada | con evidencia | Exportar y verificar cancelación/descarte mediante el botón interno en navegador a 360 × 800, conservación de  |
| T314 | Abierta | dispositivo, Figma o usuario | Resolver salida por Atrás del navegador, mutaciones completas, carreras reales de sesión, Android, accesibilid |
| #28 | Abierta | dispositivo, Figma o usuario | Verificar con API real bloqueo de la versión vieja y reintento exclusivamente de consulta tras éxito central.  |
| #29 | Cerrada | sin evidencia enlazable | Corregir y verificar Atrás en el navegador QA con motivo/peso en edición mediante guardia de Navigation API: a |
| #30 | Abierta | dispositivo, Figma o usuario | Verificar Adelante con edición, navegadores sin Navigation API/eventos no cancelables y aplicación transversal |
| #31 | Cerrada | sin evidencia enlazable | Extender la guardia web a Venta nueva y verificar Atrás, cancelación con destino conservado y descarte al menú |
| #32 | Cerrada | con evidencia | Confirmar con el usuario si la anulación se conserva solo para el Mayorista. Confirmado el 4 de noviembre de 2 |
| T1113 | Cerrada | con evidencia | Ocultar la devolución comercial en la app y mostrar «Anular» solo al Mayorista. Hecho: spec 011, fase 2 (T1113 |

## 004-accounts-cash-freight-and-stowage

Origen: esta rama. Estado declarado: backend e interfaz móvil implementados y probados (revisado el 1 de diciembre de 2026); pendientes la verificación en tablet y la convergenc

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| #1 | Cerrada | sin evidencia enlazable | Aplicar la composición de Deudas con activos originales, búsqueda y paginación completas, consulta de identida |
| #2 | Cerrada | sin evidencia enlazable | Implementar en la proyección y listado vencimiento pendiente y último cambio de saldo/estado, sin sustituirlos |
| #3 | Cerrada | sin evidencia enlazable | Activar API compilada y comprobar HTTP real de fechas: listado/detalle de cuenta existente coherentes, ausenci |
| #4 | Cerrada | sin evidencia enlazable | Verificar render de fechas de cuenta existente en Android tablet 1280×800, escala 1.0 y 2.0, sin solapamientos |
| #5 | Abierta | dispositivo, Figma o usuario | Completar fechas en teléfono y lector de pantalla; el caso nativo probado corresponde a cuenta anulada. No ext |
| #6 | Cerrada | con evidencia | Aplicar la decisión humana de retirar Catálogo del aplicativo y administrar referencias dentro de Compra/Venta |
| #7 | Abierta | convergencia (depende de otras) | Converger los editores contextuales y Carros (teléfono/placa separados) con Figma, Android, teclado y lector d |
| #8 | Cerrada | sin evidencia enlazable | Cuando una referencia se guarda pero falla la recarga de opciones al volver a Compra/Venta, ofrecer reintento  |
| #9 | Abierta | dispositivo, Figma o usuario | Verificar visualmente el reintento de opciones nuevo en Compra/Venta y dispositivos. Alta contextual de provee |
| #10 | Cerrada | sin evidencia enlazable | Corregir edición contextual de campos opcionales: vaciar teléfono de proveedor/comprador o destino de comprado |
| #11 | Abierta | dispositivo, Figma o usuario | Comprobar guardado/reapertura real de campos opcionales vaciados en referencias de Compra/Venta y dispositivos |
| #12 | Cerrada | sin evidencia enlazable | Verificar en Android el proveedor contextual de Compra: cancelar conserva borrador, descarte/Variedades conser |
| #13 | Cerrada | sin evidencia enlazable | Implementar solicitud de foco en Nombre al editar una referencia desde su fila o volver a la misma edición, co |
| #14 | Abierta | dispositivo, Figma o usuario | Verificar el foco nativo nuevo de referencias, cancelación/reemplazo con teclado normal y lector de pantalla.  |
| #15 | Cerrada | sin evidencia enlazable | Proteger la edición de las cinco listas de Datos maestros al salir, cambiar lista/registro, cancelar o prepara |
| #16 | Abierta | convergencia (depende de otras) | Verificar ese recorrido de Datos maestros en navegador/dispositivos y con lector de pantalla, y converger con  |
| T401 | Cerrada | con evidencia | Definir vencimiento, mora, orden de aplicación de abonos, pago anticipado y excedentes. Decisión aprobada. *Ev |
| T402 | Cerrada | con evidencia | Definir reversos, anulaciones, correcciones y cierre de movimientos de caja. Decisión aprobada. *Evidencia rel |
| T403 | Cerrada | con evidencia | Definir fórmulas, unidades y redondeo de flete y estiba, incluidos grupos de trabajadores. Decisión aprobada.  |
| T404 | Cerrada | con evidencia | Definir contratos idempotentes para abonos, cobros, liquidaciones y ajustes offline. Resuelto por CL-04. *Evid |
| T405 | Cerrada | con evidencia | Diseñar DS-030 a DS-033: cuentas, abono, cobro, caja, flete y liquidación. La app implementa listado, detalle, |
| T406 | Cerrada | con evidencia | Crear reglas puras de cuentas, vencimientos, saldo y movimientos de caja. Implementado. *Evidencia relacionada |
| T407 | Cerrada | con evidencia | Implementar creación de cuenta desde compra o venta y su trazabilidad de origen. Implementado. *Evidencia rela |
| T408 | Cerrada | sin evidencia enlazable | Implementar abonos, cobros y ajustes idempotentes con saldo resultante visible. Implementado con control de ve |
| T409 | Cerrada | con evidencia | Implementar acuerdos, costos y liquidación de flete y estiba. Flete calculado por base aprobada y estiba liqui |
| T410 | Cerrada | con evidencia | Implementar consultas, alertas y reportes de cuentas y caja por permisos. Implementado para el Mayorista. *Evi |
| #27 | Cerrada | sin evidencia enlazable | Aislar Flete/estiba por sesión, descartar lecturas/envíos tardíos, impedir doble creación de grupo y validar f |
| T411 | Cerrada | con evidencia | Probar saldos, vencimientos, excedentes, reversos y liquidaciones con ejemplos aprobados. PostgreSQL verifica  |
| T412 | Cerrada | con evidencia | Probar reintentos sin duplicar movimientos de caja o saldo. Abonos simultáneos, reversos y liquidaciones repet |
| T413 | Abierta | dispositivo, Figma o usuario | Probar listados, detalle y confirmaciones en tablet con estados accesibles. Los recorridos ya superan TypeScri |
| T414 | Abierta | convergencia (depende de otras) | Comparar requisito, Figma, implementación y evidencias; corregir divergencias. Depende de T411–T413. |
| #32 | Cerrada | con evidencia | Verificar HU04: Consulta sin modificar saldo. *Evidencia (1 de diciembre de 2026):* accounts-database-scenario |
| #33 | Cerrada | con evidencia | Verificar HU08: Abono idempotente y rechazo de importe superior al saldo. *Evidencia (1 de diciembre de 2026): |
| #34 | Cerrada | con evidencia | Verificar HU09: Registro y liquidación trazable de estiba por grupo. *Evidencia (1 de diciembre de 2026):* sto |
| #35 | Cerrada | sin evidencia enlazable | Recorrer todas las páginas de las siete colecciones financieras/logísticas y de las referencias de compra/vent |
| #36 | Cerrada | con evidencia | Conservar centavos exactos en los acumulados de caja con BigInt. Evidencia: docs/sdd/verificacion-colecciones- |
| #37 | Abierta | convergencia (depende de otras) | Verificar colecciones amplias con PostgreSQL real y Android, rendimiento, filtros y convergencia Figma. Las pr |
| #38 | Cerrada | con evidencia | Revisar fecha, cantidad y total exacto de liquidaciones; rechazar selección inválida y bloquear cambios durant |
| #39 | Abierta | dispositivo, Figma o usuario | Verificar confirmación de flete/estiba con registros pendientes y API real, Android y Figma. El recorrido cent |
| #40 | Cerrada | con evidencia | Verificar con API real búsqueda, detalle, rechazo de excedente, revisión/cancelación de cobro y conservación d |
| #41 | Cerrada | sin evidencia enlazable | Mostrar saldo anterior, importe y saldo resultante provisional antes de confirmar; conservar centavos exactos  |
| #42 | Cerrada | con evidencia | Rechazar importe inválido/excesivo y cuenta cerrada antes del diálogo y del encolado; 12 regresiones adicional |
| #43 | Abierta | convergencia (depende de otras) | Verificar en Android/Figma y con rechazo central por versión o saldo concurrente. Identificación/búsqueda de c |
| #44 | Cerrada | sin evidencia enlazable | Resolver nombres de contraparte por negocio en listado/detalle, sin contactos ni nombres inventados; verificar |
| #45 | Cerrada | con evidencia | Mostrar nombre/referencia, buscar y filtrar tipo/estado, distinguir vacío de búsqueda sin resultados y conserv |
| #46 | Abierta | dispositivo, Figma o usuario | Verificar recorrido completo con token HTTP real, Android, rendimiento, lector de pantalla y Figma. No se cier |
| #47 | Cerrada | con evidencia | Distinguir error de cuentas/caja de un resultado vacío, reintentar ambas colecciones y conservar confirmacione |
| T413 | Abierta | dispositivo, Figma o usuario | Verificar estos estados con servicios reales, Android y accesibilidad; no sustituir T413/T414 por pruebas simu |
| #49 | Cerrada | con evidencia | Verificar fallo de lectura y recuperación desde Expo Web con API/PostgreSQL reales, despliegue de 49 movimient |
| #50 | Cerrada | con evidencia | Mostrar referencia, contraparte, importe original, saldo anterior/restaurado y motivo; validar antes de confir |
| T413 | Abierta | dispositivo, Figma o usuario | Verificar revisión de reversos con API real, interacción Android, accesibilidad y diseño; no cerrar T413/T414  |
| #52 | Cerrada | sin evidencia enlazable | Revisar también Deudas a 360 × 800 y corregir el mismo colapso de paneles; consultar cuenta anulada, buscar/li |
| #53 | Cerrada | sin evidencia enlazable | Revisar web real en 1440 × 1024 y 360 × 800; corregir colapso del panel compacto y comprobar búsqueda, limpiez |
| #54 | Cerrada | sin evidencia enlazable | Recuperar contexto 18:459 y conservar seis activos originales; registrar fuente y huellas sin declarar composi |
| #55 | Cerrada | con evidencia | Buscar transportista/vehículo, distinguir vacío/coincidencias y limpiar conservando edición; 324 pruebas front |
| #56 | Cerrada | sin evidencia enlazable | Registrar la interpretación comunicada de la respuesta humana «los dos»: teléfono de transportista y placa de  |
| #57 | Cerrada | sin evidencia enlazable | Implementar composición de Carros con activos originales, teléfono/placa separados, cuatro registros por págin |
| #58 | Abierta | convergencia (depende de otras) | Completar convergencia visual real de Carros en navegador y Android, teclado, aumento de texto y lector de pan |
| #59 | Cerrada | con evidencia | Verificar Carros en tablet Android 1280×800 con login/API reales, teléfono/placa separados, búsqueda sin coinc |
| #60 | Cerrada | sin evidencia enlazable | Verificar Atrás del sistema Android con teclado oculto: aviso de salida, cancelar conservando ambos borradores |
| #61 | Cerrada | sin evidencia enlazable | Corregir crecimiento de bloques/datos de Carros compacto y observar consulta/controles al 200 % en Android 128 |
| #62 | Cerrada | sin evidencia enlazable | Aplicar guardia web compartida a Logística y verificar Atrás con ambos formularios editados: URL conservada, c |
| #63 | Cerrada | con evidencia | Añadir el estado voided de cuota; la anulación de compra y venta a crédito lo aplica con saldo cero, sin movim |
| #64 | Cerrada | con evidencia | Mostrar las cuotas voided como «Anulada» en el detalle de cuenta de Android y verificar que no aparezcan como  |
| #65 | Cerrada | con evidencia | Prueba e2e específica de anulación de venta a crédito sobre PostgreSQL que compruebe el estado de las cuotas.  |
| T1130 | Cerrada | con evidencia | Separar en la app «Deudas» (a proveedores) y «Cobranzas» (de compradores), cada una con su confirmación de gua |
| #67 | Cerrada | con evidencia | Según CL-FM14 (decidido): sin devoluciones en la app; anulación de compras solo para el Mayorista, con motivo. |

## 005-offline-synchronisation-and-audit

Origen: esta rama. Estado declarado: backend, cola cifrada e interfaz implementados y probados (revisado el 1 de diciembre de 2026); pendientes las pruebas instrumentales en And

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T501 | Cerrada | con evidencia | Definir identidad idempotente, orden de cola, conflictos, respuesta perdida y rechazo central. Resuelto por CL |
| T502 | Cerrada | con evidencia | Definir vigencia y revocación de reemplazo con operaciones creadas offline. Resuelto por CL-05. *Evidencia rel |
| T503 | Cerrada | con evidencia | Definir conservación, cifrado, recuperación y descarte de caché y pendientes. Resuelto por CL-06 e implementad |
| T504 | Cerrada | con evidencia | Definir retención, protección y consulta de eventos de auditoría, archivos y derivados. Resuelto por CL-10. *E |
| T505 | Cerrada | con evidencia | Diseñar DS-040 y DS-041 y añadir estados de sincronización a los flujos operativos. Indicador global y detalle |
| T506 | Cerrada | con evidencia | Crear modelos y máquina de estados puros para pendientes, confirmaciones, rechazos y auditoría. Implementada c |
| T507 | Cerrada | con evidencia | Implementar almacenamiento local protegido y separación por usuario y negocio. Archivo AES-GCM y clave en Secu |
| T508 | Cerrada | con evidencia | Implementar la cola y el reintento idempotente contra los contratos centrales. FIFO, mismo UUID, máximo cinco  |
| T509 | Cerrada | con evidencia | Implementar revalidación central, reconciliación y recuperación autorizada. Consulta /operations antes de reen |
| T510 | Cerrada | con evidencia | Integrar indicadores y detalle de estado en compras, ventas, cuentas y pagos. Compras, ventas, inventario, cue |
| T511a | Cerrada | con evidencia | Probar reintentos, respuesta perdida y conflicto sin duplicar efectos, en la máquina de estados, el proveedor  |
| T511b | Abierta | dispositivo, Figma o usuario | Recorrido instrumental en Android: cinco reintentos y cierre abrupto durante un envío comercial. Evidencia pre |
| T512a | Cerrada | con evidencia | Probar la restauración del registro «Sincronizando», la clave perdida sin sustitución, la cola inválida, la id |
| T512b | Abierta | dispositivo, Figma o usuario | Evidencia instrumental en Android: cifrado AES real, conservación del archivo tras una escritura interrumpida, |
| T513a | Cerrada | con evidencia | Probar la consulta de auditoría: filtros, paginación, respuestas tardías y restricción al Mayorista, con límit |
| T513b | Abierta | dispositivo, Figma o usuario | Recorridos instrumentales y auditoría real de todos los intentos denegados. Depende de T504 y T509. |
| T514 | Abierta | dispositivo, Figma o usuario | Probar estados y recuperación en tablet. La interfaz ofrece reintento para pendientes/conflictos, consulta cen |
| T515 | Abierta | convergencia (depende de otras) | Comparar requisito, Figma, implementación y evidencias; corregir divergencias. Depende de T511–T514. |
| #19 | Cerrada | con evidencia | Verificar HU05: Reenvío sin duplicación y revalidación de rol/reemplazo. *Evidencia (1 de diciembre de 2026):* |
| #20 | Cerrada | con evidencia | Verificar HU13: Consultar responsable, fecha, acción y motivo sin alterar auditoría. *Evidencia (1 de diciembr |
| #21 | Cerrada | con evidencia | Extraer almacenamiento cifrado compartido conservando formatos/nombres de cola; verificar regresiones del adap |
| #22 | Cerrada | sin evidencia enlazable | Consultar catálogos completos, guardar copia por usuario/negocio y recuperar solo ante fallo de conexión con s |
| #23 | Abierta | dispositivo, Figma o usuario | Integrar avisos de origen y guardado en compra/venta; verificar reinicio offline, reconexión y rechazo central |
| #24 | Cerrada | con evidencia | Rechazar con 409 operation-id-conflict un UUID reutilizado con datos distintos en recepciones, sacos, compras, |
| #25 | Cerrada | sin evidencia enlazable | Ejecutar las e2e en PostgreSQL de forma secuencial: las suites compartían la base y migraban en paralelo. 35/3 |
| #26 | Abierta | dispositivo, Figma o usuario | Tratar 409 operation-id-conflict en la cola cifrada de Android: no reintentar, mostrar la orden en revisión y  |
| T1142 | Cerrada | con evidencia | Pantalla «Pendientes de envío» con estado, reintento y descarte con motivo. Hecho: spec 011, fase 5 (T1142). E |
| T1142 | Cerrada | con evidencia | Aviso de conflicto ante 409 sin reintento automático. Hecho: spec 011, fase 5 (T1142), y prueba de la cola con |

## 006-reports-and-receipts

Origen: esta rama. Estado declarado: backend implementado y verificado; margen comercial retirado del código el 1 de diciembre de 2026; composición móvil y verificación en dispo

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| #1 | Cerrada | sin evidencia enlazable | Corregir superposición de las filas de Comprobantes en teléfono y verificar vista previa/descarga PDF real de  |
| #2 | Cerrada | con evidencia | Componer barra de usuario, selector, presentación, periodo y tabla de Reportes con originales Figma; revisar 1 |
| #3 | Abierta | dispositivo, Figma o usuario | Completar gates restantes de Android, TalkBack, texto ampliado nativo, archivos multipágina, Excel visual y co |
| #4 | Cerrada | sin evidencia enlazable | Implementar cuatro descargas agregadas aprobadas, snapshot consistente, permisos Mayorista, PDF/XLSX real y ac |
| #5 | Abierta | convergencia (depende de otras) | Verificar descarga/compartición desde UI real, Excel visual, PDF multipágina y convergencia completa de Report |
| #6 | Cerrada | sin evidencia enlazable | Implementar consulta PDF de resumen y contraparte usando visor existente, limpieza de recursos, descarte tras  |
| #7 | Cerrada | sin evidencia enlazable | Implementar consulta paginada de detalle/variedad desde PostgreSQL, manteniendo exportación completa. 135 fila |
| #8 | Abierta | dispositivo, Figma o usuario | Verificar consultas/visor de reportes en UI real, foco y accesibilidad. |
| #9 | Cerrada | sin evidencia enlazable | Implementar resumen por operación/periodo con agregados independientes, sacos/peso, saldo actual acotado y dev |
| #10 | Cerrada | sin evidencia enlazable | Verificar HTTP del resumen e integrar indicadores por Compra/Venta, con saldo del periodo diferenciado e inval |
| #11 | Abierta | dispositivo, Figma o usuario | Completar composición Figma y validación UI real de indicadores/periodos/descargas. Detalle, agrupaciones y ex |
| #12 | Cerrada | sin evidencia enlazable | Recuperar contexto completo Reportes98:304, conservar siete activos originales y registrar aprobación del sald |
| #13 | Cerrada | sin evidencia enlazable | Implementar periodos rápidos/restablecimiento sin consulta automática ni pérdida de filtros, con calendario co |
| #14 | Cerrada | con evidencia | Implementar proyección consistente por operación/periodo, indicadores de sacos/peso/cuentas y cuatro descargas |
| #15 | Cerrada | con evidencia | Presentar detalle de cuotas alertadas con cuenta, vencimiento, estado al corte y saldo de cuota; contador semá |
| #16 | Abierta | convergencia (depende de otras) | Converger alertas positivas en UI/dispositivos, contraparte descriptiva y Figma; no cerrar HU14 solo por detal |
| #17 | Cerrada | sin evidencia enlazable | Mostrar periodo y actualización del resumen central en Lima; validar fechas civiles reales antes de consultar. |
| #18 | Abierta | convergencia (depende de otras) | Verificar marca de actualización y validación de fechas en la interfaz real de Reportes; no cerrar convergenci |
| #19 | Cerrada | sin evidencia enlazable | Extender historial de precios a calidad/procedencia con opciones históricas, ausencia explícita y etiquetas or |
| #20 | Abierta | convergencia (depende de otras) | Verificar nuevos filtros/observaciones de Reportes por UI/dispositivos y converger con diseño; consultas HTTP  |
| T601 | Cerrada | con evidencia | Definir formato, campos, medios de compartición y datos excluidos de cada comprobante. PDF interno aprobado; c |
| T602 | Cerrada | con evidencia | Definir retención, regeneración, invalidación y auditoría de comprobantes. Resuelto por CL-10. *Evidencia rela |
| T603 | Cerrada | sustituida (ADR-01) | ~~T603 Definir fórmulas e indicadores de costos y alertas. CL-11 aprobó el margen comercial estimado, su desgl |
| T604 | Cerrada | con evidencia | Definir permisos de consulta, exportación y compartición por tipo de reporte. Mayorista para reportes; usuario |
| T605 | Cerrada | con evidencia | Diseñar DS-042 y DS-043: filtros, alertas, vista previa y compartición. Periodo y filtros de operación, varied |
| T606 | Cerrada | con evidencia | Crear consultas filtradas y autorizadas de operaciones, stock, cuentas y alertas. Implementado en la API. Nota |
| T607 | Cerrada | con evidencia | Crear proyecciones versionadas de compra, venta y despacho a comprobante. Implementado. *Evidencia relacionada |
| T608 | Cerrada | con evidencia | Implementar generación, recuperación e invalidación de archivos autorizados. Implementado con hash, versión y  |
| T608A | Cerrada | sustituida (ADR-01) | ~~T608A Implementar valoración por lote, costo de venta, reducciones por devolución y consulta del margen conf |
| T609 | Cerrada | con evidencia | Implementar vista previa y compartición Android de documentos autorizados. La descarga autenticada alimenta un |
| T610 | Cerrada | sin evidencia enlazable | Probar filtros, aislamiento por negocio, permisos y datos de alerta. PostgreSQL y HTTP verifican resumen, hist |
| T611 | Cerrada | con evidencia | Probar contenido, trazabilidad, regeneración e invalidación de comprobantes. Los PDF de compra y venta están a |
| T612 | Abierta | dispositivo, Figma o usuario | Probar lectura y compartición en tablet. Android API 36 a 1280 × 800 abrió el PDF real de compra de S/255, amp |
| T613 | Abierta | convergencia (depende de otras) | Comparar requisito, Figma, implementación y evidencias; corregir divergencias. Depende de T610–T612. |
| #35 | Cerrada | con evidencia | Verificar HU10: PDF interno de compra/venta confirmada y compartición autorizada. *Evidencia (1 de diciembre d |
| #36 | Cerrada | con evidencia | Verificar HU11: Búsqueda comercial por fecha/participante sin consultar acciones auditadas. *Evidencia (1 de d |
| #37 | Cerrada | con evidencia | Verificar HU14: Aviso de vencimiento financiero; canal externo requiere aclaración previa. *Evidencia (1 de di |
| #38 | Cerrada | sin evidencia enlazable | Retirar inventario/bajo stock del resumen y alertas, dejar de solicitar margen por lote y responder 410 en su  |
| #39 | Cerrada | sin evidencia enlazable | Invalidar resultados al cambiar filtros y descartar respuestas tardías, conservando centavos exactos en cifras |
| SI-03 | Abierta | implementable o por revisar | Adaptar precios y comprobantes a compras/ventas por variedad sin dependencia obligatoria de lotes; verificar e |
| #41 | Cerrada | con evidencia | Reiniciar Reportes por sesión y descartar resumen tardío de la anterior, sin reutilizar periodo/filtros/diálog |
| #42 | Cerrada | sin evidencia enlazable | Retirar el corte silencioso en 100 proveedores/compradores/variedades y conservar error ante página incompleta |
| #43 | Cerrada | con evidencia | Ofrecer recuperación de filtros independiente de generación del reporte, con progreso y selectores bloqueados  |
| #44 | Abierta | convergencia (depende de otras) | Validar recorridos de colecciones amplias con backend real y Android, participantes históricos y Figma; las re |
| #45 | Cerrada | sin evidencia enlazable | Exigir configuración API en la exportación, servir rutas/MIME correctos y verificar login/historial/PDF reales |
| #46 | Cerrada | sin evidencia enlazable | Reconciliar fecha de PDF de venta/devolución con America/Lima mediante nueva versión de proyección, conservand |
| T612 | Abierta | dispositivo, Figma o usuario | Verificar devolución/despacho PDF reales, multipágina, descarga del navegador, Android, accesibilidad y Figma. |
| #48 | Cerrada | sin evidencia enlazable | specify: historia, reglas y criterios de aceptación en la spec 009 (borrador del 30 de octubre de 2026). |
| #49 | Cerrada | con evidencia | clarify: CL-EC01 a CL-EC06 resueltas el 30 de octubre de 2026 (registro); Figma (CL-EC07) pendiente. |
| #50 | Cerrada | con evidencia | plan: plan 009 con contrato de la API, origen de los datos, conservación, imagen SVG → PNG en el servidor, per |
| T900 | Cerrada | con evidencia | tasks: tareas 009 T900–T951 (30 de octubre de 2026). |
| T910 | Abierta | dispositivo, Figma o usuario | implement y converge en backend y Android, con envío por Mensajería (spec 008). Backend completo y fusionado e |
| #53 | Cerrada | con evidencia | T6A01 Marcar como retirados los requisitos 8, 10 y 12 y el escenario del margen, y la parte de CL-11 del plan. |
| #54 | Cerrada | con evidencia | T6A02 Borrar el método ReportsService.commercialMargin y la función commercialMargin de la app, que nadie llam |

## 007-analytics-and-progressive-ai

Origen: esta rama. Estado declarado: requisitos y decisiones de producto aprobados el 6 de octubre de 2026; implementación parcial al 1 de diciembre de 2026 (motor, evaluación y

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T701 | Cerrada | con evidencia | Definir suficiencia de datos: cantidad, calidad, continuidad y representatividad. Definido por la propuesta an |
| T702 | Cerrada | con evidencia | Definir métrica de error, ventana de evaluación y umbral de confianza. Aprobados MAE en S/kg, mejora mínima de |
| T703 | Cerrada | con evidencia | Definir retención, protección, acceso y versionado de derivados y resultados. Aprobada aplicación de CL-10 y r |
| T704 | Cerrada | con evidencia | Definir permisos del Encargado para análisis descriptivo y predicción. Acceso exclusivo del Mayorista aprobado |
| T705 | Abierta | dispositivo, Figma o usuario | Diseñar DS-044 y DS-045: tablero, tendencia, predicción, evaluación y datos insuficientes. Puede prepararse; d |
| T706 | Cerrada | sin evidencia enlazable | Crear conjuntos analíticos derivados de operaciones confirmadas y autorizadas. Primer conjunto descriptivo imp |
| T707 | Abierta | convergencia (depende de otras) | Implementar indicadores, tendencias y comparaciones descriptivas. Primer tablero conectado con periodo/varieda |
| T708 | Abierta | implementable o por revisar | Implementar guardas de suficiencia y vista de datos insuficientes. Parcial: disponibilidad central de 26 seman |
| T709 | Abierta | infraestructura o despliegue | Implementar estimación versionada con rango, confianza, variables y fecha. Parcial: plan técnico reproducible  |
| T710 | Abierta | dispositivo, Figma o usuario | Implementar evaluación posterior contra valor real. Parcial: evaluación pura de ocho prefijos progresivos, MAE |
| T714 | Cerrada | sin evidencia enlazable | Validar localmente fechas civiles y rango descriptivo inclusivo de 366 días, mantener independencia del corte  |
| #12 | Abierta | implementable o por revisar | Implementar y verificar administración de calidades/procedencias por Mayorista con listas paginadas, aislamien |
| #13 | Cerrada | sin evidencia enlazable | Implementar entidad/migración 024, rutas y administración frontend de ambas listas; tipos/lint, 459 pruebas fr |
| #14 | Abierta | implementable o por revisar | Conectar captura por saco/línea, etiquetas históricas, cola antigua, devoluciones, historial/PDF y filtros des |
| #15 | Cerrada | sin evidencia enlazable | Implementar captura por saco/línea, snapshots centrales, compatibilidad de cola/caché e historial; PDF version |
| #16 | Cerrada | sin evidencia enlazable | Conectar filtros descriptivos conocidos/no informados y listas históricas por negocio/dimensión, sin modificar |
| T711 | Cerrada | con evidencia | Probar aislamiento, filtros y trazabilidad de analítica descriptiva. Serie de ventas confirmadas neta de devol |
| T712 | Cerrada | con evidencia | Probar guardas de suficiencia y ausencia de predicción cuando no corresponde. Con historial insuficiente: 26 s |
| T713 | Abierta | implementable o por revisar | Probar metadatos, incertidumbre, evaluación y versión de estimaciones. Depende de T709 y T710. |
| #20 | Cerrada | con evidencia | Verificar con PostgreSQL dos conservaciones posteriores simultáneas del mismo UUID: ambas observan ausencia, c |
| T714 | Abierta | dispositivo, Figma o usuario | Probar las pantallas analíticas en tablet y revisar lenguaje de incertidumbre. Depende de T705. |
| T715 | Abierta | convergencia (depende de otras) | Comparar requisito, Figma, implementación y evidencias; corregir divergencias. Depende de T711–T714. |
| T709 | Cerrada | con evidencia | Verificar HU06: Aplicar criterios aprobados CL-08; no publicar predicción sin datos/evaluación suficientes. *E |
| #24 | Cerrada | sin evidencia enlazable | Hacer consultables las referencias centrales de cada punto descriptivo, con expansión, grupos operación/devolu |
| #25 | Cerrada | sin evidencia enlazable | Servir la ruta analítica directa y verificar referencias con API real en web a 360 × 800 y 1280 × 800: expansi |
| T707 | Abierta | dispositivo, Figma o usuario | Verificar referencias descriptivas en Android, lector de pantalla y Figma; grupo no vacío de devoluciones y pa |
| T1141 | Cerrada | con evidencia | La pizarra de precios sugeridos solo muestra estimaciones cuando la disponibilidad lo permite; si no, «datos i |

## 008-messaging-and-notifications

Origen: esta rama. Estado declarado: backend y Android implementados y probados (revisado el 1 de diciembre de 2026); pendientes la propuesta Word y la presentación, y la verifi

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| #1 | Cerrada | con evidencia | Contrastar HU14, RF16 y RF23 con fuente documental y evidencia de alertas existentes. |
| #2 | Cerrada | sin evidencia enlazable | Registrar incorporación del módulo y aclaraciones de canal, destinatarios y alcance de código. |
| #3 | Cerrada | con evidencia | Actualizar todos los documentos del entregable y especificaciones relacionadas. *Evidencia (1 de diciembre de  |
| #4 | Cerrada | con evidencia | Actualizar diagramas afectados y sus fuentes, distinguiendo nivel general y C4. *Evidencia (1 de diciembre de  |
| #5 | Abierta | fuera del repositorio | Actualizar propuesta Word y presentación de diez diapositivas. |
| #6 | Cerrada | con evidencia | Verificar trazabilidad, imágenes, enlaces y artefactos renderizados. *Evidencia (1 de diciembre de 2026):* mat |
| #7 | Cerrada | sin evidencia enlazable | Resolver CL-MN01, CL-MN02 y CL-MN03 con el usuario. |
| #8 | Cerrada | sin evidencia enlazable | Fijar contratos y diseño de datos suficientes antes de implementar. |
| #9 | Cerrada | con evidencia | Implementar corte autorizado y pruebas pertinentes. *Evidencia (1 de diciembre de 2026):* messaging.spec.ts; m |
| #10 | Abierta | convergencia (depende de otras) | Converger diseño, documentación, código y recorridos en dispositivo. |
| #11 | Cerrada | sin evidencia enlazable | Reconstruir e instalar cliente Android con DocumentPicker sin borrar datos; comprobar acceso, cancelación, sel |
| #12 | Abierta | convergencia (depende de otras) | Comprobar receptores WhatsApp/correo reales y formatos restantes en dispositivo, accesibilidad y convergencia  |
| #13 | Cerrada | sin evidencia enlazable | Recuperar entorno, repetir suite completa y comprobar selección real del adjunto público y descarga web íntegr |
| #14 | Cerrada | con evidencia | Separar el estado de Mensajería por sesión del Mayorista y limitar la limpieza a copias individuales del selec |
| #15 | Cerrada | con evidencia | Repetir la suite completa y probar selección real del adjunto tras recuperar la API y la revisión de ejecución |
| #16 | Cerrada | con evidencia | Integrar lectura del módulo con el QA compartido: ordenar/aplicar únicamente migración 026, verificar conserva |

## 009-buyer-account-statement

Origen: esta rama. Estado declarado: backend y app implementados (T940–T943, backend verificado el 30 de octubre de 2026); pendientes la verificación en Android (T944), Figma (T

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T900 | Cerrada | con evidencia | Incorporar mercado-app al monorepo en app/ conservando su historial, con su .gitignore (sin node_modules, dist |
| T901 | Cerrada | con evidencia | Crear app-ci.yml: en cada PR que toca app/, npm ci, tipos, lint y pruebas. *Verificación:* ejecución en verde  |
| T910 | Cerrada | con evidencia | Función pura buildBuyerStatement (backend/src/modules/documents/buyer-statement/buyer-statement.ts) que recibe |
| T911 | Cerrada | con evidencia | Reglas de inclusión y cálculo: solo cuentas abiertas con saldo; abonos netos de reversos; devoluciones desde a |
| T912 | Cerrada | con evidencia | Fecha de corte y vencidas en America/Lima, incluido el borde de medianoche (corte 23:59 y 00:01). *Verificació |
| T913 | Cerrada | con evidencia | Invariante inicial − abonos − devoluciones = saldo; si falla, error statement-inconsistent. *Verificación:* pr |
| T914 | Cerrada | con evidencia | Número EC-<AAAAMMDD>-<huella> y source_version (statement-v1:<fecha>:<sha256 de cuentas, versiones y saldos>), |
| T920 | Cerrada | con evidencia | Render PDF con PDFKit: encabezado, resumen, ventas con cuotas, marcas de vencida y aviso de documento interno. |
| T921 | Cerrada | con evidencia | Añadir @resvg/resvg-js y la fuente Noto Sans con su licencia OFL en backend/assets/fonts/; incluirla en la ima |
| T922 | Cerrada | con evidencia | Render imagen: SVG de 1080 px de ancho con texto de al menos 28 px, convertido a PNG. *Verificación:* PNG váli |
| T930 | Cerrada | con evidencia | BuyerStatementService: lectura en transacción REPEATABLE READ filtrada por negocio, construcción del estado y  |
| T931 | Cerrada | con evidencia | Controlador con las tres rutas, rol Mayorista, Cache-Control: private, no-store, auditForeignAccess sobre el c |
| T932 | Cerrada | con evidencia | E2E en PostgreSQL: venta a crédito + abono + devolución con los valores exactos de la spec; reutilización del  |
| T933 | Cerrada | con evidencia | Documentar el contrato en OpenAPI y en la documentación de componentes (Documentos) y del modelo de datos si c |
| T934 | Cerrada | con evidencia | Medir la respuesta con 50 ventas abiertas (requisito de calidad: menos de 3 segundos, AC01). *Verificación:* e |
| T940 | Cerrada | con evidencia | Servicio de API para el resumen, el PDF y la imagen, con tipos del resumen JSON y manejo de 404, 422 y 409 sta |
| T941 | Cerrada | con evidencia | Pantalla de vista previa: totales, ventas, cuotas, marca de vencida; estados de carga, error con reintento, si |
| T942 | Cerrada | con evidencia | Accesos «Estado de cuenta» en el detalle del comprador y de la cuenta por cobrar, solo para el Mayorista. *Ver |
| T943 | Cerrada | con evidencia | «Enviar PDF» y «Enviar imagen» con el flujo de Mensajería (intento preparado → compartición solicitada, destin |
| T944 | Abierta | dispositivo, Figma o usuario | Verificación en Android: tablet 1280 × 800 y teléfono, envío real a WhatsApp y correo, imagen legible sin ampl |
| T950 | Abierta | dispositivo, Figma o usuario | Diseño en Figma (CL-EC07) y comparación con la implementación; registrar diferencias. |
| T951 | Abierta | convergencia (depende de otras) | Completar la lista de convergencia para 009 con evidencia; actualizar el estado de la spec, el índice de specs |
| T940 | Cerrada | con evidencia | : botón «Estado de cuenta» en el comprador, dentro de Cobranzas (las cuentas de compradores pasaron ahí con CL |

## 010-purchase-lines-and-freight-choice

Origen: esta rama. Estado declarado: aprobada por el usuario el 4 de noviembre de 2026; convergida el 6 de noviembre de 2026 (convergencia) · Fecha: 4 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1001 | Cerrada | con evidencia | purchase/domain/purchase-lots.ts: groupSacks (grupos por variedad y calidad con sacos y neto, letras estables) |
| T1002 | Cerrada | con evidencia | Regla del líquido según freightChargedTo. *Verificación:* S/ 3 907,40 con flete del proveedor y S/ 4 037,40 de |
| T1010 | Cerrada | con evidencia | Migración 029 PurchaseSettlementLots: tipo freight_charge_party, columna freight_charged_to, price_basis y uni |
| T1011 | Cerrada | con evidencia | Entidad PurchaseSettlementLotEntity y campos nuevos de PurchaseSettlementEntity; actualizar el modelo de datos |
| T1020 | Cerrada | con evidencia | DTO: lots (1–20, base, precio > 0, nombre ≤ 60) y freightChargedTo; exclusión con priceBasis/unitPriceCents. * |
| T1021 | Cerrada | con evidencia | PurchaseService.settle con lotes: guarda lotes y liquidación en la misma transacción, flete pendiente igual en |
| T1022 | Cerrada | con evidencia | Lectura uniforme: lots y freightChargedTo en la respuesta; liquidación antigua como un único lote calculado al |
| T1023 | Cerrada | con evidencia | E2E PostgreSQL con los escenarios de la spec: dos lotes con bases distintas, flete del Mayorista, flete del pr |
| T1030 | Cerrada | con evidencia | Comprobante de compra con una línea por lote y línea informativa del flete asumido. *Verificación:* PDF de mue |
| T1031 | Cerrada | con evidencia | Reportes de compra por lote cuando existen. *Verificación:* filas y totales iguales a la suma de lotes; compra |
| T1032 | Cerrada | con evidencia | Analítica: importe por variedad con la suma de sus lotes. *Verificación:* e2e con una compra nueva y una antig |
| T1033 | Cerrada | con evidencia | Contrato en OpenAPI y verificación del backend con evidencia (docs/sdd/). *Verificación:* CI de backend y de d |
| T1040 | Cerrada | con evidencia | Pantalla de liquidación con los lotes de settlement-groups: base y precio por lote, nombre opcional, vista pre |
| T1041 | Cerrada | con evidencia | Cola sin conexión: la orden con lotes se guarda cifrada y se reenvía con el mismo UUID; un 409 se muestra como |
| T1042 | Cerrada | con evidencia | Detalle de compra y comprobante con lotes en la app. *Verificación:* pruebas de componente y tablet. Hecho: lo |
| T1050 | Cerrada | con evidencia | Lista de convergencia de la spec 010 con evidencia; actualizar el estado en el índice de specs y la spec 002.  |

## 011-manay-app-design

Origen: esta rama. Estado declarado: aprobada por el usuario el 5 de noviembre de 2026; implementada y convergida con Stitch el 9 de noviembre de 2026; pendientes la verificació

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1101 | Cerrada | con evidencia | Tokens MAÑAY de DESIGN.md en ui/tokens.ts (colores, Inter, espaciado, radios, estados pagado y deuda). *Verifi |
| T1102 | Cerrada | con evidencia | Prueba de contraste WCAG de los pares de tokens: texto AA ≥ 4,5:1; importes, saldos y estados AAA ≥ 7:1. *Veri |
| T1103 | Cerrada | con evidencia | MenuVisualTheme y PurchaseVisualTheme como alias del tema MAÑAY. *Verificación:* capturas de las pantallas pri |
| T1104 | Cerrada | con evidencia | Componente BrandMark con el logo de assets/brand/manay-logo.png y texto accesible «MAÑAY»; icono de la app And |
| T1105 | Cerrada | con evidencia | Componentes compartidos con el estilo MAÑAY y objetivos táctiles de 48 px. *Verificación:* pruebas de componen |
| T1110 | Cerrada | con evidencia | Inicio de sesión MAÑAY. *Verificación:* captura comparada con Stitch; pruebas de acceso actuales en verde. Hec |
| T1111 | Cerrada | con evidencia | Menú con Compra y Venta visibles, entradas descritas con su permiso y filtradas por rol y reemplazo. *Verifica |
| T1112 | Cerrada | con evidencia | Barra de sincronización con el estilo MAÑAY. *Verificación:* pruebas actuales de la barra en verde. Hecho: ya  |
| T1113 | Cerrada | con evidencia | Retirar rutas, pantallas, servicio y pruebas de inventario; quitar accesos a devoluciones. La cola sigue mostr |
| T1120 | Cerrada | con evidencia | Recepción con el estilo MAÑAY. *Verificación:* captura comparada con Stitch. Hecho: cabecera, navegación, pesa |
| T1121 | Cerrada | con evidencia | Pesaje: bruto y tara en kilos enteros, neto por saco. *Verificación:* pruebas del campo (acepta 52, rechaza 52 |
| T1122 | Cerrada | con evidencia | Pesaje con lista virtualizada, totales fijos e «Ir al saco» para 200 sacos o más. *Verificación:* prueba con 2 |
| T1123 | Cerrada | con evidencia | Liquidación con lotes de settlement-groups (T1040 de la spec 010). *Verificación:* las de T1040. Hecho: lotes  |
| T1124 | Cerrada | con evidencia | Confirmación y Ver compras con estado pagado o deuda. *Verificación:* capturas y pruebas actuales en verde. He |
| T1125 | Cerrada | con evidencia | Backend: GET /purchases/payment-status según CL-MD05 (DTO con hasta 100 UUID, @Roles de Mayorista y Encargado, |
| T1126 | Cerrada | con evidencia | App: estado y saldo en «Ver compras» con los colores de estado y sin depender de la conexión. *Verificación:*  |
| T1130 | Cerrada | con evidencia | Deudas (a proveedores) y Cobranzas (de compradores) como pantallas separadas, cada una con su confirmación de  |
| T1131 | Abierta | dispositivo, Figma o usuario | Botón «Estado de cuenta» del comprador y su pantalla (T940–T944 de la spec 009). *Verificación:* las de T940–T |
| T1140 | Cerrada | con evidencia | Venta y Ver ventas con el estilo MAÑAY. *Verificación:* capturas y pruebas actuales en verde. Hecho: ya usaban |
| T1141 | Cerrada | con evidencia | Carros, Reportes y Analítica (precios sugeridos solo con datos suficientes). *Verificación:* capturas comparad |
| T1142 | Cerrada | con evidencia | Pendientes de envío y aviso de conflicto con el estilo MAÑAY. *Verificación:* pruebas actuales de la cola en v |
| T1143 | Cerrada | con evidencia | Administración de reemplazos con el estilo MAÑAY. *Verificación:* pruebas actuales en verde. Hecho: reemplazo  |
| T1150 | Abierta | convergencia (depende de otras) | Verificación en tablet 1280 × 800 y 2560 × 1600, teléfono de 360 px, texto al 200 % y TalkBack; comparación fi |
| T1160 | Cerrada | con evidencia | Comparación con las 16 pantallas de Stitch y retiro del resto de devoluciones en Reportes (R1). *Verificación: |
| T1161 | Cerrada | con evidencia | Backend: GET /purchases/history y /summary con la regla CL-MD05. *Verificación:* pruebas unitarias y e2e (filt |
| T1162 | Cerrada | con evidencia | Backend: datos de pago y resumen en GET /sales. *Verificación:* pruebas unitarias y e2e. Hecho: verificación d |
| T1163 | Cerrada | con evidencia | Backend: report=daily en /reports/rows. *Verificación:* e2e con operaciones en tres días y cambio de día en ho |
| T1164 | Cerrada | con evidencia | App: cabecera y barra inferior en todas las pantallas autenticadas (B2, B3). *Verificación:* pruebas de navega |
| T1165 | Cerrada | con evidencia | App: menú con número, ícono y dato vivo (B1). *Verificación:* pruebas con y sin conexión; captura junto a Stit |
| T1166 | Cerrada | con evidencia | App: Ver compras y Ver ventas con lista, filtros con conteo, totales y «Abonar» (B5). *Verificación:* pruebas  |
| T1167 | Cerrada | con evidencia | App: Deudas y Cobranzas con totales arriba, filtros y «Abonar» (B6). *Verificación:* prueba del pago desde la  |
| T1168 | Cerrada | con evidencia | App: confirmación de compra y venta con resumen y compartir (B4). *Verificación:* pruebas; captura junto a Sti |
| T1169 | Cerrada | con evidencia | App: componente de barras y Reportes con indicadores y barras (B7). *Verificación:* pruebas del componente y d |
| T1170 | Cerrada | con evidencia | App: Analítica con pizarra de 8 semanas (B8). *Verificación:* pruebas con y sin datos suficientes; captura. He |
| T1171 | Cerrada | con evidencia | Verificación final en el emulador y comparación actualizada. *Verificación:* documento con capturas de cada pa |
| T1180 | Cerrada | con evidencia | Tokens tomados de las maquetas y su prueba de contraste. *Verificación:* tests/ui/contrast.test.ts. Evidencia  |
| T1181 | Cerrada | con evidencia | Menú con interruptor Compra / Venta, seis tarjetas por lado y «Más opciones». *Verificación:* pruebas por rol; |
| T1182 | Cerrada | con evidencia | Acceso con operadores recientes y «Mantener estación activa». *Verificación:* pruebas del almacenamiento local |
| T1183 | Cerrada | con evidencia | Compra en una pantalla con cuadrícula, lotes, tabla, flete, resumen y «Guardar compra». *Verificación:* prueba |
| T1184 | Cerrada | con evidencia | Venta igual a «Anote de venta». *Verificación:* pruebas de venta; captura. Evidencia (10 nov 2026): verificaci |
| T1185 | Cerrada | con evidencia | Ver compras, Ver ventas, Deudas y Cobranzas iguales a sus maquetas. *Verificación:* capturas. Evidencia (10 no |
| T1186 | Cerrada | con evidencia | Carros con botón flotante. *Verificación:* captura. Evidencia (10 nov 2026): verificación de la igualdad con S |
| T1187 | Cerrada | con evidencia | Reportes de compras y de ventas iguales a sus maquetas. *Verificación:* pruebas; capturas. Evidencia (10 nov 2 |
| T1188 | Cerrada | con evidencia | Analítica igual a su maqueta. *Verificación:* pruebas; captura. Evidencia (10 nov 2026): verificación de la ig |
| T1189 | Cerrada | con evidencia | Guardado igual a su maqueta. *Verificación:* captura. Evidencia (10 nov 2026): verificación de la igualdad con |
| T1191 | Cerrada | con evidencia | Cabecera y barra inferior de Stitch en todas las pantallas, con el estado de sincronización en la cabecera, y  |
| T1192 | Cerrada | con evidencia | Anote de compra igual a la maqueta «registro de compra multilotes, tablet 2» (CL-ST20). *Verificación:* prueba |
| T1193 | Abierta | dispositivo, Figma o usuario | Revisión pantalla por pantalla contra cada maqueta de Stitch (CL-ST21). Hecho el 10 nov 2026: acceso, menú (Co |
| T1194 | Abierta | dispositivo, Figma o usuario | Sincronización automática de la cola, HTTPS fuera de desarrollo y pantalla de fallo (CL-ST36). Hecho el 16 nov |
| T1190 | Cerrada | con evidencia | Comparación final de las 16 maquetas con sus capturas en 1280 × 800, teléfono y texto al 200 %. *Verificación: |
| T1195 | Cerrada | con evidencia | Token touchTarget y función touchSlop. *Verificación:* tests/ui/touch.test.ts. Evidencia (27 nov 2026): 2 de 2 |
| T1196 | Cerrada | con evidencia | Componentes compartidos a 48 px (AppButton, FormField, SelectionField, CountChips, cabecera y barra inferior). |
| T1197 | Cerrada | con evidencia | Controles propios de cada pantalla a 48 px y botones de solo ícono a 48 × 48. *Verificación:* suite completa.  |
| T1198 | Cerrada | con evidencia | Íconos dentro de campos y celdas con zona táctil de 48 × 48. *Verificación:* tests/ui/touch-targets.test.ts. E |
| T1199 | Abierta | dispositivo, Figma o usuario | Prueba que impide controles de menos de 48 px y comparación en el emulador 1280 × 800. *Verificación:* prueba  |

## 012-load-testing

Origen: esta rama. Estado declarado: aprobada por el usuario el 16 de noviembre de 2026 · Fecha: 16 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1201 | Cerrada | con evidencia | THROTTLE_LIMIT configurable con 100 por defecto. *Verificación:* prueba del esquema de entorno, tipos, lint, p |
| T1202 | Cerrada | con evidencia | Script backend/test/load/consultas.k6.js con los umbrales de AC01. *Verificación:* k6 inspect o una corrida co |
| T1203 | Cerrada | con evidencia | Corrida de 20 usuarios sobre la base de simulación. *Verificación:* archivo JSON y cifras en el documento de v |
| T1204 | Cerrada | con evidencia | Corrida de 40 usuarios en una instancia, como referencia de AC06. *Verificación:* igual que T1203. Hecho: p95  |
| T1205 | Abierta | decisión del usuario | Decidir si el límite de solicitudes debe ser por sesión y no por dirección (hallazgo de la spec). |
| T1206 | Cerrada | con evidencia | Repetir la prueba con una base sembrada con volumen real (miles de operaciones). Hecho: spec 014, verificación |

## 013-catalog-cache

Origen: esta rama. Estado declarado: alcance aprobado por el usuario el 16 de noviembre de 2026 · Fecha: 16 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1301 | Cerrada | con evidencia | Caché en memoria con vigencia, tamaño máximo, invalidación y versión por ámbito. Hecho: backend/src/platform/c |
| T1302 | Cerrada | con evidencia | Lecturas de catálogos por el caché e invalidación en las nueve escrituras. Hecho: backend/src/shared/catalog/c |
| T1303 | Cerrada | con evidencia | CATALOG_CACHE_TTL_SECONDS con 60 por defecto y 0 para apagarlo. Hecho: prueba del esquema de entorno. |
| T1304 | Cerrada | con evidencia | Comprobación contra la API real y medición con k6. Hecho: verificación del 16 de noviembre de 2026. |
| T1305 | Abierta | decisión del usuario | Decidir si la pizarra de precios entra al caché y con qué regla de invalidación. |
| T1306 | Abierta | infraestructura o despliegue | Caché compartido entre instancias, solo si se despliega más de una. |

## 014-database-volume

Origen: esta rama. Estado declarado: aprobada por el usuario el 17 de noviembre de 2026 · Fecha: 17 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1401 | Cerrada | con evidencia | Script de siembra por copias. Hecho: backend/test/load/sembrar-volumen.mjs; 2000 copias en 11,1 s, verificació |
| T1402 | Cerrada | con evidencia | Historial de compras sin agrupar todos los sacos del negocio. Hecho: de 327 ms a 23 ms en el mes; backend/test |
| T1403 | Cerrada | con evidencia | Migración 030 con el índice por fecha de las liquidaciones de compra. Hecho: de 11,4 ms a 0,12 ms en la consul |
| T1404 | Cerrada | con evidencia | k6 con volumen. Hecho: p95 de 41 ms con 20 usuarios y 45 ms con 40, verificación. |
| T1405 | Abierta | implementable o por revisar | Medir las cuentas con los parámetros correctos. |
| T1406 | Abierta | condicionada a un dato futuro | Revisar los reportes por año si el volumen real los acerca a 1 segundo. |

## 015-app-e2e

Origen: esta rama. Estado declarado: aprobada por el usuario el 17 de noviembre de 2026; herramienta elegida sin preferencia del usuario · Fecha: 17 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1501 | Cerrada | con evidencia | Playwright con servidor estático de dist/ y sesión compartida. Hecho: app/playwright.config.ts, app/e2e/serve- |
| T1502 | Cerrada | con evidencia | Seis pruebas de lectura: acceso rechazado, ruta protegida, menú, Ver compras, Reportes de compras y Carros. He |
| T1503 | Cerrada | con evidencia | Jest ignora app/e2e/. Hecho: 752 pruebas de Jest en verde. |
| T1504 | Abierta | infraestructura o despliegue | Trabajo de CI con PostgreSQL, API, exportación web y Playwright. |
| T1505 | Abierta | implementable o por revisar | Flujos que escriben (compra y venta) con datos propios por prueba. |
| T1506 | Cerrada | con evidencia | Localizar la prueba de Jest que falló una vez en cuatro corridas completas. Hecho el 1 de diciembre de 2026: l |

## 016-second-instance

Origen: esta rama. Estado declarado: aprobada por el usuario el 18 de noviembre de 2026 · Fecha: 17 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1601 | Cerrada | con evidencia | Balanceador por turnos para medir en un equipo. Hecho: backend/test/load/balanceador.mjs; repartió 56 137 soli |
| T1602 | Cerrada | con evidencia | Opción PAUSA en consultas.k6.js para medir la capacidad máxima. Hecho: corridas con PAUSA=0. |
| T1603 | Cerrada | con evidencia | Medición de AC06 con una y dos instancias. Hecho: verificación del 17 de noviembre de 2026. |
| T1604 | Abierta | infraestructura o despliegue | Límite de solicitudes y caché compartidos (Redis) si se despliega más de una instancia. |
| T1605 | Abierta | infraestructura o despliegue | Balanceador de producción en el entorno production. |

## 017-sprint2-quality

Origen: esta rama. Estado declarado: aprobada por el usuario el 18 de noviembre de 2026 · Fecha: 18 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1701 | Cerrada | con evidencia | Resúmenes OpenAPI para las 121 operaciones y contrato exportado. Hecho: backend/src/platform/openapi/operation |
| T1702 | Cerrada | con evidencia | Cobertura en backend y app, y artefacto en la CI. Hecho: verificación. |
| T1703 | Cerrada | con evidencia | k6 escalonado hasta 2000 usuarios. Hecho: verificación. |
| T1704 | Cerrada | con evidencia | Responder 503 en vez de 500 cuando la base de datos está saturada. Hecho: backend/src/platform/common/http/api |
| T1705 | Cerrada | con evidencia | Subir la cobertura de logística (27 %), estiba (32 %), inventario (40 %) y reportes (41 %) del backend. Hecho  |
| T1707 | Cerrada | con evidencia | Retirar InventoryService y su DTO: el inventario no forma parte del sistema (CL-12), sus cuatro rutas responde |
| T1708 | Cerrada | con evidencia | Pruebas de los escenarios de calidad con Postman (criterio 8 del Sprint 2): AC01, AC03, AC04, roles del Encarg |
| T1706 | Abierta | infraestructura o despliegue | Repetir la prueba de 2000 usuarios en un servidor separado del generador de carga. |

## 018-despliegue-supabase-render

Origen: esta rama. Estado declarado: aprobada por el usuario el 20 de noviembre de 2026 · Fecha: 20 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1801 | Cerrada | con evidencia | DATABASE_SSL_CA en el esquema de entorno, postgres-options.ts, app.module.ts, data-source.ts y .env.example. H |
| T1802 | Cerrada | con evidencia | render.yaml con migraciones al arrancar, chequeo de salud y secretos con sync: false. Hecho: render.yaml. |
| T1803 | Cerrada | con evidencia | Guía de despliegue y vista de despliegue actualizada. Hecho: guía, vista de despliegue. |
| T1804 | Cerrada | con evidencia | Crear el proyecto en Supabase (us-east-1, Data API desactivada) y el Blueprint en Render. Hecho el 20 nov 2026 |
| T1808 | Cerrada | con evidencia | Arranque con docker-entrypoint.sh: el primer despliegue falló con el código 127 por las comillas de dockerComm |
| T1805 | Cerrada | con evidencia | Crear el primer Mayorista en Supabase con bootstrap:wholesaler. Hecho el 20 nov 2026 por el usuario desde su P |
| T1806 | Cerrada | con evidencia | Comprobar GET /api/v1/health/ready en la dirección de Render y registrar la evidencia. Hecho el 20 nov 2026 a  |
| T1807 | Abierta | dispositivo, Figma o usuario | APK de prueba con la dirección de Render; inicio de sesión desde la tablet con datos móviles. |

## 019-stitch-en-celular

Origen: esta rama. Estado declarado: aprobada por el usuario el 20 de noviembre de 2026 (CL-19-01 a CL-19-03 con la respuesta propuesta) · Fecha: 20 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T1901 | Cerrada | con evidencia | Compra y venta muestran siempre la hoja Stitch (sheet = true en purchase-flow-screen.tsx y sale-flow-screen.ts |
| T1902 | Cerrada | con evidencia | Hoja apilada en el celular. Por debajo de 760 px, la cuadrícula de sacos usa 2 columnas (useSheetColumns, CL-1 |
| T1903 | Cerrada | con evidencia | Pruebas del asistente anterior pasadas a la hoja. Hecho: |
| T1904 | Abierta | infraestructura o despliegue | APK con la hoja para celular; prueba de compra y venta en el celular del usuario contra la API de Render, con  |
| T1905 | Abierta | convergencia (depende de otras) | Retirar el código del asistente anterior (ReceptionDetailsScreen, WeighingScreen, SettlementScreen como pasos  |

## 020-jest-backend

Origen: esta rama. Estado declarado: aprobada por el usuario el 21 de noviembre de 2026 («Migrar a Jest ya») · Fecha: 21 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2001 | Cerrada | con evidencia | Configurar Jest 30 en ESM nativo con @swc/jest y quitar Vitest. Hecho: backend/jest.config.mjs, backend/jest.c |
| T2002 | Cerrada | con evidencia | Pasar las pruebas unitarias. Hecho: 42 archivos con vi.* pasaron a jest.*, y el mock de módulo pasó a jest.uns |
| T2003 | Cerrada | con evidencia | Pasar las e2e. Hecho: las 10 suites (68 pruebas) pasan con Jest contra PostgreSQL 17 portable en una base dese |
| T2004 | Cerrada | con evidencia | Cobertura en la CI con Jest. Hecho: npm run test:cov genera coverage/ como antes. Líneas 58,1 %, ramas 83,7 %  |
| T2005 | Cerrada | con evidencia | CI de GitHub en verde con Jest. Hecho el 21 nov 2026: la ejecución 44950999975 pasó sus tres trabajos: tipos,  |

## 021-modulos-backend

Origen: esta rama. Estado declarado: aprobada por el usuario el 22 de noviembre de 2026 («sin números») · Fecha: 22 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2101 | Cerrada | con evidencia | Mover las 21 carpetas a modules/, shared/, platform/ y retired/ con git mv, y reescribir las rutas relativas.  |
| T2102 | Cerrada | con evidencia | Ajustar el arranque y los scripts: backend/docker-entrypoint.sh y migration:* y bootstrap:wholesaler en backen |
| T2103 | Cerrada | sin evidencia enlazable | Actualizar la documentación: 67 rutas en 18 documentos; el verificador revisó 300 documentos sin enlaces rotos |
| T2104 | Cerrada | sin evidencia enlazable | Verificar el comportamiento, el 22 nov 2026: |
| T2105 | Cerrada | con evidencia | CI de GitHub en verde, incluida la imagen Docker, y despliegue en Render con /api/v1/health/ready en 200. Hech |

## 022-retirar-inventario

Origen: rama `refactor/022-retirar-inventario` (sin fusionar). Estado declarado: aprobada por el usuario el 23 de noviembre de 2026 («Sí, hazla») · Fecha: 23 de noviembre de 2026

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2201 | Cerrada | con evidencia | Quitar el módulo, las rutas y las entidades de inventario del backend. *Verificación:* tsc, Jest y búsqueda de |
| T2202 | Cerrada | con evidencia | Quitar el tipo inventory-movement de la consulta de operaciones. *Verificación:* operations.service.spec.ts. H |
| T2203 | Cerrada | con evidencia | Quitar los restos de inventario en la app. *Verificación:* typecheck, lint y Jest de la app. Hecho el 23 nov 2 |
| T2204 | Cerrada | con evidencia | Regenerar docs/api/openapi.json y actualizar la documentación. *Verificación:* contrato sin rutas ni etiqueta  |
| T2205 | Cerrada | con evidencia | Verificación local completa: backend (typecheck, lint, Jest, build, e2e en PostgreSQL 17) y app. *Verificación |
| T2206 | Cerrada | con evidencia | CI de GitHub en verde. *Verificación:* id de la ejecución. Hecho el 23 nov 2026: sobre 4f6975a del PR #51, Bac |

## 023-administrador-comerciantes

Origen: esta rama. Estado declarado: aprobada por el usuario el 26 de noviembre de 2026 · Implementación: rama feat/023-administrador, 26 de noviembre de 2026 (verificación)

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2301 | Cerrada | con evidencia | Migración 031: admin en user_role, businesses.kind y users.must_change_password, solo agregando. Evidencia: mi |
| T2302 | Cerrada | con evidencia | UserRole.Admin, BusinessKind y script bootstrap:admin. Evidencia: bootstrap-admin.ts; probado en base nueva: c |
| T2303 | Cerrada | con evidencia | Inicio de sesión: negocio suspendido → 401; must_change_password limita la sesión; último acceso e intentos fa |
| T2304 | Cerrada | con evidencia | PATCH /api/v1/auth/password para el cambio obligatorio. Evidencia: change-password.use-case.ts; e2e (verificac |
| T2305 | Cerrada | con evidencia | Rutas /api/v1/admin/merchants…: listar, alta, suspender, reactivar, restablecer contraseña, cerrar sesiones y  |
| T2306 | Cerrada | con evidencia | Auditoría de cada acción del Administrador, con motivo. Evidencia: auditoría en el comerciante y en la platafo |
| T2307 | Cerrada | con evidencia | OpenAPI con resumen para cada ruta nueva. Evidencia: openapi.json regenerado; prueba de resúmenes en verde (ve |
| T2308 | Cerrada | con evidencia | Menú del Administrador «Comerciantes» con lista, alta, detalle y acciones de soporte. Evidencia: merchants-scr |
| T2309 | Cerrada | con evidencia | Pantalla obligatoria «Crea tu contraseña». Evidencia: change-password-screen.tsx; prueba de navegación (verifi |
| T2310 | Cerrada | con evidencia | «¿Olvidó su clave?» según el rol. Evidencia: login-screen.tsx: el Encargado acude al Mayorista y el Mayorista  |
| T2317 | Cerrada | con evidencia | Selección rápida limitada al último negocio que ingresó en la tablet (CL-23-06). Evidencia: recent-operators.t |
| T2311 | Cerrada | con evidencia | Unitarias del backend y de la app. Evidencia: backend 369 y app 759 pruebas en verde (verificación). |
| T2312 | Cerrada | con evidencia | E2e en PostgreSQL, incluida la prueba que exige 403 al Administrador en todas las rutas de negocio. Evidencia: |
| T2313 | Cerrada | con evidencia | Carpeta «Administrador» en la colección de Postman. Evidencia: colección aparte, porque la otra ya usa el lími |
| T2314 | Abierta | dispositivo, Figma o usuario | Recorrido en el emulador y en el celular con capturas. Avance: emulador hecho el 26 de noviembre de 2026 con o |
| T2315 | Cerrada | con evidencia | Actores y matriz de autorización, requisitos, ADR-07, componentes y C4. Evidencia: actores, RF28, ADR-07, comp |
| T2316 | Abierta | infraestructura o despliegue | Despliegue en Render y primer Administrador en Supabase con bootstrap:admin. |

## 024-reporte-resultados-pruebas

Origen: esta rama. Estado declarado: aprobada por el usuario el 26 de noviembre de 2026 («haz lo que me propusiste»)

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2401 | Cerrada | con evidencia | Script test-report.mjs: resumen, JSON y JUnit, con el código de salida de Jest. Evidencia: test-report.mjs; en |
| T2402 | Cerrada | con evidencia | test:report en backend y app, y test:report:e2e en backend; test-results/ en .gitignore. Evidencia: backend 36 |
| T2403 | Cerrada | con evidencia | CI del backend y de la app con artefacto y resumen en la página de la ejecución. Evidencia: con el commit 408d |
| T2404 | Cerrada | con evidencia | Script test-snapshot.mjs y primera foto test-results/2026-11-26/. Evidencia: test-snapshot.mjs y foto del 26 n |
| T2405 | Cerrada | con evidencia | Comprobación de una prueba fallida: el comando falla y el resumen la nombra. Evidencia: el 26 nov 2026, una su |

## 025-formato-fechas

Origen: `origin/main`. Estado declarado: aprobada por el usuario el 28 de noviembre de 2026 («quiero que modifiques el tema de cómo están las fechas, deben estar día/mes/año, en tod

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2501 | Cerrada | con evidencia | Funciones compartidas formatCivilDate, formatInstantDate, formatInstantDateTime y parseDateInput. Evidencia: d |
| T2502 | Cerrada | con evidencia | Fechas mostradas como dd/mm/aaaa en todas las pantallas que muestran fechas (cuentas, estado de cuenta, admini |
| T2503 | Cerrada | con evidencia | Campos de fecha escritos en dd/mm/aaaa y enviados en ISO. Evidencia: audit-screen.test.tsx escribe 26/10/2026  |
| T2504 | Cerrada | con evidencia | Fecha del comprobante PDF en dd/mm/aaaa. Evidencia: receipt-date.spec.ts; el 28 nov 2026 un comprobante de mue |
| T2505 | Cerrada | con evidencia | Verificación completa. Evidencia del 28 nov 2026: app con typecheck y lint sin errores y 764/764 pruebas; back |
| T2506 | Cerrada | con evidencia | Revisión a ojo en el emulador con una APK de la rama. Evidencia: el 28 nov 2026, con la APK x86_64 de la rama  |

## 026-publicacion-apk

Origen: `origin/main`. Estado declarado: aprobada por el usuario el 29 de noviembre de 2026 («APK descargable públicamente… haz esto», «hazlo tú»)

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2601 | Cerrada | con evidencia | Workflow app-release.yml: verifica, compila y publica MANAY.apk al subir una etiqueta v*. Evidencia: app-relea |
| T2602 | Cerrada | con evidencia | Notas de la versión en docs/releases/v1.0.0.md y sección «Despliegue» del README con el enlace estable. Eviden |
| T2603 | Cerrada | con evidencia | Release v1.0.0 publicada con MANAY.apk, descargable sin sesión, conectada a Render y con las fechas de la spec |

## 027-teclado-celular

Origen: `origin/main`. Estado declarado: aprobada por el usuario el 29 de noviembre de 2026 («que siempre se vea qué se está escribiendo»; «Sí, lo tapa»; publicación aprobada el 30 

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2701 | Cerrada | con evidencia | AppScreen con KeyboardAvoidingView behavior="padding". Evidencia: app-screen.tsx; el 29 nov 2026, con el tecla |
| T2702 | Abierta | dispositivo, Figma o usuario | Versión 1.0.1 y APK de Release para arm64-v8a y x86_64. |
| T2703 | Abierta | infraestructura o despliegue | Release v1.0.1 publicada y descargable sin sesión. |
| T2704 | Abierta | dispositivo, Figma o usuario | Revisión del teclado en compra, venta y pesaje en un celular real (pendiente del usuario). |

## 028-revision-completa

Origen: `origin/main`. Estado declarado: aprobada por el usuario el 30 de noviembre de 2026 («comprueba todo, todo… para que la persona que descargue en el GitHub no tenga fallas en

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2801 | Cerrada | con evidencia | Revisión manual de todos los módulos con la APK v1.0.1 en el emulador de tablet y la cuenta demo en Render. Ev |
| T2802 | Cerrada | con evidencia | Reintento con espera larga cuando el servidor está dormido. Evidencia: api-client.ts, 3 pruebas nuevas en api- |
| T2803 | Cerrada | con evidencia | Motivo de anulación, variedades de compra, avisos con nombre y fecha, y responsable en la auditoría (servidor) |
| T2804 | Cerrada | con evidencia | Pantallas: motivo como texto, exportar junto al botón, avisos sin códigos internos, auditoría en español, refe |
| T2805 | Cerrada | con evidencia | Release v1.0.2 publicada y comprobada en el emulador contra Render. Evidencia: la Release v1.0.2 se descargó s |

## 029-pagina-inicio

Origen: `origin/main`. Estado declarado: aprobada por el usuario el 30 de noviembre de 2026 («SI», tras ver la maqueta)

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T2901 | Cerrada | con evidencia | GET / con la página de inicio, fuera del prefijo api/v1. Evidencia: landing.controller.ts, landing-page.ts y l |
| T2902 | Cerrada | con evidencia | Prueba e2e en PostgreSQL. Evidencia: health.e2e-spec.ts; suite e2e 78/78 y unitarias 373/373 el 30 nov 2026. |
| T2903 | Cerrada | con evidencia | Página publicada en https://manay-api.onrender.com. Evidencia: tras el despliegue del 30 nov 2026, la raíz res |
| T2904 | Cerrada | con evidencia | Portada sin la tarjeta de ejemplo, fondo con la foto original en WebP de 1800 px (/fondo-mercado.webp) y botón |

## 030-auditoria-visual

Origen: `origin/main`. Estado declarado: auditoría hecha el 30 de noviembre de 2026; los cambios de interfaz esperan la aprobación del usuario por fases.

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T3001 | Cerrada | con evidencia | Auditoría de las pantallas principales con hallazgos priorizados (P0 a P3), evidencia y propuesta. Evidencia:  |
| T3002 | Cerrada | con evidencia | Fase 1 · correcciones de uso (H01–H07), aprobada por el usuario el 30 de noviembre de 2026 («Sí, fase 1»). Evi |
| T3003 | Cerrada | con evidencia | Fase 2 · identidad propia (H08–H12) con las decisiones CL-30-01 a CL-30-03 del usuario del 1 de diciembre de 2 |
| T3004 | Abierta | dispositivo, Figma o usuario | Fase 3 · movimiento y textos (H13–H14). *Verificación:* animaciones apagadas con la opción de reducir movimien |
| T3005 | Abierta | decisión del usuario | Fase 4 · acabado (H15–H17). |
| T3006 | Abierta | decisión del usuario | Revisar con el mismo criterio las pantallas que faltan: catálogo, carros, mensajería, administración y cola de |

## 039-auditoria-arquitectura

Origen: esta rama. Estado declarado: implementada el 1 de diciembre de 2026 a petición del usuario («audita la arquitectura… corrige problemas arquitectónicos reales sin introdu

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T3901 | Cerrada | con evidencia | Derivar del código el grafo real de dependencias y contrastarlo con la documentación. *Evidencia:* informe de  |
| T3902 | Cerrada | con evidencia | Quitar las dependencias muertas con el inventario retirado. *Evidencia:* ReceiptsService, ReceiptsModule, Purc |
| T3903 | Cerrada | con evidencia | Mover CalculationBasis, PaymentMode y formatMoney al núcleo común. *Evidencia:* calculation-basis.ts, payment- |
| T3904 | Cerrada | con evidencia | Prueba de arquitectura del backend. *Evidencia:* architecture.spec.ts, 10 pruebas; se comprobó que falla al in |
| T3905 | Cerrada | con evidencia | Prueba de capas de la app. *Evidencia:* layers.test.ts, 6 pruebas; se comprobó que falla al importar React Nat |
| T3906 | Cerrada | con evidencia | Actualizar modelo de datos, C4 (SVG y PNG), componentes, despliegue y rutas de código. *Evidencia:* informe, s |
| T3907 | Cerrada | con evidencia | Registrar ADR-08, ADR-09 y ADR-10. *Evidencia:* decisiones arquitectónicas. |
| T3908 | Cerrada | con evidencia | Verificar sin cambio de comportamiento: 80 suites y 387 pruebas unitarias y 11 suites y 88 e2e del backend; ti |
| T3909 | Abierta | infraestructura o despliegue | CI de GitHub en verde y despliegue en Render con /api/v1/health/ready en 200, tras fusionar. |

## 032-convergencia-sdd

Origen: esta rama. Estado declarado: implementada el 1 de diciembre de 2026 a petición del usuario («audita… verifica que cada funcionalidad tenga especificación, plan técnico, 

| Tarea | Situación | Estado | Descripción |
| --- | --- | --- | --- |
| T3201 | Cerrada | con evidencia | Inventariar las 31 specs y sus 546 tareas en esta rama, en origin/main y en la rama de la spec 022. *Evidencia |
| T3202 | Cerrada | con evidencia | Escribir los planes que faltaban en las specs 015 a 021 y 039. *Evidencia:* 015, 016, 017, 018, 019, 020, 021, |
| T3203 | Cerrada | con evidencia | Cerrar con prueba las tareas «Verificar HUxx» y SI-05 que la tienen, y no cerrar las que dependen de tablet o  |
| T3204 | Cerrada | con evidencia | Escribir la prueba que faltaba para HU04 (consultar sin modificar saldo). *Evidencia:* accounts-database-scena |
| T3205 | Cerrada | con evidencia | Dividir en una parte verificada y otra pendiente las tareas T012 y T013 (spec 001) y T511, T512 y T513 (spec 0 |
| T3206 | Cerrada | con evidencia | Marcar como sustituidas o anotar las 17 tareas cerradas que describen inventario o margen retirados. *Evidenci |
| T3207 | Cerrada | con evidencia | Enlazar evidencia a 51 tareas cerradas que no la tenían: las de decisión apuntan al registro de decisiones, y  |
| T3208 | Cerrada | con evidencia | Retirar el código muerto del margen comercial y marcar sus requisitos como retirados. *Evidencia:* spec 006, t |
| T3210 | Cerrada | con evidencia | Localizar la prueba de Jest que falló una vez (T1506 de la spec 015). *Evidencia:* tarea T1506 y testTimeout e |
| T3209 | Abierta | convergencia (depende de otras) | Integrar este trabajo con main: fusionar antes la spec 022, rebasar sobre main (29 commits por delante) y reso |

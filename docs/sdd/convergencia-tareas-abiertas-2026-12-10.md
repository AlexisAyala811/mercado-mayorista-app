# Convergencia de tareas abiertas — 10 de diciembre de 2026

Cierre del ciclo `specify → clarify → plan → tasks → implement → converge` a la fecha: **530 tareas cerradas con evidencia y 134 abiertas**, en 40 especificaciones. Ninguna se marca sin evidencia.

Las abiertas se agrupan por lo que falta para cerrarlas. La clasificación se hizo por palabras clave del texto de cada tarea, así que es orientativa.

| Grupo | Tareas |
| --- | ---: |
| Verificación en dispositivo o contra el diseño | 98 |
| Dominio y CDN (requieren comprar) | 5 |
| Decisiones pendientes | 1 |
| Funciones, mediciones o documentos pendientes | 30 |

## Verificación en dispositivo o contra el diseño

- [001](../../specs/001-authentication-and-authorisation/tasks.md) Verificar el nuevo User montado en MENU a 1440×1024 y 360×800, nombres largos, árbol accesible y Android.
- [001](../../specs/001-authentication-and-authorisation/tasks.md) T005: Diseñar en Figma los estados de acceso válido, credenciales no válidas, sesión vencida y autorización insuficiente.
- [001](../../specs/001-authentication-and-authorisation/tasks.md) T017: Converger MENU con sus activos/fontes originales y navegación autorizada.
- [001](../../specs/001-authentication-and-authorisation/tasks.md) T012b: Repetir en tablet Android que el Encargado solo ve Compras y Ventas y recibe un estado de acceso restringido al abrir Cuentas por enlace directo.
- [001](../../specs/001-authentication-and-authorisation/tasks.md) T014: Probar inicio, errores, sesión vencida, cierre y restauración en tablet.
- [001](../../specs/001-authentication-and-authorisation/tasks.md) T015: Comparar especificación, Figma, código y evidencias de prueba; registrar y corregir diferencias.
- [001](../../specs/001-authentication-and-authorisation/tasks.md) T016: Verificar que las opciones excluyentes de precio, flete, pago y actividad anuncien rol/estado, y que las selecciones múltiples de liquidación…
- [001](../../specs/001-authentication-and-authorisation/tasks.md) Verificar el recorrido Android del Encargado al vencer su reemplazo; las pruebas con repositorios simulados no cierran esta tarea.
- [001](../../specs/001-authentication-and-authorisation/tasks.md) Verificar esta recuperación frente a un fallo de almacenamiento real en Android; la simulación no acredita borrado físico.
- [001](../../specs/001-authentication-and-authorisation/tasks.md) Validar nuevo aspecto, teclado, aumento de fuente y estados de error/expiración/denegación en Android; no cerrar el frontend completo por la…
- [001](../../specs/001-authentication-and-authorisation/tasks.md) Comprobar en tablet que el Encargado no pierde ninguna pantalla de su flujo de registro.
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) T211: Persistir operaciones abiertas y pendientes, y mostrar sincronización.
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) T214: Medir captura consecutiva en tablet y comprobar accesibilidad de los estados.
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) T215: Comparar requisito, Figma, implementación y evidencias; corregir divergencias.
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) T218: Reproducir composición, tipografía y activos exactos de COMPRA para tablet, con adaptación compacta y flujos aprobados.
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) T221: Recuperar captura local desde la cola cifrada después de reiniciar sin API, conservando nombres, sacos, correcciones, cierre y referencias;…
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) Verificar HU11: Consultar historial de recepciones/compras por fecha o participante.
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) Verificar protección de salida y recuperación en Android y ventas; la copia de datos iniciales no sobrevive a recarga completa o cierre del…
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) Implementar y verificar filtros/paginación centrales y pantalla por fecha de recepción, proveedor y estado; conservar variedades, permisos y…
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) Verificar la extensión en navegador real y Android, incluida escritura en curso, Atrás/Adelante y salida sin edición.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) T314: Probar venta, despacho, anulación y comprobante en tablet.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) T315: Comparar requisito, Figma, implementación y evidencias; corregir divergencias.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) Verificar HU11: Consultar historial de ventas/despachos por fecha o participante.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) SI-08: API/PostgreSQL, web/Android, offline y comparación contra Figma.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) Resolver salida por Atrás del navegador, mutaciones completas, carreras reales de sesión, Android, accesibilidad y Figma.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) Verificar con API real bloqueo de la versión vieja y reintento exclusivamente de consulta tras éxito central.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) Verificar Adelante con edición, navegadores sin Navigation API/eventos no cancelables y aplicación transversal a otros formularios; Android y…
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Completar fechas en teléfono y lector de pantalla; el caso nativo probado corresponde a cuenta anulada.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Converger los editores contextuales y Carros (teléfono/placa separados) con Figma, Android, teclado y lector de pantalla.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar visualmente el reintento de opciones nuevo en Compra/Venta y dispositivos.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Comprobar guardado/reapertura real de campos opcionales vaciados en referencias de Compra/Venta y dispositivos; el cuerpo simulado y la revisión…
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar el foco nativo nuevo de referencias, cancelación/reemplazo con teclado normal y lector de pantalla.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar ese recorrido de Datos maestros en navegador/dispositivos y con lector de pantalla, y converger con Figma.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) T413: Probar listados, detalle y confirmaciones en tablet con estados accesibles.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) T414: Comparar requisito, Figma, implementación y evidencias; corregir divergencias.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar colecciones amplias con PostgreSQL real y Android, rendimiento, filtros y convergencia Figma.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar confirmación de flete/estiba con registros pendientes y API real, Android y Figma.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar en Android/Figma y con rechazo central por versión o saldo concurrente.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar recorrido completo con token HTTP real, Android, rendimiento, lector de pantalla y Figma.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar estos estados con servicios reales, Android y accesibilidad; no sustituir T413/T414 por pruebas simuladas.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Verificar revisión de reversos con API real, interacción Android, accesibilidad y diseño; no cerrar T413/T414 por las pruebas de componente.
- [004](../../specs/004-accounts-cash-freight-and-stowage/tasks.md) Completar convergencia visual real de Carros en navegador y Android, teclado, aumento de texto y lector de pantalla.
- [005](../../specs/005-offline-synchronisation-and-audit/tasks.md) T511b: Recorrido instrumental en Android: cinco reintentos y cierre abrupto durante un envío comercial.
- [005](../../specs/005-offline-synchronisation-and-audit/tasks.md) T512b: Evidencia instrumental en Android: cifrado AES real, conservación del archivo tras una escritura interrumpida, reinicio y cierre de sesión.
- [005](../../specs/005-offline-synchronisation-and-audit/tasks.md) T514: Probar estados y recuperación en tablet.
- [005](../../specs/005-offline-synchronisation-and-audit/tasks.md) T515: Comparar requisito, Figma, implementación y evidencias; corregir divergencias.
- [005](../../specs/005-offline-synchronisation-and-audit/tasks.md) Integrar avisos de origen y guardado en compra/venta; verificar reinicio offline, reconexión y rechazo central, sin declarar confirmaciones locales.
- [005](../../specs/005-offline-synchronisation-and-audit/tasks.md) Tratar `409 operation-id-conflict` en la cola cifrada de Android: no reintentar, mostrar la orden en revisión y reenviar con UUID nuevo solo tras…
- [006](../../specs/006-reports-and-receipts/tasks.md) Completar gates restantes de Android, TalkBack, texto ampliado nativo, archivos multipágina, Excel visual y compartición nativa.
- [006](../../specs/006-reports-and-receipts/tasks.md) Verificar descarga/compartición desde UI real, Excel visual, PDF multipágina y convergencia completa de Reportes con Figma; no sustituir estos…
- [006](../../specs/006-reports-and-receipts/tasks.md) Completar composición Figma y validación UI real de indicadores/periodos/descargas.
- [006](../../specs/006-reports-and-receipts/tasks.md) Converger alertas positivas en UI/dispositivos, contraparte descriptiva y Figma; no cerrar HU14 solo por detalle y regresiones.
- [006](../../specs/006-reports-and-receipts/tasks.md) Verificar nuevos filtros/observaciones de Reportes por UI/dispositivos y converger con diseño; consultas HTTP y export no cierran ese gate.
- [006](../../specs/006-reports-and-receipts/tasks.md) T612: Probar lectura y compartición en tablet.
- [006](../../specs/006-reports-and-receipts/tasks.md) T613: Comparar requisito, Figma, implementación y evidencias; corregir divergencias.
- [006](../../specs/006-reports-and-receipts/tasks.md) Validar recorridos de colecciones amplias con backend real y Android, participantes históricos y Figma; las regresiones de servicio/componente no…
- [006](../../specs/006-reports-and-receipts/tasks.md) Verificar devolución/despacho PDF reales, multipágina, descarga del navegador, Android, accesibilidad y Figma.
- [006](../../specs/006-reports-and-receipts/tasks.md) `implement` y `converge` en backend y Android, con envío por Mensajería (spec 008).
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) T709: Implementar estimación versionada con rango, confianza, variables y fecha.
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) T714: Probar las pantallas analíticas en tablet y revisar lenguaje de incertidumbre.
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) T715: Comparar requisito, Figma, implementación y evidencias; corregir divergencias.
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) Verificar referencias descriptivas en Android, lector de pantalla y Figma; grupo no vacío de devoluciones y paginación real de más de veinte…
- [008](../../specs/008-messaging-and-notifications/tasks.md) Converger diseño, documentación, código y recorridos en dispositivo.
- [008](../../specs/008-messaging-and-notifications/tasks.md) Comprobar receptores WhatsApp/correo reales y formatos restantes en dispositivo, accesibilidad y convergencia visual completa; la apertura del…
- [009](../../specs/009-buyer-account-statement/tasks.md) T944: Verificación en Android: tablet 1280 × 800 y teléfono, envío real a WhatsApp y correo, imagen legible sin ampliar, texto ampliado al 200 % y…
- [009](../../specs/009-buyer-account-statement/tasks.md) T950: Diseño en Figma (CL-EC07) y comparación con la implementación; registrar diferencias.
- [011](../../specs/011-manay-app-design/tasks.md) T1131: Botón «Estado de cuenta» del comprador y su pantalla (T940–T944 de la spec 009).
- [011](../../specs/011-manay-app-design/tasks.md) T1150: Verificación en tablet 1280 × 800 y 2560 × 1600, teléfono de 360 px, texto al 200 % y TalkBack; comparación final con Stitch; lista de…
- [011](../../specs/011-manay-app-design/tasks.md) T1193: Revisión pantalla por pantalla contra cada maqueta de Stitch (CL-ST21).
- [011](../../specs/011-manay-app-design/tasks.md) T1194: Sincronización automática de la cola, HTTPS fuera de desarrollo y pantalla de fallo (CL-ST36).
- [011](../../specs/011-manay-app-design/tasks.md) T1199: Prueba que impide controles de menos de 48 px y comparación en el emulador 1280 × 800.
- [018](../../specs/018-despliegue-supabase-render/tasks.md) T1807: APK de prueba con la dirección de Render; inicio de sesión desde la tablet con datos móviles.
- [019](../../specs/019-stitch-en-celular/tasks.md) T1904: APK con la hoja para celular; prueba de compra y venta en el celular del usuario contra la API de Render, con capturas.
- [023](../../specs/023-administrador-comerciantes/tasks.md) T2314: Recorrido en el emulador y en el celular con capturas.
- [027](../../specs/027-teclado-celular/tasks.md) T2704: Revisión del teclado en compra, venta y pesaje en un celular real (pendiente del usuario).
- [030](../../specs/030-auditoria-visual/tasks.md) T3004: Fase 3 · movimiento y textos (H13–H14).
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3109: Revisión de la base en la tablet: las 19 rutas capturadas y comparadas con el estudio.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3112: Menú del Mayorista y del Encargado (maqueta del 1 de diciembre de 2026).
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3119: CL-31-07: barra inferior en cápsula centrada, acentos vivos de la imagen en toda la app con fondo claro, encabezado del menú y panel de acceso en…
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3122: CL-31-10: las pantallas con barra inferior no reservan el margen inferior del sistema (`AppScreen` con `edges` sin `bottom`).
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3123: CL-31-11: montos sin «.00» y pesos sin «.000» de relleno en la app y en los documentos del servidor; los céntimos reales se conservan.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3124: CL-31-12: celdas de saco de 48 px, 6 por fila en la tablet, como la segunda imagen (número en recuadro oscuro, peso en casilla blanca) en compra y…
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3125: CL-31-13: colores vivos menta y lavanda en los colores compartidos, el botón secundario y Anote como la imagen del usuario.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3126: CL-31-14: encabezado verde oscuro con menta en todas las pantallas y acceso como la imagen del usuario (panel con menta y fichas, formulario en…
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3127: CL-31-15: Ver compras sin el botón «Abonar» ni su diálogo; Deudas y «Cobrar» de Ver ventas siguen igual.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3128: CL-31-16: barra inferior flotante, sin franja blanca; el contenido deja al final el espacio de la barra.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3129: CL-31-17: el menú no muestra la barra inferior; las demás pantallas sí.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3130: CL-31-18: el menú llena el alto de la pantalla, sin franja vacía abajo.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3131: CL-31-19: conductor opcional en Anote compra, en el API y en la base.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3132: CL-31-20: «Compramos papa al productor» y «Vendemos papa al cliente» al centro de la franja de Anote.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3133: CL-31-21: lotes de la misma variedad con varias calidades en Anote compra, antes y después del primer saco.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3134: CL-31-22: ticket PDF de compra con el estilo de Anote (cabecera, datos, lotes con sus sacos, totales y líquido).
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3135: CL-31-23: ticket de compra sin recuadros.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3136: CL-31-24: corregir una venta en Anote venta.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3137: CL-31-24: corregir una compra en Anote compra.
- [031](../../specs/031-interfaz-sin-cuadros/tasks.md) T3117: Convergencia: estudio contra capturas finales, actualizar la spec, el índice y publicar la APK con aprobación del usuario.
- [035](../../specs/035-interfaz-responsive-accesible/tasks.md) T3510: Revisión en la tablet física con luz del mercado y TalkBack.
- [036](../../specs/036-escalabilidad/tasks.md) T3613: Revisar Deudas, Cobranzas y Flete y estiba en la tablet física.

## Dominio y CDN (requieren comprar)

- [038](../../specs/038-dominio-dns-cdn/tasks.md) T3807: Integrar `main`, CI y desplegar; confirmar H-38-04 en producción.
- [038](../../specs/038-dominio-dns-cdn/tasks.md) T3808: Comprar el dominio (CL-DN06) — usuario
- [038](../../specs/038-dominio-dns-cdn/tasks.md) T3809: Registros DNS, dominio en Render y SSL — usuario
- [038](../../specs/038-dominio-dns-cdn/tasks.md) T3810: Plan de pago y caché en el borde en Render — usuario
- [038](../../specs/038-dominio-dns-cdn/tasks.md) T3811: Ejecutar el script contra el dominio y cambiar la dirección de la API en las nuevas APK (RQ-38-03, RQ-38-05)

## Decisiones pendientes

- [013](../../specs/013-catalog-cache/tasks.md) T1305: Decidir si la pizarra de precios entra al caché y con qué regla de invalidación.

## Funciones, mediciones o documentos pendientes

- [001](../../specs/001-authentication-and-authorisation/tasks.md) T013b: Verificar la presentación móvil de los accesos denegados.
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) T217: Aplicar los valores visuales verificados a compra mediante componentes reutilizables y verificar el resultado renderizado.
- [002](../../specs/002-reception-weighing-and-purchase-settlement/tasks.md) T219: Comparar LOGIN, MENU y restantes interfaces por marco, dejando evidencia de diferencias y correcciones.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) SI-06: Formulario de variedades sin /inventory; validaciones, resumen, catálogos vacíos/reintento y cola duradera.
- [003](../../specs/003-sales-dispatch-and-inventory/tasks.md) SI-07: Comprobantes, reportes, series y suficiencia por variedad de línea.
- [005](../../specs/005-offline-synchronisation-and-audit/tasks.md) T513b: Recorridos instrumentales y auditoría real de todos los intentos denegados.
- [006](../../specs/006-reports-and-receipts/tasks.md) Verificar consultas/visor de reportes en UI real, foco y accesibilidad.
- [006](../../specs/006-reports-and-receipts/tasks.md) Verificar marca de actualización y validación de fechas en la interfaz real de Reportes; no cerrar convergencia visual por pruebas de componentes.
- [006](../../specs/006-reports-and-receipts/tasks.md) Adaptar precios y comprobantes a compras/ventas por variedad sin dependencia obligatoria de lotes; verificar el escenario nuevo de compras y…
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) T705: Diseñar DS-044 y DS-045: tablero, tendencia, predicción, evaluación y datos insuficientes.
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) T707: Implementar indicadores, tendencias y comparaciones descriptivas.
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) T708: Implementar guardas de suficiencia y vista de datos insuficientes.
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) T710: Implementar evaluación posterior contra valor real.
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) Implementar y verificar administración de calidades/procedencias por Mayorista con listas paginadas, aislamiento, auditoría y desactivación.
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) Conectar captura por saco/línea, etiquetas históricas, cola antigua, devoluciones, historial/PDF y filtros descriptivos conforme a CL-13; no…
- [007](../../specs/007-analytics-and-progressive-ai/tasks.md) T713: Probar metadatos, incertidumbre, evaluación y versión de estimaciones.
- [008](../../specs/008-messaging-and-notifications/tasks.md) Actualizar propuesta Word y presentación de diez diapositivas.
- [009](../../specs/009-buyer-account-statement/tasks.md) T951: Completar la lista de convergencia para 009 con evidencia; actualizar el estado de la spec, el índice de specs y las tareas de 006 y 008.
- [013](../../specs/013-catalog-cache/tasks.md) T1306: Caché compartido entre instancias, solo si se despliega más de una.
- [014](../../specs/014-database-volume/tasks.md) T1405: Medir las cuentas con los parámetros correctos.
- [014](../../specs/014-database-volume/tasks.md) T1406: Revisar los reportes por año si el volumen real los acerca a 1 segundo.
- [016](../../specs/016-second-instance/tasks.md) T1604: Límite de solicitudes y caché compartidos (Redis) si se despliega más de una instancia.
- [017](../../specs/017-sprint2-quality/tasks.md) T1706: Repetir la prueba de 2000 usuarios en un servidor separado del generador de carga.
- [019](../../specs/019-stitch-en-celular/tasks.md) T1905: Retirar el código del asistente anterior (`ReceptionDetailsScreen`, `WeighingScreen`, `SettlementScreen` como pasos y la rama del formulario de…
- [023](../../specs/023-administrador-comerciantes/tasks.md) T2316: Despliegue en Render y primer Administrador en Supabase con `bootstrap:admin`.
- [030](../../specs/030-auditoria-visual/tasks.md) T3005: Fase 4 · acabado (H15–H17).
- [030](../../specs/030-auditoria-visual/tasks.md) T3006: Revisar con el mismo criterio las pantallas que faltan: catálogo, carros, mensajería, administración y cola de sincronización.
- [032](../../specs/032-convergencia-sdd/tasks.md) T3209: Integrar este trabajo con `main`: fusionar antes la spec 022, rebasar sobre `main` (29 commits por delante) y resolver los 8 archivos que coinciden.
- [037](../../specs/037-concurrencia/tasks.md) T3712: Repetir la prueba concurrente en un entorno desplegado de ensayo
- [040](../../specs/040-render-pago/tasks.md) T4007: Revisar en los registros de Render que no haya errores de conexión a Supabase con dos instancias durante un día de uso.

# Tareas 031: Interfaz sin cuadros

Spec [031](spec.md) · Plan [031](plan.md). Una tarea se marca `[x]` solo con evidencia enlazable.

## Base común

- [x] **T3101.** Agregar a `tokens.ts` `rule`, `band` y `figureFontFamily`, y crear `Figure` con `tabular-nums`. *Verificación:* prueba de `Figure` y `contrast.test.ts` con los pares nuevos. *Evidencia:* [verificación de la base](../../docs/sdd/verificacion-interfaz-sin-cuadros-base-2026-12-03.md) (781 pruebas en verde y capturas de la tablet del 3 de diciembre de 2026).
- [x] **T3102.** `AppCard` y `FormSection` sin fondo, borde ni sombra, con título y línea fina. *Verificación:* prueba nueva de RQ-31-01 y captura de Reportes. *Evidencia:* [verificación de la base](../../docs/sdd/verificacion-interfaz-sin-cuadros-base-2026-12-03.md) (781 pruebas en verde y capturas de la tablet del 3 de diciembre de 2026).
- [x] **T3103.** `MetricTile` con una sola apariencia, sin fondo ni ícono. *Verificación:* prueba de RQ-31-01 y capturas de Ver compras y Deudas (sin el cuadrito vacío). *Evidencia:* [verificación de la base](../../docs/sdd/verificacion-interfaz-sin-cuadros-base-2026-12-03.md) (781 pruebas en verde y capturas de la tablet del 3 de diciembre de 2026).
- [x] **T3104.** `CountChips` como pestañas de texto con raya. *Verificación:* pruebas de los historiales (selección y lectura en TalkBack sin cambios) y captura. *Evidencia:* [verificación de la base](../../docs/sdd/verificacion-interfaz-sin-cuadros-base-2026-12-03.md) (781 pruebas en verde y capturas de la tablet del 3 de diciembre de 2026).
- [x] **T3105.** `FeedbackState` sin recuadro ni barra lateral. *Verificación:* prueba y captura de Pendientes de envío vacío. *Evidencia:* [verificación de la base](../../docs/sdd/verificacion-interfaz-sin-cuadros-base-2026-12-03.md) (781 pruebas en verde y capturas de la tablet del 3 de diciembre de 2026).
- [x] **T3106.** `FormField` con fondo claro y borde fino. *Verificación:* captura del detalle de cuenta y de Mensajería. *Evidencia:* [verificación de la base](../../docs/sdd/verificacion-interfaz-sin-cuadros-base-2026-12-03.md) (781 pruebas en verde y capturas de la tablet del 3 de diciembre de 2026).
- [x] **T3107.** `AppHeader`: título a la izquierda, sin avatar ni subtítulo, y estado de sincronización en texto. *Verificación:* `app-chrome.test.tsx` actualizado y capturas. *Evidencia:* [verificación de la base](../../docs/sdd/verificacion-interfaz-sin-cuadros-base-2026-12-03.md) (781 pruebas en verde y capturas de la tablet del 3 de diciembre de 2026).
- [x] **T3108.** `BottomNav` como franja fina con botones de texto y la acción del paso a la derecha. *Verificación:* `app-chrome.test.tsx` y captura de Anote compra. *Evidencia:* [verificación de la base](../../docs/sdd/verificacion-interfaz-sin-cuadros-base-2026-12-03.md) (781 pruebas en verde y capturas de la tablet del 3 de diciembre de 2026).
- [ ] **T3109.** Revisión de la base en la tablet: las 19 rutas capturadas y comparadas con el estudio. *Verificación:* `docs/sdd/verificacion-interfaz-sin-cuadros-base-AAAA-MM-DD.md`. *Avance:* 10 vistas de 9 rutas capturadas el 3 de diciembre de 2026; faltan las demás.

## Fuente de las cifras

- [x] **T3110.** Mostrar en la tablet IBM Plex Sans y Public Sans en los montos, registrar la elección (CL-31-03) e instalar la fuente elegida. *Verificación:* aclaración registrada y captura. *Evidencia:* [aclaración CL-31-03](../../docs/sdd/aclaraciones-interfaz-sin-cuadros-2026-12-01.md), [comparación](../../img/verificacion-emulador-2026-12-03-031-fuente/comparacion-fuentes.png) y [Ver compras con IBM Plex Sans](../../img/verificacion-emulador-2026-12-03-031-fuente/ver-compras-ibm-plex-sans.png) (APK de release del 3 de diciembre de 2026; 781 pruebas en verde). Los montos de cada fila siguen con su fuente propia hasta T3113.

## Pantallas (cada grupo con su aprobación y su revisión en la tablet)

- [x] **T3111.** Anote compra y Anote venta: campos con línea, lote como pestaña, sacos en una sola celda, barra con total y un solo «Guardar» (maqueta del 1 de diciembre de 2026). *Evidencia:* [verificación](../../docs/sdd/verificacion-interfaz-sin-cuadros-anote-2026-12-04.md) (782 pruebas en verde y capturas de la tablet del 4 de diciembre de 2026); aprobada por el usuario el mismo día: «Sí, sigue con el menú».
- [ ] **T3112.** Menú del Mayorista y del Encargado (maqueta del 1 de diciembre de 2026). *Avance:* menú rediseñado como lista con líneas y revisado en la tablet con el Mayorista el 4 de diciembre de 2026 ([verificación](../../docs/sdd/verificacion-interfaz-sin-cuadros-menu-2026-12-04.md), 782 pruebas en verde); faltan la captura del Encargado y la aprobación del usuario.
- [x] **T3113.** Ver compras, Ver ventas, Deudas, Cobranzas, abonar o cobrar y detalle de compra y de venta, como tablas (líneas, franjas y columnas), con defectos de RQ-31-09. *Evidencia:* tablas, diálogo de abono, detalles y los cinco defectos de RQ-31-09 revisados en la tablet el 3 de diciembre de 2026 ([verificación](../../docs/sdd/verificacion-interfaz-sin-cuadros-listas-2026-12-03.md), 783 pruebas en verde); aprobada por el usuario el mismo día: «Sí, sigue con Reportes». El PDF del ticket (código completo y «316.000 kg») depende del backend.
- [x] **T3114.** Reportes y Analítica. *Evidencia (3 de diciembre de 2026):* pestañas de texto, secciones sin tarjeta, tablas con líneas, alertas en filas, pizarra y rendimiento como tablas, revisados en la tablet ([verificación](../../docs/sdd/verificacion-interfaz-sin-cuadros-reportes-2026-12-03.md), 783 pruebas en verde); aprobada por el usuario el mismo día: «Sí, sigue con T3115».
- [x] **T3115.** Carros, Flete y estiba, Comprobantes, Mensajería, Pendientes de envío, Encargados y Auditoría; textos de RQ-31-08. *Avance:* las siete pantallas sin cuadros y los textos de RQ-31-08 revisados en la tablet el 5 de diciembre de 2026 ([verificación](../../docs/sdd/verificacion-interfaz-sin-cuadros-resto-2026-12-05.md), 784 pruebas en verde); el usuario pidió el mismo día mantener esas pantallas como están («MANTEN TODO COMO ESTA EN LAS DEMAS PANTALLAS») y aprobó el resultado con «Sí, apruebo».
- [x] **T3118.** CL-31-06: menú en tarjetas como la imagen del usuario y paleta de la imagen en toda la app (`tokens.ts` y colores fijos de las pantallas), sin cambiar el dibujo de las demás pantallas. *Verificación:* `contrast.test.ts` con la paleta nueva, pruebas del menú y capturas de la tablet del menú y de pantallas de muestra. *Avance:* menú en tarjetas y paleta nueva revisados en la tablet el 5 de diciembre de 2026 ([verificación](../../docs/sdd/verificacion-interfaz-sin-cuadros-menu-colores-2026-12-05.md), 784 pruebas en verde); aprobada por el usuario el mismo día: «Sí, apruebo».
- [ ] **T3116.** Celular e inicio de sesión (textos cortados del 3 de diciembre de 2026: «Centro de», «Sincronización con el»).
- [ ] **T3117.** Convergencia: estudio contra capturas finales, actualizar la spec, el índice y publicar la APK con aprobación del usuario.

## Dependencias

```
T3101 → T3102, T3103, T3104, T3105, T3106, T3107, T3108 → T3109 → T3111 → T3112 → T3113 → T3114 → T3115 → T3116 → T3117
T3101 → T3110 → T3113
```

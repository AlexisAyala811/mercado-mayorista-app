# Verificación del resto de pantallas sin cuadros · 5 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3115. Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Carros.**
  - La lista es una tabla: Placa, Vehículo, Transportista, Celular y «Ver ›».
  - Los filtros son pestañas de texto con el conteo, por ejemplo «Todos (3)».
  - Se quitó el botón flotante. Queda un solo botón, «+ Registrar carro».
  - En el editor, Actualizar y Cancelar son enlaces. Desactivar es un enlace rojo.
- **Flete y estiba.**
  - Cada flete o estiba pendiente es una fila con casilla y el importe a la derecha.
  - Debajo de la lista aparece cuántos se eligieron y su total, por ejemplo «1 elegido · S/ 15.00».
  - Descarga y Carga son pestañas de texto, y el importe va junto a «Registrar estiba».
  - Los grupos de estiba son filas con franjas.
- **Comprobantes.** Cada fila muestra la fecha, el proveedor o comprador, el importe, «Ver ›» y «Compartir». No muestra la referencia interna.
- **Mensajería.**
  - WhatsApp y Correo son pestañas.
  - «Elegir archivo (PDF, Word o imagen)» es un enlace, con el tamaño en MB.
  - El botón principal dice «Enviar por WhatsApp» o «Enviar por correo».
  - Los avisos de pagos y cobros y los archivos enviados son filas.
- **Pendientes de envío.**
  - Ahora hay una sola sección, «Historial de la tablet».
  - El estado es una palabra de color. Los intentos solo aparecen si hubo más de uno.
  - «Comprobar resultado central» pasa a ser «Comprobar en el servidor».
- **Encargados.**
  - Usuario y Contraseña van en una fila.
  - Las acciones de cada Encargado son enlaces, y «Desactivar» va en rojo.
  - La duración del reemplazo es una pestaña de texto, y «Revocar» es un enlace rojo.
- **Auditoría.**
  - Los campos «Acción exacta» y «Tipo de recurso» se reemplazan por un selector, «Qué se registró».
  - Cada fila muestra:
    - la fecha;
    - la acción en palabras, por ejemplo «Venta: anulada» o «Transportista: creado»;
    - el registro y quién lo hizo;
    - el detalle, por ejemplo «Motivo: …» o «Saco 3»;
    - hasta cuándo se conserva.
  - Ya no se muestran identificadores internos.
  - La paginación usa enlaces: «‹ Anteriores» y «Siguientes ›».
- **Textos (RQ-31-08).**
  - Se quitaron de los textos visibles «identificador», «contrato anterior», «UUID», «MiB» y «Ingrese».
  - En «Ver referencias del análisis» cada operación aparece como «Ref. #» con 8 caracteres, en lugar del identificador completo.
  - Las descargas de Reportes dicen «Totales por proveedor» o «Totales por comprador».

## Pruebas

En `app/`, el 5 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 114 suites y 784 pruebas en verde. |

Pruebas que cambiaron:

- [`tests/administration/audit-screen.test.tsx`](../../app/tests/administration/audit-screen.test.tsx) usa el selector «Qué se registró» e identifica cada evento por su motivo. Hay una prueba nueva que comprueba que la pantalla no muestra identificadores internos.
- [`tests/administration/audit-labels.test.ts`](../../app/tests/administration/audit-labels.test.ts) prueba los nombres de los registros y la línea de detalle.
- [`tests/sync/sync-queue-screen.test.tsx`](../../app/tests/sync/sync-queue-screen.test.tsx) y [`tests/sync/sync-provider.test.tsx`](../../app/tests/sync/sync-provider.test.tsx) se ajustaron a los textos nuevos.
- [`tests/messaging/attachment.test.ts`](../../app/tests/messaging/attachment.test.ts) espera «20 MB».
- [`tests/logistics/logistics-screen.test.tsx`](../../app/tests/logistics/logistics-screen.test.tsx) usa los textos nuevos de lista vacía. [`tests/logistics/cost-settlements.test.tsx`](../../app/tests/logistics/cost-settlements.test.tsx) se ajustó a la casilla nueva.
- [`tests/analytics/point-sources.test.tsx`](../../app/tests/analytics/point-sources.test.tsx) espera «Ref. #…» en lugar del identificador completo.

## Tablet

Emulador de 1280 × 800, cuenta demo de Mayorista y APK de release compilada en la rama. Solo se consultó. Se marcó una casilla de flete sin pagar y no se registró nada.

| Qué se ve | Captura |
| --- | --- |
| Carros como tabla, con pestañas de filtro y un solo botón | [01](../../img/verificacion-emulador-2026-12-05-031-resto/01-carros-tabla.png) |
| Editor de logística (con el teclado abierto) | [02](../../img/verificacion-emulador-2026-12-05-031-resto/02-carros-editor.png) |
| Flete y estiba: fletes pendientes | [03](../../img/verificacion-emulador-2026-12-05-031-resto/03-flete-pendientes.png) |
| Un flete elegido con su total, y grupos de estiba | [04](../../img/verificacion-emulador-2026-12-05-031-resto/04-flete-elegido-y-grupos.png) |
| Registro de estiba y estibas pendientes | [05](../../img/verificacion-emulador-2026-12-05-031-resto/05-estibas-pendientes.png) |
| Comprobantes como tabla | [06](../../img/verificacion-emulador-2026-12-05-031-resto/06-comprobantes.png) |
| Mensajería: pestañas y archivo | [07](../../img/verificacion-emulador-2026-12-05-031-resto/07-mensajeria.png) |
| Mensajería: avisos e historial | [08](../../img/verificacion-emulador-2026-12-05-031-resto/08-mensajeria-avisos-e-historial.png) |
| Pendientes de envío | [09](../../img/verificacion-emulador-2026-12-05-031-resto/09-pendientes-de-envio.png) |
| Encargados | [10](../../img/verificacion-emulador-2026-12-05-031-resto/10-encargados.png) |
| Nuevo reemplazo con la duración como pestañas | [11](../../img/verificacion-emulador-2026-12-05-031-resto/11-encargados-reemplazo.png) |
| Auditoría con el selector «Qué se registró» | [12](../../img/verificacion-emulador-2026-12-05-031-resto/12-auditoria.png) |
| Auditoría: filas con franjas, cada fecha en una línea | [13](../../img/verificacion-emulador-2026-12-05-031-resto/13-auditoria-filas.png) |

En la primera revisión, la fecha y «Se conserva hasta …» de Auditoría ocupaban dos líneas. Se ensancharon las columnas y se volvió a compilar. La captura 13 muestra el resultado.

## Qué falta y qué no se verificó

- **Filtro por acción exacta.** Se quitó de la pantalla. La auditoría se filtra por tipo de registro y por fechas.
- **Enlace «Actualizar» suelto.** En algunas pantallas, por ejemplo Logística y Mensajería, queda solo y deja un espacio grande. No se cambió.
- **Fecha del emulador.** El emulador corre en UTC, así que el reemplazo termina el 06/12. El problema ya existía.
- **No se capturaron:**
  - el diálogo «Qué se registró» abierto;
  - la vista previa de un comprobante;
  - el historial de mensajería con archivos;
  - una operación con varios intentos en Pendientes de envío.
- **Celular.** Corresponde a T3116.
- **Aprobación del usuario** (CL-31-04): el 5 de diciembre de 2026 el usuario pidió mantener estas pantallas como están (CL-31-06) y aprobó el resultado con «Sí, apruebo».
- **No se probó** en una tablet física, bajo el sol ni con lector de pantalla.

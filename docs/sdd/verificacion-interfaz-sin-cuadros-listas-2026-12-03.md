# Verificación de las listas sin cuadros · 3 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3113. Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Ver compras y Ver ventas.** Cada operación es una fila de tabla, con una cabecera, una línea fuerte debajo y franjas alternas. Las columnas son Proveedor o Comprador, Estado, Variedad, Sacos/kilos, Total y Saldo/pagado. Las cifras van a la derecha y en IBM Plex Sans. El estado es una palabra con un punto de su color. «Abonar» y «Cobrar» son el único botón relleno de la fila. «Ticket» y «Detalle» son texto. Editar y anular son íconos sin marco.
- **Deudas y Cobranzas.** La misma tabla, con las columnas Estado, Último movimiento, Total, Abonado/Cobrado y Saldo (en rojo si está abierto). El cambio entre deudas y cuentas por cobrar son pestañas de texto subrayadas.
- **Acciones secundarias.** En toda la app, un `AppButton` secundario con apariencia `stitch-action` pasa a ser texto del color de la marca, sin recuadro.
- **Abonar o cobrar.** El diálogo ya no tiene la franja roja ni bloques con borde. Lleva:
  - el título sobre una línea;
  - el productor o comprador;
  - el saldo como una línea de cifras;
  - el monto;
  - «Cancelar» como texto y «Registrar pago» como único botón relleno.
- **Detalle de compra.**
  - Se titula «Detalle de compra» cuando la compra está liquidada.
  - Se quitó «Versión».
  - Los lotes son filas con línea.
  - La liquidación se lee como una boleta: etiqueta a la izquierda, cifra a la derecha y una raya fuerte sobre el monto líquido.
  - «Corregir» y «Anular saco» son texto.
- **Detalle de venta.**
  - Se quitó «Versión».
  - El campo se llama «Motivo para anular la venta».
  - Cada línea es una fila, ya no la tarjeta «Línea 1».
  - Los kilos usan el formato común («150 kg», no «150.000 kg»).

## Defectos de RQ-31-09

| Defecto | Corrección |
| --- | --- |
| Cuadrito vacío en Deudas y Cobranzas | Ya estaba resuelto en la base común (T3109). Las cifras no llevan ícono. |
| «Ver ticket» sin vista previa | «Ticket» abre la vista previa del PDF con «Compartir» y «Cerrar». El archivo se llama con el nombre y la fecha (`compra-miguel-30-11-2026.pdf`). |
| Pantalla en blanco de Estado de cuenta | Sin comprador, la pantalla dice «Sin comprador elegido» y ofrece «Ir a Cobranzas». |
| Dos botones de anular | Al abrir la anulación desaparecen «Anular compra» y las acciones de los sacos. Queda un solo botón, «Anular compra», bajo el motivo. |
| Kilos con tres decimales | El detalle de venta usa `formatKilograms`. |

## Pruebas

En `app/`, el 3 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 114 suites y 783 pruebas en verde. |

Pruebas que cambiaron o se agregaron:

- [`tests/reception/purchase-detail-lots.test.tsx`](../../app/tests/reception/purchase-detail-lots.test.tsx) y [`tests/sales/sales-history.test.tsx`](../../app/tests/sales/sales-history.test.tsx). Comprueban que «Ticket» descarga con nombre legible, muestra la vista previa y comparte desde ella. La primera también lee las líneas de la boleta.
- [`tests/reception/purchase-history.test.tsx`](../../app/tests/reception/purchase-history.test.tsx). Comprueba que la anulación se confirma con su único botón.
- [`tests/receipts/receipt-slug.test.ts`](../../app/tests/receipts/receipt-slug.test.ts) (nueva). Comprueba el nombre del archivo.

## Tablet

Emulador de 1280 × 800, cuenta demo de Mayorista y APK de release compilada en la rama. No se registró ningún pago ni ninguna anulación: el diálogo y el motivo se abrieron y se cerraron sin confirmar.

| Qué se ve | Captura |
| --- | --- |
| Ver compras como tabla | [01](../../img/verificacion-emulador-2026-12-03-031-listas/01-ver-compras.png) |
| Ver ventas como tabla, con una venta anulada | [02](../../img/verificacion-emulador-2026-12-03-031-listas/02-ver-ventas.png) |
| Deudas | [03](../../img/verificacion-emulador-2026-12-03-031-listas/03-deudas.png) |
| Cobranzas, con «Saldo pendiente» completo | [04](../../img/verificacion-emulador-2026-12-03-031-listas/04-cobranzas.png) |
| Abonar o liquidar sin franja ni bloques | [05](../../img/verificacion-emulador-2026-12-03-031-listas/05-abonar.png) |
| Vista previa del ticket | [06](../../img/verificacion-emulador-2026-12-03-031-listas/06-ticket-vista-previa.png) |
| Compartir desde la vista previa con `compra-miguel-30-11-2026.pdf` | [07](../../img/verificacion-emulador-2026-12-03-031-listas/07-ticket-compartir.png) |
| Detalle de compra con la liquidación como boleta | [08](../../img/verificacion-emulador-2026-12-03-031-listas/08-detalle-compra.png) |
| Sacos con «Corregir» como texto | [09](../../img/verificacion-emulador-2026-12-03-031-listas/09-detalle-compra-sacos.png) |
| Anulación con un solo botón | [10](../../img/verificacion-emulador-2026-12-03-031-listas/10-anular-compra.png) |
| Detalle de venta con la línea como fila y «150 kg» | [11](../../img/verificacion-emulador-2026-12-03-031-listas/11-detalle-venta.png) |
| Estado de cuenta sin comprador | [12](../../img/verificacion-emulador-2026-12-03-031-listas/12-estado-cuenta-sin-comprador.png) |

## Qué falta y qué no se verificó

- **El PDF del ticket.** Lo genera el servidor y todavía muestra el código completo, la operación del cliente y «316.000 kg». Hace falta un cambio en el backend, fuera de esta tarea.
- **Variedad en la línea de venta.** El detalle de venta no la muestra porque la API no envía su nombre en las líneas. Se ve la calidad y la procedencia, como antes.
- **El texto de Android.** La hoja de compartir dice «Sharing 1 file» porque es del sistema. No se puede cambiar desde la app.
- **Estado de cuenta con un comprador.** No se capturó.
- **Celular.** Corresponde a T3116.
- **Aprobación del usuario** (CL-31-04): dada el 3 de diciembre de 2026, «Sí, sigue con Reportes».
- **No se probó** en una tablet física, bajo el sol ni con lector de pantalla.

# Verificación del ticket de compra con el estilo de Anote · 7 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3134, decisión CL-31-22 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

El usuario eligió entre tres maquetas: «Quiero el ticket como la opción A: como Anote, con sacos».

- [`purchase-ticket.renderer.ts`](../../backend/src/modules/documents/purchase-ticket.renderer.ts) dibuja el ticket con PDFKit:
  - cabecera verde oscura con MAÑAY, el negocio, «Ticket de compra · N.°» y la etiqueta «COMPRA» («ANULADA» en rojo si se anuló);
  - el aviso de documento interno;
  - cuatro celdas lavanda: proveedor, fecha, sacos con kilos y pago;
  - un bloque por lote con la letra, la variedad y la calidad, el precio en menta, cada saco con su número en cuadro oscuro y su peso en cuadro blanco, y el subtotal;
  - los totales, con flete, adelantos y descuentos en rojo cuando restan, y el líquido a pagar en un recuadro menta;
  - al pie, el código completo y la operación del cliente.
- Los nombres largos se cortan en una línea con «…». Un lote con muchos sacos sigue en la página siguiente.
- `groupedMoney` pone el separador de miles («S/ 1,580») sobre `formatMoney`; la cifra sigue exacta.
- [`receipts.service.ts`](../../backend/src/modules/documents/receipts.service.ts) reparte los sacos activos entre los lotes por variedad y calidad. Las compras anteriores a los lotes agrupan los sacos por características, como antes.
- La versión del documento pasa a terminar en `:ticket-anote-v1`. Un ticket ya guardado se genera de nuevo con este diseño y el anterior queda guardado como evidencia.
- La venta y la devolución no cambian.

## Pruebas

En `backend/`, el 7 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npx tsc --noEmit --incremental false` | Sin errores. |
| `npm run lint` | Solo los avisos que ya había; ninguno en los archivos del cambio. |
| `npm test` | 79 suites y 381 pruebas en verde. |
| `npm run build` | Correcto. |
| `npm audit --omit=dev --audit-level=high` | 7 moderadas, las mismas de antes; ninguna alta. |

- [`purchase-ticket.renderer.spec.ts`](../../backend/src/modules/documents/purchase-ticket.renderer.spec.ts) comprueba el separador de miles, un ticket de una página y un lote de 150 sacos que pasa de página.
- [`receipts-characteristics.spec.ts`](../../backend/src/modules/documents/receipts-characteristics.spec.ts) comprueba los sacos de cada lote, los totales, el líquido y la nueva versión del documento. También comprueba la agrupación de las compras sin lotes.

## PDF de muestra

Se generaron con el renderer compilado y datos inventados, y se revisaron a ojo:

| Qué se ve | Archivo |
| --- | --- |
| Dos lotes («Canchán · Primera» y «Blanca · Segunda»), nueve sacos, totales y líquido | [01](../../img/verificacion-2026-12-07-031-ticket-compra/01-ticket-compra-dos-lotes.pdf) |
| Compra anulada sin lotes, nombres largos cortados y 130 sacos en tres páginas | [02](../../img/verificacion-2026-12-07-031-ticket-compra/02-ticket-anulado-130-sacos.pdf) |

## Aprobación

El usuario aprobó el ticket el 7 de diciembre de 2026: «Sí, apruebo».

## Sin recuadros (T3135, CL-31-23)

Al ver el ticket de Miguel el usuario pidió: «que no aparesca los cuadros , que se a mas de manera natural». Debajo de la cabecera ya no hay recuadros:

- los cuatro datos van en columnas sobre el blanco, con una línea fina debajo;
- cada lote lleva su título en verde oscuro y el precio en verde a la derecha;
- los sacos van en filas de texto, con el número en verde y el peso en negrita;
- el subtotal va tras una línea fina;
- el líquido a pagar va en letra grande verde, tras una línea verde.

Se mantienen la cabecera, la etiqueta «COMPRA» y el aviso. Las pruebas del backend siguen en verde (79 suites, 381 pruebas).

| Qué se ve | Archivo |
| --- | --- |
| Ticket de Miguel (Demo, 30/11/2026) con los datos de la captura del usuario; los pesos por saco son de ejemplo | [03](../../img/verificacion-2026-12-07-031-ticket-compra/03-ticket-miguel-sin-recuadros.pdf) |
| Compra anulada con 130 sacos en varias páginas | [04](../../img/verificacion-2026-12-07-031-ticket-compra/04-ticket-anulado-sin-recuadros.pdf) |

El usuario aprobó el ticket sin recuadros el 7 de diciembre de 2026: «Sí, apruebo».

## Qué falta y qué no se verificó

- **Tablet.** El ticket lo genera el servidor. La tablet lo mostrará cuando el backend de esta rama esté desplegado en `manay-api.onrender.com`.
- **e2e en PostgreSQL.** [`purchase-lots.e2e-spec.ts`](../../backend/test/purchase-lots.e2e-spec.ts) descarga el PDF de una compra con lotes. No se ejecutó en local; lo ejecuta la CI.
- **Venta y devolución.** Conservan su ticket hasta que el usuario pida el mismo diseño.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.

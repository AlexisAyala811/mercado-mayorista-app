# Verificación de Anote compra y Anote venta sin cuadros · 4 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3111. Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

La hoja de compra y la de venta comparten estilos, así que el cambio vale para las dos:

- **Secciones.** Los datos, el pesaje, la tabla, el flete y la liquidación ya no van en tarjetas. Cada sección abre con su título sobre una línea fina.
- **Lotes.** Son pestañas de texto subrayadas. «Añadir lote / variedad» es un botón de texto, no un bloque verde.
- **Sacos.** Cada saco es una sola celda sobre una línea: número, peso, «kg» y «×». Solo el campo donde se escribe tiene borde. La celda del siguiente saco lleva una línea más fuerte en lugar del marco punteado.
- **Tabla de resultado.** Línea fuerte bajo el encabezado y líneas finas entre filas. Sacos, kilos e importes son cifras alineadas a la derecha, sin píldoras.
- **Totales y liquidación.** Ya no hay cajas de totales ni la caja oscura del neto. El total neto lleva una línea fuerte encima y es la cifra más grande de la hoja.
- **Se quitó** la franja «Ver cálculo consolidado» y el segundo «Guardar» del final. Queda un solo «Guardar compra» o «Guardar venta», en la franja inferior, junto al resumen «N sacos · kg · total».
- **Etiquetas** sin mayúsculas sostenidas: «Total compra», «Total kilos», «¿Quién asume el flete?».

## Pruebas

En `app/`, el 4 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 113 suites y 782 pruebas en verde. |

- [`tests/reception/purchase-sheet.test.tsx`](../../app/tests/reception/purchase-sheet.test.tsx) comprueba que la hoja ya no dibuja su propio «Guardar compra», y que la franja recibe el resumen («1 saco · 50 kg · S/ 125.00»).
- [`tests/ui/app-chrome.test.tsx`](../../app/tests/ui/app-chrome.test.tsx) comprueba que la franja muestra el resumen junto a la acción y que lo actualiza.

## Tablet

Emulador de 1280 × 800, cuenta demo de Mayorista, APK de release compilada en la rama. No se guardó ninguna compra ni venta. En la venta se usó «Carga rápida», que solo llena las casillas en la tablet.

| Qué se ve | Captura |
| --- | --- |
| Datos del proveedor sin tarjeta, lote como pestaña y sacos en una sola celda sobre una línea. | [01](../../img/verificacion-emulador-2026-12-04-031-anote/01-compra-datos-y-sacos.png) |
| Tabla de resultado con líneas y cifras alineadas; totales sin cajas; flete como sección. | [02](../../img/verificacion-emulador-2026-12-04-031-anote/02-compra-tabla-y-flete.png) |
| Liquidación con líneas y el neto bajo una línea fuerte; un solo «Guardar», en la franja. | [03](../../img/verificacion-emulador-2026-12-04-031-anote/03-compra-liquidacion.png) |
| Venta con la misma estructura. | [04](../../img/verificacion-emulador-2026-12-04-031-anote/04-venta.png) |
| Franja con «10 sacos · 500 kg · Pendiente» junto a «Guardar venta». | [05](../../img/verificacion-emulador-2026-12-04-031-anote/05-venta-franja-con-total.png) |

## Qué falta y qué no se verificó

- **Aprobación del usuario** (CL-31-04): la dio el 4 de diciembre de 2026, después de ver las capturas: «Sí, sigue con el menú».
- **Compra con sacos pesados.** No se capturó, para no crear una compra en la cuenta demo. La celda con peso y la franja con total se comprobaron en las pruebas y en la venta.
- **Celular.** No se revisó; corresponde a T3116.
- **Ventanas** (lote, cuotas, calendario): no se cambiaron.
- **No se probó** en tablet física, bajo el sol ni con lector de pantalla.

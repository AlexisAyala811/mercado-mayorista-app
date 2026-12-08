# Verificación de Anote con criterios de UX operativo · 5 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3121, decisión CL-31-09 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Marca y color.** El verde de marca pasa de `#1F3A2F` a `#16302B` en [`tokens.ts`](../../app/src/ui/tokens.ts) y en los colores fijos de las pantallas. El verde brillante (`live`, `#34D399`) queda solo para «En línea». Esto corrige los acentos vivos de CL-31-07, que vuelven al verde bosque:
  - las pestañas elegidas;
  - la tarjeta Anote del menú, con «NUEVO» en gris;
  - el botón del paso;
  - el inicio de sesión: la casilla, «¿Olvidaste tu contraseña?» y el usuario elegido.

  El menta decorativo del encabezado del menú y del panel de acceso pasa a un verde apagado, `#C7E6D8`.
- **El modo no se puede confundir.**
  - Anote compra y Anote venta se titulan «Anote». Bajo el encabezado va una franja de modo: «COMPRA» en verde bosque o «VENTA» en azul `#1E3A8A`, con su ícono.
  - El botón del paso («Guardar compra» o «Guardar venta») toma el color del modo.
  - El resumen de la barra empieza por el modo: «VENTA · 10 sacos · 1000 kg · Pendiente». Va en cifras tabulares, de 18 px y en una sola línea.
- **Lo destructivo va arriba.**
  - «Eliminar 10 sacos» pasa a la fila del lote, junto a «Quitar lote». La fila de captura de abajo queda con lo frecuente: «Añadir saco», la tara y «Carga rápida 10 × 100 kg».
  - En la compra, las casillas ya no tienen «×». Para anular un saco, se toca para corregirlo y se usa «Anular saco N» en la fila del lote, que pide confirmación como antes.
  - En la venta, la «×» de cada casilla se queda, porque solo vacía la casilla y no anula nada guardado.
- **Casillas y botones táctiles.**
  - Las casillas miden 56 px de alto, en 4 columnas en la tablet en lugar de 5. En celular siguen las 2 columnas.
  - Casillas, «Añadir saco», «Carga rápida» y la tara llevan relieve: borde de 1 px y borde inferior de 4 px. Los botones de captura miden 56 px.
  - Las secciones siguen sin cuadros.
- **Textos cortos.**
  - «Pesaje de sacos individuales (KG)» y su frase de ayuda pasan a «Sacos (kg)».
  - «0 de 10 sacos registrados» pasa a «0 de 10 sacos».
  - «+ Añadir 1 saco» pasa a «Añadir saco».
- **Íconos.** Siguen siendo los Material Symbols de la app.

## Pruebas

En `app/`, el 5 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 114 suites y 785 pruebas en verde. Incluye [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts) con la marca nueva. |

Pruebas cambiadas:

- [`tests/reception/purchase-sheet.test.tsx`](../../app/tests/reception/purchase-sheet.test.tsx) comprueba la franja «Modo compra», el resumen con «COMPRA ·» y el tono del paso. También comprueba que las casillas no tienen «Anular saco» y que «Anular saco 1» aparece al corregir el saco, desactivado sin conexión.
- [`tests/sales/sale-sheet.test.tsx`](../../app/tests/sales/sale-sheet.test.tsx) usa el contador corto.

## Tablet y celular

Se usó la APK de release compilada en la rama y la cuenta demo de Mayorista. No se guardó ninguna compra ni venta: la carga rápida de la venta solo llena casillas en la tablet. El celular se simuló con `wm size 1080x2400` y `wm density 420`, y después se volvió a 1280 × 800.

| Qué se ve | Captura |
| --- | --- |
| Anote compra: franja «COMPRA», casillas de 56 px en 4 columnas | [01](../../img/verificacion-emulador-2026-12-05-031-anote-ux/01-tablet-compra.png) |
| Anote compra: fila de captura con relieve | [02](../../img/verificacion-emulador-2026-12-05-031-anote-ux/02-tablet-compra-captura.png) |
| Anote venta: franja y «Guardar venta» en azul | [03](../../img/verificacion-emulador-2026-12-05-031-anote-ux/03-tablet-venta.png) |
| Venta cargada: «Eliminar 10 sacos» arriba y «VENTA · 10 sacos · 1000 kg» abajo | [04](../../img/verificacion-emulador-2026-12-05-031-anote-ux/04-tablet-venta-cargada.png) |
| Anote compra en celular | [05](../../img/verificacion-emulador-2026-12-05-031-anote-ux/05-celular-compra.png) |
| Casillas en celular | [06](../../img/verificacion-emulador-2026-12-05-031-anote-ux/06-celular-casillas.png) |

## Qué falta y qué no se verificó

- **La fila de captura quedó más abajo.** Con la franja de modo y las casillas más altas, en la tablet de 800 px hay que desplazarse para llegar a «Añadir saco» y «Carga rápida». El teclado del peso y «Guardar compra» siguen a mano.
- **«Anular saco» de la compra no se vio en la tablet.** Para verlo hay que tener sacos guardados, y no se crearon datos en la cuenta demo. Lo cubren las pruebas automáticas.
- **El selector Compra / Venta del menú sigue en verde** en los dos modos; el azul de la venta solo está dentro de Anote.
- **No se probó** con guantes, bajo el sol, en un celular real ni con lector de pantalla.
- **Aprobación del usuario.** El usuario la aprobó el 5 de diciembre de 2026: «Sí, apruebo».

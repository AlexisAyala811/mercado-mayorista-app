# Verificación de colores vivos · 6 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3125, decisión CL-31-13 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

El usuario pidió que toda la app tuviera los colores vivos de su imagen de Anote. Se tomaron dos colores de esa imagen, el menta y el lavanda, y se añadieron a [`tokens.ts`](../../app/src/ui/tokens.ts):

| Nombre | Color | Uso |
| --- | --- | --- |
| `mint` | `#D1FAE5` | Acciones secundarias y lo elegido (`brandMuted` también pasa a este color) |
| `mintStrong` | `#A7F3D0` | Franja menta más intensa |
| `mintLine` | `#6EE7B7` | Borde de lo que va en menta |
| `mintInk` | `#065F46` | Texto sobre menta |
| `vividLine` | `#059669` | Subrayado de la pestaña elegida |
| `tint` | `#EEF2FF` | Paneles y banda alterna de las tablas (`band`) |
| `tintStrong` | `#E0E7FF` | Celdas de saco y fondo del selector Compra/Venta |
| `tintLine` | `#C7D2FE` | Bordes sobre lavanda |

Así se reparten por la app:

- **Colores compartidos.** El borde de las tarjetas pasa a lavanda. Los acentos neutros `sky` y `teal` pasan a menta, e `indigo` y `purple` a índigo.
- **Botón secundario.** Va en menta con texto verde ([`app-button.tsx`](../../app/src/ui/components/app-button.tsx)).
- **Pestañas elegidas.** Se subrayan en verde vivo en Ver compras, Deudas, Analítica, Carros, Reportes, los contadores y los lotes de Anote.
- **Anote, como la imagen.**
  - Los sacos van en un panel lavanda, con las celdas en lavanda más fuerte y el número en un recuadro verde muy oscuro.
  - «Añadir saco» lleva borde punteado y «Carga rápida» va en menta.
  - El subtotal del lote va en un panel lavanda.
- **Menú.** Los íconos de los módulos van sobre menta y el selector Compra/Venta sobre lavanda.
- **Otros grises fijos que pasan a lavanda.** La cápsula de la barra inferior, los campos de los diálogos de lote y de cuotas, las fichas de Reportes y los bordes del comprobante.

El botón principal (Guardar, Abonar) sigue en el verde oscuro de la marca, y Venta sigue en azul.

## Pruebas

En `app/`, el 6 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 115 suites y 796 pruebas en verde. |

[`contrast.test.ts`](../../app/tests/ui/contrast.test.ts) comprueba los pares nuevos con AA: el texto menta sobre menta y sobre la franja menta, el texto sobre lavanda y sobre las celdas, y las cifras blancas del recuadro oscuro. Comprueba también los acentos recoloreados.

## Tablet

Se usó la APK de release compilada en la rama y la cuenta demo de Mayorista. La venta se cargó y se vació sin guardarla, y no se creó ningún dato.

| Qué se ve | Captura |
| --- | --- |
| Menú: íconos en menta y selector en lavanda | [01](../../img/verificacion-emulador-2026-12-06-031-colores-vivos/01-menu.png) |
| Anote de compra: panel de sacos, «Añadir saco» punteado, «Carga rápida» menta y subtotal en lavanda | [02](../../img/verificacion-emulador-2026-12-06-031-colores-vivos/02-anote-compra.png) |
| Anote de venta tras «Carga rápida» | [03](../../img/verificacion-emulador-2026-12-06-031-colores-vivos/03-anote-venta-carga-rapida.png) |
| Ver compras: bandas lavanda y pestaña subrayada en verde | [04](../../img/verificacion-emulador-2026-12-06-031-colores-vivos/04-ver-compras.png) |
| Deudas | [05](../../img/verificacion-emulador-2026-12-06-031-colores-vivos/05-deudas.png) |

## Qué falta y qué no se verificó

- **El resto de pantallas.** Las 19 rutas reciben los colores compartidos, pero solo se miraron las cinco de arriba. Analítica, Reportes, Carros, Comprobantes y los diálogos no se vieron en pantalla.
- **Franja «Ver cálculo consolidado».** La franja menta de la imagen no existe en la app y no se añadió; el color `mintStrong` queda listo para ella.
- **Sol directo y celular.** No se probó bajo el sol ni en tamaño de celular.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** El usuario la aprobó el 7 de diciembre de 2026: «Sí, apruebo». La tarea queda abierta hasta revisar en pantalla las demás rutas.

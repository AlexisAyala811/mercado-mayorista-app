# Verificación de celdas compactas y carga rápida al instante · 6 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3124, decisión CL-31-12 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Celdas como la segunda imagen del usuario.** Cambian en compra y en venta:

  | | Antes | Ahora |
  | --- | --- | --- |
  | Alto de la celda | 56 px, más un relieve de 4 px | 48 px, sin relieve |
  | Alto de la fila | 68 px | 56 px |
  | Celdas por fila en la tablet | 4, cada una de un cuarto del ancho | 6, de unos 195 px; 4 en una tablet angosta y 2 en celular |
  | Fondo | Blanco | Gris azulado claro |
  | Número | Texto gris | Recuadro oscuro con cifras blancas: verde en compra, azul en venta; gris si la celda está vacía |
  | Peso | Suelto en la celda | En una casilla blanca de 76 px a la derecha, seguida de «kg» |

  La «×» sigue donde ya estaba: en la celda del próximo saco y en la corrección de compra, y en todas las celdas de venta. Un saco de compra ya guardado se anula con su motivo desde «Anular saco N» (CL-31-09), por eso no lleva «×».
- **Carga rápida al instante.**
  - **Compra.** Al pulsarla, [`purchase-flow-screen.tsx`](../../app/src/features/reception/screens/purchase-flow-screen.tsx) avisa cuántos sacos tendrá el lote al terminar (`quickLoadUntil`). [`purchase-sheet.tsx`](../../app/src/features/reception/screens/purchase-sheet.tsx) dibuja de inmediato las celdas que faltan, con 100 kg. El servidor guarda los sacos uno por uno, porque no hay una operación para varios a la vez, y cada saco guardado ocupa el lugar de una celda pendiente. El lector de pantalla anuncia la celda pendiente como «Saco N: guardando 100 kilos». Si un saco falla, las pendientes desaparecen y queda el error.
  - **Venta.** La carga ya era local; con las celdas nuevas, los 10 sacos aparecen juntos.

## Pruebas

En `app/`, el 6 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 115 suites y 791 pruebas en verde. |

En [`purchase-sheet.test.tsx`](../../app/tests/reception/purchase-sheet.test.tsx), la prueba de la cuadrícula comprueba 6 columnas a 1280 px, 4 a 900 px y 2 en celular. La prueba nueva cubre la carga rápida de compra:

- Con 3 sacos y la carga en curso, se dibujan de una vez los sacos 4 a 13, y sin la celda de escribir.
- A mitad de la carga quedan pendientes solo los que faltan.
- Al terminar vuelve la celda del próximo saco.

## Tablet

Se usó la APK de release compilada en la rama y la cuenta demo de Mayorista. La venta se cargó y se vació sin guardarla. En compra no se pulsó la carga rápida, porque habría creado una recepción en la cuenta demo.

| Qué se ve | Captura |
| --- | --- |
| Venta con las 10 celdas vacías | [01](../../img/verificacion-emulador-2026-12-06-031-celdas/01-venta-antes.png) |
| Venta justo después de «Carga rápida»: 10 × 100 kg a la vez | [02](../../img/verificacion-emulador-2026-12-06-031-celdas/02-venta-carga-rapida.png) |
| Compra: la celda del próximo saco y las vacías | [03](../../img/verificacion-emulador-2026-12-06-031-celdas/03-compra.png) |

## Qué falta y qué no se verificó

- **Carga rápida de compra en pantalla.** No se vio, para no crear datos en la cuenta demo; la cubre la prueba. Tampoco se vio un saco de compra guardado con su número en verde.
- **Celular.** No se revisó; ahí la cuadrícula tiene 2 columnas y oculta «kg».
- **Guantes.** Con 48 px la celda queda en el mínimo de toque de Android; no se probó con guantes ni en cancha.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** El usuario aprobó la primera versión, de 4 celdas anchas por fila, y luego dijo «no ha cambiado nada sigue los mismo». Las capturas de arriba son de la versión de 6 celdas angostas, que el usuario aprobó el 6 de diciembre de 2026: «Sí, apruebo». La tarea queda abierta hasta ver en pantalla la carga rápida de compra.

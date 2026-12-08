# Verificación del texto al centro de la franja de Anote · 7 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3132, decisión CL-31-20 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

[`purchase-sheet.tsx`](../../app/src/features/reception/screens/purchase-sheet.tsx) (`ModeStrip`, compartida con la venta) pone al centro de la franja de modo:

- «Compramos papa al productor» en la compra;
- «Vendemos papa al cliente» en la venta.

El texto va del mismo tamaño que «COMPRA» o «VENTA» (18 px), en blanco suave (`onDeepMuted`). En un celular va a la derecha, en una sola línea.

## Pruebas

En `app/`, el 7 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 115 suites y 805 pruebas en verde; después se añadieron dos pares a `contrast.test.ts`, que pasa con 41 pruebas. |

- [`purchase-sheet.test.tsx`](../../app/tests/reception/purchase-sheet.test.tsx) comprueba el texto de la compra.
- [`sale-sheet.test.tsx`](../../app/tests/sales/sale-sheet.test.tsx) comprueba el texto de la venta.
- [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts) comprueba con AA el texto sobre el verde y sobre el azul.

## Tablet

Se usó la APK de release compilada en la rama. Solo se abrió Anote; no se guardó nada.

| Qué se ve | Captura |
| --- | --- |
| Anote compra: «Compramos papa al productor» al centro | [01](../../img/verificacion-emulador-2026-12-07-031-franja-texto/01-anote-compra.png) |
| Anote venta: «Vendemos papa al cliente» al centro | [02](../../img/verificacion-emulador-2026-12-07-031-franja-texto/02-anote-venta.png) |

## Qué falta y qué no se verificó

- **Celular.** No se revisó la franja en tamaño de celular.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** Está pendiente.

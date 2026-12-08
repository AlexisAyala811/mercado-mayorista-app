# Verificación de lotes de la misma variedad con varias calidades · 7 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3133, decisión CL-31-21 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué pasaba

En Anote compra cada pestaña era una variedad. Si se añadía una variedad que ya estaba, aunque tuviera otra calidad, no se creaba un lote nuevo: solo cambiaba la calidad del lote que ya había. Además, «Añadir lote / variedad» se bloqueaba después del primer saco.

## Qué cambió

Solo en la app; el servidor ya guardaba la calidad de cada saco y liquidaba por variedad y calidad.

- **Un lote por variedad y calidad.** En [`purchase-flow-screen.tsx`](../../app/src/features/reception/screens/purchase-flow-screen.tsx), las pestañas salen de:
  - los lotes elegidos;
  - los grupos de sacos;
  - las variedades de la compra que no tienen ninguno de los dos.
  
  Se ordenan y llevan letra como los lotes de la liquidación (`groupPurchaseLots`).
- **Sin repetir.** Un lote con la misma variedad y calidad que otro se rechaza con el aviso «Ya hay un lote con esa variedad y calidad; elige otra calidad para añadir otro lote.». El ✎ tampoco deja convertir un lote en otro que ya existe.
- **Después del primer saco.**
  - Se puede añadir un lote de otra calidad de las variedades de la compra; el diálogo solo ofrece esas variedades.
  - Una variedad nueva se rechaza, porque el servidor fija las variedades al crear la recepción.
  - Se puede quitar un lote sin sacos de una variedad que tiene otro lote.
- **Carga rápida y «Eliminar rápido»** trabajan sobre el lote activo, ya no sobre toda la variedad.
- **La hoja.**
  - [`purchase-sheet.tsx`](../../app/src/features/reception/screens/purchase-sheet.tsx) separa los sacos y las filas de la tabla por la clave del lote (variedad y calidad).
  - La pestaña y la fila «Sin sacos» dicen «Blanca · Primera».
  - «Ir al saco N.°» salta a la pestaña de ese lote.

## Pruebas

En `app/`, el 7 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 115 suites y 810 pruebas en verde. |

[`purchase-sheet-flow.test.tsx`](../../app/tests/reception/purchase-sheet-flow.test.tsx) comprueba:

- dos lotes de la misma variedad con calidades distintas;
- el aviso al repetir un lote;
- el cambio de pestaña con su calidad, y quitar un lote sin sacos;
- que después del primer saco se añade otra calidad, pero no una variedad nueva;
- que «Añadir lote» sigue disponible después del primer saco.

[`purchase-sheet.test.tsx`](../../app/tests/reception/purchase-sheet.test.tsx) comprueba que cada lote de la misma variedad muestra solo sus sacos y que «Ir al saco» salta al lote correcto.

## Tablet

Se usó la APK de release compilada en la rama. Se armaron los lotes sin pesar ni guardar nada.

| Qué se ve | Captura |
| --- | --- |
| Nuevo lote: Blanca con calidad Primera, con «Blanca · Segunda» ya creado | [01](../../img/verificacion-emulador-2026-12-07-031-lotes-calidad/01-nuevo-lote-blanca-primera.png) |
| Dos lotes de Blanca: «A Blanca · Primera» y «B Blanca · Segunda» | [02](../../img/verificacion-emulador-2026-12-07-031-lotes-calidad/02-dos-lotes-blanca.png) |
| La tabla con una fila por lote | [03](../../img/verificacion-emulador-2026-12-07-031-lotes-calidad/03-tabla-lotes.png) |

## Qué falta y qué no se verificó

- **Pesar y guardar.** No se guardó en la tablet una compra con dos calidades de la misma variedad, para no crear datos en la cuenta de demostración. Lo cubren las pruebas automáticas.
- **Datos conservados en la sesión.** Si se sale de Anote antes del primer saco, se recuperan las variedades, pero no los lotes extra de otra calidad.
- **Borrador del usuario.** Al instalar la APK se perdió el borrador sin guardar de «Mateo Cuba» (lotes Blanca · Segunda y Canchán, sin sacos), porque solo vivía en la memoria de la app.
- **Celular.** No se revisó en tamaño de celular.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** Aprobado el 7 de diciembre de 2026: «Sí, apruebo».

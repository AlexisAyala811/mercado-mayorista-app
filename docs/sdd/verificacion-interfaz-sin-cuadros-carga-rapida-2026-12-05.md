# Verificación de la carga rápida a 100 kg y la eliminación rápida · 5 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3120, decisión CL-31-08 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Carga rápida.** En Anote compra y en Anote venta registra 10 sacos de **100 kg** en lugar de 50 kg. El texto dice «+ Carga rápida (10 sacos a 100 kg)».
- **Eliminación rápida.** Al lado aparece «− Eliminar rápido (10 sacos)», en rojo. Si el lote tiene menos de 10 sacos, muestra cuántos quedan.
  - **En la compra**, los sacos ya están guardados en el servidor y no se borran. El botón anula los 10 últimos sacos del lote activo, del más nuevo al más viejo, cada uno con el motivo «Saco retirado al pesar la compra». Antes pide confirmación («¿Anular los últimos 10 sacos?») y dice qué números de saco se anulan. Si una anulación falla, las demás no se envían. El botón aparece solo donde se puede anular con la «×» de cada saco: con conexión, la compra en pesaje y los sacos ya sincronizados.
  - **En la venta**, los pesos todavía no se guardan. El botón vacía las 10 últimas casillas con peso y quita las casillas vacías que sobran después de las diez primeras. No pide confirmación: lo que se vacía se puede volver a cargar.
- La anulación de un saco con la «×» y la eliminación rápida usan la misma función: `voidSacks` en [`purchase-flow-screen.tsx`](../../app/src/features/reception/screens/purchase-flow-screen.tsx).

## Pruebas

En `app/`, el 5 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 114 suites y 785 pruebas en verde. |

Pruebas nuevas o cambiadas:

- [`tests/reception/purchase-sheet-flow.test.tsx`](../../app/tests/reception/purchase-sheet-flow.test.tsx) comprueba dos cosas:
  - La carga rápida envía 10 sacos de 100 kg.
  - «Eliminar rápido» pide confirmación antes de enviar nada y después anula el saco con su motivo.
- [`tests/reception/purchase-sheet.test.tsx`](../../app/tests/reception/purchase-sheet.test.tsx) comprueba que el botón no aparece si no se puede anular y que, cuando aparece, muestra el número de sacos.
- [`tests/sales/sale-sheet.test.tsx`](../../app/tests/sales/sale-sheet.test.tsx) carga 12 casillas a 100 kg, elimina rápido y vuelven a quedar 10 casillas con 2 sacos.

## Tablet

Se usó la APK de release compilada en la rama y la cuenta demo de Mayorista. No se creó ninguna compra ni venta: en la venta, los pesos solo se cargaron en la tablet y no se guardaron.

| Qué se ve | Captura |
| --- | --- |
| Anote compra con «+ Carga rápida (10 sacos a 100 kg)» | [01](../../img/verificacion-emulador-2026-12-05-031-carga-rapida/01-compra.png) |
| Anote venta antes de cargar | [02](../../img/verificacion-emulador-2026-12-05-031-carga-rapida/02-venta.png) |
| Venta con 10 sacos de 100 kg y «− Eliminar rápido (10 sacos)» | [03](../../img/verificacion-emulador-2026-12-05-031-carga-rapida/03-venta-cargada.png) |
| Venta después de «Eliminar rápido» | [04](../../img/verificacion-emulador-2026-12-05-031-carga-rapida/04-venta-eliminada.png) |

## Qué falta y qué no se verificó

- **Eliminación rápida de la compra en la tablet.** Para verla hay que registrar sacos en el servidor, y no se crearon datos en la cuenta demo. Solo la cubren las pruebas.
- **Aprobación del usuario.** El usuario la aprobó el 5 de diciembre de 2026: «Sí, apruébalas».

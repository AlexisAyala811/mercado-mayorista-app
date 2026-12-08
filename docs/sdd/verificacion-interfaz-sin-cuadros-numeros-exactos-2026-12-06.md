# Verificación de números exactos · 6 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3123, decisión CL-31-11 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

El usuario pidió números exactos en todo el proyecto. Ya no se agregan decimales de relleno, pero los céntimos reales se siguen mostrando:

| Antes | Ahora |
| --- | --- |
| S/ 1,565.00 | S/ 1,565 |
| S/ 0.00 | S/ 0 |
| S/ 148.75 | S/ 148.75 (sin cambio: son céntimos reales) |
| 316.000 kg | 316 kg |
| Abono propuesto «200.00» | «200» |

- **App.**
  - [`formatMoney`](../../app/src/domain/reception/reception.ts) omite «.00».
  - La nueva función `centsToMoneyInput` escribe el monto que se propone en un campo. La usan el [diálogo de abono](../../app/src/features/history/account-payment-dialog.tsx) y la [cuota restante](../../app/src/domain/shared/installments.ts).
  - La [pizarra de precios](../../app/src/domain/analytics/price-board.ts) aplica la misma regla.
  - Los «S/ 0.00» que estaban escritos a mano en la hoja de compra y en la de venta pasan a «S/ 0».
  - Los campos de dinero muestran «0» como ejemplo, no «0.00».
- **Servidor.**
  - [`formatMoney`](../../backend/src/modules/documents/pdf-receipt.renderer.ts) de los documentos omite «.00».
  - La nueva función `exactDecimal` quita los ceros de relleno de los pesos en los [tickets](../../backend/src/modules/documents/receipts.service.ts) y en los [reportes](../../backend/src/modules/reports-and-analytics/reports/report-export.ts).

El dinero sigue en céntimos (`bigint`) y los pesos con 3 decimales. La API devuelve los mismos valores; solo cambia lo que se muestra.

## Pruebas

El 6 de diciembre de 2026:

| Dónde | Comando | Resultado |
| --- | --- | --- |
| `app/` | `npm run typecheck` | Sin errores. |
| `app/` | `npm run lint` | Sin avisos. |
| `app/` | `npm test -- --runInBand` | 115 suites y 789 pruebas en verde. |
| `backend/` | `npx tsc --noEmit --incremental false` | Sin errores. |
| `backend/` | `npm run lint` | Sin errores. Quedan avisos que ya estaban, en archivos que no cambian. |
| `backend/` | `npm test` | 78 suites y 375 pruebas en verde. |
| `backend/` | `npm run build` | Sin errores. |
| `backend/` | `npm audit --omit=dev --audit-level=high` | Sin vulnerabilidades altas. Hay 7 moderadas que ya estaban. |

Pruebas nuevas:

- [`reception-domain.test.ts`](../../app/tests/reception/reception-domain.test.ts) comprueba que `formatMoney` omite «.00» y conserva los céntimos reales, y que `centsToMoneyInput` vuelve a dar los mismos céntimos.
- [`pdf-receipt.renderer.spec.ts`](../../backend/src/modules/documents/pdf-receipt.renderer.spec.ts) prueba `formatMoney` y `exactDecimal`.

Además, las pruebas que esperaban «.00» se actualizaron al formato exacto.

## Tablet

Se usó la APK de release compilada en la rama y la cuenta demo de Mayorista. Se abrió el diálogo de abono y se canceló, sin registrar nada.

| Qué se ve | Captura |
| --- | --- |
| Menú: «Hoy: S/ 0» y «Por pagar: S/ 583.90» | [01](../../img/verificacion-emulador-2026-12-06-031-numeros-exactos/01-menu.png) |
| Ver compras: «S/ 1,565», «S/ 380» y «316 kg» | [02](../../img/verificacion-emulador-2026-12-06-031-numeros-exactos/02-ver-compras.png) |
| Deudas: «S/ 0» abonado este mes, «S/ 50» y «S/ 148.75» | [03](../../img/verificacion-emulador-2026-12-06-031-numeros-exactos/03-deudas.png) |
| «Abonar / Liquidar deuda» con «197.60» propuesto, porque son céntimos reales | [04](../../img/verificacion-emulador-2026-12-06-031-numeros-exactos/04-abono.png) |

## Qué falta y qué no se verificó

- **PDF.** Se generó un comprobante de muestra con el renderizador compilado, pero no se revisó a ojo: el visor del panel no captura archivos locales. Las cifras del PDF salen de `formatMoney` y `exactDecimal`, que tienen pruebas.
- **Monto entero en el diálogo de abono.** No se vio en pantalla: ninguna cuenta de la demo tiene un saldo entero pendiente. Lo cubre la prueba de [`account-payment.test.tsx`](../../app/tests/history/account-payment.test.tsx) («1464»).
- **Porcentajes.** Siguen con un decimal, por ejemplo «(100.0%)» en Reportes. No forman parte de lo que se pidió; queda por decidir.
- **Celular, Anote y Excel.** No se revisaron en pantalla.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** Está pendiente.

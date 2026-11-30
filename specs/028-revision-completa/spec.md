# Especificación 028: Correcciones de la revisión completa

**Estado:** aprobada por el usuario el 30 de noviembre de 2026 («comprueba todo, todo… para que la persona que descargue en el GitHub no tenga fallas en nada de las funcionalidades»)
**Origen:** revisión manual de todos los módulos con la APK `v1.0.1` en el emulador de tablet y la cuenta de demostración en Render (30 de noviembre de 2026). Funcionaron de punta a punta: compra con pesaje y crédito, venta, abonos, cobros, estado de cuenta, filtros, calendario, tickets PDF, analítica, costos, comprobantes, mensajería, Encargados, carros y deudas. Se encontraron siete fallas.

## Fallas y corrección

| # | Dónde | Falla | Corrección |
| --- | --- | --- | --- |
| 1 | Toda la app | Con el servidor gratuito dormido, la primera acción fallaba a los 12 s con «No se pudo conectar». | Si el primer intento agota sus 12 s, la app reintenta una vez esperando hasta 50 s. Las escrituras llevan `clientOperationId`, así que repetir no duplica. |
| 2 | Detalle de venta anulada | El motivo de la anulación no se veía; había un campo vacío para escribir. | El servidor devuelve `voidReason` desde el evento de auditoría y la app lo muestra como texto. |
| 3 | Reportes de compras por variedad (pantalla, PDF y Excel) | Todas las variedades decían «Sin liquidar», sin precio ni total. | El total por variedad sale de los lotes de la liquidación (`purchase_settlement_lots`); solo una liquidación sin lotes usa los sacos sin importe. |
| 4 | Reportes | «Exportar PDF / Excel» abría el panel al final de la pantalla, lejos del botón. | El panel aparece debajo del encabezado y el botón cambia a «Ocultar exportación». |
| 5 | Reportes y Mensajería, avisos de vencimiento | Mostraban códigos internos de cuenta y cuota, y «Vencimiento no disponible». | El servidor devuelve la fecha como `aaaa-mm-dd` y el nombre del proveedor o comprador; la app muestra nombre, referencia corta y vencimiento. |
| 6 | Auditoría | Acciones en inglés técnico y responsable como código. | Etiquetas en español (`Venta: anulado`, `Cuenta: cobro registrado`) y el usuario responsable. |
| 7 | Confirmar cobro o pago | Referencia de la cuenta como UUID completo. | Referencia corta, `#E2629C90`, igual que en las listas. |

## Observaciones que no se corrigen ahora

- Al volver al menú desde una venta, el menú vuelve al lado Compra.
- Después de registrar un cobro, el campo de importe vuelve a enfocarse y abre el teclado.
- El gráfico diario de compras agrupa por fecha de liquidación, no por fecha de acopio (es el criterio actual de los reportes).

## Criterios de aceptación

1. Con el servidor dormido, iniciar sesión o abrir una pantalla funciona sin que el usuario reintente (prueba de `api-client`).
2. El detalle de una venta anulada muestra «Motivo de la anulación: …».
3. El reporte de compras por variedad muestra el total liquidado de cada variedad.
4. Los avisos muestran nombre y vencimiento `dd/mm/aaaa`, sin códigos internos.
5. La auditoría muestra acciones en español y el usuario responsable.
6. Pasan `typecheck`, `lint` y pruebas de la app; `tsc`, `lint`, pruebas unitarias y e2e del backend.

## Documentos afectados

`app/src/services/api/api-client.ts`, `app/src/features/sales/screens/sales-history-screen.tsx`, `app/src/features/reports/screens/reports-screen.tsx`, `app/src/features/messaging/messaging-screen.tsx`, `app/src/features/administration/screens/audit-screen.tsx`, `app/src/domain/audit/audit-labels.ts`, `app/src/features/accounts/screens/accounts-screen.tsx`; `backend/src/modules/reports-and-analytics/reports/report-export-data.ts`, `reports.service.ts`, `backend/src/modules/sales/sales.service.ts`, `backend/src/shared/audit/audit.service.ts`; pruebas y el índice de specs.

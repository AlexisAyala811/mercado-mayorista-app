# Plan 028: Correcciones de la revisión completa

**Especificación:** [spec 028](spec.md) · **Fecha:** 30 de noviembre de 2026

## Enfoque

- **Servidor dormido (1).** `apiRequest` hace un primer intento de 12 s; si solo lo cortó su propio temporizador, reintenta una vez con 50 s. Una cancelación del llamador o un error de red no se reintentan.
- **Motivo de anulación (2).** `SalesService.get` lee `details->>'reason'` del último evento `sale.voided` y lo devuelve como `sale.voidReason`; la pantalla lo muestra como texto cuando la venta está anulada.
- **Variedades en compras (3).** En `loadReportExport`, las líneas de compra salen de `purchase_settlement_lots` (sacos, kilos e importe por variedad); una liquidación sin lotes usa sus sacos con importe nulo. Afecta pantalla, PDF y Excel, que comparten la consulta.
- **Exportar (4).** `ReportDownloads` se dibuja debajo del encabezado y el botón alterna «Exportar» u «Ocultar exportación».
- **Avisos (5).** Las consultas de `overdueAccounts` y `alerts` devuelven `to_char(i.due_on, 'YYYY-MM-DD')` y `COALESCE(proveedor, comprador)` como `counterpartyName`; Reportes y Mensajería muestran nombre y referencia corta.
- **Auditoría (6).** `AuditService.list` agrega `actorUsername`; la app traduce la acción con `auditActionLabel`.
- **Referencia corta (7).** Las confirmaciones de cobro y pago usan `#` y los 8 primeros caracteres.

## Verificación

- Pruebas nuevas: `api-client.test.ts` (reintento), `audit-labels.test.ts`, `reports-without-inventory.test.tsx` (avisos) y `review-fixes.e2e-spec.ts` (variedad, avisos, motivo y responsable en PostgreSQL).
- Suites completas de app y backend, y revisión en el emulador de tablet contra Render.

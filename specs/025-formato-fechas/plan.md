# Plan 025: Fechas en formato día/mes/año

**Especificación:** [spec 025](spec.md) · **Fecha:** 28 de noviembre de 2026

## Enfoque

Todo el formato vive en `app/src/domain/shared/date.ts`:

| Función | Para qué | Ejemplo |
| --- | --- | --- |
| `formatCivilDate` | Fecha civil ISO que manda el servidor | `2026-11-28` → `28/11/2026` |
| `formatInstantDate` | Instante (`createdAt`, `occurredAt`) en hora de Lima | `2026-11-29T00:37Z` → `28/11/2026` |
| `formatInstantDateTime` | Instante con hora, en 24 horas | → `28/11/2026 19:37` |
| `parseDateInput` | Lo que escribe el usuario | `5/3/2026` → `2026-03-05`; `31/02/2026` → `null` |

Las fechas con zona distinta de Lima (analítica) pasan su zona como segundo argumento. El texto se arma con `formatToParts`, sin depender del idioma del teléfono (CL-25-02).

## Pantallas

- **Solo muestran fechas:** cuentas y estado de cuenta, administración y auditoría, analítica, historial de compras y ventas, costos logísticos, comerciantes, mensajería, comprobantes, recepción, reportes, ventas, cola de sincronización y el aviso de catálogos guardados. Se cambia el texto al mostrar; los datos y los valores de las pruebas de servicios siguen en ISO.
- **Campos escritos con estado propio** (reportes, auditoría, mensajería, analítica, costos logísticos): el estado guarda lo escrito (`dd/mm/aaaa`) y se convierte con `parseDateInput` justo antes de validar y llamar a la API.
- **Campos escritos que comparten estado con el calendario** (fecha de recepción, cuotas de compra y de venta): el estado sigue en ISO, el campo muestra `formatCivilDate(valor)` y, al escribir, guarda la fecha ISO cuando ya es válida o el texto parcial mientras se escribe.
- **Calendario (`DateDialog`):** no cambia; las fechas que elige se muestran con `formatCivilDate`.

## Backend

`receiptDisplayDate` en `receipt-date.ts` imprime la fecha del comprobante PDF como `dd/mm/aaaa`. No cambia la versión de origen (`date-lima-v1`): los comprobantes ya guardados se siguen entregando tal cual (CL-25-03).

## Verificación

- Pruebas unitarias de las funciones de fecha y de las pantallas afectadas.
- `npm run typecheck`, `npm run lint` y `npm test -- --runInBand` en la app; `tsc`, `lint`, pruebas y `build` en el backend.
- Comprobante PDF de muestra generado con el renderizador compilado.
- Revisión en el emulador con la APK local de la rama.

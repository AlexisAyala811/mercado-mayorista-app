# Verificación · Corregir compra y venta en Anote (spec 031, CL-31-24)

Fecha: 7 de diciembre de 2026. Rama `feat/031-interfaz-sin-cuadros`.

## Pedido y decisión

El usuario pidió: «al momento de editar una compra y una venta, se debe mostrar la interfaz/pantalla la misma que en la pantalla de un anote», y eligió «Todo, reemplazando el registro (Recomendado)» ([CL-31-24](aclaraciones-interfaz-sin-cuadros-2026-12-01.md)).

## Qué cambió

- **Backend.**
  - `POST /sales/:id/replace` y `POST /purchases/:id/replace` (solo Mayorista) anulan el registro original con motivo y registran el corregido en una sola transacción.
  - Cada reemplazo queda en la auditoría como `sale.replaced` o `purchase.replaced`.
  - La venta corregida conserva la fecha de la original.
  - La compra corregida rehace en esa misma transacción la recepción, los sacos, el cierre del pesaje y la liquidación.
  - Un reintento con los mismos códigos devuelve el mismo resultado; si un código se reutiliza con otros datos, la respuesta es 409.
- **App.**
  - En «Ver ventas» y «Ver compras», el ✎ abre Anote venta o Anote compra con el registro cargado. Solo lo ve el Mayorista.
  - En Anote compra, los sacos se añaden, corrigen o quitan solo en la tablet; al quitar uno, los demás se numeran de nuevo.
  - Al guardar se pide un motivo obligatorio y se envía una sola operación a la cola (`sale.replace` o `purchase.replace`).
  - El detalle de una compra o venta liquidada se abre ahora desde 🗑; el de una recepción sin liquidar, desde «Ver detalle».

## Evidencia

| Verificación | Resultado |
| --- | --- |
| Backend `npx tsc --noEmit --incremental false` | sin errores |
| Backend `npm run lint` | sin errores; solo avisos previos |
| Backend `npm test` | 79 suites, 383 pruebas en verde |
| Backend `npm run build` | correcto |
| Backend `npm audit --omit=dev --audit-level=high` | 7 moderadas previas, ninguna alta |
| e2e en PostgreSQL 17 local (clúster desechable) | 14 suites, 83 pruebas en verde, incluidas `sale-replacement` y `purchase-replacement` |
| App `npm run typecheck` y `npm run lint` | sin errores |
| App `npm test -- --runInBand` | 119 suites, 823 pruebas en verde |

Pruebas nuevas:

- `tests/sales/sale-edit.test.ts` y `tests/sales/sale-edit-flow.test.tsx` (venta);
- `tests/reception/purchase-edit.test.ts` y `tests/reception/purchase-edit-flow.test.tsx` (compra);
- `backend/test/sale-replacement.e2e-spec.ts` y `backend/test/purchase-replacement.e2e-spec.ts`.

Las pruebas de `sales-history` y `purchase-detail-lots` abren ahora el detalle desde 🗑 o desde «Ver detalle», porque el ✎ ya no lo abre. La e2e de migraciones espera como última `OptionalReceptionDriver1796601600032`.

## Aprobación

El 7 de diciembre de 2026, tras revisar el resumen de la corrección, el usuario respondió: «Sí, apruebo».

## No verificado

- La tablet: los endpoints de reemplazo solo existen cuando el backend esté desplegado; el publicado todavía no los tiene.
- Las pantallas a ojo en el emulador.

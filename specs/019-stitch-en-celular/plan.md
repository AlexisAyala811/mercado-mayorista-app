# Plan 019: Diseño Stitch también en el celular

**Especificación:** [spec 019](spec.md) · **Plan escrito el 1 de diciembre de 2026** a partir de lo implementado el 20 de noviembre de 2026.

## Enfoque

Solo presentación. Compra y venta usan siempre la hoja de Stitch (`PurchaseSheet` y `SaleSheet`) en todos los anchos, y por debajo de 760 px la hoja se apila en una columna. No cambian reglas de negocio, API, cola sin conexión ni cálculos.

| Pieza | Archivo | Papel |
| --- | --- | --- |
| Compra | `app/src/features/reception/screens/purchase-flow-screen.tsx` | Siempre la hoja (`sheet = true`) |
| Venta | `app/src/features/sales/screens/sale-flow-screen.tsx` | Siempre la hoja |
| Columnas | `useSheetColumns` | 2 columnas de sacos por debajo de 760 px (CL-19-02) |
| Apilado | `useNarrowSheet()` | Apila pestañas, cabecera del lote y cabecera de la cuadrícula; los bloques con base fija no pasan del ancho de su tarjeta |
| Tablas | `SheetTable` | Se desliza de lado dentro de su tarjeta (880 px mínimo) |

## Pruebas y verificación

- `app/tests/reception/purchase-sheet-guards.test.tsx` (30 pruebas) y `app/tests/sales/sale-sheet-guards.test.tsx` (9 pruebas) cubren lo que el asistente anterior probaba.
- Se retiraron `purchase-settlement-flow.test.tsx` y `sale-flow.test.tsx`; la tarea T1903 lista lo que no se trasladó y por qué.
- Revisión en el emulador a 412 px y 1080 × 2400, y a 1280 px, contra la API local.

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| En React Native un elemento no se encoge si no se le indica; el resumen se salía de su tarjeta | Corregido tras la segunda prueba en el celular del usuario (T1904) |
| Quitar el asistente antiguo sin poder volver atrás | Su código se conserva hasta cerrar T1904; el retiro es T1905 |

## Cambios durante la implementación

- La cuadrícula pasó de 3 a **2 columnas** por decisión del usuario (CL-19-02), al ver que la casilla del peso quedaba de 16 px.

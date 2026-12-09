# Plan 033: Pruebas unitarias y de integración

**Especificación:** [spec 033](spec.md) · **Plan escrito el 2 de diciembre de 2026.**

## Enfoque

1. Medir la cobertura unitaria y la de integración por separado y **combinarlas por sentencia**, porque cada una sola engaña.
2. Ordenar los vacíos por riesgo (acceso, dinero, documentos), no por porcentaje.
3. Escribir cada prueba en el nivel que corresponde: lo que depende de la base, la sesión o la validación HTTP va a integración; las reglas puras, a unitarias.
4. Comprobar que las pruebas nuevas de los comportamientos críticos fallan si se quita la regla.
5. Corregir los defectos hallados con el menor cambio posible.

## Piezas

| Pieza | Archivo |
| --- | --- |
| Integración: cuentas de Encargados y reemplazos | `backend/test/identity-assistants.e2e-spec.ts` |
| Integración: referencias comerciales y transportistas | `backend/test/catalog-references.e2e-spec.ts` |
| Unitarias: exportación de reportes | `backend/src/modules/reports-and-analytics/reports/report-export-render.spec.ts` |
| Corrección del cambio vacío | `backend/src/platform/common/validation/require-any-change.ts` y su prueba |
| Unitarias de la app | `app/tests/auth/session-storage.test.ts`, `app/tests/receipts/statement-sharing.test.ts`, caso nuevo en `app/tests/sales/sale-sheet.test.tsx` |
| Corrección en la app | `app/src/features/sales/screens/sale-flow-screen.tsx` |
| Mínimos de cobertura | `backend/jest.config.mjs`, `app/package.json` |

## Mínimos de cobertura

Se fijan por debajo de lo medido, para detectar un retroceso sin fallar por cambios pequeños. Backend (unitarias): líneas y sentencias 60, ramas 75, funciones 45. App: líneas 80, sentencias 74, ramas 65, funciones 65.

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| El límite de 5 inicios de sesión por minuto hace fallar una suite | Cada suite inicia sesión como máximo cinco veces |
| `main` tiene otro código y podría quedar por debajo del mínimo al integrar | Margen amplio; se revisa al integrar (T3209 de la spec 032) |
| Una corrección rompe a un cliente que enviaba cambios vacíos | Se revisaron los llamadores de la app y se corrigió el único que lo hacía |

## Alternativas descartadas

- Exigir un porcentaje alto de cobertura unitaria: los servicios con base de datos se prueban mejor en integración, y simularla toda produciría pruebas que no protegen.

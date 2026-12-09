# Tareas 033: Pruebas unitarias y de integración

**Especificación:** [spec 033](spec.md) · **Plan:** [plan 033](plan.md) · **Estado:** implementada y verificada el 2 de diciembre de 2026; queda T3309

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T3301** Medir la cobertura unitaria, la de integración y la combinada, y ordenar los vacíos por riesgo. *Evidencia:* [informe de pruebas](../../docs/sdd/informe-pruebas-2026-12-02.md).
- [x] **T3302** Integración de las cuentas de Encargados y sus reemplazos. *Evidencia:* [`identity-assistants.e2e-spec.ts`](../../backend/test/identity-assistants.e2e-spec.ts), 5 pruebas; se comprobó que fallan 2 al quitar el cierre de sesiones.
- [x] **T3303** Integración de proveedores, compradores, variedades y transportistas con la caché encendida. *Evidencia:* [`catalog-references.e2e-spec.ts`](../../backend/test/catalog-references.e2e-spec.ts), 19 pruebas y 1 omitida.
- [x] **T3304** Corregir el cambio vacío aceptado (D01). *Evidencia:* [`require-any-change.ts`](../../backend/src/platform/common/validation/require-any-change.ts) y [`require-any-change.spec.ts`](../../backend/src/platform/common/validation/require-any-change.spec.ts); la integración de catálogo falló antes de la corrección y pasa después.
- [x] **T3305** Corregir que borrar el teléfono de un comprador en la venta no lo borraba (D02). *Evidencia:* [`sale-sheet.test.tsx`](../../app/tests/sales/sale-sheet.test.tsx), que falla con el código anterior, y la comprobación del teléfono en [`catalog-references.e2e-spec.ts`](../../backend/test/catalog-references.e2e-spec.ts).
- [x] **T3306** Unitarias de la exportación de reportes. *Evidencia:* [`report-export-render.spec.ts`](../../backend/src/modules/reports-and-analytics/reports/report-export-render.spec.ts).
- [x] **T3307** Unitarias de la app para el almacenamiento de la sesión y el envío del estado de cuenta. *Evidencia:* [`session-storage.test.ts`](../../app/tests/auth/session-storage.test.ts) y [`statement-sharing.test.ts`](../../app/tests/receipts/statement-sharing.test.ts).
- [x] **T3308** Fijar mínimos de cobertura y verificar todo. *Evidencia:* [`jest.config.mjs`](../../backend/jest.config.mjs), [`app/package.json`](../../app/package.json); 399 pruebas unitarias y 113 de integración del backend y 789 de la app en verde el 2 de diciembre de 2026.
- [x] **T3309** CI de GitHub en verde con los mínimos de cobertura, tras integrar con `main` (T3209 de la spec 032). **Hecho el 8 dic 2026** en la rama `feat/auditoria-rubrica`: [backend en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48197571694) y [app en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352453), que fallan si la cobertura baja de los mínimos.

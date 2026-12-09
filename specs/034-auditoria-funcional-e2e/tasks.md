# Tareas 034: Auditoría funcional y pruebas de extremo a extremo

**Especificación:** [spec 034](spec.md) · **Plan:** [plan 034](plan.md) · **Estado:** implementada y verificada el 2 de diciembre de 2026; queda T3409

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T3401** Contrato, controles sin acción y datos fijos. *Evidencia:* [informe](../../docs/sdd/informe-funcional-e2e-2026-12-02.md).
- [x] **T3402** Entorno desechable y arranque de la API para las pruebas. *Evidencia:* [`api-server.mjs`](../../app/e2e/api-server.mjs), [`playwright.config.ts`](../../app/playwright.config.ts).
- [x] **T3403** Flujos que escriben, comprobados en la API. *Evidencia:* [`escrituras.spec.ts`](../../app/e2e/escrituras.spec.ts), [`comunicacion.spec.ts`](../../app/e2e/comunicacion.spec.ts).
- [x] **T3404** Permisos, aislamiento y validación en el servidor. *Evidencia:* [`permisos.spec.ts`](../../app/e2e/permisos.spec.ts).
- [x] **T3405** Corregir D03 y D07 (comprador en la venta). *Evidencia:* dos casos en [`sale-sheet.test.tsx`](../../app/tests/sales/sale-sheet.test.tsx), que fallaron antes de la corrección, y la venta sin conexión de `comunicacion.spec.ts`.
- [x] **T3406** Corregir D04 y D06 (flete y estiba, anulación de compra). *Evidencia:* [`cost-settlements.test.tsx`](../../app/tests/logistics/cost-settlements.test.tsx) y los flujos de `escrituras.spec.ts`.
- [x] **T3407** Corregir D05 (avisos de mensajería). *Evidencia:* [`messaging-screen.test.tsx`](../../app/tests/messaging/messaging-screen.test.tsx), [`buyer-statement.e2e-spec.ts`](../../backend/test/buyer-statement.e2e-spec.ts) y `comunicacion.spec.ts`.
- [x] **T3408** Corregir D08 (controles de menos de 48 px). *Evidencia:* [`objetivos-tactiles.spec.ts`](../../app/e2e/objetivos-tactiles.spec.ts) con datos; fallaba en venta y reportes.
- [x] **T3409** Flujo [`e2e.yml`](../../.github/workflows/e2e.yml) en verde en GitHub (T1504 de la spec 015). Escrito y reproducido en local; no se ha ejecutado en GitHub. **Hecho el 8 dic 2026** en la rama `feat/auditoria-rubrica`: [extremo a extremo en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352477).

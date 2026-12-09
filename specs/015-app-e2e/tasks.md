# Tareas 015: Pruebas end to end de la app

**Especificación:** [spec 015](spec.md) · **Estado:** implementada el 17 de noviembre de 2026; CI pendiente

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T1501** Playwright con servidor estático de `dist/` y sesión compartida. **Hecho:** `app/playwright.config.ts`, `app/e2e/serve-dist.mjs`, `app/e2e/sesion.setup.ts`.
- [x] **T1502** Seis pruebas de lectura: acceso rechazado, ruta protegida, menú, Ver compras, Reportes de compras y Carros. **Hecho:** `app/e2e/flujos.spec.ts`, [verificación](../../docs/sdd/verificacion-e2e-app-2026-11-17.md).
- [x] **T1503** Jest ignora `app/e2e/`. **Hecho:** 752 pruebas de Jest en verde.
- [x] **T1504** Trabajo de CI con PostgreSQL, API, exportación web y Playwright. Escrito el 2 de diciembre de 2026 en [`e2e.yml`](../../.github/workflows/e2e.yml) y reproducido en local; falta verlo en verde en GitHub (T3409 de la [spec 034](../034-auditoria-funcional-e2e/tasks.md)). **Hecho el 8 dic 2026** en la rama `feat/auditoria-rubrica`: [extremo a extremo en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352477).
- [x] **T1505** Flujos que escriben (compra y venta) con datos propios por prueba. **Hecho el 2 de diciembre de 2026:** [`escrituras.spec.ts`](../../app/e2e/escrituras.spec.ts), [spec 034](../034-auditoria-funcional-e2e/spec.md).
- [x] **T1506** Localizar la prueba de Jest que falló una vez en cuatro corridas completas. **Hecho el 1 de diciembre de 2026:** la que superó el límite de 5 s fue `sums the weighed sacks into each line and sends the same sale as the form`, en [`sale-sheet.test.tsx`](../../app/tests/sales/sale-sheet.test.tsx). Sola tarda 372 ms, pero es la primera de su archivo y paga la carga fría de módulos: con tres suites compitiendo por CPU (la suite completa tardó 34 s en ese archivo) pasó del límite. Se subió el límite por prueba a 20 s con `testTimeout` en [`app/package.json`](../../app/package.json). Con la app y el backend corriendo a la vez, las 114 suites y 769 pruebas de la app pasaron. No se reprodujo el fallo con el límite anterior en esa corrida.

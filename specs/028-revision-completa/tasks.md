# Tareas 028: Correcciones de la revisión completa

**Especificación:** [spec 028](spec.md) · **Plan:** [plan 028](plan.md) · **Estado:** implementada en la rama `fix/028-revision-completa` el 30 de noviembre de 2026

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T2801** Revisión manual de todos los módulos con la APK `v1.0.1` en el emulador de tablet y la cuenta demo en Render. Evidencia: [capturas del 30 nov 2026](../../img/verificacion-emulador-2026-11-30-revision/): compra a crédito con pesaje y cuota, venta, estado de cuenta, y las fallas del reporte por variedad y de los avisos.
- [x] **T2802** Reintento con espera larga cuando el servidor está dormido. Evidencia: [`api-client.ts`](../../app/src/services/api/api-client.ts), 3 pruebas nuevas en [`api-client.test.ts`](../../app/tests/auth/api-client.test.ts); en el emulador la app esperó a Render y entró sola ([captura](../../img/verificacion-emulador-2026-11-30-revision/06-servidor-dormido-espera.png)).
- [x] **T2803** Motivo de anulación, variedades de compra, avisos con nombre y fecha, y responsable en la auditoría (servidor). Evidencia: [`review-fixes.e2e-spec.ts`](../../backend/test/review-fixes.e2e-spec.ts) en PostgreSQL; suite e2e 77/77 y unitarias 370/370 el 30 nov 2026.
- [x] **T2804** Pantallas: motivo como texto, exportar junto al botón, avisos sin códigos internos, auditoría en español, referencia corta. Evidencia: [`audit-labels.test.ts`](../../app/tests/administration/audit-labels.test.ts) y [`reports-without-inventory.test.tsx`](../../app/tests/reports/reports-without-inventory.test.tsx); app 770/770, `typecheck` y `lint` sin errores; [exportar junto al botón](../../img/verificacion-emulador-2026-11-30-revision/07-exportar-junto-al-boton.png).
- [ ] **T2805** Release `v1.0.2` publicada y comprobada en el emulador contra Render (motivo, variedades, avisos y auditoría con el servidor nuevo).

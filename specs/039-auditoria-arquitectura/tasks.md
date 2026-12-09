# Tareas 039: Auditoría de arquitectura y pruebas de arquitectura

**Especificación:** [spec 039](spec.md) · **Estado:** implementada y verificada el 1 de diciembre de 2026; queda T3909 (CI y despliegue, tras fusionar)

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T3901** Derivar del código el grafo real de dependencias y contrastarlo con la documentación. *Evidencia:* [informe de la auditoría](../../docs/sdd/informe-arquitectura-2026-12-01.md).
- [x] **T3902** Quitar las dependencias muertas con el inventario retirado. *Evidencia:* `ReceiptsService`, `ReceiptsModule`, `PurchaseModule` y `SalesModule` ya no importan `retired/`; la prueba de arquitectura lo exige.
- [x] **T3903** Mover `CalculationBasis`, `PaymentMode` y `formatMoney` al núcleo común. *Evidencia:* [`calculation-basis.ts`](../../backend/src/platform/common/domain/calculation-basis.ts), [`payment-mode.ts`](../../backend/src/platform/common/domain/payment-mode.ts), [`format-money.ts`](../../backend/src/platform/common/domain/format-money.ts) y [`format-money.spec.ts`](../../backend/src/platform/common/domain/format-money.spec.ts).
- [x] **T3904** Prueba de arquitectura del backend. *Evidencia:* [`architecture.spec.ts`](../../backend/src/platform/architecture/architecture.spec.ts), 10 pruebas; se comprobó que falla al introducir una importación de código retirado, una dependencia no permitida y un ciclo, y al listar una dependencia que ya no existe.
- [x] **T3905** Prueba de capas de la app. *Evidencia:* [`layers.test.ts`](../../app/tests/architecture/layers.test.ts), 6 pruebas; se comprobó que falla al importar React Native desde el dominio y una pantalla desde un servicio.
- [x] **T3906** Actualizar modelo de datos, C4 (SVG y PNG), componentes, despliegue y rutas de código. *Evidencia:* [informe](../../docs/sdd/informe-arquitectura-2026-12-01.md), sección de documentos actualizados.
- [x] **T3907** Registrar ADR-08, ADR-09 y ADR-10. *Evidencia:* [decisiones arquitectónicas](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md).
- [x] **T3908** Verificar sin cambio de comportamiento: 80 suites y 387 pruebas unitarias y 11 suites y 88 e2e del backend; tipos, lint y 114 suites y 769 pruebas de la app. *Evidencia:* [verificación](../../docs/sdd/verificacion-arquitectura-2026-12-01.md).
- [x] **T3909** CI de GitHub en verde y despliegue en Render con `/api/v1/health/ready` en `200`, tras fusionar. **Hecho el 9 dic 2026:** [PR 55](https://github.com/AlexisAyala811/mercado-mayorista-app/pull/55) con 11 checks en verde y fusionado (merge commit 5775600); Backend · CD #34 en verde (2 min 22 s); `/api/v1/health/ready` respondió `200` con la base «up».

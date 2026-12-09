# Tareas 037: Concurrencia e idempotencia

[Especificación](spec.md) · [Plan](plan.md)

- [x] T3701 Reproducir las condiciones de carrera en el código sin cambios ([prueba](../../backend/test/concurrency.e2e-spec.ts), resultado en la [especificación](spec.md))
- [x] T3702 Comparar todos los datos del comando en los reintentos (RQ-37-01) ([prueba](../../backend/test/concurrency.e2e-spec.ts), «retries of one operation»)
- [x] T3703 `409` para identificadores de anulación o cierre usados en otro registro (RQ-37-02) ([prueba](../../backend/test/concurrency.e2e-spec.ts), identificador usado en otro registro)
- [x] T3704 Lecturas de cuentas en un solo instante (RQ-37-03) ([prueba](../../backend/src/modules/accounts/accounts-presentation.spec.ts) y [concurrente](../../backend/test/concurrency.e2e-spec.ts))
- [x] T3705 Bloqueo en ediciones de catálogo y logística, y en la revocación (RQ-37-04, RQ-37-05) ([prueba](../../backend/test/concurrency.e2e-spec.ts), «reads and edits during writes»)
- [x] T3706 Migración: índice único de caja y motivo de anulación de venta (RQ-37-06) ([migración](../../backend/src/platform/database/migrations/202612080033-concurrency-controls.ts) y prueba «the database as the last barrier»)
- [x] T3707 Cola sin conexión ante `429` y `408` (RQ-37-07) ([cola](../../app/tests/sync/sync-provider.test.tsx) y [estados](../../app/tests/sync/sync-operation.test.ts))
- [x] T3708 Simulación de varios negocios con reglas de consistencia (RQ-37-08) ([reglas](../../backend/test/support/ledger-invariants.ts), cuatro semillas, [resultados](../../docs/sdd/evidencia-concurrencia-2026-12-03/despues-corregido.txt))
- [x] T3709 Verificación sin regresiones: backend y app ([resultados](../../docs/sdd/evidencia-concurrencia-2026-12-03/despues-corregido.txt))
- [x] T3710 Informe de concurrencia y documentación ([auditoría](../../docs/sdd/auditoria-concurrencia-manay.md))
- [x] T3711 Integrar `main` y pasar la CI **Hecho el 8 dic 2026** en la rama `feat/auditoria-rubrica`: [backend en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48197571694), [app en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352453) y [extremo a extremo en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352477).
- [ ] T3712 Repetir la prueba concurrente en un entorno desplegado de ensayo

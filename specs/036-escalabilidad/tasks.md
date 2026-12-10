# Tareas 036: Escalabilidad del frontend y del backend

**Especificación:** [spec 036](spec.md) · **Plan:** [plan.md](plan.md) · **Informe:** [auditoría de escalabilidad](../../docs/sdd/auditoria-escalabilidad-manay.md)

Una tarea marcada tiene evidencia enlazada, obtenida en local el 2 y 3 de diciembre de 2026.

- [x] **T3601** Línea base de pantallas, carga y consultas. [Mediciones](../../docs/sdd/evidencia-escalabilidad-2026-12-03/)
- [x] **T3602** Orden único en los listados paginados (RQ-36-01). [Prueba de 130 cuentas](../../backend/test/multitenant-scale.e2e-spec.ts)
- [x] **T3603** Límite por sesión y techo por dirección (RQ-36-02). [Unitarias](../../backend/src/platform/common/http/rate-limit.spec.ts) · [integración](../../backend/test/rate-limit.e2e-spec.ts) · [50 tras una dirección](../../docs/sdd/evidencia-escalabilidad-2026-12-03/carga-despues-misma-ip.json)
- [x] **T3604** Cuentas filtradas, totales y caja en el servidor (RQ-36-03, RQ-36-04). [Integración](../../backend/test/multitenant-scale.e2e-spec.ts) · [pantalla](../../app/tests/accounts/accounts-screen.test.tsx) · [extremo a extremo](../../app/e2e/escala.spec.ts)
- [x] **T3605** Costos pendientes nombrados y operaciones por páginas (RQ-36-05). [Pantalla](../../app/tests/logistics/cost-settlements.test.tsx) · [extremo a extremo](../../app/e2e/escala.spec.ts)
- [x] **T3606** Filas de reportes de 100 en 100 (RQ-36-06). [Servicio](../../app/src/services/api/report-rows-api.ts) · [medición](../../docs/sdd/evidencia-escalabilidad-2026-12-03/pantallas-despues.json)
- [x] **T3607** Aislamiento y concurrencia entre negocios (RQ-36-07). [Integración](../../backend/test/multitenant-scale.e2e-spec.ts)
- [x] **T3608** Carga k6 con 10, 50, 100 y 200 usuarios, antes y después, y con dos instancias. [Guiones](../../backend/test/load/multinegocio/) · [resultados](../../docs/sdd/evidencia-escalabilidad-2026-12-03/carga-despues.json)
- [x] **T3609** Qué comparten dos instancias. [Guion](../../backend/test/load/multinegocio/dos-instancias.mjs) · [resultado](../../docs/sdd/evidencia-escalabilidad-2026-12-03/dos-instancias.json)
- [x] **T3610** Tiempo de las consultas con 25 000 operaciones; decisión sobre índices. [Resultados](../../docs/sdd/evidencia-escalabilidad-2026-12-03/consultas-despues.json)
- [x] **T3611** Integrar `main` y obtener la integración continua en verde. **Hecho el 8 dic 2026** en la rama `feat/auditoria-rubrica`: [backend en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48197571694), [app en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352453) y [extremo a extremo en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352477).
- [ ] **T3612** Medir en un entorno de ensayo en Render y Supabase. *Avance (9 dic 2026):* medido en producción con un negocio de prueba hasta 50 usuarios, p95 de 210 a 241 ms y 0 % de errores ([evidencia](../../docs/sdd/evidencia-carga-produccion-2026-12-09/README.md)); falta mayor escala, varios negocios y las métricas del servidor.
- [ ] **T3613** Revisar Deudas, Cobranzas y Flete y estiba en la tablet física.
- [x] **T3614** Resumir en el servidor los datos de gráficos de reportes y «ventas por cliente». **Hecho el 10 dic 2026:** el ranking (T3615) y «Ventas por cliente» (T3616) se calculan en el servidor.
- [x] **T3615** `GET /reports/rows?report=party` y su uso en los gráficos de reportes (RQ-36-08). *Verificación (9 dic 2026):* e2e `stitch-history` (2 pruebas), 427 unitarias del backend y 863 de la app; CI: [Backend · CI #97](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48348549510), [App · CI #107](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48347182883) y [Extremo a extremo · CI #4](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48347185591) en verde.
- [x] **T3616** `report=client-list` filtrado, paginado y sumado en el servidor, y «Ventas por cliente» con «Ver más» (RQ-36-09). *Verificación (10 dic 2026):* integración completa (154, 1 omitida), 427 unitarias del backend y 863 de la app.

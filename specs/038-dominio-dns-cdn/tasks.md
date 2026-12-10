# Tareas 038: Dominio, DNS y CDN

[Especificación](spec.md) · [Plan](plan.md)

- [x] T3801 Medir producción y reproducir en local ([producción](../../docs/sdd/evidencia-dominio-2026-12-03/produccion-antes.txt) y [local](../../docs/sdd/evidencia-dominio-2026-12-03/pruebas-locales.txt))
- [x] T3802 Respuestas de la API sin caché compartida (RQ-38-01) ([prueba](../../backend/test/edge.e2e-spec.ts))
- [x] T3803 Límite por la dirección que informa la CDN (RQ-38-02) ([prueba](../../backend/test/edge.e2e-spec.ts) y [unitarias](../../backend/src/platform/common/http/rate-limit.spec.ts); falta confirmarlo desplegado, T3807)
- [x] T3804 Script de comprobación de dominio (RQ-38-04) ([script](../../.github/scripts/check-domain.mjs), [salida](../../docs/sdd/evidencia-dominio-2026-12-03/produccion-antes.txt))
- [x] T3805 Verificación sin regresiones ([resultados](../../docs/sdd/evidencia-dominio-2026-12-03/pruebas-locales.txt))
- [x] T3806 Informe y pasos manuales ([informe](../../docs/sdd/informe-dominio-dns-cdn.md))
- [ ] T3807 Integrar `main`, CI y desplegar; confirmar H-38-04 en producción. *Avance (9 dic 2026):* `main` integrado, CI en verde y desplegado ([PR 55](https://github.com/AlexisAyala811/mercado-mayorista-app/pull/55)); falta confirmar H-38-04 (límite por la dirección de la CDN), que necesita el dominio detrás de la CDN.
- [ ] T3808 Comprar el dominio (CL-DN06) — usuario
- [ ] T3809 Registros DNS, dominio en Render y SSL — usuario
- [ ] T3810 Plan de pago y caché en el borde en Render — usuario
- [ ] T3811 Ejecutar el script contra el dominio y cambiar la dirección de la API en las nuevas APK (RQ-38-03, RQ-38-05)

# Tareas 040: Render de pago con dos instancias

**Especificación:** [spec 040](spec.md) · **Estado:** implementada y verificada el 9 de diciembre de 2026; queda T4007 (vigilancia con uso real)

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T4001** Cambiar el plan de cómputo a `0.5c-512mb` en el panel de Render. **Hecho el 8 dic 2026:** tarjeta registrada por el usuario en Billing; evento «Compute plan changed from Free to 0.5c-512mb» a las 21:42 (GMT-5) y despliegue «Compute plan updated» en vivo.
- [x] **T4002** Escalar a 2 instancias. **Hecho el 8 dic 2026:** evento «Manually scaled instances from 1 to 2» a las 21:48; el usuario confirmó el cobro de 14 USD al mes.
- [x] **T4003** Comprobar que la API ya no se duerme. **Hecho el 8 dic 2026:** diez llamadas seguidas a `/api/v1/health/ready` respondieron `200` entre 0,21 y 0,46 s, frente a los 30 a 60 s del plan gratuito tras inactividad.
- [x] **T4004** Declarar en `render.yaml` el plan, `numInstances: 2` y las migraciones en `preDeployCommand`, con `RUN_MIGRATIONS_ON_START=false`. *Verificación:* revisión del PR y la tarea T4006.
- [x] **T4005** Actualizar la guía de despliegue. **Hecho:** sección «Plan de pago de Render» en [la guía](../../docs/03-diseño-de-software/guia-despliegue-supabase-render.md).
- [x] **T4006** Primer despliegue tras fusionar: el registro muestra el pre-deploy con las migraciones, el evento del despliegue queda «live» y `/api/v1/health/ready` responde `200`. *Verificación:* id del despliegue y captura del registro. **Hecho el 9 dic 2026:** PR #53 fusionado como `d0813fa`; despliegue `dep-dccnpegk0jcs73f8h0b0` con disparador «Blueprint», «Deploy succeeded · Live» en 1 min 2 s y «2 of 2 instances». Registro: «Starting pre-deploy: node node_modules/typeorm/cli.js migration:run …» a las 11:08:08 y «Pre-deploy complete!» a las 11:08:35 (GMT-5); las dos instancias (`8vp9x` y `dz99j`) arrancaron después y respondieron `/api/v1/health/ready` con `200` en 3 a 22 ms.
- [ ] **T4007** Revisar en los registros de Render que no haya errores de conexión a Supabase con dos instancias durante un día de uso. *Avance:* sin coincidencias de «error» en los registros de las 24 horas previas al 9 dic 2026, con poco uso; falta un día con uso real.

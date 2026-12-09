# Carga con k6 sobre el código integrado

**Fecha:** 8 de diciembre de 2026 · **Specs:** [012](../../../specs/012-load-testing/spec.md) y [036](../../../specs/036-escalabilidad/spec.md) · **Guion:** [correr.mjs](../../../backend/test/load/multinegocio/correr.mjs)

Se repitió la prueba de varios negocios después de integrar las auditorías con `main`: 10 negocios, 2 010 recepciones, 2 010 ventas y 4 020 cuentas en una base desechable.

| Usuarios virtuales | Instancias | Solicitudes | Solicitudes/s | p95 (ms) | p99 (ms) | Errores | Datos de otro negocio |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 1 | 913 | 11,2 | 22 | 90 | 0 % | 0 |
| 50 | 1 | 4483 | 50,8 | 15 | 107 | 0 % | 0 |
| 100 | 1 | 9110 | 95,7 | 26 | 119 | 0 % | 0 |
| 200 | 1 | 18129 | 167,4 | 44 | 124 | 0 % | 0 |
| 100 | 2 | 9141 | 103,6 | 20 | 70 | 0 % | 0 |
| 200 | 2 | 18106 | 167,4 | 22 | 125 | 0 % | 0 |

Datos completos: [una instancia](una-instancia.json) y [dos instancias](dos-instancias.json).

**Alcance:** k6, la API y PostgreSQL comparten un equipo con Windows 11, sin latencia de red. Sirve para comparar versiones y detectar regresiones; **no es la capacidad de Render ni de Supabase**, que sigue sin medir (T3612). Con dos instancias en un mismo equipo no se espera más rendimiento: la prueba muestra que funcionan a la vez sobre una base.

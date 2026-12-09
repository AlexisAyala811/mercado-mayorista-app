# Carga contra producción — 9 de diciembre de 2026

Medición de la API desplegada (`https://manay-api.onrender.com`, plan `0.5c-512mb`, 2 instancias, Supabase) con k6, desde un equipo en Perú.

## Cómo se hizo

- **Un solo negocio de prueba** («Negocio de prueba de carga», usuario `carga.prueba`), creado para esto. No se tocaron los datos de ningún negocio real.
- **50 sesiones** abiertas de una en una, 13 s entre cada una, por el límite de 5 inicios de sesión por minuto y dirección.
- Escalones de **10, 25 y 50 usuarios virtuales**, 15 s de subida y 60 s de carga, con pausa de 1,5 a 3,5 s entre acciones.
- Mezcla: consultas (catálogos, historial, cuentas, resúmenes, caja) y escrituras (recepción con tres pesajes y compra, y ventas). Las escrituras son permanentes: quedaron en el negocio de prueba.
- Guion: `backend/test/load/multinegocio/produccion.mjs` y `escenario-produccion.k6.js`.

## Resultado

| Usuarios | Solicitudes | Solicitudes/s | Mediana | p95 | p99 | Máximo | Errores | Rechazos por límite |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 784 | 9,5 | 159 ms | 223 ms | 288 ms | 440 ms | 0 % | 0 |
| 25 | 1 876 | 22,7 | 165 ms | 241 ms | 305 ms | 489 ms | 0 % | 0 |
| 50 | 3 695 | 43,9 | 159 ms | 210 ms | 287 ms | 499 ms | 0 % | 0 |

Las comprobaciones de k6 pasaron al 100 % en los tres escalones. El objetivo AC01 (p95 menor de 3 s) se cumple con holgura. Datos en [`resumen.json`](resumen.json) y un `k6-N.json` por escalón (sin sesiones).

## Qué no demuestra

- Solo llega a 50 usuarios virtuales (unos 44 solicitudes por segundo). No se buscó el punto de quiebre en producción para no acumular escrituras permanentes.
- Es **un negocio**: el aislamiento entre varios negocios a la vez se midió solo en local ([carga local](../evidencia-carga-2026-12-08/README.md)), y T3712 sigue abierta.
- No hay métricas de la base de datos (conexiones, bloqueos) ni de CPU de Render: solo lo visto desde el cliente. Revisarlas en los paneles de Render y Supabase queda en T4007.
- Una sola ubicación de origen y el mismo equipo para las 50 sesiones.

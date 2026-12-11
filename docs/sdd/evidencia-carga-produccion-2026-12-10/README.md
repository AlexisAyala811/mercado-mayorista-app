# Carga contra producción con cinco negocios — 10 de diciembre de 2026

Medición de la API desplegada (`https://manay-api.onrender.com`, plan `0.5c-512mb`, 2 instancias, Supabase en plan gratuito) con k6, desde un equipo en Perú.

## Cómo se hizo

- **Cinco negocios de prueba** (`carga.prueba` y `carga.prueba.2` a `.5`). No se tocaron los datos de ningún negocio real.
- **200 sesiones** abiertas de una en una, 13 s entre cada una, por el límite de 5 inicios de sesión por minuto y dirección. Cada usuario virtual trabaja siempre en el mismo negocio.
- Escalones de **100 y 200 usuarios virtuales**, 15 s de subida y 120 s de carga, con pausa de 1,5 a 3,5 s entre acciones.
- Mezcla de consultas, recepciones con pesaje y compra, ventas e intentos de leer una venta de otro negocio. Las escrituras son permanentes y quedaron en los negocios de prueba.
- Guion: `backend/test/load/multinegocio/produccion.mjs` y `escenario-produccion.k6.js`.

## Resultado

| Usuarios | Solicitudes | Solicitudes/s | Mediana | p95 | p99 | Máximo | Errores | Rechazos por límite | Fugas entre negocios |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | 13 791 | 96,3 | 160 ms | 221 ms | 309 ms | 1 192 ms | 0 % | 0 | 0 |
| 200 | 27 437 | 191,1 | 164 ms | 260 ms | 375 ms | 635 ms | 0 % | 0 | 0 |

Las comprobaciones de k6 pasaron al 100 %. El objetivo AC01 (p95 menor de 3 s) se cumple. Datos en [`resumen.json`](resumen.json), [`k6-100.json`](k6-100.json) y [`k6-200.json`](k6-200.json).

## Métricas del servidor

Leídas a ojo en los gráficos de los paneles justo después de la prueba; son aproximadas y no se exportaron.

| Medida | Durante la prueba |
| --- | --- |
| Render, CPU por instancia (límite 0,5 CPU) | cerca de 40 a 45 % con 100 usuarios; picos de 80 a 92 % con 200 |
| Render, memoria por instancia (límite 512 MB) | entre 20 y 25 % |
| Supabase, CPU de la base | pico cercano al 35 % |
| Supabase, memoria | unos 400 MB, con uso de intercambio (swap) |
| Supabase, memoria comprometida | 1,22 GB; el panel la marca como «SEVERE» |
| Supabase, tamaño de la base | 0,04 GB de 2 GB |

## Qué dice

- Con 200 usuarios, **la CPU de la API es lo primero que se acerca a su límite**. Para más usuarios harían falta más instancias o más CPU.
- La base no estaba saturada de CPU, pero su memoria va justa en el plan gratuito.

## Qué no demuestra

- No se buscó el punto de quiebre: no hay medida por encima de 200 usuarios en producción.
- El panel de Supabase no cargó las conexiones ni el disco, así que no se midieron.
- Son 2 minutos por escalón, desde un solo origen; no es una prueba de resistencia.
- Los intentos de acceso ajeno cubren la lectura de ventas, no la prueba concurrente sobre un mismo registro (T3712 sigue abierta).

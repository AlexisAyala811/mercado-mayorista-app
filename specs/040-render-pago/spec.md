# Especificación 040: Render de pago con dos instancias

**Estado:** aprobada por el usuario el 8 de diciembre de 2026 («puedes comprar dos instancias y dame la ventana solamente para pagar») · **Fecha:** 8 de diciembre de 2026
**Origen:** preparación de la temporada de ingreso de papa (diciembre a febrero) con 100 a 120 mayoristas · **Relacionada:** [spec 016](../016-second-instance/spec.md), [spec 018](../018-despliegue-supabase-render/spec.md)

## Objetivo

En el plan gratuito, la API se dormía tras 15 minutos sin tráfico, tardaba cerca de un minuto en despertar y corría en una sola instancia de 0,1 CPU. Para la temporada y para las demostraciones, la API debe responder al instante y seguir atendiendo aunque una instancia se reinicie.

## Decisiones

| Tema | Decisión |
| --- | --- |
| Cuenta de Render | Se queda en **Hobby**. El plan Pro de cuenta (25 USD al mes) solo hace falta para el autoescalado |
| Plan de cómputo | `0.5c-512mb` (antes «Starter»): 0,5 CPU y 512 MB, 7 USD al mes por instancia |
| Instancias | **2**, con escalado manual; Render reparte el tráfico entre ambas. Total: 14 USD al mes |
| Migraciones | Pasan a `preDeployCommand`: corren una vez por despliegue, en una instancia aparte, antes de la nueva versión. `RUN_MIGRATIONS_ON_START` queda en `false` para que dos instancias no migren a la vez |
| Fuera de temporada | Se puede volver a 1 instancia cambiando `numInstances` |

## Requisitos

| Id | Requisito |
| --- | --- |
| R1 | `render.yaml` declara el plan y las instancias contratados, para que una sincronización del Blueprint no devuelva el servicio al plan gratuito |
| R2 | Las migraciones se ejecutan una sola vez por despliegue, antes de la nueva versión; si fallan, el despliegue se cancela y sigue la versión anterior |
| R3 | La guía de despliegue explica el plan de pago, cómo cambiar el número de instancias y el requisito de la tarjeta |

## Criterios de aceptación

1. **Dado** el panel de Render, **cuando** se abren los eventos de `manay-api`, **entonces** aparecen «Compute plan changed from Free to 0.5c-512mb» y «Manually scaled instances from 1 to 2».
2. **Dado** el servicio sin tráfico durante un rato, **cuando** se pide `/api/v1/health/ready`, **entonces** responde `200` en menos de un segundo.
3. **Dado** un despliegue posterior a este cambio, **cuando** termina, **entonces** su registro muestra el pre-deploy con las migraciones y la API sigue respondiendo `200`.

## Fuera de alcance

- El plan de Supabase: sigue en el gratuito hasta antes de la temporada.
- Autoescalado y cuenta Pro de Render.
- Dominio propio y CDN (spec 038 de la rama `feat/auditoria-rubrica`).

## Riesgos

- **Conexiones a Supabase gratuito:** con dos instancias y `DATABASE_POOL_SIZE=5` son hasta 10 conexiones al pooler de sesión, más la del pre-deploy durante un despliegue. Si aparecen errores de conexión, bajar a 4 por instancia o pasar a Supabase Pro.
- **Estado por instancia:** el caché de catálogos y el límite de solicitudes son por instancia (spec 016, T1604).

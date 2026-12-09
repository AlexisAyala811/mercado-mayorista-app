# Plan 018: Despliegue en Supabase y Render

**Especificación:** [spec 018](spec.md) · **Plan escrito el 1 de diciembre de 2026** a partir de lo implementado el 20 de noviembre de 2026.

## Arquitectura

La API corre como contenedor Docker en Render y PostgreSQL 17 en Supabase, ambos en Virginia. La API se conecta por el *pooler* de sesión de Supabase con TLS validado. Diagrama y variables: [vista de despliegue](../../docs/03-diseño-de-software/vista-de-despliegue.md) y [ADR-06](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md).

## Cambios de código y configuración

| Pieza | Archivo | Papel |
| --- | --- | --- |
| Variable `DATABASE_SSL_CA` | `backend/src/platform/config/environment.schema.ts`, `backend/src/platform/database/postgres-options.ts`, `data-source.ts` | PEM opcional, validado al arrancar y compartido por la API y la fuente de datos de las migraciones |
| Arranque del contenedor | `backend/docker-entrypoint.sh` | Con `RUN_MIGRATIONS_ON_START=true` aplica las migraciones pendientes y luego arranca la API |
| Servicio | `render.yaml` | Servicio web Docker, chequeo de salud en `/api/v1/health/ready`, secretos con `sync: false` |
| Guía | `docs/03-diseño-de-software/guia-despliegue-supabase-render.md` | Pasos para crear las cuentas y desplegar |

## Contratos

- `GET /api/v1/health/ready` responde `200` solo si la base responde.
- Ningún secreto vive en el repositorio (regla 11): host, usuario, contraseña y CA se pegan en el panel de Render.

## Pruebas y verificación

- Pruebas del esquema de entorno y de las opciones de PostgreSQL (con y sin CA, PEM en una línea, valor inválido).
- Comprobación real de `/health/ready` en la dirección de Render (T1806).

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| Render duerme el servicio sin tráfico | La cola cifrada de la tablet reintenta |
| El *pooler* gratuito admite pocas conexiones | `DATABASE_POOL_SIZE=5` |
| `dockerCommand` de Render no interpreta comillas | El arranque pasó a `docker-entrypoint.sh` |

## Cambios durante la implementación

- La base pasó de São Paulo a `us-east-1` (cada consulta de ~120 ms a ~1 ms).
- El primer despliegue falló con el código 127 por las comillas de `dockerCommand`; se corrigió con el *entrypoint* (T1808).

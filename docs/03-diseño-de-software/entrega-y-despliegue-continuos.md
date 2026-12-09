# Entrega y despliegue continuos

> **Proyecto:** Gestión comercial mayorista de papa · **Versión:** 2.3 · **Actualización:** 29 de noviembre de 2026 · **Fuente:** `.github/workflows/`, `render.yaml` y `backend/deploy/`

## Principio

- **Integración continua (CI):** cada cambio propuesto se verifica automáticamente antes de integrarse en `main`.
- **Entrega continua:** cada commit en `main` que supera la verificación produce un artefacto versionado y listo para producción (una imagen Docker), sin pasos manuales.
- **Despliegue continuo:** ese artefacto se instala automáticamente en producción, se migra la base, se comprueba la salud y, si falla, se vuelve a la versión anterior.

`main` es la única rama de entrega: todo cambio llega mediante un pull request que pasa la CI (ADR-05).

## Flujo

```mermaid
flowchart LR
    PR["Pull request"] --> CI["CI<br/>tipos · lint · pruebas<br/>build · audit<br/>e2e PostgreSQL · imagen"]
    CI -->|aprobado y fusionado| Main["main"]
    Main --> CI2["CI completa"]
    CI2 --> Pub["Publicar imagen<br/>ghcr.io/…/backend:sha-…"]
    Pub -->|DEPLOY_ENABLED| Dep["Desplegar<br/>migrar · arrancar"]
    Dep --> Salud{"/health/ready<br/>responde"}
    Salud -->|sí| OK["Versión activa"]
    Salud -->|no| Rev["Revertir a la<br/>versión anterior"]
```

## Pipelines

| Workflow | Se ejecuta | Trabajos |
| --- | --- | --- |
| `backend-ci.yml` | En cada PR que toca `backend/` | **Verificar:** `npm ci`, `typecheck`, `lint`, pruebas unitarias, `build` y `npm audit` sin vulnerabilidades altas. **PostgreSQL:** migraciones y pruebas e2e contra un PostgreSQL 17 efímero. **Imagen:** construcción de la imagen Docker. |
| `backend-cd.yml` | En cada push a `main` que toca `backend/` o `render.yaml`, o manualmente | **CI** completa (reutiliza `backend-ci.yml`) → **Publicar** la imagen con etiquetas `sha-<commit>` y `latest` → **Desplegar** en producción si el entorno está habilitado. |
| `app-ci.yml` | En cada push a una rama de trabajo y en cada PR que toca `app/` | **Verificar:** `npm ci`, tipos, lint y pruebas Jest. **Exportar:** exportación web con una URL de API de marcador. |
| `app-release.yml` | Al subir una etiqueta `v*`, o manualmente | **Verificar** la app (tipos, lint y pruebas) → `expo prebuild` → **Compilar** la APK de release `arm64-v8a` contra la API de Render → **Publicar** la Release con `MANAY.apk` ([spec 026](../../specs/026-publicacion-apk/spec.md)). |
| `docs-ci.yml` | En cada PR o push que toca Markdown o imágenes | Verifica que no haya enlaces ni anclas rotos. |

## Despliegue actual en Render

Desde el 20 de noviembre de 2026 el despliegue continuo lo hace Render (ADR-06, [spec 018](../../specs/018-despliegue-supabase-render/spec.md)):

1. Render detecta cada commit en `main`, espera a que sus comprobaciones de GitHub Actions terminen bien (`autoDeployTrigger: checksPass` en `render.yaml`) y construye la imagen con `backend/Dockerfile`. Si alguna falla, no despliega.
2. Al arrancar, `backend/docker-entrypoint.sh` aplica las migraciones pendientes contra PostgreSQL en Supabase (`RUN_MIGRATIONS_ON_START=true`).
3. Render comprueba `/api/v1/health/ready` y solo entonces pasa el tráfico a la versión nueva. Si falla, la anterior sigue atendiendo, y el panel permite volver a un despliegue previo con *Rollback*.

En paralelo, `backend-cd.yml` sigue publicando la imagen en GitHub Container Registry. Los pasos para crear el servicio están en la [guía de despliegue](guia-despliegue-supabase-render.md).

## Entrega de la app

La app no se despliega en un servidor: se instala en el teléfono o la tablet. Cada versión se entrega como Release de GitHub ([spec 026](../../specs/026-publicacion-apk/spec.md)):

1. Se etiqueta el commit de `main` (`git tag v1.0.0` y `git push origin v1.0.0`) y se agregan las notas en `docs/releases/<etiqueta>.md`.
2. `app-release.yml` verifica la app, compila la APK y la publica con esas notas.
3. El enlace [`releases/latest/download/MANAY.apk`](https://github.com/AlexisAyala811/mercado-mayorista-app/releases/latest/download/MANAY.apk) descarga siempre la última versión.

## Despliegue en un servidor propio

`backend/deploy/deploy.sh` se ejecuta en el servidor por SSH con la etiqueta de la imagen recién publicada:

1. Descarga la imagen `API_IMAGE:sha-…`.
2. Aplica las migraciones pendientes con un contenedor de un solo uso.
3. Reemplaza el contenedor `api`.
4. Consulta `/api/v1/health/ready` durante un minuto.
5. Si responde, guarda la etiqueta como versión activa; si no, arranca de nuevo la versión anterior y el pipeline falla.

`backend/deploy/compose.prod.yaml` define PostgreSQL, el servicio de migraciones y la API, que solo escucha en `127.0.0.1` para quedar detrás de un proxy inverso con HTTPS. La documentación OpenAPI está desactivada por defecto en producción.

### Regla para las migraciones

Como la reversión solo cambia el contenedor de la API, cada migración debe ser compatible con la versión anterior: primero se **expande** (agregar columnas o tablas) y, en un despliegue posterior, se **contrae** (eliminar lo que ya no se usa). Nunca se borran datos en la misma versión que deja de usarlos.

## Configuración en GitHub

El despliegue automático se activa cuando existe el entorno **production** con estos valores. Mientras no exista, la entrega continua sigue funcionando: cada commit en `main` publica su imagen.

| Tipo | Nombre | Contenido |
| --- | --- | --- |
| Variable | `DEPLOY_ENABLED` | `true` para activar el despliegue |
| Variable | `DEPLOY_HOST` | Servidor de producción |
| Variable | `DEPLOY_USER` | Usuario SSH con permiso para usar Docker |
| Variable | `DEPLOY_PATH` | Carpeta del despliegue, con su `.env` |
| Variable | `API_PUBLIC_URL` | URL pública de la API |
| Secreto | `DEPLOY_SSH_KEY` | Clave privada SSH exclusiva para despliegues |
| Secreto | `DEPLOY_KNOWN_HOSTS` | Huella del servidor (`ssh-keyscan`) |

El servidor necesita Docker con Compose y un archivo `.env` en `DEPLOY_PATH` con las variables de `backend/.env.example` (contraseña de base de datos, `CORS_ORIGINS`, etc.). Las credenciales nunca se guardan en el repositorio.

Se recomienda proteger `main` en GitHub para exigir un PR con la CI aprobada antes de fusionar.

## Relación con los atributos de calidad

| Atributo | Cómo lo apoya el pipeline |
| --- | --- |
| AC03 Integridad | Las pruebas de idempotencia y las e2e se ejecutan en cada cambio |
| AC04 Seguridad | `npm audit` bloquea vulnerabilidades altas; los secretos viven en GitHub, no en el código |
| AC07 Mantenibilidad | Un cambio localizado se verifica y se despliega en minutos |
| AC08 Recuperación | Cada versión queda publicada y se puede volver a desplegar por su etiqueta |

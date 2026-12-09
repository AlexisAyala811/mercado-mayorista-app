# Plan 021: Carpetas del backend agrupadas por módulo

**Especificación:** [spec 021](spec.md) · **Plan escrito el 1 de diciembre de 2026** a partir de lo implementado el 22 de noviembre de 2026.

## Enfoque

Mover carpetas con `git mv` (para conservar el historial) y reescribir las rutas relativas de los `import`. No cambian clases, rutas HTTP, tablas, migraciones ni la app.

| Grupo | Carpeta nueva |
| --- | --- |
| Ocho módulos de negocio | `backend/src/modules/<módulo>` (con subcarpetas para Recepción y compras, Costos logísticos y Reportes y analítica) |
| Transversales | `backend/src/shared` (auditoría, referencias, operaciones) |
| Plataforma | `backend/src/platform` (común, configuración, base de datos, salud, OpenAPI) |
| Retirado | `backend/src/retired/inventory` |

## Piezas que dependen de la ruta

- `backend/docker-entrypoint.sh`, los scripts `migration:*` y `bootstrap:*` de `backend/package.json` y los scripts `.mjs` de `backend/test` apuntan a `dist/platform/database/…`.
- La documentación enlaza a `backend/src/…`; el verificador de enlaces revisa que no queden enlaces rotos.

## Pruebas y verificación

`tsc`, lint y `build` sin errores; las pruebas unitarias y e2e en verde; el arranque del contenedor simulado sobre una base vacía aplica las migraciones con la ruta nueva y `/api/v1/health/ready` responde `200`.

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| Una ruta de `dist/` sin actualizar rompe el arranque del contenedor | Se simuló el arranque real, no solo la compilación |
| Enlaces rotos en la documentación | Verificador de enlaces en la CI |

## Cambios durante la implementación

- Ninguno. La spec 039 añade después pruebas que fijan esta estructura (capas y dependencias).

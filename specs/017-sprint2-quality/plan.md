# Plan 017: Validación de calidad del Sprint 2

**Especificación:** [spec 017](spec.md) · **Plan escrito el 1 de diciembre de 2026** a partir de lo implementado entre el 18 y el 21 de noviembre de 2026.

## Enfoque

Tres entregables independientes, sin tocar reglas de negocio:

| Entregable | Diseño | Archivos |
| --- | --- | --- |
| OpenAPI completa | Un resumen en español por operación, indexado por `operationId` y aplicado al documento al generarlo. Una prueba falla si una operación no tiene resumen o si queda un resumen sin operación | `backend/src/platform/openapi/operation-summaries.ts` y su prueba; contrato exportado en `docs/api/openapi.json` |
| Cobertura | `npm run test:cov` en el backend y en la app, sobre todos los archivos de `src`; la CI sube el informe como artefacto | `backend/jest.config.mjs`, `app/package.json` |
| Carga progresiva | k6 escalonado de 100 a 2000 usuarios, con el p95 de cada nivel | `backend/test/load/escalonada.k6.js` |

Además, el trabajo derivó en dos cambios de código: la API responde `503` con `Retry-After` cuando el *pool* de conexiones se satura (`backend/src/platform/common/http/api-exception.filter.ts`, T1704) y se retiró `InventoryService` (T1707).

## Pruebas y verificación

- Prueba de resúmenes de OpenAPI (`operation-summaries.spec.ts`).
- Corridas de k6 y de cobertura: [verificación del Sprint 2](../../docs/sdd/verificacion-sprint2-2026-11-18.md).
- Escenarios de calidad con Postman: `backend/test/postman/` ([verificación](../../docs/sdd/verificacion-postman-escenarios-2026-11-21.md)).

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| k6, la API y la base comparten equipo, y eso falsea el límite de usuarios | Se declara en la verificación; tarea T1706 para repetir con un servidor separado |
| La cobertura baja con una herramienta de pruebas distinta | Spec 020, CL-20-01 |

## Cambios durante la implementación

- La herramienta de pruebas del backend pasó de Vitest a **Jest** el 21 de noviembre de 2026 ([spec 020](../020-jest-backend/spec.md)); donde esta spec dice Vitest, hoy es Jest.

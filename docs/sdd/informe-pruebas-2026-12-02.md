# Informe de pruebas unitarias y de integración

**Fecha:** 2 de diciembre de 2026 · **Criterio:** 5, «Pruebas unitarias e integración» · **Spec:** [033](../../specs/033-pruebas-unitarias-integracion/spec.md)

Las pruebas unitarias y de integración pasan completas. La cobertura combinada del backend es 95,2 % de líneas. Las pruebas nuevas descubrieron **dos defectos reales**, ya corregidos.

## Qué hay

| Nivel | Qué prueba | Herramienta | Antes | Ahora |
| --- | --- | --- | --- | --- |
| Unitarias del backend | Reglas y servicios con dependencias simuladas | Jest 30 en ESM | 80 suites, 387 pruebas | **82 suites, 399 pruebas** |
| Integración del backend | La API por HTTP contra PostgreSQL 17 | Jest y supertest | 11 suites, 89 pruebas | **13 suites, 113 pruebas** y 1 omitida a propósito |
| Unitarias y de componentes de la app | Dominio, servicios y pantallas | Jest (`jest-expo`) | 114 suites, 769 pruebas | **116 suites, 789 pruebas** |

La prueba omitida es la del teléfono para las variedades de papa, que no tienen ese campo.

## Cobertura

La cobertura unitaria del backend, sola, engaña: los servicios que escriben en la base se prueban en integración. Por eso se midieron las dos y se **combinaron por sentencia** (cubierta en cualquiera de las dos cuenta).

| Medida | Antes | Ahora |
| --- | --- | --- |
| Backend, solo unitarias: líneas / ramas / funciones | 63,5 % / 84,1 % / 49,6 % | 63,9 % / 84,4 % / 49,8 % |
| Backend, **unitarias e integración combinadas** | 92,2 % / 84,6 % / 78,0 % | **95,2 % / 85,5 % / 84,3 %** |
| App: líneas / ramas / funciones | 84,0 % / 71,0 % / 71,2 % | 84,7 % / 71,3 % / 71,7 % |

La cifra combinada se midió antes de añadir las tres últimas comprobaciones del teléfono, que no la cambian de forma apreciable. El dominio de la app está en 98,7 % de líneas.

## Vacíos que se cerraron, por riesgo

| Archivo | Riesgo | Cobertura antes → ahora | Pruebas nuevas |
| --- | --- | --- | --- |
| `identity-administration.service.ts` | **Acceso:** alta, contraseña y baja de Encargados | 25,6 % → 98,7 % | [`identity-assistants.e2e-spec.ts`](../../backend/test/identity-assistants.e2e-spec.ts) |
| `delegation.service.ts` | Revocar un reemplazo cierra sesiones | 77,4 % → 100 % | La misma |
| `catalog.service.ts` | Editar y desactivar referencias, con la caché | 67,1 % → 97,4 % | [`catalog-references.e2e-spec.ts`](../../backend/test/catalog-references.e2e-spec.ts) |
| `report-export.ts` | Descargas de reportes (RF17) | 32,2 % → 100 % | [`report-export-render.spec.ts`](../../backend/src/modules/reports-and-analytics/reports/report-export-render.spec.ts) |
| `session-storage.ts` (app) | Dónde se guarda la sesión | 0 % → 100 % | [`session-storage.test.ts`](../../app/tests/auth/session-storage.test.ts) |
| `statement-sharing.ts` (app) | Envío del estado de cuenta (HU16) | 0 % → 100 % | [`statement-sharing.test.ts`](../../app/tests/receipts/statement-sharing.test.ts) |

## Defectos encontrados y corregidos

| ID | Gravedad | Defecto | Cómo apareció | Corrección |
| --- | --- | --- | --- | --- |
| D01 | Media | Un `PATCH` con `{}` sobre proveedores, compradores, variedades, transportistas y vehículos respondía `200`, escribía en la auditoría un cambio que no existía e invalidaba la caché. El servicio pretendía responder `400`, pero miraba las claves del DTO, y la clase compilada declara todos los campos opcionales. Comprobado en el compilado de producción (`dist/`) | La prueba de integración de catálogo | [`require-any-change.ts`](../../backend/src/platform/common/validation/require-any-change.ts) mira los valores; `null` sigue contando como cambio |
| D02 | Media | En la hoja de venta, si el Mayorista borraba el teléfono de un comprador, la app omitía el campo: el teléfono no se borraba y se registraba un cambio falso | Al revisar a quién afectaba corregir D01. Corregir solo el servidor habría hecho fallar la venta con `400` | La app envía el teléfono vacío; caso nuevo en [`sale-sheet.test.tsx`](../../app/tests/sales/sale-sheet.test.tsx) y comprobación contra PostgreSQL de que lo borra |

**Nota posterior del mismo día:** la corrección de D02 introdujo una regresión (D03), detectada y corregida en el [criterio 6](informe-funcional-e2e-2026-12-02.md): al escribir completo el nombre de un comprador, el celular vacío se enviaba como borrado.

**Por qué no se vieron antes:** las pruebas unitarias de esos servicios pasaban un objeto literal `{}`, que no tiene claves. Solo la petición real, convertida en la clase del DTO, reproduce el fallo. `logistics.service.ts` estaba al 100 % de líneas y lo tenía igual: la cobertura dice qué código se ejecutó, no que esté bien.

## Las pruebas nuevas detectan lo que dicen detectar

Se quitó la regla a propósito, se comprobó que la prueba fallaba y se restauró el archivo.

| Infracción introducida | Resultado |
| --- | --- |
| Restablecer la contraseña y dar de baja ya no cierran las sesiones | Fallaron exactamente las 2 pruebas de integración de esos casos |
| La venta vuelve a omitir el teléfono vacío | Falló la prueba nueva de la app |
| El cambio vacío (código anterior) | La integración de catálogo falló en las referencias probadas antes de la corrección |

Las demás pruebas nuevas no se sometieron a esa comprobación.

## Mínimos de cobertura

La CI ejecuta las pruebas con cobertura, así que ahora falla si baja de estos valores, fijados con margen por debajo de lo medido.

| Proyecto | Líneas | Sentencias | Ramas | Funciones | Dónde |
| --- | --- | --- | --- | --- | --- |
| Backend (unitarias) | 60 | 60 | 75 | 45 | `backend/jest.config.mjs` |
| App | 80 | 74 | 65 | 65 | `app/package.json` |

## Matriz de lo crítico

| Regla | Unitaria | Integración |
| --- | --- | --- |
| Idempotencia y versión | `operation-replay.spec.ts`, `weighing-use-cases.spec.ts` | `weighing.e2e-spec.ts`, `commercial-database-scenarios.ts` |
| Dinero en céntimos y cálculos | `commercial-calculation.spec.ts`, `fixed-decimal.spec.ts` | `purchase-lots.e2e-spec.ts`, `accounts-database-scenarios.ts` |
| Atomicidad con la auditoría | `weighing-use-cases.spec.ts` | `commercial-database-scenarios.ts`, `accounts-database-scenarios.ts` |
| Rol y reemplazo del Encargado | `assistant-route-access.spec.ts`, `delegation.service.spec.ts` | `authorization-http-scenarios.ts`, `identity-assistants.e2e-spec.ts` |
| Aislamiento por negocio | `foreign-access.spec.ts` | `voided-credit-and-isolation.e2e-spec.ts`, `catalog-references.e2e-spec.ts`, `identity-assistants.e2e-spec.ts` |
| Documentos y envío | `pdf-receipt.renderer.spec.ts`, `report-export-render.spec.ts`, `messaging.spec.ts` | `buyer-statement.e2e-spec.ts` |

La relación completa de requisitos con pruebas está en la [matriz de trazabilidad](../01-analisis-de-sistema/09-matriz-de-trazabilidad.md).

## Lo que sigue sin cubrir

| Zona | Cobertura | Por qué |
| --- | --- | --- |
| `analytics-publication.service.ts` | 46,5 % | La publicación de estimaciones sigue incompleta (spec 007, T709 y T710) |
| Scripts `bootstrap-admin` y `bootstrap-wholesaler` | 0 % | Se ejecutan a mano una sola vez; su validación de entrada sí tiene pruebas |
| `report-export-data.ts` | 65,1 % | Falta recorrer por HTTP todas las combinaciones de reporte y periodo |
| Interfaz de la app (`ui/` 65 % de líneas y 38 % de ramas; rutas 31 %) | — | Es composición visual; se cubre mejor con las pruebas de extremo a extremo del criterio 6 |
| Contenido de los PDF de reportes | — | Se comprueba que son PDF válidos y cuántas páginas tienen, no el texto |

## Verificación final

| Comprobación | Resultado |
| --- | --- |
| Backend · unitarias | 82 suites y 399 pruebas en verde |
| Backend · integración en PostgreSQL 17 | 13 suites; 113 en verde y 1 omitida |
| Backend · `tsc`, lint y `build` | Sin errores |
| App · pruebas con cobertura | 116 suites y 789 pruebas en verde, sobre los mínimos |
| App · tipos y lint | Sin errores |

No se ejecutaron la CI de GitHub (nada está subido) ni pruebas en tablet. Esta rama sigue por detrás de `main` ([informe de convergencia](informe-convergencia-sdd-2026-12-01.md), CL-SD02): al integrar hay que comprobar que `main` también supera los mínimos de cobertura.

# Verificación de la auditoría de arquitectura

> **Spec:** [039](../../specs/039-auditoria-arquitectura/spec.md) · **Fecha:** 1 de diciembre de 2026 · **Informe:** [informe-arquitectura-2026-12-01.md](informe-arquitectura-2026-12-01.md)

Los cambios de estructura no alteraron el comportamiento: las 387 pruebas unitarias y las 88 e2e del backend pasan, y la app pasa tipos, lint y sus 769 pruebas. El contrato HTTP no cambió.

## Resultados

| Verificación | Resultado |
| --- | --- |
| Backend · `npx tsc --noEmit --incremental false` | Sin errores |
| Backend · `npm run lint` | Sin avisos en los archivos tocados |
| Backend · `npm test` | 80 suites y 387 pruebas en verde (374 antes, más 10 de arquitectura y 3 de `formatMoney`) |
| Backend · `npm run build` | Compila; `dist/` incluye los tres archivos nuevos del núcleo común |
| Backend · `npm run test:e2e` con PostgreSQL 17 portable | 11 suites y 88 pruebas en verde (89 tras añadir la prueba de HU04 de la spec 032). Confirma que la inyección de dependencias sigue completa sin los repositorios de inventario |
| App · `npm run typecheck` | Sin errores (código de salida 0) |
| App · `npm run lint` | Sin errores (código de salida 0) |
| App · `npm test -- --runInBand` | 114 suites y 769 pruebas en verde, entre ellas las 6 de capas |
| Documentación · `node .github/scripts/check-links.mjs` | Sin enlaces rotos |
| Diagramas Mermaid | Pasan el analizador de Mermaid |
| Rutas de código citadas en la documentación vigente (análisis, arquitectura, diseño y C4) | 189 citadas, 0 inexistentes. En `docs/sdd` y las specs, que son evidencia fechada, 221 de 880 rutas ya no existen (hallazgo A14) |

## Las pruebas de arquitectura detectan lo que dicen detectar

Una prueba que nunca falla no protege nada. Se introdujo cada infracción a propósito, se comprobó que la prueba fallaba y se restauró el archivo.

| Prueba | Infracción introducida | Resultado |
| --- | --- | --- |
| `architecture.spec.ts` | `sales.service.ts` importa una entidad de `retired/inventory` | Falló y nombró el archivo |
| `architecture.spec.ts` | `freight.service.ts` importa `PurchaseService` | Falló por una dependencia no permitida y por un ciclo nuevo |
| `architecture.spec.ts` | La lista permite una dependencia que el código no tiene | Falló por entrada sobrante |
| `layers.test.ts` | `domain/shared/date.ts` importa `react-native` | Falló y nombró el archivo |
| `layers.test.ts` | `services/api/api-client.ts` importa una pantalla | Falló y nombró el archivo |

## Qué no demuestra

- **Una prueba de arquitectura lee importaciones, no semántica.** No detecta, por ejemplo, una consulta nueva sin `businessId`: eso lo cubren las pruebas e2e con dos negocios y la revisión manual de la auditoría.
- **CI de GitHub y Render.** No se ejecutaron: los cambios no están fusionados ni subidos (tarea T3909 de la spec).
- **Tablet.** No se probó en dispositivo; ningún cambio toca la interfaz.
- **Diagramas revisados a ojo.** Se vieron el nivel 1, el nivel 2 y el nivel 3 después de renderizarlos. Los otros ocho PNG regenerados (arquitectura inicial, enfoque, estilo, nivel 4 y los de patrones, SOLID y paquetes) solo cambiaron el pie y no se revisaron uno por uno.

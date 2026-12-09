# Plan 039: Auditoría de arquitectura y pruebas de arquitectura

**Especificación:** [spec 039](spec.md) · **Plan escrito el 1 de diciembre de 2026.**

## Enfoque

1. **Derivar** del código el grafo de importaciones entre componentes y las importaciones entre capas de la app, y contrastarlos con la documentación.
2. **Corregir** solo el acoplamiento que sobra: las dependencias muertas con el inventario retirado y los tres conceptos compartidos que vivían en la entidad de otro módulo.
3. **Fijar** las reglas con pruebas que leen las importaciones, sin añadir dependencias.
4. **Documentar** lo que difería del código y las decisiones en ADR.

## Piezas

| Pieza | Archivo |
| --- | --- |
| Núcleo común | `backend/src/platform/common/domain/calculation-basis.ts`, `payment-mode.ts`, `format-money.ts` (con reexportación en su lugar de origen) |
| Prueba del backend | `backend/src/platform/architecture/architecture.spec.ts` |
| Prueba de la app | `app/tests/architecture/layers.test.ts` |
| Decisiones | ADR-08, ADR-09 y ADR-10 en `docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md` |

## Pruebas y verificación

Las pruebas unitarias y e2e del backend y las de la app deben pasar sin cambio de comportamiento. Cada prueba de arquitectura se verificó introduciendo a propósito la infracción que debe detectar.

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| Mover un enum rompe una importación | Reexportación en el lugar de origen; `tsc` y las e2e en PostgreSQL |
| Una prueba que lee texto genera falsos positivos | Solo lee importaciones relativas y alias `@/`; la lista de excepciones es explícita |

## Alternativas descartadas

- Una herramienta de fronteras (`dependency-cruiser`, `eslint-plugin-boundaries`): una dependencia nueva para unas 200 líneas de prueba propia.
- Eliminar los dos ciclos con interfaces públicas por módulo: más complejidad, con pruebas de atomicidad, por un beneficio pequeño.

## Cambios durante la implementación

- Se movió también `PaymentMode`, que al principio no estaba en el plan: Ventas dependía de Compras solo por él.

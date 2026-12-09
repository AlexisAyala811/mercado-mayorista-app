# Plan 020: Pruebas del backend con Jest

**Especificación:** [spec 020](spec.md) · **Plan escrito el 1 de diciembre de 2026** a partir de lo implementado el 21 de noviembre de 2026.

## Enfoque

Migración de la herramienta de pruebas sin cambiar lo que comprueba cada prueba ni el código de producción.

| Pieza | Decisión |
| --- | --- |
| Ejecución | Jest 30 en ESM nativo (`node --experimental-vm-modules`), porque NestJS 12 solo se distribuye como ES modules |
| Compilación | `@swc/jest` compila TypeScript a ESM y conserva los metadatos de los decoradores que usa la inyección de dependencias |
| Objeto `jest` | No es global en ESM: `test/setup.ts` y `test/database-setup.ts` lo exponen desde `@jest/globals` |
| Configuración | `backend/jest.config.mjs` (unitarias y cobertura) y `backend/jest.config.e2e.mjs` (PostgreSQL, en serie con `--runInBand`) |
| Scripts | `test`, `test:cov` y `test:e2e` conservan su nombre, así que la CI no cambia |
| Equivalencias | `vi.*` → `jest.*`; `toHaveBeenCalledOnce()` → `toHaveBeenCalledTimes(1)`; los temporizadores falsos se ajustan con `doNotFake` |

## Pruebas y verificación

- Las mismas 365 pruebas unitarias y 68 e2e pasan con Jest. Hoy son más: la suma crece con cada spec.
- La cobertura se mide con Jest y la línea base cambia (CL-20-01): 58,1 % de líneas y 83,7 % de ramas.
- CI de GitHub en verde con Jest (T2005).

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| Las pruebas e2e comparten una base y migran en paralelo | `--runInBand` |
| La cobertura cambia de medida | Se registra la nueva línea base (CL-20-01) |

## Alternativas descartadas

- **Quedarse en Vitest.** La consigna del Sprint 2 pide Jest.

## Cambios durante la implementación

- Ninguno.

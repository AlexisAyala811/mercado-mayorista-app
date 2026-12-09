# Plan 032: Convergencia SDD

**Especificación:** [spec 032](spec.md) · **Plan escrito el 1 de diciembre de 2026.**

## Enfoque

1. **Medir** con scripts reproducibles, no a ojo: un escaneo de las tareas de todas las specs (abiertas, cerradas, con y sin evidencia) y una comparación de las rutas de la API y las pantallas de la app con el texto de las specs.
2. **Comparar con `main`.** El escaneo se repite sobre `origin/main` y sobre la rama de la spec 022, porque esta rama está por detrás de `main`.
3. **Corregir** solo lo que difiere del código: planes que faltaban, líneas de estado, tareas que describen funciones retiradas y requisitos del margen.
4. **Cerrar con prueba.** Una tarea de verificación se cierra enlazando las pruebas que cubren su criterio; si no existe una prueba, se escribe y se ejecuta antes de cerrarla.
5. **Dividir** las tareas que mezclan lo verificado y lo pendiente.

## Piezas

| Pieza | Dónde |
| --- | --- |
| Informe y apéndice por tarea | `docs/sdd/informe-convergencia-sdd-2026-12-01.md`, `docs/sdd/convergencia-sdd-tareas-2026-12-01.md` |
| Aclaraciones | `docs/sdd/aclaraciones-convergencia-sdd-2026-12-01.md` |
| Planes nuevos | `specs/015-app-e2e/plan.md` a `specs/021-modulos-backend/plan.md` y `specs/039-auditoria-arquitectura/plan.md` |
| Prueba nueva (HU04) | `backend/test/accounts-database-scenarios.ts` |
| Código muerto retirado | `ReportsService.commercialMargin` y `commercialMargin` de la app |
| Límite de pruebas de la app | `testTimeout` en `app/package.json` |

## Pruebas y verificación

Pruebas unitarias y e2e del backend (PostgreSQL 17), pruebas, tipos y lint de la app, verificador de enlaces y analizador de Mermaid. Cada enlace de evidencia lo comprueba el verificador de enlaces.

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| Cerrar una tarea con una prueba que no cubre su criterio | Se citan las pruebas por nombre y se declara lo que no cubren |
| La clasificación automática de lo que bloquea una tarea se equivoca | Se revisan a mano las que quedan como «implementables o por revisar» |
| Esta rama está por detrás de `main` | CL-SD02: crear una rama nueva desde `main` y aplicar encima este trabajo |

## Alternativas descartadas

- Reabrir las tareas cerradas sin evidencia enlazable: falsearía lo hecho. Se les enlaza evidencia o se declara el hueco.

## Cambios durante la implementación

- La spec que iba a ser la 025 pasó a ser la 031 (hoy 039), porque `main` ya usa del 025 al 030.

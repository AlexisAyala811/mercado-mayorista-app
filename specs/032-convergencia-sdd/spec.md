# Especificación 032: Convergencia SDD

**Estado:** implementada el 1 de diciembre de 2026 a petición del usuario («audita… verifica que cada funcionalidad tenga especificación, plan técnico, tareas, implementación y pruebas trazables… actualiza las especificaciones y planes afectados, divide tareas grandes… completa las pendientes que sean seguras»); pendiente la integración con `main` (T3209) · **Fecha:** 1 de diciembre de 2026
**Origen:** [informe de convergencia SDD](../../docs/sdd/informe-convergencia-sdd-2026-12-01.md)

## Objetivo

Comprobar que cada especificación tiene plan, tareas, código y pruebas que se puedan seguir, corregir los artefactos que ya no describen el código y cerrar solo las tareas que tengan prueba real.

**Trazabilidad:** principio 8 de la [constitución](../../.specify/memory/constitution.md) (verificación continua), regla 1 (SDD siempre) y la [lista de convergencia](../convergence-checklist.md).

## Qué se comprueba

| Pregunta | Cómo se responde |
| --- | --- |
| ¿Cada spec tiene spec, plan y tareas? | Inventario de `specs/` en esta rama, en `origin/main` y en la rama de la spec 022 |
| ¿Cada tarea cerrada tiene evidencia enlazable? | Se busca un enlace, una prueba o una verificación en el bloque de la tarea |
| ¿Hay tareas cerradas que describen funciones que el código ya no tiene? | Búsqueda de inventario, existencias, valoración y margen en las tareas cerradas |
| ¿Hay funciones sin spec? | Se comparan las rutas del contrato OpenAPI y las pantallas de la app con el texto de las specs |
| ¿Qué tareas abiertas se pueden completar? | Se clasifican por lo que bloquea cada una: dispositivo, Figma o usuario, decisión, infraestructura o código |

## Criterios de aceptación

**Escenario: una tarea se cierra**
- **Dado** una tarea abierta de verificación
- **Cuando** se cierra en esta convergencia
- **Entonces** enlaza las pruebas automáticas que prueban su criterio y dice qué no cubre (tablet, Figma)

**Escenario: una tarea mezcla lo hecho y lo pendiente**
- **Dado** una tarea con una parte verificada y otra pendiente
- **Cuando** se revisa
- **Entonces** se divide en una subtarea cerrada con evidencia y otra abierta con lo que falta

**Escenario: una tarea describe una función retirada**
- **Dado** una tarea cerrada que describe inventario o margen
- **Cuando** se revisa contra el código
- **Entonces** queda marcada como sustituida por el ADR-01 o con una nota de qué parte sigue vigente

**Escenario: sin cambio de comportamiento**
- **Dado** el código tras la convergencia
- **Cuando** se ejecutan las pruebas del backend y de la app
- **Entonces** pasan, y la ruta del margen sigue respondiendo `410`

## Fuera de alcance

- Cerrar tareas que exigen tablet, Figma, usuarios o despliegue.
- Decidir las aclaraciones pendientes ([aclaraciones](../../docs/sdd/aclaraciones-convergencia-sdd-2026-12-01.md)).
- Modificar la constitución.

# Aclaraciones de la convergencia SDD

Estado: **pendientes de respuesta del usuario** (1 de diciembre de 2026). Origen: [informe de convergencia SDD](informe-convergencia-sdd-2026-12-01.md).

Ninguna propuesta es regla vigente. Cada una se aplica solo cuando el usuario elija, y se anota aquí su respuesta literal.

| ID | Pregunta | Propuesta recomendada | Alternativa | Respuesta del usuario |
| --- | --- | --- | --- | --- |
| CL-SD01 | **La rama de la spec 022 no está fusionada.** `origin/refactor/022-retirar-inventario` está aprobada, implementada y con la CI en verde, pero `main` sigue con el código del inventario retirado. ¿Se fusiona? | Fusionarla antes que cualquier otro cambio de esta rama: borra `backend/src/retired/` y las mismas dependencias muertas que se corrigieron en la spec 039, y reduce los conflictos | Cerrarla sin fusionar y mantener `retired/` | Pendiente |
| CL-SD02 | **Esta rama está 29 commits por detrás de `main`** y numeró una spec con un número que `main` ya usa. ¿Cómo se integra el trabajo de los criterios 1 a 4? | Crear una rama nueva desde `main`, aplicar encima este trabajo y resolver los 8 archivos que coinciden | Fusionar `main` en esta rama | Pendiente |
| CL-SD03 | CL-01 de la revisión de septiembre («recortes con *slices*» de módulos, aceptación y riesgos) no tiene resolución registrada. ¿Se da por resuelta? | Darla por resuelta: el alcance vigente son los ocho módulos completos (ADR-04), sin recortes | Registrar qué recortes siguen vigentes | Pendiente |
| CL-SD04 | CL-02 (comprobantes PDF, RF12) se implementó sin registro explícito de aprobación. ¿Se confirma? | Confirmarla: RF12 y HU10 están implementados y probados | Registrarla como pendiente de revisión | Pendiente |
| CL-SD05 | T1205 (spec 012): ¿el límite de solicitudes debe ser por sesión y no por dirección? | Mantenerlo por dirección: un límite por sesión no frena los intentos de inicio de sesión, que no tienen sesión | Añadir un segundo límite por usuario solo en el inicio de sesión | Pendiente |
| CL-SD06 | T1305 (spec 013): ¿la pizarra de precios entra a la caché? | No: cambia con cada venta y su invalidación costaría más de lo que ahorra | Cachearla con invalidación por escritura | Pendiente |
| CL-SD07 | La spec 030 (auditoría visual) espera la aprobación de sus cambios de interfaz (T3005 y T3006). ¿Se aprueban? | Aprobar la fase 4 y revisar las pantallas que faltan | Dejarlas fuera | Pendiente |

## Cambios que ya se aplicaron sin esperar respuesta

Son correcciones de coherencia entre artefactos, no decisiones de alcance.

- Planes escritos para las specs 015 a 021 y 039, que solo tenían spec y tareas.
- Líneas de estado de las specs 001 a 006, 008, 010 y 011 alineadas con su realidad.
- Diecisiete tareas cerradas que describían funciones retiradas (inventario, margen) quedaron marcadas como sustituidas o con una nota de qué parte sigue vigente.
- Los requisitos del margen comercial en la spec 006 quedaron marcados como retirados, y se borró el código muerto que los implementaba.
- El encabezado de [clarificaciones de la revisión de agentes](clarificaciones-revision-agentes.md) indica qué aclaraciones están resueltas.

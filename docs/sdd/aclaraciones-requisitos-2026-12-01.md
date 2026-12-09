# Aclaraciones de requisitos

Estado: **pendientes de respuesta del usuario** (1 de diciembre de 2026). Origen: auditoría del criterio 1, «Identificación del problema y requerimientos». Documentos afectados: [problema, objetivos y alcance](../01-analisis-de-sistema/00-problema-objetivos-alcance.md), [requisitos funcionales](../01-analisis-de-sistema/03-requisitos-funcionales.md) y [matriz de trazabilidad](../01-analisis-de-sistema/09-matriz-de-trazabilidad.md).

Ninguna de estas propuestas es regla vigente. Cada una se aplica solo después de que el usuario elija, y se anota aquí su respuesta literal.

| ID | Pregunta | Propuesta recomendada | Alternativa | Respuesta del usuario |
| --- | --- | --- | --- | --- |
| CL-RQ01 | Los problemas P01–P08 y las necesidades N01–N08 salen de la propuesta, y el repositorio no contiene entrevistas ni observación en campo. ¿Cómo se validan? | Una observación breve de una jornada de recepción y venta con al menos un mayorista real, con guía escrita y acta guardada en `docs/sdd/`. Hasta entonces, todo queda «sin validar con comerciantes» | Declarar en el informe que el proyecto parte de la hipótesis de la propuesta y no se validó en campo | Pendiente |
| CL-RQ02 | OBJ03 promete reducir el tiempo y los errores del registro manual, y no hay línea base. ¿Cómo se mide? | Cronometrar el registro de un mismo cargamento en cuaderno y en la app, tres veces cada uno, y guardar los tiempos en una verificación fechada | Retirar la palabra «reducir» y dejar «evitar la pérdida de información», que sí se comprueba | Pendiente |
| CL-RQ03 | RF11 pide «límites configurables» de descuento y no existen. ¿Se implementan o se ajusta el requisito? | Ajustar RF11 al comportamiento real (descuento no mayor al importe y límite de crédito por comprador) y registrar el límite configurable como mejora futura | Abrir una spec para un límite de descuento por negocio | Pendiente |
| CL-RQ04 | La propuesta menciona consentimiento y finalidad para los datos personales de clientes, proveedores y usuarios, y el repositorio no define el requisito. ¿Se incorpora? | Añadir un atributo de calidad de protección de datos personales con lo que ya existe (aislamiento por negocio, auditoría, secretos fuera del repositorio) y confirmar con el asesor la norma aplicable | Dejarlo como riesgo documentado, sin atributo | Pendiente |
| CL-RQ05 | AC05 (usabilidad con usuarios piloto), AC02 (monitoreo y 2 horas sin red en tablet) y AC08 (simulacro de recuperación) no tienen evidencia. ¿Cuáles se cubren antes de la entrega? | Simulacro de recuperación y monitoreo básico primero, porque no necesitan usuarios; AC05 junto con CL-RQ01 | Declararlos como pendientes en el informe | Pendiente |

## Cambios que ya se aplicaron sin esperar respuesta

Son correcciones de coherencia entre documentos, no decisiones de alcance. Se registran en el [historial de cambios](../../CHANGELOG.md).

- HU17 da historia al RF28, que ya estaba implementado y aprobado en la spec 023.
- OBJ10 cubre HU10, HU15 y HU16, que no tenían objetivo. **Queda pendiente de confirmación del usuario.**
- RF03 se asocia a HU01–HU03 y RF17 recibe criterios de aceptación propios.
- La brecha de RF27 deja de decir «pendiente de implementar».
- Las filas 003 y 007 de `specs/README.md` y el encabezado de las specs 007 y 009 se alinean con sus tareas.

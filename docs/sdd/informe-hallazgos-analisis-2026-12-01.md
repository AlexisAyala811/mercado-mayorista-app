# Informe de hallazgos del análisis del sistema

**Fecha:** 1 de diciembre de 2026 · **Criterio:** 2, «Análisis y diseño del sistema» · **Alcance:** actores, módulos, procesos, reglas de negocio, flujos, excepciones y casos de uso de MAÑAY, contrastados con el código del backend y de la app.

Documentos que produjo o actualizó esta revisión: [procesos y casos de uso](../01-analisis-de-sistema/10-procesos-y-casos-de-uso.md), [reglas de negocio](../01-analisis-de-sistema/11-reglas-de-negocio.md), [matriz de trazabilidad](../01-analisis-de-sistema/09-matriz-de-trazabilidad.md) y [diagramas de estados](../03-diseño-de-software/diagramas-de-estados.md). La evidencia del único cambio de código está en la [verificación](verificacion-autorizacion-encargado-2026-12-01.md).

## Resumen

| Tipo | Cantidad | Estado |
| --- | --- | --- |
| Contradicción documentación y código | 2 | 1 corregida en el código, 1 pendiente fuera del repositorio |
| Regla no documentada | 1 | Documentada |
| Vacío de documentación | 3 | Cubiertos |
| Afirmación sin evidencia | 1 | Cubierta con pruebas |
| Duplicidad | 1 | Corregida |
| Reglas sin prueba propia | 3 de las 4 señaladas (la cuarta ya tenía prueba) | Cubiertas |
| Hipótesis sin validar con comerciantes | 1 | Pendiente |
| Inconsistencias menores | 3 | Corregidas |

Se cambió código de producción en dos puntos: la seguridad del Encargado (H01) y las anotaciones de contrato y de roles de H09 y H11, sin cambio de comportamiento. Lo demás es documentación y pruebas.

## Hallazgos

Gravedad: **Alta** si afecta la seguridad o el dinero, **Media** si deja a un lector con una idea equivocada, **Baja** si es de forma.

| ID | Gravedad | Hallazgo | Evidencia | Estado |
| --- | --- | --- | --- | --- |
| H01 | **Alta** | La API le respondía al Encargado en nueve rutas que la matriz de autorización aprobada le niega: historial de compras (`/purchases/history`, `/history/summary`, `/payment-status`), listado y resumen de ventas, listado de recepciones y los tres comprobantes PDF. La app ya le ocultaba esas pantallas, así que el hueco solo se veía llamando a la API directamente. El estado de pago de las compras además expone información de cuentas | Roles de los controladores; `01-actores.md`; la prueba nueva falló con exactamente esas nueve rutas antes del cambio | **Corregida.** Ver [verificación](verificacion-autorizacion-encargado-2026-12-01.md) |
| H02 | Media | **Regla de negocio no documentada:** el Mayorista puede autorizar una venta que supera el límite de crédito del comprador, y queda auditada con el saldo previo y el resultante. Si lo pide el Encargado, `403`. Ningún documento la mencionaba y el criterio de RF11 escrito en la revisión del criterio 1 la omitía | `sales/sales.service.ts` (`validateCredit`) | **Documentada** como RN11, en RF11 y en el diagrama 4.2 |
| H03 | Media | La documentación afirmaba que «el Encargado no obtiene documentos, mensajería, historial ni administración» y la evidencia con Postman solo cubría administración y auditoría. La afirmación era falsa para historial y documentos | `08-escenarios-atributos-calidad.md` | **Cubierta** con una prueba unitaria y una e2e |
| H04 | Media | Los estados de la cola de sincronización de la app (pendiente, sincronizando, confirmada, revisión, rechazada, descartada) no estaban descritos, aunque son parte del comportamiento de HU05 | `app/src/domain/sync/sync-operation.ts` | **Documentada** en los diagramas de estados |
| H05 | Media | El repositorio solo tenía diagramas C4 y de estados. No había casos de uso, diagramas de actividad ni de secuencia de los procesos | `docs/` | **Cubierta:** 1 diagrama de casos de uso, 5 de actividad y 3 de secuencia |
| H06 | Media | No existía un catálogo de reglas de negocio con su código y su prueba | `docs/` | **Cubierta:** 31 reglas en `11-reglas-de-negocio.md` |
| H07 | Media | La propuesta en `.docx`, que se genera fuera del repositorio, contradice al repositorio: RF23 dice «Enviar recordatorios configurables» y el sistema solo prepara envíos manuales; HU09 menciona solo estiba y el módulo cubre flete y estiba; HU10 dice «generar y compartir» y HU10 solo genera; habla de «quince historias» y de RF01–RF26, sin HU16, HU17, RF27 ni RF28 | `Arquitectura de Software/Propuesta/build_propuesta.py` | **Pendiente.** Está fuera del repositorio y no se modificó. Si el informe final cita la propuesta, hay que regenerarla |
| H08 | Baja | El mismo párrafo sobre Mensajería y notificaciones se repite idéntico (mismo contenido, comprobado con un hash) en cinco documentos de `specs/`: `architecture/implementation-baseline.md`, `convergence-checklist.md`, `coordination.md`, `design/screen-inventory.md` y `user-stories.md`. Es un riesgo de que se desactualicen por separado | Búsqueda del párrafo en `specs/` | **Corregida:** se conserva una copia en `specs/user-stories.md` y las otras cuatro son un enlace a ella |
| H09 | Baja | El contrato OpenAPI publica `/inventory/*` como operaciones normales, pero todas responden `410 Gone`. No viola la regla de «sin inventario», pero confunde a quien lea el contrato | `docs/api/openapi.json`; `retired/inventory/` | **Corregida:** las cuatro operaciones están marcadas como obsoletas en el código y en `docs/api/openapi.json`, con un resumen que dice que responden `410` |
| H10 | Baja | El índice de specs listaba RF08 (retirado) en la spec 003 y la spec 007 como «Borrador» aunque tiene implementación parcial; el encabezado de la spec 009 decía «Android pendiente» con sus tareas T940–T943 hechas | `specs/README.md` y encabezados | **Corregida** en la revisión del criterio 1 |
| H11 | Baja | Cuatro rutas de lectura de referencias no declaran roles (`GET /catalog/qualities`, `/catalog/origins`, `/logistics/carriers` y `/logistics/vehicles`). Quedan abiertas a todo usuario del negocio por diseño del guard, y el Administrador queda fuera. El comportamiento es correcto pero implícito | `roles.guard.ts` | **Corregida:** las cuatro rutas declaran ahora `@Roles(Mayorista, Encargado)`, sin cambio de comportamiento, y la prueba de rutas del Encargado las fija |
| H12 | Media | Cuatro reglas parecían no tener una prueba propia: cerrar el pesaje sin sacos (RN04), los límites de una devolución comercial (RN15), la superposición de reemplazos (RN18) y la atomicidad de compras, ventas y abonos cuando falla la auditoría (RN26). **Al escribir las pruebas se vio que RN04 sí la tenía** (`refuses to close a weighing without active sacks`): la primera búsqueda la omitió porque el mensaje está en español y el nombre de la prueba en inglés | Búsqueda del mensaje o comportamiento en `src/` y `test/` | **Corregida.** Se escribieron 6 pruebas nuevas para RN15, RN18 y RN26, descritas en la [verificación](verificacion-autorizacion-encargado-2026-12-01.md) |
| H13 | Media | El proceso actual con cuadernos es la hipótesis de la propuesta; no hay observación en campo | Revisión del criterio 1 | **Pendiente** de [CL-RQ01](aclaraciones-requisitos-2026-12-01.md) |

## Duplicidades y contradicciones revisadas que **no** existen

Se contrastó la matriz de autorización de `01-actores.md` con los roles de los 24 controladores. Salvo H01, coincide: crear, editar y desactivar referencias, anular, devoluciones, cuentas, caja, flete, estiba, documentos, mensajería, reportes, analítica, auditoría y administración de Encargados son solo del Mayorista. Los diagramas de estados coinciden con las enumeraciones del código en recepción, venta, cuenta, cuota, flete, estiba y envío.

## Recomendación de orden

Lo único que queda abierto no puede cerrarse desde el repositorio:

1. Regenerar la propuesta `.docx` con el repositorio como fuente (H07), antes de la entrega. Se genera en otra carpeta.
2. Validar el proceso actual y las necesidades con al menos un mayorista (H13 y CL-RQ01). Requiere a una persona real.

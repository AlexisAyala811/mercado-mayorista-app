# Problema, objetivos y alcance

> **Proyecto:** Gestión comercial mayorista de papa (MAÑAY) · **Entregable:** 1 · **Versión:** 1.0 · **Actualización:** 1 de diciembre de 2026

Este documento reúne en un solo lugar lo que la propuesta original y las especificaciones ya decían de forma dispersa: qué problema resuelve el sistema, para quién, con qué objetivos, hasta dónde llega y con qué límites. No añade necesidades nuevas. Cada afirmación indica su origen y su estado de validación; el vínculo con los requisitos, las funcionalidades y las pruebas está en la [matriz de trazabilidad](09-matriz-de-trazabilidad.md).

## Cómo leer los estados

| Estado | Significa | Evidencia que lo respalda |
| --- | --- | --- |
| **Documentado** | Figura en la propuesta o en una especificación aprobada por el usuario | El documento de origen |
| **Implementado** | Existe código que lo cubre y una prueba automática que lo ejercita | Archivo de prueba y resultado |
| **Validado con usuarios** | Un comerciante o Encargado lo confirmó mediante entrevista, observación o piloto | Acta, guía o registro de la sesión |

**Hasta el 1 de diciembre de 2026, nada del repositorio está «validado con usuarios».** La propuesta prevé una fase de descubrimiento con observación en campo, pero el repositorio no contiene entrevistas, guías, actas ni resultados de un piloto. Los problemas y las necesidades de este documento son, por tanto, la hipótesis de trabajo del equipo, redactada en la propuesta, y no hallazgos comprobados con mayoristas.

## Problema

**Situación actual (propuesta, §1).** La actividad mayorista de papa suele apoyarse en cuadernos donde se anotan pesos, compras, ventas, gastos de estiba, vehículos, pagos y deudas. Una misma operación puede quedar repartida entre varias hojas o depender de la memoria del comerciante.

**Problema central.** La pérdida y dispersión de información comercial: para saber cuánto debe pagar, cuánto le deben o cuál fue el resultado de una operación, el mayorista busca hoja por hoja y concilia datos a mano.

| ID | Problema | Origen | Estado |
| --- | --- | --- | --- |
| P01 | La información de una operación queda dispersa en varias hojas o en la memoria del comerciante | Propuesta §1 | Documentado; sin validar con comerciantes |
| P02 | Es difícil reconstruir una compra o venta y comprobar sus cantidades, pesos y costos | Propuesta §1 | Documentado; sin validar con comerciantes |
| P03 | Conocer lo que se debe y lo que se cobra exige buscar y conciliar a mano, lo que retrasa pagos y cobros | Propuesta §1 | Documentado; sin validar con comerciantes |
| P04 | El registro manual favorece errores y duplicidades | Propuesta §1 | Documentado; sin validar con comerciantes |
| P05 | El historial no permite analizar cómo cambian los precios por variedad, calidad, procedencia, volumen y temporada | Propuesta §1 | Documentado; sin validar con comerciantes |
| P06 | La conectividad del mercado es irregular, y la captura no puede detenerse mientras se descarga | Propuesta (resumen y riesgos); restricción R01 | Documentado; sin validar con comerciantes |
| P07 | Cuando el Mayorista se ausenta, alguien debe seguir registrando sin recibir acceso a todo el negocio, y cada cambio debe poder atribuirse a una persona | Propuesta §3 y §4; HU12, HU13 | Documentado; sin validar con comerciantes |
| P08 | Las constancias y los saldos que se comunican a proveedores y compradores se arman a mano | HU10, HU15, HU16 | Documentado en historias; la propuesta no lo lista como problema |
| P09 | Ofrecer el sistema a varios comerciantes exige darlos de alta y atenderlos sin ver sus operaciones | Spec 023 (origen: petición del usuario) | Documentado |

## Visión

Proveer una solución accesible y segura para tablet que permita registrar cada operación en el momento en que ocurre, automatizar cálculos comerciales y financieros, consultar cuentas por pagar y por cobrar sin revisar cuadernos, y usar analítica para comprender tendencias y apoyar decisiones de precio (propuesta, §2).

## Objetivos

**Objetivo general.** Mejorar la gestión comercial de los comerciantes mayoristas de papa mediante la digitalización, la automatización y el análisis de sus principales procesos (propuesta, §3.1).

| ID | Objetivo específico | Resuelve | Cómo se comprobará | Estado |
| --- | --- | --- | --- | --- |
| OBJ01 | Centralizar clientes, proveedores, productos, variedades, presentaciones y precios | P01 | RF03, RF04 implementados con pruebas | Implementado |
| OBJ02 | Registrar recepción, pesos, vehículos, compras, ventas, despachos, estiba y pagos desde una tablet | P01, P02 | RF05–RF07, RF10, RF15 con pruebas | Implementado; sin prueba en tablet |
| OBJ03 | Reducir el tiempo y los errores del registro manual y evitar la pérdida de información | P01, P04 | Cálculos en céntimos y pesos de 3 decimales con pruebas (errores). **No hay medición de tiempo frente al cuaderno** | **Parcial: la reducción de tiempo no está medida** (CL-RQ02) |
| OBJ04 | Facilitar el seguimiento de cuentas por pagar y por cobrar, vencimientos, compromisos y abonos | P03 | RF13, RF14, RF16 con pruebas | Implementado; sin prueba en tablet |
| OBJ05 | Dar información de precios, volúmenes, compras, ventas, costos, cuentas y desempeño sin calcular existencias | P02, P05 | RF17, RF18, RF24 con pruebas | Implementado |
| OBJ06 | Identificar tendencias y patrones y, con datos suficientes, estimar precios | P05 | RF19, RF20; la estimación solo se habilita al cumplir CL-08 | **Parcial: motor, evaluación y guardas implementados; la habilitación de la estimación depende de que el negocio reúna el historial exigido por CL-08, y el cierre de la spec 007 sigue pendiente** |
| OBJ07 | Mantener un historial auditable de lo que hace cada usuario | P07 | RF22 con pruebas | Implementado |
| OBJ08 | Permitir el crecimiento progresivo con una arquitectura modular | P09 | AC06, AC07 y los módulos de [componentes](../02-arquitectura-software/componentes-arquitectonicos.md) | Implementado; AC06 medido solo en el equipo de desarrollo |
| OBJ09 | Ofrecer el sistema a varios comerciantes con un Administrador que gestiona sus cuentas sin ver operaciones | P09 | RF28 con pruebas | Implementado; faltan celular y despliegue (spec 023) |
| OBJ10 | Facilitar la constancia y la comunicación de operaciones y saldos a proveedores y compradores, con documentos y envío manual | P08 | RF12, RF25, RF26, RF27 con pruebas | Implementado; sin prueba en dispositivo (T944). **Objetivo añadido el 1 de diciembre de 2026**: se deriva de HU10, HU15 y HU16, que la propuesta no cubría con ningún objetivo; pendiente de confirmación del usuario |

## Actores y necesidades

Los actores, sus permisos y la matriz de autorización están en [actores y permisos](01-actores.md): Mayorista, Encargado, Administrador de la plataforma, y los participantes comerciales (proveedor, comprador, transportista y grupo de estibadores), que no tienen cuenta.

**Necesidades del Mayorista declaradas en la propuesta.** Son las condiciones de trabajo que la propuesta describe para el mercado de abastos. Ninguna se ha confirmado todavía con un comerciante.

| ID | Necesidad | Historias | Estado |
| --- | --- | --- | --- |
| N01 | Operaciones rápidas durante el ingreso de camiones, la descarga y la estiba | HU01, HU02, HU09 | Documentado |
| N02 | Manejar varias variedades y calidades en un mismo cargamento | HU01, HU03 | Documentado |
| N03 | Vender por sacos o por peso, con precios variables | HU03 | Documentado |
| N04 | Pagar y cobrar al contado o a crédito, con vencimientos | HU02, HU04, HU08, HU14 | Documentado |
| N05 | Seguir trabajando sin Internet | HU05 | Documentado |
| N06 | Delegar el registro en un Encargado sin entregarle el negocio | HU07, HU12, HU13 | Documentado |
| N07 | Comprobar y comunicar documentos y saldos a proveedores y compradores | HU10, HU15, HU16 | Documentado |
| N08 | Decidir precios con apoyo del historial, conservando la decisión final | HU06, HU11 | Documentado |

## Alcance

**Dentro del alcance.** Los ocho módulos aprobados y la parte transversal (auditoría, referencias comerciales y sincronización), con los requisitos RF01–RF28 de [requisitos funcionales](03-requisitos-funcionales.md) y los atributos AC01–AC08 de [atributos de calidad](04-atributos-de-calidad.md).

| Alcance | Detalle |
| --- | --- |
| Registro comercial sin existencias | Compras, pesajes, ventas y despachos son registros independientes. Los saldos de dinero sí se calculan |
| Un negocio, un Mayorista | Cada comerciante es un negocio con un solo Mayorista (CL-23-05) |
| Tablet Android, con captura sin conexión | R01 |
| Envío de documentos manual | WhatsApp o correo con confirmación del Mayorista (R08) |

**Fuera del alcance.**

| Exclusión | Motivo | Origen |
| --- | --- | --- |
| Control de existencias, lotes y bloqueo por disponibilidad (RF08, RF09) | Retirado por decisión del usuario el 7 de octubre de 2026 | [Cambio de alcance](../sdd/cambio-alcance-sin-inventario.md) |
| Facturación electrónica, GPS, pasarela de pagos y balanzas integradas | Fuera del MVP; se dejan interfaces versionadas | R06 |
| Envío automático de mensajes o proveedor de mensajería | No hay proveedor contratado | R08, ADR-03 |
| Estimación de precios antes de reunir historial suficiente | Se habilita solo al cumplir CL-08 | R04 |
| Más de un Mayorista por negocio | Decisión de la spec 023 | CL-23-05 |

## Restricciones

Las restricciones del negocio (R01–R08) y las técnicas vinculantes están en [restricciones](05-restricciones.md). Las que más condicionan el diseño son la conectividad irregular (R01), la base central como fuente oficial de saldos (R03), el aislamiento por negocio (R05) y el presupuesto limitado (R07).

## Requisitos

- **Funcionales:** 28 vigentes (RF01–RF07 con RF06A y RF06B, y RF10–RF28). RF08 y RF09 están retirados y no se reutilizan. Detalle, criterios de aceptación por historia y brechas en [requisitos funcionales](03-requisitos-funcionales.md).
- **No funcionales:** AC01–AC08, con su escenario medible y el estado de su evidencia en [escenarios de calidad](08-escenarios-atributos-calidad.md).
- **Trazabilidad completa** (problema → objetivo → historia → requisito → funcionalidad → prueba): [matriz de trazabilidad](09-matriz-de-trazabilidad.md).

## Lo que falta validar

Las decisiones sobre cómo cerrar estos vacíos están pendientes y se registran como aclaraciones en [aclaraciones de requisitos](../sdd/aclaraciones-requisitos-2026-12-01.md). Ninguna se convierte en regla hasta que el usuario responda.

| Vacío | Aclaración |
| --- | --- |
| Los problemas y las necesidades no se confirmaron con mayoristas | CL-RQ01 |
| No hay línea base de tiempo y errores del cuaderno para medir OBJ03 | CL-RQ02 |
| RF11 pide «límites configurables» y el sistema no los tiene | CL-RQ03 |
| La propuesta menciona consentimiento para datos personales y el repositorio no define el requisito | CL-RQ04 |
| AC05, AC02 y AC08 siguen pendientes de evidencia con usuarios, monitoreo y simulacro | CL-RQ05 |

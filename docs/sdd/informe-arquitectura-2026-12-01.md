# Informe de la auditoría de arquitectura

**Fecha:** 1 de diciembre de 2026 · **Criterio:** 3, «Arquitectura de bajo y alto nivel» · **Spec:** [039](../../specs/039-auditoria-arquitectura/spec.md) · **Verificación:** [verificacion-arquitectura-2026-12-01.md](verificacion-arquitectura-2026-12-01.md)

Se contrastó la arquitectura documentada con el código real del frontend Expo / React Native, el backend NestJS y PostgreSQL 17. No se migró ninguna tecnología: ningún hallazgo lo justificó.

## Cómo se hizo

En lugar de leer los diagramas y fiarse de ellos, se derivó la arquitectura del código:

| Qué se derivó | De dónde | Para contrastar con |
| --- | --- | --- |
| Grafo de importaciones entre 15 componentes de negocio y transversales del backend | `backend/src`, 234 archivos de código | Tabla de relaciones y C4 nivel 3 |
| Importaciones entre capas de la app | `app/src`, 205 archivos | Reglas de dependencia del enfoque arquitectónico |
| Roles de los 24 controladores | Decoradores `@Roles` | Matriz de autorización (criterio 2) |
| Consultas a repositorios sin `businessId` | Servicios del backend | Aislamiento por negocio |
| Tablas y columnas | 36 entidades y 31 migraciones | Modelo de datos |
| Servicio, imagen y variables | `render.yaml`, `Dockerfile` | Vista de despliegue |
| Rutas de código citadas | 189 citas en el análisis, la arquitectura, el diseño y el C4 | Existencia del archivo |

## Evaluación por atributo

| Atributo | Veredicto | Evidencia |
| --- | --- | --- |
| Separación de responsabilidades | **Buena** | Ningún controlador usa repositorios ni TypeORM. El dominio de la app no importa ningún paquete externo. Los servicios de la app solo dependen del dominio. Una excepción: `operation-replay.ts` lanza una excepción HTTP desde el dominio (aceptada, ADR-08) |
| Dependencias | **Moderadas y ahora explícitas** | 19 dependencias entre módulos de negocio, 2 ciclos deliberados. Antes había 4 ciclos y 6 dependencias artificiales entre componentes; ahora una prueba fija la lista exacta |
| Modularidad | **Buena, con acoplamiento por entidades** | Ocho módulos en carpetas (spec 021). Los servicios usan entidades de otros módulos dentro de una transacción, por atomicidad: decisión consciente y documentada |
| Escalabilidad | **Adecuada para el tamaño actual** | API sin estado oficial; dos mecanismos en memoria por instancia (ADR-10). Base única, con 5 conexiones en el plan gratuito |
| Seguridad | **Sólida** | Contraseñas con scrypt (coste 32768); token opaco guardado con SHA-256; validación con lista blanca y rechazo de campos extra; cuerpo limitado a 100 KB; CORS por lista; límite de 5 inicios de sesión por minuto; el Administrador queda fuera de toda ruta que no lo nombre |
| Mantenibilidad | **Buena** | 80 suites unitarias, 11 e2e, y ahora pruebas de arquitectura en backend y app |
| Manejo de errores | **Bueno** | Un filtro global convierte todo en JSON uniforme; los errores 5xx no revelan detalles; la saturación del *pool* responde `503` con `Retry-After`. Los `throw new Error` de producción son invariantes internos, que responden `500` opaco |
| Aislamiento por negocio | **Verificado** | Ninguna consulta a una tabla raíz sin `businessId`; las tablas hijas se consultan por su padre; las consultas SQL de reportes filtran por negocio (ADR-09) |

## Hallazgos

Gravedad: **Media** si deja una idea equivocada o un acoplamiento real, **Baja** si es de forma, **Informativa** si es una observación sin cambio.

| ID | Gravedad | Hallazgo | Estado |
| --- | --- | --- | --- |
| A01 | Media | `ReceiptsService` inyectaba dos repositorios del inventario retirado que nunca usaba, y los módulos de compras, ventas y documentos registraban entidades de inventario sin usarlas. Tres módulos vivos (Compras, Ventas y Documentos) dependían de código retirado, con un ciclo Compras ↔ Inventario | **Corregida** |
| A02 | Media | Tres conceptos compartidos vivían en la entidad de otro módulo: `CalculationBasis` y `PaymentMode` en la de compras, y `formatMoney` en el renderizador de PDF. Por eso Flete dependía de Compras (con ciclo), Ventas dependía de Compras y Reportes dependía de Documentos, sin necesitar nada más | **Corregida:** pasaron a `platform/common/domain` |
| A03 | Media | La tabla de relaciones y el diagrama del nivel 3 no coincidían con el código: faltaban Ventas → Documentos, Estiba → Compras y Ventas y Compras → Referencias; decían Mensajería → Documentos y Cuentas, y el código usa Reportes; y el diagrama mostraba una flecha «archivo» de Documentos a Mensajería que no existe en el servidor | **Corregida** (tabla, diagrama derivado y SVG del nivel 3) |
| A04 | Media | Ninguna prueba comprobaba las capas ni las dependencias que la documentación afirmaba | **Corregida:** 10 pruebas en el backend y 6 en la app |
| A05 | Baja | Dos ciclos entre componentes: Documentos ↔ Ventas (Ventas pide el comprobante de una devolución ya confirmada) e Identidad ↔ Auditoría (las guardas registran denegaciones) | **Aceptados** y fijados por la prueba (ADR-08) |
| A06 | Baja | `operation-replay.ts`, en el dominio, importa `@nestjs/common` para lanzar el `409` de un UUID reutilizado | **Aceptada** como única excepción (ADR-08) |
| A07 | Media | El modelo de datos no incluía la migración 031 (`admin_operations`, `businesses.kind`, nuevas columnas de `users`, rol `admin`), y afirmaba que todas las tablas de negocio llevan `business_id`: cuatro tablas hijas no lo llevan | **Corregida** |
| A08 | Media | El C4 nivel 2 no mostraba al Administrador, y el pie de 11 diagramas decía «16 historias» cuando son 17 | **Corregida:** SVG editados y los 11 PNG regenerados |
| A09 | Baja | Rutas de código obsoletas en la documentación (`mercado-app/…`, una ruta de DTO sin su módulo) y rutas abreviadas, ambiguas, en los documentos de los criterios 1 y 2 | **Corregida:** 189 rutas verificadas, ninguna inexistente |
| A14 | Baja | Fuera de la documentación vigente, 221 de 880 rutas citadas ya no existen: 205 en `docs/sdd` y el resto en specs históricas. Son evidencias fechadas, escritas cuando esas rutas existían (por ejemplo `mercado-api/…`, o carpetas anteriores a la spec 021) | **Sin cambio**: reescribirlas falsearía el registro histórico. Quien lea una evidencia antigua debe buscar el archivo en su ubicación actual |
| A10 | Informativa | El aislamiento por negocio no usa seguridad por filas de PostgreSQL. Las tablas hijas dependen de que su padre se haya filtrado | **Sin cambio**, decisión registrada (ADR-09) |
| A11 | Media | La caché de catálogos y el límite de solicitudes viven en la memoria de cada instancia. Con N instancias, el límite de inicio de sesión pasa a 5 por N, y un cambio de catálogo tarda hasta 60 segundos en verse en otra | **Sin cambio**, documentado con su disparador de revisión (ADR-10 y vista de despliegue) |
| A12 | Informativa | `render.yaml` fija `CORS_ORIGINS=http://localhost:8081` en producción. Es inofensivo para la app nativa, pero si algún día se publica una versión web habrá que añadir su origen | **Observación** |
| A13 | Informativa | La capa de aplicación de la app sigue repartida entre pantallas y proveedores, y la de contratos es un objetivo de evolución. El enfoque arquitectónico ya lo reconocía | **Sin cambio** |

## Diagramas

| Diagrama | Resultado de la revisión |
| --- | --- |
| C4 nivel 1, contexto | Correcto. Ya incluía al Administrador. Solo se corrigió el pie («17 historias») |
| C4 nivel 2, contenedores | **Actualizado:** se añadió al Administrador como tercera persona y se corrigió el pie. Se renderizó el PNG y se revisó a ojo |
| C4 nivel 3, componentes | **Actualizado:** Identidad incluye a los comerciantes (HU17); la flecha «archivo» se sustituyó por la real, Mensajería → Reportes («avisos»); el pie remite al detalle. Se renderizó el PNG y se revisó a ojo |
| Dependencias derivadas del código | **Nuevo:** diagrama Mermaid en [componentes arquitectónicos](../02-arquitectura-software/componentes-arquitectonicos.md#relaciones-entre-módulos), validado con el analizador de Mermaid |
| Despliegue | Correcto frente a `render.yaml` y al `Dockerfile`. Se añadió el estado por instancia |
| Modelo de datos | **Actualizado:** migración 031, columnas de `users`, tipo de negocio y la regla de `business_id` |
| C4 nivel 4, secuencia, SOLID y patrones | No se revisaron en profundidad; solo se corrigieron el pie y las rutas de código |

## Matriz de trazabilidad de arquitectura

| Elemento documentado | Código que lo implementa | Prueba que lo protege |
| --- | --- | --- |
| Monolito modular en capas: los controladores delegan en los servicios | `*.controller.ts` | `architecture.spec.ts`: ningún controlador usa repositorios ni TypeORM |
| Los servicios no dependen de los controladores | Servicios y módulos | `architecture.spec.ts`: ningún servicio importa un controlador |
| Funciones de dominio puras en `common/domain` | `platform/common/domain/` | `architecture.spec.ts`: sin Nest ni TypeORM, salvo `operation-replay.ts` |
| El núcleo común no depende de módulos | `platform/common/` | `architecture.spec.ts` |
| Código del inventario aislado (ADR-01) | `retired/inventory/` | `architecture.spec.ts`: solo cinco archivos pueden importarlo; `inventory-scope.spec.ts` |
| Relaciones entre módulos (componentes) | Importaciones entre módulos | `architecture.spec.ts`: lista exacta, sin entradas sobrantes ni faltantes |
| Ciclos aceptados (ADR-08) | Documentos ↔ Ventas; Identidad ↔ Auditoría | `architecture.spec.ts` |
| Dominio de la app sin React Native, Expo ni HTTP | `app/src/domain/` | `layers.test.ts` |
| Servicios de la app sin pantallas ni navegación | `app/src/services/` | `layers.test.ts` |
| Rutas de la app solo dependen de las funcionalidades | `app/src/app/` | `layers.test.ts` |
| Aislamiento por negocio (ADR-09) | `identity.businessId` en cada servicio | Pruebas e2e con dos negocios; [verificación de aislamiento](../01-analisis-de-sistema/08-escenarios-atributos-calidad.md) |
| Autorización en el servidor, lista de rutas del Encargado | `@Roles` en los controladores | `assistant-route-access.spec.ts` (criterio 2) |
| Migraciones explícitas, sin `synchronize` | `platform/database/migrations/` | `migrations.e2e-spec.ts` |
| Estado en memoria por instancia (ADR-10) | `MemoryCache`, `ThrottlerGuard` | `memory-cache.spec.ts`; [verificación de la segunda instancia](verificacion-segunda-instancia-2026-11-17.md) |

## Qué no se cambió, y por qué

- **Ninguna migración tecnológica.** PostgreSQL, NestJS, TypeORM y Expo cubren los requisitos. No hay una medición que justifique Redis, microservicios, una base por comerciante ni seguridad por filas.
- **Los dos ciclos.** Eliminarlos exigiría una interfaz pública por módulo y pruebas de atomicidad, a cambio de un beneficio pequeño. La prueba impide que aparezca un tercero.
- **El nivel 4 y los diagramas de patrones y SOLID.** Su contenido sigue el código de compras y pesaje, que no cambió.

## Pendiente

- **Fusionar la spec 022.** La rama `refactor/022-retirar-inventario` borra `backend/src/retired/` y quita las mismas dependencias muertas con el inventario que corrigió A01; al fusionarla habrá conflictos de texto en `receipts.service.ts`, `receipts.module.ts`, `purchase.module.ts`, `sales.module.ts` y `operations.*`, que se resuelven quedándose con la versión de la 022. Ver el [informe de convergencia SDD](informe-convergencia-sdd-2026-12-01.md).
- La CI de GitHub y el despliegue en Render, tras fusionar (tarea T3909 de la spec).
- Revisar en profundidad el C4 nivel 4 y los diagramas de patrones y SOLID, si se van a citar en el informe final.
- Decidir el estado compartido (ADR-10) cuando producción pase a más de una instancia.

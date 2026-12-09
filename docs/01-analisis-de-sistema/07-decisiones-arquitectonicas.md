# Decisiones arquitectónicas

> **Proyecto:** Gestión comercial mayorista de papa · **Entregable:** 1 · **Versión:** 2.3 · **Actualización:** 1 de diciembre de 2026

## Registro de decisiones

Los códigos CL (clarificación) identifican las decisiones aprobadas durante la especificación del proyecto. Se citan en el resto de la documentación.

| Código | Decisión | Fecha | Trazabilidad |
| --- | --- | --- | --- |
| CL-03 | Tablet Android con Expo, React Native, TypeScript estricto y Expo Router | Sep. 2026 | R01, DA01 |
| — | Monolito modular con NestJS, PostgreSQL y REST `/api/v1`; migraciones explícitas | Sep. 2026 | R03, R07, DA02, DA06 |
| CL-04 | Cada operación lleva un UUID de cliente; un reintento devuelve el resultado original; la versión del registro detecta cambios concurrentes y responde `409` sin sobrescribir. Reutilizar un UUID con datos distintos responde `409` (`operation-id-conflict`). | Sep. 2026; ampliada 29 oct. 2026 | RF21, AC03, DA02 |
| CL-05 | El Encargado opera solo con un reemplazo autorizado por el Mayorista, de máximo 24 horas, revocable y revalidado en el servidor | Sep. 2026 | RF02, AC04 |
| CL-06 | Sesión en almacenamiento seguro y pendientes cifrados por usuario y negocio, bloqueados al cerrar sesión | Sep. 2026 | RF01, RF21, R05 |
| CL-07 | Peso en kilogramos con tres decimales y dinero en céntimos, con redondeo mitad hacia arriba; correcciones por compensación | Sep. 2026 | RF06B, RF07, AC03 |
| CL-08 | Criterios de habilitación de la predicción (ver sección siguiente) | 6 oct. 2026 | RF19, RF20, R04, DA05 |
| CL-09 | Tablet de 10″ a 1280 × 800 horizontal; revisión en 360 × 800 y 1440 × 1024 | Sep. 2026 | AC01, AC05 |
| CL-10 | Auditoría inmutable, consulta exclusiva del Mayorista y conservación mínima de 5 años | Sep. 2026 | RF22, AC04 |
| CL-12 | Devolución comercial idempotente, con efecto compensatorio en cuenta o caja y nuevo comprobante; no modifica la venta original | 28 sep. 2026 | RF10, RF12 |
| CL-13 | Calidad y procedencia por saco de compra y línea de venta; listas administradas por el Mayorista y opción «No informada» | 14 oct. 2026 | RF04, RF18 |
| — | Sin control de existencias (ver ADR) | 7 oct. 2026 | RF08–RF09 retirados |
| — | Referencias comerciales dentro de cada operación (ver ADR) | 14 oct. 2026 | RF03, RF04 |
| CL-MN | Envío manual de documentos por WhatsApp o correo (ver ADR) | 26 oct. 2026 | RF23, RF25, RF26 |
| — | Organización en ocho módulos de negocio y estado de cuenta del comprador (ver ADR) | 29 oct. 2026 | RF27 |
| — | Monorepo con entrega y despliegue continuos (ver ADR) | 29 oct. 2026 | AC03, AC07, AC08, DA06, DA07 |
| — | Despliegue en Render (API) y Supabase (PostgreSQL), plan gratuito (ver ADR) | 20 nov. 2026 | AC01, AC02, AC08, R03 |
| CL-23-01…05 | Administrador de comerciantes que gestiona cuentas sin ver operaciones (ver ADR) | 26 nov. 2026 | RF01, RF28, AC04 |
| — | Reglas de dependencia verificadas por pruebas de arquitectura (ver ADR-08) | 1 dic. 2026 | AC07, DA06 |
| — | Aislamiento por negocio en la aplicación, sin base ni esquema por comerciante (ver ADR-09) | 1 dic. 2026 | R05, AC04, DA03 |
| — | Estado en memoria por instancia, sin Redis por ahora (ver ADR-10) | 1 dic. 2026 | AC06, DA04 |

CL-11 (margen por valoración de lotes) quedó sin efecto con el retiro del control de existencias.

## Alternativas consideradas

| Elección | Alternativa | Motivo y costo asumido |
| --- | --- | --- |
| Monolito modular | Microservicios | Equipo y operación acotados; hay que vigilar el acoplamiento entre módulos. |
| Persistencia local temporal | Cliente siempre conectado | La descarga debe continuar sin red; agrega cifrado, reintentos y revisión de conflictos. |
| PostgreSQL transaccional único | Un almacén por módulo | Operación, cuenta y caja deben confirmarse en una sola transacción. |
| Token opaco y sesión central | Permisos solo en el menú | La revocación y los reemplazos exigen autoridad central en cada operación. |
| Aritmética decimal exacta | Números de punto flotante | Evita diferencias de redondeo en pesos e importes. |
| REST versionada | Acceso SQL desde el dispositivo | Autorización y reglas en una frontera controlada. |
| Envío manual por WhatsApp | WhatsApp Business API | Sin costo por mensaje ni verificación ante Meta; a cambio, no hay confirmación de entrega ni envío programado. |

Consecuencias: un único despliegue simplifica la operación pero exige módulos bien delimitados; la cola local agrega estados y conflictos; escalar horizontalmente requiere medir concurrencia y mantener la autoridad transaccional central.

## ADR-01 · Retiro del control de existencias

**Estado:** aprobado el 7 de octubre de 2026.

Se conserva el historial de cargamentos, sacos, pesos, compras, ventas y despachos, sin inventario, remanentes, disponibilidad, descuentos de stock ni alertas de mercadería. RF08 y RF09 salen del alcance. Deja sin efecto los aspectos de CL-07 y CL-11 basados en disponibilidad y valoración por lote; se mantienen precisión, cuentas, caja, auditoría e idempotencia. Las migraciones y datos históricos se conservan.

## ADR-02 · Referencias comerciales dentro de cada operación

**Estado:** aprobado el 14 de octubre de 2026.

Proveedores, compradores, variedades, calidades, procedencias, transportistas y vehículos no tienen una sección propia en la aplicación: el Mayorista los crea y edita desde el formulario de la operación que está registrando, sin perder el borrador. El Encargado solo selecciona referencias existentes. En el backend estas referencias forman un módulo transversal con su API y sus reglas (por ejemplo, desactivar sin borrar para conservar el historial).

## ADR-03 · Envío manual por WhatsApp o correo

**Estado:** aprobado el 26 de octubre de 2026 y confirmado el 29 de octubre.

La aplicación Android prepara el archivo (comprobante, estado de cuenta, imagen o documento Word), abre WhatsApp o el correo con el archivo adjunto y el Mayorista elige el contacto y confirma. La API autoriza la operación y registra el intento (preparado, compartición solicitada o fallido) sin recibir el contenido del archivo. No hay chat, envío automático ni notificaciones push, y el Encargado no usa la mensajería. La integración con WhatsApp Business API queda como posible evolución.

## ADR-04 · Ocho módulos de negocio y estado de cuenta

**Estado:** aprobado el 29 de octubre de 2026.

El sistema se organiza por proceso de negocio en ocho módulos (Identidad y acceso; Recepción y compras; Ventas y despachos; Cuentas y caja; Costos logísticos; Documentos; Mensajería; Reportes y analítica) más responsabilidades transversales (auditoría, referencias comerciales y sincronización). Documentos genera los archivos y Mensajería los envía. Se agrega HU16/RF27: estado de cuenta del comprador en PDF e imagen. El detalle está en [componentes arquitectónicos](../02-arquitectura-software/componentes-arquitectonicos.md).

## ADR-05 · Monorepo con entrega y despliegue continuos

**Estado:** aprobado el 29 de octubre de 2026.

La documentación y el código conviven en un único repositorio: `docs/` e `img/` para la documentación, `backend/` para la API y, más adelante, `app/` para el cliente Android. Una funcionalidad puede cambiar su documento y su código en el mismo pull request.

`main` es la única rama de entrega y todo cambio llega por pull request. Cada PR pasa la integración continua (tipos, lint, pruebas unitarias y e2e en PostgreSQL, build, auditoría de dependencias e imagen Docker). Cada commit en `main` publica una imagen versionada (entrega continua) y, con el entorno de producción configurado, la despliega, migra, comprueba la salud y revierte si falla (despliegue continuo).

Consecuencias: las migraciones deben ser compatibles con la versión anterior (expandir y luego contraer); las credenciales viven solo en GitHub y en el servidor. Detalle en [entrega y despliegue continuos](../03-diseño-de-software/entrega-y-despliegue-continuos.md).

## ADR-06 · Despliegue en Render y Supabase

**Estado:** aprobado el 20 de noviembre de 2026 ([spec 018](../../specs/018-despliegue-supabase-render/spec.md)).

La API corre como contenedor Docker en Render y la base de datos es un PostgreSQL 17 gestionado en Supabase, los dos en Virginia y en plan gratuito. La API se conecta por el *pooler* de sesión con TLS validado contra el certificado de Supabase. Render despliega cada commit en `main`, y el contenedor aplica las migraciones pendientes antes de arrancar. La arquitectura no cambia: PostgreSQL sigue siendo la única fuente oficial de saldos, y la app solo habla con la API.

Consecuencias:
- Render se duerme tras 15 minutos sin tráfico, y la primera petición tarda cerca de un minuto. La cola de la app reintenta.
- Supabase pausa el proyecto tras 7 días sin uso; se reactiva desde su panel.
- Es un entorno de prueba y demostración. Para producción con uso real conviene un plan de pago o un servidor propio con el despliegue por SSH de ADR-05.

Detalle en la [vista de despliegue](../03-diseño-de-software/vista-de-despliegue.md) y la [guía de despliegue](../03-diseño-de-software/guia-despliegue-supabase-render.md).

## ADR-07 · Administrador de comerciantes sin acceso a operaciones

**Estado:** aprobado el 26 de noviembre de 2026 ([spec 023](../../specs/023-administrador-comerciantes/spec.md)).

Un rol `admin` en un negocio de plataforma único (`businesses.kind = platform`) da de alta comerciantes y les da soporte desde la misma app, en el menú «Comerciantes». No es un «superusuario»: el `RolesGuard` le niega toda ruta que no lo nombre, de modo que un controlador nuevo queda cerrado para él por omisión. Cada acción lleva motivo y `clientOperationId` (tabla `admin_operations`), corre en una transacción y se audita en el comerciante y en la plataforma. Una contraseña temporal obliga al usuario a crear la suya antes de cualquier otra cosa.

Consecuencias:
- El aislamiento por negocio se mantiene: el Administrador nunca lee compras, ventas, cuentas ni reportes de un comerciante.
- Suspender un negocio corta al instante las sesiones de todos sus usuarios; los datos no se borran.
- El primer Administrador lo crea el dueño de la plataforma con `npm run bootstrap:admin` desde su propia terminal; el script se niega si ya existe uno.

## ADR-08 · Reglas de dependencia verificadas por pruebas de arquitectura

**Estado:** implementado el 1 de diciembre de 2026, a partir de la auditoría de arquitectura ([informe](../sdd/informe-arquitectura-2026-12-01.md)).

**Contexto.** La documentación afirmaba capas y relaciones entre componentes, pero nada las comprobaba. Al derivar el grafo de importaciones del código apareció que:

- `ReceiptsService` inyectaba dos repositorios del inventario retirado sin usarlos, y los módulos de compras, ventas y documentos registraban sus entidades.
- `CalculationBasis` (kilogramo o saco) y `PaymentMode` (contado o crédito) vivían en la entidad de compras: Flete y Ventas dependían de Compras solo por esos enums. Del mismo modo, Reportes dependía de Documentos solo por `formatMoney`, una función pura de formato.
- Quedaban dos ciclos entre componentes, ambos deliberados.
- Una función de dominio (`operation-replay.ts`) lanza una excepción HTTP.

**Decisión.**

- Se quitaron las dependencias muertas del inventario, y `CalculationBasis`, `PaymentMode` y `formatMoney` pasaron al núcleo común (`platform/common/domain`). Con eso desaparecieron tres dependencias entre componentes y un ciclo.
- Dos pruebas de arquitectura fijan las reglas: `backend/src/platform/architecture/architecture.spec.ts` y `app/tests/architecture/layers.test.ts`. Comprueban las capas, que el núcleo común no dependa de nada, que el código retirado quede aislado, la lista cerrada de dependencias entre componentes de negocio y los ciclos aceptados.
- Se aceptan dos ciclos: **Documentos ↔ Ventas** (Documentos lee las ventas, y Ventas le pide el comprobante de una devolución una vez confirmada) e **Identidad ↔ Auditoría** (las guardas registran las denegaciones y los endpoints de auditoría usan las guardas). Se acepta una excepción de dominio: `operation-replay.ts`.

**Alternativas descartadas.** Una herramienta de fronteras (`dependency-cruiser`, `eslint-plugin-boundaries`) añade una dependencia para algo que resuelven unas 200 líneas de prueba propia. Extraer una interfaz pública por módulo para eliminar los dos ciclos añade complejidad y exige pruebas de atomicidad (ya descartado en el [estilo arquitectónico](../02-arquitectura-software/estilo-arquitectonico.md)).

**Consecuencias.** Añadir una dependencia entre componentes hace fallar la prueba hasta que se actualice la lista y el [documento de componentes](../02-arquitectura-software/componentes-arquitectonicos.md) en el mismo cambio: es a propósito. Las pruebas no comprueban reglas semánticas, solo importaciones.

**Relación con la spec 022.** La rama `refactor/022-retirar-inventario` (spec 022, aprobada el 23 de noviembre de 2026, con la CI en verde) borra `backend/src/retired/` por completo. Esa rama aún no está fusionada en `main` cuando se escribe este ADR. Al fusionarla, la prueba del código retirado seguirá pasando (ya no hay nada que importar) y su lista de cinco archivos permitidos podrá vaciarse; el resto del ADR no cambia.

## ADR-09 · Aislamiento por negocio en la aplicación

**Estado:** decisión vigente desde septiembre de 2026 (R05, AC04), registrada el 1 de diciembre de 2026.

**Decisión.** Una sola base de datos y un solo esquema para todos los comerciantes. Cada tabla raíz de negocio lleva `business_id` y:

1. El negocio sale siempre de la sesión (`identity.businessId`); nunca del cuerpo ni de la URL de la petición.
2. Toda consulta a una tabla raíz filtra por él. Las tablas hijas (cuotas, líneas, sacos, abonos) se consultan por el id de un padre que ya se cargó con ese filtro.
3. Un recurso de otro negocio responde `404`, igual que uno inexistente, y el intento queda en la auditoría (`authorization.cross-business-denied`).
4. El Administrador de plataforma solo alcanza las rutas que lo nombran (ADR-07).

**Verificación.** La auditoría del 1 de diciembre de 2026 revisó las consultas de los servicios: no encontró ninguna a una tabla raíz sin `businessId`, y las consultas SQL de reportes y analítica filtran por negocio. Hay pruebas e2e con dos negocios ([escenarios de calidad](08-escenarios-atributos-calidad.md), AC04).

**Alternativas descartadas.**

| Alternativa | Por qué no |
| --- | --- |
| Una base de datos por comerciante | Cada migración se repetiría por cada comerciante, y no habría consulta agregada; el costo y la operación crecen con cada alta |
| Un esquema por comerciante | Mismo problema de migraciones y el *pool* de conexiones se fragmenta |
| Seguridad por filas de PostgreSQL (RLS) | Es defensa en profundidad real, pero exige fijar el negocio en cada transacción y revisar el *pool*; no hay hoy un requisito que lo justifique |

**Consecuencias.** El aislamiento depende de la disciplina del código y de las pruebas, y las tablas hijas dependen de que su padre se haya filtrado. Conviene reconsiderar RLS si el número de comerciantes crece mucho o un cliente exige aislamiento contractual.

## ADR-10 · Estado en memoria por instancia

**Estado:** vigente al 1 de diciembre de 2026. Se revisa cuando producción pase de una a más de una instancia con tráfico real.

**Contexto.** La caché de catálogos (60 segundos) y el límite de solicitudes viven en la memoria de cada proceso. Las sesiones, los saldos y todo dato oficial están en PostgreSQL (DA04). Producción corre una instancia; la segunda se probó en el equipo de desarrollo ([spec 016](../../specs/016-second-instance/spec.md)).

**Decisión.** Mantener ese estado en memoria y no introducir Redis ni otro almacén compartido todavía.

**Consecuencias con más de una instancia.**

- Un cambio de catálogo puede tardar hasta 60 segundos en verse en otra instancia.
- El límite de inicio de sesión se cuenta por instancia: con N instancias, el límite efectivo es 5 por minuto multiplicado por N.
- Ningún saldo ni dato financiero depende de este estado.

**Alternativa descartada.** Un Redis compartido añade un servicio, un costo y otro punto de falla para un riesgo que hoy no existe con una instancia. **Disparador para revisarla:** más de una instancia en producción; el riesgo que más pesa entonces es el del límite de inicio de sesión, que es de seguridad y no de datos.

## Condiciones de habilitación de la predicción (CL-08)

- **Historial mínimo:** 26 semanas completas consecutivas por negocio y variedad, con al menos cinco ventas confirmadas válidas por semana.
- **Objetivo:** precio semanal de venta por kilogramo, ponderado por peso. No se imputan fechas, pesos ni precios; las operaciones excluidas se identifican.
- **Evaluación:** las ocho semanas finales se evalúan progresivamente, sin usar datos futuros. El error absoluto medio debe ser al menos 10 % menor que el de la referencia (precio de la semana anterior) y el rango debe contener al menos siete de los ocho valores reales.
- **Acceso:** el Mayorista ve estimaciones solo cuando hay datos suficientes y la evaluación está aprobada. La cobertura objetivo del 80 % no es una garantía estadística.

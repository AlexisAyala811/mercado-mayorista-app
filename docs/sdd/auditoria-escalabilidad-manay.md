# Auditoría de escalabilidad de MAÑAY

**Fecha:** 2 y 3 de diciembre de 2026 · **Especificación:** [036](../../specs/036-escalabilidad/spec.md) · **Evidencia:** [mediciones](evidencia-escalabilidad-2026-12-03/)

**Estado del criterio 8: PARCIALMENTE CUMPLIDO.** Los defectos de escala que se demostraron quedaron corregidos y medidos en este equipo. No hay medición en producción, la integración continua no se ha ejecutado y la rama no está integrada con `main`.

## 1. Tecnologías confirmadas en el repositorio

| Capa | Tecnología |
| --- | --- |
| App | Expo SDK 57, React Native 0.86, React 19, Expo Router |
| API | NestJS 12 (ESM), TypeORM 1, `@nestjs/throttler` 6.7 |
| Base de datos | PostgreSQL 17 |
| Producción prevista | Render (API) y Supabase (PostgreSQL), según la [spec 018](../../specs/018-despliegue-supabase-render/spec.md); no se midió contra ellos |
| Proceso | Spec-Driven Development con la estructura de GitHub Spec Kit |

## 2. Arquitectura actual

```mermaid
flowchart LR
  subgraph T[Tablet o celular]
    UI[Pantallas Expo] --> S[services/api]
    S --> C[(Copia cifrada de catálogos)]
    UI --> Q[(Cola cifrada de capturas)]
    Q --> S
  end
  S -->|REST /api/v1 con token opaco| B{{Balanceador: no existe en producción}}
  B --> A1[API NestJS]
  B -.-> A2[Segunda instancia: probada solo en local]
  A1 --> M1[Caché de catálogos y contadores del límite en memoria]
  A2 -.-> M2[Caché y contadores propios]
  A1 --> P[(PostgreSQL 17: sesiones, operaciones, auditoría)]
  A2 -.-> P
```

### Frontend

- `features/` (pantallas por módulo), `domain/` (reglas puras), `services/` (API, almacenamiento, sincronización) y `ui/` (componentes comunes).
- Las llamadas a la API pasan por `services/`; no se encontró ningún `fetch` en pantallas ni en dominio. Los errores llegan como `ApiError` o `ApiUnavailableError`.
- Los historiales de compras y ventas ya pedían páginas de 20. El pesaje y los selectores usan `FlatList`.

### Backend

- Monolito modular: ocho módulos y piezas transversales, con una prueba de arquitectura que rechaza ciclos y dependencias no permitidas.
- Sesiones en PostgreSQL; ninguna sesión vive en memoria.
- No hay tareas programadas ni trabajos en segundo plano que haya que coordinar entre instancias.
- Escrituras con transacción, bloqueo de fila, versión esperada y `clientOperationId`.
- Pool de 10 conexiones por instancia (`DATABASE_POOL_SIZE`, máximo 50).

## 3. Cómo se midió

| Medición | Guion | Entorno |
| --- | --- | --- |
| Peticiones por pantalla con volumen | [escala-medicion.spec.ts](../../app/e2e/escala-medicion.spec.ts) | Versión web de la app, API y PostgreSQL locales, cerca de 300 compras, 300 ventas y 600 cuentas |
| Carga con varios negocios | [multinegocio/](../../backend/test/load/multinegocio/) con k6 2.4.0 | 10 negocios, 2 010 recepciones, 2 010 ventas, 4 020 cuentas |
| Tiempo de cada consulta | [consultas-bd.mjs](../../backend/test/load/multinegocio/consultas-bd.mjs) | 25 010 recepciones, 25 010 ventas, 50 020 cuentas, 92 MB |
| Dos instancias | [dos-instancias.mjs](../../backend/test/load/multinegocio/dos-instancias.mjs) | Dos procesos de la API sobre una base |

Equipo: Intel i7-14650HX (24 hilos), 16 GB, Windows 11, Node 24.21. **k6, la API y PostgreSQL comparten el equipo**, sin latencia de red. Son comparaciones locales, no la capacidad de producción.

## 4. Diagnóstico inicial y cuellos de botella

| # | Problema demostrado | Causa | Gravedad |
| --- | --- | --- | --- |
| E01 | Deudas y Cobranzas no abrían con unas 600 cuentas | La app descargaba todas las cuentas; el listado ordenaba solo por fecha y con fechas iguales repetía y perdía filas entre páginas | Crítica |
| E02 | Flete y estiba hacía 313 peticiones con unas 300 compras | Una consulta de liquidación por compra para poner nombre a los costos; superaba el límite de 100 por minuto | Crítica |
| E03 | 50 tablets tras una misma dirección: 65,27 % rechazadas | El límite de 100 por minuto se contaba por dirección | Crítica |
| E04 | Mismo orden incompleto en otros listados (caja, reemplazos, encargados, flete, estiba, logística, catálogos, comerciantes) | Sin criterio de desempate | Alta |
| E05 | La caja descargaba todos los movimientos para sumar dos totales | Totales calculados en la app | Media |
| E06 | Los gráficos de reportes pedían las filas de 20 en 20 | Tamaño de página pequeño | Baja |

## 5. Mejoras implementadas

| Problema | Cambio |
| --- | --- |
| E01, E04 | Todos los listados paginados desempatan por `id` |
| E01 | `GET /accounts` filtra por tipo, estado y texto; `GET /accounts/overview` calcula conteos y totales en PostgreSQL; la app pide 50 y ofrece «Cargar más cuentas». La búsqueda ignora tildes y mayúsculas |
| E05 | `GET /accounts/cash/summary`; movimientos de 20 en 20 al desplegarlos |
| E02 | Flete y estiba pide solo costos pendientes, ya nombrados (`operationDate`, `counterpartyName`), y las operaciones de 50 en 50 con «Ver operaciones anteriores» |
| E03 | Límite por sesión (huella SHA-256 del token) y techo por dirección (`THROTTLE_ADDRESS_LIMIT`, 1 500 por minuto). Las rutas de autenticación siguen contando por dirección y el acceso mantiene 5 por minuto |
| E06 | Filas de reportes de 100 en 100 |

Compatibilidad: sin migraciones; los parámetros nuevos son opcionales y una APK anterior sigue funcionando.

## 6. Antes y después

### Pantallas (cerca de 300 operaciones de cada tipo)

| Pantalla | Peticiones antes | Después | Descarga antes | Después |
| --- | --- | --- | --- | --- |
| Deudas | 4, **no abría** | 4, abre | 104 KB | 27 KB |
| Cobranzas | 4, **no abría** | 4, abre | 104 KB | 26 KB |
| Flete y estiba | 313 | 6 | 926 KB | 62 KB |
| Reportes | 14 | 13 | 142 KB | 161 KB (no comparable: el mes en curso tenía 2 y 3 días de datos) |

Las demás pantallas no cambiaron en peticiones ni en descarga. Los tiempos de carga salieron algo más altos el 3 de diciembre, incluso en pantallas sin cambios (el equipo se había reiniciado), así que no se usan para comparar.

| Antes | Después |
| --- | --- |
| ![Deudas sin abrir](evidencia-escalabilidad-2026-12-03/debts-antes.png) | ![Deudas con página y totales del servidor](evidencia-escalabilidad-2026-12-03/debts-despues.png) |

### Carga con k6 (una instancia, 60 s sostenidos)

| Usuarios | Solicitudes | rps | Promedio | Mediana | P95 | P99 | Errores | CPU media / máx. | Memoria máx. | Conexiones máx. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 antes | 961 | 11,8 | 12 ms | 8 ms | 25 ms | 122 ms | 0 % | 9 / 39 % | 238 MB | 4 |
| 10 después | 944 | 11,4 | 11 ms | 7 ms | 24 ms | 137 ms | 0 % | 9 / 19 % | 240 MB | 3 |
| 50 antes | 4 634 | 55,9 | 9 ms | 6 ms | 20 ms | 108 ms | 0 % | 24 / 44 % | 361 MB | 6 |
| 50 después | 4 565 | 51,7 | 10 ms | 6 ms | 23 ms | 117 ms | 0 % | 26 / 88 % | 333 MB | 7 |
| 100 antes | 9 050 | 108,2 | 10 ms | 6 ms | 23 ms | 108 ms | 0 % | 40 / 73 % | 351 MB | 10 |
| 100 después | 9 130 | 97,7 | 11 ms | 7 ms | 31 ms | 115 ms | 0 % | 49 / 90 % | 378 MB | 9 |
| 200 antes | 17 893 | 213,7 | 13 ms | 9 ms | 40 ms | 101 ms | 0 % | 68 / 99 % | 501 MB | 10 |
| 200 después | 18 187 | 168,5 | 15 ms | 9 ms | 47 ms | 125 ms | 0 % | 74 / 100 % | 463 MB | 10 |

CPU: 100 % equivale a un núcleo. Cero fugas entre negocios y cero consultas lentas registradas en todas las corridas.

**Cómo leer esta tabla.** Las correcciones no buscaban bajar la latencia, y no la bajaron. El guion también cambió: antes los usuarios virtuales compartían 10 sesiones; después cada uno abre la suya, como una tablet. Esos inicios de sesión cuentan en la duración y reducen los rps calculados. El P95 a 100 y 200 usuarios quedó algo más alto, medido en otro día y tras un reinicio; no se puede atribuir a una causa con estos datos. Los usuarios esperan entre 1,5 y 3,5 s entre acciones: no se buscó el punto de saturación.

### Red compartida: 50 usuarios tras una sola dirección

| | Solicitudes | Errores | Rechazos por límite | P95 |
| --- | --- | --- | --- | --- |
| Antes | 4 175 | 65,27 % | 2 659 | 18 ms |
| Después | 4 522 | 0 % | 0 | 21 ms |

### Dos instancias detrás de un balanceador local

| Usuarios | Solicitudes | rps | P95 | P99 | Errores | CPU media / máx. | Memoria máx. | Conexiones máx. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | 9 069 | 96,3 | 20 ms | 126 ms | 0 % | 61 / 111 % | 642 MB | 8 |
| 200 | 18 247 | 169,0 | 20 ms | 113 ms | 0 % | 91 / 126 % | 624 MB | 13 |

## 7. Multiempresa y concurrencia

`businessId` sale siempre de la sesión y las consultas filtran por él; los roles se comprueban en el servidor. Los dos endpoints nuevos son solo del Mayorista. Pruebas nuevas contra PostgreSQL:

| Prueba | Resultado |
| --- | --- |
| Tres negocios escriben a la vez; cada total incluye solo lo propio y los identificadores ajenos responden `404` | Correcto |
| El mismo `clientOperationId` enviado cinco veces a la vez | Un solo registro |
| Pagos y sacos simultáneos sobre la misma versión | Uno `201`, el resto `409` |
| 130 cuentas con la misma fecha recorridas por páginas | Cada una, una vez |
| Totales, caja y búsqueda del servidor frente a los ejemplos que antes calculaba la app | Iguales |
| Límite por sesión, techo por dirección y autenticación por dirección | Correcto |

Archivos: [multitenant-scale.e2e-spec.ts](../../backend/test/multitenant-scale.e2e-spec.ts) y [rate-limit.e2e-spec.ts](../../backend/test/rate-limit.e2e-spec.ts). En la carga, además, se pidieron operaciones de otro negocio y ninguna se entregó.

## 8. Escalado horizontal

Comprobado con dos procesos sobre la misma base:

| Aspecto | Observado |
| --- | --- |
| Sesión creada en una instancia, usada en la otra | Válida |
| La misma venta enviada a la vez a las dos | Un solo registro |
| Variedad creada en una, consultada en la otra | No aparece al instante; sí al vencer el plazo de la caché |
| Límite de 5 por minuto repartido entre las dos | Aceptó 10: cada instancia cuenta por su lado |

La API admite una segunda instancia sin perder datos ni duplicar operaciones, con **dos límites**: la lista de referencias puede tardar hasta 60 s y los límites de solicitudes (incluido el de acceso) se multiplican por el número de instancias. En producción no existe balanceador ni segunda instancia.

## 9. PostgreSQL 17

Consultas con 25 010 operaciones de cada tipo y 50 020 cuentas (mediana de 5, [antes](evidencia-escalabilidad-2026-12-03/consultas-antes.json) y [después](evidencia-escalabilidad-2026-12-03/consultas-despues.json)):

| Consulta | Mediana |
| --- | --- |
| Historiales de compras y ventas, con página y búsqueda | 11–33 ms |
| Totales de ventas de 95 días | 95 ms |
| Resumen de cuentas (nuevo) | 12 ms |
| Página filtrada de cuentas (nueva) | 17 ms |
| Búsqueda en cuentas por cobrar (nueva) | 142 ms |
| Resumen de caja (nuevo) | 7 ms |
| Costos de flete pendientes | 5 ms |
| Exportar el detalle de ventas (155 KB) | 421 ms |

- **No se añadieron índices.** Los existentes bastan para las consultas medidas; un índice nuevo encarecería las escrituras sin una consulta que lo pida.
- La búsqueda en cuentas lee la contraparte y la referencia de todas las cuentas del negocio: crece de forma lineal. Si pasa de medio segundo, el siguiente paso es `pg_trgm` o una columna de búsqueda.
- La paginación es por desplazamiento. Con los volúmenes medidos no muestra degradación relevante.
- Concurrencia: bloqueos de fila en las escrituras con dinero; en la carga no se observaron conexiones esperando bloqueos.
- Mantenimiento pendiente: las sesiones vencidas y los eventos de auditoría crecen sin depuración. La auditoría no debe borrarse; las sesiones vencidas sí podrían purgarse con una tarea especificada.

## 10. Caché

| Caché | Qué guarda | Clave | Vigencia e invalidación | Si falla |
| --- | --- | --- | --- | --- |
| `MemoryCache` / `CatalogCache` (API, [spec 013](../../specs/013-catalog-cache/spec.md)) | Páginas de compradores, proveedores y variedades. Nunca saldos ni operaciones | Negocio, catálogo y página | 60 s; se invalida al escribir en esa instancia; máximo 500 entradas | Se lee de PostgreSQL |
| Copia cifrada de catálogos (app, [operation-catalog-cache.ts](../../app/src/services/catalogs/operation-catalog-cache.ts)) | Catálogos para capturar sin conexión | Negocio y usuario | Se renueva en cada consulta con conexión; sin vencimiento propio, muestra la fecha guardada | Solo se usa si la API no está disponible y la sesión sigue vigente; el servidor revalida al sincronizar |

**Redis: no se incorpora.** No hay consulta que lo necesite, la caché actual no guarda datos financieros y el único costo medido de tener dos instancias es la demora de las referencias y los contadores separados. Se reconsiderará al desplegar más de una instancia (tarea T1604 de la [spec 016](../../specs/016-second-instance/tasks.md)). PostgreSQL sigue siendo la fuente de verdad.

## 11. Frontend: lo que se revisó y no se cambió

- Hay componentes grandes: `purchase-sheet.tsx` (994 líneas), `purchase-flow-screen.tsx` (683), `login-screen.tsx` (680), `accounts-screen.tsx` (636). Es deuda de mantenimiento; no se midió un problema de rendimiento que justifique dividirlos en este cambio.
- Las listas que acumulan páginas («Cargar más») no están virtualizadas. No se midieron re-renderizados ni memoria en un dispositivo físico.
- Los formularios de compra y venta descargan los catálogos completos porque la captura sin conexión los necesita.
- Los gráficos de reportes y «ventas por cliente» todavía descargan todas las filas del periodo.

## 12. Limitaciones

- Sin medición en Render, Supabase ni una red real; sin pruebas destructivas en ningún entorno compartido.
- Sin tablet física: la app se midió en su versión web.
- Integración continua sin ejecutar en GitHub.
- La rama de trabajo está por detrás de `main`, que incluye un rediseño visual (spec 030). Habrá que resolver conflictos y repetir las pruebas.
- No se buscó el punto de saturación ni se probaron cargas de horas.
- Límites y caché por instancia; sin balanceador de producción.
- El límite de acceso (5 por minuto y dirección) impide que 10 tablets de una misma red inicien sesión en el mismo minuto. Se mantiene como protección.
- La exportación de reportes es síncrona.

## 13. Recomendaciones, por orden

1. Integrar `main`, abrir el PR y obtener la integración continua en verde.
2. Repetir k6 contra un entorno de ensayo en Render y Supabase, con un volumen parecido y sin tocar datos reales.
3. Paginar o agregar en el servidor los datos de los gráficos y de «ventas por cliente».
4. Antes de una segunda instancia, compartir los contadores del límite (T1604).
5. Especificar la purga de sesiones vencidas.
6. Virtualizar las listas acumuladas si una medición en tablet lo muestra.

## 14. Criterios de aceptación

| Condición | Estado | Evidencia |
| --- | --- | --- |
| Frontend modular y optimizado | Parcial | Capas respetadas y pantallas críticas corregidas; quedan los puntos de la sección 11 |
| Backend modular | Cumplido | Prueba de arquitectura en la suite unitaria |
| Paginación eficiente | Cumplido en lo medido; parcial en gráficos | Secciones 6 y 11 |
| Consultas justificadas y optimizadas | Cumplido con 25 000 operaciones | Sección 9 |
| Aislamiento multiempresa demostrado | Cumplido en local | Sección 7 |
| Concurrencia correcta | Cumplido en los casos probados | Secciones 7 y 8 |
| Caché documentada y verificada | Cumplido en local | Secciones 8 y 10 |
| Pruebas de carga reproducibles | Cumplido en local | Sección 3 |
| Sin regresiones | Verificado en local; falta la CI | Sección 15 |
| Escalado horizontal en producción | No demostrado | Sección 8 |

## 15. Verificación

| Comprobación | Resultado |
| --- | --- |
| Backend: tipos, lint, compilación y auditoría de dependencias | Correctos (avisos de lint preexistentes y uno falso positivo en `preparar.mjs`) |
| Backend: pruebas unitarias | 83 suites, 405 pruebas |
| Backend: integración contra PostgreSQL 17 | 15 suites, 121 pruebas y 1 omitida |
| Contrato OpenAPI | Regenerado; 3 de 3 |
| App: tipos y lint | Correctos |
| App: Jest | 117 suites, 795 pruebas; 84,68 % de líneas |
| App: extremo a extremo sobre base vacía | 73 pruebas correctas y 13 omitidas (capturas y mediciones, que se activan aparte) |

### Reproducir

Con `npm run build` en `backend/`, k6 en el `PATH`, las variables `DATABASE_*` apuntando a una base desechable y `LOAD_PASSWORD`:

```bash
node test/load/multinegocio/correr.mjs --salida ../resultados --niveles 10,50,100,200
```

Con `--instancias 2` se mide detrás del balanceador local y con `--misma-ip`, la red compartida.

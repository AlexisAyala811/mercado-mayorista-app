# Historial de cambios

## 2.14 · 8 de diciembre de 2026

### Integración de las auditorías con `main`

- Rama `feat/auditoria-rubrica`: las specs 032 a 039 se integran con `main` hasta la spec 031 (interfaz sin cuadros).
- Renumerados para no chocar: la auditoría de arquitectura pasa de la spec 031 a la 039, y la migración de concurrencia a `202612080033`.
- En la interfaz prevalece el diseño de `main`; sobre él se volvieron a aplicar los objetivos táctiles de 48 px y los grises legibles.
- Importes sin «.00» en documentos y reportes (CL-31-11), ahora en el núcleo común.
- Verificado en local: 427 pruebas unitarias y 154 e2e del backend (1 omitida) y 862 de la app.
- Pruebas de extremo a extremo: tras la integración fallaban 23. Se recuperaron correcciones de la spec 035 perdidas al integrar (contraste, desbordes en celular, columnas del resumen y objetivos táctiles) y las pruebas siguen los nombres de la spec 031; el abono a un productor se prueba desde Deudas (CL-31-15).
- En celular, la pizarra de precios nombra cada cifra y «Otros cargos» ocupa su propia línea. El botón «+ Registrar carro» y las filas de estiba por liquidar tienen nombres accesibles acordes con lo que muestran.
- Resultado local: 85 pruebas de Playwright aprobadas y 1 omitida (medición de escala), con las capturas activadas; se revisaron a ojo algunas pantallas. **Pendiente:** revisar el resto de pantallas y la tablet física.

### CI, despliegue y carga

- La CI de GitHub quedó en verde en la rama, incluidas las pruebas de extremo a extremo; se cerraron las tareas que dependían de ella.
- Render desplegará solo si pasan las comprobaciones del commit (spec 018, sin comprobar hasta fusionar).
- [Carga con k6 sobre el código integrado](docs/sdd/evidencia-carga-2026-12-08/README.md), en local.
- [Informe final](docs/informe-final.md) con el estado de cada criterio y lo que no está demostrado.

## 2.13 · 3 de diciembre de 2026

### Dominio, DNS y CDN (criterio 10, parcial)

- [Informe](docs/sdd/informe-dominio-dns-cdn.md) y [spec 038](specs/038-dominio-dns-cdn/spec.md), con mediciones de producción y pasos manuales.
- La API marca sus respuestas `private, no-store`, y el límite por dirección puede usar la que informa Cloudflare (`CLIENT_ADDRESS_HEADER`, activada en `render.yaml`).
- Script de solo lectura `.github/scripts/check-domain.mjs` para comprobar DNS, HTTPS, caché y límite.
- Pendiente: comprar el dominio, DNS, caché en el borde, desplegar y repetir las comprobaciones.

## 2.12 · 3 de diciembre de 2026

### Concurrencia e idempotencia (criterio 9)

- [Auditoría de concurrencia](docs/sdd/auditoria-concurrencia-manay.md) y [spec 037](specs/037-concurrencia/spec.md), con pruebas antes y después.
- **Ocho defectos corregidos:** reintentos alterados que se daban por buenos, un `500` al reutilizar un identificador de anulación, consultas de cuentas que fallaban durante los cobros, ediciones simultáneas que perdían campos, revocaciones repetidas y la cola sin conexión que rechazaba operaciones ante un `429`.
- Migración `202612080033`: motivo de anulación de venta y un solo movimiento de caja por tipo y origen. **Antes de desplegar**, comprobar que producción no tenga movimientos repetidos.
- 20 pruebas concurrentes con tres negocios y 13 reglas de consistencia de saldos y caja.
- Pendiente: integrar `main`, la CI y repetir en un entorno de ensayo.

## 2.11 · 3 de diciembre de 2026

### Escalabilidad del frontend y del backend (criterio 8)

- [Auditoría de escalabilidad](docs/sdd/auditoria-escalabilidad-manay.md) y [spec 036](specs/036-escalabilidad/spec.md), con mediciones antes y después.
- **Tres defectos de escala corregidos:** Deudas y Cobranzas no abrían con unas 600 cuentas; Flete y estiba hacía 313 peticiones; y varias tablets tras una misma red se rechazaban entre sí (65 % con 50 usuarios).
- El servidor filtra y suma cuentas y caja (`GET /accounts/overview`, `GET /accounts/cash/summary`); todos los listados paginados ordenan sin ambigüedad.
- El límite de solicitudes se cuenta por sesión, con un techo por dirección (`THROTTLE_ADDRESS_LIMIT`). El inicio de sesión no cambia.
- Carga k6 con varios negocios (10 a 200 usuarios), dos instancias y consultas con 25 000 operaciones, medidas en local. Sin Redis, sin índices nuevos y sin migraciones.
- Pendiente: integrar `main`, la CI y medir en Render y Supabase.

## 2.10 · 2 de diciembre de 2026

### Interfaz en celular y tablet, y accesibilidad (criterio 7)

- [Informe de interfaz](docs/sdd/informe-interfaz-2026-12-02.md) y [spec 035](specs/035-interfaz-responsive-accesible/spec.md), con comparativos antes y después.
- **Tres problemas que impedían trabajar, corregidos:** en celular no se podía anular ventas ni compras, había pestañas y botones inalcanzables, y en tablet vertical no se leía el peso escrito.
- Contraste WCAG AA en todo el texto medido (362 pares fallaban), cabecera en tablet vertical, acceso en horizontal y la tecla «Siguiente» del teclado Android.
- Entre 760 y 1099 px la rejilla de sacos pasa de 5 a 3 columnas.
- Nuevas pruebas de interfaz en cuatro tamaños; revisión de teclado y giro en emuladores de celular y tablet. Falta la tablet física.

## 2.9 · 2 de diciembre de 2026

### Auditoría funcional y pruebas de extremo a extremo (criterio 6)

- [Informe funcional](docs/sdd/informe-funcional-e2e-2026-12-02.md) y [spec 034](specs/034-auditoria-funcional-e2e/spec.md).
- **Seis defectos corregidos.** El más grave: escribir completo el nombre de un comprador borraba su teléfono al guardar la venta (regresión de la 2.8). Además: operaciones sin nombre en flete y estiba, avisos de mensajería ilegibles, motivo de anulación que se borraba, registro de venta que no se limpiaba del todo y controles de menos de 48 px.
- **56 pruebas de extremo a extremo**, con flujos que escriben y se comprueban en la API, y permisos pedidos directamente al servidor.
- Los avisos de mensajería incluyen el nombre de la contraparte y la fecha de vencimiento como fecha civil.
- Nuevo flujo de GitHub Actions `e2e.yml`, todavía sin ejecutar en GitHub.
- Quedan decisiones abiertas (H01–H06 del informe); la principal: no hay pantalla para editar ni desactivar referencias.

## 2.8 · 2 de diciembre de 2026

### Pruebas unitarias e integración (criterio 5)

- [Informe de pruebas](docs/sdd/informe-pruebas-2026-12-02.md) y [spec 033](specs/033-pruebas-unitarias-integracion/spec.md).
- **Dos defectos corregidos:** un cambio vacío sobre referencias respondía `200` y registraba un cambio inexistente; y borrar el teléfono de un comprador en la venta no lo borraba.
- **Integración:** cuentas de Encargados y reemplazos, y referencias comerciales con la caché encendida. **Unitarias:** exportación de reportes, almacenamiento de la sesión y envío del estado de cuenta.
- Backend: 399 pruebas unitarias y 113 de integración; cobertura combinada de 92,2 % a 95,2 %. App: 789 pruebas.
- La CI falla ahora si la cobertura baja de los mínimos fijados en `backend/jest.config.mjs` y `app/package.json`.

## 2.7 · 1 de diciembre de 2026

### Desarrollo basado en SDD (criterio 4)

- **Informe de convergencia SDD:** [informe](docs/sdd/informe-convergencia-sdd-2026-12-01.md) con el estado de las 32 specs y [el estado de cada una de las 556 tareas](docs/sdd/convergencia-sdd-tareas-2026-12-01.md); [spec 032](specs/032-convergencia-sdd/spec.md) y [aclaraciones](docs/sdd/aclaraciones-convergencia-sdd-2026-12-01.md) (CL-SD01 a CL-SD07).
- **Esta rama está por detrás de `main`** (29 commits) y la spec 022 (retirar el inventario) está implementada pero sin fusionar. La spec nueva pasó del número 025 al 031 (hoy 039) porque `main` ya usa del 025 al 030.
- **Planes** para las specs 015 a 021 y 039, que solo tenían spec y tareas.
- **Tareas:** 14 de verificación cerradas con sus pruebas enlazadas y una prueba nueva (HU04); 5 tareas grandes divididas en 10; 17 tareas que describían inventario o margen retirados marcadas como sustituidas o anotadas; evidencia enlazada a 51 tareas; líneas de estado de 9 specs corregidas.

### Backend y app

- **Margen comercial retirado del código:** se borra `ReportsService.commercialMargin` (unas 120 líneas de SQL sin uso) y la función de la app; la ruta sigue respondiendo `410` y figura como obsoleta en OpenAPI.
- **Pruebas de la app:** `testTimeout` de 20 s, porque una prueba superó los 5 s bajo carga.

## 2.6 · 1 de diciembre de 2026

### Arquitectura (criterio 3: arquitectura de bajo y alto nivel)

- **Auditoría de arquitectura:** [informe](docs/sdd/informe-arquitectura-2026-12-01.md) con 14 hallazgos y una matriz de trazabilidad; [verificación](docs/sdd/verificacion-arquitectura-2026-12-01.md) y [spec 039](specs/039-auditoria-arquitectura/spec.md).
- **Pruebas de arquitectura:** [backend](backend/src/platform/architecture/architecture.spec.ts) (capas, núcleo común, código retirado aislado, lista exacta de dependencias entre componentes y dos ciclos aceptados) y [app](app/tests/architecture/layers.test.ts) (dominio sin React Native ni Expo, servicios sin pantallas).
- **ADR-08, ADR-09 y ADR-10:** reglas de dependencia comprobadas por pruebas, aislamiento por negocio en la aplicación (con las alternativas descartadas) y estado en memoria por instancia.
- **Diagramas:** C4 nivel 2 con el Administrador; C4 nivel 3 con Identidad y comerciantes y la flecha real Mensajería → Reportes; nuevo diagrama de dependencias derivado del código; modelo de datos con la migración 031; pie de los 11 diagramas con 17 historias.

### Backend

- **Sin cambio de comportamiento:** `ReceiptsService` y los módulos de compras, ventas y documentos dejan de depender del inventario retirado. `CalculationBasis`, `PaymentMode` y `formatMoney` pasan al núcleo común (`platform/common/domain`), con lo que desaparecen tres dependencias entre componentes y un ciclo.

## 2.5 · 1 de diciembre de 2026

### Análisis del sistema (criterio 2: análisis y diseño)

- **Nuevo [procesos, casos de uso y flujos](docs/01-analisis-de-sistema/10-procesos-y-casos-de-uso.md):** 27 casos de uso, proceso actual y soportado, y 9 diagramas UML (casos de uso, actividad y secuencia) contrastados con el código.
- **Nuevo [reglas de negocio](docs/01-analisis-de-sistema/11-reglas-de-negocio.md):** 31 reglas con su código y su prueba. La regla del límite de crédito autorizado por el Mayorista (RN11) no estaba documentada.
- La [matriz de trazabilidad](docs/01-analisis-de-sistema/09-matriz-de-trazabilidad.md) añade casos de uso, reglas y API; los [diagramas de estados](docs/03-diseño-de-software/diagramas-de-estados.md) añaden la cola de sincronización de la app.
- Nuevo [informe de hallazgos](docs/sdd/informe-hallazgos-analisis-2026-12-01.md) con 13 hallazgos.

### Backend

- **Pruebas (H12):** 4 pruebas del servicio de reemplazos y 6 e2e en PostgreSQL protegen los límites de las devoluciones comerciales, el rechazo de reemplazos superpuestos y la atomicidad de ventas, compras y abonos cuando falla la auditoría. Backend: 374 pruebas unitarias y 88 e2e.
- **Contrato (H09, H11):** las cuatro operaciones de `/inventory/*` quedan marcadas como obsoletas en OpenAPI, y cuatro rutas de lectura de referencias declaran sus roles de forma explícita, sin cambio de comportamiento.
- **Seguridad (H01):** la API ya no responde al Encargado en nueve rutas de historial y comprobantes (`/purchases/history`, `/purchases/history/summary`, `/purchases/payment-status`, `GET /sales`, `/sales/summary`, `GET /receptions` y los tres PDF de `/receipts`), que la matriz de autorización le niega. Una prueba unitaria fija la lista de rutas abiertas al Encargado y una prueba e2e comprueba los `403`. [Verificación](docs/sdd/verificacion-autorizacion-encargado-2026-12-01.md).

## 2.4 · 1 de diciembre de 2026

### Análisis del sistema (criterio 1: problema y requerimientos)

- **Nuevo [problema, objetivos y alcance](docs/01-analisis-de-sistema/00-problema-objetivos-alcance.md):** reúne los problemas P01–P09, los objetivos OBJ01–OBJ10, las necesidades, el alcance dentro y fuera, y declara que nada está validado con comerciantes.
- **Nueva [matriz de trazabilidad](docs/01-analisis-de-sistema/09-matriz-de-trazabilidad.md):** problema, objetivo, historia, requisito, funcionalidad y prueba para RF01–RF28, y evidencia de AC01–AC08.
- **HU17** da historia al RF28 (Administrador de comerciantes). **OBJ10** cubre HU10, HU15 y HU16, pendiente de confirmación del usuario.
- **Criterios Dado / Cuando / Entonces** para RF03, RF11, RF17 y RF28; RF03 se asocia a HU01–HU03.
- Corregida la brecha de RF27 (ya implementado) y alineados el índice de specs y los encabezados de las specs 007 y 009 con sus tareas.
- Cinco [aclaraciones pendientes](docs/sdd/aclaraciones-requisitos-2026-12-01.md) (CL-RQ01–05) sobre validación con usuarios, línea base de OBJ03, RF11, datos personales y evidencia de AC02, AC05 y AC08.

## 2.3 · 25 de noviembre de 2026

### Documentación

- **Despliegue en Render y Supabase en la documentación principal:** README, decisiones arquitectónicas (ADR-06), C4 nivel 2 (tabla y diagrama) y entrega y despliegue continuos. La arquitectura sigue nombrando PostgreSQL 17; Supabase y Render aparecen donde se describe dónde corre el sistema.

## 2.2 · 29 de octubre de 2026

### Backend

- **Cuotas anuladas:** al anular una compra o venta a crédito, sus cuotas pasan al nuevo estado `voided` en lugar de `paid`, que daba a entender un cobro o pago. La migración `InstallmentVoidedState1793232000027` reclasifica las cuotas de cuentas ya anuladas.
- **Accesos a otro negocio (AC04):** las consultas de ventas, cuentas, recepciones, liquidaciones y comprobantes PDF registran en auditoría (`authorization.cross-business-denied`) el intento sobre un recurso de otro negocio; la respuesta sigue siendo un `404`.
- **Configuración:** nueva variable `TRUST_PROXY` para que el límite de intentos de inicio de sesión use la IP real detrás de un proxy; OpenAPI se desactiva por defecto en producción.

### SDD en el repositorio

- Se incorporan la constitución (`.specify/memory/`), las especificaciones 001–008 (`specs/`) y las decisiones y evidencias (`docs/sdd/`); sus enlaces internos vuelven a funcionar y la CI de documentación los verifica.
- Los cambios del backend del 29 de octubre quedan registrados como decisión, secciones fechadas en las specs 001, 004 y 005, tareas con evidencia y [verificación](docs/sdd/verificacion-backend-2026-10-29.md). HU16 queda pendiente de especificar en la spec 006.

## 2.1 · 29 de octubre de 2026

### Monorepo

- El backend (`mercado-api`) se incorpora en `backend/` conservando su historial. La documentación enlaza a `backend/src`.

### Entrega y despliegue continuos (ADR-05)

- `backend-ci.yml`: en cada PR, tipos, lint, pruebas unitarias, build, `npm audit` sin vulnerabilidades altas, migraciones y pruebas e2e en PostgreSQL 17 e imagen Docker.
- `backend-cd.yml`: en cada push a `main`, CI completa, publicación de la imagen en GitHub Container Registry y despliegue automático con migración, comprobación de salud y reversión cuando el entorno `production` está configurado.
- `docs-ci.yml`: verificación de enlaces y anclas de la documentación.
- `backend/deploy/`: compose de producción (API solo en `127.0.0.1`, OpenAPI desactivado) y script de despliegue.
- Nuevo documento [entrega y despliegue continuos](docs/03-diseño-de-software/entrega-y-despliegue-continuos.md).

### Backend

- Las pruebas e2e se ejecutan de forma secuencial (las suites compartían la base y migraban en paralelo).
- La prueba de migraciones y el script de respaldo comparan con las migraciones registradas en lugar de un número fijo.
- Dependencias: corregidas las vulnerabilidades altas de `body-parser` y `multer`.

## 2.0 · 29 de octubre de 2026

### Organización en módulos

- El sistema se organiza en **ocho módulos de negocio** (Identidad y acceso; Recepción y compras; Ventas y despachos; Cuentas y caja; Costos logísticos; Documentos; Mensajería; Reportes y analítica) y responsabilidades transversales (auditoría, referencias comerciales, sincronización). Sustituye la lista de diez responsabilidades de la versión 1.x.
- `componentes-arquitectonicos.md` pasa a ser la referencia única de módulos, con la correspondencia a las carpetas de `mercado-api`.

### Alcance

- Nuevas historias **HU15** (compartir PDF, Word e imágenes) y **HU16** (estado de cuenta del comprador), y requisitos **RF25–RF27**.
- **RF23** se redefine como recordatorio manual por WhatsApp o correo (ADR-03); deja de estar «por definir».
- **RF04, HU01 y HU03** incorporan calidad y procedencia por saco y por línea de venta (CL-13).
- HU09 agrupa flete y estiba en Costos logísticos.
- Nuevas decisiones: ADR-02 (referencias dentro de cada operación), ADR-03 (envío manual), ADR-04 (ocho módulos) y la ampliación de CL-04 (UUID reutilizado → `409`).
- Requisitos y escenarios de calidad indican su estado de evidencia y las brechas conocidas (RF11, AC04).

### Documentos nuevos

- Modelo de datos (diagrama entidad-relación).
- Diagramas de estados de recepción, venta, cuenta, costos logísticos y envíos.
- Vista de despliegue (Docker Compose).
- Glosario con los códigos CL.
- Este historial de cambios.

### Mejoras editoriales

- Se eliminaron secciones duplicadas (tabla de responsabilidades, organización de datos comerciales, condiciones CL-08, ejemplos de saldos, escenarios repetidos).
- Se retiraron las aclaraciones repetitivas y las referencias al ejemplo académico.
- `enfoque-aquitectonico.md` se renombra a `enfoque-arquitectonico.md`.

### Diagramas

- C4 nivel 3 rehecho con los ocho módulos.
- Arquitectura inicial, estilo, C4 nivel 1 y nivel 2 muestran WhatsApp / correo como sistema externo y el envío manual; se corrigió el texto superpuesto del cilindro de PostgreSQL en el nivel 2.
- Pie de todos los diagramas actualizado a 16 historias y 8 módulos.

## 1.x · 6–13 de octubre de 2026

Primer entregable: análisis del sistema, arquitectura, diseño interno de compras y pesaje, y modelo C4 con catorce historias.

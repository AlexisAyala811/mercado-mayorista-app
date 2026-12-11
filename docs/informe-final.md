# MAÑAY: informe final

**Curso:** Arquitectura de Software · **Estudiante:** Alexis Ayala · **Docente:** ________________________ · **Fecha:** 10 de diciembre de 2026

**Repositorio:** <https://github.com/AlexisAyala811/mercado-mayorista-app>, rama `main`

## 1. Resumen

MAÑAY registra la recepción y el pesaje por saco, las compras, las ventas, las cuentas por cobrar y por pagar, la caja, el flete y la estiba de un comerciante mayorista de papa. Es una aplicación Android para tablet y celular que se comunica con una API central sobre PostgreSQL.

Este informe recorre los criterios de evaluación con lo que está demostrado y lo que falta. Las mediciones se hicieron en un equipo de desarrollo, salvo donde se dice «producción». «Cumplido» significa que hay evidencia en el repositorio; «Parcial», que una parte no está demostrada.

| N.° | Criterio | Estado | Lo que falta |
| ---: | --- | --- | --- |
| 1 | Problema y requerimientos | Cumplido | Validar el problema con comerciantes |
| 2 | Análisis y diseño | Cumplido | Revisión con usuarios |
| 3 | Arquitectura de alto y bajo nivel | Cumplido | |
| 4 | Spec-Driven Development | Cumplido | Ciclo completo con evidencia; 134 tareas abiertas y clasificadas, la mayoría de dispositivo o diseño |
| 5 | Pruebas unitarias e integración | Cumplido | |
| 6 | Pruebas de extremo a extremo | Cumplido | Devoluciones y algunos casos sin pantalla |
| 7 | Interfaz y experiencia de usuario | Cumplido | Medida de forma automática y probada en celular y emulador; falta tablet física, lector de pantalla y comerciantes |
| 8 | Escalabilidad del frontend y backend | Cumplido | Medido con 2 instancias hasta 200 usuarios; la CPU de la API se acerca a su límite |
| 9 | Escalabilidad de la base de datos | Cumplido | Medida con 5 negocios y 200 usuarios; memoria justa en el plan gratuito de Supabase y conexiones sin medir |
| 10 | Dominio, DNS y CDN | Parcial | Dominio propio y caché en la CDN |
| 11 | Caché | Cumplido | |
| 12 | Integración y despliegue continuos | Cumplido | PR 57 fusionado con 13 checks en verde; Render desplegó solo después del último check de `main` y producción respondió ([T1809](../specs/018-despliegue-supabase-render/tasks.md)) |
| 13 | Pruebas de carga con k6 | Cumplido | Producción: 200 usuarios y 5 negocios sin errores ([evidencia](sdd/evidencia-carga-produccion-2026-12-10/README.md)); no se buscó el punto de quiebre |
| 14 | Código y base de datos en GitHub | Cumplido | Todo está en `main` (PR 57 fusionado el 10 de diciembre de 2026) |
| 15 | Informe final | Este documento | Revisión del docente |
| 16 | Presentación y dominio del tema | Parcial | Ensayo y exposición |

## 2. Problema y requerimientos

La actividad mayorista de papa suele apoyarse en cuadernos. Una operación queda repartida entre varias hojas y, para saber cuánto se debe o cuánto deben, el comerciante busca y concilia a mano. Además la conexión en el mercado es irregular y la captura no puede detenerse mientras se descarga.

**Objetivo general:** mejorar la gestión comercial de los mayoristas de papa mediante la digitalización, la automatización y el análisis de sus procesos.

El análisis reúne 17 historias de usuario, 8 atributos de calidad con medida, restricciones, reglas de negocio, procesos, casos de uso y una matriz de trazabilidad. El problema es una hipótesis de trabajo de la propuesta: **ningún comerciante lo ha validado todavía**.

Evidencia: [problema, objetivos y alcance](01-analisis-de-sistema/00-problema-objetivos-alcance.md), [requisitos funcionales](01-analisis-de-sistema/03-requisitos-funcionales.md) y [matriz de trazabilidad](01-analisis-de-sistema/09-matriz-de-trazabilidad.md).

## 3. Análisis y diseño

Hay tres actores con permisos distintos: el Mayorista gestiona todo su negocio; el Encargado solo registra pesajes, compras y ventas durante un reemplazo vigente; el Administrador de la plataforma da de alta comerciantes sin ver sus operaciones.

Reglas que gobiernan el diseño:

- Compras y ventas son registros independientes; no hay inventario.
- El dinero se guarda en céntimos enteros y los pesos con tres decimales.
- El negocio sale siempre de la sesión y toda consulta filtra por él.
- Toda escritura lleva un identificador de operación: reintentar no duplica.
- No se borran hechos: anular o revertir registra motivo y compensación.

Evidencia: [modelo de datos](03-diseño-de-software/modelo-de-datos.md), [diagramas de estados](03-diseño-de-software/diagramas-de-estados.md) y [actores](01-analisis-de-sistema/01-actores.md).

## 4. Arquitectura

Monolito modular en capas (NestJS), aplicación Expo y React Native, y PostgreSQL 17, comunicados por REST `/api/v1` con un token de sesión opaco. Son ocho módulos: identidad, recepción y compras, ventas, cuentas y caja, costos logísticos, documentos, mensajería, y reportes y analítica.

![Contexto del sistema (C4, nivel 1)](../img/nivel1-contexto.png)

![Contenedores (C4, nivel 2)](../img/nivel2-contenedores.png)

![Componentes (C4, nivel 3)](../img/nivel3-componentes.png)

La arquitectura se contrastó con el código: el grafo de importaciones, los roles de los controladores y el filtro por negocio. Una prueba automática fija las dependencias permitidas entre módulos.

Evidencia: [informe de arquitectura](sdd/informe-arquitectura-2026-12-01.md), [componentes](02-arquitectura-software/componentes-arquitectonicos.md) y [decisiones](01-analisis-de-sistema/07-decisiones-arquitectonicas.md).

## 5. Spec-Driven Development

Cada cambio sigue `specify → clarify → plan → tasks → implement → converge`. Hay 40 especificaciones numeradas, con 530 tareas cerradas con evidencia y 134 abiertas. Una tarea solo se marca cuando existe evidencia; por eso quedan abiertas las que necesitan la tablet física, el entorno desplegado o una decisión.

Evidencia: [especificaciones](../specs/) y [convergencia de tareas abiertas](sdd/convergencia-tareas-abiertas-2026-12-10.md).

## 6. Pruebas unitarias e integración

| Conjunto | Resultado el 10 de diciembre |
| --- | --- |
| Backend, unitarias | 427 pruebas en 85 suites, todas aprobadas |
| Backend, integración sobre PostgreSQL | 154 aprobadas y 1 omitida |
| Aplicación | 863 pruebas en 125 suites, todas aprobadas |

| Cobertura de líneas | Valor | Medida |
| --- | ---: | --- |
| Backend, solo unitarias | 64,3 % | 8 de diciembre |
| Backend, unitarias e integración combinadas | 95,2 % | 2 de diciembre, antes de integrar `main` |
| Aplicación | 85,5 % | 8 de diciembre |

La cifra de las unitarias del backend es baja porque los servicios que escriben en la base se prueban en integración.

Evidencia: [informe de pruebas](sdd/informe-pruebas-2026-12-02.md).

## 7. Pruebas de extremo a extremo

Playwright recorre la versión web de la aplicación contra la API real y una base PostgreSQL vacía. El 8 de diciembre pasaron 85 pruebas, incluidas las de capturas, y se omitió 1 de medición de escala. El flujo está en verde en [GitHub Actions](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352477).

Cubre acceso, permisos del Encargado y del Administrador, compra, venta (también sin conexión), abonos, cobros, reversos, anulaciones, flete y estiba, comprobantes, reportes y mensajería.

Al integrar las auditorías con la rama principal fallaban 23 pruebas: se habían perdido correcciones de la interfaz y varias buscaban nombres antiguos. Se corrigieron ambas cosas.

Evidencia: [informe funcional](sdd/informe-funcional-e2e-2026-12-02.md) y [pruebas](../app/e2e/).

## 8. Interfaz y experiencia de usuario

La interfaz se midió en 360 × 800, 800 × 360, 800 × 1280 y 1280 × 800. Las pruebas automáticas exigen que nada quede fuera de la pantalla, que el texto cumpla el contraste WCAG AA, que cada control tenga nombre accesible y que los controles medidos tengan al menos 48 px.

En la auditoría del 2 de diciembre los textos bajo el contraste pasaron de 362 a 0 y los elementos fuera de la ventana de 27 a 0.

**Prueba en dispositivo:** el estudiante probó la aplicación en su celular y en el emulador de Android (declarado el 10 de diciembre de 2026).

**Falta:** revisar la versión integrada en una tablet física con luz del mercado, probar un lector de pantalla y observar a comerciantes (atributo AC05).

Evidencia: [informe de interfaz](sdd/informe-interfaz-2026-12-02.md).

## 9. Escalabilidad del frontend y del backend

La API no guarda sesiones en memoria, así que admite varias instancias. Los listados se piden por páginas y los totales, el ranking y «Ventas por cliente» se calculan en el servidor. El límite de peticiones se cuenta por sesión, para que varias tablets detrás de una misma red no se bloqueen entre sí.

En producción hay **dos instancias** de Render (0,5 CPU y 512 MB cada una) desde el 8 de diciembre. Con 100 y 200 usuarios virtuales repartidos en 5 negocios el p95 fue de 221 y 260 ms, sin errores; con 200 la CPU de cada instancia tuvo picos de 80 a 92 %. En el equipo de desarrollo, con dos instancias y sin pausa entre peticiones, el rendimiento pasó de 553 a 1 019 solicitudes por segundo (17 de noviembre).

Quedan dos datos en memoria de cada instancia, la caché de catálogos y los contadores del límite: hoy cada instancia cuenta por separado.

**Límite conocido:** por encima de 200 usuarios no se ha medido, y la CPU indica que harían falta más instancias o más CPU.

Evidencia: [auditoría de escalabilidad](sdd/auditoria-escalabilidad-manay.md), [segunda instancia](sdd/verificacion-segunda-instancia-2026-11-17.md) y [carga en producción](sdd/evidencia-carga-produccion-2026-12-09/README.md).

## 10. Base de datos y su escalabilidad

PostgreSQL 17 con migraciones versionadas, restricciones únicas contra duplicados y todas las consultas filtradas por negocio.

Con dos años de operaciones sembradas (24 012 recepciones, 184 092 sacos, 113 MB), el historial de compras se volvió lento. Tras corregirlo, el p95 con 20 usuarios bajó de **330 ms a 41 ms**.

Las operaciones con dinero van en una sola transacción, con bloqueo de fila y versión esperada. Una auditoría de concurrencia reprodujo ocho defectos en reintentos, consultas y ediciones, ya corregidos; no reprodujo dobles pagos ni saldos descuadrados.

El 10 de diciembre la API desplegada escribió y leyó en Supabase con 200 usuarios virtuales y 5 negocios de prueba, sin errores. La CPU de la base llegó cerca del 35 %; su memoria va justa en el plan gratuito.

**Falta:** métricas de conexiones y bloqueos y ensayar la recuperación de la base (AC08).

Evidencia: [volumen](sdd/verificacion-volumen-bd-2026-11-17.md) y [concurrencia](sdd/auditoria-concurrencia-manay.md).

## 11. Dominio, DNS y CDN

La API se publica en `manay-api.onrender.com`, detrás de Cloudflare, con TLS 1.3, HSTS, redirección de HTTP a HTTPS y compresión Brotli. Con el plan de pago ya no se duerme: tres llamadas del 10 de diciembre respondieron entre 0,22 y 0,25 s.

La comprobación de solo lectura del 10 de diciembre dio dos fallos. La CDN no sirve la foto de la página de inicio desde su caché, y el límite de peticiones no baja de forma continua para un mismo cliente, probablemente porque cada instancia cuenta por separado.

**Falta:** comprar el dominio, apuntar los registros DNS y activar la caché en el borde.

Evidencia: [informe de dominio, DNS y CDN](sdd/informe-dominio-dns-cdn.md).

## 12. Caché

La caché de catálogos, con 60 segundos de vigencia, se invalida al cambiar un catálogo.

| Medida (20 usuarios, 1 minuto) | Con caché | Sin caché |
| --- | ---: | ---: |
| Duración promedio | 12,3 ms | 43,1 ms |
| Duración p95 | 34,1 ms | 79,0 ms |
| Solicitudes por segundo | 217,7 | 157,0 |

La sesión no se guarda en caché a propósito: una sesión revocada debe dejar de servir de inmediato.

Evidencia: [verificación de la caché](sdd/verificacion-cache-catalogos-2026-11-16.md).

## 13. Integración y despliegue continuos

GitHub Actions comprueba tipos, lint, pruebas, compilación, base de datos e imagen del backend; tipos, lint, pruebas y exportación de la aplicación; el recorrido de extremo a extremo y los enlaces de la documentación. En `main` publica la imagen del backend, y las etiquetas `v*` publican la APK.

Render desplegaba cada commit de `main` aunque la CI fallara. Ahora despliega solo con las comprobaciones en verde. Se comprobó el 10 de diciembre con el [PR 57](https://github.com/AlexisAyala811/mercado-mayorista-app/pull/57): el último check de `main` terminó a las 04:33:58 UTC y Render empezó a desplegar a las 04:34:02. En el PR 55, que cambiaba la propia configuración, hubo además un despliegue adelantado cuya causa no se confirmó.

Evidencia: [entrega y despliegue](03-diseño-de-software/entrega-y-despliegue-continuos.md) y [flujos](../.github/workflows/).

## 14. Pruebas de carga con k6

Sobre el código integrado, con 10 negocios y la base sembrada, el 8 de diciembre:

| Usuarios | Instancias | Solicitudes/s | p95 | Errores |
| ---: | ---: | ---: | ---: | ---: |
| 10 | 1 | 11,2 | 22 ms | 0 % |
| 50 | 1 | 50,8 | 15 ms | 0 % |
| 100 | 1 | 95,7 | 26 ms | 0 % |
| 200 | 1 | 167,4 | 44 ms | 0 % |
| 200 | 2 | 167,4 | 22 ms | 0 % |

Ninguna petición devolvió datos de otro negocio. La carga progresiva del 18 de noviembre, con dos instancias y hasta 2 000 usuarios, cumplió el objetivo de p95 menor de 3 s hasta 500 usuarios y dejó de cumplirlo desde 1 000.

**Alcance:** k6, la API y la base compartieron un equipo, sin latencia de red.

En producción, con negocios de prueba y escrituras reales:

| Usuarios | Negocios | Solicitudes | p95 | Errores |
| ---: | ---: | ---: | ---: | ---: |
| 10 | 1 | 784 | 223 ms | 0 % |
| 25 | 1 | 1 876 | 241 ms | 0 % |
| 50 | 1 | 3 695 | 210 ms | 0 % |
| 100 | 5 | 13 791 | 221 ms | 0 % |
| 200 | 5 | 27 437 | 260 ms | 0 % |

No se buscó el punto de quiebre en producción para no acumular datos permanentes.

Evidencia: [carga con 5 negocios](sdd/evidencia-carga-produccion-2026-12-10/README.md), [carga con 1 negocio](sdd/evidencia-carga-produccion-2026-12-09/README.md), [carga del 8 de diciembre](sdd/evidencia-carga-2026-12-08/README.md) y [carga progresiva](sdd/verificacion-sprint2-2026-11-18.md).

## 15. Código fuente y base de datos en GitHub

El repositorio contiene la aplicación, el backend, las migraciones, las especificaciones y la documentación; los secretos están fuera. La API tiene 131 operaciones descritas en OpenAPI. El trabajo de las auditorías está fusionado en `main` (PR 55 y 57).

## 16. Pendientes y riesgos

| Pendiente | Quién | Observación |
| --- | --- | --- |
| Tablet física y lector de pantalla | Estudiante | |
| Validación con comerciantes | Estudiante | Afecta a los criterios 1 y 7 |
| Dominio propio y CDN | Estudiante | Requiere compra |
| Carga por encima de 200 usuarios, resistencia y conexiones | Equipo | |
| Plan de Supabase y copias de seguridad | Estudiante | Antes de la temporada |

## 17. Conclusiones

El sistema cubre el ciclo comercial del mayorista con reglas verificables sobre el dinero, el aislamiento entre negocios y el reintento de operaciones. La arquitectura modular es suficiente para su tamaño y ninguna medición justificó cambiar de tecnología. Ya está desplegado y medido en producción hasta 200 usuarios. Lo que falta no es principalmente código: es comprar el dominio y probar con comerciantes.

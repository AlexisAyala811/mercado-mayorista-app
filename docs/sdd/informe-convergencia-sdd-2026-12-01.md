# Informe de convergencia SDD

**Fecha:** 1 de diciembre de 2026 · **Criterio:** 4, «Desarrollo basado en SDD» · **Spec:** [032](../../specs/032-convergencia-sdd/spec.md) · **Aclaraciones:** [pendientes](aclaraciones-convergencia-sdd-2026-12-01.md) · **Detalle por tarea:** [apéndice](convergencia-sdd-tareas-2026-12-01.md)

Se auditó el proceso `specify → clarify → plan → tasks → implement → converge` de MAÑAY: la constitución, las 32 specs, `docs/sdd/` y la correspondencia con el código y las pruebas. Esta rama está por detrás de `main`, así que el inventario se hizo sobre tres fuentes: esta rama, `origin/main` y la rama de la spec 022.

## Lo que más importa

1. **Esta rama está 29 commits por detrás de `main`, y `main` ya usa del 025 al 030.** La spec que se iba a llamar 025 chocaba en número con `025-formato-fechas`; pasó a ser la **031**. Solo 8 archivos cambiados coinciden entre `main` y este trabajo, por lo que integrarlo es viable (CL-SD02).
2. **La spec 022 (retirar el inventario) está aprobada, implementada y con la CI en verde, pero sin fusionar** en la rama `refactor/022-retirar-inventario`. `main` sigue con `backend/src/retired/`. La spec 039 corrigió algunas de las mismas dependencias muertas; al fusionar la 022 se resuelven quedándose con su versión (CL-SD01).
3. **De las 443 tareas cerradas, 81 (18 %) no tienen evidencia enlazable**, y 17 describían funciones que el código ya no tiene (inventario, margen). Se enlazó evidencia a 51, se anotaron las 17 y las 81 restantes quedan listadas.

## Cifras

| Medida | Valor |
| --- | --- |
| Especificaciones | 32 (31 existentes más la 032) |
| Tareas | 556 |
| Cerradas con evidencia enlazable | 356 |
| Cerradas sin evidencia enlazable | 81 |
| Cerradas y sustituidas por el ADR-01 | 6 (y 11 más con una nota de lo que sigue vigente) |
| Abiertas | 113 |

El criterio de evidencia es estricto: el bloque de la tarea debe tener un enlace, o la palabra «Evidencia», «Verificación» o «Hecho», o nombrar una prueba. «Implementado» a secas no cuenta.

## Estado por especificación

S / P / T indica si existen la spec, el plan y las tareas. «Origen» dice dónde está la spec: `main` y la rama 022 no están en esta rama.

| Spec | Origen | S / P / T | Cerradas con evidencia | Cerradas sin evidencia | Sustituidas | Abiertas | Estado real |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 001 authentication-and-authorisation | esta rama | sí / sí / sí | 25 | 11 | 0 | 13 | Implementada y probada en automático. Pendiente la tablet y Figma (T005, T012b, T013b, T014 a T017) |
| 002 reception-weighing-and-purchase-settlement | esta rama | sí / sí / sí | 31 | 11 | 0 | 11 | Implementada sin existencias. Pendiente la tablet y Figma (T211, T214, T215, T217 a T219, T221) |
| 003 sales-dispatch-and-inventory | esta rama | sí / sí / sí | 16 | 4 | 4 | 9 | Implementada sin inventario. Pendientes la tablet, Figma y tres verificaciones (T314, T315, SI-06 a SI-08) |
| 004 accounts-cash-freight-and-stowage | esta rama | sí / sí / sí | 30 | 22 | 0 | 15 | Implementada. Pendientes la tablet, Figma y los recorridos de convergencia |
| 005 offline-synchronisation-and-audit | esta rama | sí / sí / sí | 19 | 2 | 0 | 7 | Implementada. Pendientes las pruebas instrumentales en Android (T511b, T512b, T513b, T514, T515) |
| 006 reports-and-receipts | esta rama | sí / sí / sí | 22 | 17 | 2 | 13 | Backend verificado; margen retirado. Pendientes el dispositivo y Figma |
| 007 analytics-and-progressive-ai | esta rama | sí / sí / sí | 9 | 7 | 0 | 11 | **Parcial.** Motor, evaluación y guardas hechos; faltan T708 a T710, T713 a T715 y dos tareas sin identificador |
| 008 messaging-and-notifications | esta rama | sí / sí / sí | 8 | 5 | 0 | 3 | Implementada. Pendientes la propuesta Word y la presentación, y la prueba con receptores reales |
| 009 buyer-account-statement | esta rama | sí / sí / sí | 20 | 0 | 0 | 3 | Implementada. Pendientes T944 (dispositivo), T950 (Figma) y T951 |
| 010 purchase-lines-and-freight-choice | esta rama | sí / sí / sí | 16 | 0 | 0 | 0 | Convergida. Sin pendientes |
| 011 manay-app-design | esta rama | sí / sí / sí | 50 | 0 | 0 | 5 | Implementada y convergida con Stitch. Pendientes la tablet, los tamaños y TalkBack |
| 012 load-testing | esta rama | sí / sí / sí | 5 | 0 | 0 | 1 | Implementada. T1205 es una decisión del usuario |
| 013 catalog-cache | esta rama | sí / sí / sí | 4 | 0 | 0 | 2 | Implementada. T1305 es una decisión; T1306 solo si hay más de una instancia |
| 014 database-volume | esta rama | sí / sí / sí | 4 | 0 | 0 | 2 | Implementada. T1405 es una medición; T1406 depende de un dato futuro |
| 015 app-e2e | esta rama | sí / sí / sí | 4 | 0 | 0 | 2 | Pruebas de lectura hechas. Faltan la CI (T1504) y los flujos que escriben (T1505) |
| 016 second-instance | esta rama | sí / sí / sí | 3 | 0 | 0 | 2 | Verificada en un equipo de desarrollo. Redis y el balanceador de producción dependen de infraestructura |
| 017 sprint2-quality | esta rama | sí / sí / sí | 7 | 0 | 0 | 1 | Implementada. T1706 exige un servidor separado |
| 018 despliegue-supabase-render | esta rama | sí / sí / sí | 7 | 0 | 0 | 1 | Desplegada. T1807 exige la APK y datos móviles |
| 019 stitch-en-celular | esta rama | sí / sí / sí | 3 | 0 | 0 | 2 | Implementada. T1904 exige el celular del usuario; T1905 depende de ella |
| 020 jest-backend | esta rama | sí / sí / sí | 5 | 0 | 0 | 0 | Completa |
| 021 modulos-backend | esta rama | sí / sí / sí | 3 | 2 | 0 | 0 | Completa; dos tareas con evidencia solo textual |
| 022 retirar-inventario | rama 022 | sí / sí / sí | 6 | 0 | 0 | 0 | **Implementada y verificada en su rama; sin fusionar en `main`** |
| 023 administrador-comerciantes | esta rama | sí / sí / sí | 15 | 0 | 0 | 2 | Implementada. T2314 exige el celular; T2316 el despliegue |
| 024 reporte-resultados-pruebas | esta rama | sí / sí / sí | 5 | 0 | 0 | 0 | Completa |
| 025 formato-fechas | `main` | sí / sí / sí | 6 | 0 | 0 | 0 | Completa |
| 026 publicacion-apk | `main` | sí / sí / sí | 3 | 0 | 0 | 0 | Completa |
| 027 teclado-celular | `main` | sí / sí / sí | 1 | 0 | 0 | 3 | Tres tareas abiertas: teclado en el celular y release |
| 028 revision-completa | `main` | sí / sí / sí | 5 | 0 | 0 | 0 | Completa |
| 029 pagina-inicio | `main` | sí / **no** / sí | 4 | 0 | 0 | 0 | Completa, **sin plan** |
| 030 auditoria-visual | `main` | sí / **no** / sí | 3 | 0 | 0 | 3 | Parcial: espera la aprobación de sus cambios de interfaz; **sin plan** |
| 031 auditoria-arquitectura | esta rama | sí / sí / sí | 8 | 0 | 0 | 1 | Implementada. T3909 espera la CI y el despliegue tras fusionar |
| 032 convergencia-sdd | esta rama | sí / sí / sí | 9 | 0 | 0 | 1 | Implementada. T3209 espera la integración con `main` |
| **Total** | | | **356** | **81** | **6** | **113** | 556 tareas |

## Hallazgos

Gravedad: **Alta** si puede perder trabajo o publicar algo equivocado, **Media** si deja a un lector con una idea falsa, **Baja** si es de forma.

| ID | Gravedad | Hallazgo | Estado |
| --- | --- | --- | --- |
| S01 | **Alta** | Esta rama está 29 commits por detrás de `main`, que ya tiene las specs 025 a 030. La spec nueva iba a repetir el número 025 | **Corregido el número** (hoy 039). La integración queda en T3209 |
| S02 | **Alta** | La spec 022 está aprobada, implementada y con CI verde (PR #51), pero no fusionada. `main` conserva el código del inventario retirado | **Pendiente** de CL-SD01 |
| S03 | Media | 81 tareas cerradas no tienen evidencia enlazable, concentradas en las specs 001 a 008 | **Parcial:** se enlazó evidencia a 51; 69 de las 81 restantes son notas de avance sin identificador y 12 tienen identificador; todas quedan listadas en el apéndice |
| S04 | Media | 17 tareas cerradas describían funciones retiradas (reserva y lotes de inventario, movimientos, valoración, margen) y seguían como vigentes | **Corregido:** 6 sustituidas por el ADR-01 y 11 con una nota de qué parte sigue vigente y dónde se prueba |
| S05 | Media | Las specs 015 a 021 no tenían plan, y la 029 y la 030 de `main` tampoco | **Corregido** en esta rama para 015 a 021 y 039. La 029 y la 030 solo están en `main` y siguen sin plan |
| S06 | Media | La spec 006 exigía el «margen comercial estimado», retirado el 7 de octubre, y el servicio conservaba unas 120 líneas de SQL sin uso para calcularlo | **Corregido:** requisitos marcados como retirados, método y función de la app borrados, ruta marcada como obsoleta |
| S07 | Media | Líneas de estado desactualizadas: 001, 004 y 005 decían «aprobada para implementación»; 002, «requiere reconciliación»; 010 y 011, «siguiente fase plan»; 008 no tenía línea | **Corregido** |
| S08 | Media | Tareas que mezclaban lo verificado y lo pendiente (T012, T013, T511, T512, T513) | **Corregido:** divididas en diez subtareas |
| S09 | Media | Había 14 tareas «Verificar HUxx» abiertas aunque existían pruebas automáticas, y una (HU04) no tenía ninguna | **Corregido:** cerradas con las pruebas enlazadas; para HU04 se escribió la prueba |
| S10 | Baja | Una prueba de la app falló una vez por superar el límite de 5 s bajo carga (T1506) | **Corregido:** identificada y límite subido |
| S11 | Media | Las aclaraciones CL-01 y CL-02 de la revisión de septiembre no tienen resolución registrada, y el documento seguía diciendo «pendientes» aunque CL-03 a CL-10 ya se decidieron | **Corregido el encabezado**; las dos preguntas pasan a CL-SD03 y CL-SD04 |
| S12 | Media | La lista de convergencia es una plantilla: ninguna spec tiene su copia rellenada, y las specs 012 a 039 no tienen `checklists/requirements.md` | **Pendiente.** No se rellenó: exige evidencia de tablet y Figma que no existe |
| S13 | Baja | La constitución nombra `build_propuesta.py` y el `.docx` como fuente de verdad, pero están fuera del repositorio | **Sin cambio**, por mandato de mantener la constitución. Ver H07 del [informe del criterio 2](informe-hallazgos-analisis-2026-12-01.md) |
| S14 | Baja | La spec 007 sigue parcial (T708 a T710, T713 a T715) con la estimación de precios sin habilitar | **Sin cambio**: es trabajo real pendiente |

## Funcionalidad sin especificación

Ninguna. Se compararon las 101 rutas (129 operaciones) del contrato de la API y las 20 pantallas de la app con el texto de las specs. Todas se rastrean a una spec, aunque algunas solo se nombren por su prefijo: `freight`, `stowage` y `logistics` aparecen por su nombre en la 021 y por su tema (flete y estiba) en la 004. Las pantallas `cost-settlements`, `purchase-history` y `index` se describen en la 011 con el nombre del diseño («Ver compras», liquidaciones), no con el del archivo.

## Qué se puede completar y qué no

De las 113 tareas abiertas:

| Qué las bloquea | Cantidad | Se pueden completar aquí |
| --- | --- | --- |
| dispositivo, Figma o usuario | 58 | No: exigen una tablet, Figma o una persona |
| convergencia (depende de otras) | 28 | No: dependen de las tareas de dispositivo |
| infraestructura o despliegue | 12 | No: exigen despliegue, producción u otro servidor |
| implementable o por revisar | 9 | Ninguna, por las razones de abajo |
| decisión del usuario | 4 | No: las decide el usuario |
| fuera del repositorio | 1 | No: la propuesta Word y la presentación están fuera |
| condicionada a un dato futuro | 1 | No: depende de un volumen real que aún no existe |

**Las nueve «implementables o por revisar»** no se completaron por estas razones:

| Tarea | Por qué no |
| --- | --- |
| 003 SI-06, SI-07 y 006 SI-03 | Verificaciones de varios criterios a la vez; las pruebas existentes cubren validaciones, resumen y cola duradera, pero no hay una que pruebe «catálogos vacíos con reintento» ni «series por variedad de línea». Cerrarlas sin esa prueba sería cerrarlas por texto |
| 007 T708, T713 y dos tareas sin identificador | Es el trabajo pendiente de la estimación de precios (spec 007), que es grande y no una tarea suelta |
| 014 T1405 | Medir con k6 sobre una base con volumen: exige levantar la API y la base de la spec 014 |
| 015 T1505 | Flujos de escritura de Playwright: exige datos propios por prueba y la app exportada |

## Constitución y convenciones

- **Principio 1 (especificación antes de construcción):** se cumple. Todo el código de esta convergencia nace de la [spec 032](../../specs/032-convergencia-sdd/spec.md) y de la [spec 039](../../specs/039-auditoria-arquitectura/spec.md).
- **Principio 8 (verificación continua):** se cumple en lo automático; no en tablet ni Figma, que es lo que dejan abierto las 58 tareas de dispositivo.
- **Regla «sin atribución a Claude» y «nada directo a `main`»:** se respetan; nada está confirmado ni subido.
- **Sin inventario (principio 2):** el código vivo no calcula existencias. La spec 022 quita los restos.
- No se modificó la constitución.

## Verificación

| Verificación | Resultado |
| --- | --- |
| Backend · `tsc`, lint y `build` | Sin errores |
| Backend · pruebas unitarias | 80 suites y 387 pruebas en verde |
| Backend · pruebas e2e con PostgreSQL 17 portable | 11 suites y 89 pruebas en verde |
| App · tipos y lint | Sin errores |
| App · pruebas | 114 suites y 769 pruebas en verde, también con el backend corriendo a la vez |
| Documentación · verificador de enlaces | Sin enlaces rotos |

## Recomendación de orden

1. Decidir CL-SD01 y CL-SD02: **fusionar la spec 022 y crear una rama nueva desde `main`** para este trabajo.
2. Escribir el plan de las specs 029 y 030 en esa rama nueva.
3. Cerrar en tablet y con Figma las 58 tareas de dispositivo, empezando por la spec 001 (T014) y la 004 (T413): desbloquean las 28 tareas de convergencia que dependen de ellas.
4. Rellenar la lista de convergencia de las specs ya probadas en tablet.

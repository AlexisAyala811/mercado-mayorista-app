# Informe de auditoría funcional y pruebas de extremo a extremo

**Fecha:** 2 de diciembre de 2026 · **Criterio:** 6, «Pruebas End to End» · **Spec:** [034](../../specs/034-auditoria-funcional-e2e/spec.md)

Las 56 pruebas de extremo a extremo pasan partiendo de una base vacía, contra la API real y PostgreSQL 17. Escribir y comprobar en el servidor descubrió **seis defectos** que las pantallas, vistas una a una, no mostraban. Los seis están corregidos. No todo está completo: hay vacíos que necesitan una decisión.

## Comprobaciones estáticas

| Comprobación | Resultado |
| --- | --- |
| Rutas que envía la app frente a las 101 del contrato | Ninguna llamada a una ruta inexistente |
| Controles pulsables sin acción | Ninguno; el único manejador vacío bloquea a propósito el botón Atrás durante la revalidación de la sesión |
| Datos simulados en el código de la app | No se encontraron |

## Estado por módulo

«Probado» significa hecho en la pantalla y comprobado en la API.

| Módulo | Probado de extremo a extremo | Sin prueba de extremo a extremo |
| --- | --- | --- |
| Autenticación | Acceso, contraseña equivocada, ruta protegida, ayuda de contraseña, cambio obligatorio de la temporal, cierre de sesiones | Vencimiento de la sesión |
| Negocios (Administrador) | Alta, entrega de la contraseña temporal, suspensión; no ve datos comerciales | Reactivar, restablecer y cerrar sesiones (cubiertos en la integración del backend) |
| Colaboradores | Alta del Encargado, reemplazo, menú reducido, 13 consultas y 3 escrituras rechazadas, revocación | Desactivar y restablecer desde la pantalla (integración del backend) |
| Proveedores, compradores, variedades | Alta desde la compra y la venta | **No hay pantalla para editarlos ni desactivarlos** (H01) |
| Recepción, pesajes y compras | Compra al contado desde la hoja, anulación con motivo y compensación en caja | Compra a crédito desde la pantalla (se crea por API) y corrección de sacos (pruebas unitarias) |
| Ventas | Venta a crédito, anulación, venta sin conexión sincronizada una sola vez | Devoluciones: ocultas por decisión CL-FM14 |
| Pagos, créditos y caja | Abono, cobro, reverso, rechazo de un cobro mayor que el saldo, movimientos de caja | — |
| Carros | Alta de transportista y vehículo, filtros | Editar y desactivar |
| Flete y estiba | Grupo, jornada y liquidación de estiba con salida de caja | Liquidación de flete desde la pantalla (integración del backend) |
| Comprobantes | Vista previa del PDF | Compartir e imprimir, propios del dispositivo |
| Reportes | Filtro por variedad, detalle, pestañas, descarga en Excel | Descarga de los PDF desde la pantalla |
| Analítica | Las tres pestañas cargan | Las estimaciones siguen incompletas (spec 007) |
| Mensajería | Avisos de vencimientos | El envío necesita el selector del dispositivo |
| Auditoría | Una operación guardada deja rastro | — |

## Defectos encontrados y corregidos

| ID | Gravedad | Defecto | Cómo apareció | Corrección |
| --- | --- | --- | --- | --- |
| D03 | Crítica | Escribir completo el nombre de un comprador, sin tocar la sugerencia, borraba su teléfono al guardar la venta; sin conexión la venta no se guardaba. **Es una regresión de la corrección D02 del criterio 5:** al empezar a enviar el teléfono vacío para poder borrarlo, un campo que nunca se llenó se tomó como borrado | La prueba de venta sin conexión | Solo un celular escrito por la persona cambia el catálogo; al coincidir el nombre se muestra el guardado |
| D04 | Alta | En «Flete y estiba» las opciones salían como «Compra 2026-12-02 · S/ 50.00», repetidas, y los pendientes sin contraparte ni grupo: un costo podía cargarse a otra operación | La prueba de estiba no podía elegir la suya | Las opciones y los pendientes nombran al proveedor o comprador; la estiba, además, el grupo |
| D05 | Alta | Los avisos de «Mensajería» mostraban `2026-12-12T05:00:00.000Z` y dos identificadores, sin el nombre de quien debe | La prueba de avisos buscaba el nombre | El servidor envía la fecha civil y el nombre; la app muestra fecha, estado y referencia corta |
| D06 | Media | Con el motivo de anulación escrito, tocar «Anular compra» lo borraba | La prueba de anulación | El botón desaparece mientras se escribe el motivo |
| D07 | Media | «Limpiar registro» de la venta dejaba el nombre y el celular, ya sin comprador asociado | Al corregir D03 | Se limpian con el resto |
| D08 | Media | Etiquetas de lote de 25 px y leyenda de variedades de 19 px | La medición táctil, ejecutada con datos | Área táctil de 48 px |

D03 y D07 tienen pruebas que fallaron antes de la corrección.

## Hallazgos que requieren decisión

| ID | Hallazgo | Origen | Propuesta |
| --- | --- | --- | --- |
| H01 | El backend permite editar y desactivar proveedores, compradores, variedades, calidades y procedencias, pero ninguna pantalla llega a ello: `/catalog` lleva al menú y el editor quedó en una rama que ya no se usa. Un nombre mal escrito no se puede corregir desde la app | Al igualar compra y venta a las maquetas se quitaron los enlaces (CL-ST23, CL-ST28) | Añadir el acceso desde el menú, con su especificación |
| H02 | En «Ver ventas», el ícono del lápiz se anuncia como «Editar venta», pero abre un detalle donde solo se puede anular | CL-ST32 | Cambiar el ícono y el nombre, o quitarlo |
| H03 | Las devoluciones existen en el backend y no en la app | CL-FM14 | Mantener o reabrir la decisión |
| H04 | Las estimaciones y publicaciones de analítica no están completas | [Spec 007](../../specs/007-analytics-and-progressive-ai/tasks.md) | Declararlo en el informe final |
| H05 | «Flete y estiba» consulta la liquidación de cada recepción una por una | Código | Tratarlo en el criterio 8 |
| H06 | La auditoría de dependencias de la app informa 14 avisos altos o críticos (2 críticos). No los introdujo este cambio y la CI de la app no los revisa | `node ../.github/scripts/audit-high.mjs` | Revisarlos antes de publicar |

## Verificación

| Comprobación | Resultado el 2 de diciembre de 2026 |
| --- | --- |
| Extremo a extremo (Playwright, base vacía, como en la CI) | 56 de 56 |
| Backend · integración en PostgreSQL 17 | 13 suites; 114 en verde y 1 omitida |
| Backend · unitarias, `tsc`, lint, `build`, auditoría | 82 suites y 399 pruebas; sin errores |
| App · pruebas con cobertura | 116 suites y 793 pruebas |
| App · tipos, lint y exportación web | Sin errores |

En una de tres corridas de integración, la prueba de 50 ventas del estado de cuenta superó su límite de 120 segundos. Sola pasó en 4 segundos y la corrida completa siguiente pasó en 50. No se identificó la causa.

## Lo que esto no demuestra

- **Es web, no la tablet.** Faltan teclado, impresión, compartir, PDF nativo y cola cifrada en Android.
- El flujo `e2e.yml` no se ha ejecutado en GitHub: nada está subido.
- No hay prueba con comerciantes ni en producción.
- La rama sigue por detrás de `main` ([informe de convergencia](informe-convergencia-sdd-2026-12-01.md), CL-SD02).

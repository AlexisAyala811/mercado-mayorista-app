# Estudio de la interfaz de MAÑAY · 1 de diciembre de 2026

**Qué es este documento.** Es un estudio previo, no una spec. Todavía no se ha cambiado nada. Las decisiones que salgan de aquí se registrarán después en la spec que corresponda, cuando las apruebes.

**Versión revisada.** App de `main` (commit `120710c`, fases 1 y 2 de la spec 030), en la tablet del emulador de 1280 × 800 con la cuenta demo de Mayorista.

**Cómo se revisó.**

- Se abrieron las 19 rutas de la app y se capturó cada una hasta el final.
- También se capturaron el menú en modo Venta, la pantalla de abonar o cobrar, el detalle de una cuenta y «Ver ticket».
- No se guardó ningún dato.
- Las capturas están en [`img/estudio-sin-cuadros-2026-12-01/`](../../img/estudio-sin-cuadros-2026-12-01/).
- Se midió en el código cuántas veces se dibuja un cuadro.

**Qué no se revisó.**

- En el celular, solo se revisó el inicio de sesión. El resto de pantallas en el celular no se revisó: el usuario decidió cerrar el estudio sin entrar en él. Se revisarán en el paso 7 del orden de trabajo.
- Las pantallas del Encargado sí se revisaron en la tablet, en la segunda vuelta (§3.1).
- Tampoco se revisó en tablet física, bajo el sol ni con lector de pantalla.

## 1. Respuesta corta

Tienes razón: **casi todo está dentro de un cuadro**, y eso es lo que más delata la plantilla. En el código hay:

| Qué dibuja un cuadro | Usos |
| --- | --- |
| `AppCard` (sección blanca con borde, radio y sombra) | 72 |
| `MetricTile` (tarjeta de cifra) | 52 |
| `borderWidth` (bordes) | 113 |
| `borderRadius` (esquinas redondeadas) | 223 |
| `boxShadow` (sombras) | 32 |

Cada pantalla es una pila de `AppCard`, y dentro de cada una hay más cuadros: campos rellenos, cajas grises, tarjetas de cifras y botones con borde. En las listas llega a haber **cuatro niveles de cuadro**: fila → caja gris de datos → caja de total → botones.

La regla que propongo para todo el proyecto:

> **Un cuadro solo para lo que se toca o se escribe** (botón, campo, celda de saco, hoja flotante). **Nunca para agrupar información.** Lo que se agrupa se separa con espacio, un título y, si hace falta, una línea fina.

## 2. Patrones que se repiten en toda la app

| # | Patrón | Dónde aparece | Por qué se ve hecho con IA | Propuesta |
| --- | --- | --- | --- | --- |
| C01 | **Marco de pantalla igual en todas**: avatar genérico + nombre a la izquierda, título centrado, subtítulo verde tipo eslogan y píldora de sincronización a la derecha; abajo, una cápsula flotante con «Atrás» y «Menú principal». | Las 19 pantallas | Es el encabezado de cualquier panel generado. El subtítulo repite el título («Ver compras · Control de compras y liquidaciones»). | Título a la izquierda con «‹ Menú» delante; sin subtítulo ni avatar. Usuario y sincronización en un texto pequeño a la derecha. Quitar la cápsula inferior: volver ya está arriba y en el botón del sistema. |
| C02 | **Cada sección dentro de una tarjeta blanca** con título («Filtros», «Registrar movimiento», «Compras», «Crear Encargado», «Costos», «Alertas»). | Todas, sobre todo Reportes, Auditoría, Mensajería, Administración, Flete, Comprobantes | Es el componente por defecto de las plantillas. | La sección es un título sobre el fondo y su contenido. Sin tarjeta. |
| C03 | **Tarjetas dentro de tarjetas.** | Reportes («Costos» con 3 tarjetas dentro, «Alertas» con otra), Deudas («Movimientos de caja» con 3 tarjetas y un botón de ancho completo), Analítica (cada variedad: tarjeta → caja gris → caja verde) | El cuadro anidado es el rasgo más visible. | Cifras en una línea; listas en filas. |
| C04 | **Tarjetas de cifras con ícono en cuadrito de color** (3 a 5 por pantalla, verde para pagado y rojo para pendiente). | Ver compras, Ver ventas, Deudas, Cobranzas, Reportes (5 + 3), detalle de cuenta (Importe, Saldo, Estado), Analítica | Patrón típico de los paneles generados. En Deudas y Cobranzas una tarjeta tiene el cuadrito vacío (error). | Una franja de cifras grandes sobre el fondo, separadas por espacio, sin ícono. Destacar solo la que importa (saldo pendiente). |
| C05 | **Filas de lista como tarjetas**: avatar genérico, caja gris con «Variedad / Volumen / Total», caja con el total y 3 o 4 botones. | Ver compras, Ver ventas, Deudas, Cobranzas, Carros, Pendientes de envío, Auditoría | Cuatro niveles de cuadro por fila. El avatar no aporta. | Tabla: una fila por operación con línea fina, columnas alineadas (nombre y fecha · variedad · sacos y kg · total · saldo · estado). Una acción visible («Abonar»); el resto al tocar la fila. |
| C06 | **Filtros como píldoras con contador** dentro de otra cápsula, más un segundo selector segmentado, más «Actualizar» y «Limpiar filtros». | Ver compras, Ver ventas, Deudas, Cobranzas, Carros, Reportes, Analítica | Tres estilos de selector distintos en la app; píldoras de color con punto y número. | Pestañas de texto subrayadas («Todas 10 · Falta pagar 4 · Pagadas 5»). Un solo estilo en toda la app. Quitar «Actualizar» (deslizar hacia abajo para refrescar). |
| C07 | **Botones de ancho completo con borde para navegar** («Estado de cuenta», «Ver movimientos de caja», «Limpiar filtros», «Seleccionar PDF…») y **elementos de lista dibujados como botones** (fletes pendientes «Compra · S/ 15.00» centrados). | Detalle de cuenta, Deudas, Reportes, Mensajería, Flete y estiba | Un rectángulo para todo hace que no se distinga qué es navegación y qué es acción (punto 25 de la crítica). | Navegar = texto con «›» o fila de lista. Acción = botón. Elementos de lista = filas. |
| C08 | **Campos rellenos de beige dentro de tarjetas blancas.** | Todos los formularios | Cuadro dentro de cuadro. | Campo con línea inferior o borde fino sobre el fondo, sin relleno. Se conserva el área táctil de 48 px. |
| C09 | **Adornos de plantilla**: barra verde a la izquierda del título («Reportes de compras»), borde izquierdo verde en tarjetas de Analítica, borde inferior grueso de color en las cifras de Analítica, píldoras «SIN COMPARACIÓN» en mayúsculas en cada tarjeta, botón flotante «+» en Carros que repite «+ Registrar Carro». | Reportes, Analítica, Carros | Son detalles decorativos sin función. | Quitarlos. |
| C10 | **Números**: el cero de Atkinson lleva barra («Ø») en todas las cifras y fechas; quedan montos y teléfonos en monoespaciada («S/ 197.60» en Deudas, «Cel. 955777888» en Carros); las columnas de montos no se alinean. | Toda la app | La «Ø» se lee como letra y da aire técnico. | Cifras con cero normal y ancho fijo (`tabular-nums`) desde un único componente de monto. Hay que decidir la fuente de las cifras (ver §5). |
| C11 | **Textos de sistema** en lugar del lenguaje del acopio: «Intentos: 1 de 5», «Acción exacta: sale.created», «Tipo de recurso: sale», «panel seguro del dispositivo», «Revisado: abrir selector para compartir», «20 MiB», «El servidor central sigue siendo la fuente oficial…», «Último cambio de saldo/estado: 3…» (cortado), «Referencia a8c5f30d». | Pendientes de envío, Auditoría, Comprobantes, Mensajería, Deudas | Se nota que lo escribió quien programó, no quien compra papa. | Reescribir en lenguaje del oficio, sin códigos internos visibles. |
| C12 | **Mismo concepto, distinto en cada pantalla**: «Abonar o liquidar» / «Abonar / liquidar»; «Detalle» / «Ver detalle» / «Ver Registro»; «Pendientes de abono / Falta pagar» / «Falta pagar»; mayúsculas de título («Crear Encargado», «Todos los Carros», «Registrar Carro»); un botón «Limpiar registro» celeste fuera de la paleta. | Varias | Parece armado por partes. | Un vocabulario único y la paleta Chacra en todo. |
| C13 | **Pantallas vacías llenas de cuadros en cero**: «S/ 0.00», «Sin peso», gráficos vacíos en tarjetas grandes con «Sin operaciones en el periodo». | Reportes, Analítica, menú | Mucho marco para nada. | Con datos vacíos, un solo mensaje: «Este mes no hay compras todavía». |

## 3. Pantalla por pantalla

Orden por uso diario. «Cuadros» = niveles de recuadro anidados que se ven.

| Pantalla | Captura | Cuadros | Lo que sobra o falla | Propuesta |
| --- | --- | --- | --- | --- |
| **Menú (Compra y Venta)** | [01](../../img/estudio-sin-cuadros-2026-12-01/01-home-a.png), [20](../../img/estudio-sin-cuadros-2026-12-01/20-home-venta.png) | 2 | Seis tarjetas iguales en cuadrícula; selector Compra/Venta enorme en el centro; «Más opciones» como píldoras; espacio vacío abajo. | Maqueta ya mostrada: Anote como bloque principal, cifras del día sobre el fondo, lista de módulos con líneas, últimas operaciones. |
| **Anote compra** | [02a](../../img/estudio-sin-cuadros-2026-12-01/02-purchase-flow-a.png), [02b](../../img/estudio-sin-cuadros-2026-12-01/02-purchase-flow-b.png), [02c](../../img/estudio-sin-cuadros-2026-12-01/02-purchase-flow-c.png) | 3–4 | 6 tarjetas apiladas; el lote aparece dos veces; cada saco con 3 cuadros; «+ Añadir 1 saco» punteado; franja color tierra «Ver cálculo consolidado»; tabla de resultado con celdas en caja; caja oscura «Pendiente»; **dos botones Guardar** (barra inferior y al final) y «Limpiar registro» celeste. Unas 4 pantallas de desplazamiento. | Maqueta ya mostrada: campos con línea, lote como pestaña, sacos en una sola celda, y barra fija abajo con «N sacos · kg · total» y «Guardar compra». El flete y la liquidación son secciones con título, sin tarjetas; un solo «Guardar». |
| **Anote venta** | [14](../../img/estudio-sin-cuadros-2026-12-01/14-sale-flow-a.png) | 3–4 | Igual que la compra. | Misma estructura que la compra, con los datos del comprador. |
| **Ver compras** | [03a](../../img/estudio-sin-cuadros-2026-12-01/03-purchase-history-a.png), [03c](../../img/estudio-sin-cuadros-2026-12-01/03-purchase-history-c.png) | 4 | C04, C05, C06. Avatar coloreado por estado. | Franja de cifras + pestañas + tabla. «Abonar» solo en las filas con saldo. Ticket, editar y anular al tocar la fila. |
| **Ver ventas** | [15](../../img/estudio-sin-cuadros-2026-12-01/15-sales-history-a.png) | 4 | Igual; la venta anulada muestra «SIN EFECTO —» en caja. | Igual que Ver compras; la anulada en gris y tachada. |
| **Deudas** | [04a](../../img/estudio-sin-cuadros-2026-12-01/04-debts-a.png), [04b](../../img/estudio-sin-cuadros-2026-12-01/04-debts-b.png) | 4 | C04 con el ícono vacío; dos filas de filtros más un selector «Deudas a productores / Cuentas por cobrar» (repite el menú); «Último cambio de saldo/estado: 3…» cortado; «Movimientos de caja» con tarjetas dentro. | Cifras (por pagar, vencido) + pestañas + tabla con vencimiento y saldo alineados. Caja como sección aparte con una línea de cifras y «Ver movimientos ›». |
| **Cobranzas** | [16](../../img/estudio-sin-cuadros-2026-12-01/16-collections-a.png) | 4 | Igual que Deudas. | Igual que Deudas. |
| **Abonar / cobrar (detalle de cuenta)** | [21](../../img/estudio-sin-cuadros-2026-12-01/21-dialogo-abonar.png), [23](../../img/estudio-sin-cuadros-2026-12-01/23-detalle-cuenta.png) | 2 | 3 tarjetas (Importe, Saldo, Estado); «Estado de cuenta» como botón de ancho completo; formulario en tarjeta; teclado de calculadora que tapa media pantalla. | Encabezado con el nombre y una línea «Saldo S/ 488.00 de S/ 588.00 · Pendiente». Campo de monto grande y «Registrar cobro». «Estado de cuenta ›» como enlace. Revisar el teclado numérico. |
| **Ver ticket** | [22](../../img/estudio-sin-cuadros-2026-12-01/22-ver-ticket.png) | — | Salta directo a la hoja de compartir de Android («Sharing 1 file», en inglés, con un nombre de archivo de UUID). No hay vista previa. | Abrir primero la vista previa del ticket y desde ahí compartir. Nombre de archivo legible («compra-miguel-30-11-2026.pdf»). |
| **Carros** | [05](../../img/estudio-sin-cuadros-2026-12-01/05-logistics-a.png) | 3 | Fila con avatar, dos cajas internas, placa en pastilla negra, botón «Ver Registro»; botón flotante «+» que repite el botón de arriba; columna angosta centrada. | Tabla: placa · vehículo · chofer · celular. Un solo «Registrar carro». |
| **Analítica** | [06a](../../img/estudio-sin-cuadros-2026-12-01/06-analytics-a.png), [06b](../../img/estudio-sin-cuadros-2026-12-01/06-analytics-b.png) | 3 | C03, C04, C09: borde izquierdo verde, bordes inferiores gruesos, «SIN COMPARACIÓN» en cada tarjeta, ícono de hoja en cuadrito; gráfico de una sola barra. | Pizarra como tabla: variedad · compra · venta · diferencia, con cifras grandes alineadas. Gráfico solo con 3 semanas o más. |
| **Reportes** | [07a](../../img/estudio-sin-cuadros-2026-12-01/07-reports-a.png), [07b](../../img/estudio-sin-cuadros-2026-12-01/07-reports-b.png), [07c](../../img/estudio-sin-cuadros-2026-12-01/07-reports-c.png) | 3 | Es la pantalla con más cuadros: 5 tarjetas de cifras, 4 paneles de gráfico, tarjeta de filtros con 6 desplegables, «Costos» con 3 tarjetas, «Alertas» con otra; título con barra verde; párrafos de ayuda técnicos. | Período arriba; una franja de cifras; gráficos sin marco; tabla por variedad; filtros avanzados plegados; costos y alertas como líneas. |
| **Comprobantes** | [10](../../img/estudio-sin-cuadros-2026-12-01/10-receipts-a.png) | 2 | Tarjeta «Compras» con lista; «Referencia a8c5f30d»; «Actualizar»; texto «panel seguro del dispositivo». | Lista con líneas: fecha · productor · total · «Ver» · «Compartir». |
| **Flete y estiba** | [09](../../img/estudio-sin-cuadros-2026-12-01/09-cost-settlements-a.png) | 2 | Los fletes pendientes son botones centrados («Compra · S/ 15.00») sin fecha ni proveedor; «Actualizar». | Tabla: fecha · operación · proveedor · monto, con casillas para liquidar varios. |
| **Pendientes de envío** | [08](../../img/estudio-sin-cuadros-2026-12-01/08-sync-queue-a.png) | 2 | Una tarjeta grande por operación con «Intentos: 1 de 5»; botón «Sincronizar pendientes» gris; texto técnico. | Lista compacta: operación · hora · estado (enviada, pendiente, con error) con color de estado. Explicar solo si hay error. |
| **Mensajería** | [11](../../img/estudio-sin-cuadros-2026-12-01/11-messaging-a.png) | 2 | Formulario dentro de tarjeta; tres botones de ancho completo; «20 MiB»; «Revisado: abrir selector para compartir». | Pasos simples: destinatario → archivo → «Enviar por WhatsApp» / «Enviar por correo». |
| **Encargados y reemplazos** | [12](../../img/estudio-sin-cuadros-2026-12-01/12-administration-a.png) | 2 | «Crear Encargado» en tarjeta; «Actualizar». | Lista de encargados arriba; «Crear encargado» como formulario sin tarjeta o en hoja. |
| **Auditoría** | [13](../../img/estudio-sin-cuadros-2026-12-01/13-audit-a.png) | 2 | Filtros que piden escribir «sale.created» o «sale»; una tarjeta por evento. | Filtros con opciones en español («Ventas registradas»); eventos en tabla con fecha, persona y acción. |
| **Estado de cuenta (comprador)** | [19](../../img/estudio-sin-cuadros-2026-12-01/19-buyer-statement-a.png) | — | Abierta sin cuenta seleccionada muestra una **pantalla en blanco**. | Mensaje y vuelta a Cobranzas. Revisar su diseño con una cuenta abierta. |

### 3.1 Segunda vuelta · 1 de diciembre de 2026

Pantallas que faltaban en la primera revisión. Se abrieron sin confirmar nada.

| Pantalla | Captura | Cuadros | Lo que sobra o falla | Propuesta |
| --- | --- | --- | --- | --- |
| **Analítica · Rendimiento por variedad** | [24](../../img/estudio-sin-cuadros-2026-12-01/24-analitica-rendimiento.png), [24b](../../img/estudio-sin-cuadros-2026-12-01/24-analitica-rendimiento-b.png) | 2 | Tarjeta de filtros con 6 desplegables de ancho completo, uno debajo de otro; el resultado queda varias pantallas más abajo. | Filtros en una fila compacta (período · variedad · más filtros ›) y resultado en tabla. |
| **Analítica · Estimaciones** | [25](../../img/estudio-sin-cuadros-2026-12-01/25-analitica-estimaciones.png) | 2 | Párrafos largos de explicación técnica; aviso «Selecciona un periodo» con barra lateral. La lista de opciones del diálogo (filas con línea y ✓) **sí** sigue el estilo elegido. | Ayuda en una línea; el diálogo de opciones sirve de modelo para el resto. |
| **Detalle de compra (lápiz)** | [26](../../img/estudio-sin-cuadros-2026-12-01/26-editar-compra.png), [26b](../../img/estudio-sin-cuadros-2026-12-01/26-editar-compra-b.png) | 3 | 4 tarjetas de cifras arriba («Versión 5»: dato interno) y otras 5 dentro de «Liquidación»; lote en caja; dos botones para anular («Revisar anulación» gris y «Anular compra»); «Las correcciones conservan trazabilidad». | Cabecera con productor, fecha y estado; liquidación como boleta (filas y raya de total); sacos en tabla con «Corregir»; anular en una hoja aparte con un solo botón. |
| **Detalle de venta / anular venta** | [28](../../img/estudio-sin-cuadros-2026-12-01/28-editar-venta.png), [29](../../img/estudio-sin-cuadros-2026-12-01/29-detalle-venta-anulada.png) | 2 | Tarjetas Total / Estado / «Versión 0»; campo «Motivo» suelto sin explicar; «Línea 1» en tarjeta; kilos con tres decimales («150.000 kg»). | Igual que el detalle de compra. Kilos con el formato común. |
| **Menú del Encargado** | [30](../../img/estudio-sin-cuadros-2026-12-01/30-encargado-menu.png), [30v](../../img/estudio-sin-cuadros-2026-12-01/30-encargado-menu-venta.png) | 2 | Una sola tarjeta «Anote» y una píldora «Pendientes de envío» sobre una pantalla vacía. | Para el Encargado, «Registrar compra» o «Registrar venta» ocupa la pantalla, con sus últimas operaciones debajo. |
| **Acceso restringido** | [31](../../img/estudio-sin-cuadros-2026-12-01/31-encargado-ver-compras.png) | 2 | Recuadro rojo con barra lateral y botón de ancho completo, para un aviso que no es un error. | Texto centrado en gris con «Volver al menú». El Encargado no debería llegar aquí. |
| **Pendientes de envío vacío** | [33](../../img/estudio-sin-cuadros-2026-12-01/33-encargado-pendientes.png) | 1 | Recuadro verde con barra lateral; «para esta identidad»; botón «Sincronizar pendientes» gris. | «Todo está enviado» en una línea; ocultar el botón si no hay pendientes. |
| **Inicio de sesión (celular)** | [40](../../img/estudio-sin-cuadros-2026-12-01/40-celular-inicio.png) | 2 | Franja verde con círculos decorativos; formulario dentro de una tarjeta grande; «Usuario de terminal», «Mantener estación activa» y «Conexión segura • Sincronización con el servidor» son textos de sistema o de relleno; trata de «tú» y de «usted» a la vez («¿Olvidó su clave?»). | Logo, título y dos campos sobre el fondo. «Usuario», «Contraseña», «No cerrar sesión en esta tablet». Siempre de «tú». |
| **Catálogo** | — | — | No se puede abrir: [`permissions.ts:28`](../../app/src/features/auth/authorization/permissions.ts) lo deja apagado para todos. | Fuera del rediseño. Confirmar si se elimina o se deja oculto. |

## 4. Otros hallazgos

- **Fecha 02/12/2026 en el emulador.** La app toma la fecha del dispositivo, y el emulador está en hora UTC (el servidor dice «01/12/2026 19:52, Lima»). En una tablet con hora de Perú no debería pasar, pero conviene confirmarlo o tomar la fecha en hora de Lima.
- **Ruta del catálogo.** Abierta directamente, vuelve al menú. Queda por revisar desde la cuenta que tenga acceso.
- **Restos de otros sistemas de estilo.** Quedan tres apariencias de `MetricTile` («stitch», «report» y la normal) y 24 referencias a fuentes antiguas (Raleway, Inter). Hay que unificarlas.

## 5. Decisiones tomadas

- **D01 · 1 de diciembre de 2026. Cómo se agrupa la información sin cuadros.** El usuario eligió combinar tres recursos:
  - **líneas finas** entre filas;
  - **franjas alternas** (fondo apenas más oscuro fila por medio);
  - **jerarquía de letra y columnas alineadas**: nombres en negrita, datos secundarios en gris, montos a la derecha con ancho fijo y una raya gruesa sobre el total.

  Se descartan el fondo tonal por zona y el espacio solo. El borde queda únicamente para lo que se toca o se escribe: botones, campos, celdas de saco y hojas flotantes.

- **D02 · 1 de diciembre de 2026. Barra inferior.** Se reemplaza por una franja fina pegada al borde inferior con «Atrás» y «Menú», sin cápsula ni sombra. En Anote, esa franja lleva además el total y «Guardar».
- **D03 · 1 de diciembre de 2026. Cifras.** Atkinson Hyperlegible se queda para los textos. Las cifras (soles, kilos, fechas) usan otra fuente con cero normal y ancho fijo, desde un único componente de monto. La fuente se elegirá entre dos candidatas vistas en la tablet.
- **D04 · 1 de diciembre de 2026. Orden de avance.**
  1. Base común: encabezado, sección, filas, cifras, filtros, campos y franja inferior. Se revisa en la tablet.
  2. Anote compra y Anote venta.
  3. Menú.
  4. Listas y cuentas.
  5. Reportes y Analítica.
  6. Resto de pantallas.
  7. Celular e inicio de sesión.

## 6. Preguntas originales (ya respondidas en §5)

1. **Regla general**: «cuadro solo para lo que se toca o se escribe». ¿De acuerdo?
2. **Barra inferior** (Atrás / Menú principal): ¿se quita y se vuelve desde arriba, o se deja solo en pantallas largas?
3. **Cifras**: Atkinson dibuja el cero con barra. Las opciones son:
   - usar otra fuente solo para los números, con cero normal y ancho fijo;
   - cambiar toda la app a una fuente sin esa barra.

   Se decidiría viendo una muestra en la tablet.
4. **Orden de trabajo** propuesto, por uso diario:
   1. Marco de pantalla y componentes comunes (encabezado, sección, filas, cifras, filtros, campos). Esto cambia casi todo de una vez.
   2. Anote compra y Anote venta.
   3. Menú.
   4. Ver compras, Ver ventas, Deudas, Cobranzas y abonar o cobrar.
   5. Reportes y Analítica.
   6. Carros, Flete, Comprobantes, Mensajería, Pendientes de envío, Encargados y Auditoría.
   7. Celular e inicio de sesión.
5. **Muestra antes de seguir**: maqueta de cada grupo antes de programarlo, o programar el paso 1 y revisarlo en la tablet.

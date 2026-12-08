# Especificación 031: Interfaz sin cuadros para MAÑAY

**Estado:** aprobada por el usuario el 1 de diciembre de 2026 («Sí, apruebo»). Plan aprobado el 3 de diciembre de 2026; en curso en `feat/031-interfaz-sin-cuadros`. [Aclaraciones](../../docs/sdd/aclaraciones-interfaz-sin-cuadros-2026-12-01.md).
**Origen:** el 1 de diciembre de 2026 la calificadora dijo que la app «se nota que está hecha con IA». El usuario atribuyó la causa a que «tiene cuadros casi en todo» y pidió estudiar todas las pantallas antes de escribir la spec.
**Evidencia:** [estudio de la interfaz](../../docs/sdd/estudio-interfaz-sin-cuadros-2026-12-01.md), con capturas en [`img/estudio-sin-cuadros-2026-12-01/`](../../img/estudio-sin-cuadros-2026-12-01/). Continúa la [spec 030](../030-auditoria-visual/spec.md), fases 1 y 2.

## Objetivo

Que la app deje de parecer una plantilla generada. Se reemplazan los recuadros que agrupan información por líneas, columnas y jerarquía de letra, sin perder la legibilidad bajo el sol ni la zona táctil de 48 px.

## Decisiones del usuario (1 de diciembre de 2026)

- **CL-31-01 · Agrupación.** Se usan **líneas finas, franjas alternas y jerarquía de letra con columnas alineadas** (respuesta literal: «la 2,3,5 esa mezcla»). El borde se reserva para lo que se toca o se escribe: botones, campos, celdas de saco y hojas flotantes.
- **CL-31-02 · Barra inferior.** Se cambia por una **franja fina sin cápsula**, con «Atrás» y «Menú»; en Anote lleva además el total y «Guardar».
- **CL-31-03 · Cifras.** Atkinson Hyperlegible se mantiene para los textos. Las cifras usan **otra fuente**, con cero normal y ancho fijo. La fuente se elige entre dos candidatas vistas en la tablet. *3 de diciembre de 2026:* el usuario eligió **IBM Plex Sans** frente a Public Sans, después de ver las cifras de Deudas con cada una ([comparación](../../img/verificacion-emulador-2026-12-03-031-fuente/comparacion-fuentes.png)).
- **CL-31-04 · Orden.** Primero la **base común**, que se revisa en la tablet. Después:
  1. Anote compra y Anote venta.
  2. Menú.
  3. Listas y cuentas.
  4. Reportes y Analítica.
  5. Resto de pantallas.
  6. Celular.
- **CL-31-05 · Catálogo.** Está apagado en los permisos. Queda por decidir si se elimina o se deja oculto (**pendiente**).

## Cambio del 5 de diciembre de 2026

- **CL-31-06 · Menú en tarjetas y colores de la imagen.** Al revisar T3115 el usuario pidió: «TENEMOS QUE AJUSTAR, MANTEN TODO COMO ESTA EN LAS DEMAS PANTALLAS SOLO CAMBIA LA PANTALLA DE MENU, COMO LA IMAGEN, UTILIZA LOS COLORES DE LA IMAGEN PARA CAMBIAR TODO, EN TEMA COLORES DE TODAS LAS PANTALLAS». Se decide:
  - **El menú vuelve a tarjetas**, como la imagen del usuario. El selector Compra/Venta va en una cápsula, con lo elegido en verde oscuro. Hay seis tarjetas blancas con borde fino, cada una con estas partes:
    - una etiqueta arriba a la izquierda y una flecha;
    - el ícono en un cuadro gris claro (en Anote, en verde oscuro);
    - el título en mayúsculas y la descripción;
    - el dato vivo abajo.

    Anote se destaca con fondo verde claro y borde verde. El encabezado del menú muestra a la izquierda el usuario, su estado y su rol, y al centro la marca. El menú es la única excepción a RQ-31-01.
  - **Colores de toda la app desde la imagen.** La paleta «Chacra» (crema y yute, CL-30-01) cambia por la de la imagen:
    - fondo gris azulado muy claro, superficies blancas y líneas gris azulado;
    - texto pizarra oscuro y verde oscuro de marca;
    - rojo rosado para lo vencido y por pagar.

    El dibujo de las demás pantallas no cambia: siguen sin cuadros.

- **CL-31-07 · Barra centrada, acentos vivos e Inter (5 de diciembre de 2026).** Al revisar T3116 el usuario pidió: «la barra de menu que este en el medio, y como la segunda imagen que tenga esos colores vivos, cambia el tipo de letra como las de la imagen, que todo el proyecto tenga colores vivos como la segunda imagen». Se decide:
  - **Barra inferior.** Reemplaza la franja de CL-31-02 por una cápsula centrada con «←», «MENÚ» en verde oscuro con su ícono, y «→». La flecha «→» es la acción del paso («Guardar compra»), en verde vivo y con su nombre. Donde la pantalla no tiene paso, queda atenuada. El resumen del paso va a la derecha de la cápsula.
  - **Colores vivos.** Las pantallas de trabajo siguen con fondo claro, respuesta literal: «Fondo claro, acentos vivos (Recomendada)». Toman el verde esmeralda y el menta de la imagen en las pestañas elegidas, en «En línea», en lo pagado y en Anote. El encabezado del menú y el panel de acceso van en verde oscuro con menta brillante.
  - **Letra.** Inter, la de la imagen, reemplaza a Atkinson Hyperlegible (CL-30-02) en toda la app. Las cifras siguen en IBM Plex Sans (CL-31-03).
- **CL-31-08 · Carga rápida a 100 kg y eliminación rápida (5 de diciembre de 2026).** El usuario pidió: «como hay para cargar , tambien que haya iliminar y cambia a 100 kg». Se decide, para Anote compra y Anote venta:
  - **Carga rápida.** Registra 10 sacos de 100 kg brutos en lugar de 50 kg (cambia CL-ST27).
  - **Eliminación rápida.** Al lado va «− Eliminar rápido (10 sacos)». En la compra anula los 10 últimos sacos del lote activo, o los que haya si son menos, con el motivo «Saco retirado al pesar la compra», después de confirmar: los sacos ya están en el servidor y no se borran (constitución, «no se borran hechos»). En la venta, donde los pesos aún no se guardan, vacía las 10 últimas casillas con peso.
- **CL-31-09 · Anote con criterios de UX operativo (5 de diciembre de 2026).** El usuario pidió rediseñar Anote con ergonomía táctil, prevención de errores y color con significado estricto. Se decide:
  - **Marca y color.** El verde de marca pasa a `#16302B`. El verde brillante queda solo para estados («En línea»): las pestañas, Anote en el menú, el botón del paso y el inicio de sesión vuelven al verde bosque. Esto corrige los acentos vivos de CL-31-07.
  - **Modo imposible de confundir.** Anote muestra una franja de modo bajo el encabezado, «COMPRA» en verde bosque o «VENTA» en azul `#1E3A8A`, con su ícono. El botón «Guardar compra» o «Guardar venta» y el resumen de la barra («COMPRA · 10 sacos · …») llevan el color y el nombre del modo.
  - **Zonas.** Lo frecuente (añadir saco, carga rápida, guardar) queda abajo. Lo destructivo («Eliminar rápido», «Quitar lote») va arriba, en la fila del lote. En la compra, la «×» de cada casilla se quita: el saco se anula desde su corrección, con «Anular saco».
  - **Casillas y botones.** Las casillas de peso miden 56 px de alto, en 4 columnas en la tablet. Los botones de la fila de captura miden 56 px. Botones y casillas llevan relieve táctil (borde de 1 px y borde inferior de 4 px); las secciones siguen sin cuadros (RQ-31-01).
  - **Textos y cifras.** Etiquetas de 2 o 3 palabras («Sacos (kg)», sin frase de ayuda). Totales en cifras tabulares, en una sola línea y más grandes en la barra.
  - **Íconos.** Siguen los Material Symbols de la app.
- **CL-31-10 · Sin franja vacía sobre la barra (6 de diciembre de 2026).** El usuario pidió: «elimina esta franja». La franja era el margen de la barra del sistema Android, reservado dos veces: por cada pantalla y por la barra inferior de MAÑAY. Se decide que, cuando la barra inferior está en pantalla, las pantallas no reservan ese margen abajo; lo reserva solo la barra.
- **CL-31-11 · Números exactos (6 de diciembre de 2026).** El usuario pidió: «como ves la numeración es decimal, en todo el proyecto los numeros deben ser exactos», y luego «en todo el proyecto numeracion exacta». Se decide para la app y para los documentos del servidor (tickets, estados de cuenta y reportes):
  - **Sin decimales de relleno.** Un monto entero se muestra sin «.00» («S/ 1,565»), y un peso entero sin «.000» («316 kg»). Si el monto tiene céntimos reales, se muestran: «S/ 148.75» es el saldo exacto y no se redondea.
  - **Campos con monto propuesto.** El abono y la cuota que se rellenan solos siguen la misma regla («148.75», «200»).
  - **Lo que no cambia.** El dinero sigue en céntimos (`bigint`) y los pesos con 3 decimales. La API devuelve los mismos valores; solo cambia lo que se muestra.
- **CL-31-12 · Celdas compactas y carga rápida al instante (6 de diciembre de 2026).** El usuario pidió: «como se ve en la imagen, los cuadros de los sacos son muy grandes y ocupan mucho lugar, y aparecen uno por uno cuando machucamos carga rapida, lo que debes modificar, es los cuadros como la segunda imagen , y que aparesca los 10 bloques al instante ya no uno por uno.» Se decide, en compra y en venta:
  - **Celdas como la segunda imagen.** Cada celda mide 48 px de alto (antes 56, más el relieve), con fondo gris azulado claro y sin relieve. El número va en un recuadro oscuro con cifras blancas (verde en compra, azul en venta), el peso en una casilla blanca y después «kg». La fila pasa de 68 a 56 px, así que caben más sacos sin desplazarse.
  - **Celdas angostas (seguimiento del mismo día).** Tras aprobar la primera versión, el usuario dijo: «no ha cambiado nada sigue los mismo». Se decide que la tablet ancha (1100 px o más) muestre 6 celdas por fila, de unos 195 px como en la imagen; una tablet angosta, 4; el celular sigue con 2. La casilla del peso mide 76 px de ancho y va a la derecha; el número, a la izquierda.
  - **La «×».** Va en las celdas donde ya existía: la de escribir el próximo saco y la corrección en compra, y todas las de venta. En un saco de compra ya guardado no se añade, porque anularlo pide un motivo; para eso sigue «Anular saco N» (CL-31-09).
  - **Carga rápida.** Al pulsarla aparecen de inmediato los 10 sacos de 100 kg. El servidor los sigue guardando uno por uno, porque no hay una operación para varios sacos a la vez; mientras tanto, cada celda pendiente se anuncia como «guardando». Si un saco falla, las celdas que faltan desaparecen y se muestra el error.
- **CL-31-13 · Colores vivos (6 de diciembre de 2026).** El usuario pidió: «enfoca en el colores y que todo el proyecto tenga esos colores vivos, que la app se sienta viva». Esto reemplaza en parte CL-31-09, que dejaba el verde vivo solo para estados. Se decide:
  - **Dos colores vivos, tomados de la imagen.** El menta (`mint` `#D1FAE5`, `mintStrong` `#A7F3D0`, borde `#6EE7B7`, texto `#065F46`) para las acciones secundarias y lo elegido. El lavanda (`tint` `#EEF2FF`, `tintStrong` `#E0E7FF`, borde `#C7D2FE`) para paneles, bandas alternas y celdas.
  - **En toda la app, por los colores compartidos.** `brandMuted` pasa a menta, la banda alterna (`band`) a lavanda y el borde de las tarjetas a lavanda. Los acentos neutros (`sky`, `teal`) pasan a verde menta e `indigo` y `purple` a índigo. El botón secundario pasa a menta con texto verde.
  - **En Anote, como la imagen.** Los sacos van en un panel lavanda, con las celdas en lavanda más fuerte y el número en un recuadro verde muy oscuro (`brandDeep`). «Añadir saco» lleva borde punteado y «Carga rápida» va en menta. El subtotal del lote va en un panel lavanda.
  - **Menú y pestañas.** Los íconos de los módulos van sobre menta, el selector Compra/Venta sobre lavanda y la pestaña elegida se subraya en verde vivo (`vividLine` `#059669`, 3.77:1 sobre blanco, suficiente para un elemento gráfico).
  - **Lo que no cambia.** El botón principal (Guardar) sigue en el verde oscuro de la marca, que es el de mayor contraste. Venta sigue en azul (CL-31-09). Todo texto sobre los colores nuevos cumple WCAG AA, y se comprueba en `tests/ui/contrast.test.ts`.
- **CL-31-14 · Verde oscuro con menta en todo el proyecto (7 de diciembre de 2026).** El usuario pidió: «mejora tambien todo el proyecto con colores vivos,como la segunda imagen». Se decide:
  - **Encabezado de cada pantalla.** Pasa a una franja verde muy oscura (`brandDeep`) de borde a borde, como la barra superior de la imagen. El título va en blanco, el usuario en blanco con el rol en verde claro, y «En línea» en menta (`live`). Si hay pendientes, el aviso va en ámbar claro; si algo falló, en rosa claro.
  - **Acceso, como la imagen.**
    - **Panel.** «de papa y tubérculos» va en menta y se añaden fichas translúcidas con etiqueta menta. Solo dicen lo que la app hace de verdad: pesaje por saco con tara, anotar sin conexión y acceso según el perfil de Mayorista o Encargado. No se inventan básculas ni terminales.
    - **Formulario.** Va en una tarjeta blanca, con «Usuarios de esta tablet» sobre lavanda. La casilla marcada y el enlace «¿Olvidaste tu contraseña?» van en verde vivo.
  - **Lo que no cambia.** Las fichas del acceso y la franja de los encabezados no muestran datos que la app no tenga. El texto sobre verde oscuro cumple AA, y se comprueba en `contrast.test.ts`.
- **CL-31-15 · Sin «Abonar» en Ver compras (7 de diciembre de 2026).** El usuario pidió: «quita la parte de abonar de la pantalla de ver compra». Se decide quitar el botón «Abonar» de cada compra con saldo y su diálogo «Abonar / Liquidar deuda» de Ver compras, lo que reemplaza esa parte de CL-ST30 (spec 011). El saldo y «Sin abono previo» o «Ab. S/ …» se siguen mostrando. Los abonos a productores se registran desde Deudas, que no cambia. Ver ventas conserva «Cobrar», porque el pedido nombra solo Ver compras.
- **CL-31-16 · Barra del menú flotante (7 de diciembre de 2026).** El usuario pidió: «que esa barra blanca no haya, y que la barra de munue sea flotante». Se decide:
  - **Sin franja.** La barra inferior deja de ser una franja blanca con su línea. Solo la cápsula «←», «MENÚ», «→» queda flotando sobre el contenido, con una sombra y un fondo propio.
  - **El resumen también flota.** El resumen del paso («COMPRA · 10 sacos…») va en su propia píldora blanca con sombra, para leerse sobre cualquier contenido.
  - **El contenido pasa por debajo.** Fuera de la cápsula y del resumen, los toques llegan a la pantalla. Cada pantalla deja al final un espacio igual al alto de la barra, así lo último se puede subir por encima de la cápsula.
- **CL-31-17 · Sin barra en el menú (7 de diciembre de 2026).** El usuario pidió: «cuanndo estoy en el menu que desaparesca el barra de menu pero que aaresca en las demas pantallas». Se decide: en el menú (`/home`) no se dibuja la barra inferior, porque ya se está en el menú y sus flechas no hacen nada; en las demás pantallas de trabajo la barra flotante de CL-31-16 sigue igual. El menú tampoco deja al final el espacio de la barra.
- **CL-31-18 · Menú que llena la pantalla (7 de diciembre de 2026).** El usuario pidió: «como vez hay un espacio en la parte de inferior que esta vacía y no cuadra, ordena el menu de la manera adecuadad». Se decide: sin la barra (CL-31-17), las dos filas de tarjetas crecen hasta ocupar el alto libre, con el ícono y el texto centrados en cada tarjeta, y «Más opciones» se reparte en todo el ancho. Si la pantalla es baja o la letra grande, el menú se desplaza como antes.
- **CL-31-19 · Conductor opcional en la compra (7 de diciembre de 2026).** El usuario pidió: «en laprte de noate que el conductor se opcional». Se decide:
  - **App.** Anote compra guarda la recepción sin conductor; el campo dice «Opcional». Fecha, proveedor y al menos una variedad siguen siendo obligatorios.
  - **API.** `POST /receptions` acepta `driverName` vacío o ausente y lo guarda como `null`; un reintento con el mismo `clientOperationId` y sin conductor devuelve la misma recepción.
  - **Base.** La migración `OptionalReceptionDriver` quita el `NOT NULL` de `receptions.driver_name` y cambia el chequeo a «nulo o no vacío». No cambia datos y la versión anterior del API sigue funcionando, porque siempre envía conductor.
  - Las listas que mostraban el conductor dicen «Sin conductor» cuando falta.
- **CL-31-20 · Qué se hace, al centro de la franja (7 de diciembre de 2026).** El usuario pidió: «estos en e medio que que aparezca un texto proporcional que diga que compramos ?». Se decide: al centro de la franja de modo de Anote va «Compramos papa al productor» en la compra y «Vendemos papa al cliente» en la venta, del mismo tamaño que «COMPRA» o «VENTA» y en blanco algo más suave. En un celular, donde no cabe al centro, va a la derecha en una sola línea.
- **CL-31-21 · Misma variedad con varias calidades en la compra (7 de diciembre de 2026).** El usuario preguntó «por que no puedo agregar mas, solo me permite agregar 2» y pidió: «pero se requiere agregar, la misma variedad pero tambien varias calidades». Se decide:
  - **Un lote por variedad y calidad.** En Anote compra cada pestaña es un lote de variedad y calidad, como los lotes de la liquidación y como la venta. «Blanca · Primera» y «Blanca · Segunda» son dos lotes con sus sacos y su precio.
  - **Sin repetir.** Un lote con la misma variedad y calidad que otro se rechaza con un aviso.
  - **Después del primer saco.** Se pueden añadir lotes de otra calidad de las variedades que ya tiene la compra, porque el servidor ya guarda la calidad de cada saco. Una variedad nueva sigue eligiéndose antes del primer saco.
  - **Sin cambios en el servidor.**
- **CL-31-22 · Ticket de compra como Anote (7 de diciembre de 2026).** El usuario mostró el ticket PDF de compra y Anote venta y pidió «quiero que aparesca de esa manera, como la segunda imagen». Entre tres maquetas eligió «Quiero el ticket como la opción A: como Anote, con sacos». Se decide:
  - **Cabecera verde oscura** con MAÑAY, el negocio, «Ticket de compra», un número corto y la etiqueta «COMPRA» en menta («ANULADA» en rojo si la compra se anuló). Debajo sigue el aviso «Documento interno — no es comprobante tributario».
  - **Cuatro datos** en celdas lavanda: proveedor, fecha, sacos con kilos netos y forma de pago.
  - **Un bloque por lote** con la letra, la variedad y la calidad, el precio en menta y cada saco como en Anote: número en cuadro oscuro y peso en cuadro blanco. Cierra con el subtotal del lote.
  - **Totales y líquido**: importe bruto, flete, adelantos y descuentos, y el líquido a pagar en un recuadro menta grande. Los importes llevan separador de miles («S/ 1,580»); los números siguen exactos (CL-31-11).
  - **Trazabilidad**: el código completo y la operación del cliente van al pie, en letra pequeña.
  - **Solo la compra.** La venta y la devolución conservan su ticket hasta que el usuario lo pida. Los tickets ya guardados se regeneran con el nuevo diseño porque cambia la versión del documento; el anterior queda guardado como evidencia.
- **CL-31-23 · Ticket de compra sin recuadros (7 de diciembre de 2026).** Al ver el ticket de Miguel con el diseño A, el usuario pidió: «que no aparesca los cuadros , que se a mas de manera natural». Se decide, sobre CL-31-22:
  - **Sin recuadros.** Los datos, los lotes, los sacos, el subtotal y el líquido van sobre el blanco, separados por espacio y líneas finas, como las pantallas de la spec 031.
  - **Se mantienen** la cabecera verde oscura con la etiqueta «COMPRA» y el aviso de documento interno.
  - **Sacos en filas de texto**: número en verde y peso en negrita, en cinco columnas.
  - **Líquido a pagar** en letra grande verde, tras una línea.
- **CL-31-24 · Corregir compra y venta en Anote (7 de diciembre de 2026).** El usuario pidió: «al momento de editar una compra y una venta, se debe mostrar la interfaz/pantalla la misma que en la pantalla de un anote», y eligió «Todo, reemplazando el registro (Recomendado)». El ✎ del historial abre Anote compra o Anote venta con el registro cargado; todo se puede cambiar; al guardar se pide un motivo y se envía una sola operación `POST /purchases/:id/replace` o `POST /sales/:id/replace` (solo Mayorista) que anula el original y registra el corregido en una transacción, con auditoría `purchase.replaced` o `sale.replaced`. No se borran hechos.

## Requisitos

1. **RQ-31-01.** Ninguna sección, cifra o fila de lista va dentro de un recuadro con borde, fondo propio o sombra. Hay tres excepciones: controles táctiles, campos, celdas de saco y hojas flotantes.
2. **RQ-31-02.** No hay recuadros dentro de recuadros en ninguna pantalla.
3. **RQ-31-03.** Las listas de operaciones y cuentas se muestran como tabla:
   - columnas alineadas;
   - montos a la derecha con ancho fijo;
   - líneas finas entre filas;
   - franjas alternas en las listas largas.
4. **RQ-31-04.** Cada pantalla tiene un único marco:
   - título a la izquierda, sin eslogan ni avatar;
   - estado de sincronización en texto pequeño;
   - la franja inferior de CL-31-02.
5. **RQ-31-05.** Los resúmenes son una franja de cifras sin tarjetas ni íconos. Con datos vacíos se muestra un solo mensaje, no tarjetas en cero.
6. **RQ-31-06.** Los filtros usan un único estilo de pestañas de texto en toda la app.
7. **RQ-31-07.** Navegar se ve distinto de actuar:
   - para navegar, una fila o un texto con «›»;
   - para actuar, un botón.
   - Cada pantalla tiene una sola acción principal.
8. **RQ-31-08.** Los textos usan el lenguaje del acopio:
   - sin códigos internos visibles («Versión», «sale.created», UUID);
   - trato de «tú»;
   - un vocabulario único (C11 y C12 del estudio).
9. **RQ-31-09.** Se corrigen los defectos del estudio:
   - el cuadrito vacío de Deudas y Cobranzas;
   - «Ver ticket» sin vista previa;
   - la pantalla en blanco de Estado de cuenta;
   - los dos botones de anular;
   - los kilos con tres decimales.
10. **RQ-31-10.** Se conservan las reglas vigentes: contraste comprobado en `tests/ui/contrast.test.ts`, zona táctil de 48 px, uso sin conexión, fechas dd/mm/aaaa y textos en español.

## Criterios de aceptación

- **Dado** cualquier pantalla de la tablet, **cuando** se compara con su captura del estudio, **entonces** no quedan recuadros para agrupar información ni recuadros anidados.
- **Dado** Ver compras, Ver ventas, Deudas o Cobranzas con 10 filas, **cuando** se leen los montos, **entonces** quedan alineados en una columna.
- **Dado** Anote compra con sacos pesados, **cuando** se mira la franja inferior, **entonces** se ven los sacos, los kilos y «Guardar compra» sin desplazar la pantalla.
- **Dado** un resumen sin datos, **cuando** se abre la pantalla, **entonces** aparece un solo mensaje y ninguna tarjeta en cero.

## Fuera de alcance

- Los reportes PDF y Excel, y la página web del dominio.
- El movimiento y la vibración (H13 de la spec 030), que siguen en esa spec.
- Las pruebas en tablet física, bajo el sol y con lector de pantalla, salvo que se hagan y se registren.

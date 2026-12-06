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

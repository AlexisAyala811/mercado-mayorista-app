# Informe de interfaz y experiencia de usuario

**Fecha:** 2 de diciembre de 2026 · **Criterio:** 7, «Interfaz y experiencia de usuario» · **Spec:** [035](../../specs/035-interfaz-responsive-accesible/spec.md)

La auditoría encontró tres problemas **P0**: en celular no se podía anular una venta ni una compra, había pestañas y botones inalcanzables, y entre 760 y 1099 px (tablet vertical, celular horizontal) no se leía el peso escrito. Están corregidos, igual que los P1 y P2 enumerados abajo, sin quitar funciones, cambiar reglas de negocio ni rediseñar.

## Método

Capturas y medición automática de 16 pantallas de Mayorista, el acceso, la de Administrador, dos ventanas y los estados de carga, vacío y error, en 360 × 800, 800 × 360, 800 × 1280 y 1280 × 800, sobre la app exportada a web con nombres largos e importes grandes. Después, teclado y giro en emuladores Android de celular y tablet (API 36).

## Resultado medido (94 capturas antes y después)

| Medida | Antes | Después |
| --- | --- | --- |
| Textos bajo el contraste WCAG AA | 362 | **0** |
| Elementos fuera de la ventana | 27 | **0** |
| Textos cortados | 42 | 3 (un nombre largo con puntos suspensivos) |
| Controles de menos de 48 px | 129 | 72 (iconos dentro de casillas, ver A03) |
| Controles sin nombre accesible | 0 | 0 |

## Hallazgos corregidos

| ID | Prioridad | Hallazgo | Corrección | Evidencia |
| --- | --- | --- | --- | --- |
| U01 | **P0** | En celular, «Editar» y «Anular» de ventas y compras y los filtros «Por cobrar» y «Anuladas» quedaban fuera de la pantalla, sin forma de deslizar | Los grupos pueden encogerse y saltar de línea | [01](../../img/verificacion-interfaz-2026-12-02/01-ventas-celular.png) |
| U02 | **P0** | En celular no se alcanzaban «Estimaciones y publicaciones», «Actualizar precios», el período «Personalizado», «Exportar PDF o Excel» ni «Desactivar» un Encargado | Igual que U01 | [02](../../img/verificacion-interfaz-2026-12-02/02-analitica-celular.png), [07](../../img/verificacion-interfaz-2026-12-02/07-reportes-celular.png) |
| U03 | **P0** | Entre 760 y 1099 px la casilla de peso medía 30 px y mostraba «0.(»; la columna de variedad se escribía una letra por línea | 3 columnas de sacos y tabla compacta | [03](../../img/verificacion-interfaz-2026-12-02/03-venta-tablet-vertical.png) |
| U04 | P1 | El cierre de la ventana del lote quedaba fuera de ella | El título se ajusta | [04](../../img/verificacion-interfaz-2026-12-02/04-ventana-lote-celular.png) |
| U05 | P1 | En tablet vertical, un título largo dejaba al usuario y la sincronización en 8–24 px | La cabecera reserva sus lados | [05](../../img/verificacion-interfaz-2026-12-02/05-cabecera-tablet-vertical.png) |
| U06 | P1 | En celular la casilla de peso medía 40 px | Menos relleno en la celda | [08](../../img/verificacion-interfaz-2026-12-02/08-emulador-celular.png) |
| U07 | P2 | Grises claros de las maquetas por debajo de 4,5:1 (hasta 2,45:1) y botón «Registrar pago» a 3,77:1 | Tonos más oscuros del mismo color | Medición |
| U08 | P2 | En celular horizontal, el formulario de acceso quedaba fuera de vista | Panel de marca reducido a un lado | [06](../../img/verificacion-interfaz-2026-12-02/06-acceso-celular-horizontal.png) |
| U09 | P2 | En el acceso, la tecla «Siguiente» del teclado Android cerraba el teclado sin pasar a la contraseña | Pasa a la contraseña. Solo apareció en el emulador | Prueba y emulador |
| U10 | P2 | Importes partidos («S/» en una línea y la cifra en otra) | El importe ocupa lo que necesita | 01 |
| U11 | P2 | Etiquetas cortadas en la barra inferior y en el acceso | Dos líneas | Capturas |
| U12 | P2 | Cualquier fallo de los totales decía «sin conexión», también un error del servidor | «Totales no disponibles por ahora» | Prueba |
| U13 | P2 | A 320 px (ampliación al 400 %) se desbordaban reportes y búsqueda | Paneles contenidos; la tabla se desliza dentro de su tarjeta | `interfaz.spec.ts` |
| U14 | P3 | «1 operaciones», «1 cuentas abiertas» | Singular y plural | — |

## Hallazgos abiertos

| ID | Prioridad | Hallazgo | Por qué sigue | Propuesta |
| --- | --- | --- | --- | --- |
| A01 | P2 | «Auditoría» muestra acciones en inglés (`sale · confirmed`) e identificadores del responsable | Necesita que el servidor envíe nombres | Especificación propia |
| A02 | P2 | Las fechas de reportes, auditoría y mensajería se escriben a mano (AAAA-MM-DD) | Cambia la interacción | Reutilizar el calendario de los historiales |
| A03 | P3 | Los íconos «×» y ✎ dentro de casillas miden 22–32 px | Decisión de la spec 011 (RQ-ST17): en Android se amplían con `hitSlop` | Probar en la tablet física |
| A04 | P3 | Rótulos de 10–11 px | Identidad de las maquetas | Subirlos si en la tablet cuesta leerlos |
| A05 | P3 | En celular la cabecera ocupa casi un cuarto de la pantalla; en horizontal, cabecera y barra dejan poco alto | Requiere rediseño | Decidir si se compacta |
| A06 | P3 | En celular horizontal, Android abre su editor de teclado a pantalla completa y no se ve qué saco se escribe | Comportamiento estándar de Android | Preferir vertical para pesar en celular |
| H01, H02 | — | Editar referencias y el lápiz de «Ver ventas» | Ver el [informe funcional](informe-funcional-e2e-2026-12-02.md) | Decisión pendiente |

## Revisión por aspecto

| Aspecto | Estado |
| --- | --- |
| Jerarquía y consistencia | Misma cabecera, barra inferior y acciones principales en todas las pantallas. Se mantienen dos estilos de tarjeta: el de las maquetas y el de las pantallas que no tienen maqueta (flete, comprobantes, mensajería, administración, auditoría) |
| Navegación | «Atrás», «Menú principal» y acción del paso, siempre al pie |
| Estados | Carga, vacío y error con «Reintentar» capturados; el error de historial ya no culpa a la conexión |
| Formularios y confirmaciones | Pagos, anulaciones, ventas y compras confirman antes de registrar; sin cambios |
| Tablas y gráficos | La tabla de las hojas cabe desde 760 px; en celular se desliza dentro de su tarjeta. Los gráficos tienen texto accesible por barra |
| Teclado | Web: orden de foco, foco retenido en ventanas y Escape. Android: «Siguiente» en el acceso, teclado numérico al pesar, la casilla escrita queda visible en vertical |
| Orientación | Probada en emulador: al girar se conserva lo escrito |

## Pruebas

| Prueba | Qué fija |
| --- | --- |
| [`interfaz.spec.ts`](../../app/e2e/interfaz.spec.ts) | Cuatro tamaños y 320 px: nada fuera, contraste, peso legible, cabecera, acciones al alcance, ventana, foco y acceso |
| [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts) | Los grises nuevos cumplen AA y los antiguos no vuelven como texto |
| [`purchase-sheet.test.tsx`](../../app/tests/reception/purchase-sheet.test.tsx) | 3 columnas a 800 px |
| [`login-keyboard.test.tsx`](../../app/tests/auth/login-keyboard.test.tsx) | «Siguiente» pasa a la contraseña |

## Verificación

| Comprobación | Resultado el 2 de diciembre de 2026 |
| --- | --- |
| App · tipos y lint | Sin errores |
| App · pruebas con cobertura | 117 suites y 799 pruebas |
| Extremo a extremo (base vacía) | 71 en verde; las 12 de capturas se ejecutan aparte y pasan (14 con la preparación) |
| Emulador celular y tablet | Acceso, venta, teclado numérico y giro |

## Lo que esto no demuestra

- **No se probó la tablet física**, la lectura al sol ni TalkBack.
- El emulador cubrió el acceso y la venta; las demás pantallas se revisaron en web.
- La medición de contraste no analiza texto sobre imágenes o degradados.
- El texto ampliado al 200 % de Android no se midió; se midió el reflujo web a 320 px.
- El flujo de GitHub no se ha ejecutado: nada está subido.

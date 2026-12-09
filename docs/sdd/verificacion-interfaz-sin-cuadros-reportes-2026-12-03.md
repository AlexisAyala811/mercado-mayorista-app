# Verificación de Reportes y Analítica sin cuadros · 3 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3114. Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Pestañas de texto.** En toda la app, un `AppButton` con apariencia `stitch-chip` pasa a ser una pestaña de texto, subrayada cuando está elegida y sin cápsula. Lo usan Compras/Ventas, los períodos de Reportes y el filtro de variedad.
- **Cabecera de Reportes.**
  - Ya no tiene caja ni barra de color.
  - «Exportar PDF o Excel» es un enlace secundario.
  - Los filtros de precios quedan plegados bajo «Filtros de precios ›» y solo cambian el historial de precios. «Limpiar filtros» es texto.
- **Período vacío.** Si no hay operaciones, la pantalla dice «Sin compras en este período» (o ventas) en lugar de indicadores en cero y gráficos vacíos.
- **Gráficos y tablas de Reportes.**
  - Cada sección se separa con una línea arriba, sin tarjeta ni ícono.
  - La tabla por variedad tiene una línea fuerte bajo la cabecera y otra de 2 px sobre TOTAL GENERAL.
  - Los proveedores y compradores son filas con línea. La posición es un número y el estado es texto de color, sin cápsula.
  - Todas las cifras van en IBM Plex Sans.
- **Descargas y efectividad.** Las descargas son filas de tabla, sin marco ni insignia. La efectividad de cobro es una cifra grande con una barra plana.
- **Alertas.**
  - Cada cuota es una fila: el productor o comprador como título y, debajo, «Por pagar · Vencida al corte · Vence: … · Ref. #…».
  - El saldo va a la derecha, en rojo si está vencido. El lector de pantalla oye «Saldo de cuota: …».
- **Historial de precios.** Una fila por operación, con la descripción comercial en la misma línea que la fecha.
- **Pizarra de precios (Analítica).**
  - Los indicadores son cifras sobre el fondo, con la tendencia como palabra de color («Sube +2,6%», «Baja −1,0%») solo cuando hay cambio.
  - Las cotizaciones son una tabla: Variedad, Compra pactada, Venta pactada y Diferencia venta − compra, con franjas alternas.
  - La diferencia es verde si es positiva y roja si es negativa.
  - «Evolución ›» es un enlace. El gráfico de barras solo aparece con 3 semanas o más; antes dice cuántas hay.
- **Rendimiento por variedad.**
  - Desde, Hasta y Variedad van en una sola fila.
  - Proveedor, comprador, calidad y procedencia quedan bajo «Más filtros ›», con una línea de ayuda en lugar de dos párrafos.
  - Los resultados son una tabla: Semana, Operación, Precio por kg, Volumen y Frente a la semana anterior.
- **Estimaciones.** El selector de variedad tiene un ancho limitado y los textos se acortaron.

## Pruebas

En `app/`, el 3 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 114 suites y 783 pruebas en verde. |

Pruebas que cambiaron:

- [`tests/reports/reports-without-inventory.test.tsx`](../../app/tests/reports/reports-without-inventory.test.tsx). Despliega «Filtros de precios» antes de usarlos.
- [`tests/reports/sales-by-client.test.tsx`](../../app/tests/reports/sales-by-client.test.tsx). El estado se lee «Crédito», sin mayúsculas.
- [`tests/analytics/price-board.test.tsx`](../../app/tests/analytics/price-board.test.tsx). Comprueba el aviso de 3 semanas y las nuevas etiquetas de tendencia.
- [`tests/analytics/analytics-screen.test.tsx`](../../app/tests/analytics/analytics-screen.test.tsx) y [`tests/analytics/analytics-tabs.test.tsx`](../../app/tests/analytics/analytics-tabs.test.tsx). Abren «Más filtros» y usan el título «Periodo y variedad».

## Tablet

Emulador de 1280 × 800, cuenta demo de Mayorista y APK de release compilada en la rama. Solo se consultó; no se registró nada.

| Qué se ve | Captura |
| --- | --- |
| Mes sin compras, con «Filtros de precios ›» plegado | [01](../../img/verificacion-emulador-2026-12-03-031-reportes/01-reportes-mes-sin-compras.png) |
| Noviembre: pestañas, período e indicadores | [02](../../img/verificacion-emulador-2026-12-03-031-reportes/02-reportes-noviembre-indicadores.png) |
| Gráficos sin tarjeta y distribución por variedad | [03](../../img/verificacion-emulador-2026-12-03-031-reportes/03-reportes-graficos.png) |
| Tabla por variedad con TOTAL GENERAL y principales proveedores | [04](../../img/verificacion-emulador-2026-12-03-031-reportes/04-reportes-tabla-y-proveedores.png) |
| Costos y alertas en filas, con el saldo vencido en rojo | [05](../../img/verificacion-emulador-2026-12-03-031-reportes/05-reportes-costos-y-alertas.png) |
| Historial de precios en filas | [06](../../img/verificacion-emulador-2026-12-03-031-reportes/06-reportes-historial-precios.png) |
| Pizarra de precios como tabla, con la diferencia negativa en rojo | [07](../../img/verificacion-emulador-2026-12-03-031-reportes/07-analitica-pizarra.png) |
| Rendimiento por variedad como tabla | [08](../../img/verificacion-emulador-2026-12-03-031-reportes/08-analitica-rendimiento.png) |
| Estimaciones | [09](../../img/verificacion-emulador-2026-12-03-031-reportes/09-analitica-estimaciones.png) |

## Qué falta y qué no se verificó

- **Referencias del análisis.** «Ver referencias del análisis» todavía muestra los identificadores de las operaciones. Es un texto de RQ-31-08 y corresponde a T3115.
- **Fecha del período.** «Este mes» termina el 04/12/2026 porque el emulador corre en UTC y toma la fecha del dispositivo. El problema ya existía y no es de esta tarea.
- **Dos totales distintos.** El indicador «Total inversión en compras» dice S/ 3,951.90 y TOTAL GENERAL de la tabla, S/ 3,998.90. Las cifras vienen del servidor y no cambiaron con esta tarea; queda por revisar qué mide cada una.
- **No se capturaron** los filtros de precios desplegados, las descargas, la pestaña Ventas ni el gráfico de evolución con 3 semanas (la cuenta demo tiene una).
- **Celular.** Corresponde a T3116.
- **Aprobación del usuario** (CL-31-04): dada el 3 de diciembre de 2026, «Sí, sigue con T3115».
- **No se probó** en una tablet física, bajo el sol ni con lector de pantalla.

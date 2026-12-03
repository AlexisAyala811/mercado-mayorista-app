# Verificación de la base común sin cuadros · 3 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tareas T3101–T3109. Rama `feat/031-interfaz-sin-cuadros`.

## Pruebas

En `app/`, el 3 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 113 suites y 781 pruebas en verde. |

Pruebas nuevas o actualizadas:

- [`tests/ui/no-boxes.test.tsx`](../../app/tests/ui/no-boxes.test.tsx) comprueba RQ-31-01 y RQ-31-06:
  - la sección no tiene relleno, borde ni sombra, y lleva una línea fina arriba;
  - la cifra solo colorea el número y usa `tabular-nums`;
  - el aviso no tiene recuadro;
  - los filtros son pestañas que se leen igual en TalkBack.
- [`tests/ui/contrast.test.ts`](../../app/tests/ui/contrast.test.ts) agrega el texto sobre la franja alterna y las cifras de color sobre el fondo:
  - pagado y por pagar con 7:1 o más;
  - pendiente con 4.5:1 o más.
- [`tests/ui/app-chrome.test.tsx`](../../app/tests/ui/app-chrome.test.tsx) comprueba que el encabezado ya no dibuja el subtítulo.

## Tablet

Emulador de 1280 × 800, cuenta demo de Mayorista, APK de release compilada en la rama. Capturas en [`img/verificacion-emulador-2026-12-03-031-base/`](../../img/verificacion-emulador-2026-12-03-031-base/).

| Qué se ve | Captura |
| --- | --- |
| Encabezado con título a la izquierda, sin avatar ni eslogan; usuario y sincronización en texto pequeño; franja inferior fina con «Atrás» y «Menú». | [03-ver-compras](../../img/verificacion-emulador-2026-12-03-031-base/03-ver-compras.png) |
| Cifras sin tarjeta ni ícono, con el saldo pendiente en rojo y el pagado en verde. Ya no aparece el cuadrito vacío. | [03-ver-compras](../../img/verificacion-emulador-2026-12-03-031-base/03-ver-compras.png), [04-deudas](../../img/verificacion-emulador-2026-12-03-031-base/04-deudas.png) |
| Filtros como pestañas con contador («Falta pagar 4»). | [03-ver-compras](../../img/verificacion-emulador-2026-12-03-031-base/03-ver-compras.png) |
| Secciones sin tarjeta («Costos», «Alertas»), separadas por una línea. | [05-reportes-b](../../img/verificacion-emulador-2026-12-03-031-base/05-reportes-b.png) |
| Campos con fondo claro y borde fino. | [07-detalle-cuenta](../../img/verificacion-emulador-2026-12-03-031-base/07-detalle-cuenta.png) |
| En Anote, «Guardar compra» a la derecha de la franja como único botón relleno. | [02-anote-compra](../../img/verificacion-emulador-2026-12-03-031-base/02-anote-compra.png) |

## Qué falta y qué no se verificó

- **Cuadros propios de cada pantalla.** Siguen las filas de los historiales y cuentas, la hoja de Anote, las tarjetas del menú, la barra de búsqueda de Ver compras y botones de ancho completo como «Estado de cuenta». Corresponden a T3111–T3115.
- **Capturas.** Se capturaron 10 vistas de 9 rutas, no las 19. T3109 queda abierta hasta revisar el resto.
- **Fuente de las cifras.** Al cerrar la base las cifras seguían en Atkinson, con el cero con barra. El mismo día el usuario eligió IBM Plex Sans (T3110, [comparación](../../img/verificacion-emulador-2026-12-03-031-fuente/comparacion-fuentes.png)); los montos de cada fila la tomarán en T3113.
- **No se probó** en tablet física, bajo el sol ni con lector de pantalla.

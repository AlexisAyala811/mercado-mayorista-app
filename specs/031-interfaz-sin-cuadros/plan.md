# Plan 031: Interfaz sin cuadros

**Estado:** aprobado por el usuario el 3 de diciembre de 2026 («Sí, apruebo»). La fuente de las cifras se compara en la tablet antes de elegirla («Comparar en la tablet»).
**Spec:** [031](spec.md). **Evidencia de partida:** [estudio](../../docs/sdd/estudio-interfaz-sin-cuadros-2026-12-01.md).

## Enfoque

El cambio es solo de la app (`app/`). No toca el backend, la API, los datos, la cola sin conexión ni los permisos.

Se trabaja de afuera hacia adentro, en el orden de CL-31-04:

1. **Base común.** Se cambian los componentes compartidos. Como 72 secciones usan `AppCard` y 52 cifras usan `MetricTile`, este paso quita la mayor parte de los cuadros de una vez.
2. **Pantallas**, por grupos. Se cambian los estilos propios que quedan dentro de cada pantalla (por ejemplo, `purchase-sheet.tsx` tiene 72 estilos de recuadro).

Cada grupo se revisa en la tablet antes de pasar al siguiente.

## Base común

| Componente | Archivo | Hoy | Después |
| --- | --- | --- | --- |
| Encabezado de pantalla | `ui/navigation/app-header.tsx` | Avatar, título centrado de 30 px, subtítulo verde, píldora de sincronización con fondo y sombra. | Título a la izquierda (24 px). Sin avatar ni subtítulo (se mantiene `subtitle` en la API, pero no se dibuja). A la derecha, un texto pequeño con «usuario · rol» y el estado («● Sincronizado»), que se puede tocar y abre Pendientes de envío. En el menú, el logo a la izquierda y una línea fina abajo, sin sombra. |
| Barra inferior | `ui/navigation/bottom-nav.tsx` | Cápsula flotante con fondo, borde, sombra y botones en caja. | Franja fina pegada al borde, con una línea arriba y el fondo de la pantalla. «‹ Atrás» y «Menú» como botones de texto con ícono, de 48 px de alto. La acción del paso («Guardar compra») a la derecha, como único botón relleno (CL-31-02). |
| Sección | `ui/components/app-card.tsx` (y `form-section.tsx`) | Tarjeta blanca con borde, radio 16 y sombra. | Sin fondo, borde, radio ni sombra. Título de sección de 18 px, una línea fina arriba y espacio. Mismo nombre y misma API, para no tocar las 72 llamadas. |
| Cifra | `ui/components/metric-tile.tsx` | Tres apariencias («stitch», «report» y normal), con fondo tintado, borde y cuadrito de ícono. | Una sola apariencia: etiqueta gris pequeña y número grande. El tono pinta solo el número (rojo para lo vencido, tierra para lo pendiente). Sin fondo, borde ni ícono. Las props `appearance` e `icon` se aceptan, pero no se dibujan. |
| Cifras en general | nuevo `ui/components/figure.tsx` y `ui/tokens.ts` | Montos sin ancho fijo, y algunos en monoespaciada. | Componente `Figure` con `fontVariant: ['tabular-nums']` y la fuente de cifras de CL-31-03. Lo usan `MetricTile` y, en los pasos siguientes, las listas. |
| Filtros | `ui/components/count-chips.tsx` | Píldoras de color con punto y burbuja de contador, dentro de una cápsula. | Pestañas de texto: «Falta pagar 4». La elegida en negrita, con una raya de 3 px abajo, y una línea fina bajo todas. Mismo componente y misma API. |
| Avisos y vacío | `ui/components/feedback-state.tsx` | Recuadro tintado con barra lateral de color. | Texto sin recuadro: título en el color del tono, mensaje en gris y botón debajo. |
| Campos | `ui/components/form-field.tsx` | Relleno beige sin borde, dentro de una tarjeta blanca. | Fondo claro (`surfaceRaised`) con un borde fino de 1 px, porque es algo que se escribe. Error con borde rojo de 2 px. La apariencia «login» no cambia en este paso. |
| Fichas | `ui/tokens.ts` | `card` con borde y sombra; `radius.lg` de 16. | Se agregan `rule` (color de la línea fina), `band` (color de la franja alterna) y `figureFontFamily`. Los radios de los controles bajan a 8. |

## Fuente de las cifras (CL-31-03)

Las candidatas tienen cero normal, cifras de ancho fijo y licencia OFL, y están en `@expo-google-fonts`:

- IBM Plex Sans;
- Public Sans.

Se instala la elegida igual que Atkinson: archivos TTF en `app/assets/fonts/`, el plugin `expo-font` en `app.json` y luego `npx expo prebuild --clean`. Antes de escribir el código se consulta en Context7 la documentación de `expo-font` y de `fontVariant` en React Native 0.86.

Mientras no se elija, `Figure` usa Atkinson con `tabular-nums`, y el cambio de fuente queda en una sola línea de `tokens.ts`.

## Pruebas

- **Jest:** se actualizan las pruebas que buscan textos o estilos del encabezado, la barra y las fichas: `app-chrome.test.tsx`, `menu-facts.test.tsx` y las de cada pantalla que cambie. `tests/ui/contrast.test.ts` agrega los pares nuevos (línea fina y franja sobre el fondo, y número en tono sobre el fondo).
- **Prueba nueva:** comprueba que `AppCard`, `MetricTile` y `FeedbackState` no tengan `borderWidth`, `boxShadow` ni un fondo distinto del de la pantalla (RQ-31-01).
- **Verificaciones de siempre:** `npm run typecheck`, `npm run lint` y `npm test -- --runInBand`.
- **Tablet:** compilar la APK con `build-x86-render.ps1`, instalarla en el emulador de la tablet y tomar las mismas capturas del estudio en `img/verificacion-emulador-2026-12-0X-031/`, para compararlas una por una.

## Riesgos

- **Pantallas con recuadros propios.** Hasta el paso de cada pantalla, algunas mezclarán secciones sin cuadro con recuadros propios. Por eso se revisa cada grupo en la tablet y no se publica una APK a medio camino sin aprobación.
- **Contraste bajo el sol.** Sin el fondo blanco de las tarjetas, el texto queda sobre el crema `#F6F2E9`. Los colores de texto actuales ya pasan 7:1 sobre ese crema; la prueba lo comprueba.
- **Zonas táctiles.** Los botones de texto de la barra mantienen 48 px de alto.

## Alternativas descartadas

- **Crear componentes nuevos y migrar pantalla por pantalla.** Habría dejado la app con dos estilos durante semanas. Cambiar los componentes existentes conserva sus API y cambia todo a la vez.
- **Fondo tonal por zona.** El usuario no lo eligió (CL-31-01).

# Verificación de la barra centrada, los acentos vivos y la letra Inter · 5 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3119, decisión CL-31-07 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Barra inferior.** Ahora es una cápsula centrada con tres botones, como la imagen del usuario:
  - «←» en blanco.
  - «MENÚ» en verde oscuro, con su ícono.
  - «→» en verde vivo. Es la acción del paso de la pantalla: en Anote dice «Guardar compra», y en celular solo muestra la flecha.

  Donde la pantalla no tiene paso, «→» queda atenuada y el lector de pantalla la anuncia como «Sin paso siguiente». El resumen del paso va a la derecha de la cápsula. En celular la cápsula también va centrada.
- **Acentos vivos con fondo claro.** El usuario eligió «Fondo claro, acentos vivos (Recomendada)». En [`tokens.ts`](../../app/src/ui/tokens.ts) se añaden estos colores:

  | Nombre | Color | Uso |
  | --- | --- | --- |
  | `vivid` | `#047857` | Rellena botones con texto blanco |
  | `vividLine` | `#059669` | Subrayados, bordes y puntos |
  | `vividTint` | `#ECFDF5` | Fondo de Anote |
  | `vividBright` | `#34D399` | Menta sobre verde oscuro |
  | `brandDeep` | `#0F2E22` | Verde oscuro del encabezado del menú y del panel de acceso |

  También cambian el verde de lo pagado (`success` `#065F46`) y el acento de éxito (`#10B981`). Así quedan los elementos:
  - Pestañas elegidas: subrayado verde vivo en Ver compras, Deudas, Analítica, Carros, Anote, Reportes y en los contadores.
  - Anote en el menú: borde y fondo verde claro, con «NUEVO» en verde.
  - Inicio de sesión: casilla marcada, «¿Olvidaste tu contraseña?» y usuario elegido en verde vivo.
- **Encabezado del menú.** Va en verde oscuro, a todo el ancho:
  - El nombre del usuario en blanco y «En línea» en menta sobre un fondo verde translúcido.
  - El logo sobre un recuadro blanco, con «MAÑAY» en blanco y «Gestión comercial de papa» en menta.
  - El botón de cerrar sesión, translúcido.
- **Panel de acceso de la tablet.** Usa el mismo verde oscuro, y «de papa y tubérculos» va en menta (`#34D399`).
- **Letra.** Inter reemplaza a Atkinson Hyperlegible en toda la app (`appFontFamily` en [`text.tsx`](../../app/src/ui/components/text.tsx)). [`app.json`](../../app/app.json) incluye la familia `Inter` con los pesos 400, 500, 600, 700 y 800. Las cifras siguen en IBM Plex Sans (CL-31-03).

## Pruebas

En `app/`, el 5 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 114 suites y 784 pruebas en verde. Incluye [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts) con los colores nuevos. |

Además, [`tests/ui/app-chrome.test.tsx`](../../app/tests/ui/app-chrome.test.tsx) comprueba que, sin paso, «→» está desactivada.

## Tablet y celular

Se usó la APK de release compilada en la rama y la cuenta demo de Mayorista. Solo se consultó; no se crearon datos. El celular se simuló con `wm size 1080x2400` y `wm density 420`, y después se volvió a 1280 × 800.

| Qué se ve | Captura |
| --- | --- |
| Menú en la tablet: encabezado oscuro, Anote en verde y cápsula centrada | [01](../../img/verificacion-emulador-2026-12-05-031-barra-colores/01-tablet-menu.png) |
| Menú en la tablet, «Más opciones» | [02](../../img/verificacion-emulador-2026-12-05-031-barra-colores/02-tablet-menu-mas-opciones.png) |
| Anote con «Guardar compra» en la flecha | [03](../../img/verificacion-emulador-2026-12-05-031-barra-colores/03-tablet-anote.png) |
| Ver compras con la pestaña en verde vivo | [04](../../img/verificacion-emulador-2026-12-05-031-barra-colores/04-tablet-ver-compras.png) |
| Deudas | [05](../../img/verificacion-emulador-2026-12-05-031-barra-colores/05-tablet-deudas.png) |
| Menú en celular | [06](../../img/verificacion-emulador-2026-12-05-031-barra-colores/06-celular-menu.png) |
| Anote en celular | [07](../../img/verificacion-emulador-2026-12-05-031-barra-colores/07-celular-anote.png) |

## Qué falta y qué no se verificó

- **Inicio de sesión.** No se capturó: la sesión estaba abierta y la contraseña la escribe el usuario. Se compiló con el panel oscuro y el menta, pero no se vio en pantalla.
- **La carpeta `android/` no se versiona.** La familia `Inter` se añadió a mano en `res/font` y en `MainApplication.kt`, igual que lo haría `npx expo prebuild` a partir de `app.json`. No se ejecutó `prebuild`.
- **Inter es más ancha que Atkinson Hyperlegible.** En las capturas no hay textos cortados, pero no se revisaron las 19 rutas (eso es T3109).
- **Aprobación del usuario.** El usuario la aprobó el 5 de diciembre de 2026: «Sí, apruébalas». Los acentos vivos de este documento los reemplazó después CL-31-09.
- **No se probó** en un celular real, bajo el sol ni con lector de pantalla.

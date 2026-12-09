# Verificación sin franja vacía sobre la barra · 6 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3122, decisión CL-31-10 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

Entre el contenido y la barra inferior quedaba una franja gris vacía de unos 55 px: en el menú cortaba los botones de «Más opciones». Era el margen de la barra del sistema Android, reservado dos veces:

- [`AppScreen`](../../app/src/ui/components/app-screen.tsx) usaba `SafeAreaView` con todos los bordes, también el de abajo;
- la [barra inferior](../../app/src/ui/navigation/bottom-nav.tsx) ya suma ese mismo margen.

Ahora el layout avisa a las pantallas cuando la barra inferior está en pantalla (`bottomBar` en [`app-chrome.tsx`](../../app/src/ui/navigation/app-chrome.tsx)). En ese caso `AppScreen` aplica solo los bordes `top`, `left` y `right`, según la documentación de `react-native-safe-area-context` consultada con Context7. Sin la barra, como en el inicio de sesión o en Comerciantes, las pantallas siguen reservando todos los bordes.

## Pruebas

En `app/`, el 6 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 115 suites y 787 pruebas en verde. |

La prueba nueva [`tests/ui/app-screen-inset.test.tsx`](../../app/tests/ui/app-screen-inset.test.tsx) comprueba que, con la barra, `AppScreen` no reserva el borde de abajo, con desplazamiento y sin él. Sin la barra, reserva todos.

## Tablet

Se usó la APK de release compilada en la rama y la cuenta demo de Mayorista. Solo se consultó.

| Qué se ve | Captura |
| --- | --- |
| Menú: «Más opciones» completo, sin franja | [01](../../img/verificacion-emulador-2026-12-06-031-franja/01-menu.png) |
| Ver compras: la lista llega hasta la barra | [02](../../img/verificacion-emulador-2026-12-06-031-franja/02-ver-compras.png) |

## Qué falta y qué no se verificó

- **Celular.** No se revisó con tamaño de celular, donde la barra del sistema puede ser distinta.
- **Inicio de sesión.** No se vio en pantalla, porque la sesión estaba abierta. No tiene barra inferior, así que no cambia.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** Está pendiente.

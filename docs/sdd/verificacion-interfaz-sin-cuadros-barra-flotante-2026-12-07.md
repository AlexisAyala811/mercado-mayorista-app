# Verificación de la barra inferior flotante y del menú sin barra · 7 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tareas T3128 y T3129, decisiones CL-31-16 y CL-31-17 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Barra flotante.** [`bottom-nav.tsx`](../../app/src/ui/navigation/bottom-nav.tsx) ya no dibuja una franja blanca con borde. La cápsula flota sobre el contenido, abajo y al centro, con sombra.
  - Los toques fuera de la cápsula llegan al contenido que está detrás.
  - El resumen de Anote («VENTA · 10 sacos · …») también flota, como una píldora blanca con sombra.
- **Espacio al final.** [`app-screen.tsx`](../../app/src/ui/components/app-screen.tsx) deja al final del contenido 84 px más el margen del sistema (`floatingBarClearance`) cuando la pantalla muestra la barra. Así la última fila de una lista se puede subir por encima de la cápsula.

- **Menú sin barra (CL-31-17).** [`_layout.tsx`](../../app/src/app/_layout.tsx) no dibuja la barra en el menú (`/home`); en las demás pantallas de trabajo sigue la barra flotante. Como `AppScreen` solo deja el espacio final cuando hay barra, el menú tampoco lo deja.

## Pruebas

En `app/`, el 7 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 115 suites y 803 pruebas en verde (802 antes de CL-31-17). |

[`app-screen-inset.test.tsx`](../../app/tests/ui/app-screen-inset.test.tsx) comprueba que `AppScreen` deja 84 px al final cuando hay barra y nada cuando no la hay. [`root-navigation.test.tsx`](../../app/tests/auth/root-navigation.test.tsx) comprueba que el menú no tiene barra y que Ver compras sí.

## Tablet

Se usó la APK de release compilada en la rama, con la cuenta del usuario. En Anote venta se usó la carga rápida y se vació sin guardar; no se creó ningún registro.

| Qué se ve | Captura |
| --- | --- |
| Menú con la cápsula flotante (antes de CL-31-17) | [01](../../img/verificacion-emulador-2026-12-07-031-barra-flotante/01-menu.png) |
| Ver compras: la lista pasa por detrás de la cápsula, sin franja blanca | [02](../../img/verificacion-emulador-2026-12-07-031-barra-flotante/02-ver-compras.png) |
| Ver compras al final: la última fila queda por encima de la cápsula | [03](../../img/verificacion-emulador-2026-12-07-031-barra-flotante/03-ver-compras-final.png) |
| Anote venta vacío | [04](../../img/verificacion-emulador-2026-12-07-031-barra-flotante/04-anote.png) |
| Anote venta con 10 sacos: resumen flotante a la derecha | [05](../../img/verificacion-emulador-2026-12-07-031-barra-flotante/05-anote-resumen.png) |
| Menú sin barra inferior (CL-31-17) | [06](../../img/verificacion-emulador-2026-12-07-031-barra-flotante/06-menu-sin-barra.png) |
| Ver compras con la barra flotante (CL-31-17) | [07](../../img/verificacion-emulador-2026-12-07-031-barra-flotante/07-ver-compras-con-barra.png) |

## Qué falta y qué no se verificó

- **Resumen sobre los totales.** Mientras no se baja al final, la píldora del resumen tapa parte de «Total venta»; al bajar, el espacio final lo deja libre.
- **Celular.** No se revisó la barra en tamaño de celular.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** Está pendiente para T3128 y T3129.

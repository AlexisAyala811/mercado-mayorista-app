# Verificación del menú que llena la pantalla · 7 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3130, decisión CL-31-18 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

Sin la barra inferior en el menú (CL-31-17), quedaba una franja vacía bajo «Más opciones».

- **Tarjetas.** En [`home-screen.tsx`](../../app/src/features/home/screens/home-screen.tsx), la cuadrícula crece hasta el alto libre y estira sus dos filas.
- **Contenido centrado.** En [`module-card.tsx`](../../app/src/features/home/components/module-card.tsx), el ícono y el texto quedan al medio de la tarjeta y el dato sigue al pie.
- **Más opciones.** Los seis botones se reparten en todo el ancho.
- **Pantallas bajas.** Si la pantalla es baja o la letra grande, el menú se desplaza como antes.

## Pruebas

En `app/`, el 7 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 115 suites y 804 pruebas en verde. |

[`manay-menu.test.tsx`](../../app/tests/auth/manay-menu.test.tsx) comprueba que la cuadrícula crece y estira sus filas, y que cada botón de «Más opciones» crece a lo ancho.

## Tablet

Se usó la APK de release compilada en la rama, con la cuenta del usuario. Solo se consultó.

| Qué se ve | Captura |
| --- | --- |
| Menú de compra sin franja vacía | [01](../../img/verificacion-emulador-2026-12-07-031-menu-lleno/01-menu-compra.png) |
| Menú de venta sin franja vacía | [02](../../img/verificacion-emulador-2026-12-07-031-menu-lleno/02-menu-venta.png) |

## Qué falta y qué no se verificó

- **Celular.** No se revisó el menú en tamaño de celular ni con letra grande.
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** Está pendiente.

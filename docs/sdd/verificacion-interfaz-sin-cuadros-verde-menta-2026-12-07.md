# Verificación del verde oscuro con menta y de Ver compras sin «Abonar» · 7 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tareas T3126 y T3127, decisiones CL-31-14 y CL-31-15 en las [aclaraciones](aclaraciones-interfaz-sin-cuadros-2026-12-01.md). Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Encabezado de cada pantalla (CL-31-14).** [`app-header.tsx`](../../app/src/ui/navigation/app-header.tsx) dibuja una franja verde muy oscura (`brandDeep`) de borde a borde. Una capa detrás cubre también el relleno superior de la pantalla, sea cual sea.
  - El título y el usuario van en blanco, y el rol en verde claro.
  - La conexión va en menta («En línea»), en ámbar claro si hay pendientes y en rosa claro si algo falló.
  - Los colores nuevos están en [`tokens.ts`](../../app/src/ui/tokens.ts): `onDeepMuted`, `onDeepPending` y `onDeepWarning`.
- **Acceso (CL-31-14)**, en [`login-screen.tsx`](../../app/src/features/auth/screens/login-screen.tsx):
  - **Panel.** «de papa y tubérculos» va en menta. Hay dos fichas translúcidas, «PESAJE · Por saco, con tara» y «SIN CONEXIÓN · Sigue anotando», y el recuadro «Acceso por perfil asignado». No se copiaron la báscula, la terminal ni los datos de ejemplo de la imagen, porque la app no los tiene.
  - **Formulario.** Va en una tarjeta blanca, con «Usuarios de esta tablet» sobre lavanda.
  - **Casilla y enlace.** La casilla marcada va en verde vivo y «¿Olvidaste tu contraseña?», en verde oscuro.
- **Ver compras sin «Abonar» (CL-31-15).**
  - [`commercial-history-list.tsx`](../../app/src/features/history/commercial-history-list.tsx) muestra «Abonar» o «Cobrar» solo si la pantalla lo pide.
  - [`purchase-history-screen.tsx`](../../app/src/features/reception/screens/purchase-history-screen.tsx) ya no lo pide, y se quitaron su diálogo y su aviso de pago.
  - El saldo y «Sin abono previo» o «Ab. S/ …» se siguen viendo. Los abonos se registran en Deudas, y Ver ventas conserva «Cobrar».

## Pruebas

En `app/`, el 7 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 115 suites y 801 pruebas en verde. |

- [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts) comprueba con AA el menta, el verde claro, el ámbar y el rosa sobre el verde oscuro, y el enlace verde sobre blanco.
- [`commercial-history-list.test.tsx`](../../app/tests/history/commercial-history-list.test.tsx) y [`purchase-detail-lots.test.tsx`](../../app/tests/reception/purchase-detail-lots.test.tsx) comprueban que Ver compras no tiene «Abonar» ni su diálogo, y que el saldo se sigue viendo.

## Tablet

Se usó la APK de release compilada en la rama. El acceso se capturó cuando la sesión venció; después, el usuario entró con su cuenta. Solo se consultó.

| Qué se ve | Captura |
| --- | --- |
| Acceso: panel con menta y fichas, formulario en tarjeta | [01](../../img/verificacion-emulador-2026-12-07-031-verde-menta/01-acceso.png) |
| Menú | [02](../../img/verificacion-emulador-2026-12-07-031-verde-menta/02-menu.png) |
| Ver compras: encabezado oscuro y sin «Abonar» | [03](../../img/verificacion-emulador-2026-12-07-031-verde-menta/03-ver-compras-sin-abonar.png) |
| Deudas: encabezado oscuro; aquí sigue «Abonar» | [04](../../img/verificacion-emulador-2026-12-07-031-verde-menta/04-deudas.png) |
| Anote con el encabezado oscuro | [05](../../img/verificacion-emulador-2026-12-07-031-verde-menta/05-anote.png) |

La captura del acceso también cubre lo que le faltaba a T3119: el inicio de sesión visto en pantalla.

## Qué falta y qué no se verificó

- **Avisos en el encabezado.** No se vio en pantalla el aviso de pendientes ni el de fallo.
- **Celular.** No se revisó el acceso ni los encabezados en tamaño de celular.
- **Anote.** Ahí quedan juntas dos franjas oscuras: el encabezado y «COMPRA».
- **Commit.** Por pedido del usuario, el commit se hace al terminar la tanda de cambios.
- **Aprobación del usuario.** Está pendiente para T3126 y T3127.

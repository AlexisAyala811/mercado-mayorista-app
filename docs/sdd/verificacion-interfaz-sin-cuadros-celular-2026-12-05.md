# Verificación de celular e inicio de sesión · 5 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3116. Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Inicio de sesión.** Sigue la propuesta del [estudio](estudio-interfaz-sin-cuadros-2026-12-01.md): el logo, el título y los dos campos van sobre el fondo, sin tarjeta.
  - **En celular** ya no está la franja verde, que cortaba «Centro de acopio». La marca es una línea: logo, «MAÑAY» y «Gestión comercial de papa».
  - **En la tablet** se queda el panel verde de la izquierda, con la marca en un recuadro blanco. El formulario de la derecha ya no tiene tarjeta.
  - **Textos.** Se quitó «Conexión segura • Sincronización con el servidor», que salía cortado en celular y era de relleno. Todos los textos tratan de «tú». Estos cambiaron:

    | Antes | Ahora |
    | --- | --- |
    | «Usuario de terminal» | «Usuario» |
    | «Contraseña de acceso» | «Contraseña» |
    | «¿Olvidó su clave?» | «¿Olvidaste tu contraseña?» |
    | «Iniciar sesión en MAÑAY» | «Iniciar sesión» |
    | «¿No puedes ingresar? Comunícate con el Mayorista.» | «¿No puedes entrar? Pide ayuda al Mayorista.» |
    | «Selección rápida de operador» | «Usuarios de esta tablet» (ya no va en un recuadro) |
  - **La casilla.** El estudio proponía «No cerrar sesión en esta tablet», pero la casilla no mantiene la sesión: recuerda al usuario en la lista de esta tablet. Por eso dice **«Recordar mi usuario en esta tablet»**.
  - **El error de acceso** es texto rojo, sin recuadro de fondo.
- **Menú en celular.**
  - Arriba van la marca y «Cerrar sesión»; debajo, el usuario con «En línea» y el rol. Antes el nombre quedaba aplastado.
  - Las tarjetas van en dos columnas, con el título más chico.
  - Se corrigió el reparto de las columnas: con dos columnas de 48 % y un espacio fijo entre ellas, las tarjetas no cabían y salían de una en una.
- **Encabezado de las demás pantallas en celular.** El usuario y el estado van alineados a la izquierda.
- **Carros en celular.** Cada fila se lee en dos líneas: la placa y el vehículo, y debajo el transportista y su celular, con «Ver ›» a la derecha. Antes las columnas se cortaban («Ca…», «Tr…»).
- **Deudas y Cobranzas en celular.** Las pestañas «Deudas a productores» y «Cuentas por cobrar» bajan de línea en lugar de salirse de la pantalla.

## Pruebas

En `app/`, el 5 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 114 suites y 784 pruebas en verde. |

Pruebas que cambiaron:

- [`tests/auth/login-removal-recovery.test.tsx`](../../app/tests/auth/login-removal-recovery.test.tsx) busca los campos «Usuario» y «Contraseña».
- [`tests/auth/recent-operators.test.tsx`](../../app/tests/auth/recent-operators.test.tsx) nombra la casilla nueva.

## Celular y tablet

**Celular simulado.** El emulador de tablet se puso con `wm size 1080x2400` y `wm density 420` (unos 411 dp de ancho) y después se volvió a 1280 × 800. Se usó la cuenta demo de Mayorista y la APK de release compilada en la rama. Solo se consultó; para ver el inicio de sesión se cerró la sesión.

| Qué se ve | Captura |
| --- | --- |
| Inicio de sesión en la tablet | [01](../../img/verificacion-emulador-2026-12-05-031-celular/01-tablet-inicio-sesion.png) |
| Inicio de sesión en celular | [02](../../img/verificacion-emulador-2026-12-05-031-celular/02-celular-inicio-sesion.png) |
| Menú en celular, dos columnas | [03](../../img/verificacion-emulador-2026-12-05-031-celular/03-celular-menu.png) |
| Menú en celular, «Más opciones» | [04](../../img/verificacion-emulador-2026-12-05-031-celular/04-celular-menu-mas-opciones.png) |
| Carros en dos líneas | [05](../../img/verificacion-emulador-2026-12-05-031-celular/05-celular-carros.png) |
| Deudas con las pestañas en dos líneas | [06](../../img/verificacion-emulador-2026-12-05-031-celular/06-celular-deudas.png) |
| Ver compras | [07](../../img/verificacion-emulador-2026-12-05-031-celular/07-celular-ver-compras.png) |
| Anote compra | [08](../../img/verificacion-emulador-2026-12-05-031-celular/08-celular-anote.png) |
| Auditoría | [09](../../img/verificacion-emulador-2026-12-05-031-celular/09-celular-auditoria.png) |
| Reportes | [10](../../img/verificacion-emulador-2026-12-05-031-celular/10-celular-reportes.png) |
| Mensajería | [11](../../img/verificacion-emulador-2026-12-05-031-celular/11-celular-mensajeria.png) |

En las capturas 08 a 11, el usuario del encabezado sale todavía corrido a la derecha. Se tomaron antes de alinearlo a la izquierda; las capturas 05 y 06 ya muestran el arreglo.

## Qué falta y qué no se verificó

- **Celular real.** No se probó en un celular de verdad. El tamaño se simuló en el emulador de tablet.
- **Pantallas de celular sin revisar a fondo.** Ver compras muestra la tabla en una sola columna larga, y Reportes y Deudas obligan a desplazarse mucho antes de llegar a los datos. Se ven sin cuadros y sin textos cortados, pero el orden de los bloques en celular no se rediseñó.
- **No se capturaron en celular:** Ver ventas, Cobranzas, Flete y estiba, Comprobantes, Pendientes de envío, Encargados ni Analítica.
- **Aprobación del usuario** (CL-31-04). El usuario la aprobó el 5 de diciembre de 2026: «Sí, apruébalas».
- **No se probó** bajo el sol ni con lector de pantalla.

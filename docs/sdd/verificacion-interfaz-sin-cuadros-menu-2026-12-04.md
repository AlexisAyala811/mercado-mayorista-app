# Verificación del menú sin cuadros · 4 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3112. Rama `feat/031-interfaz-sin-cuadros`.

## Qué cambió

- **Compra y Venta.** Ya no hay un selector grande en el centro. Son pestañas de texto a la izquierda, con la elegida subrayada.
- **Anote.** Es la fila principal del lado: título grande, lo que hace y una línea fuerte debajo.
- **Módulos.** Las seis tarjetas iguales se cambiaron por una lista de filas en dos columnas. Cada fila lleva el ícono, el título, para qué sirve, el dato del día cuando el servidor responde («4 pendientes · Por pagar S/ 583.90») y una flecha, sobre una línea fina.
- **Más opciones.** Las píldoras con borde se cambiaron por filas con línea, en tres columnas.
- **Cerrar sesión.** Es un ícono sin recuadro, con área táctil de 48 px.

El Encargado usa la misma pantalla: su único módulo, «Anote», aparece como fila principal.

## Pruebas

En `app/`, el 4 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 113 suites y 782 pruebas en verde. |

[`tests/auth/manay-menu.test.tsx`](../../app/tests/auth/manay-menu.test.tsx) y [`tests/home/menu-facts.test.tsx`](../../app/tests/home/menu-facts.test.tsx) siguen comprobando los módulos de cada lado, sus rutas, las pestañas, «Más opciones» y lo que oye el lector de pantalla.

## Tablet

Emulador de 1280 × 800, cuenta demo de Mayorista, APK de release compilada en la rama.

| Qué se ve | Captura |
| --- | --- |
| Lado Compra: pestañas de texto, «Anote» como fila principal, lista de módulos con datos del día y «Más opciones» con líneas. | [01](../../img/verificacion-emulador-2026-12-04-031-menu/01-menu-compra.png) |
| Lado Venta con la misma estructura. | [02](../../img/verificacion-emulador-2026-12-04-031-menu/02-menu-venta.png) |

## Qué falta y qué no se verificó

- **Menú del Encargado.** No se capturó: hace falta que el usuario entre con esa cuenta.
- **Últimas operaciones bajo Anote.** El estudio las proponía, pero necesitan una consulta nueva al servidor; no se agregaron en esta tarea.
- **Aprobación del usuario** (CL-31-04): pendiente.
- **Celular**: corresponde a T3116.
- **No se probó** en tablet física, bajo el sol ni con lector de pantalla.

# Verificación del menú en tarjetas y los colores nuevos · 5 de diciembre de 2026

Spec [031](../../specs/031-interfaz-sin-cuadros/spec.md), tarea T3118 (CL-31-06). Rama `feat/031-interfaz-sin-cuadros`.

## Qué pidió el usuario

Al revisar T3115, el usuario envió una imagen del menú en tarjetas y pidió cambiar solo el menú y usar los colores de la imagen en todas las pantallas. Las demás pantallas conservan su dibujo sin cuadros. La decisión está en [CL-31-06](aclaraciones-interfaz-sin-cuadros-2026-12-01.md).

## Qué cambió

- **Colores de toda la app** ([`tokens.ts`](../../app/src/ui/tokens.ts) y los colores fijos de 18 archivos de pantallas).

  | Uso | Antes («Chacra») | Ahora (imagen) |
  | --- | --- | --- |
  | Fondo | `#F6F2E9` crema | `#F8FAFC` gris azulado muy claro |
  | Superficies y campos | `#FFFDF8` | `#FFFFFF` |
  | Texto principal | `#1C1A17` | `#0F172A` |
  | Texto secundario | `#5B544A` | `#475569` |
  | Líneas y franjas | `#DDD3C2` y `#EFE9DE` | `#E2E8F0` y `#F1F5F9` |
  | Bordes de campos | `#D6CCBA` | `#CBD5E1` |
  | Marca | `#1F3A2F` | `#1F3A2F` (sin cambio) |
  | Por pagar y vencido | `#8E2117` | `#9F1239` |
  | Pagado | `#24553A` | `#14532D` |

  Los botones rellenos verdes («+ Nueva compra», los del diálogo de lote y de fecha) pasan al verde oscuro de la marca, como en la imagen.

- **Menú.**
  - El encabezado tiene a la izquierda el avatar, el usuario, «En línea» en una píldora verde y el rol con el estado. Al centro va la marca MAÑAY y a la derecha «Cerrar sesión».
  - El selector Compra/Venta es una cápsula gris con lo elegido en verde oscuro.
  - Las seis tarjetas son blancas y tienen:
    - una etiqueta arriba (el conteo del día o la etiqueta del módulo; rosada si hay pendientes de pago o de cobro) y una flecha;
    - el ícono en un cuadro gris claro;
    - el título en mayúsculas y la descripción;
    - el dato vivo, por ejemplo «Por pagar: S/ 583.90» en rojo.
  - Anote es la tarjeta destacada: fondo verde claro, borde verde e ícono en verde oscuro.
  - «Más opciones» son botones blancos con borde.
  - En la tablet acostada (800 px de alto), las tarjetas se compactan para que se vean las seis y «Más opciones» sin desplazar.

## Pruebas

En `app/`, el 5 de diciembre de 2026:

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Sin errores. |
| `npm run lint` | Sin avisos. |
| `npm test -- --runInBand` | 114 suites y 784 pruebas en verde, incluida [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts) con la paleta nueva (AAA en cifras y estados, AA en textos secundarios). |

Cambió [`tests/home/menu-facts.test.tsx`](../../app/tests/home/menu-facts.test.tsx). La etiqueta y el dato vivo se leen por separado, y sin datos la tarjeta muestra su etiqueta y su línea propias. La función `liveLine` ya no se usa y se reemplazó por `splitFigure`.

## Tablet

Emulador de 1280 × 800, cuenta demo de Mayorista y APK de release compilada en la rama. Solo se consultó; no se registró nada.

| Qué se ve | Captura |
| --- | --- |
| Menú, lado Compra | [01](../../img/verificacion-emulador-2026-12-05-031-menu-colores/01-menu-compra.png) |
| Menú, lado Venta | [02](../../img/verificacion-emulador-2026-12-05-031-menu-colores/02-menu-venta.png) |
| Ver compras con los colores nuevos | [03](../../img/verificacion-emulador-2026-12-05-031-menu-colores/03-ver-compras.png) |
| Deudas | [04](../../img/verificacion-emulador-2026-12-05-031-menu-colores/04-deudas.png) |
| Anote compra | [05](../../img/verificacion-emulador-2026-12-05-031-menu-colores/05-anote-compra.png) |
| Reportes | [06](../../img/verificacion-emulador-2026-12-05-031-menu-colores/06-reportes.png) |

Las capturas 05 y 06 se tomaron antes de pasar los botones rellenos al verde oscuro. En ellas no aparece ninguno de esos botones.

## Qué falta y qué no se verificó

- **Barra inferior.** La imagen muestra «← MENÚ →» en una cápsula. Se dejó la franja fina de CL-31-02 porque es común a todas las pantallas y el pedido fue cambiar solo el menú.
- **Datos del encabezado.** La imagen dice «Terminal Acopio Norte • Turno A» y tiene un botón de actualizar. La app no tiene terminal ni turno, así que muestra el rol y el estado de sincronización, y deja «Cerrar sesión» a la derecha.
- **Celular.** No se capturó el menú en celular; corresponde a T3116.
- **Pantallas sin capturar.** No se capturaron el inicio de sesión (que tiene su propio panel verde) ni todas las demás pantallas con los colores nuevos.
- **Aprobación del usuario** (CL-31-04): dada el 5 de diciembre de 2026, «Sí, apruebo».
- **No se probó** en una tablet física, bajo el sol ni con lector de pantalla.

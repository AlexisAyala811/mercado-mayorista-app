# Especificación 035: Interfaz en celular y tablet, y accesibilidad

**Estado:** implementada el 2 de diciembre de 2026 a petición del usuario («criterio 7», interfaz y experiencia de usuario); pendientes la CI, la tablet física y la fusión · **Fecha:** 2 de diciembre de 2026
**Origen:** rúbrica del curso, criterio 7 · [Informe de interfaz](../../docs/sdd/informe-interfaz-2026-12-02.md)

## Objetivo

Que cada pantalla se pueda usar entera en celular y en tablet, en vertical y en horizontal, y que su texto cumpla WCAG AA, conservando la identidad MAÑAY, sin quitar funciones ni cambiar reglas de negocio.

**Trazabilidad:** [spec 011](../011-manay-app-design/spec.md) (diseño MAÑAY, RQ-ST15–RQ-ST17), [spec 019](../019-stitch-en-celular/spec.md) (hojas en celular); principio 8 de la [constitución](../../.specify/memory/constitution.md).

## Tamaños de referencia

| Tamaño | Medida |
| --- | --- |
| Celular vertical | 360 × 800 |
| Celular horizontal | 800 × 360 |
| Tablet vertical | 800 × 1280 |
| Tablet horizontal (principal) | 1280 × 800 |
| Reflujo (WCAG 1.4.10) | 320 × 640 |

## Requisitos

| ID | Requisito |
| --- | --- |
| RQ-35-01 | Ningún texto ni control queda fuera de la ventana sin una forma de alcanzarlo; las tablas de datos pueden deslizarse dentro de su tarjeta |
| RQ-35-02 | El texto cumple 4,5:1, o 3:1 si es grande |
| RQ-35-03 | El peso escrito en un saco se lee entero en los cuatro tamaños |
| RQ-35-04 | Entre 760 y 1099 px la rejilla de sacos usa 3 columnas y la tabla de resumen usa columnas más angostas. Desde 1100 px no cambia (5 columnas); bajo 760 px se mantiene lo de la spec 019 (2 columnas) |
| RQ-35-05 | La cabecera conserva el usuario y el estado de sincronización con cualquier título |
| RQ-35-06 | En un celular horizontal el acceso muestra el usuario sin desplazarse |
| RQ-35-07 | Las ventanas retienen el foco del teclado y se cierran con Escape |

## Cambios respecto de decisiones anteriores

- **Spec 019:** la cuadrícula de 5 columnas desde 760 px pasa a aplicarse desde 1100 px (RQ-35-04), porque entre ambos anchos la casilla de peso quedaba de 30 px.
- **Maquetas Stitch:** los grises `#94A3B8`, `#64748B`, `#727974` y `#74777F` usados como texto se oscurecen (`#556275`, `#59605B`, `#5B5E66`) por contraste.

## Criterios de aceptación

**Escenario: anular desde el celular**
- **Dado** un celular de 360 px
- **Cuando** el Mayorista abre «Ver ventas» o «Ver compras»
- **Entonces** «Editar» y «Anular» de cada tarjeta están dentro de la pantalla.

**Escenario: pesar con la tablet vertical**
- **Dada** una ventana de 800 px de ancho
- **Cuando** se escribe el peso de un saco
- **Entonces** el número se ve entero y el resumen nombra la variedad en horizontal.

**Escenario: contraste**
- **Cuando** se mide el texto de las pantallas de Mayorista en los cuatro tamaños
- **Entonces** no hay pares por debajo de WCAG AA.

## Fuera de alcance

- Rediseñar pantallas o añadir tema oscuro.
- TalkBack y la tablet física.

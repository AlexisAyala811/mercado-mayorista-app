# Verificación de los objetivos táctiles de 48 px

> **Spec:** [011, objetivos táctiles de 48 px](../../specs/011-manay-app-design/spec.md#objetivos-táctiles-de-48-px--27-de-noviembre-de-2026) · **Fecha:** 27 de noviembre de 2026 · **Aclaración:** [CL-ST37](aclaraciones-convergencia-stitch-2026-11-07.md#igualdad-visual-completa--10-de-noviembre-de-2026)

Ningún control tocable de la app mide ya menos de 48 × 48 px: lo comprueba una prueba sobre el código y, en ocho pantallas, una medición en el navegador a 1280 × 800.

## Auditoría

La regla CL-FM07 fija 48 px. Una auditoría del código encontró **55 estilos de controles tocables por debajo** (64 usos), no los 9 que se citaban sin fuente. La medición en el navegador encontró **8 más** que el código no delataba: el enlace «¿Olvidó su clave?» (16 px de alto) y los campos de la hoja de compra y de venta (`SheetInput`, de 34 a 44 px), que reciben su estilo por prop.

| Tipo | Cambio | Casos |
| --- | --- | --- |
| Botones, fichas, pestañas, campos, selectores y filas | Alto mínimo de 36–46 a 48 (`touchTarget`) | 46 estilos, entre ellos los compartidos `AppButton`, `FormField`, `SelectionField`, `CountChips`, cabecera y barra inferior |
| Botones de solo ícono | De 40–44 a 48 × 48 | 9 estilos (ojo de la contraseña, cerrar ventanas, salir, ir al saco, fecha) |
| Íconos dentro de un campo o celda | Conservan su tamaño; `hitSlop={touchSlop(…)}` lleva la zona táctil a 48 × 48 | Limpiar saco (compra y venta), cancelar corrección, anular saco, quitar fecha, editar lote |
| Campos `SheetInput` | El componente impone 48 al final de sus estilos, y sus estilos dicen 48 | Ir al saco, celdas, tara, flete, descuentos, adelantos, resumen y campo de la ventana de lote |
| Enlace «¿Olvidó su clave?» | 48 de alto, centrado en su fila | 1 |

Los puntos y círculos decorativos dentro de una fila tocable más grande no cambiaron.

## Pruebas

| Prueba | Resultado |
| --- | --- |
| `tests/ui/touch.test.ts` (`touchSlop`) | 2 de 2 |
| `tests/ui/touch-targets.test.ts`: recorre `src/` y falla si un estilo de menos de 48 llega a un `Pressable`, `TextInput` o `SheetInput` sin `hitSlop={touchSlop(…)}` | En verde; antes del cambio listaba 64 usos |
| `npm run typecheck` y `npm run lint` | Sin errores |
| Suite completa (`npm test -- --runInBand`) | 113 suites, 763 pruebas en verde |
| `e2e/objetivos-tactiles.spec.ts` (Playwright, Chromium 1280 × 800, app exportada a web contra la API local con PostgreSQL 17) | 8 de 8 pantallas sin controles de menos de 48 px |

## Capturas a 1280 × 800

| Pantalla | Captura |
| --- | --- |
| Acceso | [acceso.png](../../img/verificacion-objetivos-tactiles-2026-11-27/acceso.png) |
| Menú | [menu.png](../../img/verificacion-objetivos-tactiles-2026-11-27/menu.png) |
| Compra | [compra.png](../../img/verificacion-objetivos-tactiles-2026-11-27/compra.png) |
| Venta | [venta.png](../../img/verificacion-objetivos-tactiles-2026-11-27/venta.png) |
| Ver compras | [ver-compras.png](../../img/verificacion-objetivos-tactiles-2026-11-27/ver-compras.png) |
| Deudas | [deudas.png](../../img/verificacion-objetivos-tactiles-2026-11-27/deudas.png) |
| Carros | [carros.png](../../img/verificacion-objetivos-tactiles-2026-11-27/carros.png) |
| Reportes | [reportes.png](../../img/verificacion-objetivos-tactiles-2026-11-27/reportes.png) |

La disposición de Stitch se conserva; en el acceso, la fila «Contraseña de acceso» crece para que el enlace mida 48 px.

## Qué no demuestra

- **No es Android.** La medición se hizo en la app exportada a web, no en el emulador ni en una tablet. Falta comprobarlo en el emulador `Mercado_Tablet_API36`.
- **`hitSlop` no se mide en web.** react-native-web no lo aplica al DOM; los seis íconos dentro de campos se comprueban con `touchSlop` en la prueba unitaria y en la prueba sobre el código.
- **Estado inicial de cada pantalla.** La base de prueba estaba vacía: la cuadrícula con sacos y las ventanas abiertas quedan cubiertas por la prueba sobre el código, no por la medición en pantalla.
- **TalkBack** sigue sin verificar: el emulador no lo trae.

# Plan 035: Interfaz en celular y tablet, y accesibilidad

**Especificación:** [spec 035](spec.md) · **Plan escrito el 2 de diciembre de 2026.**

## Enfoque

1. Capturar todas las pantallas en cuatro tamaños sobre la app exportada a web, con nombres largos e importes grandes.
2. Medir en el navegador contraste, áreas táctiles, contenido fuera de la ventana, texto cortado y controles sin nombre.
3. Revisar las capturas y priorizar: P0 impide una función, P1 la dificulta mucho, P2 afecta lectura o comprensión, P3 es acabado.
4. Corregir con cambios de estilo y de composición, sin tocar reglas.
5. Fijar cada corrección con una prueba, volver a capturar y comparar.
6. Comprobar teclado y orientación en un emulador Android.

## Causa común de P0

En React Native un elemento no se encoge (`flexShrink: 0`) salvo que se le pida. Un grupo con `flexWrap` dentro de una fila conservaba el ancho de todo su contenido y se salía de la pantalla. Se añade `flexShrink: 1` y `maxWidth: '100%'` a esos grupos.

## Piezas

| Pieza | Archivo |
| --- | --- |
| Medición y capturas | `app/e2e/ui-medicion.ts`, `ui-capturas.spec.ts`, `ui-mosaico.mjs` |
| Pruebas de interfaz | `app/e2e/interfaz.spec.ts`, `app/tests/ui/contrast.test.ts`, `app/tests/reception/purchase-sheet.test.tsx` |
| Rejilla y tabla de las hojas | `purchase-sheet.tsx`, `sale-sheet.tsx` |
| Grupos de acciones, filtros y pestañas | `count-chips.tsx`, historiales, cuentas, analítica, reportes y los grupos `actions` |
| Cabecera, barra inferior y acceso | `app-header.tsx`, `bottom-nav.tsx`, `login-screen.tsx` |

## Capturas

Se generan con `UI_SHOTS_DIR=<carpeta> npm run test:e2e -- --grep "capturas de interfaz"`; sin esa variable la suite las omite. Al repositorio entran solo los comparativos en `img/verificacion-interfaz-2026-12-02/`.

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| La medición en web no es Android | Revisión en emulador; la tablet física queda abierta |
| Cambiar anchos rompe la tablet principal | Desde 1100 px no cambia la rejilla; se comparan las capturas |

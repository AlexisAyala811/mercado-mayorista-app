# Especificación 027: El teclado no tapa lo que se escribe

**Estado:** aprobada por el usuario el 29 de noviembre de 2026 («que siempre se vea qué se está escribiendo»; «Sí, lo tapa»; publicación aprobada el 30 de noviembre de 2026: «sí, publícala»)
**Origen:** al probar la app en un emulador con forma de celular (Pixel 8, 1080×2400), el teclado en pantalla tapaba los campos del inicio de sesión. Expo dibuja las apps de Android de borde a borde (obligatorio desde Android 16), así que la ventana ya no se encoge al abrir el teclado y `adjustResize` no tiene efecto.

## Objetivo

Que en celular y en tablet el campo donde se escribe (usuario, contraseña, números, montos, fechas) quede siempre por encima del teclado, y que la misma APK pública sirva también en el emulador de la presentación.

## Funcionalidades

1. **Pantallas.** `AppScreen`, el contenedor común de las pantallas con desplazamiento, envuelve su contenido en `KeyboardAvoidingView` con `behavior="padding"`: al abrirse el teclado, el contenido se reduce y el desplazamiento existente lleva el campo enfocado a la vista. Cubre inicio de sesión, cambio de contraseña, comerciantes y todos los formularios que usan `AppScreen`.
2. **Diálogos.** Los diálogos con campos (pago y lote) ya ajustaban su altura al teclado; no cambian.
3. **APK pública para celular y emulador.** El workflow de Release compila `arm64-v8a` y `x86_64`, de modo que el mismo `MANAY.apk` se instala en teléfonos y en el emulador. Versión de la app: 1.0.1.

## Decisiones

- **CL-27-01 · Sin dependencias nuevas.** Se usa el `KeyboardAvoidingView` de React Native, que la guía de Expo indica para apps de borde a borde. `react-native-keyboard-controller` queda como alternativa si apareciera un caso que esto no cubra.
- **CL-27-02 · El diseño sigue siendo adaptable.** La app no se fija en horizontal: en tablet y en celular horizontal (≥ 768 dp) usa el diseño de tablet; en celular vertical, una columna. Decidido por el usuario el 29 de noviembre de 2026.
- **CL-27-03 · Emulador con teclado en pantalla.** Los emuladores del equipo se configuran con `show_ime_with_hard_keyboard=1` para mostrar el teclado completo, como un celular real; sin eso, el emulador lo reducía a una franja y la prueba no era representativa.

## Fuera del alcance

- Fijar la orientación o escalar el diseño de tablet en celulares.
- Aviso de versión nueva dentro de la app.

## Criterios de aceptación

1. En un emulador de celular con teclado en pantalla, al tocar «Contraseña de acceso» el campo queda visible por encima del teclado.
2. Lo mismo en el emulador de tablet.
3. Pasan `typecheck`, `lint` y las pruebas de la app.
4. La Release `v1.0.1` publica un `MANAY.apk` con librerías `arm64-v8a` y `x86_64`.

## Documentos afectados

`app/src/ui/components/app-screen.tsx`, `app/app.json`, `.github/workflows/app-release.yml`, `docs/releases/v1.0.1.md`, `specs/026-publicacion-apk/spec.md` (arquitecturas) y el índice de specs.

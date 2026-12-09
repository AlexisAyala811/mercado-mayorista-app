# Plan 027: El teclado no tapa lo que se escribe

**Especificación:** [spec 027](spec.md) · **Fecha:** 29 de noviembre de 2026

## Enfoque

1. En `AppScreen` (rama con desplazamiento), envolver `KeyboardFocusContext` y el `ScrollView` en `<KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>`. El `paddingBottom` y el desplazamiento al campo enfocado que ya existían (`useKeyboardScrollFocus`) siguen funcionando dentro.
2. `app.json`: versión `1.0.1` y `android.versionCode` 2, para que Android la muestre como actualización.
3. `app-release.yml`: `-PreactNativeArchitectures=arm64-v8a,x86_64`.
4. Notas de la versión en `docs/releases/v1.0.1.md`.

## Verificación

- Emulador de celular (Pixel 8, Android 36) y de tablet (1280×800), con teclado en pantalla: tocar «Contraseña de acceso» y comprobar que el campo queda por encima del teclado.
- `npm run typecheck`, `npm run lint`, `npm test -- --runInBand`.
- CI de la rama en verde; Release `v1.0.1` con el APK y sus dos arquitecturas.

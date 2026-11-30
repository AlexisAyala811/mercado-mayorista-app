# Plan 026: Publicación automática de la APK

**Especificación:** [spec 026](spec.md) · **Fecha:** 29 de noviembre de 2026

## Enfoque

Un workflow nuevo, `.github/workflows/app-release.yml`, se activa con las etiquetas `v*`, o a mano indicando la etiqueta. Corre en `ubuntu-latest`, que ya trae el SDK de Android:

1. Node 24 y JDK 17 (`actions/setup-node`, `actions/setup-java`).
2. `npm ci`, `typecheck`, `lint` y `npm test`: si algo falla, no se publica.
3. `npx expo prebuild --platform android --no-install` genera `android/`, que no está en git.
4. `./gradlew app:assembleRelease -PreactNativeArchitectures=arm64-v8a`, con `EXPO_PUBLIC_API_URL` apuntando a Render. Es el mismo comando que la compilación local.
5. `gh release create <etiqueta> MANAY.apk --notes-file docs/releases/<etiqueta>.md --latest`. Si la Release ya existe, `gh release upload --clobber` reemplaza el archivo.

El permiso del workflow es `contents: write`, y solo usa el `GITHUB_TOKEN`.

## Verificación

- Validar el YAML antes de subirlo.
- Subir `v1.0.0`, comprobar que el workflow termina en verde y que la Release tiene `MANAY.apk`.
- Descargar por el enlace estable, sin sesión, y comprobar dentro del archivo la URL de Render y el cambio de fechas de la spec 025.

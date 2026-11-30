# Especificación 026: Publicación automática de la APK

**Estado:** aprobada por el usuario el 29 de noviembre de 2026 («APK descargable públicamente… haz esto», «hazlo tú»)
**Origen:** el Sprint 3 pide que el software sea accesible «mediante una URL pública o un mecanismo de instalación». La API ya está en Render, pero la APK de MAÑAY solo existía en el equipo del desarrollador. El navegador no puede adjuntar un archivo de 52 MB a una Release, así que la APK debe compilarse y publicarse en GitHub sin pasos manuales.

## Objetivo

Que cualquiera, incluida la docente, descargue la APK de MAÑAY desde un enlace público estable, y que cada versión nueva se publique sola al etiquetarla.

## Funcionalidades

1. **Workflow `app-release.yml`.** Al subir una etiqueta `v*` (por ejemplo `v1.0.0`), o a mano desde Actions, GitHub Actions:
   - instala las dependencias de `app/`, pasa tipos, lint y pruebas;
   - genera el proyecto Android con `expo prebuild` y compila la APK de release para `arm64-v8a`, apuntando a la API de Render;
   - crea la Release de esa etiqueta con `MANAY.apk` adjunta y las notas de `docs/releases/<etiqueta>.md`.
2. **Enlace estable.** `https://github.com/AlexisAyala811/mercado-mayorista-app/releases/latest/download/MANAY.apk` siempre descarga la última versión. El README lo enlaza en la sección «Despliegue».

## Decisiones

- **CL-26-01 · GitHub Releases y no EAS.** La compilación se hace en GitHub Actions con Gradle, sin cuenta de Expo ni secretos nuevos. Solo usa el `GITHUB_TOKEN` del propio workflow con permiso `contents: write`.
- **CL-26-02 · Firma de desarrollo.** Igual que la APK local, la de la Release se firma con el `debug.keystore` que trae la plantilla de Expo. Sirve para instalar directamente (*sideload*), no para Play Store. Una firma propia queda para cuando se publique en una tienda.
- **CL-26-03 · Solo 64 bits.** Se compila `arm64-v8a`, que cubre los teléfonos y tablets Android actuales y reduce a la mitad el tiempo y el tamaño. **Actualizado el 30 nov 2026 ([spec 027](../027-teclado-celular/spec.md)):** también `x86_64`, para que la misma APK se instale en el emulador de la presentación.

## Fuera del alcance

- Publicación en Google Play y firma con una clave de tienda.
- Compilación para iOS.

## Criterios de aceptación

1. Subir la etiqueta `v1.0.0` deja una Release pública con `MANAY.apk`.
2. El enlace `releases/latest/download/MANAY.apk` descarga ese archivo sin iniciar sesión.
3. La APK descargada se conecta a `https://manay-api.onrender.com/api/v1`.
4. Si fallan las pruebas o la compilación, no se publica nada.

## Documentos afectados

`.github/workflows/app-release.yml`, `docs/releases/v1.0.0.md`, `README.md`, `docs/03-diseño-de-software/entrega-y-despliegue-continuos.md` y el índice de specs.

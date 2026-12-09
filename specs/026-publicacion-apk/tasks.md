# Tareas 026: Publicación automática de la APK

**Especificación:** [spec 026](spec.md) · **Plan:** [plan 026](plan.md) · **Estado:** implementada y publicada como `v1.0.0` el 29 de noviembre de 2026

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T2601** Workflow `app-release.yml`: verifica, compila y publica `MANAY.apk` al subir una etiqueta `v*`. Evidencia: [`app-release.yml`](../../.github/workflows/app-release.yml) y su [ejecución con la etiqueta `v1.0.0`](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/46349897371), en verde el 29 nov 2026.
- [x] **T2602** Notas de la versión en `docs/releases/v1.0.0.md` y sección «Despliegue» del README con el enlace estable. Evidencia: [`v1.0.0.md`](../../docs/releases/v1.0.0.md) y [README, «Despliegue»](../../README.md#despliegue).
- [x] **T2603** Release `v1.0.0` publicada con `MANAY.apk`, descargable sin sesión, conectada a Render y con las fechas de la spec 025. Evidencia: la [Release v1.0.0](https://github.com/AlexisAyala811/mercado-mayorista-app/releases/tag/v1.0.0) tiene `MANAY.apk` (52 109 038 bytes); el 29 nov 2026 el enlace `releases/latest/download/MANAY.apk` respondió 200 sin iniciar sesión, y el paquete descargado contiene la URL `manay-api.onrender.com`, los textos `dd/mm/aaaa` de la spec 025 y librerías `arm64-v8a`. No se instaló en un teléfono.

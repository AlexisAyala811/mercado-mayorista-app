# Tareas 027: El teclado no tapa lo que se escribe

**Especificación:** [spec 027](spec.md) · **Plan:** [plan 027](plan.md) · **Estado:** en curso en la rama `fix/027-teclado-celular` desde el 29 de noviembre de 2026

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T2701** `AppScreen` con `KeyboardAvoidingView behavior="padding"`. Evidencia: [`app-screen.tsx`](../../app/src/ui/components/app-screen.tsx); el 29 nov 2026, con el teclado en pantalla, el campo «Contraseña de acceso» quedó por encima del teclado en el [emulador de celular](../../img/verificacion-emulador-2026-11-30-teclado/01-celular-con-teclado.png) y en el [de tablet](../../img/verificacion-emulador-2026-11-30-teclado/02-tablet-con-teclado.png). App: `typecheck` y `lint` sin errores, 764/764 pruebas.
- [x] **T2702** Versión 1.0.1 y APK de Release para `arm64-v8a` y `x86_64`. **Hecho:** [Release v1.0.1](https://github.com/AlexisAyala811/mercado-mayorista-app/releases/tag/v1.0.1) con `MANAY.apk`, compilada por [app-release.yml](../../.github/workflows/app-release.yml) para `arm64-v8a` y `x86_64`. Marcada el 10 dic 2026.
- [x] **T2703** Release `v1.0.1` publicada y descargable sin sesión. **Hecho:** comprobado el 10 dic 2026, la [APK](https://github.com/AlexisAyala811/mercado-mayorista-app/releases/download/v1.0.1/MANAY.apk) se descarga sin sesión.
- [ ] **T2704** Revisión del teclado en compra, venta y pesaje en un celular real (pendiente del usuario).

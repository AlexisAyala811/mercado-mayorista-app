# Plan 015: Pruebas end to end de la app

**Especificación:** [spec 015](spec.md) · **Plan escrito el 1 de diciembre de 2026** a partir de lo ya implementado el 17 de noviembre de 2026. Lo que difiere se anota en «Cambios durante la implementación».

## Enfoque

Playwright prueba la app **exportada a web** (`expo export`) contra una API real y una base PostgreSQL desechable. No hay servidor simulado. Comparte el código de la app, corre en cualquier equipo sin emulador y se puede llevar a GitHub Actions.

| Pieza | Archivo | Papel |
| --- | --- | --- |
| Configuración | `app/playwright.config.ts` | Un solo *worker*, pantalla de 1280 × 800, zona horaria de Lima, reintento solo en CI, informe HTML |
| Servidor estático | `app/e2e/serve-dist.mjs` | Sirve `dist/` en el puerto 8090 |
| Sesión | `app/e2e/sesion.setup.ts` | Un inicio de sesión por corrida, guardado en `e2e-results/.sesion.json` y reutilizado (la API admite cinco por minuto) |
| Pruebas | `app/e2e/flujos.spec.ts` | Seis pruebas de lectura |

## Contratos y datos

- La app se exporta con `EXPO_PUBLIC_API_URL` apuntando a la API de prueba, y esa API acepta el origen `http://127.0.0.1:8090` en `CORS_ORIGINS`.
- Las credenciales llegan por `E2E_USERNAME` y `E2E_PASSWORD`; nunca se guardan en el repositorio (regla 11).
- Las pruebas solo leen: no preparan ni limpian datos.

## Pruebas y verificación

- `npm run test:e2e` corre Playwright; Jest ignora `app/e2e/` (`testPathIgnorePatterns`).
- Evidencia: [verificación del 17 de noviembre de 2026](../../docs/sdd/verificacion-e2e-app-2026-11-17.md).

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| La cuota de inicios de sesión de la API (cinco por minuto) | Un solo inicio de sesión compartido |
| Lo propio de Android no se cubre (teclado del sistema, PDF nativo, cola cifrada nativa) | Queda fuera de alcance y se cubre con pruebas en tablet |
| Los flujos que escriben necesitan datos propios por prueba | Fuera de alcance; tarea T1505 |

## Alternativas descartadas

- **Maestro sobre Android.** Cubre lo nativo, pero exige emulador y no corre en GitHub Actions sin él. El usuario no tuvo preferencia y se eligió Playwright.

## Cambios durante la implementación

- Ninguno respecto a la spec. La CI (T1504) sigue pendiente porque necesita un trabajo con PostgreSQL, API, exportación web y Playwright.

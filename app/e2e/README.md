# Pruebas end to end de la app (Playwright)

Spec [015](../../specs/015-app-e2e/spec.md). Prueban la app exportada a web contra una API real con una base desechable.

## Pasos

1. Levantar PostgreSQL y la API con una base de prueba y `CORS_ORIGINS=http://127.0.0.1:8090`.
2. Exportar la app apuntando a esa API:

   ```bash
   EXPO_PUBLIC_API_URL=http://127.0.0.1:3100/api/v1 EXPO_PUBLIC_ALLOW_INSECURE_API=true npm run export:web
   ```

3. Instalar el navegador una vez: `npx playwright install chromium`.
4. Ejecutar con el usuario de prueba en el entorno:

   ```bash
   E2E_USERNAME=<usuario> E2E_PASSWORD=<contraseña> npm run test:e2e
   ```

Playwright sirve `dist/` en el puerto 8090 con `e2e/serve-dist.mjs`. El informe queda en `e2e-report/` y las capturas de los fallos en `e2e-results/`; ninguno entra al repositorio.

## Con una base vacía

Con `E2E_START_API=1`, Playwright aplica las migraciones, crea el Mayorista y el Administrador y arranca la API (`api-server.mjs`). Necesita `npm run build` en `backend/`, las variables `DATABASE_*` de una base cuyo nombre contenga `test`, y `E2E_USERNAME`, `E2E_PASSWORD`, `E2E_ADMIN_USERNAME` y `E2E_ADMIN_PASSWORD` (contraseñas de 12 caracteres o más). Así lo hace [`e2e.yml`](../../.github/workflows/e2e.yml).

## Qué cubren

| Archivo | Qué comprueba |
| --- | --- |
| `flujos.spec.ts` | Acceso, ruta protegida, menú, Ver compras, Reportes y Carros |
| `pantallas.spec.ts` | Cada pantalla y sus pestañas cargan sin peticiones fallidas; ayuda de contraseña |
| `escrituras.spec.ts` | Compra, venta, abono, cobro, reverso, anulaciones, carros, estiba, comprobantes y descarga; cada resultado se consulta en la API |
| `permisos.spec.ts` | Sin sesión, Mayorista, Encargado y Administrador; validación e idempotencia en el servidor |
| `comunicacion.spec.ts` | Avisos, auditoría y venta sin conexión sincronizada una sola vez |
| `objetivos-tactiles.spec.ts` | Controles de al menos 48 × 48 |
| `interfaz.spec.ts` | En cuatro tamaños y a 320 px: nada fuera de la pantalla, contraste AA, peso legible, cabecera, acceso en horizontal y foco en ventanas |
| `ui-capturas.spec.ts` | Capturas y medidas de cada pantalla; solo con `UI_SHOTS_DIR` |
| `escala.spec.ts` | Listas de más de una página: Cobranzas pagina y busca en el servidor; Flete y estiba alcanza operaciones anteriores |
| `escala-medicion.spec.ts` | Peticiones y descarga por pantalla con volumen; solo con `ESCALA_SALIDA` (informe del [criterio 8](../../docs/sdd/auditoria-escalabilidad-manay.md)) |

Las pruebas **escriben**: se ejecutan solo sobre una base desechable. `semilla.setup.ts` crea los datos de partida. El límite de cinco inicios de sesión por minuto sigue encendido; si una corrida lo alcanza, la prueba espera.

El informe del criterio 6 está en [`docs/sdd`](../../docs/sdd/informe-funcional-e2e-2026-12-02.md).

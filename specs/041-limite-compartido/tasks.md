# Tareas 041

**Especificación:** [spec 041](spec.md) · **Plan:** [plan 041](plan.md)

- [x] **T4101** Almacenamiento compartido, migración y clave en las rutas de credenciales (RQ-41-01 a 03). *Verificación:* integración con dos instancias sobre PostgreSQL. **Hecho el 10 dic 2026:** [integración con dos instancias](../../backend/test/edge.e2e-spec.ts); 155 de integración (1 omitida) en verde.
- [x] **T4102** Comprobar en producción que 7 intentos seguidos dan `429` desde el sexto. **Comprobado en producción el 11 dic 2026** ([PR 59](https://github.com/AlexisAyala811/mercado-mayorista-app/pull/59), merge commit 808a28d): de 12 intentos seguidos con un usuario inexistente, 5 respondieron `401` y desde el sexto `429`.

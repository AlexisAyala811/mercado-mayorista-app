# Tareas 016: Segunda instancia del backend

**Especificación:** [spec 016](spec.md) · **Estado:** implementada y verificada el 17 de noviembre de 2026

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T1601** Balanceador por turnos para medir en un equipo. **Hecho:** `backend/test/load/balanceador.mjs`; repartió 56 137 solicitudes a cada instancia.
- [x] **T1602** Opción `PAUSA` en `consultas.k6.js` para medir la capacidad máxima. **Hecho:** corridas con `PAUSA=0`.
- [x] **T1603** Medición de AC06 con una y dos instancias. **Hecho:** [verificación del 17 de noviembre de 2026](../../docs/sdd/verificacion-segunda-instancia-2026-11-17.md).
- [ ] **T1604** Límite de solicitudes y caché compartidos (Redis) si se despliega más de una instancia. **3 de diciembre de 2026:** con dos procesos se comprobó que sesiones e idempotencia son comunes y que caché y límites quedan por instancia; se mantiene sin Redis ([auditoría](../../docs/sdd/auditoria-escalabilidad-manay.md)). *10 dic 2026:* ya hay dos instancias, así que la condición se cumple; el límite de ingreso llega a 10 por minuto en vez de 5 ([spec 001](../001-authentication-and-authorisation/tasks.md)).
- [x] **T1605** Balanceador de producción en el entorno `production`. **Hecho:** Render reparte el tráfico entre dos instancias ([spec 040](../040-render-pago/tasks.md), T4002) y atendió 200 usuarios el 10 dic 2026 ([evidencia](../../docs/sdd/evidencia-carga-produccion-2026-12-10/README.md)).

# Tareas 030: Auditoría visual de MAÑAY

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T3001** Auditoría de las pantallas principales con hallazgos priorizados (P0 a P3), evidencia y propuesta. Evidencia: [auditoria-visual-manay-2026-11-30.md](../../docs/sdd/auditoria-visual-manay-2026-11-30.md), 17 hallazgos, el 30 de noviembre de 2026.
- [x] **T3002** Fase 1 · correcciones de uso (H01–H07), aprobada por el usuario el 30 de noviembre de 2026 («Sí, fase 1»). Evidencia del 1 de diciembre de 2026: en la app, `npm run typecheck`, `npm run lint` y `npm test -- --runInBand` con 771/771; prueba nueva de colores de series en [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts); capturas del emulador de tablet con la cuenta demo en [verificacion-emulador-2026-12-01-fase1](../../img/verificacion-emulador-2026-12-01-fase1/): menú con la conexión una sola vez y sin flechas desactivadas, reporte con un color por variedad, e historial con «Abonar o liquidar» en verde y la referencia en gris. La tarjeta de compra o venta guardada (H05) se verificó solo con [`purchase-confirmation.test.tsx`](../../app/tests/reception/purchase-confirmation.test.tsx), para no crear una compra en los datos de la demo.
- [x] **T3003** Fase 2 · identidad propia (H08–H12) con las decisiones CL-30-01 a CL-30-03 del usuario del 1 de diciembre de 2026. Evidencia del 1 de diciembre de 2026: `npm run typecheck`, `npm run lint` y `npm test -- --runInBand` con 772/772; [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts) en verde con la paleta nueva; fuente embebida por `expo-font` en [`app.json`](../../app/app.json) con su licencia [OFL](../../app/assets/fonts/atkinson-hyperlegible/OFL.txt); capturas de la tablet con la cuenta demo en [verificacion-emulador-2026-12-01-fase2](../../img/verificacion-emulador-2026-12-01-fase2/). *Pendiente:* ver en pantalla el inicio de sesión del celular (el emulador del celular no arrancó junto al de la tablet) y la tarjeta de compra guardada.
- [ ] **T3004** Fase 3 · movimiento y textos (H13–H14). *Verificación:* animaciones apagadas con la opción de reducir movimiento y la vibración probada en el emulador.
- [ ] **T3005** Fase 4 · acabado (H15–H17).
- [ ] **T3006** Revisar con el mismo criterio las pantallas que faltan: catálogo, carros, mensajería, administración y cola de sincronización.

```text
T3001 → T3002 → T3003 → T3004 → T3005
T3001 → T3006 (en paralelo con T3002)
```

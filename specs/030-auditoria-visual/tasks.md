# Tareas 030: Auditoría visual de MAÑAY

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T3001** Auditoría de las pantallas principales con hallazgos priorizados (P0 a P3), evidencia y propuesta. Evidencia: [auditoria-visual-manay-2026-11-30.md](../../docs/sdd/auditoria-visual-manay-2026-11-30.md), 17 hallazgos, el 30 de noviembre de 2026.
- [ ] **T3002** Fase 1 · correcciones de uso (H01–H07). *Verificación:* capturas del emulador antes y después, `npm run typecheck`, `npm run lint` y `npm test -- --runInBand`. Requiere la aprobación del usuario.
- [ ] **T3003** Fase 2 · identidad propia (H08–H12). Requiere que el usuario elija la paleta y la tipografía. *Verificación:* `contrast.test.ts` en verde y capturas en tablet y celular.
- [ ] **T3004** Fase 3 · movimiento y textos (H13–H14). *Verificación:* animaciones apagadas con la opción de reducir movimiento y la vibración probada en el emulador.
- [ ] **T3005** Fase 4 · acabado (H15–H17).
- [ ] **T3006** Revisar con el mismo criterio las pantallas que faltan: catálogo, carros, mensajería, administración y cola de sincronización.

```text
T3001 → T3002 → T3003 → T3004 → T3005
T3001 → T3006 (en paralelo con T3002)
```

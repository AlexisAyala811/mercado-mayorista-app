# Tareas 035: Interfaz en celular y tablet, y accesibilidad

**Especificación:** [spec 035](spec.md) · **Plan:** [plan 035](plan.md) · **Estado:** implementada y verificada el 2 de diciembre de 2026; quedan T3510 y T3511

Cada tarea se marca `[x]` solo con evidencia enlazable.

- [x] **T3501** Capturar y medir todas las pantallas en cuatro tamaños, antes de cambiar. *Evidencia:* [informe](../../docs/sdd/informe-interfaz-2026-12-02.md), [`ui-capturas.spec.ts`](../../app/e2e/ui-capturas.spec.ts), [`ui-medicion.ts`](../../app/e2e/ui-medicion.ts).
- [x] **T3502** Grupos, filtros y pestañas que se salían del celular (RQ-35-01). *Evidencia:* [`interfaz.spec.ts`](../../app/e2e/interfaz.spec.ts); [comparativo](../../img/verificacion-interfaz-2026-12-02/01-ventas-celular.png).
- [x] **T3503** Rejilla y tabla entre 760 y 1099 px (RQ-35-03, RQ-35-04). *Evidencia:* [`purchase-sheet.test.tsx`](../../app/tests/reception/purchase-sheet.test.tsx), `interfaz.spec.ts`, [comparativo](../../img/verificacion-interfaz-2026-12-02/03-venta-tablet-vertical.png).
- [x] **T3504** Contraste AA del texto (RQ-35-02). *Evidencia:* [`contrast.test.ts`](../../app/tests/ui/contrast.test.ts), `interfaz.spec.ts`.
- [x] **T3505** Cabecera en tablet vertical, ventana del lote, barra inferior e importes (RQ-35-05). *Evidencia:* `interfaz.spec.ts`; comparativos [04](../../img/verificacion-interfaz-2026-12-02/04-ventana-lote-celular.png) y [05](../../img/verificacion-interfaz-2026-12-02/05-cabecera-tablet-vertical.png).
- [x] **T3506** Acceso en celular horizontal y foco en ventanas (RQ-35-06, RQ-35-07). *Evidencia:* `interfaz.spec.ts`, [comparativo](../../img/verificacion-interfaz-2026-12-02/06-acceso-celular-horizontal.png).
- [x] **T3507** «Siguiente» del teclado en el acceso. *Evidencia:* [`login-keyboard.test.tsx`](../../app/tests/auth/login-keyboard.test.tsx) y recorrido en el emulador.
- [x] **T3508** Teclado y giro en emulador de celular y tablet. *Evidencia:* capturas [celular](../../img/verificacion-interfaz-2026-12-02/08-emulador-celular.png) y [tablet](../../img/verificacion-interfaz-2026-12-02/09-emulador-tablet.png), 2 de diciembre de 2026.
- [x] **T3509** Verificar todo. *Evidencia:* 799 pruebas de la app, 71 de extremo a extremo y 94 capturas medidas, [informe](../../docs/sdd/informe-interfaz-2026-12-02.md).
- [ ] **T3510** Revisión en la tablet física con luz del mercado y TalkBack.
- [x] **T3511** CI de GitHub en verde con las pruebas de interfaz (T3409 de la spec 034). **Hecho el 8 dic 2026** en la rama `feat/auditoria-rubrica`: [extremo a extremo en verde](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/runs/48210352477).

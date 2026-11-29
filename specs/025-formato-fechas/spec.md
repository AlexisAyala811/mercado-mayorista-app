# Especificación 025: Fechas en formato día/mes/año

**Estado:** aprobada por el usuario el 28 de noviembre de 2026 («quiero que modifiques el tema de cómo están las fechas, deben estar día/mes/año, en toda la app»)
**Origen:** la app muestra las fechas de varias formas: `2026-11-28` en la fecha de acopio, el historial, los vencimientos y los comprobantes; `28/11/2026, 7:37:00 p. m.` o `28 nov 2026` según la pantalla. Los campos donde se escribe una fecha piden `aaaa-mm-dd`, un formato que en el mercado nadie usa.

## Objetivo

Que toda fecha que vea o escriba el usuario esté en **día/mes/año** (`28/11/2026`), con dos dígitos para el día y el mes y cuatro para el año, y la hora, cuando se muestra, en 24 horas (`28/11/2026 19:37`).

## Funcionalidades

1. **Fechas mostradas.** Toda fecha de la app se muestra como `dd/mm/aaaa`: fecha de acopio y de despacho, historial de compras y ventas, cuentas y vencimientos, estado de cuenta, comprobantes, costos logísticos, mensajería, reportes, analítica, auditoría, administración, comerciantes y cola de sincronización. Cuando lleva hora, `dd/mm/aaaa hh:mm`, siempre en hora de Lima.
2. **Fechas escritas.** Los campos donde se escribe una fecha (filtros de historial y auditoría, cortes de mensajería y analítica, liquidaciones, vencimiento de cuotas, fecha de recepción) piden y muestran `dd/mm/aaaa`. Se acepta día y mes de un dígito (`5/3/2026`). Una fecha que no existe (`31/02/2026`) se rechaza con un mensaje que nombra el formato `dd/mm/aaaa`.
3. **Comprobante PDF.** La línea «Fecha» de los comprobantes nuevos se imprime como `dd/mm/aaaa`.

## Decisiones

- **CL-25-01 · Solo cambia lo que ve el usuario.** Entre la app y el servidor, en la base de datos y en la cola sin conexión las fechas siguen en ISO (`aaaa-mm-dd`). La conversión se hace al mostrar y al leer lo escrito, en funciones compartidas de `app/src/domain/shared/date.ts`. Así no cambia la API ni hace falta migrar datos.
- **CL-25-02 · Un formato fijo, sin depender del teléfono.** El texto se arma por partes (día, mes, año, hora, minuto) en lugar de usar `toLocaleString`, que en Android varía según el idioma y la versión del sistema.
- **CL-25-03 · Comprobantes ya guardados.** Los PDF ya generados se guardan tal cual con su huella (`sha256`) y no se regeneran: no se borran hechos. Solo los comprobantes nuevos salen con `dd/mm/aaaa`.

## Fuera del alcance

- Exportaciones CSV y archivos para otros programas: siguen en ISO para que se ordenen y se lean bien en hojas de cálculo.
- Nombres de semana y meses escritos en texto, como «Semana del 23 nov» en los gráficos, si ya son legibles.

## Criterios de aceptación

1. Ninguna pantalla de la app muestra una fecha `aaaa-mm-dd` ni una fecha con a. m./p. m.
2. Los campos de fecha muestran `dd/mm/aaaa`, aceptan `5/3/2026` y rechazan `31/02/2026`.
3. Lo que se envía al servidor sigue siendo `aaaa-mm-dd`, comprobado con las pruebas de los servicios.
4. Un comprobante PDF nuevo muestra «Fecha dd/mm/aaaa».
5. Pasan `npm run typecheck`, `npm run lint` y `npm test` de la app, y las pruebas del backend.

## Documentos afectados

`app/src/domain/shared/date.ts` y las pantallas que muestran o piden fechas; `backend/src/modules/documents/pdf-receipt.renderer.ts`; el índice de specs.

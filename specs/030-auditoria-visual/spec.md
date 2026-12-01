# Especificación 030: Auditoría visual y de experiencia de la app MAÑAY

**Estado:** auditoría hecha el 30 de noviembre de 2026; los cambios de interfaz esperan la aprobación del usuario por fases.
**Origen:** el 30 de noviembre de 2026 el usuario pidió mejorar la experiencia de uso de la app y que las interfaces «no se note que está hecho con IA». Pidió empezar por una auditoría («Sí, auditoría primero»).

## Objetivo

Tener una lista priorizada y verificable de lo que hace que la app se vea genérica o confusa, con su causa en el código, antes de cambiar una sola pantalla.

## Alcance

- La app Expo de tablet y celular (`app/`). No incluye la página web del dominio (spec 029) ni los PDF.
- Pantallas revisadas: inicio de sesión, menú, compras (registro, guardado, historial), estado de cuenta, avisos y reportes. Se usaron las capturas del emulador del 7, 26, 28 y 30 de noviembre de 2026, más una lectura del código de `app/src/ui/` y de las pantallas.

## Criterios usados

Se tomaron como referencia, sin copiar su código, las guías públicas que compartió el usuario:

- **Señales de diseño genérico:** etiqueta pequeña en mayúsculas espaciadas sobre cada título, un ícono dentro de un cuadrado redondeado encima de cada título, tarjetas iguales para todo, una paleta de muchos colores pastel sin significado y textos de relleno (hallmark, no-slop-ui, anti-slop, impeccable, interface-design).
- **Calidad de interfaz:** contraste, estados al tocar, datos difíciles (nombres largos, listas vacías, montos grandes), números alineados y textos con el vocabulario del usuario (jakubkrehel/skills, vercel-labs `react-native-guidelines`).
- **Movimiento en Expo:** respuesta táctil, vibración al confirmar y animaciones cortas que no bloqueen el hilo de la interfaz (emilkowalski/skills `animate-expo`).

Las guías y skills de terceros no entran al repositorio (regla 12 del proyecto).

## Requisitos de la auditoría

1. **RA-01.** Cada hallazgo indica la pantalla, la evidencia (captura o archivo de código), la prioridad (P0 a P3) y la propuesta.
2. **RA-02.** Las propuestas respetan las reglas vigentes: contraste para uso bajo sol (`tests/ui/contrast.test.ts`), zona táctil de 48 px (CL-FM07), uso sin conexión y textos en español.
3. **RA-03.** La auditoría no cambia código. Cada cambio de interfaz irá en una fase con su propia aprobación.

## Criterios de aceptación

- **Dado** el documento de auditoría, **cuando** se lee un hallazgo, **entonces** se puede abrir su evidencia desde el enlace.
- **Dado** un hallazgo P0 o P1, **cuando** se propone su arreglo, **entonces** la propuesta dice qué archivo o componente cambia.

## Fuera de alcance

- Pruebas en tablet física, bajo el sol o con lector de pantalla: no se hicieron.
- Rediseño de los reportes PDF y Excel.

## Resultado

[Auditoría visual de MAÑAY del 30 de noviembre de 2026](../../docs/sdd/auditoria-visual-manay-2026-11-30.md).

## Fase 1 · correcciones de uso — 1 de diciembre de 2026

Aprobada por el usuario el 30 de noviembre de 2026 («Sí, fase 1»).

- **H01.** Los gráficos de reportes usan `seriesColors` de `app/src/ui/tokens.ts`: seis colores con contraste de 3:1 sobre blanco y separados entre sí. Las barras diarias usan el color de marca.
- **H02 y H03. Reemplaza CL-ST18 de la spec 011.** «Siguiente» solo aparece cuando la pantalla declara un paso; en el menú no hay flechas. La conexión se muestra una vez, en el indicador de la cabecera; se quitan la píldora junto al usuario y los textos laterales de la barra inferior.
- **H04.** Las tarjetas compactas del menú y sus íconos son más bajos.
- **H05.** La tarjeta de compra o venta guardada deja un solo botón «Compartir comprobante»; WhatsApp, correo e impresora se eligen en la hoja de compartir del sistema.
- **H06.** «Abonar o liquidar» y «Cobrar o liquidar» usan el color de marca; el rojo queda para anular.
- **H07.** El número interno se muestra en gris después de la fecha o del tipo de documento, y el nombre de la contraparte no se repite en mayúsculas.

## Fase 2 · identidad propia — 1 de diciembre de 2026

El 1 de diciembre de 2026 el usuario dijo que la app «igual parece hecho por IA» y eligió, entre opciones con vista previa:

- **CL-30-01 · Paleta «Chacra».** Fondo crema `#F6F2E9`, tarjetas `#FFFDF8`, color principal verde hoja `#1F3A2F`, acento yute `#A86B32` y tinta `#1C1A17`. Estados: pagado verde, pendiente ocre y vencido rojo. Los ocho acentos pastel de Tailwind se reducen a estos colores, cada uno con un solo significado.
- **CL-30-02 · Tipografía Atkinson Hyperlegible** en toda la app, por su legibilidad bajo el sol y porque no confunde 1, l, I, 0 y O.
- **CL-30-03 · Menú con tarjetas sobrias.** Se queda la cuadrícula, sin número ni píldora: ícono en el color principal, título en tipo normal y un dato real.

Además se aplican H10 (etiquetas en tipo normal), H11 (sin textos decorativos) y H12 (inicio de sesión sin portada de venta en el celular).

# Auditoría visual y de experiencia de MAÑAY · 30 de noviembre de 2026

Spec: [030](../../specs/030-auditoria-visual/spec.md). Versión revisada: app 1.0.2.

**Método.**

- Se revisaron capturas del emulador: tablet de 1280 × 800 y celular de 1080 × 2400.
- Se leyó el código de [`app/src/ui/`](../../app/src/ui/) y de las pantallas.
- No se probó en tablet física, bajo el sol ni con lector de pantalla.

**Prioridad.**

| Nivel | Significado |
| --- | --- |
| **P0** | Da un dato equivocado o impide terminar una tarea. |
| **P1** | Confunde o hace perder tiempo en el trabajo diario. |
| **P2** | Hace que la app se vea genérica («hecha con IA»). |
| **P3** | Detalle de acabado. |

## Resumen

La app funciona y es legible, pero su aspecto viene casi intacto de las maquetas de Stitch. Tiene tres rasgos que la hacen ver genérica:

- una paleta de ocho colores pastel sin significado;
- la misma tarjeta con ícono centrado en todas partes;
- muchas etiquetas en mayúsculas espaciadas: 60 usos de `letterSpacing` y 27 de mayúsculas forzadas en `app/src`.

Además, no tiene ninguna animación: hay 0 usos de `Animated` o de `react-native-reanimated`, aunque Reanimated 4.5.1 ya está instalado. Lo que más afecta al trabajo diario son los colores repetidos en el gráfico de reportes, los controles que no hacen nada y el estado de conexión repetido tres veces.

## Hallazgos

| # | Prioridad | Pantalla | Hallazgo | Evidencia | Propuesta |
| --- | --- | --- | --- | --- | --- |
| H01 | P0 | Reportes | Canchán y Yungay tienen el mismo verde oscuro en la barra y en la leyenda, así que no se distingue a qué variedad pertenece cada parte. | [08-v102-reporte-variedad.png](../../img/verificacion-emulador-2026-11-30-revision/08-v102-reporte-variedad.png) | Dar a las variedades una paleta propia, de colores bien distintos y con contraste comprobado en `contrast.test.ts`. Que el color no sea la única pista: mostrar también el porcentaje y el nombre al lado de la barra. |
| H02 | P1 | Todas las pantallas internas | El botón «Siguiente» de la barra inferior casi siempre está desactivado. Ocupa espacio y parece roto. | [01-compra-credito-guardada.png](../../img/verificacion-emulador-2026-11-30-revision/01-compra-credito-guardada.png), [`bottom-nav.tsx`](../../app/src/ui/navigation/bottom-nav.tsx) | Mostrar «Siguiente» solo en los flujos con pasos (compra, venta) y ocultarlo en el resto. |
| H03 | P1 | Menú y pantallas internas | El estado de conexión aparece tres veces: «En línea» junto al usuario, «En línea · Sincronizado» arriba a la derecha y «TABLET EN LÍNEA» abajo. | [07-menu-del-mayorista.png](../../img/verificacion-emulador-2026-11-26-administrador/07-menu-del-mayorista.png), [`app-chrome.tsx`](../../app/src/ui/navigation/app-chrome.tsx), [`bottom-nav.tsx`](../../app/src/ui/navigation/bottom-nav.tsx) | Dejar un solo indicador (arriba a la derecha, con el botón de sincronizar). Llamar la atención solo cuando no hay conexión o hay operaciones pendientes. |
| H04 | P1 | Menú | La sección «Más opciones» queda cortada al borde de la pantalla y no hay ninguna pista de que se puede bajar. | [07-menu-del-mayorista.png](../../img/verificacion-emulador-2026-11-26-administrador/07-menu-del-mayorista.png) | Tarjetas de menú más bajas, para que todo entre en una tablet de 800 px de alto. Si no entra, dejar visible la mitad de la siguiente fila. |
| H05 | P1 | Compra guardada | Hay cinco botones de peso parecido. «Compartir comprobante», «Enviar WhatsApp», «Enviar correo» e «Imprimir» abren la misma hoja de compartir del sistema, como dice el propio texto de ayuda. | [01-compra-credito-guardada.png](../../img/verificacion-emulador-2026-11-30-revision/01-compra-credito-guardada.png) | Dejar una acción principal («Nueva compra» o «Compartir») y una secundaria. Quitar los botones que repiten lo mismo. |
| H06 | P1 | Historial de compras | Cada fila tiene cinco controles (abonar, ticket, editar, borrar y el saldo como botón). «ABONAR / LIQUIDAR» está en rojo sólido, el color de peligro, aunque no es una acción peligrosa. | [01-historial-compras.png](../../img/verificacion-emulador-2026-11-28-fechas/01-historial-compras.png) | Reservar el rojo para borrar o anular. Abonar con el color de marca. Ticket, editar y borrar dentro de un menú de la fila o al tocarla. |
| H07 | P1 | Varias | Se muestran identificadores internos como «#86C5428E», «Ref. #DA1F671B» y «EC-20261130-109BE0». El acopiador reconoce una operación por proveedor, fecha y sacos, no por un código. | [09-v102-avisos.png](../../img/verificacion-emulador-2026-11-30-revision/09-v102-avisos.png), [03-estado-de-cuenta.png](../../img/verificacion-emulador-2026-11-30-revision/03-estado-de-cuenta.png) | Poner primero proveedor o comprador, fecha y monto. El código queda en gris pequeño o solo en el detalle y el PDF. |
| H08 | P2 | Menú | Las tarjetas del menú tienen todos los rasgos de diseño genérico juntos: un número «01–06» decorativo, un ícono en un cuadrado redondeado de un color distinto en cada tarjeta, el título en mayúsculas, una píldora de color con texto de relleno («NUEVO», «Flota», «Mes actual») y una línea extra al pie que repite el subtítulo. | [07-menu-del-mayorista.png](../../img/verificacion-emulador-2026-11-26-administrador/07-menu-del-mayorista.png), [`module-card.tsx`](../../app/src/features/home/components/module-card.tsx) | Tarjeta más sobria: ícono en el color de marca, título en tipo normal y una sola línea con un dato real («3 compras hoy», «S/ 844.50 por pagar»). Quitar el número y la píldora. |
| H09 | P2 | Toda la app | La paleta de acentos copia las familias de Tailwind tal cual (esmeralda, ámbar, celeste, índigo, rosa, turquesa, morado y pizarra), y el color no tiene significado: morado para reportes, índigo para carros. | [`tokens.ts`](../../app/src/ui/tokens.ts) | Paleta propia de 2 o 3 colores tomados del oficio (verde de chacra, tierra o yute, crema), más los colores de estado (pagado, pendiente, vencido). Cada color significa una sola cosa. |
| H10 | P2 | Toda la app | Hay etiquetas pequeñas en mayúsculas espaciadas sobre casi cada dato y título («SALDO PENDIENTE», «LIQUIDACIÓN DE COMPRA», «VENTA · COBRANZAS»), además de la píldora junto al título de cada pantalla. | [03-estado-de-cuenta.png](../../img/verificacion-emulador-2026-11-30-revision/03-estado-de-cuenta.png), `typography.eyebrow` en [`tokens.ts`](../../app/src/ui/tokens.ts) | Etiquetas en tipo normal y en gris. Dejar las mayúsculas solo para estados («VENCIDA»). Quitar la píldora del título, porque el título ya dice dónde estás. |
| H11 | P2 | Barra inferior e inicio de sesión | Hay textos decorativos en letra monoespaciada y espaciada («MAÑAY», «TABLET EN LÍNEA», «TABLET MAÑAY») y una píldora «Acceso seguro» que no aporta información. | [01-celular-con-teclado.png](../../img/verificacion-emulador-2026-11-30-teclado/01-celular-con-teclado.png), [`login-screen.tsx`](../../app/src/features/auth/screens/login-screen.tsx) | Quitar esos textos. En el inicio de sesión, el logo, el título y los dos campos bastan. |
| H12 | P2 | Inicio de sesión (celular) | La portada verde con tarjetas de funciones («Pesaje por saco», «Acceso por perfil asignado») ocupa más de media pantalla en el celular. Parece una página de venta dentro de la app. | [01-celular-con-teclado.png](../../img/verificacion-emulador-2026-11-30-teclado/01-celular-con-teclado.png) | En el celular, mostrar solo el logo y el formulario. La explicación de funciones ya vive en la página web del dominio. |
| H13 | P2 | Toda la app | No hay movimiento ni respuesta táctil al confirmar. Registrar un saco, guardar o cobrar se siente igual que tocar cualquier otro botón. | 0 usos de `Animated` y de `react-native-reanimated` en `app/src` | Vibración corta (con `expo-haptics`, dependencia nueva) y un aviso animado de 150 a 250 ms al registrar un saco, guardar o cobrar. Hojas que suben desde abajo para abonar. Todo debe respetar la opción de reducir movimiento del sistema. |
| H14 | P2 | Compra guardada | Los textos son genéricos: «Guardado exitosamente» y «quedó registrada y archivada en el servidor». | [01-compra-credito-guardada.png](../../img/verificacion-emulador-2026-11-30-revision/01-compra-credito-guardada.png) | Decir lo que pasó en el lenguaje del oficio: «Compra a Juan Quispe guardada · 3 sacos, 152 kg, S/ 197.60 a crédito». Sin conexión, decir «Se enviará al volver la señal». |
| H15 | P3 | Reportes | El gráfico diario con un solo día dibuja una barra gruesa y deja vacío el resto del panel. La etiqueta «2,006.90» no lleva «S/». Los kilos aparecen a veces sin separador de miles («1572 kg»). | [08-v102-reporte-variedad.png](../../img/verificacion-emulador-2026-11-30-revision/08-v102-reporte-variedad.png) | Ancho máximo de barra. Con menos de 3 días, mostrar el total como cifra en lugar del gráfico. Un solo formateador para soles y kilos. |
| H16 | P3 | Montos en listas y tablas | Los números alineados (`tabular-nums`) solo se usan en la hoja de pesaje. En historiales y reportes, las columnas de soles y kilos no quedan alineadas. | [`purchase-sheet.tsx`](../../app/src/features/reception/screens/purchase-sheet.tsx) (único uso de `fontVariant`) | Aplicar `fontVariant: ['tabular-nums']` en un componente común de montos. |
| H17 | P3 | Historial y menú | Las cifras de resumen («TOTAL PAGADO S/ 0.00») ocupan un bloque grande aunque sean cero, y repiten lo que ya dicen los filtros con contador. | [01-historial-compras.png](../../img/verificacion-emulador-2026-11-28-fechas/01-historial-compras.png) | Mostrar solo el saldo pendiente destacado y los demás totales en una línea. |

## Lo que ya está bien y se conserva

- Hay contraste para el sol, comprobado con pruebas, y una zona táctil de 48 px.
- La app responde al presionar: hay 133 estilos `pressed`.
- La hoja de pesaje tiene números grandes y alineados.
- Los mensajes de error y de servidor dormido están en español claro (spec 028).
- Las fechas se muestran como dd/mm/aaaa (spec 025).

## Fases propuestas

Cada fase necesita su aprobación y su verificación en el emulador.

1. **Correcciones de uso:** H01–H07. No cambian la identidad visual.
2. **Identidad propia:** H08–H12. Nueva paleta y tipografía, tarjetas del menú, etiquetas e inicio de sesión. Necesita una decisión del usuario sobre la paleta.
3. **Movimiento y textos:** H13 y H14. Agrega la dependencia `expo-haptics`.
4. **Acabado:** H15–H17.

## Qué no se verificó

- No se probó en tablet física ni bajo el sol.
- No se probó con lector de pantalla ni con texto agrandado al 200 %. Hay capturas anteriores del 7 de noviembre de 2026 en [verificacion-emulador-2026-11-07](../../img/verificacion-emulador-2026-11-07/).
- No se revisaron todas las pantallas: catálogo, carros, mensajería, administración y cola de sincronización quedan para la fase 1, con el mismo criterio.

# Especificación 034: Auditoría funcional y pruebas de extremo a extremo

**Estado:** implementada el 2 de diciembre de 2026 a petición del usuario (criterio 6, «Pruebas End to End»); pendientes la CI y la fusión · **Fecha:** 2 de diciembre de 2026
**Origen:** rúbrica del curso, criterio 6 · [Informe funcional](../../docs/sdd/informe-funcional-e2e-2026-12-02.md)

## Objetivo

Comprobar que cada pantalla usa los servicios reales, que las operaciones quedan guardadas en PostgreSQL y que los permisos se aplican en el servidor; corregir los defectos hallados y dejar una prueba por flujo.

**Trazabilidad:** principio 8 de la [constitución](../../.specify/memory/constitution.md); RF01, RF02, RF05–RF10, RF12–RF19, RF28; completa la tarea T1505 de la [spec 015](../015-app-e2e/spec.md).

## Regla de verificación

Una pantalla no se declara funcional porque se ve. Un flujo se da por probado cuando se hace en la pantalla y el resultado se consulta en la API real, que lee de PostgreSQL. Un rechazo de permiso se pide directamente a la API: un botón oculto no prueba nada.

## Defectos que corrige

| ID | Gravedad | Defecto |
| --- | --- | --- |
| D03 | Crítica | Escribir el nombre completo de un comprador conocido, sin tocar la sugerencia, y guardar la venta borraba su teléfono; sin conexión, además, la venta no se guardaba |
| D04 | Alta | En «Flete y estiba», las operaciones y los costos pendientes no decían de quién eran: opciones idénticas |
| D05 | Alta | Los avisos de «Mensajería» no nombraban a la contraparte, mostraban la fecha como instante y dos identificadores internos |
| D06 | Media | En «Anular compra», volver a tocar el botón borraba el motivo ya escrito |
| D07 | Media | «Limpiar registro» de la venta dejaba el nombre y el celular del comprador |
| D08 | Media | Etiquetas de lote de 25 px y leyenda de variedades de 19 px, que solo aparecen con datos |

## Criterios de aceptación

**Escenario: nombre escrito completo**
- **Dado** un comprador con teléfono
- **Cuando** el Mayorista escribe su nombre completo y guarda la venta
- **Entonces** el celular se muestra, la venta usa ese comprador y el catálogo no cambia.

**Escenario: costo logístico**
- **Dadas** dos operaciones del mismo día e importe
- **Cuando** el Mayorista elige a cuál cargar un costo
- **Entonces** cada opción nombra al proveedor o comprador.

**Escenario: aviso de vencimiento**
- **Dada** una cuota abierta
- **Cuando** se consultan los avisos
- **Entonces** el aviso nombra a la contraparte y la fecha de vencimiento es una fecha civil.

**Escenario: permisos**
- **Dado** un Encargado con reemplazo vigente
- **Cuando** pide a la API historiales, cuentas, auditoría o administración
- **Entonces** recibe `403`, y al revocarse el reemplazo su sesión deja de servir.

**Escenario: sin conexión**
- **Dada** una venta capturada sin red
- **Cuando** vuelve la conexión y se sincroniza
- **Entonces** el servidor la tiene exactamente una vez.

## Fuera de alcance

- Android nativo: teclado, impresión, selector de compartir y cola cifrada del dispositivo.
- Pantallas para editar o desactivar proveedores, compradores y variedades, y las devoluciones en la app: requieren decisión del usuario (ver el informe).

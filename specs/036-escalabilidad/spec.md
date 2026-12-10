# Especificación 036: Escalabilidad del frontend y del backend

**Estado:** implementada y medida en local el 3 de diciembre de 2026; quedan abiertas las [tareas](tasks.md) T3611–T3614. Pedida por el usuario («Criterio 8: escalabilidad del frontend y backend», 2 de diciembre de 2026) · **Fecha:** 2 de diciembre de 2026
**Origen:** rúbrica del curso, criterio 8 · [Auditoría de escalabilidad](../../docs/sdd/auditoria-escalabilidad-manay.md)

## Objetivo

Que la app y la API sigan funcionando cuando un negocio acumula miles de operaciones y cuando trabajan varios negocios a la vez, sin cambiar reglas de negocio ni tecnologías sin necesidad demostrada.

**Trazabilidad:** AC01, AC04 y AC06 de los [atributos de calidad](../../docs/01-analisis-de-sistema/04-atributos-de-calidad.md); specs [013](../013-catalog-cache/spec.md), [014](../014-database-volume/spec.md) y [016](../016-second-instance/spec.md).

## Línea base medida antes de cambiar

| Hallazgo | Medida |
| --- | --- |
| Deudas y Cobranzas dejan de abrir con unas 600 cuentas | «El listado central quedó incompleto o contiene registros repetidos» |
| Flete y estiba pide la liquidación de cada compra una por una | 313 peticiones con unas 300 compras; el límite era 100 por minuto |
| Varias tablets tras una misma dirección comparten un solo límite | Con 50 usuarios, 65 % de las solicitudes rechazadas |
| Con dirección propia por usuario, 200 usuarios | p95 40 ms, sin errores |

## Requisitos

| ID | Requisito |
| --- | --- |
| RQ-36-01 | Todo listado paginado ordena con un criterio único: ninguna fila se repite ni se pierde entre páginas |
| RQ-36-02 | El límite de solicitudes se cuenta por sesión; además hay un techo por dirección. El inicio de sesión mantiene su límite de 5 por minuto y dirección |
| RQ-36-03 | Deudas y Cobranzas piden al servidor una página filtrada, con los totales y conteos calculados en PostgreSQL; las reglas de los totales no cambian |
| RQ-36-04 | La caja muestra sus totales sin descargar todos los movimientos; estos se piden por páginas |
| RQ-36-05 | Flete y estiba pide solo los costos pendientes, ya nombrados, y las operaciones por páginas; se puede seguir eligiendo una operación antigua |
| RQ-36-06 | Los gráficos de reportes piden las filas de 100 en 100 |
| RQ-36-08 | El ranking de proveedores o compradores de Reportes se suma en el servidor (`GET /reports/rows?report=party`, ordenado por kilos): la app pide solo los primeros y ya no descarga todas las operaciones del período para calcularlo. «Ventas por cliente» sigue necesitando cada venta (T3614) |
| RQ-36-09 | «Ventas por cliente» pide al servidor una página de ventas ya filtrada (estado y nombre del cliente), ordenada de la más reciente a la más antigua, con los conteos de cada filtro y los totales de lo filtrado (`report=client-list`). La app no descarga todas las ventas del período |
| RQ-36-07 | Varios negocios trabajando a la vez no ven ni alteran datos ajenos, y las escrituras concurrentes sobre el mismo registro no duplican efectos |

## Criterios de aceptación

**Escenario: muchas cuentas con la misma fecha**
- **Dadas** cientos de cuentas creadas en el mismo instante
- **Cuando** se recorren todas las páginas
- **Entonces** cada cuenta aparece exactamente una vez.

**Escenario: red compartida**
- **Dadas** 50 tablets detrás de una dirección
- **Cuando** trabajan a la vez
- **Entonces** ninguna se rechaza por el consumo de las demás, mientras no se supere el techo por dirección.

**Escenario: volumen**
- **Dado** un negocio con 300 compras y 600 cuentas
- **Cuando** se abren Deudas, Cobranzas y Flete y estiba
- **Entonces** cargan con menos de 15 solicitudes cada una.

**Escenario: dos negocios a la vez**
- **Cuando** registran ventas, pesajes y pagos al mismo tiempo
- **Entonces** los totales de cada uno solo incluyen lo suyo y los identificadores ajenos responden `404`.

## Fuera de alcance

- Redis u otro almacén compartido: no se demostró la necesidad a esta escala (ver la auditoría).
- Balanceador y despliegue de producción.
- Cambiar la descarga completa de catálogos que la captura sin conexión necesita.

## Ranking de contrapartes en el servidor — 9 de diciembre de 2026

La auditoría dejó abierto que los gráficos de reportes descargan todas las filas del período (T3614). Se resuelve la parte más cara: el ranking de proveedores o compradores se calculaba sumando cada operación en la app.

- `GET /reports/rows` acepta `report=party`: una fila por proveedor o comprador, con operaciones, sacos, kilos y saldo pendiente, ordenada por kilos descendentes y luego por nombre. Se pagina como las demás (`limit` hasta 100).
- Compatible: el valor es nuevo; las APK anteriores no lo usan y siguen funcionando. Sin migraciones.
- La app pide los 4 primeros y calcula el mismo texto de siempre. Las compras ya no descargan el detalle.
- **Sigue abierto:** «Ventas por cliente» lista cada venta con filtros y búsqueda, así que en ventas la app todavía pide el detalle completo, de 100 en 100.

**Escenario: ranking sin descargar el detalle**
- **Dadas** compras de varios proveedores en el período
- **Cuando** se pide `report=party`
- **Entonces** cada proveedor aparece una vez, con la suma de sus operaciones, y los de otro negocio no aparecen.

## «Ventas por cliente» por páginas — 10 de diciembre de 2026

Era lo que faltaba de T3614: la pantalla descargaba todas las ventas del período para filtrarlas y sumarlas en la app.

- `GET /reports/rows` acepta `report=client-list`, con `search` (hasta 120 caracteres, sin distinguir mayúsculas) y `state` (`all`, `collected`, `credit`).
- Devuelve la página pedida, el total filtrado, los conteos del período por estado y la suma de sacos e importe de lo filtrado, calculados en PostgreSQL.
- La app muestra 20 ventas y ofrece «Ver más». Se mantienen los textos, los filtros y la ficha de cada venta.
- Compatible: `report=detail` sigue igual para las APK anteriores y la tabla de detalle. Sin migraciones.

**Escenario: buscar entre muchas ventas**
- **Dadas** más de 20 ventas en el período
- **Cuando** se busca un cliente o se filtra por «Crédito»
- **Entonces** los totales cuentan todas las coincidencias, aunque solo se vean las primeras 20.


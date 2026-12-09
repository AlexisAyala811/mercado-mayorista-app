# Componentes arquitectónicos

> **Proyecto:** Gestión comercial mayorista de papa · **Entregable:** 1 · **Versión:** 2.1 · **Actualización:** 1 de diciembre de 2026

Este documento es la referencia única de los módulos del sistema (ADR-04). Las demás vistas enlazan aquí en lugar de repetir la tabla.

## Módulos de negocio

| # | Módulo | Responsabilidad | Historias | Requisitos | Carpetas en `backend/src` |
| --- | --- | --- | --- | --- | --- |
| 1 | Identidad y acceso | Sesión, Encargados y reemplazos; administración de comerciantes y soporte (spec 023, ADR-07) | HU07, HU12 | RF01, RF02, RF28 | `identity` |
| 2 | Recepción y compras | Pesaje saco por saco, cierre y liquidación al proveedor | HU01, HU02 | RF05–RF07, RF06A, RF06B, RF14 | `reception`, `purchase` |
| 3 | Ventas y despachos | Venta, despacho, anulación y devoluciones comerciales | HU03 | RF10, RF11, RF13 | `sales` |
| 4 | Cuentas y caja | Cuotas, abonos, pagos, cobros, caja y avisos de vencimiento | HU04, HU08, HU14 | RF13–RF16 | `accounts` |
| 5 | Costos logísticos | Registro y liquidación de flete y estiba | HU09 | RF15 | `freight`, `stowage` |
| 6 | Documentos | Comprobantes PDF y estado de cuenta del comprador | HU10, HU16 | RF12, RF27 | `receipts` |
| 7 | Mensajería | Envío manual por WhatsApp o correo y registro de cada intento | HU14, HU15, HU16 | RF23, RF25, RF26 | `messaging` |
| 8 | Reportes y analítica | Reportes, historial, tendencias y predicción | HU06, HU11 | RF17–RF20, RF24 | `reports`, `analytics` |

## Responsabilidades transversales

| Responsabilidad | Función | Historias y requisitos | Ubicación |
| --- | --- | --- | --- |
| Auditoría | Registrar usuario, fecha, acción y motivo de cada cambio | HU13; RF22 | `audit` |
| Referencias comerciales | Proveedores, compradores, variedades, calidades, procedencias, transportistas y vehículos, administrados desde los formularios de cada operación | RF03, RF04 | `catalog`, `logistics` |
| Sincronización | Cola cifrada en la tablet y consulta del resultado de una operación por su UUID | HU05; RF21 | Cliente Android; `operations` en la API |

`health` (estado del servicio) es infraestructura y no un módulo de negocio. `inventory` solo conserva rutas antiguas que responden `410 Gone` tras el retiro del control de existencias (ADR-01).

## Relaciones entre módulos

Esta tabla es la lista de dependencias que el código tiene realmente. La prueba [`architecture.spec.ts`](../../backend/src/platform/architecture/architecture.spec.ts) la compara con las importaciones de `backend/src` y falla si el código añade, o deja de tener, una dependencia entre módulos de negocio (ADR-08). Una dependencia nueva exige actualizar la prueba y esta tabla en el mismo cambio.

| Origen | Destino | Propósito | Mecanismo |
| --- | --- | --- | --- |
| Aplicación Android | Identidad y acceso | Autenticar y ejecutar operaciones protegidas | HTTPS/JSON, token de sesión |
| Recepción y compras | Cuentas y caja | Crear la cuenta por pagar o la salida de caja de la liquidación | Misma transacción PostgreSQL |
| Recepción y compras | Costos logísticos | Registrar el flete pendiente de la compra | Misma transacción |
| Recepción y compras | Referencias comerciales | Resolver el vehículo y su transportista | Lectura en el proceso |
| Ventas y despachos | Cuentas y caja | Crear la cuenta por cobrar o el ingreso de caja; aplicar devoluciones | Misma transacción |
| Ventas y despachos | Costos logísticos | Registrar el flete pendiente de la venta | Misma transacción |
| Ventas y despachos | Documentos | Pedir el comprobante de una devolución una vez confirmada | Llamada en el proceso, después de la transacción |
| Costos logísticos (flete) | Cuentas y caja | Registrar la salida de caja de cada liquidación | Misma transacción |
| Costos logísticos (estiba) | Cuentas y caja | Registrar la salida de caja de cada liquidación | Misma transacción |
| Costos logísticos (estiba) | Recepción y compras, Ventas | Comprobar la operación de origen de un registro de estiba | Lectura en el proceso |
| Documentos | Recepción y compras, Ventas, Cuentas y caja | Leer importes confirmados para comprobantes y estados de cuenta | Lectura dentro del proceso |
| Mensajería | Reportes y analítica | Obtener los avisos de cuentas vencidas o por vencer | Llamada en el proceso |
| Reportes y analítica | Todos los módulos operativos | Consultar hechos confirmados | SQL de lectura por negocio, sin importar sus servicios |
| Todos los módulos | Identidad, Auditoría, Referencias | Guardas de sesión y rol, registro de cada hecho, proveedores y compradores | Misma transacción (auditoría) |

El archivo de un documento **no** pasa de Documentos a Mensajería dentro del servidor: la app lo descarga y abre WhatsApp o el correo, y Mensajería solo registra el intento. Documentos **genera** archivos y Mensajería **los envía**; Mensajería no calcula importes. Las colaboraciones ocurren dentro de un único proceso NestJS: no son llamadas de red entre servicios.

### Dependencias derivadas del código

El diagrama muestra solo las dependencias entre módulos de negocio, más las referencias comerciales de transportistas y vehículos. Todos los módulos dependen además de Identidad (guardas), Auditoría y el núcleo común.

```mermaid
flowchart LR
    subgraph Operativos["Operativos"]
        recepcion["Recepción"]
        compras["Compras"]
        ventas["Ventas"]
    end
    subgraph Financieros["Financieros"]
        cuentas["Cuentas y caja"]
        flete["Flete"]
        estiba["Estiba"]
    end
    subgraph Informacion["Información"]
        documentos["Documentos"]
        mensajeria["Mensajería"]
        reportes["Reportes"]
        analitica["Analítica"]
    end
    transporte["Transportistas y vehículos"]

    compras --> recepcion
    compras --> cuentas
    compras --> flete
    compras --> transporte
    recepcion --> transporte
    ventas --> cuentas
    ventas --> flete
    ventas --> transporte
    ventas <--> documentos
    documentos --> compras
    documentos --> recepcion
    documentos --> cuentas
    flete --> cuentas
    estiba --> cuentas
    estiba --> compras
    estiba --> ventas
    mensajeria --> reportes
    analitica --> reportes
```

La flecha doble entre Ventas y Documentos es uno de los dos ciclos aceptados (ADR-08): Documentos lee las ventas, y Ventas le pide el comprobante de una devolución. El otro es Identidad ↔ Auditoría: las guardas registran las denegaciones y los endpoints de auditoría usan las guardas.

## Diagrama

![Componentes de la API Mercado](../../img/nivel3-componentes.png)

Fuente editable: [nivel3-componentes.svg](../../img/fuentes-svg/nivel3-componentes.svg). El detalle de cada componente está en el [C4 nivel 3](../04-modelo-c4/Nivel3-Diagrama-de-Componentes.md).

## Límites actuales

Algunos servicios usan directamente entidades de otros módulos dentro de una transacción (por ejemplo, Ventas crea la cuenta por cobrar). Es una decisión consciente para garantizar atomicidad; la evolución hacia interfaces públicas por módulo se describe en el [enfoque arquitectónico](enfoque-arquitectonico.md).

Los conceptos que varios módulos comparten (`CalculationBasis`, `PaymentMode`, `formatMoney`) viven en el núcleo común `platform/common/domain` y no en la entidad de un módulo, para que un módulo no dependa de otro solo por reutilizarlos (ADR-08). El código del inventario retirado queda aislado en `retired/`: ningún módulo vivo lo importa.

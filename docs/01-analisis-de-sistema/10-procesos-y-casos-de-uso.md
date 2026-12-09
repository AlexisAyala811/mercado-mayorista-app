# Procesos, casos de uso y flujos

> **Proyecto:** Gestión comercial mayorista de papa · **Entregable:** 1 · **Versión:** 1.0 · **Actualización:** 1 de diciembre de 2026

Este documento describe los procesos de negocio que el sistema soporta, sus actores y excepciones, y los modela con diagramas UML. Todo lo que aquí se describe está contrastado con el código del backend y de la app; los diagramas no añaden funcionalidades. Las reglas que gobiernan cada flujo están en [reglas de negocio](11-reglas-de-negocio.md) y el vínculo con requisitos y pruebas, en la [matriz de trazabilidad](09-matriz-de-trazabilidad.md).

Los diagramas usan Mermaid, que GitHub dibuja directamente. Mermaid no tiene un diagrama de casos de uso propio: el de la sección 3 es un diagrama de flujo que imita la notación UML (actores y elipses). Los de actividad usan diagramas de flujo con carriles, y los de secuencia usan la notación nativa.

## 1. Actores y módulos

| Actor | Qué hace | Detalle |
| --- | --- | --- |
| Mayorista | Opera y supervisa todo su negocio | [Actores y permisos](01-actores.md) |
| Encargado | Registra pesajes, compras y ventas durante un reemplazo vigente | Mismo documento |
| Administrador | Da de alta comerciantes y atiende sus cuentas, sin ver operaciones | Mismo documento y [spec 023](../../specs/023-administrador-comerciantes/spec.md) |
| Proveedor, comprador, transportista, estibadores | Participan en las operaciones como datos; no tienen cuenta | Mismo documento |

Los ocho módulos y las responsabilidades transversales están en [componentes arquitectónicos](../02-arquitectura-software/componentes-arquitectonicos.md). Los casos de uso de abajo se agrupan por esos módulos.

## 2. Proceso actual y proceso soportado

### Proceso actual (hipótesis de la propuesta)

La propuesta describe el trabajo actual con cuadernos. **Es una hipótesis del equipo: no hay observación en campo registrada** (ver [CL-RQ01](../sdd/aclaraciones-requisitos-2026-12-01.md)). Por eso este diagrama se limita a lo que la propuesta afirma y no detalla pasos que nadie haya observado.

```mermaid
flowchart TD
    A([Llega un cargamento o se concreta una venta]) --> B[Anotar pesos, precios, estiba, vehículos y pagos en cuadernos]
    B --> C{Una operación puede quedar repartida entre varias hojas}
    C --> D[Para saber cuánto debe pagar o cobrar, buscar hoja por hoja]
    D --> E[Conciliar los datos a mano]
    E --> F([Posibles errores, duplicidades y cobros o pagos tardíos])
```

### Proceso soportado por el sistema

| ID | Proceso | Módulo | Actores | Casos de uso | Requisitos |
| --- | --- | --- | --- | --- | --- |
| PR01 | Alta y soporte de comerciantes | Identidad y acceso | Administrador | CU01, CU02 | RF28 |
| PR02 | Acceso y delegación al Encargado | Identidad y acceso | Mayorista, Encargado | CU03–CU06 | RF01, RF02 |
| PR03 | Recepción y pesaje del cargamento | Recepción y compras | Mayorista, Encargado | CU08–CU10 | RF05–RF06B |
| PR04 | Liquidación de la compra al proveedor | Recepción y compras; Cuentas y caja | Mayorista, Encargado | CU11, CU12 | RF07, RF14 |
| PR05 | Venta y despacho al comprador | Ventas y despachos; Cuentas y caja | Mayorista, Encargado | CU13–CU15 | RF10, RF11, RF13 |
| PR06 | Cobros, pagos y caja | Cuentas y caja | Mayorista | CU16–CU18 | RF13–RF16 |
| PR07 | Flete y estiba | Costos logísticos | Mayorista | CU19, CU20 | RF15 |
| PR08 | Documentos y envío manual | Documentos; Mensajería | Mayorista | CU21–CU23 | RF12, RF23, RF25–RF27 |
| PR09 | Captura sin conexión y sincronización | Transversal | Mayorista, Encargado | CU27 | RF21 |
| PR10 | Consulta, reportes y analítica | Reportes y analítica | Mayorista | CU24, CU25 | RF17–RF20, RF24 |
| PR11 | Auditoría | Transversal | Mayorista | CU26 | RF22 |

## 3. Casos de uso

```mermaid
flowchart LR
    adm(["Administrador"])
    may(["Mayorista"])
    enc(["Encargado"])

    subgraph ID["Identidad y acceso"]
        CU01(["CU01 Dar de alta un comerciante"])
        CU02(["CU02 Suspender, reactivar y dar soporte"])
        CU03(["CU03 Iniciar y cerrar sesión"])
        CU04(["CU04 Cambiar la propia contraseña"])
        CU05(["CU05 Administrar Encargados"])
        CU06(["CU06 Autorizar o revocar un reemplazo"])
    end
    subgraph RC["Recepción y compras"]
        CU07(["CU07 Administrar referencias comerciales"])
        CU08(["CU08 Registrar una recepción"])
        CU09(["CU09 Pesar sacos y cerrar el pesaje"])
        CU10(["CU10 Corregir un saco tras el cierre"])
        CU11(["CU11 Liquidar una compra"])
        CU12(["CU12 Anular una recepción o compra"])
    end
    subgraph VD["Ventas y despachos"]
        CU13(["CU13 Registrar una venta y despacho"])
        CU14(["CU14 Anular una venta"])
        CU15(["CU15 Registrar una devolución comercial"])
    end
    subgraph CC["Cuentas y caja"]
        CU16(["CU16 Registrar un pago o cobro"])
        CU17(["CU17 Revertir un abono"])
        CU18(["CU18 Consultar cuentas, caja y avisos"])
    end
    subgraph LG["Costos logísticos"]
        CU19(["CU19 Registrar y liquidar flete"])
        CU20(["CU20 Registrar y liquidar estiba"])
    end
    subgraph DM["Documentos y Mensajería"]
        CU21(["CU21 Generar comprobantes"])
        CU22(["CU22 Generar estado de cuenta"])
        CU23(["CU23 Enviar un documento"])
    end
    subgraph RA["Reportes, auditoría y sincronización"]
        CU24(["CU24 Consultar historial y reportes"])
        CU25(["CU25 Consultar tendencias y estimaciones"])
        CU26(["CU26 Consultar auditoría"])
        CU27(["CU27 Capturar sin conexión y sincronizar"])
    end

    adm --- CU01
    adm --- CU02
    adm --- CU03
    adm --- CU04
    may --- CU03
    may --- CU04
    may --- CU05
    may --- CU06
    may --- CU07
    may --- CU08
    may --- CU09
    may --- CU10
    may --- CU11
    may --- CU12
    may --- CU13
    may --- CU14
    may --- CU15
    may --- CU16
    may --- CU17
    may --- CU18
    may --- CU19
    may --- CU20
    may --- CU21
    may --- CU22
    may --- CU23
    may --- CU24
    may --- CU25
    may --- CU26
    may --- CU27
    enc --- CU03
    enc --- CU04
    enc --- CU08
    enc --- CU09
    enc --- CU11
    enc --- CU13
    enc --- CU27

    CU23 -.->|incluye| CU21
    CU23 -.->|incluye| CU22
    CU13 -.->|incluye| CU27
    CU09 -.->|incluye| CU27
```

El Encargado también **selecciona** proveedores, compradores, variedades, calidades, procedencias, transportistas y vehículos al registrar (lectura de CU07), pero no los crea ni los edita. Solo puede actuar mientras tiene un reemplazo vigente (CU06).

### Descripción de los casos de uso

| ID | Caso de uso | Flujo principal | Excepciones principales |
| --- | --- | --- | --- |
| CU01 | Dar de alta un comerciante | El Administrador indica negocio y Mayorista con una contraseña temporal; el sistema crea ambos | Nombre de usuario ya registrado (`409 username-taken`) |
| CU02 | Suspender, reactivar y dar soporte | El Administrador indica un motivo y suspende, reactiva, restablece la contraseña del Mayorista o cierra sus sesiones | Comerciante ya suspendido o ya activo (`409`); `403` en toda ruta de operaciones; la acción queda auditada en el comerciante y en la plataforma |
| CU03 | Iniciar y cerrar sesión | Credenciales válidas abren una sesión con token opaco; cerrar sesión lo revoca | Credenciales inválidas; sexto intento en un minuto responde `429`; Encargado sin reemplazo vigente no puede iniciar sesión; contraseña temporal obliga a crear la propia (`403 password-change-required`) |
| CU04 | Cambiar la propia contraseña | El usuario indica la nueva contraseña | Contraseña no válida |
| CU05 | Administrar Encargados | El Mayorista crea un Encargado, le asigna contraseña o lo desactiva | Encargado de otro negocio (`404`) |
| CU06 | Autorizar o revocar un reemplazo | El Mayorista fija inicio y fin (máximo 24 horas) para un Encargado; puede revocarlo antes; al revocar se cierran las sesiones del Encargado | Más de 24 horas; fin anterior al inicio; superposición con otro reemplazo |
| CU07 | Administrar referencias comerciales | El Mayorista crea, edita o desactiva proveedores, compradores, variedades, calidades, procedencias, transportistas y vehículos | El Encargado solo las lee: crear, editar o desactivar responde `403` |
| CU08 | Registrar una recepción | Se indica proveedor, vehículo, conductor y variedades esperadas; la recepción queda en borrador | Proveedor, vehículo o variedad no disponible para el negocio; UUID reutilizado con otros datos (`409`) |
| CU09 | Pesar sacos y cerrar el pesaje | Se agrega cada saco con variedad, calidad, procedencia y pesos; se corrigen o retiran sacos; se cierra el pesaje | Peso no positivo o con más de tres decimales; cierre sin sacos vigentes (`422`); versión desactualizada (`409`) |
| CU10 | Corregir un saco tras el cierre | El Mayorista corrige el peso de un saco con motivo | El Encargado recibe `403`; solo se corrige un pesaje cerrado antes de liquidar la compra (`409`) |
| CU11 | Liquidar una compra | Con el pesaje cerrado se indican precio (único o por lote), flete, adelantos, descuentos y forma de pago; el sistema calcula el líquido y registra caja o cuenta por pagar | Pesaje no cerrado o ya liquidado (`409`); recepción cambió (`409 reception-version-conflict`); descuentos superan el bruto (`422`); vencimientos que no suman el líquido (`422`) |
| CU12 | Anular una recepción o compra | El Mayorista indica el motivo; el sistema compensa sin borrar | Pagos vigentes sin revertir; flete ya liquidado; recepción liquidada (se anula por la compra) |
| CU13 | Registrar una venta y despacho | Se indican comprador, destino, líneas, flete y forma de pago; el sistema calcula el total y registra caja o cuenta por cobrar | Comprador o vehículo no disponible; línea repetida; descuentos superan el importe; supera el límite de crédito (`422`), salvo autorización del Mayorista (`403` si la pide el Encargado) |
| CU14 | Anular una venta | El Mayorista indica el motivo; el sistema compensa | Cobros vigentes sin revertir; venta con devoluciones; flete liquidado |
| CU15 | Registrar una devolución comercial | El Mayorista indica líneas, cantidades e importe; el sistema compensa la cuenta o devuelve dinero | Solo el Mayorista; venta no confirmada; supera lo vendido o el importe pendiente |
| CU16 | Registrar un pago o cobro | El Mayorista elige una cuenta e indica el importe; el sistema lo reparte entre las cuotas | Cuenta cerrada; importe mayor al saldo (`422`); cuenta cambió (`409`) |
| CU17 | Revertir un abono | El Mayorista revierte un abono; el sistema restaura el saldo y registra el movimiento contrario | Abono ya revertido; el reverso excede la cuota original |
| CU18 | Consultar cuentas, caja y avisos | El Mayorista ve cuentas con vencimientos, movimientos de caja y avisos de cuentas vencidas o por vencer | `409` si las cuentas cambian durante la consulta |
| CU19 | Registrar y liquidar flete | El flete nace pendiente con la compra o la venta; el Mayorista liquida uno o varios y sale dinero de caja | Registro de flete que ya no está pendiente |
| CU20 | Registrar y liquidar estiba | El Mayorista registra la estiba de un grupo de trabajadores y la liquida | Grupo repetido; operación de origen inexistente; registro ya liquidado |
| CU21 | Generar comprobantes | El Mayorista obtiene el PDF de una compra, venta o devolución confirmada | Operación de otro negocio (`404`, auditado); el Encargado recibe `403` |
| CU22 | Generar estado de cuenta | El Mayorista obtiene el estado de cuenta de un comprador con saldo pendiente, en PDF o imagen | Comprador sin deuda: saldo cero |
| CU23 | Enviar un documento | El Mayorista elige archivo y destinatario, la app abre WhatsApp o el correo y el sistema registra el intento | Formato no permitido o más de 20 MiB (`422`); intento que ya terminó (`409`); no se afirma entrega |
| CU24 | Consultar historial y reportes | El Mayorista filtra por fecha o participante y consulta compras, pesajes, ventas, despachos y reportes | Rango de fechas invertido (`422`); el Encargado recibe `403` |
| CU25 | Consultar tendencias y estimaciones | El Mayorista ve series de precios; la estimación se habilita solo al cumplir CL-08 | Datos insuficientes: se muestran las condiciones que faltan |
| CU26 | Consultar auditoría | El Mayorista ve quién registró, corrigió o anuló y su motivo | El Encargado recibe `403` |
| CU27 | Capturar sin conexión y sincronizar | La app guarda la operación en una cola cifrada y la envía al recuperar la conexión, sin duplicar | Cinco envíos sin respuesta: pide comprobar el resultado central; respuesta `401`, `403` o `409` (UUID con otros datos, reemplazo vencido): revisión; otro rechazo de reglas: rechazada |

## 4. Diagramas de actividad

### 4.1 Recepción, pesaje y liquidación de la compra (PR03 y PR04)

```mermaid
flowchart TD
    subgraph Usuario["Mayorista o Encargado con reemplazo"]
        A([Llega el cargamento]) --> B[Registrar la recepción]
        B --> C[Pesar cada saco con variedad, calidad y procedencia]
        C --> D{¿Hay que corregir un saco?}
        D -- Sí, antes del cierre --> C
        D -- No --> E[Cerrar el pesaje]
        I[Indicar precio, flete, adelantos, descuentos y forma de pago]
    end
    subgraph Sistema["Sistema"]
        E --> F{¿Hay al menos un saco vigente?}
        F -- No --> F1[/Rechazar: 422/]
        F -- Sí --> G[Recepción pesada]
        I --> J{¿Pesaje cerrado, sin liquidar y misma versión?}
        J -- No --> J1[/Rechazar: 409/]
        J -- Sí --> K[Calcular bruto, flete y líquido]
        K --> L{¿Líquido negativo o vencimientos mal repartidos?}
        L -- Sí --> L1[/Rechazar: 422/]
        L -- No --> M{¿Hay flete?}
        M -- Sí --> M1[Registrar flete pendiente]
        M -- No --> N
        M1 --> N{¿Forma de pago?}
        N -- Contado --> O[Registrar salida de caja]
        N -- Crédito --> P[Crear cuenta por pagar con cuotas]
        O --> Q[Marcar recepción liquidada y auditar]
        P --> Q
    end
    G --> I
    Q --> R([Compra confirmada])
    subgraph Mayorista["Solo Mayorista"]
        R --> S{¿Se equivocó?}
        S -- Sí --> T[Revertir pagos y anular la compra con motivo]
        T --> U([Compra anulada con compensación])
    end
```

### 4.2 Venta y despacho (PR05)

```mermaid
flowchart TD
    A([Se concreta una venta]) --> B[Indicar comprador, destino, líneas, flete y forma de pago]
    B --> C{¿Ya existe una venta con ese UUID?}
    C -- Sí, mismos datos --> C1([Devolver la venta original])
    C -- Sí, otros datos --> C2[/Rechazar: 409 operation-id-conflict/]
    C -- No --> D{¿Comprador y vehículo disponibles, líneas válidas y sin repetir?}
    D -- No --> D1[/Rechazar: 404 o 422/]
    D -- Sí --> E[Calcular subtotales, flete y total]
    E --> F{¿Descuentos mayores al importe?}
    F -- Sí --> F1[/Rechazar: 422/]
    F -- No --> G{¿Crédito: saldo abierto más el total supera el límite del comprador?}
    G -- No --> J
    G -- Sí --> H{¿El Mayorista autorizó exceder el límite?}
    H -- No --> H1[/Rechazar: 422/]
    H -- Sí, pide el Encargado --> H2[/Rechazar: 403/]
    H -- Sí, pide el Mayorista --> I[Anotar la autorización en la auditoría]
    I --> J[Guardar venta y líneas]
    J --> K{¿Hay flete?}
    K -- Sí --> K1[Registrar flete pendiente]
    K -- No --> L
    K1 --> L{¿Forma de pago?}
    L -- Contado --> M[Registrar ingreso de caja]
    L -- Crédito --> N[Crear cuenta por cobrar con cuotas]
    M --> O([Venta confirmada y auditada])
    N --> O
```

La autorización de exceder el límite de crédito (rama `H`) es una regla que ya existía en el código y no estaba documentada. Se registra como [RN11](11-reglas-de-negocio.md).

### 4.3 Captura sin conexión y sincronización (PR09)

```mermaid
flowchart TD
    A([El usuario confirma una operación en la tablet]) --> B[Guardar en la cola cifrada con su UUID]
    B --> C{¿Hay conexión?}
    C -- No --> D[Estado pendiente]
    D --> C
    C -- Sí --> E{¿Ya hubo cinco envíos?}
    E -- Sí --> E1[Pedir que se compruebe el resultado central]
    E -- No --> F[Enviar a la API: estado sincronizando]
    F --> G{¿Respuesta?}
    G -- Éxito --> H([Confirmada con su referencia central])
    G -- Falla la red --> D
    G -- 401, 403 o 409, por ejemplo UUID con otros datos o reemplazo vencido --> I[Estado revisión: reenviar con un UUID nuevo, recuperar o descartar]
    G -- Otro rechazo de reglas --> J[Estado rechazada: corregir o descartar]
```

### 4.4 Autorización y uso del reemplazo (PR02)

```mermaid
flowchart TD
    A([El Mayorista decide que el Encargado lo reemplace]) --> B[Indicar inicio y fin del reemplazo]
    B --> C{¿Dura más de 24 horas, termina antes de empezar o se superpone con otro?}
    C -- Sí --> C1[/Rechazar/]
    C -- No --> D[Reemplazo vigente]
    D --> E[El Encargado inicia sesión]
    E --> F{¿Hay un reemplazo vigente y no revocado?}
    F -- No --> F1[/401 y se audita la denegación/]
    F -- Sí --> G[Sesión limitada al fin del reemplazo]
    G --> H[En cada petición la API revalida sesión, rol, negocio y reemplazo]
    H --> I{¿El Mayorista lo revoca o vence?}
    I -- No --> H
    I -- Sí --> J([Se cierran las sesiones del Encargado])
```

## 5. Diagramas de secuencia

### 5.1 Venta a crédito con reintento (CU13 y CU27)

```mermaid
sequenceDiagram
    actor U as Mayorista o Encargado
    participant App as App Android
    participant Cola as Cola cifrada
    participant API as API NestJS
    participant DB as PostgreSQL

    U->>App: Confirmar la venta
    App->>Cola: Guardar con clientOperationId
    App->>API: POST /sales
    API->>DB: Abrir transacción y bloquear por negocio y UUID
    API->>DB: Buscar venta con ese UUID
    alt Ya existe con los mismos datos
        DB-->>API: Venta original
        API-->>App: 201 con la venta original
    else Ya existe con otros datos
        API-->>App: 409 operation-id-conflict
    else No existe
        API->>DB: Validar comprador, líneas y límite de crédito
        API->>DB: Guardar venta, líneas, flete pendiente y cuenta por cobrar con cuotas
        API->>DB: Registrar el evento de auditoría sale.confirmed
        DB-->>API: Confirmar la transacción
        API-->>App: 201 con la venta
    end
    App->>Cola: Marcar como confirmada
    App-->>U: Venta registrada
```

### 5.2 Registro de un abono (CU16)

```mermaid
sequenceDiagram
    actor M as Mayorista
    participant App as App Android
    participant API as API NestJS
    participant DB as PostgreSQL

    M->>App: Indicar cuenta e importe
    App->>API: POST /accounts/{id}/payments con clientOperationId
    API->>DB: Abrir transacción y bloquear por negocio y UUID
    API->>DB: Leer la cuenta del negocio
    alt Cuenta cerrada
        API-->>App: 409 La cuenta no admite pagos
    else Importe mayor al saldo
        API-->>App: 422 El pago supera el saldo pendiente
    else Importe válido
        API->>DB: Repartir el importe entre las cuotas abiertas
        API->>DB: Actualizar saldos y estado de la cuenta
        API->>DB: Registrar el movimiento de caja y la auditoría
        DB-->>API: Confirmar la transacción
        API-->>App: 201 con el abono
    end
```

### 5.3 Envío manual de un documento (CU21 a CU23)

```mermaid
sequenceDiagram
    actor M as Mayorista
    participant App as App Android
    participant API as API NestJS
    participant Ext as WhatsApp o correo

    M->>App: Elegir documento y destinatario
    App->>API: GET /receipts/... o /receipts/buyer-statements/...
    API-->>App: Archivo PDF o imagen
    App->>API: POST /messaging/share-attempts con estado preparado
    API-->>App: Intento registrado
    App->>Ext: Abrir la aplicación externa con el archivo
    alt Se abrió
        App->>API: POST /messaging/share-attempts con estado compartición solicitada
    else No se pudo abrir
        App->>API: POST /messaging/share-attempts con estado fallido
    end
    M->>Ext: Confirmar el envío manualmente
    Note over App,Ext: El sistema nunca confirma entrega ni lectura
```

## 6. Estados de la cola de sincronización

El [diagrama de estados](../03-diseño-de-software/diagramas-de-estados.md) de la cola se añadió el 1 de diciembre de 2026, porque la app tiene estados propios que no estaban descritos.

## 7. Procesos que el sistema no soporta

Quedan fuera por decisión documentada en [problema, objetivos y alcance](00-problema-objetivos-alcance.md): control de existencias, facturación electrónica, GPS, pasarela de pagos, balanzas integradas y envío automático de mensajes.

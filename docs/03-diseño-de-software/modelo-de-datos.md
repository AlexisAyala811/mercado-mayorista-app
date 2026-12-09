# Modelo de datos

> **Proyecto:** Gestión comercial mayorista de papa · **Versión:** 2.1 · **Actualización:** 1 de diciembre de 2026 · **Fuente:** entidades y migraciones de `backend/`

PostgreSQL es la fuente oficial. Las tablas raíz de negocio llevan `business_id` y cada consulta las filtra por él. Cuatro tablas hijas no lo llevan y lo heredan de su padre, por el que se consultan: `account_installments` y `account_payment_allocations` (de `accounts` y `account_payments`), `sale_lines` (de `sales`) y `sale_return_lines` (de `sale_returns`). `sessions` pertenece a un usuario, y `businesses` es el propio negocio. Ver [ADR-09](../01-analisis-de-sistema/07-decisiones-arquitectonicas.md#adr-09--aislamiento-por-negocio-en-la-aplicación). Los importes se guardan en céntimos (`bigint`) y los pesos en kilogramos con tres decimales (`numeric(…, 3)`). Las operaciones que llegan desde la tablet tienen `client_operation_id` único por negocio para la idempotencia.

## Diagrama entidad-relación

Se muestran las tablas y claves principales; se omiten columnas de auditoría (`created_at`, `created_by_user_id`) y textos.

```mermaid
erDiagram
    businesses ||--o{ users : tiene
    users ||--o{ sessions : abre
    users ||--o{ delegations : "recibe (Encargado)"
    users ||--o{ admin_operations : "registra (Administrador)"
    businesses ||--o{ admin_operations : "comerciante afectado"

    providers ||--o{ receptions : entrega
    receptions }o--o{ potato_varieties : "variedades esperadas"
    receptions ||--o{ reception_sacks : contiene
    potato_varieties ||--o{ reception_sacks : clasifica
    commercial_characteristics ||--o{ reception_sacks : "calidad / procedencia"
    receptions ||--o| purchase_settlements : "se liquida en"
    purchase_settlements ||--o{ purchase_settlement_lots : "lotes"
    potato_varieties ||--o{ purchase_settlement_lots : clasifica

    buyers ||--o{ sales : compra
    sales ||--|{ sale_lines : contiene
    potato_varieties ||--o{ sale_lines : clasifica
    commercial_characteristics ||--o{ sale_lines : "calidad / procedencia"
    sales ||--o{ sale_returns : "devoluciones"
    sale_returns ||--|{ sale_return_lines : contiene
    sale_lines ||--o{ sale_return_lines : devuelve

    accounts ||--|{ account_installments : "cuotas"
    accounts ||--o{ account_payments : "abonos y reversos"
    account_payments ||--|{ account_payment_allocations : "se aplica a"
    account_installments ||--o{ account_payment_allocations : recibe

    carriers ||--o{ vehicles : posee
    freight_settlements ||--o{ freight_entries : liquida
    work_groups ||--o{ stowage_entries : trabaja
    stowage_settlements ||--o{ stowage_entries : liquida

    businesses {
        uuid id PK
        enum kind "merchant | platform"
        bool is_active
    }
    users {
        uuid id PK
        uuid business_id FK
        enum role "wholesaler | assistant | admin"
        bool must_change_password
        timestamptz last_login_at
        int failed_login_attempts
    }
    admin_operations {
        uuid client_operation_id PK
        uuid admin_user_id FK
        uuid merchant_business_id FK
        text action
        char fingerprint
        jsonb result
    }
    receptions {
        uuid id PK
        uuid provider_id FK
        uuid vehicle_id FK
        date received_on
        enum state
        int version
    }
    reception_sacks {
        uuid id PK
        uuid reception_id FK
        int sequence
        uuid variety_id FK
        uuid quality_id FK
        uuid origin_id FK
        numeric gross_weight_kg
        numeric tare_kg
        numeric net_weight_kg
        uuid corrected_from_sack_id
    }
    purchase_settlements {
        uuid id PK
        uuid reception_id FK
        enum price_basis "null si tiene lotes"
        bigint unit_price_cents "null si tiene lotes"
        bigint freight_amount_cents
        enum freight_charged_to "provider | wholesaler"
        bigint advances_cents
        bigint discounts_cents
        bigint liquid_amount_cents
        enum payment_mode
        enum state
        int version
    }
    purchase_settlement_lots {
        uuid id PK
        uuid settlement_id FK
        varchar letter
        varchar name
        uuid variety_id FK
        uuid quality_id
        enum price_basis
        bigint unit_price_cents
        int sacks
        numeric net_weight_kg
        bigint amount_cents
    }
    sales {
        uuid id PK
        uuid buyer_id FK
        bigint gross_amount_cents
        bigint discounts_cents
        bigint freight_amount_cents
        bigint total_amount_cents
        enum payment_mode
        enum state
        int version
    }
    accounts {
        uuid id PK
        enum kind "payable | receivable"
        text source_type
        uuid source_id
        text counterparty_type
        uuid counterparty_id
        bigint initial_amount_cents
        bigint balance_cents
        enum state
        int version
    }
```

## Tablas por módulo

| Módulo | Tablas |
| --- | --- |
| Identidad y acceso | `businesses`, `users`, `sessions`, `delegations`, `admin_operations` |
| Recepción y compras | `receptions`, `reception_expected_varieties`, `reception_sacks`, `purchase_settlements`, `purchase_settlement_lots` |
| Ventas y despachos | `sales`, `sale_lines`, `sale_returns`, `sale_return_lines` |
| Cuentas y caja | `accounts`, `account_installments`, `account_payments`, `account_payment_allocations`, `cash_movements` |
| Costos logísticos | `freight_entries`, `freight_settlements`, `work_groups`, `stowage_entries`, `stowage_settlements` |
| Documentos | `receipt_documents` |
| Mensajería | `message_share_attempts` |
| Reportes y analítica | `analytics_evaluations`, `analytics_publications`, `analytics_outcomes` |
| Auditoría | `audit_events` |
| Referencias comerciales | `providers`, `buyers`, `potato_varieties`, `commercial_characteristics`, `carriers`, `vehicles` |
| Histórico sin uso | `inventory_lots`, `inventory_movements`, `inventory_lot_valuations`, `sale_line_costs` (conservadas tras ADR-01) |

## Relaciones polimórficas

Algunas tablas apuntan a operaciones de distinto tipo mediante un par tipo + identificador, sin clave foránea:

| Tabla | Columnas | Valores |
| --- | --- | --- |
| `accounts` | `source_type`, `source_id` | `purchase-settlement`, `sale` |
| `accounts` | `counterparty_type`, `counterparty_id` | `provider`, `buyer` |
| `cash_movements` | `source_type`, `source_id` | compra, venta, abono, devolución, flete, estiba |
| `freight_entries` | `operation_type`, `operation_id` | `purchase`, `sale` |
| `stowage_entries` | `operation_type`, `operation_id` | `purchase`, `sale` |
| `receipt_documents` | `source_type`, `source_id` | `purchase`, `sale`, `sale-return` (comprobantes PDF); `buyer-statement` (PDF) y `buyer-statement-image` (PNG) del estado de cuenta, con `source_id` del comprador |
| `audit_events` | `resource_type`, `resource_id` | cualquier recurso auditado |

La integridad de estas referencias la garantiza el servicio dentro de la transacción.

## Restricciones relevantes

- `(business_id, client_operation_id)` único en cada tabla de operaciones.
- `lower(username)` único en `users`.
- Un solo negocio de plataforma: índice único parcial `uq_businesses_single_platform` sobre `businesses.kind = 'platform'`. Los demás negocios son `merchant` (migración 031, spec 023).
- `users.role` admite `admin` además de `wholesaler` y `assistant`. `must_change_password` obliga a crear la contraseña propia tras una temporal, y `failed_login_attempts` no puede ser negativo.
- `admin_operations` guarda cada acción del Administrador con su `client_operation_id` (clave primaria), una huella de los datos y el resultado: repetirla devuelve el primer resultado y reutilizar el UUID con otros datos se rechaza. Su `merchant_business_id` apunta al comerciante afectado; la tabla no lleva `business_id` propio porque no pertenece a ningún comerciante.
- `token_hash` único en `sessions`; el token en claro nunca se guarda.
- Una cuenta por operación de origen: `(business_id, source_type, source_id)` único en `accounts`.
- `receipt_documents` admite `application/pdf` e `image/png` (migración 028) y conserva cada versión durante el periodo de retención; un trigger impide borrarlas antes.
- Una liquidación de compra tiene un precio único (`price_basis` y `unit_price_cents`) o lotes en `purchase_settlement_lots`, nunca ambos; cada lote es único por `(settlement_id, variety_id, quality_id)` y por letra (migración 029, spec 010). Un lote es una línea de la liquidación, no un lote de inventario.
- `freight_charged_to = 'wholesaler'` solo con flete; el flete pendiente con el transportista se registra igual en ambos casos.
- Las migraciones se aplican de forma explícita (`npm run migration:run`); `synchronize` está desactivado.

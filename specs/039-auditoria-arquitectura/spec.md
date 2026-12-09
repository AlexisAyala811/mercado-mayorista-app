# Especificación 039: Auditoría de arquitectura y pruebas de arquitectura

> Se numeró 031 hasta el 8 de diciembre de 2026. Pasó a 039 al integrar `main`, que usa el 031 para otra spec.

**Estado:** implementada el 1 de diciembre de 2026 a petición del usuario («audita la arquitectura… corrige problemas arquitectónicos reales sin introducir complejidad innecesaria… documenta las decisiones mediante ADR»); pendientes la CI y la fusión · **Fecha:** 1 de diciembre de 2026
**Origen:** la documentación afirmaba capas y relaciones entre componentes que ninguna prueba comprobaba. [Informe de la auditoría](../../docs/sdd/informe-arquitectura-2026-12-01.md).

## Objetivo

Contrastar la arquitectura documentada con el código, corregir el acoplamiento que sobraba y dejar las reglas de dependencia comprobadas por pruebas, sin migrar tecnologías ni añadir dependencias nuevas.

**Trazabilidad:** AC07 (mantenibilidad), DA06 (evolución), AC04 y R05 (aislamiento), [ADR-08, ADR-09 y ADR-10](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md).

## Cambios

| Cambio | Motivo |
| --- | --- |
| `ReceiptsService` deja de inyectar los repositorios de inventario; compras, ventas y documentos dejan de registrar sus entidades | Dependencia muerta con código retirado |
| `CalculationBasis`, `PaymentMode` y `formatMoney` pasan a `platform/common/domain`, con una reexportación en su lugar de origen | Eliminan las dependencias Flete → Compras, Ventas → Compras y Reportes → Documentos, que existían solo por reutilizarlos |
| Pruebas de arquitectura del backend y de la app | Fijan capas, núcleo común, aislamiento del código retirado, lista exacta de dependencias y ciclos aceptados |
| Documentación: modelo de datos (migración 031), C4 niveles 2 y 3, componentes, despliegue y rutas de código | Estaban desactualizados |
| ADR-08, ADR-09 y ADR-10 | Registran las decisiones |

## Fuera de alcance

- Migrar a otra base, a Redis, a microservicios o a una herramienta de fronteras: ninguna se justifica hoy (ADR-08, ADR-09, ADR-10).
- Eliminar los ciclos Ventas ↔ Documentos e Identidad ↔ Auditoría: son deliberados y quedan fijados por la prueba.
- Cambiar tablas, migraciones, rutas HTTP o el comportamiento de la app.

## Criterios de aceptación

**Escenario: una dependencia nueva entre componentes**
- **Dado** un módulo de negocio que importa otro módulo que la lista de dependencias no admite
- **Cuando** se ejecutan las pruebas unitarias del backend
- **Entonces** la prueba de arquitectura falla y nombra la dependencia

**Escenario: el código retirado vuelve a acoplarse**
- **Dado** un módulo vivo que importa algo de `retired/`
- **Cuando** se ejecutan las pruebas unitarias
- **Entonces** la prueba falla, salvo en los cinco archivos que registran sus tablas o sus rutas

**Escenario: el dominio de la app importa la plataforma**
- **Dado** un archivo de `app/src/domain` que importa React Native, Expo o una capa superior
- **Cuando** se ejecutan las pruebas de la app
- **Entonces** la prueba de capas falla

**Escenario: sin cambio de comportamiento**
- **Dado** el backend tras los cambios
- **Cuando** se ejecutan las pruebas unitarias y las e2e en PostgreSQL 17
- **Entonces** todas pasan y el contrato HTTP no cambia.

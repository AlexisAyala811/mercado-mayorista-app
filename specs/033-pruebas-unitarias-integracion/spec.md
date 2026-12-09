# Especificación 033: Pruebas unitarias y de integración

**Estado:** implementada el 2 de diciembre de 2026 a petición del usuario («con el criterio 5», pruebas unitarias e integración); pendientes la CI y la fusión · **Fecha:** 2 de diciembre de 2026
**Origen:** rúbrica del curso, criterio 5 · [Informe de pruebas](../../docs/sdd/informe-pruebas-2026-12-02.md)

## Objetivo

Medir qué protegen realmente las pruebas unitarias y las de integración, cubrir los vacíos en seguridad, dinero y documentos, corregir los defectos que esas pruebas revelen y fijar un mínimo de cobertura.

**Trazabilidad:** principio 8 de la [constitución](../../.specify/memory/constitution.md); HU07, HU10, HU12 y HU16; RF01–RF04, RF17 y RF27; [spec 020](../020-jest-backend/spec.md) (Jest).

## Qué se considera cada nivel

| Nivel | Qué prueba | Dónde |
| --- | --- | --- |
| Unitaria | Una regla o un servicio, con sus dependencias simuladas | `backend/src/**/*.spec.ts`, `app/tests/` |
| Integración | La API real por HTTP contra PostgreSQL 17, sin simular la base | `backend/test/*.e2e-spec.ts` |
| De extremo a extremo | La app como la usa una persona | `app/e2e/` (criterio 6, [spec 015](../015-app-e2e/spec.md)) |

## Defectos que corrige

1. **Un cambio vacío se aceptaba.** `PATCH` con `{}` sobre proveedores, compradores, variedades, transportistas y vehículos respondía `200`, registraba en la auditoría un cambio que no existía e invalidaba la caché. El servicio pretendía responder `400`, pero comprobaba las claves del DTO, y la clase compilada declara todos los campos opcionales.
2. **Borrar el teléfono de un comprador en la venta no lo borraba.** La app omitía el campo vacío, así que enviaba un cambio vacío.

## Criterios de aceptación

**Escenario: cambio vacío**
- **Dado** un Mayorista autenticado
- **Cuando** envía un cambio sin ningún campo a una referencia
- **Entonces** recibe `400`, y no se escribe auditoría ni se altera el registro.

**Escenario: borrar el teléfono**
- **Dado** un comprador con teléfono en la hoja de venta
- **Cuando** el Mayorista lo borra y guarda la venta
- **Entonces** la app envía el teléfono vacío y el servidor lo deja sin teléfono.

**Escenario: quitar acceso cierra sesiones**
- **Dado** un Encargado con sesión abierta
- **Cuando** el Mayorista restablece su contraseña, revoca su reemplazo o lo da de baja
- **Entonces** la sesión deja de servir.

**Escenario: la cobertura retrocede**
- **Dado** un cambio que baja la cobertura por debajo del mínimo
- **Cuando** la CI ejecuta las pruebas con cobertura
- **Entonces** falla.

## Fuera de alcance

- Pruebas de extremo a extremo (criterio 6) y de carga (criterio 13).
- Completar la analítica predictiva (spec 007).

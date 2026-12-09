# Plan 016: Segunda instancia del backend

**Especificación:** [spec 016](spec.md) · **Plan escrito el 1 de diciembre de 2026** a partir de lo implementado el 17 de noviembre de 2026.

## Enfoque

No se cambia código de la API: se comprueba que ya escala horizontalmente y se mide. Dos procesos de la misma API (puertos 3101 y 3102) atienden la misma base detrás de un balanceador de prueba.

| Pieza | Archivo | Papel |
| --- | --- | --- |
| Balanceador | `backend/test/load/balanceador.mjs` | Reparto por turnos; reenvía `X-Forwarded-For`; `GET /__balanceador` cuenta las solicitudes por instancia. Solo para medir en un equipo |
| Prueba de carga | `backend/test/load/consultas.k6.js` | 40 usuarios; la opción `PAUSA=0` quita las pausas para hallar la capacidad máxima |
| Base | La de la [spec 014](../014-database-volume/spec.md) | 24 012 recepciones y 184 092 sacos |

La API arranca con `TRUST_PROXY=loopback` para que el límite de solicitudes vea la dirección real del cliente detrás del balanceador.

## Por qué escala

La API no guarda estado oficial en memoria: las sesiones están en PostgreSQL, la idempotencia usa restricciones únicas de la base y los comprobantes se guardan en la base. El estado en memoria que sí existe (caché de catálogos y límite de solicitudes) se registra en el [ADR-10](../../docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md).

## Pruebas y verificación

Medición con una y con dos instancias, con y sin pausas. Resultado: 553 y 1019 solicitudes por segundo, p95 de 102 y 68 ms. Evidencia: [verificación del 17 de noviembre de 2026](../../docs/sdd/verificacion-segunda-instancia-2026-11-17.md).

## Riesgos

| Riesgo | Tratamiento |
| --- | --- |
| Un solo equipo comparte CPU entre k6, la base y las dos instancias | Se declara en la verificación; la mejora real en servidores separados puede ser mayor o menor |
| El límite de solicitudes y la caché no se comparten entre instancias | ADR-10; tarea T1604 si se despliega más de una instancia |

## Alternativas descartadas

- **Redis compartido desde ya.** Añade un servicio y un costo para un riesgo que con una instancia no existe (ADR-10).

## Cambios durante la implementación

- Ninguno. El balanceador de producción (T1605) depende del entorno `production`, que no existe.

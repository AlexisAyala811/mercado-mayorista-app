# Especificación 041: límite de ingreso común a las instancias

**Estado:** pedida por el usuario el 10 de diciembre de 2026 («Sí, corregirlo»). **Relacionada:** [spec 036](../036-escalabilidad/spec.md) (RQ-36-02), [spec 040](../040-render-pago/spec.md) y [spec 016](../016-second-instance/spec.md).

## Problema

El inicio de sesión y el cambio de contraseña admiten 5 intentos por minuto y dirección. Con dos instancias, cada una contaba por separado: en producción, de 12 intentos seguidos, el primer `429` llegó en el noveno ([spec 001](../001-authentication-and-authorisation/tasks.md)).

## Requisitos

| Id | Requisito |
| --- | --- |
| RQ-41-01 | El límite de 5 por minuto y dirección del inicio de sesión y del cambio de contraseña es uno solo para todas las instancias; superado, se responde `429` durante un minuto |
| RQ-41-02 | El contador vive en PostgreSQL y no guarda la dirección en claro; las filas vencidas se borran |
| RQ-41-03 | Los demás límites siguen en la memoria de cada instancia, sin una escritura por solicitud |

## Escenario

- **Dadas** dos instancias de la API sobre la misma base
- **Cuando** una dirección reparte 7 intentos de ingreso entre las dos
- **Entonces** los 5 primeros se evalúan y los 2 últimos reciben `429`.

## Fuera de alcance

La caché de catálogos y el límite ordinario siguen por instancia (T1604).

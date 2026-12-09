# Especificación 038: Dominio, DNS y CDN

**Estado:** parte de código implementada y probada en local el 3 de diciembre de 2026; sin dominio propio ni despliegue ([tareas](tasks.md) T3807–T3811). Pedida por el usuario («criterio 10») · **Fecha:** 3 de diciembre de 2026
**Origen:** rúbrica del curso, criterio 10

## Objetivo

Que MAÑAY responda en un dominio propio con DNS y HTTPS correctos, que la CDN guarde solo lo público y que ponerla delante no debilite los límites de acceso ni exponga datos de un negocio.

**Trazabilidad:** AC02 y AC04 de los [atributos de calidad](../../docs/01-analisis-de-sistema/04-atributos-de-calidad.md); specs [018](../018-despliegue-supabase-render/spec.md) y [036](../036-escalabilidad/spec.md); spec 029 (página de inicio, en `main`).

## Línea base medida en producción

Solo lecturas contra `https://manay-api.onrender.com`, desde Lima, el 3 de diciembre de 2026 (`main` desplegado).

| ID | Hallazgo | Medida |
| --- | --- | --- |
| H-38-01 | No hay dominio propio | Solo el subdominio `manay-api.onrender.com` |
| H-38-02 | La CDN no guarda nada | `cf-cache-status: DYNAMIC` en 5 de 5 pedidos de la foto de portada (249 KB, `public, max-age=86400`). Render solo ofrece [caché en el borde](https://render.com/docs/web-service-caching) en planes de pago |
| H-38-03 | Respuestas de la API sin `Cache-Control` | `401` de catálogo y `health/live` sin la cabecera |
| H-38-04 | El límite por dirección no siempre sigue al cliente (intermitente) | Con una sola dirección de salida, los contadores `x-ratelimit-remaining` se repartieron entre dos cuentas (95, 89, 94, 88…). Unos 15 minutos después, 40 pedidos seguidos consumieron una sola |
| H-38-05 | Primera respuesta tras inactividad | 42,8 s; en caliente, 0,21 a 0,38 s |

Correcto: HTTP redirige a HTTPS (`301`), TLS 1.0 y 1.1 rechazados, HSTS de un año, certificado de Google Trust Services vigente hasta el 17 de febrero de 2027, compresión Brotli y la portada con CSP estricta. No hay registros AAAA (Render atiende por IPv4).

**Causa probable de H-38-04, no confirmada:** Render está detrás de Cloudflare y de su propio proxy. Con `TRUST_PROXY=1`, la API toma como cliente la dirección de un proxy intermedio. Si es así, clientes distintos comparten los límites, incluido el de 5 inicios de sesión por minuto. Desde fuera no se puede ver la dirección que usa la API: el comportamiento con proxies que se alternan se reproduce en local, y usar la dirección que informa Cloudflare es correcto sea cual sea la causa.

## Requisitos

| ID | Requisito |
| --- | --- |
| RQ-38-01 | Toda respuesta bajo `/api/` lleva `Cache-Control: private, no-store`, salvo que el recurso declare otra política |
| RQ-38-02 | Detrás de una CDN, el límite por dirección usa la dirección del cliente que la CDN informa; clientes distintos no comparten cuenta y cambiar de proxy no regala intentos |
| RQ-38-03 | El cambio de dominio no deja sin servicio a las APK instaladas |
| RQ-38-04 | Un script de solo lectura comprueba DNS, TLS, redirección, cabeceras, caché y límite de cualquier dominio del proyecto |
| RQ-38-05 | MAÑAY responde en un dominio propio con HTTPS, y la CDN sirve en caché los archivos públicos |

## Aclaraciones y decisiones (3 de diciembre de 2026)

| ID | Decisión |
| --- | --- |
| CL-DN01 | La variable `CLIENT_ADDRESS_HEADER` (vacía por defecto) admite solo `cf-connecting-ip`, la cabecera donde [Cloudflare pone la dirección del cliente](https://developers.cloudflare.com/fundamentals/reference/http-headers/). Se activa en `render.yaml`; en cualquier despliegue sin Cloudflare delante debe quedar vacía, porque un cliente podría inventarla. En producción, Cloudflare rechaza con `403` (error 1000) a quien la envía |
| CL-DN02 | Si la cabecera falta o no es una dirección IP, se usa la de siempre |
| CL-DN03 | El subdominio `onrender.com` no se desactiva: las APK publicadas lo usan |
| CL-DN04 | La compra del dominio, los registros DNS y los cambios de plan los hace el usuario |
| CL-DN05 | La política de caché del contenido (qué datos guardar y cuánto) es del criterio 11; aquí solo se impide que la CDN guarde respuestas privadas |

## Preguntas abiertas

| ID | Pregunta |
| --- | --- |
| CL-DN06 | Nombre del dominio |

## Criterios de aceptación

**Escenario: respuesta privada**
- **Cuando** se pide cualquier recurso de la API
- **Entonces** la respuesta indica que no se guarde en caché.

**Escenario: dos clientes detrás de los mismos proxies**
- **Dado** `CLIENT_ADDRESS_HEADER=cf-connecting-ip`
- **Cuando** uno agota sus inicios de sesión
- **Entonces** el otro puede seguir entrando, y el primero no recupera intentos al pasar por otro proxy.

**Escenario: dominio propio**
- **Cuando** se ejecuta el script contra el dominio
- **Entonces** resuelve, responde por HTTPS con certificado válido, redirige HTTP, la foto de portada llega desde caché y la API no.

## Fuera de alcance

- Publicar la app web en el dominio.
- Correo del dominio (MX, SPF, DKIM): los comprobantes se envían desde la app del usuario.
- Plan de pago, que decide y paga el usuario.

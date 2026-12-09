# Informe de dominio, DNS y CDN de MAÑAY

**Fecha:** 3 de diciembre de 2026 · **Spec:** [038](../../specs/038-dominio-dns-cdn/spec.md) · **Estado del criterio: parcialmente cumplido.** No hay dominio propio todavía y la CDN no guarda archivos en caché.

## Cómo está hoy

```text
Tablet o navegador → Cloudflare (nodo de Lima) → proxy de Render → API (Virginia) → Supabase (us-east-1)
```

Medido con solo lecturas contra `https://manay-api.onrender.com` ([resultado del script](evidencia-dominio-2026-12-03/produccion-antes.txt)):

| Aspecto | Resultado |
| --- | --- |
| DNS | `CNAME` hacia Render y Cloudflare; dos direcciones IPv4; sin IPv6 |
| HTTPS | TLS 1.3; 1.0 y 1.1 rechazados; HTTP redirige; HSTS; certificado de Google Trust Services (vence el 17 de febrero de 2027, lo renueva el proveedor) |
| Compresión | Brotli |
| Caché de la CDN | Ninguna (`cf-cache-status: DYNAMIC`), también para la foto de portada de 249 KB |
| Latencia | 0,21–0,38 s en caliente; **42,8 s** en la primera petición tras inactividad (plan gratuito) |

## Qué se corrigió en el código

| Problema | Corrección | Prueba |
| --- | --- | --- |
| La API no decía que sus respuestas no se guarden | `Cache-Control: private, no-store` en `/api/`, salvo política propia | [`edge.e2e-spec.ts`](../../backend/test/edge.e2e-spec.ts): fallaban 3 casos |
| Con proxies que se alternan, un cliente obtenía más intentos de inicio de sesión y varios podían compartir cuenta | El límite usa `CF-Connecting-IP` cuando el despliegue la declara (`CLIENT_ADDRESS_HEADER`) | La misma prueba: 7 intentos pasaban sin `429` |

En producción el reparto de cuentas se observó una vez y 15 minutos después ya no; la causa no está confirmada. Cloudflare rechaza con `403` a quien envía esa cabecera por su cuenta (medido).

**Verificación:** backend con tipos y build correctos, 413 pruebas unitarias y e2e completa en PostgreSQL (147 pasan, 1 omitida). La app no cambia en este criterio. **Nada está desplegado:** producción sigue como en la línea base.

## Lo que te toca

### 1. Comprar el dominio

[Cloudflare Registrar](https://developers.cloudflare.com/registrar/) vende al costo del registro, sin recargo. Su [lista de extensiones](https://www.cloudflare.com/tld-policies/) incluye `.com` y `.app`; `.pe` no aparece. No verifiqué el precio ni la disponibilidad de ningún nombre.

### 2. Agregarlo en Render

En el servicio `manay-api`: **Settings → Custom Domains**, añade el dominio (y `www`). Render emite y renueva el certificado ([documentación](https://render.com/docs/custom-domains)).

### 3. Registros DNS en Cloudflare

| Tipo | Nombre | Destino | Proxy |
| --- | --- | --- | --- |
| `CNAME` | `@` | `manay-api.onrender.com` | DNS only |
| `CNAME` | `www` | `manay-api.onrender.com` | DNS only |

- En **SSL/TLS → Overview**, modo **Full**.
- Elimina los registros `AAAA`: Render atiende por IPv4.
- No hace falta `CAA`. Si añades alguno, debe permitir `letsencrypt.org` y `pki.goog`.

Fuente: [Render, configurar DNS en Cloudflare](https://render.com/docs/configure-cloudflare-dns).

### 4. CDN

**Recomendado:** pasar a un plan de pago de Render y activar [**Edge Caching**](https://render.com/docs/web-service-caching) para archivos estáticos. No existe en el plan gratuito. Guarda solo respuestas que lo permitan; la API responde `private, no-store`. Con el plan de pago el servicio además deja de dormirse.

**Alternativa:** dejar Render como está y poner los registros en **Proxied** una vez emitido el certificado. Cloudflare [guarda por defecto](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/) imágenes como `webp`, y no HTML ni JSON. Son dos capas de Cloudflare: hay que repetir las comprobaciones del paso 6.

### 5. Desplegar este cambio

Al fusionar en `main`, comprueba en Render que exista `CLIENT_ADDRESS_HEADER` = `cf-connecting-ip`. En un servidor sin Cloudflare delante debe quedar vacía.

### 6. Comprobar

```powershell
node .github/scripts/check-domain.mjs tudominio.com
```

Debe terminar con «Todas las comprobaciones pasan». Repítelo desde otra red (por ejemplo, compartiendo datos del celular): cada red debe tener su propia cuenta de solicitudes.

### 7. La app

Las APK publicadas siguen funcionando con `onrender.com`, que no se desactiva. Para las nuevas, cambia `EXPO_PUBLIC_API_URL` en `.github/workflows/app-release.yml` (está en `main`) a `https://tudominio.com/api/v1`.

## Limitaciones

- No se probó con un dominio propio, ni desde dos redes, ni la caché en el borde.
- La caché de datos de la aplicación es del criterio 11.
- Correo del dominio (MX, SPF, DKIM): fuera de alcance, no se envía correo desde el servidor.

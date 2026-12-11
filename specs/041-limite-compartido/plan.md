# Plan 041

- `@nestjs/throttler` 6.7.1 admite un `ThrottlerStorage` propio y una `generateKey` por ruta ([documentación](https://github.com/nestjs/throttler)). No se añade Redis ni otro servicio.
- Las rutas de credenciales generan una clave con el prefijo `credential:`; el almacenamiento guarda esas en PostgreSQL con una sola sentencia atómica y delega las demás al almacenamiento en memoria.
- Migración que solo crea `rate_limit_windows`; es compatible con la versión anterior.

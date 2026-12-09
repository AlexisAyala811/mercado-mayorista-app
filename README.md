# Mercado mayorista · Documentación de arquitectura

Documentación de la aplicación móvil de gestión comercial para mayoristas de papa: análisis del sistema, arquitectura, diseño interno y modelo C4.

**Versión 2.14 · 8 de diciembre de 2026** · Cambios en el [CHANGELOG](CHANGELOG.md).

[![Backend · CD](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/workflows/backend-cd.yml/badge.svg)](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/workflows/backend-cd.yml)
[![Backend · CI](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/workflows/backend-ci.yml)
[![App · CI](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/workflows/app-ci.yml/badge.svg)](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/workflows/app-ci.yml)
[![Documentación · CI](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/workflows/docs-ci.yml/badge.svg)](https://github.com/AlexisAyala811/mercado-mayorista-app/actions/workflows/docs-ci.yml)

## Descripción

Mercado reemplaza los registros manuales de un negocio mayorista de papa. Desde una tablet Android permite registrar la recepción y el pesaje saco por saco, las compras, las ventas y despachos, los pagos y cobranzas, las cuentas por pagar y por cobrar, el flete y la estiba, generar comprobantes y estados de cuenta, y enviarlos por WhatsApp o correo. La captura funciona sin conexión y se sincroniza al recuperarla.

- **Mayorista:** acceso completo a su negocio.
- **Encargado:** solo registra pesajes, compras y ventas durante un reemplazo autorizado de hasta 24 horas.

La solución es un **monolito modular en capas** (NestJS + PostgreSQL) con un cliente **Expo / React Native**, comunicados por REST `/api/v1`.

## Despliegue

Actualizado el 29 de noviembre de 2026. La solución está desplegada y en funcionamiento:

| Componente | Dónde corre | Acceso |
| --- | --- | --- |
| **App MAÑAY** (Expo / React Native) | Teléfono o tablet Android de 64 bits | [Descargar `MANAY.apk`](https://github.com/AlexisAyala811/mercado-mayorista-app/releases/latest/download/MANAY.apk) desde las [Releases](https://github.com/AlexisAyala811/mercado-mayorista-app/releases) |
| **Página del proyecto** | Render, el mismo servicio ([spec 029](specs/029-pagina-inicio/spec.md)) | [`https://manay-api.onrender.com`](https://manay-api.onrender.com): estado del servidor y descarga de la app |
| **API** (NestJS en Docker) | [Render](https://render.com), servicio web `manay-api` definido en [`render.yaml`](render.yaml), plan gratuito | `https://manay-api.onrender.com/api/v1` · estado: [`/health/ready`](https://manay-api.onrender.com/api/v1/health/ready) |
| **Base de datos** (PostgreSQL 17) | [Supabase](https://supabase.com), plan gratuito, conexión TLS | Solo desde la API |
| **Imagen de la API** | GitHub Container Registry (GHCR) | `ghcr.io/alexisayala811/mercado-mayorista-app/backend` |
| **Integración y despliegue continuos** | GitHub Actions | [Ejecuciones](https://github.com/AlexisAyala811/mercado-mayorista-app/actions) |

**Comunicación entre componentes:** la app llama a la API por HTTPS (REST `/api/v1`, token de sesión opaco); la API lee y escribe en PostgreSQL dentro de una transacción por operación. La app guarda las operaciones sin conexión en una cola cifrada y las envía al recuperar la red; el servidor es la única autoridad de saldos.

**Integración y despliegue:** cada pull request ejecuta la CI del backend (tipos, lint, pruebas unitarias y e2e en PostgreSQL, build e imagen), de la app (tipos, lint y pruebas) y de la documentación. Cada commit en `main` que cambia `backend/` publica la imagen en GHCR, y Render construye y despliega la nueva versión desde el mismo commit; las migraciones pendientes se aplican al arrancar. Cada etiqueta `v*` compila la APK en GitHub Actions y la publica como Release ([spec 026](specs/026-publicacion-apk/spec.md)).

**Instalar la app:** descargar `MANAY.apk` en el teléfono, permitir la instalación de esta fuente cuando Android lo pida y abrir MAÑAY. Las cuentas de prueba se entregan en la presentación; no están en el repositorio. Con el plan gratuito, la API se suspende sin uso: la primera llamada puede tardar de 30 a 50 segundos.

Detalle en la [vista de despliegue](docs/03-diseño-de-software/vista-de-despliegue.md), la [guía de despliegue en Supabase y Render](docs/03-diseño-de-software/guia-despliegue-supabase-render.md) y [entrega y despliegue continuos](docs/03-diseño-de-software/entrega-y-despliegue-continuos.md).

## Módulos

| # | Módulo | Incluye |
| --- | --- | --- |
| 1 | Identidad y acceso | Sesión, Encargados y reemplazos |
| 2 | Recepción y compras | Pesaje saco por saco, cierre y liquidación al proveedor |
| 3 | Ventas y despachos | Venta, despacho, anulación y devoluciones comerciales |
| 4 | Cuentas y caja | Cuotas, abonos, pagos, cobros, caja y avisos de vencimiento |
| 5 | Costos logísticos | Flete y estiba |
| 6 | Documentos | Comprobantes PDF y estado de cuenta del comprador |
| 7 | Mensajería | Envío manual por WhatsApp o correo y registro de cada intento |
| 8 | Reportes y analítica | Reportes, historial, tendencias y predicción |
| — | Transversal | Auditoría, referencias comerciales y sincronización offline |

Detalle y correspondencia con el código: [componentes arquitectónicos](docs/02-arquitectura-software/componentes-arquitectonicos.md).

## Índice

### 1. Análisis del sistema

- [Problema, objetivos y alcance](docs/01-analisis-de-sistema/00-problema-objetivos-alcance.md)
- [Actores y permisos](docs/01-analisis-de-sistema/01-actores.md)
- [Historias de usuario](docs/01-analisis-de-sistema/02-historias-del-usuario.md) (HU01–HU17)
- [Requisitos funcionales](docs/01-analisis-de-sistema/03-requisitos-funcionales.md) (RF01–RF28)
- [Atributos de calidad](docs/01-analisis-de-sistema/04-atributos-de-calidad.md)
- [Restricciones](docs/01-analisis-de-sistema/05-restricciones.md)
- [Drivers arquitectónicos](docs/01-analisis-de-sistema/06-driver-arquitectonicos.md)
- [Decisiones arquitectónicas](docs/01-analisis-de-sistema/07-decisiones-arquitectonicas.md)
- [Escenarios de calidad](docs/01-analisis-de-sistema/08-escenarios-atributos-calidad.md)
- [Matriz de trazabilidad](docs/01-analisis-de-sistema/09-matriz-de-trazabilidad.md)
- [Procesos, casos de uso y flujos (UML)](docs/01-analisis-de-sistema/10-procesos-y-casos-de-uso.md)
- [Reglas de negocio](docs/01-analisis-de-sistema/11-reglas-de-negocio.md)

### 2. Arquitectura de software

- [Arquitectura inicial](docs/02-arquitectura-software/arquitectura-inicial.md)
- [Componentes arquitectónicos](docs/02-arquitectura-software/componentes-arquitectonicos.md)
- [Enfoque arquitectónico](docs/02-arquitectura-software/enfoque-arquitectonico.md)
- [Estilo arquitectónico](docs/02-arquitectura-software/estilo-arquitectonico.md)

### 3. Diseño de software

- [Diseño interno de módulos](docs/03-diseño-de-software/diseño-interno/diseño-interno-de-modulos.md)
- [Patrones de diseño](docs/03-diseño-de-software/diseño-interno/patrones-de-diseño.md)
- [Principios de diseño](docs/03-diseño-de-software/diseño-interno/principios-de-diseño.md)
- [Modelo de datos](docs/03-diseño-de-software/modelo-de-datos.md)
- [Diagramas de estados](docs/03-diseño-de-software/diagramas-de-estados.md)
- [Vista de despliegue](docs/03-diseño-de-software/vista-de-despliegue.md)
- [Entrega y despliegue continuos](docs/03-diseño-de-software/entrega-y-despliegue-continuos.md)

### 4. Modelo C4

- [Nivel 1 · Contexto](docs/04-modelo-c4/Nivel1-DiagramadeContextodelSistema.md)
- [Nivel 2 · Contenedores](docs/04-modelo-c4/Nivel2-DiagramadeContenedores.md)
- [Nivel 3 · Componentes](docs/04-modelo-c4/Nivel3-Diagrama-de-Componentes.md)
- [Nivel 4 · Código](docs/04-modelo-c4/Nivel4-DiagramadeCodigo.md)

### Referencia

- [Glosario](docs/glosario.md): términos del negocio, términos técnicos y códigos CL.

## Metodología SDD

El proyecto se desarrolla con Spec-Driven Development: `specify` → `clarify` → `plan` → `tasks` → `implement` → `converge`. Los principios están en la [constitución](.specify/memory/constitution.md); cada funcionalidad tiene su especificación, plan y tareas en [`specs/`](specs/README.md), y las decisiones y evidencias de verificación en [`docs/sdd/`](docs/sdd/). Una tarea solo se marca como terminada con evidencia enlazable, según la [lista de convergencia](specs/convergence-checklist.md).

## Alcance

- **Sin control de existencias** (desde el 7 de octubre de 2026): compras y ventas se registran por separado; no se calcula mercadería disponible. Sí se calculan los saldos de dinero.
- **Envío manual por WhatsApp o correo:** la aplicación prepara el archivo y el Mayorista confirma el envío; no hay envío automático.
- **Predicción de precios:** solo se habilita al cumplir los criterios CL-08 (26 semanas de historial y evaluación aprobada).
- **Fuera del MVP:** facturación electrónica, pasarela de pagos, ERP, GPS y balanzas integradas.

## Estructura del repositorio

```text
mercado-mayorista-app/
├── .github/workflows/   # CI/CD: backend-ci, backend-cd, app-ci, docs-ci
├── .specify/memory/     # Constitución SDD
├── specs/               # Especificaciones SDD: spec, plan y tareas
├── backend/             # API NestJS (mercado-api)
│   ├── src/
│   ├── test/
│   └── deploy/          # compose de producción y script de despliegue
├── app/                 # App MAÑAY (Expo / React Native)
├── docs/
│   ├── 01-analisis-de-sistema/
│   ├── 02-arquitectura-software/
│   ├── 03-diseño-de-software/
│   │   └── diseño-interno/
│   ├── 04-modelo-c4/
│   ├── sdd/             # Decisiones, aclaraciones y evidencias de verificación
│   └── glosario.md
├── img/                 # Diagramas PNG
│   └── fuentes-svg/     # Fuentes editables
├── test-results/        # Resultados de pruebas por sprint
├── tecnologia/
├── render.yaml          # Servicio de la API en Render
├── CHANGELOG.md
└── README.md
```

Los diagramas de modelo de datos, estados y despliegue están escritos en Mermaid dentro de cada documento y GitHub los muestra directamente.

## Código

El backend está en [`backend/`](backend/README.md) y la app en [`app/`](app/). Para ejecutar el backend en local:

```bash
cd backend
cp .env.example .env   # completar la contraseña de la base de datos
docker compose up --build
```

La API queda en `http://localhost:3000/api/v1`. Todo cambio entra por pull request: la integración continua verifica tipos, lint, pruebas unitarias y e2e en PostgreSQL, build e imagen, y cada commit en `main` publica y despliega una nueva versión. Ver [entrega y despliegue continuos](docs/03-diseño-de-software/entrega-y-despliegue-continuos.md).

## Presentación

[Presentación en Canva](https://canva.link/jtfbfs9g04mrf7f)

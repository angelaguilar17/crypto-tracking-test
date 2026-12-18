# Crypto Tracking (Prueba Técnica Profesional de Desarrollo 1)
 
Aplicación que sincroniza periódicamente las 15 criptomonedas con mayor capitalización de mercado desde la API pública de **CoinGecko**, muestra su evolución de precio en una gráfica y permite crear **alertas de precio** (CRUD de `/items`).
 
---
 
## Indice
 
1. [Tecnologías](#tecnologías)
2. [Arquitectura](#arquitectura)
3. [Requisitos previos](#requisitos-previos)
4. [Instalación y ejecución](#instalación-y-ejecución)
5. [Variables de entorno](#variables-de-entorno)
6. [Funcionalidades](#funcionalidades)
7. [Base de datos y migraciones](#base-de-datos-y-migraciones)
8. [Documentación de la API](#documentación-de-la-api)
9. [Estructura del proyecto](#estructura-del-proyecto)
10. [Problemas conocidos](#problemas-conocidos)
11. [Mejoras futuras](#mejoras-futuras)
 
---

## Tecnologías

**Backend:** NestJS 11, TypeScript (modo estricto)
**Base de datos:** PostgreSQL 16
**ORM y migraciones:** TypeORM
**Validación:** class-validator + `ValidationPipe`
**Documentación:** Swagger (OpenAPI)
**Tareas programadas:** `@nestjs/schedule`
**Frontend:** Angular, Angular Material, Chart.js
**Infraestructura:** Docker Compose (PostgreSQL + Adminer)
**API externa:** [CoinGecko](https://www.coingecko.com/en/api) |

---

## Arquitectura
 
El backend es un **monolito modular con arquitectura en capas**:
 
- **Modular**: el código está dividido por funcionalidad de negocio en tres módulos.
- **En capas**: dentro de cada módulo se separan el controlador (HTTP), el servicio (lógica de negocio) y el repositorio (acceso a datos).
 
---
 
## Requisitos previos
 
- [Node.js](https://nodejs.org/) 20 o superior
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (con Docker Compose)
- [Git](https://git-scm.com/)
- (Opcional) Angular CLI y Nest CLI: `npm install -g @angular/cli @nestjs/cli`
 
---

## Instalación y ejecución
 
### 1. Clonar el repositorio
 
```bash
git clone https://github.com/angelaguilar17/crypto-tracking-test.git
cd crypto-tracking
```
 
### 2. Configurar las variables de entorno

copy .env.example .env
 
Complete los valores del `.env` (ver [Variables de entorno](#variables-de-entorno)).
 
### 3. Levantar la base de datos
 
```bash
docker compose up -d
docker ps   # esperar a que crypto_db aparezca como (healthy)
```
 
Esto levanta **PostgreSQL** y **Adminer** (visor web de la base de datos).
 
### 4. Backend
 
```bash
cd backend
npm install
npm run start:dev
```
 
Al arrancar, el backend:
1. Ejecuta las migraciones pendientes (crea las tablas).
2. Realiza la primera sincronización con CoinGecko.
 
La API queda disponible en `http://localhost:3000` y Swagger en `http://localhost:3000/docs`.
 
### 5. Frontend (en otra terminal)
 
```bash
cd frontend
npm install
ng serve      # o: npx ng serve
```
 
La aplicación queda disponible en `http://localhost:4200`.
 
### Resumen de direcciones
 
| Servicio | URL |
|---|---|
| Aplicación web | http://localhost:4200 |
| API REST | http://localhost:3000 |
| Swagger | http://localhost:3000/docs |
| Adminer (base de datos) | http://localhost:8080 |
 
---

## Variables de entorno
 
Todas se definen en el archivo `.env` de la raíz (no se versiona). El archivo `.env.example` sirve de plantilla.
 
| Variable | Descripción | Ejemplo |
|---|---|---|
| `DB_HOST` | Host de PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de tu equipo donde se publica PostgreSQL | `5434` |
| `DB_USER` | Usuario de PostgreSQL | `postgres_admin` |
| `DB_PASSWORD` | Contraseña de PostgreSQL | `cambie_esta_clave` |
| `DB_NAME` | Nombre de la base de datos | `crypto_db` |
| `API_PORT` | Puerto del backend | `3000` |
| `COINGECKO_API_URL` | URL base de la API de CoinGecko | `https://api.coingecko.com/api/v3` |
| `COINGECKO_API_KEY` | API key gratuita (plan Demo) de CoinGecko. Puede quedar vacía, pero se recomienda para evitar errores 429 | `CG-xxxxxxxx` |
 
> **Nota:** PostgreSQL toma el usuario y la contraseña **solo al crear el volumen por primera vez**. Si se cambian después en el `.env`, hay que recrear la base: `docker compose down -v` y `docker compose up -d` (esto borra los datos).
 
---

## Funcionalidades
 
**Sincronización con CoinGecko**
- Al arrancar la aplicación y luego cada 5 minutos, se consultan las 15 monedas con mayor capitalización de mercado.
- Los datos se guardan en PostgreSQL sin duplicados: cada moneda se identifica por su `coingeckoId` (único).
- Cada sincronización registra el precio en un historial, que alimenta la gráfica. La primera vez se cargan los precios de los últimos 7 días.
 
**Aplicación web (Angular)**
- Listado de las 10 monedas con precio, variación en 24 h y capitalización.
- Detalle de cada moneda con una gráfica del precio de los últimos 7 días.
- Alertas de precio: listado, creación, edición y eliminación (con confirmación).
- Mensajes claros de éxito y error.
 
---
 

 
## Base de datos y migraciones
 
La base de datos se crea en dos pasos:
 
1. **Docker Compose** levanta el servidor PostgreSQL y crea la base vacía (`DB_NAME`).
2. Las **migraciones de TypeORM** crean las tablas. Se ejecutan **automáticamente al arrancar el backend** (`migrationsRun: true`).
 
**Tablas:**
 
| Tabla | Contenido |
|---|---|
| `coins` | Una fila por moneda. `coingecko_id` es único (evita duplicados). |
| `price_history` | Historial de precios. Relación N:1 con `coins`. Única por `(coin_id, recorded_at)`. |
| `alerts` | Alertas de precio (los `items` del CRUD). Relación N:1 con `coins`. |
| `migrations` | Registro interno de TypeORM con las migraciones aplicadas. |
 
**Comandos de migraciones** (desde `backend/`):
 
```bash
npm run migration:run       # aplica las migraciones pendientes
npm run migration:revert    # revierte la última migración
npm run migration:generate  # genera una migración comparando las entidades con la base
```
 
Las migraciones están en `backend/src/database/migrations/`.
 
**Ver la base de datos:** con Adminer en `http://localhost:8080`:
 
---
 
## Documentación de la API
 
La documentación interactiva está en **Swagger**: `http://localhost:3000/docs`.
 
### Monedas (solo lectura)
 
| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| GET | `/coins` | Lista las monedas del top 10 | 200 |
| GET | `/coins/:id` | Detalle de una moneda | 200, 400, 404 |
| GET | `/coins/:id/history` | Precios de los últimos 7 días | 200, 400, 404 |
 
### Alertas de precio (`/items`)
 
| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| GET | `/items` | Lista todas las alertas | 200 |
| GET | `/items/:id` | Detalle de una alerta | 200, 400, 404 |
| POST | `/items` | Crea una alerta | 201, 400, 404 |
| PUT | `/items/:id` | Actualiza una alerta | 200, 400, 404 |
| DELETE | `/items/:id` | Elimina una alerta | 204, 404 |
 
### Ejemplos de uso
 
**Crear una alerta**
 
```bash
curl -X POST http://localhost:3000/items \
  -H "Content-Type: application/json" \
  -d '{ "coinId": 1, "condition": "above", "targetPrice": 50000, "note": "Vender si llega a este precio" }'
```
 
Respuesta `201 Created`:
 
```json
{
  "id": 1,
  "coinId": 1,
  "condition": "above",
  "targetPrice": 50000,
  "note": "Vender si llega a este precio",
  "status": "active",
  "triggeredAt": null,
  "coin": { "id": 1, "name": "Bitcoin", "symbol": "BTC", "currentPrice": 43764 },
  "createdAt": "2026-12-18T05:00:00.000Z",
  "updatedAt": "2026-12-18T05:00:00.000Z"
}
```
 
**Actualizar una alerta**
 
```bash
curl -X PUT http://localhost:3000/items/1 \
  -H "Content-Type: application/json" \
  -d '{ "targetPrice": 60000 }'
```
 
**Eliminar una alerta**
 
```bash
curl -X DELETE http://localhost:3000/items/1   # 204 No Content
```
 
**Error de validación** (`400 Bad Request`):
 
```json
{
  "statusCode": 400,
  "message": ["targetPrice debe ser mayor que 0"],
  "error": "Bad Request"
}
```
 
### Reglas de validación de las alertas
 
| Campo | Reglas |
|---|---|
| `coinId` | Obligatorio, entero positivo, la moneda debe existir |
| `condition` | Obligatorio: `above` (sube por encima) o `below` (baja por debajo) |
| `targetPrice` | Obligatorio, número mayor que 0 |
| `note` | Opcional, texto de máximo 255 caracteres |
 
Los campos no permitidos (por ejemplo, `status`) se rechazan con `400`.
 
---
 
## Estructura del proyecto
 
```
crypto-tracking/
├── docker-compose.yml        # PostgreSQL + Adminer
├── .env.example              # Plantilla de variables de entorno
├── backend/                  # NestJS
│   └── src/
│       ├── main.ts           # Arranque, CORS, validación global y Swagger
│       ├── app.module.ts     # Módulo raíz: configuración y conexión a la base
│       ├── common/           # Código compartido (transformador de decimales)
│       ├── database/         # Data source y migraciones
│       ├── coins/            # Módulo de monedas e historial
│       ├── items/            # Módulo de alertas (CRUD /items)
│       └── sync/             # Módulo de sincronización con CoinGecko
└── frontend/                 # Angular
    └── src/app/
        ├── components/       # Encabezado y diálogo de confirmación
        ├── models/           # Interfaces de los datos
        ├── services/         # Comunicación con la API y notificaciones
        └── pages/            # Pantallas: monedas, detalle, alertas, formulario
```
 
---
 
## Problemas conocidos
 
- **Error `429 Too Many Requests` de CoinGecko:** sin API key, el límite de peticiones es bajo y compartido por IP. Configurar una API key gratuita en `COINGECKO_API_KEY`. Mientras tanto, la aplicación sigue funcionando con los últimos datos guardados.
 
---
 
## Mejoras futuras
 
- Evaluar automáticamente las alertas en cada sincronización y notificar al usuario cuando se cumplan.
- Pruebas unitarias y de integración.
- Contenerizar el backend y el frontend para levantar todo con `docker compose up`.
- Portafolio de inversiones como un módulo nuevo (compras y ganancia/pérdida).
- Autenticación de usuarios, para que cada uno tenga sus propias alertas.
- Paginación y filtros en los listados.
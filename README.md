# Food Store

Trabajo Práctico Integrador de Programación IV (UTN, Tecnicatura Universitaria en Programación).
Aplicación web para un negocio de comidas: backend con FastAPI + SQLModel + PostgreSQL y frontend con React + TypeScript.

- Alumno: Matías Orellana
- Repositorio: REEMPLAZAR_POR_LA_URL_DEL_REPOSITORIO_DE_GITHUB
- Video de demostración: REEMPLAZAR_POR_EL_LINK_PUBLICO_DEL_VIDEO

## Requisitos

- Python 3.11 a 3.13
- PostgreSQL 15 o superior
- Node.js 20.19 o superior
- pnpm 9 o superior

## Backend

Crear la base de datos vacía. En Linux (Fedora, Ubuntu, Debian y similares):

```
sudo -u postgres psql -c "CREATE DATABASE foodstore_db;"
```

En Windows, desde la terminal de PostgreSQL (SQL Shell) o con `psql` en el PATH:

```
psql -U postgres -c "CREATE DATABASE foodstore_db;"
```

En macOS con Homebrew:

```
createdb foodstore_db
```

Instalar y ejecutar (desde la carpeta `backend/`):

```
python -m venv .venv
source .venv/bin/activate        # en Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # en Windows: copy .env.example .env
python -m app.db.seed
uvicorn app.main:app --reload
```

- API: http://localhost:8000/api/v1
- Documentación: http://localhost:8000/docs y http://localhost:8000/redoc

### Variables de entorno (`backend/.env`)

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| DATABASE_URL | Conexión a la base | postgresql://postgres:postgres@localhost:5432/foodstore_db |
| SECRET_KEY | Clave para firmar el JWT (mínimo 32 caracteres) | cambiar-esta-clave-de-al-menos-32-caracteres |
| ALGORITHM | Algoritmo del JWT | HS256 |
| ACCESS_TOKEN_EXPIRE_MINUTES | Duración de la sesión | 30 |
| FRONTEND_ORIGIN | Origen permitido en CORS | http://localhost:5173 |

Para probar sin PostgreSQL se puede usar SQLite: `DATABASE_URL=sqlite:///./foodstore.db`.

### Seed

`python -m app.db.seed` se puede ejecutar más de una vez sin duplicar datos. Carga:

- Usuario administrador: **admin** / **Admin1234!**
- 4 categorías y 8 productos con stock

## Frontend

Desde la carpeta `frontend/`:

```
cp .env.example .env             # en Windows: copy .env.example .env
pnpm install
pnpm build
pnpm dev
```

La aplicación queda en http://localhost:5173 (con el backend corriendo).

### Variables de entorno (`frontend/.env`)

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| VITE_API_URL | URL base de la API | http://localhost:8000/api/v1 |

## Estructura

- `backend/app/core`: configuración, base de datos, seguridad, dependencias, Unit of Work y repositorio base
- `backend/app/modules`: un paquete por dominio (auth, usuarios, categorias, productos, pedidos) con router, service, unit of work, repository, models y schemas
- `backend/app/db/seed.py`: carga inicial de datos
- `frontend/src/features`: una carpeta por dominio con pages, components, hooks, api y types
- `frontend/src/shared`: cliente Axios, componentes de interfaz y layout
- `frontend/src/store`: estado del cliente con Zustand (`authStore` y `cartStore`)
- `frontend/src/routes`: rutas y `ProtectedRoute`

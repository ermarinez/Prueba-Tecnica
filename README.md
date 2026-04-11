# User Explorer — Prueba Técnica

Aplicación para gestionar un directorio de usuarios. Podés listar, buscar, filtrar, crear, editar y eliminar usuarios. La validación está tanto en el frontend (Zod + React Hook Form) como en el backend (FluentValidation), así que los errores se muestran bien en ambos lados.

## Stack

**Backend:** .NET 10, ASP.NET Core, Entity Framework Core con PostgreSQL, FluentValidation  
**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Hook Form, Zod, Axios  
**Infra:** Docker + Docker Compose

## Cómo correrlo

### Con Docker (lo más fácil)

Necesitás Docker Desktop corriendo y ya.

```bash
docker-compose up --build
```

Una vez que levante:

- Frontend → http://localhost:5173
- API → http://localhost:5000
- Swagger → http://localhost:5000/swagger

Para bajar todo:
```bash
docker-compose down

# Si también querés borrar los datos de la base:
docker-compose down -v
```

---

### Sin Docker

#### Backend

Necesitás .NET 10 SDK y PostgreSQL 16 corriendo en local.

```bash
cd backend
dotnet restore
dotnet run --project src/UserExplorer.API
```

La cadena de conexión va en `backend/src/UserExplorer.API/appsettings.Development.json`. Por defecto espera postgres/postgres en localhost:5432. La base de datos se crea sola al arrancar.

#### Frontend

Necesitás Node 18+.

```bash
cd frontend
npm install
npm run dev
```

El frontend corre en el puerto 5173 y hace proxy de `/api` hacia localhost:5000, así que hay que tener el backend corriendo también.

Para verlo desde un celular en la misma red WiFi, arrancá Vite con `--host`:

```bash
npm run dev -- --host
```

Vite va a mostrar una URL de red tipo `http://192.168.1.x:5173` — esa es la que abrís desde el cel. Si no la ves, buscá tu IP local con `ipconfig` (Windows) o `ifconfig` (Mac/Linux).

---

## Estructura

```
Prueba Tecnica/
├── backend/
│   └── src/
│       ├── UserExplorer.API/            ← controladores, middleware, Program.cs
│       ├── UserExplorer.Application/    ← DTOs, servicios, validadores
│       ├── UserExplorer.Domain/         ← entidades y excepciones de dominio
│       └── UserExplorer.Infrastructure/ ← DbContext y repositorios
├── frontend/
│   └── src/
│       ├── api/        ← cliente axios y llamadas a la API
│       ├── components/ ← tabla, filtros, modales, paginación
│       ├── hooks/      ← useUsers, useFilterOptions, useDebounce
│       ├── pages/      ← UsersPage
│       └── types/      ← tipos compartidos
└── docker-compose.yml
```

## Postman

Base URL: `http://localhost:5000`

Todos los requests que necesitan body llevan el header `Content-Type: application/json`.

### Listar usuarios
```
GET http://localhost:5000/api/users
```
Con filtros:
```
GET http://localhost:5000/api/users?page=1&pageSize=20&search=juan&city=Monterrey&company=Acme
```

### Obtener un usuario por ID
```
GET http://localhost:5000/api/users/{{id}}
```
Reemplazá `{{id}}` con el GUID del usuario, por ejemplo:
```
GET http://localhost:5000/api/users/3fa85f64-5717-4562-b3fc-2c963f66afa6
```

### Opciones de filtros (ciudades y empresas disponibles)
```
GET http://localhost:5000/api/users/options
```

### Crear usuario
```
POST http://localhost:5000/api/users
Content-Type: application/json

{
  "name": "Pedro Pérez",
  "email": "pperez@email.com",
  "phone": "8092929292",
  "company": "Acme Corp",
  "city": "Santo Domingo"
}
```
Los campos `phone`, `company` y `city` son opcionales. Si no los querés mandar:
```json
{
  "name": "Pedro Pérez",
  "email": "pperez@email.com",
  "phone": null,
  "company": null,
  "city": null
}
```

### Editar usuario
```
PUT http://localhost:5000/api/users/{{id}}
Content-Type: application/json

{
  "name": "Pedro Pérez",
  "email": "pperez@email.com",
  "phone": "8092929292",
  "company": "Acme Corp",
  "city": "Santiago"
}
```

### Eliminar usuario
```
DELETE http://localhost:5000/api/users/{{id}}
```
Devuelve `204 No Content` si salió bien.

---

## API

La documentación interactiva está en http://localhost:5000/swagger. Acá un resumen rápido:

### Listar usuarios

```
GET /api/users
```

Query params opcionales:

| Param | Tipo | Descripción |
|---|---|---|
| `page` | number | Página (default: 1) |
| `pageSize` | number | Ítems por página, máx 100 (default: 20) |
| `search` | string | Busca por nombre o email |
| `city` | string | Filtra por ciudad |
| `company` | string | Filtra por empresa |

Respuesta:
```json
{
  "items": [...],
  "totalCount": 87,
  "page": 1,
  "pageSize": 20,
  "totalPages": 5,
  "hasPreviousPage": false,
  "hasNextPage": true
}
```

### Obtener un usuario

```
GET /api/users/{id}
```

### Crear usuario

```
POST /api/users
Content-Type: application/json

{
  "name": "Juan Pérez",
  "email": "juan@ejemplo.com",
  "phone": "5551234567",   // opcional
  "company": "Acme",       // opcional
  "city": "Monterrey"      // opcional
}
```

Devuelve `201 Created` con el usuario creado. Si el email ya existe devuelve `409 Conflict`.

### Editar usuario

```
PUT /api/users/{id}
Content-Type: application/json

{
  "name": "Juan Pérez",
  "email": "juan@ejemplo.com",
  "phone": null,
  "company": "Acme",
  "city": "Guadalajara"
}
```

### Eliminar usuario

```
DELETE /api/users/{id}
```

Devuelve `204 No Content`.

### Opciones de filtros

```
GET /api/users/options
```

Devuelve las ciudades y empresas únicas que hay en la base, para poblar los dropdowns:

```json
{
  "cities": ["Guadalajara", "Monterrey", "CDMX"],
  "companies": ["Acme", "Globex"]
}
```

### Errores

Todos los errores siguen el mismo formato:

```json
{
  "title": "Validation failed",
  "status": 400,
  "errors": {
    "Name": ["El nombre es obligatorio."],
    "Email": ["El correo electrónico no tiene un formato válido."]
  }
}
```

Para 404 y 409 viene `detail` en vez de `errors`:

```json
{
  "title": "Duplicate email",
  "status": 409,
  "detail": "A user with email 'juan@ejemplo.com' already exists."
}
```

---

## Decisiones que tomé

- La arquitectura del backend sigue capas (Domain → Application → Infrastructure → API) para mantener las dependencias en la dirección correcta. Para un CRUD simple puede parecer overkill, pero lo hice así para mostrar cómo escalaría.
- El estado de los filtros vive en la URL (query params) para que el navegador guarde la posición y se pueda compartir el link.
- Debounce de 400ms en los filtros de texto. Probé con 300ms pero se sentía que hacía demasiadas peticiones mientras escribías.
- La base de datos se crea con `EnsureCreated()` al arrancar. En producción usaría migraciones explícitas, pero para la prueba está bien así.
- El email se guarda siempre en minúsculas y se hace trim de los campos de texto antes de guardar.

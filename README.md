# User Explorer — Prueba Técnica

Aplicación fullstack para gestionar un catálogo de usuarios. Permite listar, buscar, filtrar, crear, editar y eliminar usuarios, con validación tanto en el frontend como en el backend.

> La documentación técnica completa (arquitectura, endpoints, decisiones de diseño) está en [README2.md](README2.md).

---

## Stack

- **Backend:** .NET 10 · ASP.NET Core · Entity Framework Core · PostgreSQL · FluentValidation
- **Frontend:** React 19 · TypeScript · Vite · Tailwind CSS · React Hook Form · Zod · Axios
- **Infraestructura:** Docker · Docker Compose

---

## Cómo ejecutar

### Con Docker Compose (recomendado)

**Requisito:** Docker Desktop corriendo.

```bash
docker-compose up --build
```

| Servicio  | URL                          |
|-----------|------------------------------|
| Frontend  | http://localhost:5173        |
| API       | http://localhost:5000        |
| Swagger   | http://localhost:5000/swagger|

```bash
# Detener
docker-compose down

# Detener y borrar datos
docker-compose down -v
```

---

### Sin Docker

#### Backend

**Requisito:** .NET 10 SDK y PostgreSQL 16 corriendo localmente.

```bash
cd backend
dotnet restore
dotnet run --project src/UserExplorer.API
```

Cadena de conexión en `backend/src/UserExplorer.API/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=userexplorer;Username=postgres;Password=postgres"
  }
}
```

La base de datos se crea automáticamente al iniciar la API.

#### Frontend

**Requisito:** Node.js 18+

```bash
cd frontend
npm install
npm run dev
```

---

## Estructura del proyecto

```
Prueba Tecnica/
├── backend/
│   └── src/
│       ├── UserExplorer.API/          ← Controladores, middleware, Program.cs
│       ├── UserExplorer.Application/  ← DTOs, servicios, validadores
│       ├── UserExplorer.Domain/       ← Entidades, excepciones de dominio
│       └── UserExplorer.Infrastructure/ ← DbContext, repositorios
├── frontend/
│   └── src/
│       ├── api/        ← Cliente HTTP centralizado
│       ├── components/ ← Tabla, filtros, modales, paginación
│       ├── hooks/      ← useUsers, useFilterOptions, useDebounce
│       ├── pages/      ← UsersPage
│       └── types/      ← Interfaces TypeScript
└── docker-compose.yml
```

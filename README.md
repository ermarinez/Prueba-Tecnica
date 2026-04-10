# User Explorer — Prueba Técnica

Aplicación fullstack para gestionar un catálogo de usuarios. Permite listar, buscar, filtrar, crear, editar y eliminar usuarios con validación en frontend y backend.

---

## Tabla de contenidos

1. [Tecnologías utilizadas](#tecnologías-utilizadas)
2. [Arquitectura de la solución](#arquitectura-de-la-solución)
3. [Estructura del proyecto](#estructura-del-proyecto)
4. [Cómo ejecutar el proyecto](#cómo-ejecutar-el-proyecto)
5. [Endpoints de la API](#endpoints-de-la-api)
6. [Decisiones técnicas y buenas prácticas](#decisiones-técnicas-y-buenas-prácticas)

---

## Tecnologías utilizadas

### Backend
| Tecnología | Versión | Rol |
|---|---|---|
| .NET | 10 | Framework principal de la API |
| ASP.NET Core | 10 | Web API REST |
| Entity Framework Core | 10 | ORM para acceso a base de datos |
| PostgreSQL | 16 | Base de datos relacional |
| FluentValidation | 11 | Validación de DTOs con reglas expresivas |
| Npgsql | — | Driver de PostgreSQL para .NET |

### Frontend
| Tecnología | Versión | Rol |
|---|---|---|
| React | 19 | Librería de UI |
| TypeScript | 5.6 | Tipado estático |
| Vite | 6 | Bundler y servidor de desarrollo |
| Tailwind CSS | 3.4 | Estilos utilitarios |
| React Hook Form | 7 | Manejo de formularios con mínimo re-render |
| Zod | 3 | Esquema de validación declarativo |
| Axios | 1.7 | Cliente HTTP |
| React Router DOM | 7 | Enrutamiento del lado del cliente |

### Infraestructura
| Tecnología | Rol |
|---|---|
| Docker | Contenerización de cada servicio |
| Docker Compose | Orquestación local de los tres servicios (db, api, frontend) |

---

## Arquitectura de la solución

### Backend — Clean Architecture en tres capas

```
UserExplorer.API           ← Controladores, middleware, Program.cs
UserExplorer.Application   ← DTOs, servicios, validadores, interfaces
UserExplorer.Domain        ← Entidades, excepciones de dominio
UserExplorer.Infrastructure← DbContext, repositorios, migraciones
```

**Flujo de una petición:**

```
HTTP Request
    → UsersController          (API)
    → UserService              (Application) — sanitiza, valida, orquesta
    → UserRepository           (Infrastructure) — consulta EF Core → PostgreSQL
    ← UserResponseDto          (Application) — respuesta serializada como JSON
```

El controlador no conoce la base de datos. El servicio no conoce HTTP. Cada capa tiene una única responsabilidad.

### Frontend — Separación por responsabilidad

```
pages/         → UsersPage: estado global, coordinación de componentes
components/    → UI reutilizable: tabla, filtros, modales, paginación
hooks/         → useUsers, useFilterOptions, useDebounce
api/           → axiosClient, usersApi (toda la lógica HTTP centralizada)
types/         → interfaces TypeScript compartidas
```

---

## Estructura del proyecto

```
Prueba Tecnica/
├── backend/
│   └── src/
│       ├── UserExplorer.API/
│       │   ├── Controllers/UsersController.cs
│       │   ├── Middleware/ExceptionMiddleware.cs
│       │   └── Program.cs
│       ├── UserExplorer.Application/
│       │   ├── DTOs/
│       │   ├── Interfaces/IUserRepository.cs
│       │   ├── Services/UserService.cs
│       │   └── Validators/
│       ├── UserExplorer.Domain/
│       │   ├── Entities/User.cs
│       │   └── Exceptions/
│       └── UserExplorer.Infrastructure/
│           ├── Data/AppDbContext.cs
│           ├── Repositories/UserRepository.cs
│           └── Migrations/
├── frontend/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── types/
└── docker-compose.yml
```

---

## Cómo ejecutar el proyecto

### Opción A — Docker Compose (recomendado)

Levanta la base de datos, la API y el frontend en un solo comando.

**Requisitos:** Docker Desktop instalado y corriendo.

```bash
# Desde la raíz del proyecto
docker-compose up --build
```

| Servicio | URL |
|---|---|
| Frontend | http://localhost:5173 |
| API | http://localhost:5000 |
| Swagger | http://localhost:5000/swagger |
| PostgreSQL | localhost:5432 |

Para detener:
```bash
docker-compose down
```

Para detener y borrar los datos de la base de datos:
```bash
docker-compose down -v
```

---

### Opción B — Ejecución manual (sin Docker)

#### 1. Base de datos

Instala PostgreSQL 16 localmente y crea la base de datos:

```sql
CREATE DATABASE userexplorer;
```

#### 2. Backend

**Requisitos:** .NET 10 SDK

```bash
cd backend

# Restaurar dependencias
dotnet restore

# Ejecutar la API (aplica migraciones automáticamente al iniciar)
dotnet run --project src/UserExplorer.API
```

La API estará disponible en `http://localhost:5000`.

Si la cadena de conexión difiere, edita `backend/src/UserExplorer.API/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=userexplorer;Username=postgres;Password=postgres"
  }
}
```

#### 3. Frontend

**Requisitos:** Node.js 18+

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El frontend estará disponible en `http://localhost:5173`.

Si el backend corre en un puerto diferente, edita `frontend/.env` (o crea el archivo):

```
VITE_API_BASE_URL=http://localhost:5000
```

---

## Endpoints de la API

Base URL: `http://localhost:5000/api`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/users` | Lista paginada con filtros opcionales |
| GET | `/users/{id}` | Detalle de un usuario |
| GET | `/users/options` | Ciudades y empresas disponibles para los filtros |
| POST | `/users` | Crear usuario |
| PUT | `/users/{id}` | Actualizar usuario |
| DELETE | `/users/{id}` | Eliminar usuario |

### Parámetros de `/users`

| Parámetro | Tipo | Descripción |
|---|---|---|
| `page` | int | Número de página (default: 1) |
| `pageSize` | int | Resultados por página, máx. 100 (default: 20) |
| `search` | string | Filtra por nombre o correo (contiene) |
| `city` | string | Filtra por ciudad (contiene) |
| `company` | string | Filtra por empresa (contiene) |

### Códigos de respuesta

| Código | Significado |
|---|---|
| 200 | OK |
| 201 | Usuario creado |
| 204 | Usuario eliminado |
| 400 | Validación fallida (detalle por campo) |
| 404 | Usuario no encontrado |
| 409 | Correo electrónico duplicado |
| 500 | Error interno del servidor |

---

## Decisiones técnicas y buenas prácticas

### 1. Clean Architecture
El backend está dividido en cuatro proyectos con dependencias en una sola dirección: `API → Application → Domain`. La capa `Infrastructure` solo es conocida por `API` a través de inyección de dependencias. Esto hace que los cambios de base de datos no impacten la lógica de negocio.

### 2. Repository Pattern
`IUserRepository` define el contrato de acceso a datos en la capa `Application`. La implementación concreta `UserRepository` vive en `Infrastructure`. El servicio trabaja contra la interfaz, no contra EF Core directamente.

### 3. Sanitización de datos antes de validar
En `UserService`, antes de ejecutar las reglas de validación, todos los campos de texto reciben `.Trim()` para eliminar espacios accidentales, y el correo recibe `.ToLowerInvariant()`. Esto evita que `Juan@Email.COM` y `juan@email.com` se traten como dos usuarios distintos en la base de datos.

```csharp
dto = dto with
{
    Name  = dto.Name.Trim(),
    Email = dto.Email.Trim().ToLowerInvariant(),
    ...
};
```

### 4. Validación en dos capas
- **Frontend (Zod):** valida antes de enviar la petición, brindando retroalimentación inmediata al usuario sin costo de red.
- **Backend (FluentValidation):** valida nuevamente de forma independiente, sin confiar en que el cliente haya enviado datos limpios. El backend es la fuente de verdad.

### 5. Mensajes de error en español
Todos los `WithMessage(...)` de FluentValidation están en español, ya que el middleware `ExceptionMiddleware` expone los mensajes de validación directamente en la respuesta HTTP. El mensaje que genera el backend es el mismo que ve el usuario final.

### 6. Middleware de excepciones centralizado
`ExceptionMiddleware` intercepta todas las excepciones no controladas y las convierte en respuestas HTTP estructuradas con el código correcto: `400` para validación, `404` para recurso no encontrado, `409` para correo duplicado. Los controladores no contienen `try/catch`.

### 7. Paginación del lado del servidor
La tabla nunca carga todos los usuarios. La query en `UserRepository` usa `.Skip().Take()` y ejecuta un único `COUNT` + `SELECT` con EF Core. El `pageSize` está limitado a 100 en el servicio para evitar consultas abusivas.

### 8. Filtros con IQueryable diferido
Los filtros de búsqueda se encadenan sobre `IQueryable<User>` sin ejecutar ninguna consulta hasta el `.ToListAsync()` final. EF Core traduce toda la cadena de condiciones en un único SQL optimizado.

### 9. Estado en la URL
En el frontend, los filtros y la página actual se guardan en los query params de la URL (`?page=2&search=ana&city=...`). Esto permite compartir o refrescar la página manteniendo el estado exacto de la búsqueda.

### 10. Debounce en los filtros
Los inputs de búsqueda esperan 400 ms sin actividad antes de actualizar la URL y disparar la petición a la API. Evita una llamada HTTP por cada tecla presionada.

### 11. Índice único en email
En `AppDbContext`, la columna `Email` tiene un índice único (`IX_Users_Email`). El dominio lanza `DuplicateEmailException` cuando el servicio detecta colisión antes de intentar el INSERT, devolviendo un `409 Conflict` claro en lugar de dejar que explote la base de datos.

### 12. Validación del nombre sin números
El nombre no acepta dígitos. La regla está definida tanto en Zod (`/^[^\d]+$/`) como en FluentValidation (`^\D+$`), garantizando consistencia entre capas.

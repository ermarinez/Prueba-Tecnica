# Prueba Tecnica

Proyecto de prueba técnica con backend en .NET y frontend en Vite + React.

## Estructura

- `backend/` - API REST con .NET y namespaces de Application, Domain, Infrastructure.
- `frontend/` - aplicación web con React, TypeScript y llamadas a la API.
- `docker-compose.yml` - orquesta backend y frontend.

## Avances

- Inicialización del repositorio y primer commit.
- Configuración de `.gitignore` para evitar archivos de build y dependencias.
- Añadido README con información del proyecto.
- Backend estructurado con capas Domain, Application e Infrastructure.
- API REST de usuarios implementada en `backend/src/UserExplorer.API`.
- Frontend React + TypeScript con componentes para tabla, filtros y modales.
- Docker y `docker-compose.yml` configurados para levantar backend y frontend.

## Próximos pasos

- Añadir pruebas unitarias y de integración.
- Ajustar documentación de endpoints y componentes.
- Publicar la aplicación en un entorno de prueba o staging.

## Cómo ejecutar

1. `cd backend` y restaurar dependencias con `dotnet restore`.
2. `cd frontend` y ejecutar `npm install`.
3. Ejecutar `docker-compose up` para levantar los servicios.

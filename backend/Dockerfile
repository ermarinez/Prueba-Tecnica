FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["src/UserExplorer.Domain/UserExplorer.Domain.csproj", "src/UserExplorer.Domain/"]
COPY ["src/UserExplorer.Application/UserExplorer.Application.csproj", "src/UserExplorer.Application/"]
COPY ["src/UserExplorer.Infrastructure/UserExplorer.Infrastructure.csproj", "src/UserExplorer.Infrastructure/"]
COPY ["src/UserExplorer.API/UserExplorer.API.csproj", "src/UserExplorer.API/"]
COPY nuget.config .
RUN dotnet restore "src/UserExplorer.API/UserExplorer.API.csproj"

COPY . .
RUN dotnet publish "src/UserExplorer.API/UserExplorer.API.csproj" -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "UserExplorer.API.dll"]

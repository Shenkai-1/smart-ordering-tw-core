FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
USER $APP_UID
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
ARG BUILD_CONFIGURATION=Release

WORKDIR /src
               
COPY ["src/SmartOrdering.BackOffice/SmartOrdering.BackOffice.csproj", "src/SmartOrdering.BackOffice/"]
COPY ["src/SmartOrdering.Application/SmartOrdering.Application.csproj", "src/SmartOrdering.Application/"]
COPY ["src/SmartOrdering.Domain/SmartOrdering.Domain.csproj", "src/SmartOrdering.Domain/"]
COPY ["src/SmartOrdering.Domain.Shared/SmartOrdering.Domain.Shared.csproj", "src/SmartOrdering.Domain.Shared/"]
COPY ["src/SmartOrdering.Application.Contracts/SmartOrdering.Application.Contracts.csproj", "src/SmartOrdering.Application.Contracts/"]
COPY ["src/SmartOrdering.HttpApi/SmartOrdering.HttpApi.csproj", "src/SmartOrdering.HttpApi/"]            
COPY ["src/SmartOrdering.HttpApi.Client/SmartOrdering.HttpApi.Client.csproj", "src/SmartOrdering.HttpApi.Client/"]
COPY ["src/SmartOrdering.EntityFrameworkCore/SmartOrdering.EntityFrameworkCore.csproj", "src/SmartOrdering.EntityFrameworkCore/"]

RUN dotnet restore "src/SmartOrdering.BackOffice/SmartOrdering.BackOffice.csproj"
COPY . .
WORKDIR "/src/src/SmartOrdering.BackOffice"
RUN dotnet build "SmartOrdering.BackOffice.csproj" -c $BUILD_CONFIGURATION -o /app/build

FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "SmartOrdering.BackOffice.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "SmartOrdering.BackOffice.dll"]

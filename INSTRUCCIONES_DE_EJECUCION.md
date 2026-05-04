# 🐳 Instrucciones de Ejecución (Docker)

El backend de este proyecto ha sido dockerizado y sus imágenes están publicadas en Docker Hub bajo el usuario `zanemasters`. Esto significa que puedes levantar toda la infraestructura sin necesidad de compilar el código fuente localmente.

## 🚀 Requisitos Previos

- **Docker Desktop** (en Windows/Mac) o **Docker Engine** + **Docker Compose** (en Linux).

## ⚙️ Cómo Levantar el Backend

Abre una terminal en esta carpeta (o en cualquier carpeta donde se encuentre este archivo `docker-compose.yml`) y ejecuta:

```bash
docker-compose up -d
```

### ¿Qué hace este comando?
1. Descarga la base de datos **PostgreSQL** (`postgres:16-alpine`) y la inicia.
2. Descarga e inicia **risk-service** (`zanemasters/risk-service:latest`).
3. Descarga e inicia **credit-orchestrator** (`zanemasters/credit-orchestrator:latest`) conectándose a la BD y al servicio de riesgos.

## 💻 Ejecutar el Frontend

El frontend React se levanta por separado en tu entorno local. Dado que estás en la carpeta `credit-frontend`, simplemente ejecuta:

```bash
npm install
npm run dev
```

## 🌐 Endpoints Disponibles

- **Frontend (UI):** [http://localhost:5173](http://localhost:5173)
- **Credit Orchestrator (API Frontend):** [http://localhost:8080/v1/credit-evaluations](http://localhost:8080/v1/credit-evaluations)
- **Risk Service (API Interna):** [http://localhost:8081/api/v1/risks](http://localhost:8081/api/v1/risks)
- **Base de Datos PostgreSQL:** `localhost:5432` (User: `postgres` / Pass: `postgres` / DB: `credit_db`)

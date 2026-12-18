# NEARLY Local Setup Guide

## Prerequisites
1. **Java 21+** (JDK 21–24; tested with Oracle JDK 24 compiling Java 21 bytecode).
2. **Apache Maven 3.9+**.
3. **Node.js 20+ & npm 10+** (verified with Node v22.21.1).
4. **MongoDB 7+** (local MongoDB Community Server, Docker Compose, or MongoDB Atlas connection string).
5. **Redis 7+** (optional locally; only required if `RATE_LIMIT_USE_REDIS=true`).

## 1. Configure Environment Variables
### Backend (`backend/.env` or shell environment)
Copy `backend/.env.example` and set:
- `MONGODB_URI` (e.g., `mongodb://localhost:27017/nearly_dev` or your MongoDB Atlas URI)
- `JWT_SECRET` (random string >= 64 characters)

### Frontend (`.env` in repository root)
Copy `.env.example` to `.env`:
```env
VITE_API_BASE_URL=/api/v1
VITE_WS_URL=/ws
VITE_API_PROXY_TARGET=http://localhost:8080
```

## 2. Start Dependencies (Optional via Docker Compose)
```bash
docker compose up -d mongodb redis
```

## 3. Run the Spring Boot Backend (`http://localhost:8080`)
```bash
mvn -f backend/pom.xml spring-boot:run
```
In `dev` profile (`SPRING_PROFILES_ACTIVE=dev`), `DevSeedInitializer` seeds categories, plans, and demo accounts (`ananya@nearly.local`, `roast@nearly.local`, `admin@nearly.local`, password `NearlyDemo#2026`).

## 4. Run the React Frontend (`http://localhost:5173`)
```bash
npm install
npm run dev
```
With `VITE_API_PROXY_TARGET=http://localhost:8080` set, Vite disables `dev/localApiMiddleware.ts` and proxies all `/api/v1` and `/ws` traffic directly to Spring Boot.

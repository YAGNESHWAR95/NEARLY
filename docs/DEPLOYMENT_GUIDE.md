# NEARLY Deployment Guide

## 1. Production Security & Configuration Checklist
- Set `SPRING_PROFILES_ACTIVE=prod` (`nearly.seed.enabled=false`, `nearly.security.cookie-secure=true`, `nearly.rate-limit.use-redis=true`).
- Provide a strong 64+ character `JWT_SECRET` via secret manager; never commit `.env`.
- Point `MONGODB_URI` to a **MongoDB Atlas** cluster (M10+ with replica set and automated backups) and ensure `auto-index-creation` or migration scripts create the `2dsphere` index on `business_branches.location`.
- Configure `FRONTEND_ORIGIN` to the exact HTTPS frontend origin.
- Configure external S3-compatible object storage + CDN (`STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `CDN_BASE_URL`) and external transcoding workers for production video processing.
- Configure a real payment provider integration before enabling `PAYMENT_MODE` in production.

## 2. Building Artifacts
### Backend JAR / Docker Image
```bash
mvn -f backend/pom.xml clean package -DskipTests
docker build -t nearly-backend:1.0.0 ./backend
```

### Frontend Static Bundle
```bash
npm ci
npm run build
```
Serve `dist/` from a CDN or reverse proxy (Nginx/Cloudflare) routing `/api/v1/*` and `/ws` to the Spring Boot service.

# NEARLY — Production Readiness Report

**Date:** 2026-12-18  
**Stack:** React 18 + Vite + TypeScript + Tailwind CSS | Java 21 + Spring Boot 3.4.5 + Spring Security + MongoDB

---

## Overall Readiness Matrix

| Domain | Classification | Evidence / Notes |
|---|---|---|
| Backend Build & Unit/MockMvc/Hardening Suite | **PASS** | `mvn -f backend/pom.xml package` — 24 tests passed, 0 failures; `MongoIntegrationTest` skipped (Docker absent) |
| Frontend Tests, TypeScript Lint & Vite Prod Build | **PASS** | `npm test` (12/12), `npm run lint` (0 errors), `npm run build` (`dist/` bundle) |
| MongoDB Connectivity & `2dsphere` Geospatial Queries | **PASS** | Verified against live standalone MongoDB (`127.0.0.1:27017/nearly_dev`) |
| Live Full-Stack API & WebSocket Integration | **PASS** | 40/40 REST + `/ws` checks passed via Vite proxy -> Spring Boot -> MongoDB |
| Live Browser QA (Playwright Headless Chrome) | **PASS** | 23/23 checks passed across Customer, Merchant, Admin, Desktop/Tablet/Mobile, 0 console/5xx errors |
| Production Security Hardening | **PASS** | Hardened `application-prod.yml`, JWT placeholder rejection, Redis fail-closed mode, security headers, upload caps |
| Cloud Object Storage Adapter (`S3CompatibleMediaStorageService`) | **PASS (Code/Unit)** / **NOT TESTED (Live Cloud)** | SigV4 presigner, CDN URL builder, credential guard & delete implemented and unit-tested; live cloud upload requires external S3/R2 bucket credentials |
| Redis Distributed Rate Limiting | **PASS (Unit/Mock)** / **NOT TESTED (Live Redis)** | Redis-backed + fail-closed logic verified in `ProductionHardeningTest`; live `redis-server` not installed locally |
| Docker Compose Multi-Container Build & Boot | **NOT TESTED** | `docker` CLI / Docker Engine not installed on host; `Dockerfile`, `Dockerfile.frontend`, `docker-compose.yml`, and `nginx.conf` hardened and verified syntactically |
| Cloud Deployment (Vercel + Render/Railway + Atlas) | **NOT TESTED** | Deployment procedure & `vercel.json` / `nginx.conf` prepared; not deployed to live cloud accounts |

---

## Production Improvements Implemented

1. **Production Configuration (`backend/src/main/resources/application-prod.yml`):**
   - Disabled dev data seeding (`nearly.seed.enabled=false`).
   - Required `JWT_SECRET` and `MONGODB_URI` with no hardcoded secret fallbacks; `JwtService` throws `IllegalStateException` at startup if the dev placeholder secret is used when `cookieSecure=true`.
   - Disabled Swagger/OpenAPI endpoints by default (`OPENAPI_ENABLED=false`), set `management.endpoint.health.show-details: never`, enabled `server.shutdown: graceful`, and tightened log levels (`WARN` for framework internals).
2. **Redis Rate Limiting (`RateLimitingService.java`):**
   - Added `failClosedOnRedisError` (`true` in `application-prod.yml`) so Redis outages fail closed instead of silently allowing unlimited distributed traffic.
3. **Cloud-Compatible Media Storage (`S3CompatibleMediaStorageService.java`, `LocalMediaStorageService.java`):**
   - Added S3/R2-compatible SigV4 pre-signed `PUT`/`DELETE` + CDN URL delivery when `STORAGE_MODE=s3` (failing fast if credentials are missing).
   - Hardened `LocalMediaStorageService` with strict 50 MB stream byte cap, MIME checks, null-byte/path-traversal guards, and safe file deletion.
4. **Containers & SPA Routing (`docker-compose.yml`, `backend/Dockerfile`, `nginx.conf`, `vercel.json`):**
   - Added `frontend` service, healthchecks on `mongodb`, `redis`, and `backend`, persistent volumes (`nearly_mongo_data`, `nearly_redis_data`, `nearly_uploads`), `client_max_body_size 55M`, security headers, and SPA `try_files` / Vercel rewrites.

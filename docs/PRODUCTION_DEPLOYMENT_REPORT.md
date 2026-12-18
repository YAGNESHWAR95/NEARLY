# NEARLY — Production Deployment & Launch Preparation Report

**Date:** 2026-12-18  
**Frontend Stack:** React 18, JavaScript, JSX, Vite 5.4.21, Tailwind CSS 3.4.16  
**Backend Stack:** Java 21 bytecode (`javac` release 21 on JDK 24.0.2), Spring Boot 3.4.5, Spring Security, JWT, WebSocket  
**Database:** MongoDB (`spring-boot-starter-data-mongodb`)

---

## 1. Executive Classification Matrix

| Workstream | Classification | Evidence / Notes |
|---|---|---|
| Phase 1 — Documentation & Config Audit | **PASS** | Inspected `FINAL_INTEGRATION_REPORT.md`, `REACT_JAVASCRIPT_MIGRATION_REPORT.md`, `DEPLOYMENT_GUIDE.md`, `SECURITY_AUDIT_REPORT.md`, `PRODUCTION_READINESS_REPORT.md`, `DEPLOYMENT_CHECKLIST.md`, YAML configs, Dockerfiles, `nginx.conf`, `vercel.json`, and security/storage classes |
| Phase 2 — MongoDB Atlas Readiness & Indexes | **PASS (Schema/Local Runtime)** / **NOT TESTED (Live Atlas)** | Verified `@GeoSpatialIndexed(GEO_2DSPHERE)` (`business_branches`), `@Indexed(expireAfter = "0s")` TTL (`refresh_tokens`, `password_reset_tokens`), unique/compound indexes, and `MONGODB_URI` pooling guidance; live MongoDB Atlas cluster URI not supplied |
| Phase 3 — Backend Production Config & Render Blueprint | **PASS (Local Prod JAR)** / **BLOCKED (Live Render Deploy)** | Hardened `application-prod.yml`, `NearlyProperties`, `AuthController`, `SecurityConfig`, `WebSocketConfig`, `GlobalExceptionHandler`; added `render.yaml`; verified live `prod`-profile startup/shutdown/guards against `127.0.0.1:27017`; `render` CLI not installed & no Render credentials supplied |
| Phase 4 — Frontend Vercel Config & Prod Build | **PASS (Build/SPA/CORS)** / **BLOCKED (Live Vercel Deploy)** | `vercel.json` hardened with SPA rewrites, immutable `/assets/` cache header, and security headers; `vite build` succeeded (`dist/`); `dev/localApiMiddleware.js` excluded from production bundle; `vercel` CLI not installed & no Vercel token supplied |
| Phase 5 — Cloud Media Storage (`S3CompatibleMediaStorageService`) | **PASS (Unit/Guard)** / **NOT TESTED (Live S3/R2)** | Verified SigV4 pre-signer, fail-fast missing credential check, path traversal guard, `STORAGE_MODE=s3` prod default; live cloud bucket upload awaits S3/R2 credentials |
| Phase 6 — Redis Rate Limiting | **PASS (Unit/Disabled Fallback)** / **NOT TESTED (Live Redis)** | Wired `REDIS_PASSWORD`, `REDIS_SSL`, and `2s` timeout in `application.yml`; bounded local fallback cleanup in `RateLimitingService`; unit-tested enabled/disabled/fail-closed paths (`ProductionHardeningTest`); `redis-server` not installed locally |
| Phase 7 — Production Security Hardening & Regression Suite | **PASS** | Placeholder `JWT_SECRET` rejected at `prod` startup (`IllegalStateException`); `GlobalExceptionHandler` returns `404` (not `500`) on disabled `/v3/api-docs` and `/swagger-ui.html`; `SameSite=None` requires `cookieSecure=true`; multi-origin CORS rejects `*`; 24/25 Maven tests passed (`1` skipped Docker Testcontainers) |
| Phase 8 — Cloud Deployment & Live Cloud Smoke Tests | **BLOCKED / NOT TESTED** | Local `prod`-profile runtime checks passed on `http://127.0.0.1:8089`; external deployment to Vercel, Render, MongoDB Atlas, Redis, and S3/R2 not executed because external cloud credentials and CLIs (`vercel`, `render`, `docker`) are absent |

---

## 2. Production Audit Findings & Fixes Implemented

1. **Cross-Site Refresh Cookie Compatibility for Vercel + Render (`AuthController.java`, `NearlyProperties.java`, `JwtService.java`):**
   - *Finding:* `AuthController` hardcoded `.sameSite("Lax")`, which causes browsers to omit the `nearly_refresh_token` `HttpOnly` cookie on cross-origin `POST /api/v1/auth/refresh` requests between Vercel (`*.vercel.app`) and Render (`*.onrender.com`).
   - *Fix:* Added configurable `COOKIE_SAME_SITE` (`nearly.security.cookie-same-site`, defaulting to `Lax` in `application.yml` and `None` in `application-prod.yml`). Enforced validation in `NearlyProperties.SecurityProps#resolvedCookieSameSite()` and `JwtService` startup so `SameSite=None` fails fast unless `COOKIE_SECURE=true`.

2. **Multi-Origin CORS & WebSocket Support (`NearlyProperties.java`, `SecurityConfig.java`, `WebSocketConfig.java`):**
   - *Finding:* Single-string `FRONTEND_ORIGIN` could not allow both primary custom domains and Vercel domains without wildcard `*` (which is invalid with `allowCredentials(true)`).
   - *Fix:* Added `SecurityProps#allowedFrontendOrigins()` supporting comma-separated origins, trimming whitespace, and rejecting `*` at startup. Applied to both HTTP CORS and WebSocket `/ws` origins.

3. **Disabled Swagger / OpenAPI Returning `500` Instead of `404` in `prod` (`GlobalExceptionHandler.java`):**
   - *Finding:* Live `SPRING_PROFILES_ACTIVE=prod` testing caught HTTP `500 INTERNAL_ERROR` on `GET /v3/api-docs` when `OPENAPI_ENABLED=false`, because Spring Boot 3's `NoResourceFoundException` fell into `@ExceptionHandler(Exception.class)`.
   - *Fix:* Added explicit `@ExceptionHandler` mappings in `GlobalExceptionHandler` for `NoResourceFoundException` / `NoHandlerFoundException` (`404 NOT_FOUND`), `HttpMessageNotReadableException` / `MissingServletRequestParameterException` (`400 BAD_REQUEST`), and `HttpRequestMethodNotSupportedException` (`405 METHOD_NOT_ALLOWED`). Re-tested live: `/v3/api-docs` and `/swagger-ui.html` now return `404`.

4. **Redis TLS / Password Support & Bounded In-Memory Fallback (`application.yml`, `RateLimitingService.java`):**
   - *Finding:* Managed cloud Redis services (Upstash, Render Key Value, Redis Cloud) require `REDIS_PASSWORD` and often TLS (`REDIS_SSL=true`), which were not exposed in `application.yml`.
   - *Fix:* Added `spring.data.redis.password`, `spring.data.redis.timeout: 2s`, and `spring.data.redis.ssl.enabled`, plus bounded stale-window pruning (`size > 5000`) for single-node fallback in `RateLimitingService`.

5. **Render Blueprint, Production Profile Defaults & Static Assets (`render.yaml`, `application-prod.yml`, `vercel.json`, `.env.example`, `backend/.env.example`):**
   - Created [`render.yaml`](../render.yaml) targeting `backend/Dockerfile`, `/actuator/health`, managed Key Value (`nearly-redis`), and `sync: false` secrets.
   - Set `application-prod.yml` defaults: `STORAGE_MODE=s3`, `COOKIE_SAME_SITE=None`, `COOKIE_SECURE=true`, `RATE_LIMIT_USE_REDIS=true`, `RATE_LIMIT_FAIL_CLOSED=true`, `OPENAPI_ENABLED=false`, `PAYMENT_MODE=disabled`, response compression enabled, `server.shutdown: graceful`.
   - Updated [`vercel.json`](../vercel.json) with `/assets/(.*)` immutable caching and `Permissions-Policy`, and updated `.env.example` reference from `.ts` to `dev/localApiMiddleware.js`.

---

## 3. Automated Verification Results (After Final Edits)

| Suite / Command | Result | Details |
|---|---|---|
| Backend Maven Build & Tests (`mvn -f backend/pom.xml package`) | **PASS** *(24/25 passed, 1 skipped)* | `AdminServiceTest` (2), `AuthServiceTest` (5), `DiscoveryAndRedemptionControllerTest` (3), `MerchantAndRedemptionTest` (5), `ProductionHardeningTest` (5), `SecurityAuthorizationTest` (4); `MongoIntegrationTest` skipped (Docker not installed) |
| Production Startup Guard (`prod` + dev placeholder `JWT_SECRET`) | **PASS** | Failed fast at startup with `IllegalStateException: Production JWT_SECRET must not use the default development placeholder.` (exit code `1`) |
| Live `prod` Profile Security Probe (`nearly-backend-1.0.0.jar --server.port=8089` + MongoDB `nearly_prod_smoke`) | **PASS** | `/actuator/health` -> `200 {"status":"UP"}`; `/swagger-ui.html` -> `404`; `/v3/api-docs` -> `404`; `/actuator/metrics` -> `401`; `OPTIONS` CORS `https://nearly.vercel.app` -> `ACAC: true`; `POST /api/v1/auth/register` -> `201` with `Set-Cookie: ... Secure; HttpOnly; SameSite=None` |
| Frontend Unit & Contrast Tests (`npm test`) | **PASS** *(12/12)* | `contrast.test.js` (3), `components.test.jsx` (5), `routes.test.jsx` (4) |
| Frontend Lint (`npm run lint`) | **PASS** | `eslint .` — 0 errors, 0 warnings |
| Frontend Production Build (`npm run build`) | **PASS** | `vite build` — `dist/index.html` (0.97 kB), CSS (29.00 kB), JS (379.53 kB) |

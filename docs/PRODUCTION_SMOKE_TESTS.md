# NEARLY — Production Smoke Tests & Verification Matrix

**Date:** 2026-12-18  
**Classification Legend:** `PASS` | `FAIL` | `BLOCKED` | `NOT TESTED`

---

## 1. Executed Local `prod`-Profile Smoke Tests (`http://127.0.0.1:8089` + MongoDB `nearly_prod_smoke`)

Executed directly against the packaged `backend/target/nearly-backend-1.0.0.jar` running with `SPRING_PROFILES_ACTIVE=prod`:

| Check | Endpoint / Command | Expected Result | Observed Result | Status |
|---|---|---|---|---|
| Dev placeholder secret guard | `SPRING_PROFILES_ACTIVE=prod` + default placeholder `JWT_SECRET` | Startup aborted (`IllegalStateException`) | Exited with code `1`: `Production JWT_SECRET must not use the default development placeholder.` | **PASS** |
| Health check privacy | `GET /actuator/health` | `200`, `{"status":"UP"}`, no details | `200 {"status":"UP"}` (`show-details: never`) | **PASS** |
| Swagger UI disabled in prod | `GET /swagger-ui.html` | Not exposed (`404`) | `404` (`NOT_FOUND` JSON from `GlobalExceptionHandler`) | **PASS** |
| OpenAPI spec disabled in prod | `GET /v3/api-docs` | Not exposed (`404`) | `404` (`NOT_FOUND` JSON from `GlobalExceptionHandler`) | **PASS** |
| Protected Actuator metrics | `GET /actuator/metrics` (unauthenticated) | `401` | `401` | **PASS** |
| Cross-origin CORS preflight | `OPTIONS /api/v1/discovery/nearby` (`Origin: https://nearly.vercel.app`) | Allowed exact origin + credentials | `Access-Control-Allow-Origin: https://nearly.vercel.app`, `Access-Control-Allow-Credentials: true` | **PASS** |
| Customer registration & refresh cookie | `POST /api/v1/auth/register` | `201` + `HttpOnly; Secure; SameSite=None` | `201` + `Set-Cookie: nearly_refresh_token=...; Path=/api/v1/auth; Max-Age=604800; Secure; HttpOnly; SameSite=None` | **PASS** |

> Local integration note: Full end-to-end flows across `dev` profile + MongoDB (`Registration`, `Login`, `Logout`, `Nearby discovery`, `Business details`, `Offers`, `Redemption`, `Merchant dashboard`, `Video binary upload`, `Admin RBAC`, `WebSocket`) also passed prior to TypeScript->JS migration (`40/40` API checks in `FINAL_INTEGRATION_REPORT.md`) and after JS migration (`23/23` Playwright browser QA checks in `REACT_JAVASCRIPT_MIGRATION_REPORT.md`).

---

## 2. Live Cloud Production Smoke Tests (Vercel + Render + MongoDB Atlas + S3/R2 + Redis)

> **Blocker:** `vercel`, `render`, `railway`, `docker`, and `redis-server` CLIs are not installed on this workstation, and no MongoDB Atlas, Render, Vercel, S3/R2, or managed Redis credentials were provided. No external cloud resources were deployed in this session.

| Smoke Test Case | Target Environment | Pre-requisite / Blocker | Status |
|---|---|---|---|
| Frontend homepage & SPA routing (`/`, `/discover`, `/merchant`, `/admin`) | Vercel HTTPS URL (`https://<app>.vercel.app`) | Requires Vercel project deployment & `VITE_API_BASE_URL` / `VITE_WS_URL` set | **NOT TESTED** |
| Customer Registration, Login & Refresh Cookie Rotation | Vercel HTTPS -> Render HTTPS | Requires live Render + Atlas deployment | **NOT TESTED** |
| Logout & Refresh Cookie Clearance | Vercel HTTPS -> Render HTTPS | Requires live Render + Atlas deployment | **NOT TESTED** |
| Nearby Discovery (`$geoNear`) & Business Details | Render -> MongoDB Atlas | Requires Atlas `MONGODB_URI` with seeded/created businesses and `2dsphere` index | **NOT TESTED** |
| Offers Listing & Single-Use Offer Redemption | Render -> MongoDB Atlas | Requires live Render + Atlas deployment | **NOT TESTED** |
| Merchant Dashboard & Analytics | Vercel -> Render -> Atlas | Requires live Render + Atlas deployment | **NOT TESTED** |
| Merchant Video Upload Intent & Direct S3/R2 Upload | Render -> S3 / Cloudflare R2 + CDN | Requires `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `CDN_BASE_URL`, and bucket CORS | **NOT TESTED** |
| Admin Authorization & RBAC (`403` enforcement) | Render (`prod`) | Verified locally via MockMvc & local `dev` E2E; live cloud verification awaits deploy | **NOT TESTED** |
| WebSocket Connectivity (`wss://<backend>/ws`) | Vercel -> Render | Requires live Render HTTPS WebSocket proxy | **NOT TESTED** |
| Live Redis Rate Limiting (`429 RATE_LIMITED`) & Fail-Closed (`RATE_LIMIT_FAIL_CLOSED=true`) | Render <-> Managed Redis | Verified via Mockito unit tests in `ProductionHardeningTest`; live `redis-server` not available locally | **NOT TESTED** |
| MongoDB Atlas Persistence Across Service Restart | Render -> MongoDB Atlas | Verified on local standalone MongoDB; live Atlas check awaits cluster URI | **NOT TESTED** |

---

## 3. Post-Deployment Smoke Verification Script Reference

Once Render and Vercel URLs and MongoDB Atlas credentials are provisioned, run:

```bash
# 1. Health & locked-down diagnostics
curl -i https://<render-backend>/actuator/health
curl -i https://<render-backend>/swagger-ui.html   # Expect 404
curl -i https://<render-backend>/v3/api-docs       # Expect 404
curl -i https://<render-backend>/actuator/metrics  # Expect 401

# 2. CORS & Auth registration/login
curl -i -X OPTIONS https://<render-backend>/api/v1/discovery/nearby \
  -H "Origin: https://<vercel-frontend>" \
  -H "Access-Control-Request-Method: GET"

curl -i -c cookies.txt -X POST https://<render-backend>/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"<user>","password":"<password>"}'

# 3. Refresh-token rotation using HttpOnly cookie
curl -i -b cookies.txt -c cookies.txt -X POST https://<render-backend>/api/v1/auth/refresh

# 4. Discovery & SPA routes
curl -i "https://<render-backend>/api/v1/discovery/nearby?lat=12.9784&lng=77.6408&radius=2000"
curl -I https://<vercel-frontend>/discover   # Expect 200 (Vercel SPA rewrite)
```

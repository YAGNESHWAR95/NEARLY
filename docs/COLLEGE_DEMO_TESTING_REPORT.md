# NEARLY — College Demonstration Testing Report

**Date:** 2026-12-18  
**Classification Legend:** `PASS` | `FAIL` | `BLOCKED` | `NOT TESTED`

---

## 1. Automated Verification Summary (Executed Locally After All Changes)

| Check / Suite | Command | Result | Scope & Observed Details |
|---|---|---|---|
| Backend Maven Build & Unit/MockMvc Suite | `mvn -f backend/pom.xml package` | **PASS** *(25 passed, 1 skipped)* | Compiled 94 Java source files (`release 21`) and ran `AdminServiceTest` (2), `AuthServiceTest` (5), `DiscoveryAndRedemptionControllerTest` (3), `MerchantAndRedemptionTest` (5), `ProductionHardeningTest` (6 — incl. JWT placeholder guard, Redis/local rate limiters, S3/local storage guards, multi-origin CORS/SameSite=None guard, and `CollegeDemoSeedInitializer` missing-password vs 10-business seeding), `SecurityAuthorizationTest` (4). `MongoIntegrationTest` was **SKIPPED** (Docker Testcontainers unavailable). |
| Frontend Unit, Contrast & Component Tests | `npm test` | **PASS** *(13 passed)* | `src/test/contrast.test.js` (3 WCAG 2.2 AA contrast suites), `src/test/components.test.jsx` (6 component/URL-resolution suites incl. `resolveApiUrl`), `src/test/routes.test.jsx` (4 route/theme/role guard suites). |
| Frontend ESLint Check | `npm run lint` | **PASS** | `eslint .` — 0 errors, 0 warnings across JS/JSX codebase. |
| Frontend Vercel-Targeted Production Build | `VITE_API_BASE_URL=https://nearly-backend.onrender.com/api/v1` `VITE_WS_URL=wss://nearly-backend.onrender.com/ws` `npm run build` | **PASS** | `vite build` completed in `7.99s` (`dist/index.html` 0.97 kB, CSS 29.00 kB, JS 379.76 kB); `Select-String` confirmed **0** occurrences of `localApiMiddleware`, `http://localhost:8080`, or `http://localhost:5173` inside `dist/`. |

---

## 2. Live `SPRING_PROFILES_ACTIVE=demo` Integration Verification (`demo_profile_verify.mjs` against Spring Boot + MongoDB)

Executed against packaged `backend/target/nearly-backend-1.0.0.jar` (`--spring.profiles.active=demo`, `DEMO_SEED_ENABLED=true`, `FRONTEND_ORIGIN=https://nearly-demo.vercel.app`, `RENDER_EXTERNAL_URL=https://nearly-backend.onrender.com`, MongoDB `127.0.0.1:27017/nearly_demo_*`):

| Integration Check | Observed Result | Status |
|---|---|---|
| Health Endpoint (`/actuator/health`) | `200 {"status":"UP"}` (details suppressed) | **PASS** |
| OpenAPI / Swagger Disabled (`/swagger-ui.html`, `/v3/api-docs`) | Both returned `404` (`NOT_FOUND`) | **PASS** |
| CORS Preflight (`Origin: https://nearly-demo.vercel.app`) | `Access-Control-Allow-Origin: https://nearly-demo.vercel.app`, `Allow-Credentials: true` | **PASS** |
| 10-Business Demo Dataset Discovery (`GET /api/v1/discovery/nearby`) | Returned `9` VERIFIED businesses & `9` active offers (`10th` business kept `PENDING` for Admin demo) | **PASS** |
| Customer Registration & Cookie Attributes | `201 Created`; `Set-Cookie: nearly_refresh_token=...; Path=/api/v1/auth; Secure; HttpOnly; SameSite=None` | **PASS** |
| Seeded Customer Login & Refresh-Token Rotation | `200 OK`; `POST /api/v1/auth/refresh` rotated refresh token | **PASS** |
| Saved Business & Offer Redemption | `POST /customers/me/saved` (`201`) & `POST /offers/{id}/redemptions` (`201`, token `NRL-...`) | **PASS** |
| Merchant Offer Creation | `POST /merchant/offers` (`201 Created`) persisted & broadcast | **PASS** |
| Merchant Media Upload & Render URL Resolution | Upload intent (`201`) -> `PUT` binary upload (`200`) -> publish (`200`, `videoUrl` = `https://nearly-backend.onrender.com/api/v1/media/...`) | **PASS** |
| Disabled Payment Guard (`PAYMENT_MODE=disabled`) | `POST /merchant/subscription/checkout` returned `400 PAYMENT_PROVIDER_UNCONFIGURED` | **PASS** |
| Role-Based Access Control (`RBAC`) | Merchant request to `/admin/verifications` returned `403 Forbidden` | **PASS** |
| Admin Verification & Content Moderation | Admin approved the `PENDING` demo business (`VERIFIED`) & dismissed the seeded `OPEN` report (`200`) | **PASS** |
| Authenticated WebSocket Connectivity (`/ws`) | Received real-time `offer.published`, `video.processing.updated`, and `moderation.status.updated` envelopes | **PASS** |

**Result:** **13/13** live `demo`-profile full-stack checks passed.

---

## 3. Cloud Environment Verification Status (Vercel + Render + MongoDB Atlas M0 + Cloudflare R2)

| Cloud Target | Status | Reason / What Remains |
|---|---|---|
| Live Render Deployment (`https://<service>.onrender.com`) | **NOT TESTED** *(awaiting user deploy)* | No Render account credentials or `render` CLI on host |
| Live Vercel Deployment (`https://<app>.vercel.app`) | **NOT TESTED** *(awaiting user deploy)* | No Vercel account credentials or `vercel` CLI on host |
| Live MongoDB Atlas M0 Connectivity | **NOT TESTED** *(awaiting user Atlas URI)* | Verified against local MongoDB; requires user's Atlas M0 `MONGODB_URI` |
| Live Cloudflare R2 Upload (`STORAGE_MODE=s3`) | **NOT TESTED** *(awaiting user R2 keys)* | SigV4 presigner & missing-credential guard passed unit tests; live upload requires R2 bucket & keys |

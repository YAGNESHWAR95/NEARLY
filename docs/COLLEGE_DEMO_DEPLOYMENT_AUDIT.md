# NEARLY — Free Cloud Deployment Audit (College Demonstration)

**Date:** 2026-12-18  
**Target Free-Tier Stack:**
1. **Vercel** (Hobby / Free Tier) — React 18 + JavaScript + Vite + Tailwind CSS Frontend
2. **Render** (Free Web Service) — Java 21 + Spring Boot 3.4.5 Docker Backend
3. **MongoDB Atlas M0** (Free Shared Cluster, 512 MB) — Primary Database + `2dsphere` Geo + TTL Indexes
4. **Cloudflare R2** (Free Tier 10 GB, optional) — S3-Compatible Media Storage & Public CDN Delivery

---

## 1. Existing Configuration Audit Summary

| Component / File | Pre-Audit Finding | Action Required for Free College Demo |
|---|---|---|
| [`render.yaml`](../render.yaml) | Provisioned paid `plan: starter` web service, paid `nearly-redis` `keyvalue` service, `RATE_LIMIT_USE_REDIS=true`, `RATE_LIMIT_FAIL_CLOSED=true`, and required S3 storage (`STORAGE_MODE=s3`). | Update `render.yaml` to `plan: free`, remove paid Redis service, use `SPRING_PROFILES_ACTIVE=demo`, `RATE_LIMIT_USE_REDIS=false` (bounded single-instance rate limiter), and allow `STORAGE_MODE=local` default (with ephemeral warning) or optional Cloudflare R2 `s3`. |
| Backend Profiles (`application.yml`, `application-prod.yml`) | `application-prod.yml` forces `use-redis: true`, `fail-closed-on-redis-error: true`, and `STORAGE_MODE=s3`; `application.yml` defaults `CDN_BASE_URL` to `http://localhost:8080/api/v1/media`. | Create [`backend/src/main/resources/application-demo.yml`](../backend/src/main/resources/application-demo.yml) tuned for single-instance Render Free tier: `use-redis=false` (bounded in-memory fallback active), `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=None`, `CDN_BASE_URL=${CDN_BASE_URL:${RENDER_EXTERNAL_URL:}/api/v1/media}` (eliminating `localhost` leaks), `OPENAPI_ENABLED=false`, `PAYMENT_MODE=disabled`. |
| [`backend/Dockerfile`](../backend/Dockerfile) | Multi-stage `maven:3.9.9-eclipse-temurin-21` -> `eclipse-temurin:21-jre-alpine`, non-root user `nearly`, exposes `8080`, healthcheck on `/actuator/health`. | Valid for Render Docker deployment; document JVM heap cap guidance (`JAVA_TOOL_OPTIONS=-XX:MaxRAMPercentage=70.0`) for Render Free tier (512 MB RAM). |
| [`vercel.json`](../vercel.json) & Root Vite Config | `package.json` (`npm run build` -> `dist/`), `vite.config.js` (`proxyTarget` disables `dev/localApiMiddleware.js` in prod builds), `vercel.json` has SPA rewrite `/(.*) -> /index.html` and security headers. | Compatible with Vercel free tier without changes to root directory; ensure `VITE_API_BASE_URL` (`https://<render-app>.onrender.com/api/v1`) and `VITE_WS_URL` (`wss://<render-app>.onrender.com/ws`) are set and `VITE_API_PROXY_TARGET` is unset. |
| [`src/api/services.js`](../src/api/services.js) (`uploadVideoBinary`) | **BUG FOUND:** When `STORAGE_MODE=local`, backend returns relative `uploadUrl` (`/api/v1/media/upload/{videoId}`). Calling `fetch(uploadUrl)` directly from Vercel would send `PUT` to Vercel (`*.vercel.app`) instead of Render! | Resolve `/api/v1/...` relative upload URLs against `API_BASE_URL` (`VITE_API_BASE_URL`) inside `client.js`/`services.js`, while passing absolute pre-signed R2 URLs (`https://...`) straight through without Bearer auth headers. |
| Authentication, Cookies, CORS & WebSocket | `JwtService` enforces >=32-char secret & rejects dev placeholder; `AuthController` sets `HttpOnly` refresh cookie (`COOKIE_SECURE`, `COOKIE_SAME_SITE=None`); `SecurityConfig` & `WebSocketConfig` enforce `FRONTEND_ORIGIN` (`allowedFrontendOrigins()`). | Set `FRONTEND_ORIGIN` to the exact HTTPS Vercel URL (`https://<app>.vercel.app`), `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=None`. Verify cross-origin cookie + CORS + WebSocket in tests. |
| Rate Limiting (`RateLimitingService`, `RateLimitFilter`) | Protects `/auth/login` & `/auth/register` (20/min), `/discovery` & `/search` (120/min), and `/redemptions` & `/reports` (30/min). Includes >5000-entry stale window cleanup in local `ConcurrentHashMap`. | Safe & active for a single Render Free instance with `RATE_LIMIT_USE_REDIS=false`. Document limitation: in-memory counters reset on container spin-down/restart and do not share state across multiple instances. |
| Media Storage (`LocalMediaStorageService`, `S3CompatibleMediaStorageService`) | `LocalMediaStorageService` validates MIME (`mp4`/`webm`/`quicktime`), caps streams at 50 MB, and blocks path traversal. `S3CompatibleMediaStorageService` signs SigV4 `PUT`/`DELETE` URLs for S3/Cloudflare R2 (`region=auto`). | Explicitly warn that Render Free filesystem (`/app/uploads`) is **ephemeral and wiped on sleep/redeploy**; configure Cloudflare R2 (`STORAGE_MODE=s3`) for persistent uploaded videos. |
| Demonstration Seed Data (`DevSeedInitializer.java`) | Only seeds 1 business (`Copper Kettle Roasters`), 1 customer, 1 merchant, 1 admin, and hardcodes `"NearlyDemo#2026"` for local dev only. | Add `CollegeDemoSeedInitializer.java` (`nearly.demo-seed.enabled=true`) seeding **10 fictional businesses** across all 6 categories, offers, products, video placeholders, customer/merchant/admin accounts reading passwords strictly from environment variables (`DEMO_CUSTOMER_PASSWORD`, `DEMO_MERCHANT_PASSWORD`, `DEMO_ADMIN_PASSWORD`) with zero hardcoded credentials. |
| Environment Variables | `.env.example` / `backend/.env.example` focus on local/full-prod. | Document exact free-tier variables for Render, Vercel, Atlas M0, and optional Cloudflare R2 in [`docs/COLLEGE_DEMO_ENVIRONMENT_VARIABLES.md`](./COLLEGE_DEMO_ENVIRONMENT_VARIABLES.md). |

---

## 2. Free-Tier Constraints Identified
1. **Render Free Web Service:** Sleeps after 15 minutes of inactivity (30–60s cold start on first request), 512 MB RAM ceiling (set `JAVA_TOOL_OPTIONS=-XX:MaxRAMPercentage=70.0`), ephemeral local filesystem.
2. **MongoDB Atlas M0:** 512 MB storage limit, shared vCPU/RAM, maximum 500 concurrent connections; use `maxPoolSize=15&minPoolSize=1` in the demo connection string to stay well below M0 connection limits.
3. **Vercel Hobby Tier:** Static SPA hosting, non-commercial use, HTTPS only, automatic preview/production deploys.
4. **Cloudflare R2 Free Tier:** 10 GB storage/month, zero egress fees; requires bucket CORS configuration for browser `PUT` from the Vercel domain (`https://<app>.vercel.app`).

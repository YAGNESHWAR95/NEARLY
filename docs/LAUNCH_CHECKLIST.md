# NEARLY — Production Launch Checklist

Use this checklist when provisioning cloud infrastructure and executing the production go-live.

---

## 1. MongoDB Atlas Setup
- [ ] Provision MongoDB Atlas **M10+** cluster (replica set + automated snapshots + point-in-time recovery enabled).
- [ ] Configure Atlas Network Access IP allowlist (restrict to Render outbound IPs or VPC peering — avoid `0.0.0.0/0` in production).
- [ ] Create a least-privilege database user (`readWrite` scoped only to the `nearly_prod` database).
- [ ] Construct `MONGODB_URI` with connection pooling and majority write concern:
  `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/nearly_prod?retryWrites=true&w=majority&maxPoolSize=50&minPoolSize=5&connectTimeoutMS=10000&socketTimeoutMS=20000`
- [ ] Confirm `auto-index-creation=true` (or run index script) builds:
  - `2dsphere` index on `business_branches.location`
  - TTL index (`expireAfter = "0s"`) on `refresh_tokens.expiresAt` and `password_reset_tokens.expiresAt`
  - Unique/compound indexes on `users.email`, `saved_items`, `redemptions`, `offers`, `analytics_events`

## 2. Cloud Object Storage & CDN (S3 / Cloudflare R2)
- [ ] Create a dedicated media bucket (e.g., `nearly-media-prod`) with public CDN domain (`CDN_BASE_URL`) and no directory listing.
- [ ] Configure bucket CORS to allow `PUT` and `HEAD` from `https://<your-vercel-domain>` with `Content-Type` header allowed.
- [ ] Generate scoped API credentials (`STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`) restricted to the media bucket.
- [ ] Verify video upload intent -> direct `PUT` upload -> CDN playback for MP4/WebM/MOV files (<= 50 MB).

## 3. Managed Redis (Render Key Value / Upstash)
- [ ] Provision managed Redis (or deploy via [`render.yaml`](../render.yaml) which provisions `nearly-redis` alongside `nearly-backend`).
- [ ] Set `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` (if external), and `REDIS_SSL=true` (for Upstash/TLS Redis).
- [ ] Confirm `RATE_LIMIT_USE_REDIS=true` and `RATE_LIMIT_FAIL_CLOSED=true`.

## 4. Backend Deployment on Render (`render.yaml` / `backend/Dockerfile`)
- [ ] Create Web Service from repository using [`render.yaml`](../render.yaml) or Docker runtime (`./backend/Dockerfile`, context `./backend`).
- [ ] Set Health Check Path to `/actuator/health`.
- [ ] Set all required production environment variables in Render Dashboard:
  - `SPRING_PROFILES_ACTIVE=prod`
  - `MONGODB_URI` (Atlas SRV connection string)
  - `JWT_SECRET` (generated 64+ character random secret; never use dev placeholder)
  - `FRONTEND_ORIGIN=https://<your-vercel-domain>` (comma-separated if multiple custom domains)
  - `COOKIE_SECURE=true`
  - `COOKIE_SAME_SITE=None` (required for cross-origin Vercel -> Render refresh cookies; use `Lax` if served on same root domain/proxy)
  - `STORAGE_MODE=s3`, `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `CDN_BASE_URL`
  - `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_SSL`, `RATE_LIMIT_USE_REDIS=true`, `RATE_LIMIT_FAIL_CLOSED=true`
  - `PAYMENT_MODE=disabled` (until live payment gateway + signed webhooks are integrated)
  - `OPENAPI_ENABLED=false`
- [ ] Provision initial `ADMIN` account safely out-of-band (public self-registration cannot assign `ADMIN`).

## 5. Frontend Deployment on Vercel (`vercel.json`)
- [ ] Connect Git repository to Vercel (Framework Preset: `Vite`, Build Command: `npm run build`, Output Directory: `dist`).
- [ ] Verify [`vercel.json`](../vercel.json) SPA rewrite (`/(.*) -> /index.html`) and security/cache headers are active.
- [ ] Set Vercel Environment Variables (Production):
  - `VITE_API_BASE_URL=https://<your-render-backend>/api/v1`
  - `VITE_WS_URL=wss://<your-render-backend>/ws`
  - Leave `VITE_API_PROXY_TARGET` unset (production build excludes `dev/localApiMiddleware.js`).
- [ ] Trigger Vercel production deployment and confirm `FRONTEND_ORIGIN` on Render matches the exact HTTPS Vercel domain(s).

## 6. Go-Live Security & Smoke Verification
- [ ] Execute every check in [`PRODUCTION_SMOKE_TESTS.md`](./PRODUCTION_SMOKE_TESTS.md) Section 3 against the live HTTPS URLs.
- [ ] Verify rate limiting (`429`) and Redis connectivity under load.
- [ ] Verify Customer, Merchant, and Admin workflows plus `wss://` real-time updates in Chrome/mobile browsers with zero console or `5xx` errors.

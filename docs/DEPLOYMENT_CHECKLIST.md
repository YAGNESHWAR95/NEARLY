# NEARLY — Production Deployment Checklist

## 1. Pre-Deployment Infrastructure Setup
1. **MongoDB Atlas:**
   - Provision an M10+ replica set cluster (or M0 for staging).
   - Configure IP allowlist / VPC peering for the backend host and create a least-privilege database user.
   - Verify the `2dsphere` index on `business_branches.location` and TTL indexes on `refresh_tokens.expiresAt` and `password_reset_tokens.expiresAt` (created automatically via `spring.data.mongodb.auto-index-creation=true`).
2. **Redis (Recommended for Multi-Instance Rate Limiting):**
   - Provision managed Redis (Upstash / Redis Cloud / ElastiCache).
   - Set `REDIS_HOST`, `REDIS_PORT`, `RATE_LIMIT_USE_REDIS=true`, `RATE_LIMIT_FAIL_CLOSED=true`.
3. **Object Storage + CDN (Recommended for Production Video Delivery):**
   - Create a private/CDN-fronted S3 or Cloudflare R2 bucket.
   - Set `STORAGE_MODE=s3`, `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `CDN_BASE_URL`.
   - Configure bucket CORS to allow `PUT` from `FRONTEND_ORIGIN`.

## 2. Backend Deployment (Render / Railway / AWS ECS via `backend/Dockerfile`)
- Build context: `./backend`, Dockerfile: `./backend/Dockerfile`.
- Health check path: `/actuator/health`.
- Required environment variables:
  - `SPRING_PROFILES_ACTIVE=prod`
  - `PORT=8080`
  - `MONGODB_URI=<atlas-connection-string>`
  - `JWT_SECRET=<random-64-char-secret>`
  - `FRONTEND_ORIGIN=https://<your-frontend-domain>`
  - `COOKIE_SECURE=true`
  - `REDIS_HOST=<redis-host>`, `REDIS_PORT=6379`
  - `STORAGE_MODE=s3` (plus S3/CDN variables)
  - `PAYMENT_MODE=disabled` (until live gateway integration + verified webhooks are added)

## 3. Frontend Deployment (Vercel or Docker Nginx)
### Option A — Vercel (Recommended for Static SPA)
- `vercel.json` is configured with SPA fallback rewrites (`/(.*) -> /index.html`) and security headers.
- Set environment variables in Vercel project settings:
  - `VITE_API_BASE_URL=https://<your-backend-domain>/api/v1`
  - `VITE_WS_URL=wss://<your-backend-domain>/ws`
  - Leave `VITE_API_PROXY_TARGET` unset (production builds never include `dev/localApiMiddleware.ts`).
- Build command: `npm run build` | Output directory: `dist`.

### Option B — Self-Hosted Docker (`docker-compose.yml` + `Dockerfile.frontend` + `nginx.conf`)
- Configure `.env` with production `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_ORIGIN`, and `SPRING_PROFILES_ACTIVE=prod`.
- Run `docker compose up -d --build`.

## 4. Post-Deployment Smoke Tests (Run Against Live URLs)
- [ ] `GET https://<backend>/actuator/health` -> `200 {"status":"UP"}` (details hidden)
- [ ] `GET https://<backend>/swagger-ui.html` -> disabled/blocked in `prod`
- [ ] `GET https://<frontend>/` -> homepage loads without console/network errors
- [ ] Register & login customer (`POST /api/v1/auth/login`) -> `HttpOnly` refresh cookie + JWT received
- [ ] Nearby discovery (`GET /api/v1/discovery/nearby`) -> returns active verified offers
- [ ] Offer redemption (`POST /api/v1/offers/{id}/redemptions`) -> issues token and persists in MongoDB
- [ ] Merchant dashboard (`/merchant`) -> loads analytics and subscription plans
- [ ] Admin RBAC check -> customer/merchant requests to `/api/v1/admin/*` return `403`
- [ ] WebSocket (`/ws?token=...`) -> connects over `wss://`

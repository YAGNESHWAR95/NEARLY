# Frontend & Backend Integration Guide

## 1. Proxy & Middleware Behavior
In `vite.config.ts`:
- When `VITE_API_PROXY_TARGET=http://localhost:8080` is configured in `.env`, Vite proxies both `/api/v1` and `/ws` (`ws: true`) directly to Spring Boot, and `dev/localApiMiddleware.ts` is **not loaded**.
- Production builds (`npm run build`) never include `dev/localApiMiddleware.ts`.

## 2. Token Refresh Flow (`src/api/client.ts` <-> `AuthController`)
1. `AuthContext` stores the JWT access token in memory (`setAccessToken`) and persists session metadata.
2. When a protected API call returns `401 Unauthorized`, `apiRequest` calls `POST /api/v1/auth/refresh` with `{ refreshToken }` and `credentials: 'include'`.
3. `AuthController` validates and rotates the refresh token in MongoDB (`refresh_tokens`), updates the `nearly_refresh_token` HttpOnly cookie, and returns `{ accessToken, refreshToken, expiresAt, user }`.
4. `apiRequest` retries the original request with the new Bearer token.

## 3. WebSocket Integration (`src/api/realtime.ts` <-> `WebSocketConfig`)
- `NearlyRealtimeClient` connects to `ws://localhost:5173/ws?token=<JWT>` (proxied to `ws://localhost:8080/ws`).
- `JwtWebSocketHandshakeInterceptor` validates the JWT and binds `userId`, `role`, and `businessId` to the socket session.
- `NearlyWebSocketHandler` emits `RealtimeEventEnvelope` payloads matching `08_API_AND_EVENT_CATALOG.md`, and `realtime.ts` deduplicates by `eventId` and re-fetches authoritative state on reconnect.

## 4. Integration Fixes Applied
- `MerchantSubscriptionPage.tsx` now fetches active plans via `GET /api/v1/subscriptions/plans` (`subscriptionApi.getPlans()`) so `/api/v1/admin/**` remains strictly restricted to `ADMIN` / `MODERATOR`.
- `MerchantVideosPage.tsx` now executes direct `PUT` uploads against relative `/api/v1/media/upload/{videoId}` URLs returned by Spring Boot as well as external signed `http(s)` URLs.

# NEARLY Authentication & Security

## 1. Password & Token Strategy
- **Passwords**: Hashed with BCrypt (strength 12). Password hashes are never serialized in DTOs or logged.
- **Access tokens**: Short-lived HMAC-SHA256 JWT (`nearly.security.jwt-access-expiration-ms`, default 15 minutes) containing `sub` (userId), `email`, `role`, and `businessId`.
- **Refresh tokens**: Opaque 32-byte random tokens stored as SHA-256 hashes in `refresh_tokens` with MongoDB TTL expiration.
- **Refresh-token rotation & reuse detection**: Every `POST /api/v1/auth/refresh` marks the presented token `used=true` and issues a new token in the same `familyId`. If a `used` or `revoked` token is replayed, the entire `familyId` is revoked immediately.
- **HttpOnly cookie compatibility**: Refresh cookies are set with `HttpOnly`, `SameSite=Lax`, `path=/api/v1/auth` alongside the JSON `refreshToken` expected by `src/api/client.ts`.

## 2. Authorization & Ownership Enforcement
- **Role-based access control** via Spring Security (`SecurityConfig`) + method-level `@PreAuthorize`:
  - `CUSTOMER`: discovery, saved items, redemptions, profile, reports.
  - `MERCHANT_OWNER` / `MERCHANT_STAFF`: merchant endpoints scoped strictly via `MerchantService.requireOwnedBusiness(...)`.
  - `MODERATOR`: verification and moderation queues.
  - `ADMIN`: full admin access including plan configuration, user suspension, and audit logs.
- **Self-registration hardening**: `POST /api/v1/auth/register` rejects `ADMIN` or `MODERATOR` roles (`403 Forbidden`).
- **Suspended user enforcement**: `JwtAuthenticationFilter` checks `UserStatus == ACTIVE` on every request so blocked accounts lose access immediately.

## 3. Rate Limiting & CORS
- `RateLimitFilter` enforces per-IP limits on `/api/v1/auth/*` (20/min), `/api/v1/discovery/*` and `/api/v1/search` (120/min), and `/redemptions` / `/reports` (30/min).
- Uses Redis (`StringRedisTemplate`) when `nearly.rateLimit.useRedis=true` and degrades gracefully to bounded in-memory counters if Redis is unreachable.
- CORS restricts origins to `FRONTEND_ORIGIN` (`http://localhost:5173` in local dev).

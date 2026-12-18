# NEARLY — Production Security Audit Report

**Date:** 2026-12-18  
**Scope:** Spring Security, JWT/Refresh Lifecycle, Authorization, Media Uploads, Rate Limiting, Headers, Secrets & Infrastructure.

| Security Control | Status | Details / Verification |
|---|---|---|
| JWT Secret Strength & Prod Guard | **PASS** | `JwtService` enforces `>= 32` chars and rejects the dev placeholder secret when `cookieSecure=true` (`ProductionHardeningTest`) |
| Refresh-Token Rotation & Reuse Detection | **PASS** | Refresh tokens hashed with SHA-256 (`refresh_tokens` TTL index); replaying a used token revokes the entire `familyId` (`AuthServiceTest`, live E2E `401`) |
| Cookie Security (`HttpOnly`, `SameSite`, `Secure`) | **PASS** | `nearly_refresh_token` uses `HttpOnly`, `SameSite=Lax`, scoped path `/api/v1/auth`, and `cookie-secure: true` in `application-prod.yml` |
| HTTPS / Proxy Forward Headers | **PASS** | `server.forward-headers-strategy: native` enabled in `application-prod.yml` for TLS termination behind Nginx/Render/Railway |
| CORS Origin Restrictions | **PASS** | `SecurityConfig` allows only `nearly.security.frontend-origin` (`FRONTEND_ORIGIN`) with explicit methods & headers |
| CSRF Strategy | **PASS** | Stateless Bearer JWT API (`SessionCreationPolicy.STATELESS`); refresh cookie uses `SameSite=Lax` + rotation + token validation |
| Role-Based Access Control (RBAC) | **PASS** | Customer (`403` on `/merchant/**` & `/admin/**`), Merchant (`403` on `/admin/**`), self-reg `ADMIN` blocked (`403`), explicit JSON `accessDeniedHandler` (`SecurityAuthorizationTest`, live E2E) |
| Merchant Business Ownership | **PASS** | `MerchantService.requireOwnedBusiness` checks `ownerUserId` / `staffUserIds` on every business, branch, offer, product, video, analytics, and upload endpoint (`403` verified) |
| File Upload Validation & Path Traversal | **PASS** | `PUT /api/v1/media/upload/**` authenticated & ownership-checked; `LocalMediaStorageService` enforces `video/mp4|webm|quicktime`, 50 MB stream byte cap, and rejects `..`/`\`/null bytes (`ProductionHardeningTest`) |
| Rate Limiting & Redis Fail-Closed | **PASS (Unit)** / **NOT TESTED (Live Redis)** | `RateLimitFilter` throttles auth/geo/redemption/report endpoints; `RateLimitingService` supports Redis (`useRedis=true`) and `failClosedOnRedisError=true` in prod (`ProductionHardeningTest`) |
| Error Message Leakage | **PASS** | `GlobalExceptionHandler` returns structured `ErrorResponse` with `traceId`; internal stack traces are never returned to clients; prod logs suppress debug request bodies |
| Password Reset & Hashing | **PASS** | Passwords hashed with BCrypt strength 12; reset tokens hashed with SHA-256 in TTL-indexed `password_reset_tokens`; password reset revokes active refresh sessions |
| Administrative Audit Logs | **PASS** | Verification approvals/rejections, suspensions, content moderation, plan updates, user blocking, and merchant offer updates persist `AuditLogDocument` entries |
| MongoDB Credentials & Secrets Hygiene | **PASS** | No secrets hardcoded in prod config or committed `.env`; `application-prod.yml` reads `${MONGODB_URI}` and `${JWT_SECRET}` strictly from environment |
| Actuator & OpenAPI Exposure Policy | **PASS** | `application-prod.yml` disables Swagger/OpenAPI by default (`OPENAPI_ENABLED=false`), hides health details (`show-details: never`), and restricts `/actuator/**` (except `/actuator/health`) to `ADMIN` |
| HTTP Security Headers (`Nginx` & `Spring`) | **PASS** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` configured |

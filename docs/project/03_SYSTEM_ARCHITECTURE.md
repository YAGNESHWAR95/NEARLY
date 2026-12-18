# System Architecture

## 1. Recommended stack
- Java 21
- Spring Boot 3.x modular monolith for MVP
- Spring Security + JWT access tokens and rotating refresh tokens
- Spring Data MongoDB
- React + Vite + TypeScript + Tailwind CSS
- Redis for caching, rate limiting and short-lived feed/session data
- WebSocket/STOMP for merchant dashboard updates and offer events
- Object storage (S3-compatible) + CDN for media
- FFmpeg or managed transcoding service for video processing
- Docker, GitHub Actions, centralized logs, metrics and tracing

Use a modular monolith first. Extract services only when measured traffic, team ownership or deployment needs justify it.

## 2. Logical modules
1. Identity & Access
2. Customer Profile & Preferences
3. Merchant & Branch Management
4. Catalog (products/services)
5. Offers & Redemption
6. Media & Video Processing
7. Geospatial Discovery & Ranking
8. Subscription & Billing
9. Analytics & Events
10. Notifications
11. Moderation & Trust
12. Admin & Audit

## 3. Architecture flow
Customer app → API gateway/reverse proxy → Spring Boot modules → MongoDB/Redis/object storage.
Video upload uses a signed upload URL; media processing runs asynchronously; published video metadata is served through CDN.
Location query uses MongoDB geospatial index, then applies active-offer, plan eligibility, category, relevance, freshness, frequency-cap and moderation filters.
WebSocket events notify subscribed clients of offer status changes and dashboard metric updates. Do not stream raw user coordinates to merchants.

## 4. MongoDB collections
### users
`_id, email, passwordHash, displayName, role, status, preferences, createdAt, updatedAt`

### businesses
`_id, ownerUserId, name, description, categories, verificationStatus, status, createdAt`

### branches
`_id, businessId, address, locality, city, location: { type: "Point", coordinates: [longitude, latitude] }, openingHours, status`

Create a `2dsphere` index on `location`.

### products
`_id, businessId, branchIds, title, description, price, currency, mediaIds, status`

### offers
`_id, businessId, branchId, title, description, discountType, discountValue, terms, startAt, endAt, status, redemptionConfig, createdAt`

### videos
`_id, businessId, branchId, mediaId, caption, hashtags, linkedOfferIds, moderationStatus, publishedAt, durationSeconds`

### subscriptions
`_id, businessId, planCode, status, startsAt, endsAt, billingProviderRef, configurationSnapshot`

### redemptions
`_id, offerId, customerId, branchId, tokenHash, status, redeemedAt, idempotencyKey`

### analyticsEvents
`_id, eventType, businessId, branchId, campaignId, pseudonymousActorId, occurredAt, coarseGeoCell, metadata`

Avoid storing raw customer coordinates in analytics events.

### reports / auditLogs / notifications
Store moderation reports, immutable administrative audit records and notification delivery state separately.

## 5. Geospatial query
Use GeoJSON Point with coordinates ordered `[longitude, latitude]`. Use MongoDB `$near` / `$geoNear` with a `2dsphere` index for candidate retrieval. Apply active offer and campaign rules server-side. Validate latitude/longitude ranges and reject malformed input.

Do not assume GPS is exact. Show approximate distance, use a sensible boundary buffer, and allow manual search.

## 6. API outline
- `/api/v1/auth/*`
- `/api/v1/customers/me`
- `/api/v1/discovery/nearby`
- `/api/v1/search`
- `/api/v1/businesses`
- `/api/v1/branches`
- `/api/v1/products`
- `/api/v1/offers`
- `/api/v1/videos`
- `/api/v1/redemptions`
- `/api/v1/merchant/analytics`
- `/api/v1/subscriptions`
- `/api/v1/admin/*`

Use DTOs, validation, consistent error responses, pagination and OpenAPI documentation. Never expose MongoDB documents directly.

## 7. Real-time design
Use WebSocket for:
- Merchant dashboard metric refresh notifications.
- Offer published/paused/expired events.
- Moderation status changes.
- Customer notifications for opted-in saved categories/areas.

Use a message broker when multiple application instances need event fan-out. Events should be versioned and carry IDs, timestamps and minimal payloads. Persist important events before publishing; use an outbox pattern to avoid database/event inconsistency. Clients must reconnect and fetch current state after reconnect.

## 8. Ranking model
Candidate score can combine:
- Distance and configured campaign eligibility.
- Category/search relevance.
- Offer freshness and validity.
- Video/content quality and moderation status.
- User-selected preferences.
- Exposure frequency caps.
- Merchant campaign priority with transparent sponsored labels.

Paid plans must not override safety, offer validity or relevance. Prevent one merchant from dominating the feed.

## 9. Security baseline
- Hash passwords using Argon2id or BCrypt with appropriate parameters.
- Short-lived access tokens; secure refresh-token rotation and revocation.
- Prefer HttpOnly, Secure, SameSite cookies for browser refresh sessions.
- CORS allowlist, CSRF strategy appropriate to cookie auth.
- RBAC + ownership checks on every merchant resource.
- Signed media upload URLs; MIME/type/size/duration validation.
- Malware scanning where applicable.
- Rate limits for login, search, upload, redemption and reports.
- Encrypt secrets and sensitive data at rest/in transit.
- Audit admin and billing actions.
- Never trust plan, role, price or radius supplied by the browser.

## 10. Scalability and resilience
Start modular monolith; stateless API replicas; Redis cache; CDN media; background worker for transcoding/notifications/analytics aggregation; MongoDB replica set and backups. Add queue/broker when asynchronous throughput requires it. Use pagination, query limits, indexes, timeouts, circuit breakers and graceful fallback.

## 11. Deployment environments
Local → development → staging → production. Keep secrets outside source control. Use migrations/index setup as controlled deployment steps. Add health/readiness endpoints and rollback strategy.

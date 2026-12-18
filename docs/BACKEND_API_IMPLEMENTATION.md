# NEARLY Backend API Implementation (`/api/v1`)

OpenAPI/Swagger UI is available at `/swagger-ui.html` and `/v3/api-docs` when the backend runs.

## Error Envelope
All errors from `@RestControllerAdvice` (`GlobalExceptionHandler`) return:
```json
{
  "message": "Human-readable error description",
  "code": "VALIDATION_ERROR",
  "status": 400,
  "traceId": "uuid",
  "timestamp": "2026-12-18T06:00:00Z",
  "fieldErrors": { "email": "must be a well-formed email address" }
}
```

## Authentication Endpoints
| Method | Path | Auth | Request / Notes | Response |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | `{ email, password, displayName, role }` (`CUSTOMER` or `MERCHANT_OWNER`) | `201` `{ accessToken, refreshToken, expiresAt, user }` |
| `POST` | `/api/v1/auth/login` | Public | `{ email, password }` | `200` `{ accessToken, refreshToken, expiresAt, user }` |
| `POST` | `/api/v1/auth/refresh` | Public | `{ refreshToken }` or `nearly_refresh_token` HttpOnly cookie | `200` rotated `AuthSessionResponse` |
| `POST` | `/api/v1/auth/logout` | Optional/Auth | Revokes refresh token family and clears cookie | `204` |
| `POST` | `/api/v1/auth/forgot-password` | Public | `{ email }` | `200` `{ message }` |
| `POST` | `/api/v1/auth/reset-password` | Public | `{ token, newPassword }` | `200` `{ message }` |

## Customer & Discovery Endpoints
| Method | Path | Auth / Role | Notes | Response |
|---|---|---|---|---|
| `GET` | `/api/v1/customers/me` | Authenticated | Returns user profile + `saved` list | `200` |
| `PATCH` | `/api/v1/customers/me` | Authenticated | Updates `displayName`, `preferences`, or `requestDeletion` | `200` |
| `POST` | `/api/v1/customers/me/saved` | Authenticated | `{ targetType, targetId }` | `201` `SavedItemDto` |
| `DELETE` | `/api/v1/customers/me/saved/{savedId}` | Authenticated | Removes user's saved item | `204` |
| `GET` | `/api/v1/customers/me/redemptions` | Authenticated | Lists customer's redemption history | `200` |
| `GET` | `/api/v1/discovery/nearby` | Public | Query: `lat, lng, area, category, radius, page` (`$geoNear` + plan radius enforcement) | `200` `NearbyDiscoveryResponse` |
| `GET` | `/api/v1/search` | Public | Query: `q, area, category, minDiscount, openNow, expiringSoon` | `200` `SearchResponse` |
| `GET` | `/api/v1/businesses/{businessId}` | Public | Full business detail + branches, products, offers, videos | `200` |
| `GET` | `/api/v1/branches/{branchId}` | Public | Branch detail + logs `DIRECTIONS_REQUEST` | `200` |
| `GET` | `/api/v1/offers/{offerId}` | Public | Offer detail + logs `OFFER_VIEW` | `200` |
| `GET` | `/api/v1/videos/feed` | Public | Query: `category, page` | `200` `PaginatedResponse<VideoItemDto>` |
| `POST` | `/api/v1/videos/{videoId}/view` | Public | Increments view counter & records `VIDEO_VIEW` | `204` |
| `GET` | `/api/v1/categories` | Public | Active discovery categories | `200` |
| `GET` | `/api/v1/subscriptions/plans` | Public | Active Silver/Gold/Diamond/Platinum plan catalog | `200` |
| `POST` | `/api/v1/offers/{offerId}/redemptions` | Authenticated | `{ idempotencyKey }` — atomic cap check & unique token | `201` `RedemptionResultDto` |
| `POST` | `/api/v1/reports` | Authenticated | `{ targetType, targetId, reason, details }` | `201` |
| `GET` | `/api/v1/notifications` | Authenticated | Lists notifications for signed-in user | `200` |
| `PATCH` | `/api/v1/notifications/{id}/read` | Authenticated | Marks notification as read | `200` |

## Merchant Endpoints (`MERCHANT_OWNER`, `MERCHANT_STAFF`, `ADMIN`)
| Method | Path | Notes |
|---|---|---|
| `POST` | `/api/v1/merchant/businesses` | Creates business + sets user's `businessId` + provisions trial |
| `PATCH` | `/api/v1/merchant/businesses/{id}` | Ownership-verified profile update |
| `POST` | `/api/v1/merchant/businesses/{id}/branches` | GeoJSON `[lng, lat]` branch creation (checks plan `branchLimit`) |
| `POST` | `/api/v1/merchant/products` | Creates catalog product/service |
| `POST` | `/api/v1/merchant/offers` | Validates `endAt > startAt` & plan `maxActiveOffers`, emits `offer.published` |
| `PATCH` | `/api/v1/merchant/offers/{id}` | Audits offer updates, emits `offer.paused`/`offer.published` |
| `POST` | `/api/v1/merchant/videos/upload-intent` | Validates MIME, <= 50 MB, 3–60s, plan quota -> returns upload URL |
| `PUT` | `/api/v1/media/upload/{videoId}` | Streams video file into `MediaStorageService` |
| `POST` | `/api/v1/merchant/videos/{id}/publish` | Publishes metadata & linked offer, emits `video.processing.updated` |
| `POST` | `/api/v1/merchant/redemptions/verify` | Verifies customer token once (`ISSUED` -> `REDEEMED`) |
| `GET` | `/api/v1/merchant/analytics` | Query: `from, to, branchId` — aggregate funnel metrics only |
| `GET` | `/api/v1/merchant/subscription` | Current merchant subscription & invoices |
| `POST` | `/api/v1/merchant/subscription/checkout` | Server-priced checkout via `PaymentGatewayAdapter` |
| `POST` | `/api/v1/merchant/subscription/cancel` | Cancels renewal |

## Admin Endpoints (`ADMIN`, `MODERATOR`)
| Method | Path | Role | Notes |
|---|---|---|---|
| `GET` | `/api/v1/admin/verifications` | `ADMIN`, `MODERATOR` | Business verification queue |
| `POST` | `/api/v1/admin/businesses/{id}/approve` | `ADMIN`, `MODERATOR` | Approves business + writes audit log |
| `POST` | `/api/v1/admin/businesses/{id}/reject` | `ADMIN`, `MODERATOR` | Rejects business with reason + writes audit log |
| `POST` | `/api/v1/admin/businesses/{id}/suspend` | `ADMIN`, `MODERATOR` | Suspends business + writes audit log |
| `POST` | `/api/v1/admin/businesses/{id}/activate` | `ADMIN`, `MODERATOR` | Reactivates business + writes audit log |
| `GET` | `/api/v1/admin/reports` | `ADMIN`, `MODERATOR` | Moderation report queue |
| `POST` | `/api/v1/admin/content/{id}/moderate` | `ADMIN`, `MODERATOR` | `APPROVED` / `REMOVED` / `DISMISSED` + audit + WS event |
| `GET` | `/api/v1/admin/plans` | `ADMIN` | All plan configurations |
| `PATCH` | `/api/v1/admin/plans/{planCode}` | `ADMIN` | Updates radius/quotas/price + audit log |
| `GET` | `/api/v1/admin/audit-logs` | `ADMIN` | Immutable audit trail |
| `GET` | `/api/v1/admin/users` | `ADMIN` | User directory |
| `PATCH` | `/api/v1/admin/users/{id}/status` | `ADMIN` | Block/activate user + revoke refresh tokens |
| `GET` | `/api/v1/admin/analytics` | `ADMIN` | Platform-wide statistics |

## WebSocket Endpoint (`/ws`)
- Connects with `?token=<JWT>` or `Authorization: Bearer <JWT>`.
- Emits `RealtimeEventEnvelope` JSON frames (`eventId`, `eventType`, `schemaVersion`, `occurredAt`, `businessId`, `resourceId`, `data`) for `offer.published`, `offer.paused`, `offer.expired`, `redemption.created`, `analytics.summary.updated`, `video.processing.updated`, `moderation.status.updated`, `subscription.status.updated`.

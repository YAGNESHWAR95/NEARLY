# API and Real-Time Event Catalog

Base path: `/api/v1`

## Authentication
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

## Customer and discovery
- `GET /customers/me`
- `PATCH /customers/me`
- `GET /discovery/nearby?lat=&lng=&category=&radius=&page=`
- `GET /search?q=&area=&category=`
- `GET /businesses/{businessId}`
- `GET /branches/{branchId}`
- `GET /offers/{offerId}`
- `GET /videos/feed`
- `POST /customers/me/saved`
- `DELETE /customers/me/saved/{savedId}`
- `POST /offers/{offerId}/redemptions`
- `POST /reports`

## Merchant
- `POST /merchant/businesses`
- `PATCH /merchant/businesses/{id}`
- `POST /merchant/businesses/{id}/branches`
- `POST /merchant/products`
- `POST /merchant/offers`
- `PATCH /merchant/offers/{id}`
- `POST /merchant/videos/upload-intent`
- `POST /merchant/videos/{id}/publish`
- `GET /merchant/analytics?from=&to=&branchId=`
- `GET /merchant/subscription`
- `POST /merchant/subscription/checkout`

## Admin
- `GET /admin/verifications`
- `POST /admin/businesses/{id}/approve`
- `POST /admin/businesses/{id}/reject`
- `GET /admin/reports`
- `POST /admin/content/{id}/moderate`
- `GET /admin/plans`
- `PATCH /admin/plans/{planCode}`
- `GET /admin/audit-logs`

## API conventions
- Validate every request.
- Use UTC ISO-8601 timestamps.
- Use cursor or page-based pagination with maximum page size.
- Return stable error codes and trace/request IDs.
- Document all endpoints in OpenAPI.
- Never return password hashes, refresh tokens, private coordinates or provider secrets.
- Treat client-supplied radius as a filter request only; server applies plan policy.

## Real-time events
Authenticated channels, scoped to the user's role and business:
- `offer.published`
- `offer.paused`
- `offer.expired`
- `redemption.created`
- `analytics.summary.updated`
- `video.processing.updated`
- `moderation.status.updated`
- `subscription.status.updated`

Event envelope:
```json
{
  "eventId": "uuid",
  "eventType": "redemption.created",
  "schemaVersion": 1,
  "occurredAt": "2026-12-18T05:30:00Z",
  "businessId": "business-id",
  "resourceId": "redemption-id",
  "data": {}
}
```

Do not include customer latitude/longitude, email, phone or movement history in broadcast events. Clients deduplicate by eventId and re-fetch authoritative state after reconnect.

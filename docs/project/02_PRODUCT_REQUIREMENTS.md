# Product Requirements Document (PRD)

## 1. Product scope
NEARLY is a responsive web/mobile-ready local discovery marketplace for customers, merchants and administrators.

## 2. Roles
- **CUSTOMER:** discover, search, save, follow, navigate, redeem and report.
- **MERCHANT_OWNER:** manage business profile, branches, staff, products, videos, offers and subscription.
- **MERCHANT_STAFF:** perform explicitly permitted branch tasks.
- **ADMIN:** verify businesses, moderate content, manage categories, plan settings, disputes and platform analytics.
- **MODERATOR:** review reports and content within assigned permissions.

Use role-based and resource-level authorization. A merchant must only manage businesses/branches they own or are assigned to.

## 3. Customer requirements
- Sign up/sign in and manage profile.
- Choose location permission: while using app, approximate location, or manual location.
- Browse nearby feed in list, map and short-video formats.
- Search business, product, category, area and offer keywords.
- Filter by distance, category, discount range, rating, open status and expiry.
- View offer details, eligibility, exclusions, dates and redemption method.
- Save/follow businesses and share public links.
- Request directions through an external maps app.
- Report misleading, expired or inappropriate content.
- Control notification preferences and delete account/request data deletion.

## 4. Merchant requirements
- Register and submit business verification details.
- Create one or more branches with map pin and address.
- Add products/services with photos, descriptions and optional price.
- Upload short videos with caption, tags and linked offers/products.
- Create offers with start/end time, terms, redemption code/QR or merchant confirmation.
- Pause, edit or expire campaigns.
- View analytics by date, branch, campaign and content.
- Manage subscription, invoices and billing history.
- Invite staff with scoped permissions.

## 5. Admin requirements
- Review merchant verification.
- Approve/reject or request changes to videos/offers.
- Manage reports, takedowns and appeals.
- Configure plan radius, quotas, feature flags and pricing.
- Manage categories, locations and prohibited content.
- View marketplace health, audit logs and suspicious activity.
- Suspend accounts and revoke sessions where justified.

## 6. Core user journeys
### Customer nearby discovery
Open app → choose location mode → nearby candidates retrieved → rank by relevance/freshness/distance → show offer cards/reels → open detail → save, navigate or redeem.

### Merchant publishes an offer
Sign in → complete business verification → select branch → create offer → upload video → moderation/validation → publish → monitor analytics.

### Offer redemption
Customer opens active offer → app presents unique or campaign redemption token → merchant verifies token or confirms redemption → backend marks token redeemed once → analytics updates.

## 7. Offer data rules
Required: title, description, business/branch, category, startAt, endAt, terms, status, redemption method. Optional: discount type/value, product links, quantity cap, per-user limit, coupon code, image/video.

Rules:
- endAt must be after startAt.
- Expired offers cannot be redeemed.
- Redemption must be atomic and idempotent.
- Merchant edits to material offer terms should be audited.
- Customer-facing times use local timezone while storage uses UTC.
- Discount claims must be validated and not misleading.

## 8. Location rules
- Ask permission only when the feature needs it.
- Provide manual area search if denied.
- Avoid continuous background tracking in MVP.
- Send only the location precision needed for the query.
- Use server-side geospatial query and subscription eligibility.
- Return distance bands or rounded distance where exact distance is unnecessary.
- Do not expose customer coordinates to merchants.
- Apply rate limits and location-query abuse controls.

## 9. Non-functional requirements
- Responsive, accessible interface.
- API versioning and backward-compatible changes.
- Secure authentication, authorization and secrets management.
- Pagination for feeds/search.
- Media processing asynchronous and resilient.
- Observability: structured logs, metrics, traces and alerting.
- Backups and tested restore procedures.
- Configurable plans and feature flags without redeploying.
- Graceful degradation if map, notification or video service is unavailable.

## 10. MVP exclusions
- Live customer tracking by merchants.
- Public display of individual customer movement.
- Complex loyalty wallet.
- Multi-country tax and billing.
- Automated AI approval without human appeal.
- Open-ended livestreaming.

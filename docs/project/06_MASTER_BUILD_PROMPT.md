# Master Prompt for Antigravity / AI Coding Agent

You are a principal software architect, senior Java/Spring Boot engineer, senior React engineer, product designer and QA lead. Build **NEARLY**, a production-oriented nearby offers and local discovery marketplace.

## Product
Customers discover local businesses, short promotional videos, products, tourist places and time-limited discounts. Merchants register businesses and branches, upload short videos, create offers and inspect aggregate engagement analytics. Discovery uses opt-in location or manual area search. Subscription plans are Silver, Gold, Diamond and Platinum with configurable campaign eligibility radii and feature quotas.

## Non-negotiable technology
- Java 21
- Spring Boot 3.x
- Spring Security
- Spring Data MongoDB / MongoDB Atlas
- React + Vite + TypeScript
- Tailwind CSS
- Redis where justified
- WebSocket/STOMP for authenticated real-time updates
- Docker and environment-based configuration

Do not replace this stack without asking. Use a modular monolith for the initial release, with clear module boundaries.

## First task: inspect, plan and scaffold
1. Inspect the existing repository before changing files.
2. Preserve working code and report existing structure.
3. Create `docs/` and keep documentation aligned with implementation.
4. Create backend and frontend structure with clear README instructions.
5. Add `.env.example`; never commit secrets.
6. Create a phased implementation checklist and implement in small, testable increments.
7. Do not claim a feature is complete unless code and tests exist.

## Backend requirements
Create modules for identity, customer profiles, merchants, branches, products, offers, videos/media, geospatial discovery, subscriptions, redemptions, analytics, notifications, moderation and admin.

Use:
- DTOs and Bean Validation.
- Service/repository/controller separation.
- Consistent API response/error format.
- Global exception handling.
- OpenAPI documentation.
- Ownership checks on every merchant-owned resource.
- Role-based authorization for CUSTOMER, MERCHANT_OWNER, MERCHANT_STAFF, MODERATOR and ADMIN.
- Secure password hashing, short-lived access tokens and refresh-token rotation/revocation.
- Audit logs for admin, billing and offer changes.
- Pagination and rate limiting.

Never trust role, price, plan, radius, business ownership or subscription status supplied by the frontend.

## MongoDB requirements
Create collections for users, businesses, branches, products, offers, videos, subscriptions, redemptions, analyticsEvents, reports, notifications and auditLogs.

Branch locations must use GeoJSON Point with `[longitude, latitude]` and a `2dsphere` index. Add indexes for common status/date/business queries. Document index creation and test geospatial queries.

## Location requirements
- Ask for location permission only when needed.
- Provide manual city/area/map-pin search.
- Do not implement covert or continuous background tracking.
- Do not expose customer coordinates or movement history to merchants.
- Compute discovery eligibility on the server.
- Make plan radius settings configurable in persistent configuration.
- Return approximate distance, not unnecessary exact coordinates.
- Validate coordinate ranges and rate-limit location queries.

## Offers and redemption
Offer fields include title, description, business/branch, category, startAt, endAt, terms, discount details, status and redemption configuration. Reject invalid dates. Expire offers automatically or at query time. Use unique, single-use redemption tokens; redemption must be atomic and idempotent. Record only necessary analytics.

## Video and media
Use signed direct-to-object-storage uploads. Validate MIME type, file size, duration and ownership. Store metadata in MongoDB. Process video asynchronously; support processing, ready, failed and rejected states. Serve media through CDN. Never proxy large video files through ordinary Spring controllers.

## Discovery
Build nearby search, category filters, keyword search, distance filters, discount filters, trending and most-visited lists. Rank by relevance, freshness, distance, content quality and frequency caps. Paid promotion must be labeled. Do not let paid reach override offer validity, moderation or user relevance.

## Real-time requirements
Use authenticated WebSocket channels for merchant dashboard updates, offer status changes and moderation status. Do not broadcast private customer data. Include reconnect behavior, event IDs, timestamps, versioning and idempotent client handling. Persist important events and use an outbox pattern if publishing through a broker.

## Frontend design direction
Create a distinctive, polished, mobile-first product — not a generic admin template.
Brand: NEARLY.
Visual concept: “urban discovery meets editorial travel journal.”
Palette:
- Midnight Ink `#101827`
- Electric Coral `#FF6B5E`
- Citrus `#D7F36A`
- Warm Paper `#F7F4EC`
- Lagoon `#36B8A5`
- Muted Slate `#738092`

Use expressive typography, high-contrast offer chips, editorial cards, map/list toggle, a vertical video discovery surface, hand-drawn location-pin/compass/route doodles, subtle grain and restrained motion. Ensure text contrast and accessible focus states. Avoid excessive gradients, clutter and tiny text.

Customer navigation: Discover, Map, Saved, Profile.
Merchant navigation: Overview, Offers, Videos, Analytics, Branches, Subscription.
Admin navigation: Verification, Moderation, Plans, Reports, Audit.

Build loading, empty, error, offline, permission-denied and expired-offer states. Add responsive layouts and reduced-motion support.

## Testing requirements
Write unit, integration, API, frontend and end-to-end tests. Include authentication/authorization, cross-merchant access, geospatial boundary, denied location, expired offers, redemption race conditions, webhook replay, video validation, WebSocket reconnect, privacy and accessibility cases. Tests must run from documented commands.

## Delivery requirements
Provide:
- Working source code, not just mockups.
- `.env.example` and setup instructions.
- Docker Compose for local dependencies where useful.
- MongoDB indexes/seed data.
- API docs and sample requests.
- Automated test suite and test report.
- Architecture and deployment docs.
- CI workflow.
- Security and privacy checklist.
- Demo accounts only in local seed data, never production.
- Clear list of incomplete features and known limitations.

## Development rules
Implement in vertical slices. After each slice, run tests and fix failures before continuing. Do not use fake hardcoded data in production flows. Do not expose secrets. Do not add hidden tracking. Do not invent payment success. Use payment-provider sandbox and verified webhooks. Ask before adding paid external services or changing core architecture.

Start by inspecting the repository and presenting a concise implementation plan. Then implement Phase 1 only.

## Mandatory color psychology and accessibility requirements
Color choices across every frontend screen must follow the `07_FRONTEND_DESIGN_SYSTEM.md` color psychology and semantic token system. Do not add arbitrary hex values in individual components.

Use the brand palette intentionally: Midnight Blue for trust and structure, Coral for meaningful action/discovery, Fresh Lime for restrained opportunity cues, Lagoon Teal for reassurance/success, Warm Ivory for comfortable light surfaces and Slate for secondary information. These are hypotheses about common associations, not universal psychological facts; validate them with user testing.

Create centralized light and dark theme tokens and semantic tokens for success, warning, error, information, disabled, focus and borders. Use semantic status colors consistently. Customer, merchant and admin experiences should have different accent intensity but one coherent brand identity. Keep maps calm and offer/video content visually dominant.

Enforce WCAG 2.2 AA contrast targets (4.5:1 normal text, 3:1 large text, and applicable non-text UI contrast). Test all component states and both themes. Never communicate status through color alone. Add accessible labels/icons, visible focus, color-vision checks, grayscale chart support and reduced-motion behavior. Run automated contrast tests in CI where practical. Document any exceptions and fix failures before release.

Do not claim that a color causes a specific emotion or increases conversion. Treat color psychology as a design hypothesis and validate with representative customer and merchant usability testing.

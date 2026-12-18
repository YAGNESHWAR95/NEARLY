# NEARLY — Nearby Offers & Local Discovery

A location-aware short-video marketplace connecting customers with local businesses, offers, products, events and places to visit.

## Product promise
Discover useful places and offers around you without searching through saved social-media posts.

## Documentation
- `01_BUSINESS_PLAN.md` — business model, launch strategy, revenue and risks.
- `02_PRODUCT_REQUIREMENTS.md` — roles, user journeys and functional requirements.
- `03_SYSTEM_ARCHITECTURE.md` — recommended technical architecture and data model.
- `04_SUBSCRIPTIONS_AND_REACH.md` — Silver, Gold, Diamond and Platinum plan rules.
- `05_TEST_CASES.md` — functional, API, security, location and performance test cases.
- `06_MASTER_BUILD_PROMPT.md` — master prompt for an AI coding agent.
- `07_FRONTEND_DESIGN_SYSTEM.md` — visual identity, palette, components and UX direction.
- `08_API_AND_EVENT_CATALOG.md` — API outline and real-time event contract.

## Recommended technology
- Java 21, Spring Boot 3.x, Spring Security, Spring Data MongoDB
- React + Vite + TypeScript + Tailwind CSS
- MongoDB Atlas with geospatial indexes
- Redis for caching, rate limits and ephemeral presence
- WebSocket/STOMP or Socket.IO gateway for live updates
- Object storage + CDN for video and image delivery
- Docker, CI pipeline, centralized logs, metrics and tracing

## Important product principles
1. Location is opt-in. Explain why it is needed and provide manual location/search alternatives.
2. Never continuously track a customer in the background without explicit, revocable permission.
3. Use server-side eligibility checks; do not trust a radius or subscription tier sent by the client.
4. Distinguish video views, profile visits, navigation intent, verified redemptions and actual footfall.
5. Make offers truthful, time-bounded and easy to report.
6. Start with a limited pilot area before expanding city-wide.
7. Keep subscription reach, ranking and ad labeling transparent.

## Build sequence
Discovery/MVP scope → UX prototype → auth and business onboarding → offers/videos → geospatial discovery → redemption and analytics → subscription billing → observability and scale testing.

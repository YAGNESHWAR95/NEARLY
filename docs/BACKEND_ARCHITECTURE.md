# NEARLY Backend Architecture

## 1. Architecture Pattern
The NEARLY backend is built as a **modular monolith** in **Java 21 + Spring Boot 3.4.5** using MongoDB as the primary database, Redis (optional with in-memory fallback) for rate limiting, and authenticated WebSockets (`/ws`) for real-time updates.

## 2. Package & Module Structure
```text
com.nearly
├── admin           # Verification review, moderation queue, plans config, user blocking, audit logs
├── analytics       # Privacy-safe event tracking & merchant/admin aggregations
├── authentication  # Register, login, refresh-token rotation, logout, password reset
├── business        # Businesses, GeoJSON branches, products/services
├── category        # Discovery categories
├── common          # Shared pagination & SHA-256 hashing utilities
├── config          # Properties binding, MongoDB auditing, OpenAPI, dev seed initializer
├── customer        # Customer profile, preferences, saved items
├── discovery       # Geospatial $geoNear discovery, search, feeds
├── exception       # ApiException & GlobalExceptionHandler (@RestControllerAdvice)
├── location        # Coordinate validation, Haversine distance, coarse geo-cell rounding
├── merchant        # Merchant business/branch/product/offer/video management & ownership checks
├── notification    # Customer notifications
├── offer           # Offers & scheduled offer expiration
├── payment         # Configurable payment gateway boundary (dev-adapter vs prod guard)
├── realtime        # Authenticated WebSocket handler & RealtimeEventEnvelope
├── redemption      # Atomic capacity-checked single-use offer redemptions
├── saved           # Saved items persistence
├── security        # JWT service, JwtAuthenticationFilter, RateLimitFilter, SecurityConfig
├── subscription    # Silver/Gold/Diamond/Platinum plan entitlements & checkout
├── user            # User account model & roles
└── video           # Video metadata, upload-intent validation, MediaStorageService abstraction
```

## 3. Core Architectural Safeguards
- **No business logic in controllers**: controllers delegate to domain services and validate input via Bean Validation.
- **Server-side eligibility**: plan radius (`maxRadiusMeters`), active offer quotas, video quotas, and redemption limits are enforced on the server.
- **No raw customer tracking**: analytics events store hashed pseudonymous actor IDs and coarse `~1.1 km` cells only—never raw customer coordinates.
- **No large video binaries in MongoDB**: `MediaStorageService` stores video objects outside MongoDB (`LocalMediaStorageService` in local/single-node mode, replaceable with S3/CDN).

# NEARLY Testing Guide

## 1. Backend Automated Tests
```bash
mvn -f backend/pom.xml test
```
Included suites:
- `AuthServiceTest`: registration, admin self-registration rejection, duplicate email conflict, wrong password / suspended user rejection, refresh-token reuse family revocation.
- `SecurityAuthorizationTest` (`@WebMvcTest` + `MockMvc`): 401 unauthenticated, 403 cross-role enforcement (`CUSTOMER` vs `MERCHANT` vs `ADMIN`).
- `MerchantAndRedemptionTest`: cross-merchant ownership rejection, offer date validation, GeoJSON coordinate validation, video MIME/size validation, expired/duplicate/atomic-cap redemption tests, production payment mode guard.
- `AdminServiceTest`: business approval & plan config updates with audit logging.
- `MongoIntegrationTest` (`@Testcontainers(disabledWithoutDocker = true)`): real MongoDB `2dsphere` geospatial query + atomic redemption integration test when Docker is available.

## 2. Frontend Automated Tests & Build
```bash
npm test      # Vitest WCAG 2.2 AA contrast checks & component accessibility tests
npm run lint  # TypeScript strict check (tsc --noEmit)
npm run build # Production bundle verification
```

## 3. End-to-End Verification Checklist (Customer, Merchant & Admin Portals)
1. **Customer**: Choose area via `LocationPickerModal`, search/filter `/discover`, open `/videos` and `/map`, view `/businesses/:id` and `/offers/:id`, sign in, bookmark an item, redeem an active offer, verify single-use token, submit a report.
2. **Merchant**: Sign in as merchant (`roast@nearly.local`), view `/merchant` overview, update profile/add branch in `/merchant/business`, publish and pause an offer in `/merchant/offers`, upload and publish a video in `/merchant/videos`, inspect funnel metrics in `/merchant/analytics`, review/switch plan in `/merchant/subscription`.
3. **Admin**: Sign in as admin (`admin@nearly.local`), review `/admin/verifications`, moderate a report in `/admin/moderation`, update plan radius/quotas in `/admin/plans`, verify entries in `/admin/audit`.

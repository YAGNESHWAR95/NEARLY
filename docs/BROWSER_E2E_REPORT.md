# NEARLY — Browser End-to-End QA Report

**Runner:** Playwright (`playwright-core` 1.59+ driving local `Google Chrome` headless executable)  
**Target Stack:** React + Vite (`http://localhost:5173`) -> Vite Proxy -> Spring Boot (`http://localhost:8080`) -> MongoDB (`127.0.0.1:27017/nearly_dev`)

---

## Execution Summary: 23 / 23 Checks PASSED

| # | Check | Status | Notes |
|---|---|---|---|
| 1 | Landing page renders on desktop (`1280x800`) | **PASS** | Verified hero headline, search bar, featured offers, zero horizontal overflow |
| 2 | Theme toggle switches light/dark cleanly | **PASS** | `data-theme` toggled `light` -> `dark` -> `light` |
| 3 | Location picker updates area manually | **PASS** | Selected `Koramangala 4th Block`, verified header button updated |
| 4 | Discover page loads offers & businesses from backend | **PASS** | Verified live MongoDB data rendered with zero horizontal overflow |
| 5 | Discover empty state renders cleanly | **PASS** | Searched `zzznonexistent999`, verified empty state & reset button |
| 6 | Videos feed renders (`/videos`) | **PASS** | Verified video cards and merchant attribution |
| 7 | Map explorer renders pins & preview card (`/map`) | **PASS** | Verified interactive pin selection and preview card |
| 8 | Customer registration & redirect to `/discover` (`/register`) | **PASS** | Registered fresh customer account and verified session hydration |
| 9 | Business detail page (`/businesses/:id`) | **PASS** | Verified branch address, hours, products, and offers |
| 10 | Offer detail & save/redeem UI interaction (`/offers/:id`) | **PASS** | Saved offer, redeemed in-store, and showed single-use token |
| 11 | Saved page loads (`/saved`) | **PASS** | Verified saved items persisted across navigation |
| 12 | Profile loads redemption history & notifications (`/profile`) | **PASS** | Verified redemption token & notifications sections |
| 13 | Customer logout redirects home | **PASS** | Session cleared and redirected to `/` |
| 14 | Unauthenticated Merchant & Admin guards | **PASS** | `/merchant` and `/admin` render access prompts without leaking data |
| 15 | Merchant login & overview dashboard (`/merchant`) | **PASS** | Verified metric cards and 7-day SVG + tabular engagement chart |
| 16 | All Merchant portal screens load cleanly | **PASS** | `/merchant/business`, `/offers`, `/videos`, `/analytics`, `/subscription` |
| 17 | Admin login & KPI dashboard (`/admin`) | **PASS** | Verified platform KPIs and recent audit actions |
| 18 | All Admin portal screens load cleanly | **PASS** | `/admin/verifications`, `/moderation`, `/users`, `/plans`, `/audit` |
| 19 | Tablet layout (`768x1024`) responsiveness | **PASS** | Zero horizontal overflow |
| 20 | Mobile layout (`390x844`) responsiveness & bottom nav | **PASS** | Bottom navigation bar visible; zero horizontal overflow |
| 21 | Zero browser console errors | **PASS** | `console.error` count = 0 |
| 22 | Zero uncaught page errors | **PASS** | `pageerror` count = 0 |
| 23 | Zero 5xx server responses | **PASS** | HTTP 5xx count = 0 |

## Issues Found & Fixed During Browser QA
1. **Hard Reload `401` Console Errors (`AuthContext.tsx`):** Child page `useEffect` hooks fired before parent `AuthContext`'s `useEffect` hydrated `inMemoryAccessToken`. Fixed by synchronously hydrating the stored token in `readInitialSession()` during `AuthProvider` state initialization.
2. **Broken `<img>` on Newly Created Businesses (`MerchantService.java`, `BusinessCard.tsx`, `OfferCard.tsx`, `MapExplorerPage.tsx`):** Newly created businesses without uploaded cover images rendered broken image tags. Fixed by assigning a default cover URL on business creation and rendering graceful text fallbacks when `coverImageUrl` / `imageUrl` is empty.
3. **Existing Redemption UX (`OfferDetailPage.tsx`):** Pre-loads existing customer redemptions via `GET /api/v1/customers/me/redemptions` so revisiting an already-redeemed offer displays the issued token instead of prompting a duplicate `409` click.

## Captured Screenshots (Local QA Artifacts)
Screenshots were captured in `scratch/screenshots/` during the Playwright run:
- `01-landing-desktop.png` (Landing desktop view)
- `02-discover-desktop.png` (Customer discovery feed)
- `03-map-desktop.png` (Map explorer)
- `04-offer-detail.png` (Offer detail & redemption)
- `05-merchant-overview.png` (Merchant dashboard & chart)
- `06-admin-overview.png` (Admin KPI & audit dashboard)
- `07-mobile-discover.png` (Mobile 390px discovery view with bottom nav)

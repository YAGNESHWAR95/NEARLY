# NEARLY — Nearby Offers & Local Discovery Frontend

A location-aware short-video local discovery marketplace built with **React + Vite + TypeScript + Tailwind CSS**, following the NEARLY brand identity, color psychology & WCAG 2.2 AA accessibility tokens, and `/api/v1` API contract in [`docs/`](./docs/project/README.md).

## Features implemented

- **Brand & Design System**:
  - Custom SVG logo components (`NearlyLogo`, `NearlyMark`) with `horizontal`, `stacked`, `symbol`, `mono-dark`, `mono-light`, and `appIcon` variants (`src/components/brand/NearlyLogo.tsx`).
  - Centralized light and dark CSS tokens (`src/styles/tokens.css`) calibrated for WCAG 2.2 AA contrast.
  - Respects `prefers-reduced-motion` and provides visible keyboard focus rings + skip links.
- **Customer Experience**:
  - Landing page (`/`), Login / Register / Forgot-password (`/login`, `/register`, `/forgot-password`).
  - Nearby Discovery feed (`/discover`) with opt-in location picker (`precise` once, `approximate`, or `manual` neighborhood fallback), search, category chips, radius, open-now, and ending-soon filters.
  - Short-video discovery feed (`/videos`) with muted-by-default playback, linked offers, save, and share.
  - Interactive Neighborhood Map & List toggle (`/map`) with distinct selected and clearly-labeled Sponsored pins.
  - Business detail (`/businesses/:businessId`) and Offer detail + single-use redemption (`/offers/:offerId`).
  - Saved items (`/saved`) and Profile & privacy preferences (`/profile`).
- **Merchant Portal** (`/merchant/*`):
  - Overview with live WebSocket refresh & separated funnel metrics (`videoViews`, `profileVisits`, `navigationIntents`, `verifiedRedemptions`).
  - Business profile, GeoJSON branch management, and catalog (`/merchant/business`).
  - Offer creation wizard with live preview & date validation (`/merchant/offers`).
  - Direct-upload video workflow with MIME/size/duration validation (`/merchant/videos`).
  - Engagement analytics (`/merchant/analytics`) and Silver/Gold/Diamond/Platinum subscription management (`/merchant/subscription`).
- **Admin Console** (`/admin/*`):
  - Platform overview (`/admin`), Business verification queue (`/admin/verifications`), Content & report moderation (`/admin/moderation`), Plan reach configuration (`/admin/plans`), and immutable Audit logs (`/admin/audit`).

## Getting started

```bash
npm install
npm run dev
```

### Connecting to the Spring Boot backend

Copy `.env.example` to `.env` and set `VITE_API_PROXY_TARGET=http://localhost:8080` (or set `VITE_API_BASE_URL` to your deployed API origin).

When `VITE_API_PROXY_TARGET` is unset during `npm run dev`, `dev/localApiMiddleware.ts` serves the documented `/api/v1` contract locally so all Customer, Merchant, and Admin flows can be tested interactively. That middleware is **dev-only** and is not included in `npm run build`.

## Verification commands

```bash
npm test      # Run Vitest unit, accessibility & WCAG contrast tests
npm run lint  # TypeScript strict type-check
npm run build # Production bundle build
```

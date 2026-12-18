# NEARLY — College Demonstration Presentation Guide

Use this 6-minute script to present **NEARLY** smoothly during your college project evaluation.

---

## Before You Start (2 Minutes Prior)

1. Open `https://<your-render-service>.onrender.com/actuator/health` in a browser tab so the **Render Free tier wakes from sleep** (`{"status":"UP"}`).
2. Open your **Vercel URL** (`https://<your-vercel-app>.vercel.app`) and keep your demo credentials (set during `DEMO_*_PASSWORD` setup) handy:
   - Customer: `customer1@nearly.demo`
   - Merchant (Verified): `merchant1@nearly.demo`
   - Admin: `admin@nearly.demo`

---

## Walkthrough Script (6 Minutes)

### 1. Landing Page & Brand Architecture (45 seconds)
- Show the **NEARLY** custom SVG logo, Warm Ivory + Midnight Blue + Coral palette, and toggle **Light / Dark mode** in the top bar (WCAG 2.2 AA contrast verified).
- Highlight the **Location Selector** (`Indiranagar 100ft Rd`), pointing out **opt-in privacy** (approx GPS, exact GPS once, or manual neighborhood selection—zero background tracking).

### 2. Customer Discovery, Videos & Map Explorer (90 seconds)
- Open **Discover** (`/discover`): show the 9+ verified fictional Bengaluru businesses across **6 categories** (`Restaurants & Cafes`, `Retail & Fashion`, `Local Experiences`, `Services & Wellness`, `Tourist Attractions`, `Events`).
- Filter by category (e.g., `Local Experiences`) and search for `clay` or `coffee`.
- Open **Videos** (`/videos`) to show short-video promotional reels linked directly to offers.
- Open **Map** (`/map`) to show pin clustering, opening status badges, and one-click external directions.

### 3. Authentication, Saving & Single-Use Offer Redemption (90 seconds)
- Click **Sign in** -> log in as `customer1@nearly.demo`.
  - Mention security: short-lived JWT access token in memory + rotated `HttpOnly; Secure; SameSite=None` refresh cookie persisted in MongoDB TTL collection.
- Bookmark/Save a business & open an active offer -> click **Redeem Offer**.
  - Point out server-generated unique code (`NRL-...`), atomic single-use lock preventing duplicate redemption (`409` on replay), and persistence under **Profile -> Redemption History** (`/profile`).

### 4. Merchant Portal & Real-Time WebSocket Update (60 seconds)
- Sign out and log in as `merchant1@nearly.demo` -> navigate to **Merchant Portal** (`/merchant`).
- Show **Analytics** (`Video views`, `Navigation intent`, `Verified redemptions` — transparently separating click intent from real footfall).
- Open **Offers** (`/merchant/offers`) and publish a new offer -> explain real-time **WebSocket (`/ws`)** push notifications (`offer.published`).
- Open **Subscription** (`/merchant/subscription`) -> explain server-enforced reach tiers (`Silver 1km`, `Gold 500m`, `Diamond 200m`, `Platinum`) and why live payment checkout is safely disabled (`PAYMENT_MODE=disabled`).

### 5. Admin Console & Live Verification Approval (60 seconds)
- Sign in as `admin@nearly.demo` -> open **Admin Console** (`/admin`).
- Show platform KPIs, open **Verification** (`/admin/verifications`), and **Approve** the 10th demo business (`Amber Velvet Patisserie` — `PENDING` -> `VERIFIED`).
- Open **Moderation** (`/admin/moderation`) to resolve the open report, then show **Audit Logs** (`/admin/audit`) confirming every Admin action is persisted in MongoDB.

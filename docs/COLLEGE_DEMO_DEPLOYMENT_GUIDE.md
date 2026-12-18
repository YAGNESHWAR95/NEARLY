# NEARLY — Free Cloud Deployment Guide (College Demonstration)

Deploy the complete NEARLY platform at **zero cost ($0/month)** without purchasing a domain or paid infrastructure:
1. **Database:** MongoDB Atlas **M0** (Free 512 MB shared cluster)
2. **Backend:** Render **Free Web Service** (Docker + Java 21 + Spring Boot 3.4.5, `SPRING_PROFILES_ACTIVE=demo`)
3. **Frontend:** Vercel **Hobby** (Free static SPA hosting + HTTPS)
4. **Media Storage (Optional):** Cloudflare **R2 Free Tier** (10 GB/month storage, 0 egress fees)

---

## Step 1: Set Up MongoDB Atlas M0 (Free Database)

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and click **Build a Database**.
2. Choose **M0 FREE** shared tier (select the cloud region closest to your Render region, e.g., Singapore `ap-south-1` / Oregon `us-west-2` / Frankfurt `eu-central-1`).
3. Create a dedicated college demonstration database user (e.g., `nearly_demo_user`) with a strong generated password and **Read and write to any database** (or scoped to `nearly_college_demo`).
4. Under **Network Access**, add `0.0.0.0/0` **temporarily for Render Free Tier** (Render Free web services use dynamic outbound IPs unless static outbound IPs are purchased on paid plans; document this constraint during viva/presentation).
5. Copy the Driver connection string and set the database name to `nearly_college_demo` plus conservative M0 pool limits:
   ```
   mongodb+srv://nearly_demo_user:<URL_ENCODED_PASSWORD>@<cluster>.mongodb.net/nearly_college_demo?retryWrites=true&w=majority&maxPoolSize=15&minPoolSize=1&connectTimeoutMS=10000&socketTimeoutMS=20000
   ```
6. **Index Initialization:** Spring Boot has `spring.data.mongodb.auto-index-creation=true` configured, so `2dsphere` geospatial indexes (`business_branches.location`), TTL expiry indexes (`refresh_tokens.expiresAt`, `password_reset_tokens.expiresAt`), unique indexes, and compound indexes are created automatically on first startup.

---

## Step 2: Deploy Spring Boot Backend on Render (Free Tier)

### Option A — Render Blueprint (`render.yaml`)
1. Push the repository to GitHub (ensure `.env` files are never committed).
2. In the [Render Dashboard](https://dashboard.render.com), click **New + -> Blueprint** and connect your GitHub repository.
3. Render reads [`render.yaml`](../render.yaml) automatically:
   - **Plan:** `free`
   - **Runtime:** `docker` (`./backend/Dockerfile`, context `./backend`)
   - **Health Check:** `/actuator/health`
   - **Profile:** `SPRING_PROFILES_ACTIVE=demo`
   - **Memory Guard:** `JAVA_TOOL_OPTIONS=-XX:MaxRAMPercentage=70.0` (fits inside Render's 512 MB RAM ceiling)
4. Fill in the prompted `sync: false` secrets:
   - `MONGODB_URI`: your MongoDB Atlas M0 URI from Step 1
   - `FRONTEND_ORIGIN`: your Vercel HTTPS URL (after Step 3, e.g., `https://nearly-demo.vercel.app`)
   - *(Initial Demo Seeding Only)* `DEMO_SEED_ENABLED=true`, `DEMO_CUSTOMER_PASSWORD`, `DEMO_MERCHANT_PASSWORD`, `DEMO_ADMIN_PASSWORD` (set `DEMO_SEED_ENABLED=false` after initial population if desired; seeding is also idempotent).

### Option B — Manual Render Web Service
- **Root Directory:** `.` (repository root) or `./backend` with Dockerfile path `Dockerfile`.
- Configure every variable from [`COLLEGE_DEMO_ENVIRONMENT_VARIABLES.md`](./COLLEGE_DEMO_ENVIRONMENT_VARIABLES.md).
- After deploy finishes, copy your live backend origin (e.g., `https://<your-render-service>.onrender.com`) and confirm `GET https://<your-render-service>.onrender.com/actuator/health` returns `200 {"status":"UP"}`.

---

## Step 3: Deploy React JavaScript Frontend on Vercel (Free Hobby Tier)

1. In [Vercel](https://vercel.com), click **Add New... -> Project** and import your GitHub repository.
2. Verify build settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `.` (repository root)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **SPA Fallback & Security Headers:** Automatically read from [`vercel.json`](../vercel.json).
3. Add **Environment Variables** in Vercel Project Settings (**Production**):
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api/v1`
   - `VITE_WS_URL` = `wss://<your-render-service>.onrender.com/ws`
   - Do **not** set `VITE_API_PROXY_TARGET` and never put backend secrets in `VITE_*` variables.
4. Click **Deploy**. Copy the assigned `https://<your-vercel-app>.vercel.app` URL.
5. **Finalize CORS on Render:** Set `FRONTEND_ORIGIN=https://<your-vercel-app>.vercel.app` in Render -> Environment Variables -> **Save, rebuild, and deploy**.

---

## Step 4 (Optional): Configure Cloudflare R2 Free Tier for Persistent Video Uploads

Without R2, Render Free uses `STORAGE_MODE=local` (`/app/uploads`), which is **temporary and wiped whenever Render sleeps or redeploys**. To keep uploaded promotional videos permanently:

1. In Cloudflare Dashboard -> **R2 Object Storage**, create a free bucket (e.g., `nearly-demo-media`).
2. Enable **Public Development URL** (`r2.dev` subdomain) or attach a bucket public URL -> copy as `CDN_BASE_URL`.
3. Under bucket **Settings -> CORS Policy**, allow browser direct `PUT` from Vercel:
   ```json
   [
     {
       "AllowedOrigins": ["https://<your-vercel-app>.vercel.app"],
       "AllowedMethods": ["GET", "HEAD", "PUT"],
       "AllowedHeaders": ["Content-Type"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
4. Create an **R2 API Token** (Object Read & Write scoped to `nearly-demo-media`) and add in Render:
   - `STORAGE_MODE=s3`
   - `STORAGE_ENDPOINT=https://<cloudflare-account-id>.r2.cloudflarestorage.com`
   - `STORAGE_BUCKET=nearly-demo-media`
   - `STORAGE_ACCESS_KEY=<r2-access-key-id>`
   - `STORAGE_SECRET_KEY=<r2-secret-access-key>`
   - `CDN_BASE_URL=https://pub-<id>.r2.dev`

---

## Free-Tier Limitations to State Clearly in Your Demo

1. **Render Free Cold Start:** After 15 minutes with zero traffic, the container spins down; the next request takes ~30–60s to wake Spring Boot. Always wake the backend URL 2 minutes before presenting!
2. **Ephemeral Render Local Storage:** Unless Cloudflare R2 (`STORAGE_MODE=s3`) is configured, uploaded `.mp4`/`.webm` video files are lost when Render restarts/sleeps.
3. **Single-Instance Rate Limiting (`RATE_LIMIT_USE_REDIS=false`):** In-memory `ConcurrentHashMap` rate limiting stays active and bounded (>5000 stale-entry cleanup) per client IP on the single Render instance, without paid Redis, and counters reset on container restart.
4. **Simulated Payments Disabled (`PAYMENT_MODE=disabled`):** Real payment gateways are disabled for safety; subscription plan switching in live `demo` mode rejects unconfigured payment requests with `400 PAYMENT_PROVIDER_UNCONFIGURED` unless explicitly enabled for a UI walkthrough (`PAYMENT_MODE=dev-adapter`, clearly sandbox-only).

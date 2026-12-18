# NEARLY — College Demonstration Environment Variables

Never commit real secrets or passwords to Git. Set these directly in the **Render** and **Vercel** dashboards.

---

## 1. Render Backend Environment Variables (`SPRING_PROFILES_ACTIVE=demo`)

| Variable | Required? | Example / Recommended Value | Notes |
|---|---|---|---|
| `SPRING_PROFILES_ACTIVE` | **Yes** | `demo` | Uses [`application-demo.yml`](../backend/src/main/resources/application-demo.yml) tuned for free-tier Render + Atlas M0 |
| `JAVA_TOOL_OPTIONS` | **Yes** | `-XX:MaxRAMPercentage=70.0` | Keeps JVM heap inside Render Free tier's 512 MB RAM ceiling |
| `PORT` | **Yes** | `8080` | Render default container port |
| `MONGODB_URI` | **Yes** | `mongodb+srv://<user>:<pw>@<cluster>.mongodb.net/nearly_college_demo?retryWrites=true&w=majority&maxPoolSize=15&minPoolSize=1` | Atlas M0 demo cluster connection string |
| `JWT_SECRET` | **Yes** | `<64+ char random string>` | Auto-generated via `generateValue: true` in `render.yaml`; dev placeholder is rejected at startup |
| `FRONTEND_ORIGIN` | **Yes** | `https://<your-vercel-app>.vercel.app` | Exact Vercel HTTPS origin (comma-separated if multiple custom origins; wildcard `*` rejected) |
| `COOKIE_SECURE` | **Yes** | `true` | Required over HTTPS so refresh cookies carry `Secure` |
| `COOKIE_SAME_SITE` | **Yes** | `None` | Required so cross-origin Vercel -> Render `fetch(..., { credentials: 'include' })` sends `nearly_refresh_token` |
| `RATE_LIMIT_USE_REDIS` | No | `false` | Uses bounded single-instance in-memory rate limiter (no paid Redis required) |
| `RATE_LIMIT_FAIL_CLOSED` | No | `false` | Only applies if `RATE_LIMIT_USE_REDIS=true` |
| `STORAGE_MODE` | No | `local` *(or `s3` for Cloudflare R2)* | `local` is temporary/ephemeral on Render Free; use `s3` + R2 vars below for persistence |
| `CDN_BASE_URL` | Conditional | `https://<your-r2-pub-url>` *(or auto `RENDER_EXTERNAL_URL/api/v1/media`)* | Defaults automatically to `${RENDER_EXTERNAL_URL}/api/v1/media` in `demo` profile when `STORAGE_MODE=local` |
| `STORAGE_ENDPOINT` | If `s3` | `https://<account-id>.r2.cloudflarestorage.com` | Cloudflare R2 S3 endpoint |
| `STORAGE_BUCKET` | If `s3` | `nearly-demo-media` | Cloudflare R2 bucket name |
| `STORAGE_ACCESS_KEY` | If `s3` | `<r2-access-key>` | Cloudflare R2 API token access key |
| `STORAGE_SECRET_KEY` | If `s3` | `<r2-secret-key>` | Cloudflare R2 API token secret key |
| `PAYMENT_MODE` | No | `disabled` | Keeps real billing disabled; set `dev-adapter` only if demonstrating sandbox plan upgrades |
| `OPENAPI_ENABLED` | No | `false` | Disables `/swagger-ui.html` and `/v3/api-docs` (`404`) |
| `DEMO_SEED_ENABLED` | Optional | `true` *(initial boot only)* → `false` | Triggers [`CollegeDemoSeedInitializer`](../backend/src/main/java/com/nearly/config/CollegeDemoSeedInitializer.java) idempotently when `businesses < 10` |
| `DEMO_CUSTOMER_PASSWORD` | If seeding | `<strong-demo-password>` (>= 8 chars) | Used only during initial demo seeding for `customer1..3@nearly.demo` |
| `DEMO_MERCHANT_PASSWORD` | If seeding | `<strong-demo-password>` (>= 8 chars) | Used only during initial demo seeding for `merchant1..2@nearly.demo` & `merchant.pending@nearly.demo` |
| `DEMO_ADMIN_PASSWORD` | If seeding | `<strong-demo-password>` (>= 8 chars) | Used only during initial demo seeding for `admin@nearly.demo` |
| `DEMO_ADMIN_EMAIL` | Optional | `admin@nearly.demo` | Override default demo admin email if desired |

---

## 2. Vercel Frontend Environment Variables

| Variable | Required? | Value | Notes |
|---|---|---|---|
| `VITE_API_BASE_URL` | **Yes** | `https://<your-render-service>.onrender.com/api/v1` | Production Spring Boot REST API base path |
| `VITE_WS_URL` | **Yes** | `wss://<your-render-service>.onrender.com/ws` | Secure WebSocket URL matching Render TLS endpoint |
| `VITE_API_PROXY_TARGET` | **Leave Unset** | *(empty / omitted)* | Only used in Vite local dev; production builds omit `dev/localApiMiddleware.js` |

> **Security Rule:** Never store `JWT_SECRET`, `MONGODB_URI`, database passwords, or R2 secret keys in any `VITE_*` variable, as Vite embeds `VITE_*` values into the public browser JS bundle.

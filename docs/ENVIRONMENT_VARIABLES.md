# NEARLY Environment Variables

## Backend (`backend/.env.example`)
| Variable | Purpose | Default (Dev) |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | Active Spring profile (`dev` or `prod`) | `dev` |
| `PORT` | HTTP port for Spring Boot | `8080` |
| `MONGODB_URI` | MongoDB / MongoDB Atlas connection URI | `mongodb://localhost:27017/nearly_dev` |
| `JWT_SECRET` | HMAC-SHA256 signing secret (>= 32 chars; 64+ recommended) | Dev placeholder only |
| `JWT_ACCESS_EXPIRATION` | Access token TTL in milliseconds | `900000` (15 min) |
| `JWT_REFRESH_EXPIRATION` | Refresh token TTL in milliseconds | `604800000` (7 days) |
| `FRONTEND_ORIGIN` | Allowed CORS and WebSocket origin | `http://localhost:5173` |
| `COOKIE_SECURE` | Set `Secure` attribute on refresh cookie (`true` in HTTPS prod) | `false` |
| `REDIS_HOST` | Redis hostname | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `RATE_LIMIT_USE_REDIS` | Use Redis for distributed rate limiting (`false` uses in-memory) | `false` |
| `STORAGE_MODE` | Media storage adapter (`local` or `s3`) | `local` |
| `STORAGE_LOCAL_DIR` | Local upload directory when `STORAGE_MODE=local` | `./uploads` |
| `STORAGE_ENDPOINT` | Object storage endpoint (S3 / R2 / MinIO) | empty |
| `STORAGE_BUCKET` | Bucket name | `nearly-media` |
| `STORAGE_ACCESS_KEY` | Object storage access key | empty |
| `STORAGE_SECRET_KEY` | Object storage secret key | empty |
| `CDN_BASE_URL` | Public media base URL | `http://localhost:8080/api/v1/media` |
| `PAYMENT_MODE` | `dev-adapter` in dev; `disabled` in prod until live gateway configured | `dev-adapter` (dev) |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_USERNAME` / `MAIL_PASSWORD` | SMTP credentials for password-reset emails | empty |

## Frontend (`.env.example`)
| Variable | Purpose | Value when connected to Spring Boot |
|---|---|---|
| `VITE_API_BASE_URL` | Base path for REST requests | `/api/v1` |
| `VITE_WS_URL` | WebSocket endpoint path or URL | `/ws` |
| `VITE_API_PROXY_TARGET` | Dev proxy origin; disables `dev/localApiMiddleware.ts` when set | `http://localhost:8080` |

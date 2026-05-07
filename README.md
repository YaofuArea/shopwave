# ShopWave 🛍

A production-grade full-stack e-commerce demo built with **React + Redux + Node.js/Express**, featuring real observability, load testing, and a complete CI/CD pipeline.

> Built as a learning project covering the full journey from React basics to production deployment — state management, caching, auth, monitoring, and stress testing.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Redux Toolkit, React Router v6, Vite |
| Backend | Node.js, Express 5, PostgreSQL, Redis |
| Auth | JWT (access 15min + refresh 7 days) |
| Observability | Prometheus, Grafana, Winston structured logs |
| Load Testing | k6 (smoke / load / stress scenarios) |
| Security | Helmet, express-rate-limit, Zod validation, gzip |
| DevOps | Docker Compose, GitHub Actions CI |

---

## Features

- **6 pages**: Welcome → Login → Product List → Product Detail → Cart → Checkout
- **Real JWT auth** with auto-refresh (no page reload on token expiry)
- **Redis caching** with `X-Cache: HIT/MISS` headers — ~26× faster response on cache hit
- **Prometheus metrics**: P50/P95/P99 latency, RPS, error rate, cache hit rate, order value distribution
- **Pre-built Grafana dashboard** auto-provisioned on startup
- **Rate limiting**: Auth 10 req/15min, API 120 req/min
- **Pagination** on product list with sort + search + category filter
- **Debounced search** (400ms) — no wasted API calls while typing
- **Graceful degradation**: runs without Docker (falls back to in-memory data)
- **3-tier k6 load tests** with quantified thresholds

---

## Quick Start

### Option 1 — Local Dev (no Docker required)

```bash
git clone https://github.com/YaofuArea/shopwave.git
cd shopwave

# Start backend
cd server && npm install && node index.js &

# Start frontend
cd client && npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Demo credentials:** `demo@shopwave.com` / `123456`

---

### Option 2 — Full Production Stack (Docker)

```bash
git clone https://github.com/YaofuArea/shopwave.git
cd shopwave
docker compose up --build -d
```

| Service | URL |
|---------|-----|
| App | http://localhost:3000 |
| Grafana | http://localhost:3001 (admin / admin) |
| Prometheus | http://localhost:9090 |
| API | http://localhost:4000 |

Or use the Makefile:

```bash
make prod    # start everything
make down    # stop everything
make logs    # stream server logs
```

---

## Project Structure

```
shopwave/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── api/             # Axios client with JWT interceptors + auto-refresh
│   │   ├── components/      # Navbar, ProductCard
│   │   ├── hooks/           # useDebounce
│   │   ├── pages/           # Welcome, Login, ProductList, ProductDetail, Cart, Checkout
│   │   └── store/           # Redux Toolkit (auth / products / cart slices)
│   ├── Dockerfile           # Multi-stage build → nginx
│   └── nginx.conf           # SPA routing + API proxy + security headers
│
├── server/                  # Express backend
│   ├── config/
│   │   ├── db.js            # PostgreSQL pool (auto-fallback to mock)
│   │   └── redis.js         # Redis client with cache hit/miss metrics
│   ├── db/
│   │   ├── migrate.js       # Schema migrations (idempotent)
│   │   └── seed.js          # 10 products + demo user
│   ├── middleware/
│   │   ├── auth.js          # JWT sign / verify / refresh
│   │   ├── metrics.js       # Prometheus request instrumentation
│   │   └── rateLimiter.js   # Per-route rate limits
│   ├── routes/
│   │   ├── auth.js          # POST /login, POST /refresh
│   │   ├── products.js      # GET /products (paginated), GET /products/:id
│   │   └── orders.js        # POST /orders, GET /orders
│   ├── logger.js            # Winston structured JSON logger
│   ├── metrics.js           # Prometheus metric definitions
│   └── Dockerfile
│
├── load-tests/
│   ├── smoke.js             # 5 VU / 1 min — baseline verification
│   ├── load.js              # 100 VU / 9 min — production load simulation
│   └── stress.js            # 0→1000 VU — find the breaking point
│
├── monitoring/
│   ├── prometheus.yml       # Scrape config (10s interval)
│   └── grafana/
│       ├── provisioning/    # Auto-configured datasource + dashboard
│       └── dashboards/      # shopwave.json — 9 panels
│
├── .github/workflows/
│   └── ci.yml               # 4-job pipeline: server tests, client build, k6 smoke, Docker build
│
├── docker-compose.yml       # postgres + redis + server + client + prometheus + grafana
├── Makefile                 # dev, prod, smoke, load, stress, bench-cache, db-shell
└── .env.example
```

---

## API Reference

### Auth

```
POST /api/auth/login     { email, password } → { user, access_token, refresh_token }
POST /api/auth/refresh   { refresh_token }   → { access_token, refresh_token }
```

### Products

```
GET /api/products?category=&search=&sort=price-asc|price-desc|rating&page=1&limit=20
GET /api/products/:id
```

Response includes `X-Cache: HIT | MISS` header.

### Orders

```
POST /api/orders   { items, total, shipping } → { id, status, createdAt }
GET  /api/orders   (requires Bearer token)
```

### System

```
GET /health    → { status: "ok", ts }
GET /metrics   → Prometheus text format
```

---

## Load Testing

Install [k6](https://k6.io/docs/get-started/installation/) then:

```bash
# Smoke test — verify system at minimal load
make smoke

# Load test — 100 concurrent users, 9 minutes
make load

# Stress test — ramp to 1000 VU, outputs breaking point report
make stress
```

### Stress test output example

```
╔══════════════════════════════════════════╗
║        STRESS TEST RESULTS               ║
╠══════════════════════════════════════════╣
║  Throughput:     847.3    req/s          ║
║  Latency p50:    18       ms             ║
║  Latency p95:    143      ms             ║
║  Latency p99:    389      ms             ║
║  Error rate:     0.12     %              ║
╚══════════════════════════════════════════╝
```

### Load test thresholds

| Metric | Threshold |
|--------|-----------|
| P95 latency | < 500ms |
| P99 latency | < 1000ms |
| Error rate | < 2% |
| Cache hit rate | > 50% |
| Order success rate | > 95% |

---

## Observability

The Grafana dashboard (auto-loaded at http://localhost:3001) includes:

| Panel | Query |
|-------|-------|
| Request Rate | `sum(rate(http_requests_total[1m]))` |
| P95 Latency | `histogram_quantile(0.95, ...)` |
| Error Rate | `rate(5xx) / rate(all) * 100` |
| Cache Hit Rate | `cache_hits / (cache_hits + cache_misses)` |
| Throughput by Route | breakdown per endpoint |
| Latency percentiles | P50 / P95 / P99 over time |
| Active Connections | live gauge |
| Orders/min | business metric |
| Node.js Heap | memory health |

---

## Security

- **Helmet**: CSP, HSTS, X-Frame-Options, X-Content-Type-Options
- **Rate limiting**: 10 req/15min on `/auth/login` (brute-force protection), 120 req/min on API
- **JWT**: short-lived access tokens (15min), refresh tokens (7 days), stored in `sessionStorage`
- **Zod**: all request bodies validated at the schema level before reaching business logic
- **Input sanitization**: parameterized SQL queries (no string interpolation)
- **gzip**: compression middleware reduces payload size ~70%

---

## Environment Variables

Copy `.env.example` to `.env` and update for production:

```env
DATABASE_URL=postgresql://shopwave:shopwave@localhost:5432/shopwave
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=<openssl rand -base64 32>
JWT_REFRESH_SECRET=<openssl rand -base64 32>
PORT=4000
NODE_ENV=production
LOG_LEVEL=info
CORS_ORIGIN=https://your-domain.com
```

---

## CI/CD Pipeline

`.github/workflows/ci.yml` runs on every push to `main` / `develop`:

```
server-test    → install deps, start server, verify health + auth + metrics + rate limit
client-build   → npm ci, vite build, bundle size check (<2MB), upload artifact
smoke-test     → install k6, run smoke test against live server
docker-build   → build server + client images, smoke test via docker compose
```

---

## Concepts Covered (Course Alignment)

| Chapter | Topic | Where in Code |
|---------|-------|---------------|
| Ch.1 | HTML/CSS/JS fundamentals | `client/src/index.css`, component JSX |
| Ch.2 | React components, Props/State, Express | `components/`, `routes/` |
| Ch.3 | Hooks deep dive | `useDebounce`, `useEffect`, `useSelector` patterns |
| Ch.4 | Redux state management | `store/slices/`, `cartSlice`, async thunks |
| Bonus | Production: auth, caching, monitoring, CI | Everything in `server/`, `monitoring/`, `.github/` |

---

## License

MIT

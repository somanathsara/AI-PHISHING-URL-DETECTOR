# URL Detector

A full-stack web app that analyzes any URL and rates it **Safe**, **Suspicious**, or **Dangerous** based on a transparent, rule-based risk score (0–100). Built with React + Vite on the frontend and Node.js + Express + MongoDB on the backend.

---

## Features

**Analysis engine** — validates URL format, checks HTTPS, detects IP-based hosts, URL shorteners, excessive subdomains, suspicious keywords (`login`, `verify`, `account`, `secure`, `update`, `password`), overly long URLs, `@` obfuscation tricks, and blacklisted domains. Produces a weighted 0–100 risk score, a Safe/Suspicious/Dangerous rating, and a plain-English list of reasons.

**Frontend** — dashboard scanner with loading animation, color-coded result cards, dark/light mode, searchable & filterable scan history, CSV export, PDF report download, copy-to-clipboard, pie-chart + stat cards, and a mobile-responsive layout.

**Backend** — REST API, MongoDB persistence, JWT authentication, admin-only analytics dashboard, blacklist management, rate limiting, input validation & sanitization, centralized error handling, and request logging.

---

## Project structure

```
url-detector/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # Route handlers
│   ├── middleware/                # auth, validation, rate limiting, logging, errors
│   ├── models/                   # Url, User (Mongoose schemas)
│   ├── routes/                   # /api/urls, /api/auth, /api/admin
│   ├── services/urlAnalyzer.js   # Core risk-scoring logic
│   ├── utils/                    # asyncHandler, blacklist, admin seed script
│   └── server.js                 # App entry point
└── frontend/
    └── src/
        ├── components/           # Navbar, URLInputForm, ResultCard, HistoryTable, charts…
        ├── pages/                 # Dashboard, History, Login, Register, AdminDashboard
        ├── services/api.js        # Axios client
        ├── hooks/                 # useTheme, useAuth
        └── App.jsx
```

---

## Prerequisites

- Node.js 18+
- A MongoDB instance — local (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/url_detector
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

Generate a strong `JWT_SECRET`, e.g.:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start MongoDB locally (or point `MONGO_URI` at an Atlas cluster), then run:

```bash
npm run dev      # nodemon, auto-restart on changes
# or
npm start        # plain node
```

The API is now live at `http://localhost:5000/api`. Verify with:

```bash
curl http://localhost:5000/api/health
```

### Create an admin user

```bash
# optionally set ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD in .env first
npm run seed:admin
```

Defaults to `admin@example.com` / `ChangeMe123!` if not overridden — **change this in any real deployment.**

---

## 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `.env` if your API isn't on the default port:

```
VITE_API_URL=http://localhost:5000/api
```

Run the dev server:

```bash
npm run dev
```

Visit `http://localhost:5173`.

---

## API documentation

Base URL: `/api`

### Health
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Service status check |

### URL scanning (`/api/urls`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/scan` | optional | Analyze a URL, persist and return the result. Body: `{ "url": "https://example.com" }` |
| GET | `/history` | optional | Paginated scan history. Query: `page`, `limit`, `search`, `rating` |
| GET | `/stats` | optional | Aggregated counts (total/safe/suspicious/dangerous) + 10 most recent scans |
| GET | `/export/csv` | optional | Download scan history as CSV |
| GET | `/:id` | optional | Fetch a single scan by ID |
| DELETE | `/:id` | optional | Delete a scan (owner or admin only if authenticated) |
| GET | `/blacklist/all` | admin | List blacklisted domains |
| POST | `/blacklist/all` | admin | Add a domain to the blacklist. Body: `{ "domain": "example.net" }` |

**Scan response shape:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "url": "http://192.168.1.1/login.verify",
    "normalizedUrl": "http://192.168.1.1/login.verify",
    "riskScore": 59,
    "rating": "Suspicious",
    "reasons": [
      "Connection is not encrypted (does not use HTTPS).",
      "Uses a raw IP address instead of a domain name.",
      "Contains suspicious keyword(s): login, verify."
    ],
    "checks": { "isHttps": false, "isIpAddress": true, "...": "..." },
    "createdAt": "2026-07-11T12:00:00.000Z"
  }
}
```

### Auth (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Body: `{ name, email, password }` → returns `{ token, user }` |
| POST | `/login` | Body: `{ email, password }` → returns `{ token, user }` |
| GET | `/me` | Requires `Authorization: Bearer <token>` → returns current user |

### Admin (`/api/admin`) — all require an admin JWT
| Method | Endpoint | Description |
|---|---|---|
| GET | `/overview` | User count, scan totals, rating breakdown, 7-day scan volume |
| GET | `/users` | List all registered users |

### Authentication
Send the JWT returned from `/register` or `/login` on subsequent requests:
```
Authorization: Bearer <token>
```
Authenticated non-admin users only see and manage their own scan history; admins see everything.

---

## Security notes

- `helmet` sets secure HTTP headers.
- `express-mongo-sanitize` strips `$`/`.` operators from input to block NoSQL injection.
- `express-validator` validates and normalizes all request bodies.
- Three-tier rate limiting: general API, stricter on `/scan`, strictest on auth endpoints.
- Passwords are hashed with `bcryptjs` (10 salt rounds) and never returned in API responses.
- CORS is restricted to the origin(s) in `CLIENT_ORIGIN`.
- All errors flow through a single handler that avoids leaking stack traces outside development.

This tool uses **heuristic, rule-based checks** — it is a learning/demo-grade scanner, not a replacement for enterprise threat-intelligence feeds (e.g. Google Safe Browsing, VirusTotal). For production use, consider wiring the `services/urlAnalyzer.js` module up to a real threat-intel API in addition to these heuristics.

---

## Deployment

### Backend (e.g. Render, Railway, Fly.io, a VPS)
1. Push `backend/` to your host.
2. Set environment variables from `.env.example` in the host's dashboard (never commit `.env`).
3. Use a managed MongoDB (Atlas) `MONGO_URI` in production.
4. Start command: `npm start`.
5. Put the API behind HTTPS (most PaaS providers do this automatically).

### Frontend (e.g. Vercel, Netlify, Cloudflare Pages)
1. Push `frontend/` to your host.
2. Build command: `npm run build`. Output directory: `dist`.
3. Set `VITE_API_URL` to your deployed backend's public URL (e.g. `https://your-api.onrender.com/api`).
4. On the backend, set `CLIENT_ORIGIN` to your deployed frontend's URL so CORS allows it.

### Docker (optional)
Each app can be containerized independently — a minimal backend `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```
And frontend (served via nginx after build):
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

---

## Extending the analyzer

All scoring logic lives in `backend/services/urlAnalyzer.js` as small, pure, testable functions. To add a new check:
1. Write a detector function (e.g. `hasSuspiciousTld(hostname)`).
2. Add its weight and reason string inside `analyzeUrl()`.
3. Add the raw result to the returned `checks` object so the frontend can display it.

No other files need to change — the controller, model, and UI already pass through whatever `checks`/`reasons` the analyzer returns.

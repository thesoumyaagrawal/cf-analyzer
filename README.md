# CF-Insight

> A Codeforces profile analyzer that surfaces tag-level weakness data and delivers AI-powered improvement suggestions via Google Gemini.

[![CI](https://github.com/your-org/cf-insight/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/cf-insight/actions/workflows/ci.yml)

---

## What it does

CF-Insight calls the public Codeforces API to aggregate your entire submission history, then computes:

- **Tag-wise strength** — solved count and AC rate per topic tag, with automatic weak-tag detection
- **Rating progression** — contest-by-contest history with delta annotations
- **Difficulty distribution** — problems solved bucketed in 200-point ranges (800–3500)
- **Verdict breakdown** — AC / WA / TLE / RE / MLE across all submissions

A concise summary is sent to **Google Gemini** (`gemini-2.0-flash`) which returns a structured JSON coaching response: top weak/strong tags, recommended problem difficulty range, and a two-week study plan.

---

## Tech Stack

| Layer      | Technology                                                                                   |
| ---------- | -------------------------------------------------------------------------------------------- |
| Frontend   | React 18, Vite, TypeScript, TailwindCSS, shadcn/ui, Recharts, TanStack Query v5, Zustand    |
| Backend    | Node.js 20, Express 4, TypeScript, Mongoose, Zod, JWT (access + refresh), bcrypt, Winston   |
| Database   | MongoDB Atlas (free tier, TTL-indexed cache collection)                                      |
| AI         | Google Gemini `gemini-2.0-flash` with rule-based fallback                                   |
| Deployment | Vercel (client) · Render (server) · MongoDB Atlas · GitHub Actions CI                       |

---

## Monorepo Structure

```
cf-insight/
├── .github/workflows/ci.yml       # Lint + typecheck + test on every PR
├── client/                        # React + Vite SPA
│   ├── src/
│   │   ├── api/                   # Axios instances + typed endpoint functions
│   │   ├── components/
│   │   │   ├── ui/                # shadcn/ui primitives
│   │   │   ├── charts/            # TagRadar, RatingLine, DifficultyHist, VerdictPie
│   │   │   ├── layout/            # Navbar, Sidebar, Footer
│   │   │   └── shared/            # Loader, ErrorBoundary, EmptyState
│   │   ├── features/              # Feature-sliced modules
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── compare/
│   │   │   └── suggestions/
│   │   ├── hooks/                 # useAuth, useCFProfile, useSuggestions
│   │   ├── lib/                   # cn(), formatters, constants
│   │   ├── routes/                # Router + protected-route guard
│   │   ├── store/                 # Zustand slices
│   │   └── types/                 # Shared domain types
│   └── ...config files
│
├── server/                        # Express API
│   ├── src/
│   │   ├── config/                # Zod-validated env, db, logger
│   │   ├── modules/
│   │   │   ├── auth/              # Register / login / refresh / logout
│   │   │   ├── codeforces/        # CF API client + analysis engine + cache
│   │   │   ├── ai/                # Gemini client + prompt builder + fallback
│   │   │   ├── friends/
│   │   │   └── history/
│   │   ├── middleware/            # auth guard, Zod validator, rate limiter, error handler
│   │   └── utils/                 # ApiError, asyncHandler, token helpers
│   └── tests/
│
├── eslint.config.js               # Shared flat config (ESLint 9)
├── .prettierrc
└── package.json                   # npm workspaces root
```

---

## Local Development

### Prerequisites

| Tool              | Version  |
| ----------------- | -------- |
| Node.js           | ≥ 20     |
| npm               | ≥ 10     |
| MongoDB           | Atlas free tier or local |

### 1 · Clone and install

```bash
git clone https://github.com/your-org/cf-insight.git
cd cf-insight
npm install        # installs both client and server via npm workspaces
```

### 2 · Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Open `server/.env` and fill in:

| Variable              | Description                                             |
| --------------------- | ------------------------------------------------------- |
| `MONGODB_URI`         | MongoDB Atlas connection string                         |
| `JWT_ACCESS_SECRET`   | ≥ 32-char random string for signing access tokens       |
| `JWT_REFRESH_SECRET`  | ≥ 32-char random string for signing refresh tokens      |
| `GEMINI_API_KEY`      | From [aistudio.google.com](https://aistudio.google.com) |
| `CLIENT_URL`          | `http://localhost:5173` in development                  |

Open `client/.env`:

| Variable       | Description                        |
| -------------- | ---------------------------------- |
| `VITE_API_URL` | `http://localhost:3001` in dev     |

### 3 · Run

```bash
npm run dev          # starts both Vite dev server (port 5173) and Express (port 3001)
```

Individual services:

```bash
npm run dev -w client    # Vite only
npm run dev -w server    # Express only (tsx watch)
```

---

## API Endpoints

### Auth

| Method | Path                  | Auth | Description                    |
| ------ | --------------------- | ---- | ------------------------------ |
| POST   | `/api/auth/register`  | ✗    | Create account                 |
| POST   | `/api/auth/login`     | ✗    | Login, sets refresh cookie     |
| POST   | `/api/auth/refresh`   | ✗    | Rotate refresh token           |
| GET    | `/api/auth/me`        | ✓    | Current user info              |
| POST   | `/api/auth/logout`    | ✓    | Clears refresh cookie          |

### Codeforces

| Method | Path                       | Auth | Description                          |
| ------ | -------------------------- | ---- | ------------------------------------ |
| GET    | `/api/cf/:handle`          | ✓    | Fetch + cache analysis payload       |
| DELETE | `/api/cf/:handle/cache`    | ✓    | Invalidate cached entry              |

### AI

| Method | Path                  | Auth | Description                           |
| ------ | --------------------- | ---- | ------------------------------------- |
| POST   | `/api/ai/suggestions` | ✓    | Generate Gemini coaching response     |

### Friends

| Method | Path                        | Auth | Description                 |
| ------ | --------------------------- | ---- | --------------------------- |
| GET    | `/api/friends`              | ✓    | List friends                |
| POST   | `/api/friends`              | ✓    | Add friend by CF handle     |
| DELETE | `/api/friends/:handle`      | ✓    | Remove friend               |

### History

| Method | Path               | Auth | Description                    |
| ------ | ------------------ | ---- | ------------------------------ |
| GET    | `/api/history`     | ✓    | Last 10 lookups for this user  |

---

## Testing

```bash
npm run test                   # server unit + integration tests
npm run test -w server -- --coverage   # with coverage report
```

Coverage target: **70%** on `modules/` and `utils/`.

---

## Deployment

### Recommended: Vercel client + Render server

This project has two deployable apps:

- `client/` is a Vite React SPA and can run on Vercel.
- `server/` is an Express API and should run on a Node host such as Render.

GitHub Pages can host only the static client build. It cannot run the Express API, so the backend still needs Render/Railway/Fly.

### Server -> Render

The repository includes a `render.yaml` blueprint for the API service.

1. Push this repo to GitHub.
2. In Render, choose **New -> Blueprint** and select this repository.
3. Set these Render environment variables:

| Variable              | Value                                               |
| --------------------- | --------------------------------------------------- |
| `CLIENT_URL`          | Your deployed Vercel URL, e.g. `https://app.vercel.app` |
| `GEMINI_API_KEY`      | Your Google AI Studio API key                       |
| `CF_API_BASE`         | `https://codeforces.com/api`                        |
| `CACHE_TTL_SECONDS`   | `3600`                                              |
| `WEAK_TAG_MIN_SOLVED` | `5`                                                 |
| `WEAK_TAG_MAX_AC_RATE`| `0.4`                                               |

Render will run:

```bash
npm ci && npm run build -w server
npm run start -w server
```

### Client -> Vercel

The `client/vercel.json` file configures the Vite build and SPA fallback for browser refreshes on routes like `/compare`.

1. Push this repo to GitHub.
2. In Vercel, import the repository.
3. Set **Root Directory** to `client`.
4. Use these settings:

| Setting          | Value           |
| ---------------- | --------------- |
| Framework Preset | Vite            |
| Build Command    | `npm run build` |
| Output Directory | `dist`          |

5. Add this Vercel environment variable:

```dotenv
VITE_API_URL=https://your-render-api-url.onrender.com
```

After the Vercel URL is created, copy it back into Render as `CLIENT_URL` so CORS allows the frontend.

### Optional: Client -> GitHub Pages

Only use this for the frontend, and keep the backend deployed separately.

For a repository page such as `https://<user>.github.io/cf-analyzer/`, add this to `client/vite.config.ts`:

```ts
base: '/cf-analyzer/',
```

Then build the client and publish `client/dist`. Vercel is usually simpler for this app because it supports SPA rewrites without extra routing work.

## Environment Variables Reference

### `server/.env`

```dotenv
NODE_ENV=development
PORT=3001
GEMINI_API_KEY=<your-gemini-api-key>
CLIENT_URL=http://localhost:5173
CF_API_BASE=https://codeforces.com/api
CACHE_TTL_SECONDS=3600
WEAK_TAG_MIN_SOLVED=5
WEAK_TAG_MAX_AC_RATE=0.4
```

### `client/.env`

```dotenv
VITE_API_URL=http://localhost:3001
```

---

## Contributing

1. Fork and create a feature branch off `develop`.
2. All PRs must pass CI (lint + typecheck + tests).
3. Keep controllers thin — business logic belongs in services.
4. Never `console.log` in committed code; use the Winston logger.

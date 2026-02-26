# VocalHireAI – Full Application Automation Tests

E2E tests for the VocalHireAI app using [Playwright](https://playwright.dev/).

## Prerequisites

- **Node.js 18+**
- **Backend** running on **port 5000** (e.g. `cd backend && npm run dev`) – required for auth and API. The frontend Vite proxy and E2E expect backend at `http://localhost:5000`.
- **Frontend** can be started by Playwright or run separately (`cd frontend && npm run dev`) on port 5173.

## Setup

```bash
cd automation-scripts
npm install
npx playwright install
```

Copy `.env.example` to `.env` and set your values:

```bash
cp .env.example .env
```

Edit `automation-scripts/.env`:

- **APP_BASE_URL** – frontend URL (default `http://localhost:5173`)
- **API_BASE_URL** – backend API URL (default `http://localhost:5000`). Must match the port the backend runs on (backend default port is 5000; keep proxy and E2E consistent).
- **TEST_USER_EMAIL** – email of a user that exists in your DB (e.g. from backend seed)
- **TEST_USER_PASSWORD** – that user’s password

Dashboard, interview, and full-app login tests use `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`. Ensure this user exists (e.g. run `cd backend && npx prisma db seed`).

## Running tests

```bash
# Run all tests (starts frontend if not running)
npm test

# Run with UI
npm run test:ui

# Run in headed browser
npm run test:headed

# Debug
npm run test:debug

# Open last report
npm run report
```

**First run:** start the **backend** manually so signup/login and protected routes work:

```bash
# Terminal 1 – run backend (use NODE_ENV=test to relax auth rate limit for E2E)
cd backend && NODE_ENV=test npm run dev

# Terminal 2
cd automation-scripts && npm test
```

If you see **429 (Too many authentication attempts)** from global setup, either wait ~15 minutes or run the backend with `NODE_ENV=test` so the auth rate limit is relaxed for test runs.

Playwright will start the frontend automatically unless `CI` is set.

## Test structure

| Spec | Coverage |
|------|----------|
| `auth.spec.ts` | Home, login/signup links, login form, invalid login, protected redirect, signup + login |
| `navigation.spec.ts` | Home, pricing, navbar links, login/signup cross-links, 404 → home |
| `dashboard.spec.ts` | Dashboard, profile, settings, interview/new, billing, session redirect (uses saved login) |
| `interview.spec.ts` | Interview new page, template selection, consent screen (uses saved login) |
| `full-app.spec.ts` | End-to-end: home → signup → dashboard → interview new → profile/pricing; plus login and key pages |

**Authenticated tests (dashboard, interview):** A global setup runs once before tests, logs in with `TEST_USER_EMAIL`/`TEST_USER_PASSWORD`, and saves browser storage state to `auth/user.json`. Those specs then reuse this state so each test does not perform a full login, reducing runtime (e.g. from ~16s to a few seconds per test).

## CI

Set `CI=1` and ensure both frontend and backend are available (e.g. start both in CI config). Optionally set `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` for tests that need an existing user.

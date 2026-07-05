# AuditTrail AI

AuditTrail AI is a Next.js 16 dashboard for monitoring AI agent activity, ingesting logs, surfacing risk signals, and managing company-scoped agent and API key access.

## Repository Standards

- Primary branch: `main`
- CI: GitHub Actions runs lint, unit tests, and production build on pushes and pull requests
- Contribution guide: see [CONTRIBUTING.md](./CONTRIBUTING.md)
- Security reporting: see [SECURITY.md](./SECURITY.md)

## Stack

- Next.js 16 App Router
- React 19
- Prisma 7 with PostgreSQL
- Clerk authentication

## Local Setup

1. Copy `.env.example` to `.env`.
2. Set valid PostgreSQL and Clerk credentials.
3. Install dependencies with `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

## Required Environment Variables

- `DATABASE_URL`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`

## Recommended Production Environment Variables

- `ALLOWED_INGEST_ORIGINS`
  Use a comma-separated allowlist for browser-based ingest clients. If omitted in production, browser callers will be blocked by CORS.

## Verification

Run these checks before deployment:

```bash
npm run lint
npm run build
node --test src/lib/env.test.ts src/lib/ui-feedback.test.ts src/lib/dashboard-data.test.ts src/lib/api-guards.test.ts src/lib/security.test.ts
```

## Health Check

The app exposes `GET /api/health` for infrastructure probes.

- Returns `200` with `status: "ok"` when config and database connectivity are healthy.
- Returns `200` with `status: "warn"` when the app is healthy but production recommendations such as `ALLOWED_INGEST_ORIGINS` are missing.
- Returns `503` when required configuration is missing or the database probe fails.

## Deployment Notes

- The app now fails fast on missing required environment variables for authenticated routes.
- API key material is stored hashed in the database; newly created keys are shown only once.
- Ingest CORS is explicit and no longer wildcard-based.
- Slack webhook validation is restricted to official Slack webhook hosts.

# CampusCompass

Full Stack Engineer submission for Track B: College Discovery Platform.

CampusCompass is a production-oriented MVP for searching colleges, comparing options, predicting admissions from exam rank, and saving decision shortlists behind lightweight authentication.

Live production URL: https://campuscompass-college-discovery.vercel.app

## Screenshots

![CampusCompass home search and predictor](docs/assets/campuscompass-home.png)

![College detail page with verified sources and live Q&A](docs/assets/campuscompass-detail.png)

![College comparison](docs/assets/campuscompass-compare.png)

![Mobile layout](docs/assets/campuscompass-mobile.png)

## Scope Chosen

- Role: Full Stack Engineer
- Track: College Discovery Platform
- Executed features:
  - College listing, search, filters, sorting, and pagination
  - College detail pages with overview, courses, placements, cutoffs, and reviews
  - Side-by-side comparison for 2-3 colleges
  - Predictor tool with confidence score, rank gap, weighted score breakdown, risk flags, and cutoff explanation
  - Authentication with saved colleges and saved comparisons
  - Live Q&A/discussion on college detail pages using short-interval polling
  - Admin-login protected CSV import for structured catalog ingestion
  - Rate limiting on auth, Q&A writes, and admin import
  - Verified-source metadata on catalog records

## Tech Stack

- Next.js App Router
- React
- TypeScript
- TailwindCSS
- Node.js route handlers
- Prisma ORM
- PostgreSQL schema

The app uses Prisma/PostgreSQL when `DATABASE_URL` is set. If no database URL is present, the same API layer falls back to an in-memory seed store so the product can still be reviewed locally.

The current production deployment is connected to Neon Postgres and seeded with 12 college records. Each college record now includes source metadata such as the official NIRF 2025 Engineering ranking URL, an official institute URL, a verification timestamp, and a note explaining which fields are normalized for product demonstration.

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

Production is deployed at `https://campuscompass-college-discovery.vercel.app`.

For a real PostgreSQL-backed run:

```bash
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Use a Neon, Railway, Render, Supabase, or local PostgreSQL connection string in `DATABASE_URL`.

For production persistence on Vercel, install the Neon marketplace integration, pull the injected env vars, then run:

```bash
vercel env pull .env.local --environment=production --yes
npm run db:push
npm run db:seed
npx vercel@latest --prod --yes --scope duvvurudeepakreddy18s-projects
```

Set `ADMIN_IMPORT_TOKEN` in Vercel if you want `/admin/import` enabled in production.

For admin login instead of token-only import, set these before `npm run db:seed`:

```bash
ADMIN_NAME="CampusCompass Admin"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="replace-with-a-long-random-password"
```

The seed script creates that account with role `admin`; admin users can import CSV from `/admin/import` after signing in.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run verify:app
```

`verify:app` expects the app to be running at `http://127.0.0.1:3007` unless `BASE_URL` is set.

## Architecture Notes

- `src/lib/data.ts` is the domain repository. API routes call it for search, details, predictor, auth sessions, and saved items.
- `src/lib/prisma.ts` lazily initializes Prisma so builds do not crash when runtime database variables are missing.
- `src/app/api/*` exposes REST-style endpoints used by the frontend.
- `src/components/home-app.tsx` owns search state, API loading/error states, pagination, and compare-tray state.
- Auth is cookie-based with HTTP-only sessions. Passwords are hashed with `bcryptjs`.
- Prisma models are normalized around `College`, `Course`, `Cutoff`, `Review`, `User`, `Session`, `SavedCollege`, `SavedComparison`, `DiscussionQuestion`, and `DiscussionAnswer`.
- Admin authorization is role-based through the `User.role` field, with `ADMIN_IMPORT_TOKEN` retained as a fallback.
- Lightweight in-memory rate limiting guards auth attempts, discussion writes, and admin imports.
- Catalog source fields are stored directly on `College` so API responses and detail pages can show verification context.

## API Surface

- `GET /api/colleges`
- `GET /api/colleges/:slug`
- `GET /api/colleges/:slug/questions`
- `POST /api/colleges/:slug/questions`
- `GET /api/compare?ids=a,b,c`
- `POST /api/predictor`
- `POST /api/questions/:id/answers`
- `POST /api/admin/import`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/saved/colleges`
- `POST /api/saved/colleges`
- `GET /api/saved/comparisons`
- `POST /api/saved/comparisons`

## Review Talking Points

- The frontend never reads hardcoded college records directly; it fetches from backend APIs.
- Broken filters, invalid predictor input, missing auth, and unknown colleges return graceful API errors.
- The predictor is deterministic and explainable: it combines rank fit, program match, placements, fee fit, and NIRF/institute signal into a weighted score.
- Q&A uses authenticated writes and interval refreshes, which works reliably on serverless hosting without long-running sockets.
- Admin-protected CSV import gives the product a repeatable ingestion path instead of requiring seed-file edits.
- The Prisma schema is deployment-ready for PostgreSQL while the memory fallback keeps local review friction low.
- UI state is intentionally simple and traceable: filters, selected comparisons, auth user, loading, and error state are local to the relevant product surfaces.

# Study Spottah — Issue 18 dashboard integration

Study Spottah is a UH Mānoa study-spot discovery, transit, and scheduling app built with Next.js, TypeScript, Prisma, PostgreSQL, NextAuth, Bootstrap, and Leaflet.

The main **[project home page](index.md)** includes an Overview, User Guide, Developer Guide, current-design previews, and Milestone 3 planning details. **Real screenshots from a running Issue 18 instance** must replace the labeled previews before the team submits the final home page. A [screenshot capture checklist](doc/CAPTURE_SCREENSHOTS.md) is included.

## Current feature routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Approved study-spot map, filters, discovery |
| `/spots/[slug]` | Public to read | Approved spot detail, coordinates, campus comments |
| `/transit` | Public | Interactive TheBus / Rainbow Shuttle stops and HEA arrivals |
| `/auth/signin`, `/auth/signup` | Public | Account sign-in and registration |
| `/spots/new` | Signed in | Report a spot; it remains PENDING until staff approval |
| `/spots/submitted` | Signed in | Confirmation after successful report |
| `/profile` | Signed in | Create / manage profile and account settings |
| `/schedule` | Signed in with profile | Choose an approved study spot and manage meeting invitations |
| `/schedule/calendar` | Signed in with profile | Date/time selection for a meeting |
| `/dashboard` | ADMIN only | Pending-spot review and approval |
| `/admin` | ADMIN via redirect | Backwards-compatible path to `/dashboard` |

The shared `src/components/Navbar.tsx` shows **Dashboard** only to signed-in admins, inside the username dropdown immediately above **Sign out**. **Schedule a study session** always points to `/schedule` for signed-in users, including admins.

## Admin review behavior

`/dashboard` lists every Spot with `status = PENDING`, sorted by submission date. For each one, administrators can edit name, description, location, coverage, noise level, image URL, notes, every amenity/adjacency field, and the exact latitude/longitude coordinates. Both coordinates are required and range-checked on both the client and the server.

On clicking **Save changes & approve**, the server authenticates the administrator against the database, validates inputs, and atomically changes only the matching pending row to `APPROVED` with the edited fields. A stale, already-approved submission is rejected. `getApprovedSpots()` displays the new row on the home page and makes it available for scheduling. Existing legacy approval actions are also restricted to ADMIN and reject missing/invalid coordinates.

No new migration is required: `Spot.status`, `Spot.lat`, and `Spot.lng` already exist in the uploaded Issue 18 Prisma schema. Keep existing migrations and data.

## Local setup

1. Install Node.js, npm, Git, and PostgreSQL. Create a local PostgreSQL database named `study_spottah` (or use an existing dedicated development database).
2. Copy `.env.example` to `.env`. Supply a **real local** connection URL, a freshly generated `AUTH_SECRET`, and `AUTH_URL=http://localhost:3000`. Don't check the real `.env` into Git.
3. With PostgreSQL running:

```powershell
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

4. Open `http://localhost:3000`. The original development seed contains a regular test user and an ADMIN test user. Never deploy the seed passwords as production accounts.
5. Open `/spots/new` as a signed-in user to submit a test spot. Then sign in as an ADMIN and open `/dashboard` to approve it using verified coordinates. Test `/schedule` as ADMIN and confirm it opens scheduling, not the dashboard.

Check code quality:

```powershell
npm run lint
npm run typecheck
npm run build
```

These checks still need to be run **on a machine with installed npm dependencies**. The delivered ZIP was syntax- and structure-checked, but a live database/browser test was not available in the preparation environment.

## Development and Vercel

The Next.js route files live under `src/app`, reusable UI under `src/components`, and server/database helpers under `src/lib`. Changes to dashboard approval should be isolated to `src/app/dashboard/`, `src/components/PendingSpotReview.tsx`, and associated styles. Avoid modifying base shared UI components except when needed for navigation. The global page shell still owns the navbar.

For production, configure Vercel environment variables with a hosted PostgreSQL connection (not `localhost`), a new `AUTH_SECRET`, and the necessary email/cron settings if reminders are enabled. TheBus integration requires server-side `THEBUS_API_KEY`; Rainbow Shuttle stops are shown independently from live bus timing. Use `npx prisma migrate deploy` on a deployed database as part of your release process.

Meeting reminders: configure `RESEND_API_KEY`, verified `EMAIL_FROM`, and a strong private `CRON_SECRET`. An external scheduler can call the protected `/api/cron/meeting-reminders` endpoint with `Authorization: Bearer <CRON_SECRET>`. Do not expose these values in source control or client-side JavaScript.

## Milestone 3

Read [M3 proposed work and issue checklist](doc/M3_ISSUE_PLAN.md). The source did not contain a verified link to the exact M3 project board, so the current link opens the organization's **Projects directory**. Once the team creates/finds its M3 board, replace that link with the specific board URL and create at least one assigned *In Progress* issue and one assigned *Backlog* issue per team member. The included planning table is **not** a substitute for actual GitHub Project issues.

## Safe integration into your team's existing repository

The ZIP is a source snapshot, not a Git repository. Review its changes and copy the contents **into the existing working tree** while preserving `.git`, `.env`, and any uncommitted teammate changes. Prefer a fresh feature branch and a pull request. Do not delete your database or force-push Git history.

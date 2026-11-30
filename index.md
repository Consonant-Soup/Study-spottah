# Study Spottah

*Find your focus at UH Mānoa.*

## Overview

Study Spottah helps the University of Hawaiʻi at Mānoa community find comfortable, reliable places to study, plan group sessions, and identify transit options near campus. Students often have to guess whether a location is quiet, has power outlets, supports group work, or is close to food and transportation. Study Spottah collects those details in one searchable map and helps students coordinate study time.

The application includes searchable **approved** study spots, detailed amenities and noise information, signed-in study-session scheduling and invitations, student-submitted spot reports, a staff moderation queue, profiles, and a campus Transit page. TheBus arrival data is available through an optional registered HEA integration; Rainbow Shuttle stops are shown separately without promising live times. The public-facing spot directory intentionally excludes pending submissions.

**[Source repository](https://github.com/Consonant-Soup/Study-spottah)** · **[Organization page](https://consonant-soup.github.io/)** · [M3 planning and issue checklist](doc/M3_ISSUE_PLAN.md)

## User Guide

The images below are **current-design previews based on this revision's page layout**, not authenticated screenshots from a running database. Replace them with live browser captures after deployment to meet a literal requirement for up-to-date application screenshots. The following steps describe implemented features in the supplied source.

### 1. Home — find a study spot

![Current-design home view](doc/current/home-preview.png)

Open `/` to see study spots that administrators have approved. Browse the map and spot list; use available filter controls to narrow by amenities or study conditions. Open a spot to read its location and details. Pending submissions are not public.

### 2. Sign in, create an account, and manage a profile

![Current-design login view](doc/current/login-preview.png)

Open **Login** in the top-right navigation to sign in, or use **Sign up** to create an account. Signed-in members see scheduling, spot reporting, and profile controls. `/profile` lets a member create or edit a profile containing their name, university email, major, academic standing, and optional profile photo; password changes are accessible through profile settings. Signing out ends the session. A staff account sees **Dashboard** above **Sign out** in the username menu.

![Current-design profile view](doc/current/profile-preview.png)

### 3. Transit — find campus transportation

![Current-design transit view](doc/current/transit-preview.png)

Open `/transit` without logging in. Explore the interactive map and select TheBus stop-sign markers to view returned arrivals (including GPS-estimated versus scheduled labels where available). Rainbow Shuttle stops are displayed without live times. Actual HEA arrivals require a server-side API key and a reachable service; never treat unsupported mock times as predictions.

### 4. View study-spot details and campus discussion

![Current-design study-spot detail and comments](doc/current/spot-preview.png)

Select a spot from the map or list to read its location and full amenity details. An approved spot with coordinates also displays a map at `/spots/[slug]`. The **Comments** section lets signed-in users share an update and react to other members' comments; visitors can read without posting. Pinned summaries, when present, are visually distinguished from regular comments.

### 5. Add or report a study spot

![Current-design spot form view](doc/current/report-preview.png)

After signing in, choose **Create/report a new spot**. Provide its name, location, description, coverage, amenities, noise level, photo URL if available, and nearby facilities. Submitted spots start as **PENDING**. A staff member must review and approve the spot before it appears in the public listing or as a scheduling destination.

### 6. Schedule a study session

![Current-design scheduling view](doc/current/schedule-preview.png)

Open **Schedule a study session** after logging in and completing your profile. Pick an approved study spot and meeting window, invite another registered profile, and submit the invitation. Invitees can accept or decline; conveners can cancel eligible future meetings. The calendar view helps you review meetings.

### 7. Staff Dashboard — review and approve pending spots

![Current-design dashboard view](doc/current/dashboard-preview.png)

Staff accounts with `ADMIN` role choose **Dashboard** from the username dropdown or open `/dashboard`. The dashboard lists only spots in **PENDING** status. Staff can edit the spot name, location, description, coverage, all amenity flags, noise level, photo URL, notes, and both map coordinates. **Latitude and longitude are required** and must be valid before the **Save changes & approve** button succeeds. A successful submission updates the spot to **APPROVED** and removes it from the pending queue. Ordinary users cannot access the dashboard or invoke the approval action.

## Developer Guide

### Requirements

Install Node.js and npm, PostgreSQL, and Git. The app uses Next.js 16, React 19, TypeScript, Prisma, PostgreSQL, NextAuth, Bootstrap, and Leaflet. For a successful local authentication test, initialize PostgreSQL, seed the development accounts, and use a locally generated `AUTH_SECRET`.

### Download and run

```powershell
git clone https://github.com/Consonant-Soup/Study-spottah.git
cd Study-spottah
npm install
```

Copy `.env.example` into an untracked `.env`, then configure at minimum:

```dotenv
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/study_spottah?schema=public"
AUTH_SECRET="GENERATE_A_LONG_RANDOM_SECRET"
AUTH_URL="http://localhost:3000"
THEBUS_API_KEY=
```

Create the named PostgreSQL database if needed. With a running database:

```powershell
npx prisma migrate dev
npm run seed
npm run dev
```

Visit `http://localhost:3000`; the staff dashboard is `/dashboard` and the public transit page is `/transit`. **Do not run `prisma migrate reset` on a database you need to keep**, and do not commit any `.env` files or production credentials.

### Modify and test

- `src/app/` defines Next.js routes. `src/app/dashboard/page.tsx` is the protected staff queue; `src/app/dashboard/actions.ts` validates changes and approves a pending spot server-side.
- `src/components/PendingSpotReview.tsx` renders the editable moderation form. Its scoped CSS file owns appearance, leaving shared base components intact.
- `src/components/Navbar.tsx` contains role-aware navigation and keeps `/schedule` accessible to all signed-in users, including admins.
- `prisma/schema.prisma` defines `Spot`, `SpotStatus` and relationships. Existing migrations already include `Spot.status`, `lat`, and `lng`; this update requires **no new database migration**.
- `src/components/spots/` contains study-spot filtering/map UI; `src/components/transit/` and `src/lib/transit/` isolate the transit map and HEA adapter.
- `src/lib/auth.ts` and Prisma enforce sign-in and role checks. Never trust only the client-side visibility of an admin link.

```powershell
npm run lint
npm run typecheck
npm run build
```

Test as a regular member and as an admin. Verify that an attempt to approve without coordinates is rejected, that valid approval moves the record from `PENDING` to `APPROVED`, and that the updated spot appears in the student map and scheduling list. The tests must run against a **test database**, not your production data.

### Deploy and maintain

The app can be deployed to Vercel from a Git repository or with `vercel --prod`. Set a hosted PostgreSQL `DATABASE_URL`, a new production `AUTH_SECRET`, and other required secrets under the Vercel environment settings. `localhost` database URLs do not work in Vercel functions. Set `THEBUS_API_KEY` only on the server. Apply schema changes with `npx prisma migrate deploy` and protect any email or cron credentials.

## M3 Project and issues

**[Open Consonant-Soup's GitHub Projects directory](https://github.com/orgs/Consonant-Soup/projects)** · **[M3 proposed work plan](doc/M3_ISSUE_PLAN.md)**

The uploaded source does not identify a precise M3 Project board URL. The directory link must be replaced with the **actual M3 Project page URL** after your team verifies it. The issue plan proposes one issue in **In Progress** and one in **Backlog** per team member; it does **not** claim those issues have been created or assigned on GitHub. Before submission, create/assign the issues and confirm their project-column statuses on GitHub.

## Team

Study Spottah is designed and maintained by **Mija Wheeler, Tishya Chhabra, Brian Yao, Trynt Gregory, and Lourine Lalican**.

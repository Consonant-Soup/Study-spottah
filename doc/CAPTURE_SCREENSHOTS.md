# Replace design previews with live application screenshots

The images in `doc/current/` are visibly labeled **design previews** because this package was not connected to the team's database or a live Issue 18 deployment. They are not substitutes for screenshots of current, working features.

To meet the project documentation requirement for actual current application screenshots:

1. Run `npm install`, `npx prisma migrate dev`, `npm run seed`, and `npm run dev` using a local development PostgreSQL database.
2. Use a browser with a desktop viewport (e.g., 1280 × 900). Capture a screenshot of `/` with a seeded approved spot.
3. Capture `/auth/signin` before signing in, and `/transit` after its map loads.
4. Sign in as a regular member, capture `/spots/new` and `/schedule` with sample fields (do not display passwords or private email addresses).
5. Capture `/profile` after signing in and a spot-detail `/spots/[slug]` page with its comments, plus `/schedule` for scheduling.
6. Sign in as an administrator, create a **PENDING** sample spot, then capture `/dashboard` showing the review form and mandatory latitude/longitude fields. Use a test database and avoid displaying real personal data.
7. Replace `doc/current/home-preview.png`, `login-preview.png`, `transit-preview.png`, `report-preview.png`, and `dashboard-preview.png`, `profile-preview.png`, `spot-preview.png`, and `schedule-preview.png` with the actual captures. Update the `index.md` captions from "design preview" to "screenshot", verify each page matches the code, then publish the new documentation.
8. Screenshot the scheduling page as `doc/current/schedule.png` and add a matching link in `index.md` for comprehensive guide coverage.

The feature coverage in `index.md` is source-based, but real screenshots and the specific M3 board URL must be verified by the team before submitting the published project home page.

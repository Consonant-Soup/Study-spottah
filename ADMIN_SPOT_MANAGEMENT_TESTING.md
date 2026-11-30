# Study Spottah: Admin spot management and sign-out

This ZIP is based on the supplied Issue 18 Dashboard project. It preserves the existing project structure, data model, auth, map, transit, schedule, and student pages.

## Changes

- `/dashboard` now has **Pending Spots** and **Approved Spots** sections.
- Pending submissions: **Save edits**, **Approve** (requires exact latitude/longitude), and **Reject** (changes status to `REJECTED`, preserving the record).
- Approved spots: **View** (public details/map page), **Save edits** (keeps `APPROVED` status), and **Delete** (confirmation and permanent removal).
- All mutations verify the currently signed-in user's `ADMIN` role against the database, and ensure the expected status before making changes.
- Approved spots linked to study sessions cannot be deleted until those sessions are resolved.
- The existing admin Profile's Delete button now displays its label, refreshes after deletion, and explains linked-session errors.
- Navbar **Sign out** calls the Auth.js client sign-out function rather than navigating to the raw `/api/auth/signout` endpoint. The dedicated `/auth/signout` confirmation page also uses the v5 `redirectTo` setting.
- All new buttons follow the existing sharp-corner purple/blue/green styling.

## Running locally

1. Back up your working project and database. Extract this ZIP into a new folder, or copy its contents to a working branch of your repo without replacing `.git` or private `.env` files.
2. Keep your existing working PostgreSQL `DATABASE_URL` and `AUTH_SECRET` settings. Do not copy credentials into GitHub.
3. From the folder containing `package.json`, run:

   ```bash
   npm install
   npx prisma generate
   npm run dev
   ```

4. If you are using a brand-new database, apply existing migrations and seed it with the commands documented in the project's README. Do **not** reset an existing database simply to test these Dashboard changes: the Prisma schema has not changed.
5. Open `http://localhost:3000/dashboard` and sign in using your **own development admin account**. In the included seed setup this is typically `admin@foo.com` / `changeme` if seeded and not changed.

## Manual checks

1. Confirm `Pending Spots` and `Approved Spots` both render, and show counts matching the items.
2. Submit a new spot as a regular user (or use an existing pending spot); its status should remain `PENDING`.
3. In Dashboard, edit a pending spot and click **Save edits**; confirm it remains pending after refreshing.
4. Click **Approve** without coordinates; confirm you get a validation message. Set both valid coordinates and approve it; it should move to Approved Spots and appear on the study-spot map.
5. In Approved Spots, click **View** and verify the details and map pin.
6. Edit name, description, amenities, or coordinates and click **Save edits**; refresh and confirm your changes persisted while status remained `APPROVED`.
7. Create another test pending submission; click **Reject** and confirm it disappears from Pending Spots and is retained as `REJECTED` in the database.
8. Click **Delete** for an approved test spot without linked sessions, confirm the prompt, and verify its public page/list entry disappears. Try a spot with linked study sessions: deletion should be blocked.
9. Click the account dropdown > **Sign out**; confirm you return to the sign-in screen and the privileged Dashboard disappears. Use an incognito window or refresh `/dashboard` to verify you're signed out.
10. Sign in as a regular account and ensure `/dashboard` redirects to the unauthorized page.
11. Confirm the admin Schedule menu item still opens `/schedule`.

## Code checks

```bash
npm run lint
npm run typecheck
npm run build
```

No Prisma migration is required. Deployment to Vercel, GitHub, and live Postgres testing were not performed when this ZIP was generated. If any checks fail, review the output before deploying.

# Admin Dashboard — manual verification

Work on a **new feature branch** and use a **development database**. Do not erase the production database or overwrite your teammates' working tree.

## Install and start

```powershell
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

The uploaded database schema already has `SpotStatus` and geographic fields, so this change should require no additional migration. Do not run `prisma migrate reset` unless you intend to destroy the development data.

## Functionality checks

1. Sign out and open `/dashboard`. You should be redirected to `/auth/signin`.
2. Sign in as an ordinary development user (`john@foo.com` / `changeme` if your seed settings have not been changed). `/dashboard` should redirect to `/not-authorized`. The username dropdown must not show **Dashboard**.
3. Select **Create/report a new spot** and submit a uniquely named test location. You should reach `/spots/submitted`, which explains that the spot is **PENDING**.
4. Go to `/` and verify the pending spot is not visible in the public map/list.
5. Sign in as an admin (`admin@foo.com` / `changeme` for the bundled development seed). The username dropdown should show **Dashboard** above **Sign out**. Clicking **Schedule a study session** should open `/schedule` (if an account profile is needed, complete it and retry).
6. Open `/dashboard`. Your test spot should appear in the **Pending spot queue** with editable details.
7. Leave both coordinates blank and try **Save changes & approve**. Browser and server-side validation should prevent approval.
8. Enter invalid latitude or longitude outside the global coordinate range. Approval must fail.
9. Verify the study spot's real physical location and enter its *actual* latitude and longitude. Edit the spot's name, description, coverage, noise, image URL, comments and amenities as desired. Click **Save changes & approve**. A successful save should remove the spot from the pending queue.
10. Refresh `/`. The approved spot should now be visible on the study map/list and selectable under `/schedule`.
11. Open `/admin` and confirm it redirects to `/dashboard`.
12. Run `npm run lint`, `npm run typecheck`, and `npm run build`.

## Edge cases

- A regular user attempting to invoke the approval action directly must be denied by the server, regardless of navigation visibility.
- Editing a spot already approved or rejected through an old browser tab must not re-approve it.
- The successful approval must save the edited values and the approved status **together**, not as separate writes.
- Existing approved spots must remain visible; no migration or seed reset should be required.

## Team documentation checks

- `index.md` contains Overview, User Guide, Developer Guide and M3 planning links.
- Preview images under `doc/current/` are labeled **design previews**. Replace them with *actual* screenshot captures from the current running project before the final assignment submission.
- Find the actual **M3 Project board URL** and replace the organization directory link. Create at least one actual issue assigned to each member in **In Progress** and at least one assigned issue per member in **Backlog**. The included `doc/M3_ISSUE_PLAN.md` is only a proposal.

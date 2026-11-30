# Study Spottah — UH Mānoa Transit Integration

This ZIP starts with the uploaded **Study-spottah-issue-one** project and leaves the original authentication, profile, scheduling, study spots, and main navbar in place. Its transit page is public at `/transit`.

## What works

- An interactive Leaflet / OpenStreetMap map: pan, zoom, select a STOP-sign-shaped marker, zoom to a stop, and see its details.
- Verified TheBus stop IDs originate from the official *How to Get to UH on TheBus* map. Physical bus-stop marker coordinates are fetched from the Oʻahu Transit Services / City and County of Honolulu ArcGIS GIS layer. The interface does not invent fixed bus-stop GPS coordinates.
- For a selected TheBus stop, `/api/transit/thebus?stop=983` calls TheBus HEA's **Arrivals JSON** server-side. Its results display route, destination, direction, due time, and **GPS-estimated versus scheduled without GPS**. Arrival results refresh every 60 seconds.
- When a GPS-estimated arrival includes a valid vehicle latitude and longitude, the map can display its last-reported vehicle position as a **BUS** vehicle icon, visually different from the octagonal **STOP** stop signs. This is not guaranteed to be real-time tracking; HEA positions may be delayed.
- The Rainbow Shuttle Student Housing / Hawaiian Studies **stop names and order** are from UH Commuter Services. The page deliberately shows **no shuttle ETAs or times**. Green-labeled stop-sign icons are plotted at **approximate campus landmark positions**, not surveyed boarding signs. Its dashed connecting line is illustrative and is NOT the exact driven road route.
- If Honolulu's GIS is temporarily unavailable, the map still displays the shuttle landmarks. A searchable directory of the published HEA bus-stop IDs remains selectable to query arrivals, without inventing bus marker positions.
- No sample/fabricated arrival countdowns are used. No API key is sent to browser code.

## Sources

- Official UH Mānoa TheBus stop map: https://www.thebus.org/Updates/Manoaflyer2025RAIL.pdf
- Honolulu OTS stops GIS: https://services.arcgis.com/tNJpAOha4mODLkXz/ArcGIS/rest/services/Transportation/FeatureServer/1
- Rainbow Shuttle route and stops: https://manoa.hawaii.edu/commuter/rainbow-shuttle/student-housing-hawaiian-studies-rainbow-shuttle-route/
- HEA API documentation supplied by user: `arrivalsJSON.pdf` (API base `http://api.thebus.org/arrivalsJSON/?key=API_key&stop=stop_ID`, `estimated=1` GPS prediction, `estimated=0` schedule)

**Caution:** This is a useful campus transit tool, but maps and predictions can be outdated or imprecise. Always verify physical stop signs and official agency information before travel.

## Local setup

1. Extract ZIP and open its project folder in VS Code (the same root as `package.json`).
2. Run `npm install`.
3. Set up the existing Study Spottah database and Auth.js variables as you did for Issue 1 (`DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`).
4. Create a **private** `.env.local` file and enter your HEA AppID on a new `THEBUS_API_KEY=` line. Copy the key from your private registration email or earlier chat into your own file; do not commit it. The provided `.env.local.example` intentionally contains no key.
5. Run `npm run dev` and open `http://localhost:3000/transit`.
6. Click a TheBus STOP sign; check `/api/transit/stops` for coordinate data and `/api/transit/thebus?stop=983` for the live response. You may see scheduled arrivals without GPS when HEA has no live location.
7. Click a Rainbow Shuttle STOP sign. Only stop details are shown, not arrival predictions.
8. Run `npm run lint`, `npm run typecheck`, and `npm run build` before deploying.

## Vercel deployment

For the existing Study Spottah project, do **not** accidentally link or deploy over a different team's project. Use the correct Vercel team and project, and preserve the original database/authentication settings.

In Vercel **Project → Settings → Environment Variables**, add `THEBUS_API_KEY` as a **server-side** variable with your AppID; do **not** use a `NEXT_PUBLIC_` prefix. Keep existing `DATABASE_URL`, `AUTH_SECRET`, and `AUTH_URL` configured as your app requires. Redeploy with `vercel --prod` from the project root after setting variables.

Do not upload the actual `.env`, `.env.local`, or the original `env` file. The provided source archive intentionally excludes them. **The original uploaded project contained database credentials and a Vercel authentication token in a plain `env` file**. Rotate the database credential if it may have been shared or committed; check Git history, since deletion and `.gitignore` do not remove previous commits.

## Isolating bugs

- Stops not loading → `src/lib/transit/officialStops.ts` and `src/app/api/transit/stops/route.ts`.
- Arrivals missing → `src/lib/transit/arrivals.ts` and `src/app/api/transit/thebus/route.ts`. HTTP-only HEA upstream service may fail on some hosting networks.
- Map or marker rendering → `src/components/transit/TransitMap.tsx`, `StopSign.ts` and `Transit.module.css`.
- Data and filters → `src/components/transit/TransitPage.tsx`.
- Shuttle stop catalog → `src/lib/transit/shuttle.ts`.

No existing database schema or base navbar changes are required for this transit integration.

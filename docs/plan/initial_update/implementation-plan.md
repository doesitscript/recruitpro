# Initial update

Scope comes from the [product brief](product-brief.md). Single trusted operator, loopback development only, no authentication. Use synthetic data. Records remain in the ignored SQLite file until confirmed deletion. No uploads, automatic expiry, external calls or source data transfer.

## Design

- React roster and profile editor use one client in frontend/src/api.ts. GET and POST /api/players list and create. PUT and DELETE /api/players/{id} replace the current profile or remove it. PUT /api/players/{id}/steps/{code} sets completion explicitly. Writes return the saved player except deletion (204). Invalid inputs return 422 and missing resources 404.
- FastAPI validates the shared required fields in the origin SQL and model, including explicit commitment, term, scholarship and boolean choices. Optional club, agent, address detail, room, notes and highlight URLs belong to one profile. Defer conflicting fields and policies per [open questions](not_implemented.md).
- Versioned SQLite migration on startup or CLI. Players have stable numeric IDs, names, checked commitment, and a validated JSON profile for profile fields and ordered links edited together. This avoids the broken row mapping and accidental global contact changes. Names may repeat. No video fetching.
- A fixed backend catalog defines the four universal forms. A completion row keyed by player and step means done. Foreign keys cascade on player deletion. Report common forms only, never overall clearance. Derive progress at read time so totals cannot drift. No seeding or import-time writes.
- Small local roster fits in memory. Derive counts from the full list, then search, filter and sort for display. Test through isolated SQLite, HTTP, components and Chromium.

## Workflow checklist

| ID | Status | Observable acceptance | Evidence |
| --- | --- | --- | --- |
| RP-01 | Done | Add a player with the agreed fields through the browser, reload and see the saved name, position and school. Blank names fail. | Passed · Chromium reload and pytest blank rejection |
| RP-02 | Done | Edit profile, links and commitment, reload and see corrections. Invalid links fail. | Passed · Chromium invalid link, edit and reload |
| RP-03 | Done | Complete and undo a task, reload, verify common-form percentage without changing a teammate. | Passed · Chromium 0 → 25 → 0%, pytest isolation |
| RP-04 | Done | Search, filter and sort two players while totals remain accurate at desktop and mobile widths. | Passed · Chromium 1280 and 375 px, counts and overflow |
| RP-05 | Done | Cancel deletion, then confirm and reload. Only that player and their completions disappear. | Passed · Chromium cancel, confirm and reload, pytest cascade |

The first create/reload check passed before work on RP-02. Reopened RP-01 after clarification to remove speculative intake and classification choices and rerun against the agreed fields.

## Verification

Run `npm run e2e` for the Chromium checks in e2e/roster.spec.ts and `npm run test:python` for API and database assertions in backend/tests/test_roster.py. Both passed on the revised form. All records are fictional. See [open decisions](not_implemented.md) for excluded work.

- `npm run check:all` passed lint, formatting, Pyright, TypeScript, 9 pytest cases (97.20% coverage) and 3 Vitest cases (87.62% statements). Starlette warned that the HTTPX TestClient transport is deprecated.
- `npm run build` passed. `npm run migrate` twice on the same fresh temporary file left version 1, zero players, integrity OK and no foreign-key violations.
- `npm run dev` served the UI on 5174 and proxied GET /api/players to 8174 after Uvicorn started. Existing listeners occupied 5173 and 8000. A concurrent run conflicted with Vite's project lock and one browser run timed out during config changes. The separate final Chromium run passed in 6 seconds. All test and smoke servers stopped.

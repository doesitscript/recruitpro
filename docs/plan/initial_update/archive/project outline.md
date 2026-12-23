# Soccer recruitment progress tracker — implementation review

Reviewed `RecruitPro_Ethan/project outline.md` at `d663a41` against RecruitPro [v0.2.0](../implementation-plan.md) at `bc8a698`. The roster supports player management and commitment tracking. **Progress measures four common forms only.** See the [field and database map](player%20fields.txt) for individual fields and [open questions](../not_implemented.md) for deferred decisions.

## 1. Application objectives

| Original objective | Status and observable result | Where to look |
| --- | --- | --- |
| Add a player | Implemented. Save a valid profile and find it after reload. | [Editor and form reader](../../../../frontend/src/Editor.tsx#L4), [POST create](../../../../backend/main.py#L35), [save](../../../../backend/store.py#L50) |
| View players | Implemented. The roster shows each player. Expand **Forms and contact** for details or open **Edit player** to inspect the full profile. | [PlayerRow](../../../../frontend/src/App.tsx#L13), [GET roster](../../../../backend/main.py#L28), [roster query](../../../../backend/store.py#L32) |
| Edit a player | Implemented. Save corrections to the same player ID while retaining completed forms. | [PUT replace](../../../../backend/main.py#L42), [save](../../../../backend/store.py#L50), SQLite `players` |
| Delete a player | Implemented. Cancel or confirm removal. Confirmation also deletes that player's completion rows. | [discard](../../../../frontend/src/App.tsx#L180), [DELETE](../../../../backend/main.py#L56), [cascade](../../../../backend/migrations/001.sql#L9) |
| Assign and update recruitment status | Implemented. Choose Interested, Committed or Not interested on creation or edit. | [Editor](../../../../frontend/src/Editor.tsx#L133), [players.commitment](../../../../backend/migrations/001.sql#L6) |
| Track individual progress and display indicators | Partial. Mark or reopen common forms. The count, percentage and bar change for that player. Conditional requirements and non-form tasks remain open. | [Checklist and percentage](../../../../backend/store.py#L5), [set_step](../../../../backend/store.py#L69), [PlayerRow](../../../../frontend/src/App.tsx#L13), SQLite `completions` |
| Search, filter and sort | Implemented. Search names, position or previous school, filter by commitment and sort by newest, last name or progress. | [compare](../../../../frontend/src/App.tsx#L129), [visible roster](../../../../frontend/src/App.tsx#L196) |
| Show statistics and dashboard summaries | Implemented for the defined statuses. Total recruits and per-commitment counts cover the entire roster even when filtered. | [Summary](../../../../frontend/src/App.tsx#L112) and [status choices](../../../../frontend/src/api.ts#L2) |
| Support multiple screen sizes | Implemented with responsive grids. Desktop and mobile roster checks exist. Tablet validation remains open. | [CSS breakpoints](../../../../frontend/src/style.css#L292), [browser assertions](../../../../e2e/roster.spec.ts#L68) |

## 2. Architecture and request flow

The destination separates presentation, HTTP handling, validation and SQLite access. It uses a different call sequence from the proposed Flask MVC design.

1. **View.** [React entry point](../../../../frontend/src/main.tsx) renders the roster. [Editor](../../../../frontend/src/Editor.tsx) collects player data. [App.submit](../../../../frontend/src/App.tsx#L171) sends it through the [HTTP client](../../../../frontend/src/api.ts#L56).
2. **Controller and model.** [FastAPI routes](../../../../backend/main.py#L28) accept JSON. [Player and Profile](../../../../backend/models.py#L17) validate inputs. A route calls the store directly. Routes do not call one another.
3. **Data access.** [transaction](../../../../backend/database.py#L11) opens SQLite, enables foreign keys per connection and handles commit, rollback and closing. [store.py](../../../../backend/store.py#L50) binds user values to SQL parameters. [Missing records](../../../../backend/main.py#L23) return 404. There is no dedicated translation of general SQLite failures into user-specific recovery instructions.
4. **Persistence and response.** The [migration](../../../../backend/migrations/001.sql) defines player IDs, nonblank names, allowed commitments, valid profile JSON and unique per-player completions. [record](../../../../backend/store.py#L17) reconstructs a profile and computes progress. React displays the returned record. Reloading requests the saved roster again.

## 3–4. Technology and project layout

| Original proposal | Destination implementation or omission |
| --- | --- |
| Python, Flask, blueprints and controllers | Python remains. [FastAPI and Uvicorn](../../../../pyproject.toml) replace Flask. [backend/main.py](../../../../backend/main.py) holds the application and routes. No blueprints, server-rendered Jinja templates or redirect workflow. |
| Separate player, recruitment and dashboard models | [backend/models.py](../../../../backend/models.py) defines typed inputs and results. The store calculates player progress. React derives dashboard counts from the roster. |
| Database controller, SQLite, sqlite3, pathlib and schema | [backend/database.py](../../../../backend/database.py) resolves the migration using Path. [backend/store.py](../../../../backend/store.py) handles queries. The default file is `recruitpro.sqlite3`, configurable with `RECRUITPRO_DB`. |
| HTML templates, React, static CSS and optional Bootstrap 5 | [HTML entry](../../../../frontend/index.html), React components and [local CSS](../../../../frontend/src/style.css) provide the dashboard, forms, alerts, buttons and progress bars. The single screen uses expandable player cards. No Bootstrap bundle, separate navigation pages or player table. |
| Environment, dependencies, tests and documentation | [README](../../../../README.md) covers setup. uv manages Python dependencies and the virtual environment. [package.json](../../../../package.json) defines development, migration, build and test commands. [Git exclusions](../../../../.gitignore) keep local data out of version control. |

## 5. Development phases and remaining work

| Phase | Evidence and limits |
| --- | --- |
| 1. Environment | [Quick start](../../../../README.md) runs a browser UI on port 5174 and an API on 8174. [Vite](../../../../frontend/vite.config.ts) proxies API requests. Installing Git or VS Code and learning the tools are workstation tasks outside the application. |
| 2. Architecture | [Chromium test](../../../../e2e/roster.spec.ts#L33) creates a fictional player, reloads and finds the saved record. The request flow above explains the implementation. No permanent seed player is required. |
| 3. Core functionality | [API tests](../../../../backend/tests/test_roster.py#L41), [component tests](../../../../frontend/src/App.test.tsx) and the browser workflow exercise CRUD, validation, commitment and roster controls. Some operations share one scenario. Independent tests for every operation are incomplete. |
| 4. Dashboard | Total and commitment counts, player cards and common-form percentages are implemented. No separate onboarding stage model, conditional checklist or overall clearance calculation. See [U02–U04](../not_implemented.md). |
| 5. Responsive design | CSS changes at 800 and 560 pixels. [Playwright](../../../../e2e/roster.spec.ts#L68) checks sorting, search, filtering, totals and horizontal overflow at 1280 and 375 pixels. No tablet-specific test or recorded manual browser developer-tools review was found. |

The [verification log](../implementation-plan.md#verification) records the checks run for this release. This archive describes that release and does not change the implementation.

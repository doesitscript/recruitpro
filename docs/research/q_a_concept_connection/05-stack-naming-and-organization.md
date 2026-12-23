# 5 · What should we call things, and where should they live?

[1 · MVC](01-mvc.md) / [2 · Request flow](02-ui-to-database.md) / [3 · Tables](03-database-design.md) / [4 · SQL views](04-database-views.md) / **5 · Naming and organization**

**Keep the current small modules. First make the names for data crossing the API consistent.** Today a Python `Player` goes **in**, a Python `Record` comes **out**, and the browser calls that result `Player`. Two developers can both say “the Player model” and mean different fields. Fixing that ambiguity would help more than creating a folder for every MVC responsibility.

Research snapshot · 22 December 2026 · [RecruitPro_Ethan](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/README.md) at `176b16c`. These are recommendations for discussion. All code examples marked proposed describe possible changes.

## How much agreement is there?

| Strength | How to read it | Example |
| --- | --- | --- |
| Framework or tool behavior | The name or location affects execution or discovery. | JSX distinguishes `<PlayerRow />` from a lowercase tag. pytest discovers `test_*.py` by default. |
| Documented convention | A style guide or official example gives developers a familiar pattern. | Python functions use `snake_case`. React callback props commonly start with `on`. |
| Project choice | Several spellings or layouts work. Choose one meaning and apply it consistently. | `PlayerResponse` versus `PlayerRead`, plural table names, a `features/` directory. |

The evidence below is documentation and working source code. It does not measure popularity across repositories. An example in a tutorial is weaker evidence than a language rule.

## A vocabulary for the board and code reviews

| Familiar phrase | What to say about this app today | Where to look |
| --- | --- | --- |
| Recruit model | Player profile input, or player response with progress | `Player`, `Profile`, `Record` in [models.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/models.py) |
| Recruit controller | Player endpoints, or a particular handler such as `create()` | [main.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/main.py) |
| Task model | Common form definition, displayed step, or saved completion | `COMMON`, `Step`, `completions` in [store.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/store.py) and [001.sql](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/migrations/001.sql) |
| Task controller | Set a player's form completion | `complete()` → `set_step()` |
| Recruit view | Roster row or player editor component | [PlayerRow](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/App.tsx) or [Editor](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/Editor.tsx) |
| Attachment | Highlight URL today. A stored document would be a separate feature. | `Profile.highlights` and [open decision U05](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/docs/plan/initial_update/not_implemented.md) |

**Proposed ticket wording.** “Controller – Task” could become “Allow staff to mark or reopen a player’s common form” if that is the intended scope. “Assign a follow-up call to a coach” describes a different task with its own identity. Keep those meanings separate. “Recruit” remains useful to staff even though the code uses `player`.

## Python · module, class and function names

**Documented convention.** [PEP 8](https://peps.python.org/pep-0008/#naming-conventions) recommends short lowercase module names, CapWords for classes, lowercase words separated by underscores for functions and variables, and uppercase constants. A Python module is usually a single `.py` file. A package groups related modules.

| Kind | Current example | Proposed when more context helps |
| --- | --- | --- |
| Module | `store.py` | `routers/players.py` for a future group of endpoints |
| Class | `Step` | `PlayerStep` if another kind of step appears |
| Function | `set_step()` | `set_step_completion()` makes clear that the definition stays unchanged |
| Constant | `COMMON` | `COMMON_FORMS` makes the collection's contents clearer |
| Boolean | `needs_tour`, `done` | Keep both. Each reads naturally in a condition. |

An older name like `Recruit_Controller.py` mixes the spelling of a class with that of a module. If a controller class were actually needed, Python spelling would be `RecruitController` in `recruit_controller.py`. The current handlers work as functions.

## FastAPI · HTTP endpoints and routers

**Framework vocabulary.** A method plus a path identifies a **path operation**. The decorated Python callable is its **path operation function**. A **router** groups related operations. “Controller” describes a responsibility, while “router” identifies a FastAPI object you can locate in code. See [FastAPI’s multi-file application example](https://fastapi.tiangolo.com/tutorial/bigger-applications/).

Three names coexist for the same request. They have different audiences.

| Audience | Existing name | Recommendation |
| --- | --- | --- |
| HTTP client | `PUT /api/players/{player_id}/steps/{code}` | Keep the resource path. The body sets a desired state. |
| Python developer | `complete()` | Consider `set_completion()` because the same operation also reopens a form. |
| OpenAPI documentation and client generators | `operation_id="set_completion"` | Preserve this unique identifier across internal refactors. |

The current [code standards](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/docs/CODE_STANDARDS.md) require stable operation IDs. FastAPI [supports explicit IDs](https://fastapi.tiangolo.com/advanced/path-operation-advanced-configuration/). The team decides their spelling.

**Organization.** Five operations fit comfortably in `backend/main.py`. If a second independent resource gets several operations, consider extracting `backend/routers/players.py` with an `APIRouter` and registering it in `main.py`. Keep completion operations with players while they only make sense for one player. Keep SQL in `store.py`. FastAPI's router example gives no reason to add empty controller, service and repository folders.

## Pydantic · names for the data entering and leaving the API

**Documented pattern.** [FastAPI’s extra models guide](https://fastapi.tiangolo.com/tutorial/extra-models/) shows separate classes for different data shapes. [Pydantic aliases](https://docs.pydantic.dev/latest/concepts/alias/) can translate external field names during validation or serialization. Neither prescribes the following suffixes.

**Proposed local vocabulary** for [Python](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/models.py) and [TypeScript](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/api.ts) together.

| Meaning | Python today | TypeScript today | Proposed shared name |
| --- | --- | --- | --- |
| Profile fields inside a player | `Profile` | `Profile` | `Profile` |
| Body sent on create or full replacement | `Player` | `Details` | `PlayerInput` |
| Player returned with ID, steps and percentage | `Record` | `Player` | `PlayerResponse` |
| Body setting a form's desired state | `Completion` | Inline `{ done }` | `CompletionInput` if a named type is useful |
| One displayed form | `Step` | Inline element of `steps` | `Step` |

Use a single input name while create and replace require identical fields. If partial updates are introduced later, a separate `PlayerPatch` could express which fields may be omitted. No PATCH endpoint exists today.

> **Watch the public contract.**
>
> Renaming Python classes can change generated OpenAPI schema names even when JSON keys stay the same. Compare the schema and check consumers before renaming. Keep `first_name` and `player_id` as transmitted today. Support for aliases alone is a poor reason to add a conversion layer.

## SQLite · tables, keys and views

**Database behavior.** A [foreign key](https://sqlite.org/foreignkeys.html) defines a relationship. An [SQL view](https://www.sqlite.org/lang_createview.html) names a query. SQLite does not dictate singular versus plural table names.

**Project choice.** Follow the existing plural tables `players` and `completions`, lowercase words with underscores, `id` for the player's primary key and `player_id` for a reference to it. The pair `(player_id, code)` already identifies a completion. Adding a separate ID just to match the player table would add no meaning here.

For a future report, `player_form_counts` describes what each row represents. A prefix like `vw_` is optional. Agree on one naming scheme before introducing views. The [worked example](04-database-views.md) returns one row per player. A query returning one row per completed form needs a different name.

## Python sqlite3 · persistence and migrations

[Python’s sqlite3 interface](https://docs.python.org/3.12/library/sqlite3.html) exposes connections, cursors and rows. These names help distinguish a database row from the assembled API response.

- [database.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/database.py) owns connection lifetime, transactions and migration selection.
- [store.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/store.py) owns SQL and assembles results. `record()` could become `build_player_response()` to make its conversion role explicit.
- [migrations/001.sql](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/migrations/001.sql) defines version 1. The loader explicitly selects that filename. Adding `002.sql` alone would have no effect until the loader supports the upgrade.

The word **repository** can describe an abstraction over storage. Keep `store.py` while it accurately describes this small collection of functions.

## React and React DOM · components, handlers and hooks

[React’s component guide](https://react.dev/learn/your-first-component) explains capitalization. [Event handling](https://react.dev/learn/responding-to-events) distinguishes event props from handler functions. [Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) use `use` followed by a capitalized name.

| Role | Current example | Suggested wording or spelling |
| --- | --- | --- |
| Browser entry point | [main.tsx](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/main.tsx) calls `createRoot` | Keep startup here. The root component is `App`. |
| Component | `PlayerRow`, `Editor` | `PlayerEditor` would help if another editor appeared. Matching the filename to the main component is a team preference. |
| Callback prop supplied by parent | `onSave`, `change` | Prefer `onSave` and `onStepChange` to describe what happened. |
| Function handling an event | `submit` | `handleSave` in the parent or `handleSubmit` on the form. |
| State and setter | `players`, `setPlayers` | Keep the pair. The setter requests a state update. |
| Ordinary HTTP helper | `roster()` | `fetchPlayers()` if more clarity is needed. Reserve `usePlayers()` for an actual Hook. |

**Proposed reading example** inside the parent component, assuming the renamed prop, handler and remaining row props have been defined. Read it as “when this row reports a step change, run my handler.”

```tsx
<PlayerRow {...rowProps} onStepChange={handleStepChange} />
```

Keep related small components together. If roster behavior grows, move `PlayerRow` and its tests together before introducing a generic `components/` tree. React does not require one file per component.

## TypeScript · types, filenames and API client functions

[TypeScript’s JSX guide](https://www.typescriptlang.org/docs/handbook/jsx.html) explains `.tsx`. [typescript-eslint’s naming rule](https://typescript-eslint.io/rules/naming-convention/) demonstrates configurable policies. An interface prefix such as `IPlayer` is a team decision.

**Local convention.** Use `PascalCase` for types and interfaces, `camelCase` for local functions and variables, `.tsx` for JSX and `.ts` for the HTTP client. Keep the JSON property spelling from the API. Writing `player.first_name` alongside a local `playerId` is intentional.

In [api.ts](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/api.ts), `toggle(id, code, done)` is the strongest candidate for a clearer verb. Calling it twice with `true` leaves CDF checked. A real toggle would flip it twice. **`setStepCompletion(id, code, done)`** describes the behavior and matches the server's intent. Keep requests centralized in this file per project standards.

## React Router · browser routes

[React Router documents several modes](https://reactrouter.com/start/modes). File organization depends on how routing is configured. The dependency is present in [package.json](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/package.json), but [main.tsx](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/main.tsx) mounts `App` directly and [App.tsx](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/App.tsx) uses `editing` state to choose the screen.

Call the current editor a **conditionally rendered component**. A future bookmarkable `/players/7/edit` could be a **browser route**. The current `PUT /api/players/7` is a **server endpoint**. Introducing browser routing would be a separate design decision.

## Vite · frontend root and configuration

[Vite’s project root](https://vite.dev/guide/) is where it looks for the HTML entry point. The root npm scripts pass `frontend` to Vite. Keep [index.html](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/index.html) and [vite.config.ts](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/vite.config.ts) there, with application code under `frontend/src/`. The repository root holds the npm manifest.

**Naming matters for visibility.** The dev proxy reads `RECRUITPRO_API` in its configuration. Vite’s [environment variable convention](https://vite.dev/guide/env-and-mode/) exposes `VITE_` variables to client code by default. Changing the prefix changes visibility. Keep server configuration separate from browser settings.

## Uvicorn · application startup

[Uvicorn's import string](https://uvicorn.dev/settings/) is `module:attribute`. In `backend.main:app`, `backend.main` identifies the Python module and `app` names the FastAPI instance. Moving route handlers into routers can leave this entry point intact. Renaming the module itself would require updating both the development and browser-test commands.

## python-dotenv · configuration names

[database.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/database.py) calls `load_dotenv()` during migration. The database path comes from `RECRUITPRO_DB`. Keep the application prefix for related settings and describe what each value configures. In this project `RECRUITPRO_API` selects the frontend proxy target and `RECRUITPRO_DB` selects the backend database file. Those names are local policy.

## uv and npm · project organization

[uv's project layout](https://docs.astral.sh/uv/concepts/projects/layout/) uses `pyproject.toml` and `uv.lock`. This checkout manages Python and JavaScript from the same repository root. Keep [pyproject.toml](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/pyproject.toml) and [package.json](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/package.json) there. Use the existing script families such as `check:python`, `check:frontend` and `test:frontend` when naming related commands.

## pytest and HTTPX · backend tests

[pytest discovery](https://docs.pytest.org/en/stable/explanation/goodpractices.html) supports `test_*.py` and `*_test.py`. Follow [backend/tests/test_roster.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/tests/test_roster.py) and prefer `test_<behavior>`. A focused future test could be named `test_repeating_completion_keeps_progress_at_25_percent` for a player with only CDF checked.

**HTTPX** supplies the HTTP client interface used by [FastAPI's TestClient](https://fastapi.tiangolo.com/tutorial/testing/). The existing `client` fixture calls the app in process against a temporary database. Describe this as an API integration test. It covers routing and persistence without a browser or running Uvicorn server.

## Vitest · frontend test files

[Vitest](https://vitest.dev/guide/) recognizes both `.test.` and `.spec.` naming patterns. Follow [App.test.tsx](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/App.test.tsx) and colocate a future `PlayerRow.test.tsx` with the extracted component. Reserving `.spec.ts` for browser tests helps readers identify the intended runner at a glance.

## Testing Library · names a user can recognize

[Testing Library's query priorities](https://testing-library.com/docs/queries/about/) favor accessible roles and names. For example, `screen.getByRole("button", { name: "Add player" })` describes the control that a user sees. If several rows contain CDF, narrow the search to one player's row before finding the checkbox. An internal callback rename should leave this test intact.

## Playwright · browser workflows

[Playwright guidance](https://playwright.dev/docs/best-practices) favors user-visible behavior. The existing [roster.spec.ts](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/e2e/roster.spec.ts) names the workflow “manage the roster across reloads.” Keep browser workflows in `e2e/`. A useful title for a narrower scenario would be “reopening CDF persists after reload.” [playwright.config.ts](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/playwright.config.ts) starts isolated servers for these tests.

## Ruff, Pyright, ESLint, Prettier and TypeScript checks

| Tool | What it checks here | What that means for names |
| --- | --- | --- |
| Ruff | Python formatting and selected [lint rules](https://docs.astral.sh/ruff/rules/) | The current selection omits the `N` naming family. Treat PEP 8 naming as review guidance. |
| Pyright | Python types under `backend/` | Can find typed references to missing attributes after a rename. It cannot choose a useful business term. |
| ESLint | [Frontend and test rules](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/eslint.config.js) including React Hooks | No explicit project-wide `naming-convention` rule. Keep proposed prefixes as guidance. |
| Prettier | [Formatting alongside linters](https://prettier.io/docs/integrating-with-linters) | Formatting does not settle whether `Player` means an input or a response. |
| TypeScript compiler | [Strict checking with no emitted files](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/tsconfig.json) | Check renamed interfaces and their callers. A TypeScript assertion alone cannot verify actual JSON keys. |

## Lefthook · when checks run

The [Lefthook configuration](https://lefthook.dev/configuration/) in [lefthook.yml](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/lefthook.yml) defines a pre-commit command running `npm run check`. Hook installation is opt-in. Neither the configuration file nor a passing format check establishes agreement on domain names.

## What I would adopt first

1. **For new work**, name the behavior precisely. Prefer `setStepCompletion` over `toggle` for a call with an explicit target state. Use `onStepChange` for a callback prop.
2. **When touching the API contract**, agree on the input and response names across Python and TypeScript. Preserve field names and operation IDs, compare generated OpenAPI output and test the round trip.
3. **When a second resource warrants its own routes**, extract a router. Keep the entry point and shared client. Avoid creating an attachment module while the [product questions](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/docs/plan/initial_update/not_implemented.md) remain open.

## Research scope

Context7 supplied the FastAPI router examples, React event naming guidance and Pydantic alias guidance. A separate Firecrawl search located the configurable TypeScript naming rule. The linked primary documentation and Ethan source distinguish supported patterns from local choices. The research used general documentation for conventions, without assuming every example was written for the exact installed patch.

The inspected Python environment reported Python 3.12.12, FastAPI 0.168.4, Pydantic 2.14.4 and SQLite 3.50.4. The [npm lockfile](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/package-lock.json) recorded React 19.3.1, React Router 8.5.5, TypeScript 6.0.3, Vite 8.4.5, Vitest 5.1.2 and Playwright 1.61.0. A lockfile records the resolved dependency versions. Imports and startup code establish how the app actually uses it.

# RecruitPro

Local soccer recruiting dashboard for managing players, commitment decisions and common onboarding forms. Use fictional data only. The application has no authentication or document storage.

## Quick start

From this directory with uv and the Node version in .nvmrc installed, run

```bash
nvm use
uv sync --locked
npm ci
npm run dev
```

Wait for the API startup message, then open [the roster](http://127.0.0.1:5174). Use **Add player** to enter a player and **Forms and contact** to change progress. **Edit player** opens the full profile. Deletion requires confirmation and removes the player's progress. Stop both servers with Ctrl+C.

The API runs at http://127.0.0.1:8174 and migrates the ignored local recruitpro.sqlite3 automatically. Run `npm run migrate` for a standalone migration. Set RECRUITPRO_DB in the environment or root .env to choose a separate file. Set RECRUITPRO_API in the shell to override the Vite proxy target.

[Plan](docs/PLAN.md) · [Open questions](docs/plan/initial_update/not_implemented.md) · [Checks](docs/PROCESS.md) · [Tech stack](docs/TECH_STACK.md)

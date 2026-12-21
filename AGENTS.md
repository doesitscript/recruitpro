# RecruitPro — agent instructions

## Read before work

Read [SPEC](docs/SPEC.md), [TECH_STACK](docs/TECH_STACK.md),
[CODE_STANDARDS](docs/CODE_STANDARDS.md), [PROCESS](docs/PROCESS.md),
[BRAND](docs/BRAND.md), [STATUS](docs/STATUS.md) and [PLAN](docs/PLAN.md)
before product work.

## Current scope

This is a foundation scaffold. Product features require an approved design.
Do not invent a database schema, API contract or product workflow without
approval.

## Project boundaries

- `frontend/`: future React/Vite/TypeScript interface.
- `backend/`: future FastAPI service and persistence boundary.
- `e2e/`: reserved Playwright end-to-end browser tests.
- Never copy real credentials or sensitive personal/candidate data into prompts,
  logs or Git.
- External service calls, model calls and deployment require authorization that
  includes that work.
- Commit and push only when asked. Inspect Git state and preserve unrelated changes.
- Explain changes clearly for a learner. Use useful comments for unfamiliar logic.
- Run the applicable checks and report their actual results and any limitations.

## Foundation ownership

Use the adapted RecruitPro standards. Do not reintroduce domain-specific rules
or dependencies from the source foundation repository. Provenance is recorded
concisely in [FOUNDATION-IMPORT](docs/FOUNDATION-IMPORT.md).

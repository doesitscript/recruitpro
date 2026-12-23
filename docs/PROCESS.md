# Development process

## Install the foundation

```bash
nvm use
uv sync --locked
npm ci
npm run check
```

See the [quick start](../README.md) to run the application.

`npm ci` has no prepare hook that downloads browsers or changes Git hooks.
`npm run hooks:install` installs Lefthook explicitly for this checkout.
Run `npm run browsers:install` only when approved browser tests are ready.

## Plan before product code

Read `AGENTS.md` and its required docs. Write a reviewable design in
[PLAN](PLAN.md) with module boundaries, data handling
and testable acceptance criteria. Stop for approval before implementing product
features. The initial update request authorized the local tracker in the linked plan.

## Build approved work

Implement one coherent phase, run its checks, review the diff against the code
standards, fix findings and update `STATUS.md`. Use an independent reviewer when
available and appropriate; a reviewer failure is not a passing review. Commit
and push only on explicit request. Preserve unrelated user changes.

## Checks

- `npm run check`: Ruff formatting/lint, Pyright, TypeScript formatting/lint/types.
  Includes browser test linting and types.
- `npm run test:python`: pytest with the 80% coverage requirement.
- `npm run test:frontend`: Vitest with the 80% statement target.
- `npm run check:all`: checks plus both unit-test suites.
- `npm run e2e`: Chromium workflow using isolated servers.
- `npm run build` creates the production frontend bundle.
- `npm run migrate` applies the SQLite schema.

Before a product handoff, run the
applicable suites and real behavior checks; record skips and limitations.
Never weaken checks or use `git commit --no-verify` to hide a failure.

Automated tests must not call real external services or paid models. Keep test
databases separate and disposable. Keep implementation commands portable across
Windows and macOS; use Python/Node scripts instead of shell-specific package
scripts.

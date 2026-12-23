# Dependencies

- Python runtime: FastAPI, Uvicorn, HTTPX and python-dotenv.
- Python development: pytest, pytest-cov and Ruff; Pyright is provided through npm.
- Frontend/tooling: React, React Router, Vite, strict TypeScript,
  lint/format/type tools, Vitest, Testing Library, Playwright, Lefthook and
  concurrently. Exact version constraints are in `package.json` and
  `pyproject.toml`.
- SQLite is available through Python's standard library; schema in backend/migrations.

Add new packages only for an approved RecruitPro requirement. See
[TECH_STACK](TECH_STACK.md) for a summary of what each framework and tool does.

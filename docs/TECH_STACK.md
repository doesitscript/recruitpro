# Technology foundation

This is a development scaffold, not a running app.

| Area | Foundation | State |
| --- | --- | --- |
| Backend | Python 3.12, uv, FastAPI, Uvicorn, HTTPX, python-dotenv | Dependencies configured; no service/API implemented |
| Persistence | SQLite through Python's standard library | Candidate initial baseline; no database/schema created |
| Frontend | React, React Router, Vite, strict TypeScript | Tooling configured in `frontend/`; no screen or entry point |
| Python quality | Ruff, Pyright, pytest, pytest-cov | Lint/type tools configured; tests wait for behavior |
| Frontend quality | ESLint, Prettier, tsc, Vitest, Testing Library, coverage-v8 | Configured; no UI tests yet |
| Browser checks | Playwright 1.61.0 | Runner configured; no browsers downloaded or app tests yet |
| Git checks | Lefthook | Config provided; hook installation is explicit after Git initialization |

## Frameworks and tools

| Framework / Tool | Layer | What It Does |
| --- | --- | --- |
| **FastAPI** | Backend API | Modern Python web framework for building typed HTTP APIs with automatic request/response validation and OpenAPI documentation. |
| **Uvicorn** | Backend Server | High-performance ASGI server that runs the FastAPI application locally and in production. |
| **HTTPX** | Backend HTTP / Testing | Modern sync/async Python HTTP client used for outbound HTTP calls and as the transport behind FastAPI's test client. |
| **python-dotenv** | Backend Config | Loads environment variables from local `.env` files so configuration stays out of source code. |
| **SQLite (`sqlite3`)** | Persistence | Lightweight, file-based relational database built into Python's standard library; candidate initial persistence baseline. |
| **uv** | Python Tooling | Fast Python package and virtual environment manager that locks and syncs dependencies from `pyproject.toml`. |
| **React (`react`, `react-dom`)** | Frontend UI | Component-based JavaScript/TypeScript library for building declarative, interactive user interfaces. |
| **React Router** | Frontend Routing | Client-side routing library that maps browser URLs to React views and manages navigation state. |
| **Vite** | Frontend Build / Dev | Fast frontend development server with Hot Module Replacement (HMR), `/api` dev proxying, and production bundling. |
| **TypeScript** | Frontend Language | Adds strict static type checking to JavaScript so contract mismatches and bugs are caught before runtime. |
| **pytest & pytest-cov** | Python Testing | Python unit and integration test runner with coverage reporting and an enforced 80% minimum coverage gate. |
| **Vitest & Testing Library** | Frontend Testing | Vite-native unit/component test runner (`vitest`, `jsdom`, `@testing-library/react`, `@vitest/coverage-v8`) with an 80% statement coverage gate. |
| **Playwright (`@playwright/test`)** | End-to-End Testing | Automates real Chromium browsers to verify full-stack user workflows against isolated test servers. |
| **Ruff** | Python Quality | High-speed Python linter and code formatter enforcing style, safety, and complexity limits (`max-complexity = 10`). |
| **Pyright** | Python Type Checking | Static type checker for Python that verifies type annotations across `backend/`. |
| **ESLint** | Frontend Quality | Pluggable linter configured with `typescript-eslint`, React Hooks, React Refresh, `jsx-a11y`, SonarJS, Vitest, and Playwright rules to enforce correctness, accessibility, and low complexity. |
| **Prettier** | Frontend Formatting | Opinionated code formatter that keeps TypeScript, HTML, CSS, and config files consistently styled. |
| **Lefthook** | Git Hooks | Fast, opt-in Git hook manager configured to run `npm run check` before commits when installed. |
| **concurrently** | Dev Orchestration | Runs multiple development commands (such as backend and frontend dev servers) side by side in one terminal. |

Use Node 24.21.0 from `.nvmrc` and Python 3.12.12 from `.python-version`. Root
package manifests manage the whole repo. See [dependency choices](DEPENDENCIES.md).
New packages require a concrete RecruitPro use.

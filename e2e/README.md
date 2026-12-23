# Browser tests

From the project root, run `npm run browsers:install` once if Chromium is missing and `npm run e2e` to exercise the roster. Playwright starts separate loopback servers on ports 15173 and 18000 with a fresh temporary SQLite file and fictional players. Keep those ports free.

Stop the development server before running Playwright. Vite permits one active development server for this project.

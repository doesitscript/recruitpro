import { defineConfig } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const baseURL = "http://127.0.0.1:15173";
const api = "http://127.0.0.1:18000";
export default defineConfig({
  use: { baseURL },
  webServer: [
    {
      command: "uv run uvicorn backend.main:app --port 18000",
      url: api + "/api/players",
      env: {
        RECRUITPRO_DB: join(mkdtempSync(join(tmpdir(), "rp-")), "test.db"),
      },
      timeout: 90000,
    },
    {
      command: "npx vite frontend --host 127.0.0.1 --port 15173 --strictPort",
      url: baseURL,
      env: { RECRUITPRO_API: api },
    },
  ],
});

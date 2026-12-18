import { defineConfig, devices } from "@playwright/test";

/*
 * Smoke tests against UAT. The family's signed-in session is a Playwright
 * storage state the workflow writes from a GitHub secret; the Vercel
 * protection bypass key comes from the environment. Nothing here starts a
 * database or a server.
 */
export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.ts",
  retries: 1,
  reporter: "list",
  use: {
    baseURL: "https://uat.berceo.be",
    extraHTTPHeaders: {
      "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET ?? "",
    },
    storageState: process.env.PLAYWRIGHT_STORAGE_STATE ?? "e2e/.auth/famille.json",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});

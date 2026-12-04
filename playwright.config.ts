import { defineConfig, devices } from "@playwright/test";

// Browser tests run against the built static export (`npm run build` first),
// served by `wrangler dev` exactly as in production. Wrangler would load
// secrets from a local .env.local, including the real signup webhook, so the
// test server is told not to: tests must never reach the real pilot roster.
const PORT = 8798;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: {
    command: `npx wrangler dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    // Always a fresh server with the setting below, never one started without it
    reuseExistingServer: false,
    env: { CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: "false" },
    timeout: 120_000,
  },
  projects: [
    // 375px phone (touch) and 1280px desktop, Chromium only
    { name: "mobile-375", use: { ...devices["Pixel 5"], viewport: { width: 375, height: 812 } } },
    { name: "desktop-1280", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
});

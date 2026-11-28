import { defineConfig, devices } from "@playwright/test";

// Set PLAYWRIGHT_BASE_URL to run the suite against a deployed site instead of a local build.
const deployedUrl = process.env.PLAYWRIGHT_BASE_URL;
const port = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // Each test loads Leaflet, map tiles and the dataset; more workers than this just contend.
  workers: 3,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: deployedUrl ?? `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      testIgnore: /touch\.spec\.ts/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testMatch: /(touch|a11y)\.spec\.ts/,
    },
    {
      name: "tablet",
      use: { ...devices["Galaxy Tab S4"] },
      testMatch: /(touch|a11y)\.spec\.ts/,
    },
    // Engine coverage for Firefox and Safari. Playwright's WebKit is close to Safari but is not
    // Safari itself. The touch spec drives gestures through Chromium's DevTools protocol, so it
    // stays Chromium-only.
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"], viewport: { width: 1440, height: 900 } },
      testIgnore: /touch\.spec\.ts/,
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } },
      testIgnore: /touch\.spec\.ts/,
    },
  ],
  webServer: deployedUrl
    ? undefined
    : {
        command: `npm run build && npx next start -p ${port}`,
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env.CI,
        timeout: 240_000,
      },
});

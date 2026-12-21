import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;
const PORT = 3000;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI ? [["html"], ["github"]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "iphone-12",
      use: { ...devices["iPhone 12"] },
      testMatch: /(a11y|visual)\.spec\.ts/,
    },
    {
      name: "iphone-15-pro-max",
      use: { ...devices["iPhone 15 Pro Max"] },
      testMatch: /(a11y|visual)\.spec\.ts/,
    },
    {
      name: "ipad",
      use: { ...devices["iPad Pro 11"] },
      testMatch: /(a11y|visual)\.spec\.ts/,
    },
  ],
  webServer: {
    command: isCI ? "pnpm start" : "pnpm run dev",
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 120_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});

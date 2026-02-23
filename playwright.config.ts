import { defineConfig, devices } from "@playwright/test";
import * as path from "path";

const baseURL = process.env.APP_BASE_URL || "http://localhost:5173";
const authStatePath = path.join(__dirname, "auth", "user.json");

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["html", { outputFolder: "playwright-report" }], ["list"]],
  globalSetup: require.resolve("./global-setup.ts"),
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 15_000,
  },
  projects: [
    // Public / unauthenticated specs (no login)
    {
      name: "chromium-noauth",
      use: { ...devices["Desktop Chrome"] },
      testMatch: [/auth\.spec\.ts/, /navigation\.spec\.ts/, /full-app\.spec\.ts/],
    },
    {
      name: "firefox-noauth",
      use: { ...devices["Desktop Firefox"] },
      testMatch: [/auth\.spec\.ts/, /navigation\.spec\.ts/, /full-app\.spec\.ts/],
    },
    {
      name: "webkit-noauth",
      use: { ...devices["Desktop Safari"] },
      testMatch: [/auth\.spec\.ts/, /navigation\.spec\.ts/, /full-app\.spec\.ts/],
    },
    // Authenticated specs (reuse storage state from global setup)
    {
      name: "chromium-auth",
      use: { ...devices["Desktop Chrome"], storageState: authStatePath },
      testMatch: [/dashboard\.spec\.ts/, /interview\.spec\.ts/],
    },
    {
      name: "firefox-auth",
      use: { ...devices["Desktop Firefox"], storageState: authStatePath },
      testMatch: [/dashboard\.spec\.ts/, /interview\.spec\.ts/],
    },
    {
      name: "webkit-auth",
      use: { ...devices["Desktop Safari"], storageState: authStatePath },
      testMatch: [/dashboard\.spec\.ts/, /interview\.spec\.ts/],
    },
  ],
  webServer: process.env.CI
    ? undefined
    : {
        command: "npm run dev",
        cwd: "../frontend",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});

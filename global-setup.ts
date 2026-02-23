/**
 * Playwright global setup: perform login once and save storage state
 * so authenticated specs (dashboard, interview) can skip login per test.
 *
 * Requires: frontend and backend running; TEST_USER_EMAIL / TEST_USER_PASSWORD
 * in .env must match a user in the DB (e.g. from backend seed).
 */
import { chromium, type FullConfig } from "@playwright/test";
import * as path from "path";

const AUTH_SETUP_TIMEOUT = 30000;

async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL || process.env.APP_BASE_URL || "http://localhost:5173";
  const email = process.env.TEST_USER_EMAIL || "candidate@test.local";
  const password = process.env.TEST_USER_PASSWORD || "TestPass123!";

  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();

  try {
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: 15000 });
    await page.getByLabel(/email address/i).fill(email);
    await page.locator("#login-password").fill(password);

    // Wait for login API response so we can fail fast with a clear message
    const loginResponse = page.waitForResponse(
      (res) => res.url().includes("/auth/login") && res.request().method() === "POST",
      { timeout: 15000 }
    );
    await page.getByRole("button", { name: /sign in/i }).click();

    const res = await loginResponse;
    if (!res.ok()) {
      const body = await res.text();
      const status = res.status();
      let hint =
        "Ensure backend is running and TEST_USER_EMAIL / TEST_USER_PASSWORD in .env match a user in the DB (e.g. run: cd backend && npx prisma db seed).";
      if (status === 429) {
        hint =
          "Login rate limited. Either wait ~15 minutes, or run the backend with NODE_ENV=test to relax the auth rate limit (e.g. in backend/.env add NODE_ENV=test, or: cd backend && NODE_ENV=test npm run dev).";
      }
      throw new Error(`Login API failed (${status}): ${body.slice(0, 200)}. ${hint}`);
    }

    await page.waitForURL(/\/dashboard/, { timeout: AUTH_SETUP_TIMEOUT });

    const authDir = path.join(__dirname, "auth");
    const fs = await import("fs");
    fs.mkdirSync(authDir, { recursive: true });
    await context.storageState({ path: path.join(authDir, "user.json") });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      const stillOnLogin = page.url().includes("/login");
      let hint = "Ensure backend is running (e.g. cd backend && npm run dev) and ";
      hint += stillOnLogin
        ? "TEST_USER_EMAIL / TEST_USER_PASSWORD in automation-scripts/.env match a seeded user."
        : "the app redirects to /dashboard after login.";
      throw new Error(`Global setup: login did not reach /dashboard within ${AUTH_SETUP_TIMEOUT}ms. ${hint}`);
    }
    throw err;
  } finally {
    await browser.close();
  }
}

export default globalSetup;

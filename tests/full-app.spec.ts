import { test, expect } from "@playwright/test";

/**
 * Full application flow: home → signup → dashboard → interview new → (optional) report.
 * Run with backend up; uses a unique signup so no pre-seeded user required.
 */
test.describe("Full application automation", () => {
  test("complete flow: home, signup, dashboard, interview new", async ({ page }) => {
    const email = `fullapp-${Date.now()}@test.local`;
    const password = "TestPass123!";

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("text=VocalHireAI").first()).toBeVisible({ timeout: 10000 });

    await page.getByRole("button", { name: /get started free/i }).click();
    await expect(page).toHaveURL(/\/signup/, { timeout: 5000 });

    await page.locator("#signup-name").fill("Full App Test User");
    await page.locator("#signup-email").fill(email);
    await page.locator('input[type="password"]').first().fill(password);
    await page.locator('input[type="password"]').nth(1).fill(password);
    await page.getByRole("button", { name: /sign up|create account/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 20000 });

    await expect(page.getByText(/dashboard|interview|start|welcome/i).first()).toBeVisible({ timeout: 10000 });

    await page.goto("/interview/new");
    await expect(page).toHaveURL(/\/interview\/new/);
    await expect(page.getByText(/template|interview|start/i).first()).toBeVisible({ timeout: 5000 });

    await page.goto("/profile");
    await expect(page).toHaveURL(/\/profile/);

    await page.goto("/pricing");
    await expect(page).toHaveURL(/\/pricing/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("login flow then navigate key pages", async ({ page }) => {
    const email = process.env.TEST_USER_EMAIL || "candidate@test.local";
    const password = process.env.TEST_USER_PASSWORD || "TestPass123!";

    await page.goto("/login");
    await page.getByLabel(/email address/i).fill(email);
    await page.locator("#login-password").fill(password);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });

    const urls = ["/dashboard", "/profile", "/settings", "/billing", "/interview/new", "/pricing"];
    for (const url of urls) {
      await page.goto(url);
      await expect(page).toHaveURL(new RegExp(url.replace("/", "\\/")));
      await page.waitForLoadState("domcontentloaded");
    }
  });
});

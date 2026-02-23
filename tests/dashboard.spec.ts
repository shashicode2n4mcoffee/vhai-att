import { test, expect } from "@playwright/test";

/**
 * These tests run with storage state from global setup (logged-in session).
 * No per-test login; each test starts from dashboard or navigates as needed.
 */
test.describe("Dashboard and protected routes", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
  });

  test("dashboard loads after login", async ({ page }) => {
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/dashboard|interview|aptitude|coding/i).first()).toBeVisible({ timeout: 5000 });
  });

  test("navigate to profile", async ({ page }) => {
    await page.getByRole("link", { name: /profile/i }).or(page.locator('a[title="Profile"]')).first().click();
    await expect(page).toHaveURL(/\/profile/);
  });

  test("navigate to settings", async ({ page }) => {
    await page.getByRole("link", { name: /settings/i }).or(page.locator('a[title="Settings"]')).first().click();
    await expect(page).toHaveURL(/\/settings/);
  });

  test("navigate to interview new", async ({ page }) => {
    await page.goto("/interview/new");
    await expect(page).toHaveURL(/\/interview\/new/);
    await expect(page.getByText(/template|interview|start/i).first()).toBeVisible({ timeout: 5000 });
  });

  test("navigate to billing", async ({ page }) => {
    await page.getByRole("link", { name: /billing|credits/i }).or(page.locator('a[title="Billing & Credits"]')).first().click();
    await expect(page).toHaveURL(/\/billing/);
  });

  test("direct access to interview session without template redirects", async ({ page }) => {
    await page.goto("/interview/session");
    await expect(page).toHaveURL(/\/interview\/new/);
  });
});

import { test, expect } from "@playwright/test";

test.describe("Navigation and public pages", () => {
  test("home page loads and shows hero", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=VocalHireAI").first()).toBeVisible();
    await expect(page.locator("text=Ace It. Hire Smart.").or(page.getByRole("heading", { level: 1 }))).toBeVisible();
  });

  test("pricing page loads", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page).toHaveURL(/\/pricing/);
    await expect(page.getByText(/pricing|plan|credit/i).first()).toBeVisible({ timeout: 5000 });
  });

  test("navbar links work from home", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /pricing/i }).first().click();
    await expect(page).toHaveURL(/\/pricing/);
    await page.goto("/");
    await page.getByRole("button", { name: /log in/i }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/");
    await page.getByRole("button", { name: /get started free/i }).click();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("login page link to signup", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: /sign up/i }).click();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("signup page link to login", async ({ page }) => {
    await page.goto("/signup");
    await page.getByRole("link", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("unknown route redirects to home", async ({ page }) => {
    await page.goto("/unknown-page-404");
    await expect(page).toHaveURL("/");
  });
});

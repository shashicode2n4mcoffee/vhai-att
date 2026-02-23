import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("home page has login and signup links", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=VocalHireAI").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /log in/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /get started free/i })).toBeVisible();
  });

  test("navigate to login and see form", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /log in/i }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByLabel(/email address/i)).toBeVisible();
    await expect(page.getByLabel(/password/i).or(page.locator("#login-password"))).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("navigate to signup and see form", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /get started free/i }).click();
    await expect(page).toHaveURL(/\/signup/);
    await expect(page.locator('input[type="email"]').or(page.getByLabel(/email/i))).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
    await expect(page.getByRole("button", { name: /sign up|create account/i })).toBeVisible();
  });

  test("invalid login shows error", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/email address/i).fill("wrong@example.com");
    await page.locator("#login-password").fill("wrongpassword");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(
      page.locator(".auth-error").or(page.getByText(/invalid|failed|incorrect|credentials|email or password/i))
    ).toBeVisible({ timeout: 10000 });
  });

  test("protected route redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("signup with new user then login", async ({ page }) => {
    const email = `e2e-${Date.now()}@test.local`;
    const password = "TestPass123!";

    await page.goto("/signup");
    await page.locator("#signup-name").fill("E2E Test User");
    await page.locator("#signup-email").fill(email);
    await page.locator('input[type="password"]').first().fill(password);
    await page.locator('input[type="password"]').nth(1).fill(password);
    const signupBtn = page.getByRole("button", { name: /sign up|create account/i });
    await signupBtn.click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 });

    await page.goto("/");
    await page.getByRole("button", { name: /log in/i }).click();
    await page.getByLabel(/email address/i).fill(email);
    await page.locator("#login-password").fill(password);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
  });
});

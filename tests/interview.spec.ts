import { test, expect } from "@playwright/test";

/**
 * These tests run with storage state from global setup (logged-in session).
 * No per-test login; each test navigates to /interview/new as needed.
 */
test.describe("Interview flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
  });

  test("interview new shows template selection or form", async ({ page }) => {
    await page.goto("/interview/new");
    await expect(page).toHaveURL(/\/interview\/new/);
    await expect(
      page.getByText(/template|start interview|pick|select/i).first()
    ).toBeVisible({ timeout: 5000 });
  });

  test("can open consent screen after selecting template and filling form", async ({ page }) => {
    await page.goto("/interview/new");
    await expect(page).toHaveURL(/\/interview\/new/);

    // Wait for template picker or edit form
    await expect(page.getByText(/choose interview template|configure interview/i).first()).toBeVisible({ timeout: 10000 });

    // If we're on pick step, wait for templates then select first card or Custom
    const templateCard = page.locator("button.tpl-card").first();
    await templateCard.waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
    if (await templateCard.isVisible()) {
      await templateCard.click();
    } else {
      const customTab = page.getByRole("button", { name: /custom/i });
      if (await customTab.isVisible()) {
        await customTab.click();
        await page.locator("button.tpl-card--custom").click();
      }
    }
    await expect(page.getByText(/configure interview/i).first()).toBeVisible({ timeout: 5000 });

    // Edit form: (0) AI Behavior, (1) Job Description, (2) Your Resume. Pre-built template pre-fills 0 and 1; Custom leaves them empty. Fill 1 and 2 so Start Interview enables.
    const jdTextarea = page.locator("textarea").nth(1);
    const resumeTextarea = page.locator("textarea").nth(2);
    await expect(resumeTextarea).toBeVisible({ timeout: 5000 });
    if (await jdTextarea.isVisible()) await jdTextarea.fill("E2E test job description for automation.");
    await resumeTextarea.fill("E2E test candidate resume for automation.");

    const startBtn = page.getByRole("button", { name: /start interview/i });
    await expect(startBtn).toBeVisible({ timeout: 5000 });
    await startBtn.click();

    await expect(page).toHaveURL(/\/interview\/session/, { timeout: 15000 });
    await expect(page.getByText(/interview consent|consent|agree|recording/i).first()).toBeVisible({ timeout: 10000 });
  });

  test("consent screen has required elements", async ({ page }) => {
    await page.goto("/interview/new");
    await expect(page).toHaveURL(/\/interview\/new/);
    await expect(page.getByText(/choose interview template|configure interview/i).first()).toBeVisible({ timeout: 10000 });

    const startBtn = page.getByRole("button", { name: /start interview/i });
    if (!(await startBtn.isVisible())) {
      const templateCard = page.locator("button.tpl-card").first();
      await templateCard.waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
      if (await templateCard.isVisible()) {
        await templateCard.click();
      } else {
        const customTab = page.getByRole("button", { name: /custom/i });
        if (await customTab.isVisible()) {
          await customTab.click();
          await page.locator("button.tpl-card--custom").click();
        }
      }
      await expect(page.getByText(/configure interview/i).first()).toBeVisible({ timeout: 5000 });
      await page.locator("textarea").nth(1).fill("E2E test JD.").catch(() => {});
      await page.locator("textarea").nth(2).fill("E2E test resume for consent screen.");
      await page.getByRole("button", { name: /start interview/i }).click({ timeout: 5000 });
    } else {
      await page.locator("textarea").nth(1).fill("E2E test JD.").catch(() => {});
      await page.locator("textarea").nth(2).fill("E2E test resume.");
      await startBtn.click();
    }

    await expect(page).toHaveURL(/\/interview\/session/, { timeout: 15000 });
    await expect(page.getByText(/interview consent|consent|recording/i).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: /i agree and start interview/i })).toBeVisible();
  });
});

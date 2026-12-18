import { expect, test } from "../support/fixtures";
import { reveal } from "../support/helpers";

test.describe("ripple grid", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    const grid = page.getByRole("grid", { name: /GitHub contributions/i });
    test.skip((await grid.count()) === 0, "ripple grid not on the page yet");
    await reveal(grid);
  });

  test("is a single tab stop (roving tabindex)", async ({ page }) => {
    const grid = page.getByRole("grid", { name: /GitHub contributions/i });
    const tabbable = grid.locator('[role="gridcell"][tabindex="0"]');
    await expect(tabbable).toHaveCount(1);
    await expect(grid.locator('[role="gridcell"][tabindex="-1"]').first()).toBeAttached();
  });

  test("arrow keys move focus between cells and the tooltip follows", async ({ page }) => {
    const grid = page.getByRole("grid", { name: /GitHub contributions/i });
    const first = grid.locator('[role="gridcell"][tabindex="0"]');
    await first.focus();
    const before = await first.getAttribute("data-i");
    await page.keyboard.press("ArrowLeft");
    const focusedI = () => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.i ?? null);
    await expect.poll(focusedI).not.toBe(before);
    await expect(page.locator("[data-open]").filter({ hasText: /(No|\d+) contributions? · / })).toBeVisible();
    const afterLeft = await focusedI();
    await page.keyboard.press("ArrowRight");
    await expect.poll(focusedI).not.toBe(afterLeft);
  });

  /** The wave is drawn on a canvas that carries `data-waving` while it plays. */
  const canvas = (page: import("@playwright/test").Page) => page.locator("canvas").first();
  /** Records whether `data-waving` was ever set (the wave can be shorter than a poll interval). */
  const watchWaving = (page: import("@playwright/test").Page) =>
    canvas(page).evaluate((grid) => {
      const w = window as unknown as { __waved: boolean };
      w.__waved = grid.hasAttribute("data-waving");
      new MutationObserver(() => {
        if (grid.hasAttribute("data-waving")) w.__waved = true;
      }).observe(grid, { attributes: true, attributeFilter: ["data-waving"] });
    });
  const waved = (page: import("@playwright/test").Page) =>
    page.evaluate(() => (window as unknown as { __waved: boolean }).__waved);

  test("a cell click starts a wave on the grid and releases will-change after", async ({ page }) => {
    test.skip(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), "covered by reduced-motion.spec");
    const grid = page.getByRole("grid", { name: /GitHub contributions/i });
    await watchWaving(page);
    const cell = grid.locator('[role="gridcell"]:visible').nth(60);
    await cell.scrollIntoViewIfNeeded();
    await cell.click();
    await expect.poll(() => waved(page)).toBe(true);
    await expect(canvas(page)).not.toHaveAttribute("data-waving", /.*/, { timeout: 5_000 });
  });

  test("Enter on a focused cell also sends a wave", async ({ page }) => {
    const grid = page.getByRole("grid", { name: /GitHub contributions/i });
    test.skip(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), "reduced motion");
    await watchWaving(page);
    await grid.locator('[role="gridcell"][tabindex="0"]').focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => waved(page)).toBe(true);
  });
});

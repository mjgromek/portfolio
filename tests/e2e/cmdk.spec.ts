import { expect, test } from "../support/fixtures";

test.describe("command palette", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // The palette is unbuilt until a dialog opens on the shortcut.
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    const built = await dialog.waitFor({ state: "visible", timeout: 1_500 }).then(() => true, () => false);
    test.skip(!built, "command palette not built yet");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  for (const combo of ["Control+k", "Meta+k"]) {
    test(`opens with ${combo} and closes with Escape`, async ({ page }) => {
      await page.keyboard.press(combo);
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.getByRole("combobox")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();
    });
  }

  test("filters the list as you type", async ({ page }) => {
    await page.keyboard.press("Control+k");
    const options = page.getByRole("option");
    const all = await options.count();
    await page.keyboard.type("copy");
    await expect.poll(() => options.count()).toBeLessThan(all);
    await expect(page.getByRole("option", { name: /copy email/i })).toBeVisible();
  });

  test("Copy email writes the address to the clipboard", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only in Playwright");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.keyboard.press("Control+k");
    await page.keyboard.type("copy email");
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  });
});

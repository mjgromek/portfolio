import { expect, test } from "../support/fixtures";

// NOTE: nothing here may reach Resend. Only no-op paths (validation, honeypot, <3 s) are submitted.
test.describe("contact intent slider and form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    const slider = page.getByRole("slider", { name: /what.s this about/i });
    test.skip((await slider.count()) === 0, "contact intent slider not on the page yet");
    await slider.scrollIntoViewIfNeeded();
  });

  const STOPS = ["Just saying hi", "Internship", "Full-time role", "Freelance project"];

  test("arrow keys, Home and End move through the four stops with aria-valuetext", async ({ page }) => {
    const slider = page.getByRole("slider", { name: /what.s this about/i });
    await expect(slider).toHaveAttribute("min", "0");
    await expect(slider).toHaveAttribute("max", "3");
    await slider.focus();
    await expect(slider).toHaveAttribute("aria-valuetext", STOPS[0]);
    for (let i = 1; i < STOPS.length; i++) {
      await page.keyboard.press("ArrowRight");
      await expect(slider).toHaveAttribute("aria-valuetext", STOPS[i]);
    }
    await page.keyboard.press("Home");
    await expect(slider).toHaveAttribute("aria-valuetext", STOPS[0]);
    await page.keyboard.press("End");
    await expect(slider).toHaveAttribute("aria-valuetext", STOPS[3]);
  });

  test("optional company field appears for work intents and not for 'saying hi'", async ({ page }) => {
    const slider = page.getByRole("slider", { name: /what.s this about/i });
    await slider.focus();
    await expect(page.getByLabel(/^company/i)).toHaveCount(0);
    await page.keyboard.press("ArrowRight"); // Internship
    await expect(page.getByLabel(/^company/i)).toBeVisible();
    await page.keyboard.press("End"); // Freelance
    await expect(page.getByLabel(/rough timeline/i)).toBeVisible();
  });

  test("submit button label changes per stop", async ({ page }) => {
    const form = page.locator("form").filter({ has: page.getByRole("slider") });
    const submit = form.getByRole("button", { name: /.+/ }).last();
    const slider = page.getByRole("slider", { name: /what.s this about/i });
    await slider.focus();
    const labels = new Set<string>();
    for (let i = 0; i < 4; i++) {
      labels.add(((await submit.innerText()) || (await submit.textContent()) || "").trim());
      await page.keyboard.press("ArrowRight");
    }
    expect(labels.size).toBeGreaterThan(1);
  });

  test("honeypot is out of the tab order and hidden from assistive tech", async ({ page }) => {
    const hp = page.locator('form input[name="website"]');
    await expect(hp).toHaveAttribute("tabindex", "-1");
    await expect(hp).not.toBeInViewport();
    expect(await hp.evaluate((el) => el.closest("[aria-hidden='true']") !== null)).toBe(true);
  });

  test("an empty submit is blocked by validation and does not claim success", async ({ page }) => {
    const form = page.locator("form").filter({ has: page.getByRole("slider") });
    await form.locator('button[type="submit"]').click();
    // Required fields use native validation: the form stays invalid and focus lands on the first bad field.
    expect(await form.evaluate((f: HTMLFormElement) => f.checkValidity())).toBe(false);
    await expect(form.getByRole("status")).not.toContainText(/thanks|sent/i);
    await expect(form.locator("input:invalid, textarea:invalid").first()).toBeFocused();
  });

  test.fixme("[Intent] subject prefix and checkIn() on success", () => {
    // Needs a mock seam for Resend (env flag or intercepted route); ask the contact owner.
  });
});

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

  const form = (page: import("@playwright/test").Page) => page.locator("form").filter({ has: page.getByRole("slider") });
  const SUBMIT = ["Say hi", "Send internship note", "Send role details", "Send project brief"];

  test("fields per stop: company for Internship and Full-time only, timeline for Freelance only", async ({ page }) => {
    const slider = page.getByRole("slider", { name: /what.s this about/i });
    const company = page.getByLabel(/^company/i);
    const timeline = page.getByLabel(/rough timeline/i);
    await slider.focus();
    const expected = [
      [0, 0],
      [1, 0],
      [1, 0],
      [0, 1],
    ];
    for (let i = 0; i < 4; i++) {
      await expect(company).toHaveCount(expected[i][0]);
      await expect(timeline).toHaveCount(expected[i][1]);
      await page.keyboard.press("ArrowRight");
    }
  });

  test("submit label per stop and a constant button width (no layout shift)", async ({ page }) => {
    const submit = form(page).locator('button[type="submit"]');
    const slider = page.getByRole("slider", { name: /what.s this about/i });
    await slider.focus();
    const widths: number[] = [];
    for (let i = 0; i < 4; i++) {
      await expect(submit).toContainText(SUBMIT[i]);
      widths.push(Math.round((await submit.boundingBox())!.width));
      await page.keyboard.press("ArrowRight");
    }
    expect(new Set(widths).size, `widths ${widths}`).toBe(1);
  });

  test("copy email shows ✓ Copied with the same width", async ({ page, context, browserName }) => {
    if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    const btn = page.locator("#contact button").filter({ hasText: /copy email/i }).first();
    await btn.scrollIntoViewIfNeeded();
    const before = Math.round((await btn.boundingBox())!.width);
    await btn.click();
    await expect(btn).toContainText("✓ Copied");
    expect(Math.round((await btn.boundingBox())!.width)).toBe(before);
  });

  test("axe: #contact has no serious or critical violations", async ({ page }) => {
    const { default: AxeBuilder } = await import("@axe-core/playwright");
    await expect
      .poll(async () => {
        const r = await new AxeBuilder({ page }).include("#contact").analyze();
        return r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id);
      }, { timeout: 20_000 })
      .toEqual([]);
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

test.describe("contact under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("label swap, thumb and ticks are instant; the roll is flat; no loop keeps running", async ({ page }) => {
    await page.goto("/");
    const slider = page.getByRole("slider", { name: /what.s this about/i });
    test.skip((await slider.count()) === 0, "contact intent slider not on the page yet");
    await slider.scrollIntoViewIfNeeded();
    const instant = async (selector: string) => {
      const durations = await page.locator(selector).evaluateAll((els) => els.map((e) => getComputedStyle(e).transitionDuration));
      for (const d of durations) expect(d.split(",").every((x) => parseFloat(x) === 0), `${selector} transition ${d}`).toBe(true);
    };
    await instant(".morph > *");
    await instant(".intent-slider__thumb > i");
    await instant(".intent-slider__ticks > span");
    // The level name doesn't roll: inactive words sit flat, and only the active one is visible.
    for (const pos of ["before", "after"]) {
      const transforms = await page.locator(`.morph > [data-pos="${pos}"]`).evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));
      for (const t of transforms) expect(t).toBe("none");
    }
    // The thumb jumps to the last stop at once and nothing keeps animating it.
    await slider.focus();
    await page.keyboard.press("End");
    const thumb = page.locator(".intent-slider__thumb").first();
    const transform = () => thumb.evaluate((e) => (e as HTMLElement).style.transform);
    // React applies the keypress on its next render; wait for the thumb to leave the first stop.
    await expect.poll(transform).not.toMatch(/^(|translate3d\(0px, 0px, 0px\))$/);
    const first = await transform();
    await page.waitForTimeout(150);
    expect(await transform()).toBe(first);
  });
});

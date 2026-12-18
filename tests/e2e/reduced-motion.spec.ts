import { expect, test } from "../support/fixtures";
import { reveal } from "../support/helpers";

test("prefers-reduced-motion is honoured by the browser context", async ({ page }) => {
  await page.goto("/");
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
});

test("Lenis is not mounted under reduced motion", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.waitForLoadState("networkidle");
  await expect(page.locator("html.lenis, html[data-lenis-prevent], .lenis")).toHaveCount(0);
});

test("hero text is visible immediately with no intro overlay", async ({ page }) => {
  await page.goto("/");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible();
  await expect(h1).toHaveCSS("opacity", "1");
  // The overlay is `#intro[data-intro="play|exit|skip"]`; the gate script must never set the attribute.
  await expect(page.locator("#intro[data-intro]")).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem("intro-seen"))).toBeNull();
});

test("no running CSS animations loop forever on home", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  await page.waitForLoadState("networkidle");
  const infinite = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().iterations === Infinity && a.playState === "running")
      .map((a) => (a.effect as KeyframeEffect).target?.tagName + "." + ((a.effect as KeyframeEffect).target as HTMLElement | null)?.className),
  );
  expect(infinite).toEqual([]);
});

test("grid click produces no wave and no transforms", async ({ page }) => {
  await page.goto("/");
  const grid = page.getByRole("grid", { name: /GitHub contributions/i });
  test.skip((await grid.count()) === 0, "ripple grid not on the page yet");
  await reveal(grid);
  const cell = grid.locator('[role="gridcell"]:visible').nth(60);
  await cell.click();
  const transformed = await grid.locator('[role="gridcell"]').evaluateAll(
    (els) => els.filter((e) => getComputedStyle(e).transform !== "none").length,
  );
  expect(transformed).toBe(0);
});

import { expect, test } from "../support/fixtures";
import { ROUTES } from "../support/routes";

for (const route of ROUTES) {
  test(`${route} returns 200 with title, description, h1, no console errors`, async ({ page, consoleErrors }) => {
    const res = await page.goto(route, { waitUntil: "load" });
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/\S/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator("#main")).toBeVisible();
    // Let post-hydration effects (GSAP, Lenis) run before judging the console.
    await page.waitForLoadState("networkidle");
    expect(consoleErrors).toEqual([]);
  });
}

test("unknown route renders the 404 page with status 404", async ({ page, consoleErrors }) => {
  const res = await page.goto("/this-route-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back home" })).toBeVisible();
  expect(consoleErrors.filter((e) => !/404/.test(e))).toEqual([]);
});

test("skip link is first in tab order and targets main", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari only tabs to links with Option+Tab by default");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute("href", "#main");
});

test("hero headline is in the server HTML (no JS needed)", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect((await page.getByRole("heading", { level: 1 }).innerText()).trim().length).toBeGreaterThan(0);
  await ctx.close();
});

// LCP guard: a parser-blocking inline script between <body> and the hero let the browser paint the
// first-visit intro a frame before the hero, and Lighthouse's simulation then put LCP at ~2 s.
// The intro decides in <head> and its body script runs after the footer (preloader/intro.tsx).
test("no script runs between <body> and the hero headline", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const body = html.indexOf("<body");
  const hero = html.indexOf('id="hero-heading"');
  expect(body).toBeGreaterThan(-1);
  expect(hero).toBeGreaterThan(body);
  expect(html.slice(body, hero)).not.toMatch(/<script/i);
  expect(html.slice(0, body)).toContain("data-intro-first");
});

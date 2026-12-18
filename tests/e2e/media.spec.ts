import { expect, test } from "../support/fixtures";
import { ALLOWED_EXTERNAL_MEDIA, ROUTES } from "../support/routes";

/** Pages to scan: the static routes plus case studies once they exist. */
const PAGES = [...ROUTES, "/work/meterflow"];

const ALLOWED_PATH = /^\/(projects|images)\//;
const SENSITIVE = [/\bsk_(live|test)_[A-Za-z0-9]+/, /\bre_[A-Za-z0-9]{16,}/, /\bghp_[A-Za-z0-9]{20,}/, /\bgithub_pat_[A-Za-z0-9_]{20,}/, /\bs\d{7}\b/i /* TU Delft student id */];

/** Unwrap next/image (`/_next/image?url=%2Fprojects%2Fx.png`) to the underlying public path. */
function publicPath(src: string, origin: string): string | null {
  const u = new URL(src, origin);
  if (u.origin !== origin) return null;
  if (u.pathname === "/_next/image") return u.searchParams.get("url");
  if (u.pathname.startsWith("/_next/")) return null; // bundled assets are fine
  return u.pathname;
}

for (const route of PAGES) {
  test.describe(`media: ${route}`, () => {
    test.beforeEach(async ({ page }) => {
      const res = await page.goto(route);
      test.skip(res?.status() === 404, `${route} not built yet`);
    });

    test("every image and video comes from public/projects or public/images", async ({ page, baseURL }) => {
      const origin = new URL(baseURL!).origin;
      const urls = await page.evaluate(() =>
        [
          ...document.querySelectorAll("img[src]"),
          ...document.querySelectorAll("video[src], video source[src]"),
          ...document.querySelectorAll("video[poster]"),
        ].map((el) => el.getAttribute("src") ?? el.getAttribute("poster") ?? ""),
      );
      const bad = urls
        .filter((u) => !ALLOWED_EXTERNAL_MEDIA.test(u))
        .map((u) => ({ u, p: u.startsWith("data:") ? "data" : publicPath(u, origin) }))
        .filter(({ p }) => p === null || (p !== "data" && !ALLOWED_PATH.test(p) && !/^\/(icon|apple-icon)/.test(p)));
      expect(bad.map((b) => b.u)).toEqual([]);
    });

    test("images have alt text and load; no broken images", async ({ page }) => {
      await page.waitForLoadState("networkidle");
      const imgs = await page.evaluate(() =>
        [...document.images].map((i) => ({ src: i.currentSrc || i.src, alt: i.getAttribute("alt"), lazy: i.loading === "lazy", ok: i.complete && i.naturalWidth > 0 })),
      );
      expect(imgs.filter((i) => i.alt === null).map((i) => i.src)).toEqual([]);
      // Lazy images below the fold may legitimately be unloaded; eager ones must be fine.
      expect(imgs.filter((i) => !i.lazy && !i.ok).map((i) => i.src)).toEqual([]);
    });

    test("videos are muted, have a poster, and pause off-screen", async ({ page }) => {
      const videos = page.locator("video");
      const n = await videos.count();
      test.skip(n === 0, "no videos on this page");
      for (let i = 0; i < n; i++) {
        const v = videos.nth(i);
        await expect(v).toHaveAttribute("poster", /\S/);
        expect(await v.evaluate((el: HTMLVideoElement) => el.muted)).toBe(true);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      for (let i = 0; i < n; i++) {
        const v = videos.nth(i);
        if (!(await v.evaluate((el) => el.getBoundingClientRect().bottom < 0 || el.getBoundingClientRect().top > innerHeight))) continue;
        await expect.poll(() => v.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
      }
    });

    test("no secrets, tokens or student IDs in the rendered HTML", async ({ page }) => {
      const html = await page.content();
      for (const re of SENSITIVE) expect(html, `matched ${re}`).not.toMatch(re);
    });
  });
}

test.describe("media under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("videos do not autoplay and show the poster", async ({ page }) => {
    const res = await page.goto("/work/meterflow");
    test.skip(res?.status() === 404, "case study not built yet");
    await page.waitForLoadState("networkidle");
    const videos = page.locator("video");
    const n = await videos.count();
    test.skip(n === 0, "no videos on this page");
    for (let i = 0; i < n; i++) {
      await videos.nth(i).scrollIntoViewIfNeeded();
      expect(await videos.nth(i).evaluate((el: HTMLVideoElement) => el.paused || el.currentTime === 0)).toBe(true);
    }
  });
});

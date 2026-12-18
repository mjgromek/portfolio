import { expect, test } from "../support/fixtures";
import { ALLOWED_EXTERNAL_MEDIA, ROUTES } from "../support/routes";

/** Pages to scan: the static routes plus case studies once they exist. */
const PAGES = [...ROUTES, "/work/meterflow", "/work/easydev"];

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
      await videos.first().waitFor({ state: "attached", timeout: 5_000 }).catch(() => {});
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

test.describe("easydev hook-tests clip", () => {
  const VIDEO = "video";

  test.beforeEach(async ({ page }) => {
    const res = await page.goto("/work/easydev");
    test.skip(res?.status() === 404, "/work/easydev not built yet");
    // The clip renders its poster first and swaps in <video> after hydration.
    await page.locator(VIDEO).first().waitFor({ state: "attached", timeout: 8_000 }).catch(() => {});
    test.skip((await page.locator(VIDEO).count()) === 0, "no clip on the page");
  });

  test("plays once when in view, does not loop, pauses off-screen, never shifts the layout", async ({ page }) => {
    const video = page.locator(VIDEO).first();
    await expect(video).not.toHaveAttribute("loop", /.*/);
    await video.scrollIntoViewIfNeeded();
    const boxBefore = await video.boundingBox();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime > 0 && !v.paused), { timeout: 15_000 }).toBe(true);
    const boxPlaying = await video.boundingBox();
    expect(Math.round(boxPlaying!.height)).toBe(Math.round(boxBefore!.height));
    expect(Math.round(boxPlaying!.width)).toBe(Math.round(boxBefore!.width));

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  test("layout shift while the clip loads and plays is ~0", async ({ page }) => {
    await page.evaluate(() => {
      const w = window as unknown as { __cls: number };
      w.__cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__cls += e.value;
      }).observe({ type: "layout-shift", buffered: false });
    });
    await page.locator(VIDEO).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(2_500); // observation window, not a sync wait: nothing to await on a shift that must not happen
    expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.01);
  });

  test("the sideways-scroll box is keyboard focusable and scrollable, with no page overflow", async ({ page }, info) => {
    test.skip(info.project.use.viewport!.width > 500, "the scroll box only overflows on narrow screens");
    const box = page.locator("div.overflow-x-auto").filter({ has: page.locator(VIDEO) });
    await box.scrollIntoViewIfNeeded();
    await expect(box).toHaveAttribute("tabindex", "0");
    expect(await box.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await box.focus();
    await expect(box).toBeFocused();
    // Keyboard scrolling is animated and engine-dependent: press until it moves.
    await expect
      .poll(async () => {
        await page.keyboard.press("ArrowRight");
        return box.evaluate((el) => el.scrollLeft);
      }, { timeout: 8_000 })
      .toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test("scroll box has an accessible name or is labelled by the figure", async ({ page }, info) => {
    test.skip(info.project.use.viewport!.width > 500, "narrow screens only");
    const box = page.locator("div.overflow-x-auto").filter({ has: page.locator(VIDEO) });
    const named = await box.evaluate((el) => !!(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.getAttribute("role")));
    expect(named, "a focusable scroll region needs a name/role (axe scrollable-region-focusable + labelling)").toBe(true);
  });
});

test.describe("media under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the easydev clip is replaced by its poster image and nothing autoplays", async ({ page }) => {
    const res = await page.goto("/work/easydev");
    test.skip(res?.status() === 404, "case study not built yet");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.locator('img[src*="hook-tests-poster"], img[src*="hook-tests-poster"]').first()).toBeAttached();
  });
});

import { expect, test } from "../support/fixtures";

// Baselines are per project (width + engine) and are NOT committed until the design settles:
// run `npx playwright test visual --update-snapshots` deliberately. Until a baseline exists this suite skips.
import { existsSync } from "node:fs";
import path from "node:path";

const PAGES = [
  { name: "home", url: "/" },
  { name: "case-study", url: "/work/meterflow" },
] as const;

for (const p of PAGES) {
  test(`visual: ${p.name}`, async ({ page }, info) => {
    const baseline = path.join(info.snapshotDir, `${p.name}-${info.project.name}-darwin.png`);
    const update = info.config.updateSnapshots !== "none";
    const res = await page.goto(p.url);
    test.skip(res?.status() === 404, `${p.url} not built yet`);
    test.skip(!update && !existsSync(baseline) && !existsSync(baseline.replace("darwin", "linux")), "no baseline yet");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${p.name}.png`, {
      fullPage: true,
      mask: [page.getByRole("grid", { name: /GitHub contributions/i }), page.locator("time"), page.locator("[data-sha]")],
      animations: "disabled",
    });
  });
}

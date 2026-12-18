import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { expect, test } from "../support/fixtures";
import { ROUTES } from "../support/routes";

async function blockingViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
}

for (const route of [...ROUTES, "/this-route-does-not-exist"]) {
  test(`axe: ${route} has no serious or critical violations`, async ({ page }) => {
    await page.goto(route, { waitUntil: "load" });
    // Entrance tweens change computed colours mid-flight (contrast is measured on the blended value),
    // so retry until the page settles. A violation that never settles is a real defect.
    await expect.poll(() => blockingViolations(page), { timeout: 20_000, intervals: [250, 500, 1000] }).toEqual([]);
  });
}

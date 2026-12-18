import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Scroll an element into view without relying on Lenis (it is off under reduced motion).
 * Retries if the element is re-rendered while it scrolls: on the slower CI runner the grid was
 * sometimes replaced during hydration right after `goto`, and scrollIntoViewIfNeeded doesn't
 * re-query a detached element ("Element is not attached to the DOM").
 */
export async function reveal(locator: Locator) {
  await expect(async () => {
    await locator.scrollIntoViewIfNeeded({ timeout: 3_000 });
  }).toPass({ timeout: 15_000 });
}

export const isMac = process.platform === "darwin";

/** Wait for the ripple wave to finish (the grid drops `data-waving` when it ends). */
export async function waveSettled(page: Page) {
  await page.locator('[role="grid"][data-waving]').waitFor({ state: "detached", timeout: 5_000 }).catch(() => {});
}

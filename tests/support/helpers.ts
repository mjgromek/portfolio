import type { Locator, Page } from "@playwright/test";

/** Scroll a section into view without relying on Lenis (it is off under reduced motion). */
export async function reveal(locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
}

export const isMac = process.platform === "darwin";

/** Wait for the ripple wave to finish (the grid drops `data-waving` when it ends). */
export async function waveSettled(page: Page) {
  await page.locator('[role="grid"][data-waving]').waitFor({ state: "detached", timeout: 5_000 }).catch(() => {});
}

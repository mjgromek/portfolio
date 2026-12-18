import { test as base, expect } from "@playwright/test";

import { IGNORED_CONSOLE } from "./routes";

type Fixtures = { consoleErrors: string[] };

/** `test` with a per-test collector for console errors and uncaught page errors. */
export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const text = msg.text();
      if (IGNORED_CONSOLE.some((re) => re.test(text) || re.test(msg.location().url))) return;
      errors.push(text);
    });
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    await use(errors);
  },
});

export { expect };

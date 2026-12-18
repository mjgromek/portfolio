import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3000);
const baseURL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const isCI = !!process.env.CI;

const widths = [
  { name: "375", viewport: { width: 375, height: 812 } },
  { name: "768", viewport: { width: 768, height: 1024 } },
  { name: "1440", viewport: { width: 1440, height: 900 } },
] as const;

const engines = [
  { name: "chromium", device: devices["Desktop Chrome"] },
  { name: "webkit", device: devices["Desktop Safari"] },
] as const;

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./tests/.results",
  timeout: isCI ? 45_000 : 120_000,
  // Baselines are only written on purpose (`--update-snapshots`); visual.spec skips while none exist.
  updateSnapshots: "none",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : 3,
  reporter: isCI ? [["github"], ["html", { open: "never", outputFolder: "tests/.report" }]] : [["list"]],
  use: {
    baseURL,
    navigationTimeout: isCI ? 30_000 : 90_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" },
  },
  projects: [
    ...engines.flatMap((engine) =>
      widths.map((w) => ({
        name: `${engine.name}-${w.name}`,
        use: { ...engine.device, viewport: w.viewport, reducedMotion: "no-preference" as const },
        // Reduced-motion has its own project; it needs no per-width sweep.
        testIgnore: /reduced-motion\.spec\.ts/,
      })),
    ),
    {
      name: "reduced-motion",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" },
      testMatch: /reduced-motion\.spec\.ts/,
    },
    {
      name: "reduced-motion-mobile",
      use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, reducedMotion: "reduce" },
      testMatch: /reduced-motion\.spec\.ts/,
    },
  ],
  // Locally this reuses the shared dev server on :3000 (never starts a second one: if it is down the
  // run fails fast instead of spawning one). In CI it serves the production build.
  webServer: isCI
    ? { command: `npx next start -p ${PORT}`, url: baseURL, reuseExistingServer: false, timeout: 120_000 }
    : { command: "echo 'Start the shared dev server (npm run dev) first' && exit 1", url: baseURL, reuseExistingServer: true, timeout: 5_000 },
});

/**
 * The gates the footer CI status tooltip lists. Keep in step with `.github/workflows/ci.yml`
 * (owner: qa-verifier): list only what the workflow actually runs.
 */
export const REPO_URL = "https://github.com/mjgromek/portfolio";
export const CI_RUNS_URL = `${REPO_URL}/actions/workflows/ci.yml`;

export const gates: readonly string[] = [
  "typecheck",
  "lint",
  "content check (facts match CONTENT.md)",
  "Impeccable anti-pattern detector",
  "production build",
  "Playwright: smoke, a11y, reduced motion, ripple, contact, cmdk, visual",
  "Lighthouse CI: mobile and desktop budgets",
];

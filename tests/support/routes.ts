/** Routes that exist today. Add a route here when its owner lands it; smoke + a11y pick it up. */
export const ROUTES = ["/", "/progress"] as const;

/** Console noise that is not a defect (third-party scripts that do not exist in dev). */
export const IGNORED_CONSOLE = [
  // Turbopack dev drops chunks while teammates edit files (HMR). A production build never does; CI still fails on it.
  ...(process.env.CI ? [] : [/ChunkLoadError|Failed to load chunk/]),/\/_vercel\/(insights|speed-insights)/, /Download the React DevTools/, /\[Fast Refresh\]/, /\[HMR\]/];

/** The only off-origin image on the site: the footer CI badge (PLAN.md §8). */
export const ALLOWED_EXTERNAL_MEDIA = /^https:\/\/github\.com\/[^/]+\/[^/]+\/actions\/workflows\/ci\.yml\/badge\.svg/;

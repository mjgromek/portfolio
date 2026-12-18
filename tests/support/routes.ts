/** Routes that exist today. Add a route here when its owner lands it; smoke + a11y pick it up. */
export const ROUTES = ["/", "/progress"] as const;

/** Console noise that is not a defect (third-party scripts that do not exist in dev). */
export const IGNORED_CONSOLE = [/\/_vercel\/(insights|speed-insights)/, /Download the React DevTools/, /\[Fast Refresh\]/, /\[HMR\]/];

/**
 * The single place the production origin lives (read by sitemap.ts and robots.ts).
 * TODO(michal): set NEXT_PUBLIC_SITE_URL (or edit the fallback) once the domain is chosen.
 * Until then it is null and sitemap/robots emit root-relative paths and no Host/Sitemap origin.
 */
const raw = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
export const SITE_URL: string | null = raw && /^https?:\/\//.test(raw) ? raw : null;

export const absolute = (path: string) => (SITE_URL ? `${SITE_URL}${path}` : path);

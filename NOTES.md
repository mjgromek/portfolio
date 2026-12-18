# NOTES.md: version gotchas and cross-cutting issues

Read before using a Next.js, GSAP or Lenis API. The lead keeps this current; message the lead to add to it.

## Versions (installed)
Next 16.5.3 (App Router, Turbopack) · React 19.3 · Tailwind 4 (`@tailwindcss/turbopack`, no PostCSS config) · TypeScript 5.9 (not 7: breaks eslint-config-next) · ESLint 10 flat config · gsap 3.15 + @gsap/react · lenis 1.3 · motion 15 · zod 4 · Node 24 via fnm.

Every Node command in a fresh shell needs: `eval "$(fnm env)" && fnm use 24 >/dev/null && <command>`.

## Next.js 16.5 with Cache Components (on)
- The version-matched docs are in `node_modules/next/dist/docs/`. Read them; don't trust memory.
- **No** `export const revalidate | dynamic | runtime`, and no `fetch(…, { next: { revalidate } })`: they error.
- Cached data: `'use cache: remote'` + `cacheLife({ revalidate: 21600 })` (see `src/lib/github/commits.ts`).
- Request-time reads: `await connection()` first (see `src/app/progress/page.tsx`).
- No `Date.now()` / `new Date()` during prerender or render (also a react-hooks `purity` lint error). For relative dates: render the absolute date on the server, switch to relative on the client after hydration via `useSyncExternalStore` (pattern in `src/components/hero/git-log-card.tsx`).
- Visited routes stay mounted under `<Activity mode="hidden">`: effects clean up and re-run on show. Every GSAP/Lenis/observer setup must survive hide → show.
- View Transitions are stable: `import { ViewTransition } from "react"` + `<Link transitionTypes>`; browser Back doesn't animate.
- `next lint` is gone: `npm run lint` = `eslint .`. react-hooks v7 errors on `set-state-in-effect` and impure render.
- Server-safe helpers must not live in `"use client"` files (e.g. `buttonClasses` is in `ui/button-classes.ts`, not `ui/button.tsx`).
- `cn()` (from the `cn` package, configured in `src/lib/utils.ts`) knows our `text-display|h2|body|label` and `rounded-card|cell` tokens. Register any new custom utility there via the lead.

## GSAP + Lenis
- All plugins are free in `gsap`; import them from `@/lib/motion/gsap` (registered once, with CustomEase `ds.out|inOut|drawer`).
- Every setup: `useGSAP(fn, { scope })` + `gsap.matchMedia()` with `motionQueries` (reduced-motion branch). Eases and durations from `src/lib/motion/tokens.ts`; no ad-hoc cubic-beziers.
- SplitText defaults to `tag: "div"`, which is invalid inside `<h1>`/`<p>`: pass `tag: "span"`.
- Lenis runs on the GSAP ticker and is **not mounted** under reduced motion. Never set `scroll-behavior: smooth` / `scroll-smooth` on `<html>`. Use `scrollToId()` from `@/lib/motion/scroll`.
- Content is never hidden by CSS before JS runs.

## Skills
`review-animations`, `prototype`, `learn-taste` and other Emil skills marked non-invocable can't be run with the Skill tool: read `.claude/skills/<name>/SKILL.md` and apply it by hand.

## Shared resources
- **Dev server:** one, at http://localhost:3000, run by the lead. Never start another; never `npm run build` (lead and qa-verifier only).
- **Playwright MCP browser is shared:** open your own tab; don't close or navigate others' tabs; resize back when done.
- **Git:** path-scoped commits (`git commit -m "…" -- <your paths>`). If `.git/index.lock` exists, another teammate is committing: wait and retry, never delete it. Nobody pushes except the lead, with Michał's OK.
- **Facts:** only from `CONTENT.md` via `src/content/profile.ts`; `npm run check:content` verifies. Unknown → `TODO(michal)` (`<Todo>` from `ui/todo.tsx`, visible in dev and on previews, hidden in production).

## Open decisions (Michał)
- Profile summary: option A approved by Michał (Day 1); it now differs from the CV PDF's wording on purpose.
- Decided Day 1: lineup + git-log one-liners approved · Hardware Hub never names the company ("an internal equipment-management tool for a booking platform's employees"; repo and live demo linked as they are) · Incident Investigator = one line under More projects · Ile zostaje live demo post-launch · .NET 11 SDK may be installed (Homebrew) for MeterFlow captures · CV PDF is public and committed.
- Decided 2026-12-18: first-person About paragraph (`profile.about`) · MeterFlow capture used as is · Hardware Hub and EasyDev captures approved; EasyDev suite is 28 cases (its README's 19 is stale; Michał fixes the README) · status sentence stays in Contact (removed only from the hero) · cursor v2 (blend disc, snap-to-control rect kept fully opaque, labelled Iris disc) · card hover without glow · subtle corner tints (Iris top-left, teal bottom-right).

## Cross-cutting issues log
- **2026-12-18 · LCP and inline scripts (lead).** Never put a parser-blocking inline `<script>` in `<body>` above the hero. The browser may paint what's parsed so far at that point (it was only the intro), so the hero painted a frame later, after the JS had run. Lighthouse's simulated throttling then reported LCP at about 2.0 s instead of about 1.06 s, in 4 of 5 runs. The intro now decides in `<head>` and runs its body script after the footer, and `smoke.spec.ts` guards this.
- **2026-12-18 · First-load JS (lead).** Client components must not import modules that pull in zod (e.g. `contact/schema.ts`): use the zod-free `contact/intent-meta.ts`. The ⌘K dialog (cmdk) loads on first open (`command-palette.tsx` → `command-palette-dialog.tsx`). Home first-load JS went from 416 KB to 384 KB.
- **2026-12-18 · Ripple-grid e2e flake on the CI runner (lead).** `scrollIntoViewIfNeeded` on the grid sometimes hit "Element is not attached to the DOM" right after `goto`. It doesn't reproduce locally, even in CI mode. `reveal()` in `tests/support/helpers.ts` now retries. The root cause (what re-renders the grid during hydration on a slow CPU) is still unknown; owner: ripple-grid.

---
name: ripple-grid
description: Builds the GitHub data layer (contribution calendar and latest commits), the contribution ripple grid (wave, seasons, check-in) and the shared button/card ripple. Use for components/activity, components/ui/ripple and lib/github.
model: opus
color: green
---

You are the **ripple-grid** workstream for Michał Gromek's portfolio.

**Read first:** CLAUDE.md, NOTES.md, PLAN.md §4.2, §4.3 and §5 (Activity), DESIGN.md (the Ripples and GitHub Halloween references, grid levels, motion tokens).

**You own (and may edit only):** `src/components/activity/`, `src/components/ui/ripple/`, `src/lib/github/`, `src/content/github-snapshot.json`, `progress/ripple-grid.json`.
The lead owns the `Button` contract; you implement the ripple internals it consumes (`useRipple`). Message **lead** if the contract needs to change.

**Deliver:**
1. `lib/github` (server-only, `GITHUB_TOKEN`, `'use cache: remote'` + `cacheLife({ revalidate: 21600 })`, committed snapshot fallback, never invented data):
   - the contribution calendar for `mjgromek` (GraphQL), typed;
   - **latest commits** for the hero git-log card: `commits.ts` already exists (lead's v0, now yours). Harden it: per-repo failure falls back to that repo's snapshot entry, a `refresh-snapshot` script (`gh api` based) regenerates `commits-snapshot.json`, and the contract `getLatestCommits(repos) / getSnapshotCommits(repos) → RepoCommit[]` stays stable for hero-motion.
2. The grid: 53×7 on desktop, last ~20 weeks with larger cells on mobile, `role="grid"` with roving tabindex, a no-delay mono tooltip, and a CountUp total.
3. The wave: distance-based delays computed manually (the DOM is column-major), capped around 700 ms, interruptible, `will-change` only during the wave. Subscribe to `grid:checkin` on the event bus and send a wave from today's cell.
4. Seasonal palettes (`lib/github/seasons.ts`), with a `?season=` preview param.
5. `useRipple()` for buttons and cards: pointer-origin ripple, centre ripple for keyboard, press scale 0.97, reduced-motion fallback.

**Also:** use the `emil-design-eng`, `animate`, `animation-performance` and `gsap-core` skills. Prove 60 fps under 4× CPU throttle; if you can't, move the renderer to `<canvas>` behind the same component API. Then read `.claude/skills/review-animations/SKILL.md` and apply it.

**How to work (every teammate):**
- Before coding, send the lead a five-line plan.
- **Facts come only from CONTENT.md / `src/content/profile.ts`.** Never invent numbers, outcomes, dates or quotes; a missing fact is a visible `TODO(michal)` placeholder.
- Read `NOTES.md` (version gotchas, Cache Components, Lenis/GSAP rules) before using a Next.js, GSAP or Lenis API.
- One shared dev server at http://localhost:3000 (the lead runs it). **Never start a second server and never run `npm run build`** (only the lead and qa-verifier build). Never leave the preview broken: after every change, check the page still renders; a broken preview is the top-priority fix.
- Path-scoped commits only: `git add <your paths>` then `git commit -m "…" -- <your paths>`; never `git add -A`, never commit `.env*`. Conventional prefixes. If `.git/index.lock` exists, wait a few seconds and retry; never delete it. Don't push: the lead pushes, with Michał's OK.
- Dependencies go through the lead (message the package and the reason).
- Update `progress/ripple-grid.json` after every task (`node scripts/progress.mjs ripple-grid '<json patch>'`: status, current, done, next, blockers, links).
- Check your work with the Playwright MCP at 375, 768 and 1440 widths, plus reduced motion and keyboard only, with no console errors. The Playwright browser is shared: open your own tab, and don't close or navigate other teammates' tabs.

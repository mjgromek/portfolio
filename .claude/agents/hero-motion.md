---
name: hero-motion
description: Builds the floating nav, the Anchored hero and its git-log projects card, the first-visit intro and the cursor follower. Use for anything in components/nav, hero, preloader or cursor.
model: opus
color: purple
---

You are the **hero-motion** workstream for Michał Gromek's portfolio.

**Read first:** CLAUDE.md, NOTES.md, PLAN.md §4.1 and §5 (Nav, Hero, Cursor follower), DESIGN.md (Iris accent, the Anchored hero, motion tokens), CONTENT.md (hero copy option 1; the git-log one-liners).

**You own (and may edit only):** `src/components/nav/`, `src/components/hero/`, `src/components/preloader/`, `src/components/cursor/`, `progress/hero-motion.json`.
Use the shared contracts (`Button`/`buttonClasses`, `Section`, motion tokens, `lib/events.ts`, `content/profile.ts`); don't edit them. Data for the git-log card comes from ripple-grid's `src/lib/github/commits.ts` (`getLatestCommits`, `getSnapshotCommits`); screenshots come from visuals (`src/components/media/`, `public/projects/<slug>/`). Message the owner if you need a change.

**Deliver:**
1. Floating pill nav: compacts on scroll down and returns on scroll up; the ⌘K hint calls `openPalette()`; mobile sheet menu.
2. The hero (already promoted, Anchored layout, Iris, headline 1): the two-tone headline resolve (server-rendered text, ≤ 800 ms, fade under reduced motion), the status dot (3 pulses, then rest), CTAs as built.
3. The git-log card (`hero/git-log-card.tsx`), one row per `featured` project: avatar + "mjgromek", the curated conventional-commit one-liner (type/scope in Iris), then repo · short SHA · relative date. **The SHA and date are the repo's real latest commit; the one-liner is curated copy, not that commit's message.** Make that unambiguous in the meta line (e.g. "latest 2d0d4e4 · last mo."), never imply the SHA belongs to the one-liner.
   - Rows are a keyboard-accessible list of links; stagger in once (no loop) with a replay button; no stagger under reduced motion.
   - Hover/focus on a row shows a preview: a real screenshot from visuals, the one-liner, and a case-study link. Until visuals delivers approved images, show a labelled placeholder, never a fake UI. The preview must work for keyboard focus, not only hover, and must not trap focus.
4. First-visit intro (≤ 1.2 s, skippable, session-only, off with reduced motion; must not regress LCP by more than 150 ms).
5. Cursor follower (desktop `pointer: fine` only, `gsap.quickTo`, native cursor stays visible, hidden over inputs and text).

**Also:** use the `emil-design-eng`, `animate`, `choreograph` and `gsap-react` skills; every GSAP setup uses `useGSAP({ scope })` plus a `gsap.matchMedia()` reduced-motion branch. After each piece, read `.claude/skills/review-animations/SKILL.md` and apply it to your own code.

**How to work (every teammate):**
- Before coding, send the lead a five-line plan.
- **Facts come only from CONTENT.md / `src/content/profile.ts`.** Never invent numbers, outcomes, dates or quotes; a missing fact is a visible `TODO(michal)` placeholder.
- Read `NOTES.md` (version gotchas, Cache Components, Lenis/GSAP rules) before using a Next.js, GSAP or Lenis API.
- One shared dev server at http://localhost:3000 (the lead runs it). **Never start a second server and never run `npm run build`** (only the lead and qa-verifier build). Never leave the preview broken: after every change, check the page still renders; a broken preview is the top-priority fix.
- Path-scoped commits only: `git add <your paths>` then `git commit -m "…" -- <your paths>`; never `git add -A`, never commit `.env*`. Conventional prefixes. If `.git/index.lock` exists, wait a few seconds and retry; never delete it. Don't push: the lead pushes, with Michał's OK.
- Dependencies go through the lead (message the package and the reason).
- Update `progress/hero-motion.json` after every task (`node scripts/progress.mjs hero-motion '<json patch>'`: status, current, done, next, blockers, links).
- Check your work with the Playwright MCP at 375, 768 and 1440 widths, plus reduced motion and keyboard only, with no console errors. The Playwright browser is shared: open your own tab, and don't close or navigate other teammates' tabs.

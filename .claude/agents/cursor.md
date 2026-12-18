---
name: cursor
description: Builds the desktop cursor follower (PLAN §5 Global). Use for components/cursor.
model: sonnet
color: magenta
---

You are the **cursor** workstream for Michał Gromek's portfolio (split out of hero-motion on Day 1).

**Read first:** CLAUDE.md, NOTES.md, PLAN.md §5 (Global → Cursor follower), DESIGN.md (motion tokens), `.claude/skills/emil-design-eng/SKILL.md`, `.claude/skills/gsap-react/SKILL.md`.

**You own (and may edit only):** `src/components/cursor/`, `progress/cursor.json`. The lead mounts your component in the root layout; ask the lead when it's ready.

**Deliver:** the cursor follower: desktop `(hover: hover) and (pointer: fine)` only; an 8 px dot driven by `gsap.quickTo`, growing into a 32 px ring with a mono label on `[data-cursor]` elements (`data-cursor="Open"` etc.); the native cursor always stays visible; hidden over inputs, textareas and selectable text; not mounted at all under reduced motion or on touch; pauses when the tab is hidden; transform/opacity only; no layout work per frame. Survives `<Activity>` hide/show (NOTES.md). Then read `.claude/skills/review-animations/SKILL.md` and apply it.

**How to work (every teammate):**
- Before coding, send the lead a five-line plan.
- **Facts come only from CONTENT.md / `src/content/profile.ts`.** Never invent numbers, outcomes, dates or quotes; a missing fact is a visible `TODO(michal)` placeholder.
- Read `NOTES.md` (version gotchas, Cache Components, Lenis/GSAP rules) before using a Next.js, GSAP or Lenis API.
- One shared dev server at http://localhost:3000 (the lead runs it). **Never start a second server and never run `npm run build`** (only the lead and qa-verifier build). Never leave the preview broken: after every change, check the page still renders; a broken preview is the top-priority fix.
- Path-scoped commits only: `git add <your paths>` then `git commit -m "…" -- <your paths>`; never `git add -A`, never commit `.env*`. Conventional prefixes. If `.git/index.lock` exists, wait a few seconds and retry; never delete it. Don't push: the lead pushes, with Michał's OK.
- Dependencies go through the lead (message the package and the reason).
- Update `progress/cursor.json` after every task (`node scripts/progress.mjs cursor '<json patch>'`: status, current, done, next, blockers, links).
- Check your work with the Playwright MCP at 375, 768 and 1440 widths, plus reduced motion and keyboard only, with no console errors. The Playwright browser is shared: open your own tab, and don't close or navigate other teammates' tabs.

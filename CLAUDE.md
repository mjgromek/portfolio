# Michał Gromek: Portfolio

Personal portfolio for Michał Gromek: MSc CS student at TU Delft and part-time full stack developer.
The audience is internship recruiters (Summer 2027 first), later full-time hiring managers, freelance clients, and other engineers.

Read these before doing anything substantial:
- `PLAN.md`: the build plan, schedule, workstreams, specs and acceptance criteria
- `PRODUCT.md`: who the site is for and what it must achieve (Impeccable reads this)
- `DESIGN.md`: visual and motion direction, tokens, references (Impeccable and Emil's `learn-taste` read and update this)
- `CONTENT.md`: **the only source of facts about Michał**
- `AGENTS.md` (imported below): the installed Next.js ships version-matched docs in `node_modules/next/dist/docs/`; read them before using a Next.js API
- `NOTES.md`: current version gotchas (Next 16.5, Cache Components, AI SDK 7, Lenis, GSAP) and cross-cutting issues

@AGENTS.md

## Non-negotiables

1. **Facts come only from `CONTENT.md`** (and the typed content files generated from it). Never invent metrics, titles, dates, employers, testimonials, quotes, user counts or "results". If a section needs a fact that isn't there, write `TODO(michal): <what's needed>` and keep going. This site's story is about *systems that don't make unsupported claims*, so the site must not make any either.
2. **Dark theme only.** Precision and restraint in the style of Emil Kowalski, applied to a near-black canvas. No light mode.
3. **Motion has a budget.** A few signature moments are rich: intro, hero text resolve, the ripple grid, project-to-case-study transition and the contact intent slider. Everything else is fast and quiet. Every animation must earn its place, and if in doubt, remove it.
4. **`prefers-reduced-motion` is respected everywhere.** Lenis is off, waves and staggers become simple opacity fades, and the cursor follower and preloader are off. Test this.
5. **Performance budget:** Lighthouse mobile Performance ≥ 90 and desktop ≥ 95; Accessibility, Best Practices and SEO = 100; LCP < 2.0 s on a Fast 4G profile. No Three.js or WebGL on the home page above the fold.
6. **Stay in your lane.** When working as part of an agent team, only edit files your workstream owns (see the ownership table in `PLAN.md` §7). Need something from another area? Message its owner or the lead; don't edit it.

## Stack (decided; don't relitigate)

- Next.js (latest stable, App Router, TypeScript strict) on Vercel. Read the version-matched Next.js docs before using an API; don't rely on memory.
- Tailwind CSS (latest) plus CSS variables for tokens. shadcn/ui only for headless primitives (Dialog, Command, Tooltip), always restyled.
- Animation:
  - **GSAP** (`gsap` and `@gsap/react` → `useGSAP`) for timelines, ScrollTrigger, SplitText, ScrambleText, DrawSVG and staggers. All plugins are free and come from the public `gsap` package.
  - **Lenis** (`lenis/react`) for smooth scroll, driven by GSAP's ticker.
  - **Motion** (`motion/react`) only for React-state enter/exit and layout animations, or when a React Bits component requires it.
  - **CSS transitions** for hover and press states.
- Component sources: **React Bits** (via `npx shadcn@latest add @react-bits/<Name>-TS-TW`) and **21st.dev MCP**. These are starting points only: always restyle to our tokens and strip anything off-brand.
- Fonts: Geist Sans and Geist Mono via `next/font` or the `geist` package.
- Email: Resend (free plan, 100 emails a day). Form spam protection: honeypot + 3 s minimum fill time + server-side zod (no rate-limit service). Scheduling: Cal.com embed. ⌘K: shadcn `Command` (cmdk).
- Tests: Playwright (`@playwright/test`, `@axe-core/playwright`), plus the Playwright MCP for in-the-loop visual checks.

## Commands

```bash
npm run dev          # local dev server (one shared server; don't start extras on the same port)
npm run typecheck    # tsc --noEmit
npm run lint
npm run test:e2e     # Playwright
npm run check:content  # every fact in profile.ts is verbatim from CONTENT.md
npm run build        # only the lead or qa-verifier runs this, never two at once
npx impeccable detect src/   # anti-pattern detector, part of CI
```

## Live preview (always on)

Michał watches progress live, so:
- There's one shared `npm run dev`, which the lead starts right after scaffolding. It runs for the whole build, and nobody starts a second server.
- After every change, check that the page still renders. A broken preview is the top-priority fix. Unfinished parts render as labelled placeholders, never as errors.
- After every task, update your own `progress/<name>.json`. The `/progress` page shows these to Michał (see PLAN.md §3).

## Skills: which to use when

These are installed at project scope in `.claude/skills/`. If skills disagree, the order of precedence is:
1. This repo's own decisions (`DESIGN.md`, `PRODUCT.md`, this file)
2. **Emil Kowalski skills**, which win on motion and interaction details: `emil-design-eng` (always on for UI work), `animate`, `choreograph`, `review-animations`, `improve-animations`, `remove-animations`, `animation-performance`, `break-ui`, `learn-taste`
3. **Impeccable** (`/impeccable <cmd>`) for the review and polish workflow: `shape` before building a section; `critique`, `audit`, `polish`, `harden`, `optimize`, `adapt` before calling anything done; `document` to keep `DESIGN.md` current
4. **taste-skill** (`design-taste-frontend`) as an anti-slop checklist for layout, type and spacing. Dial settings: variance medium-high, motion medium, density low.
5. **GSAP skills** (`gsap-core`, `gsap-react`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance`, …) for correct API usage

## MCP servers

- **playwright**: open `http://localhost:3000`, screenshot at 375, 768 and 1440 widths, and click through flows. Use it to *look at your own work* before claiming it's done.
- **21st**: search for component ideas. Pull, then restyle. Never ship a component unmodified.
- **figma** (optional): code-to-canvas snapshots for Michał's review. Not on the critical path.

## Motion rules (summary; full detail in DESIGN.md)

- Animate only `transform` and `opacity` (plus `clip-path` for reveals). Never animate width, height, top or left.
- Use the easing and duration tokens from `src/lib/motion/tokens.ts`; no ad-hoc cubic-beziers.
- UI feedback is 120–240 ms. Panels are around 400 ms. Signature moments run 600–900 ms; only the first-visit intro may reach about 1.2 s.
- Never delay content behind an animation. The hero text must be in the server HTML.
- Interactive animations must be interruptible: hovering out mid-tween reverses cleanly.
- Every GSAP setup goes through `useGSAP` with a scope, and every ScrollTrigger is cleaned up.
- Use `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)` for anything beyond a fade.

## Anti-slop list (never ship)

Purple-to-pink gradients, glassmorphism everywhere, three identical feature cards, emoji as icons, lorem ipsum, fake logos or testimonials, "Passionate developer" copy, skill progress bars, typewriter effects for paragraphs, scroll-jacking or pinned horizontal scroll on the home page, cursor effects that hide the native cursor on text or inputs, autoplaying sound, and animations that loop forever in the viewer's peripheral vision.

## Definition of done (every task)

- `typecheck` and `lint` pass, and relevant Playwright specs pass.
- Checked with Playwright MCP screenshots at 375, 768 and 1440 widths, with no console errors.
- Works with keyboard only and with reduced motion.
- No new facts outside `CONTENT.md`.
- Commit message says what changed and why. Small commits, conventional prefixes (`feat:`, `fix:`, `motion:`, `content:`, `test:`).

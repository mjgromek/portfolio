# PLAN.md: Michał Gromek portfolio, build plan

A one-week build in Claude Code (VS Code) using an agent team. Read `CLAUDE.md` first; facts live in `CONTENT.md`, intent in `PRODUCT.md`, look and feel in `DESIGN.md`.

---

## 0. Decisions (from the requirements interview)

| Topic | Decision |
|---|---|
| Audience | Internship recruiters (Summer 2027) → full-time hiring managers → freelance clients → engineers |
| Positioning | "Software engineer building AI systems that stay reliable" (accurate to CV; job title shown as Full Stack Developer, part-time) |
| Look | Dark + Emil Kowalski precision; sans + mono (Geist / Geist Mono); dark only |
| Motion | Signature moments (intro and hero resolve, ripple grid, project transition, contact intent slider); everything else subtle |
| Sections | Hero · Selected work · GitHub activity (ripple grid) · Experience · About (education, languages, MUN) · Writing (MDX) · Contact |
| Projects | Full case-study pages for the 3 projects |
| Ripples | GitHub contribution grid wave + button-press ripples |
| Extras | ⌘K palette · first-visit intro · custom cursor follower (the Ask-my-CV chat moved to §10, after launch) |
| Contact | Copy-email · contact form with an intent slider (Resend) · Cal.com booking · LinkedIn/GitHub · CV PDF |
| Stack | Next.js App Router + TypeScript + Tailwind · GSAP + Lenis + Motion (limited) · React Bits + 21st.dev as sources |
| Hosting | Vercel (see the Hobby caveat in §9) + custom domain (to buy) |
| Figma | Optional review loop only (code-to-canvas snapshots); not on the critical path |
| Budget | Domain only; v1 uses free tiers and no paid APIs |
| Timeline | v1 live in ~3 days, using parallel agents (Writing and the Figma loop come after launch) |

---

## 1. Day 0: before you start (Michał, ~1–2 h)

Create or collect these. Put secrets in `.env.local` (never commit it) and in Vercel → Project → Environment Variables.

| Item | Where | Env var / output |
|---|---|---|
| GitHub repo `portfolio` (**public**: the code is part of the portfolio) | github.com | – |
| Vercel account linked to GitHub | vercel.com | – |
| GitHub fine-grained token (public read-only, no repo access) for the contribution graph | GitHub → Settings → Developer settings | `GITHUB_TOKEN` |
| Resend account (free tier) | resend.com | `RESEND_API_KEY`, `CONTACT_TO_EMAIL` |
| Cal.com account + a "Intro call (15 min)" event | cal.com | `NEXT_PUBLIC_CAL_LINK` (e.g. `michal-gromek/intro`) |
| 21st.dev API key | 21st.dev/mcp | used by the 21st MCP setup |
| Figma account (optional) | figma.com | OAuth via `/mcp` |
| Domain (e.g. `michalgromek.dev`, `gromek.dev`, `michalgromek.com`) | Cloudflare Registrar (at-cost) or Vercel Domains | – |
| The items in §11 (photo, general CV PDF, LinkedIn URL, …) | you | `CONTENT.md` / `public/` |

Prerequisites on your machine: Node 20+ (LTS), git, Claude Code (CLI + VS Code extension), optionally tmux (for split-pane agent teams on macOS/Linux/WSL).

---

## 2. Tooling setup

1. The kit is in `~/dev/portfolio`. First run `mv claude-config .claude` (see START-HERE.md).
2. Run `bash scripts/setup-tooling.sh` from the repo root. It installs the project-scoped skills and MCP servers.
3. Start `claude` in the repo, then:
   - `/plugin install figma@claude-plugins-official` (optional), then `/mcp` → figma → Authenticate.
   - `/mcp`: confirm **playwright** and **21st** show as connected.
   - `/skills` (or ask "list your skills"): confirm `emil-design-eng`, `impeccable`, `design-taste-frontend` and the `gsap-*` skills are present.
4. Commit the skills (`.claude/skills/`), `.mcp.json`, `.claude/agents/`, `.claude/settings.json`. Teammates load project skills and MCP servers automatically.

---

## 3. Architecture

### Routes
```
/                      Home (all sections)
/work/[slug]           Case studies: meterflow, hardware-hub, autostyler, easydev (lineup decided on Day 1)
/writing               Post list
/writing/[slug]        Post (MDX)
/api/contact           Contact form (POST) (or a Server Action)
/opengraph-image       + per-route OG images                                    [visuals]
/sitemap.xml /robots.txt
```

### Folder layout and owners (see §7 for the ownership rules)
```
src/
  app/
    layout.tsx  page.tsx  globals.css  opengraph-image.tsx  sitemap.ts  robots.ts   [lead]
    progress/   status page (dev and previews only; 404 in production)              [lead]
    work/[slug]/  (template, transition)  writing/ (post-launch)                    [case-studies]
    **/opengraph-image.tsx                                                          [visuals]
    api/contact/   (if not a Server Action)                                          [contact]
  components/
    ui/            Button (contract), Section, Tag, Tooltip, Dialog wrappers        [lead]
    ui/ripple/     useRipple, RippleButton internals                                [ripple-grid]
    nav/ hero/ preloader/ cursor/                                                   [hero-motion]
    activity/                                                                       [ripple-grid]
    work/ (bento) case-study/ diagrams/{meterflow,hardware-hub}*                    [case-studies]
    work/{project-card-small,more-projects}.tsx diagrams/{autostyler,easydev}*
      sections/experience.tsx sections/about.tsx                                    [projects-more]
    media/         BrowserFrame, InViewVideo, ZoomGallery                           [visuals]
    contact/ command-palette/                                                       [contact]
  content/
    profile.ts (typed, generated from CONTENT.md on Day 1)                          [lead]
    projects/{meterflow,hardware-hub}.*  posts/ (post-launch)                       [case-studies]
    projects/{autostyler,easydev}.*                                                 [projects-more]
    github-snapshot.json                                                            [ripple-grid]
  lib/
    motion/  tokens.ts, gsap.ts (plugin registration), lenis-provider.tsx,
             use-reduced-motion.ts, reveal.ts                                       [lead]
    events.ts  tiny typed event bus: openPalette(), copyEmail(), checkIn()          [lead]
    analytics.ts  track(event, props)                                               [lead]
    github/  contributions + latest commits for the hero git-log card               [ripple-grid]
public/projects/<slug>/   real captures, after Michał approves the contact sheet     [visuals]
tests/  playwright.config.ts  lighthouserc.json  .github/workflows/                 [qa-verifier]
progress/<name>.json   one status file per workstream; only its owner edits it        [every teammate + lead]
```

### Contracts written on Day 1 (so the parallel work doesn't collide)
- `Button` props: `variant: "primary" | "outline" | "ghost"`, `size`, `asChild`, `ripple?: boolean` (default true). The ripple internals come later from ripple-grid.
- `Section` wrapper: id, mono label (`01 / WORK`), heading, reveal-once behaviour.
- Motion tokens (`src/lib/motion/tokens.ts`), GSAP plugin registration, the Lenis provider and `useReducedMotion`.
- The event bus: `openPalette()`, `copyEmail(from?)`, `checkIn(origin?: "today")` (used by contact success and copy-email to send a wave from today's grid cell).
- `content/profile.ts` types: `Profile`, `Experience`, `Project`, `Education`, plus stable **citation IDs** for every fact block (e.g. `exp.codehive`, `proj.incident.readonly`). Nothing depends on them in v1; they stay as stable anchors for the post-launch chat (§10), and `npm run check:content` keeps every fact verbatim from CONTENT.md.
- `track()` analytics helper with typed event names.

### Smooth scroll and GSAP wiring (one clock)
- `ReactLenis root` with `autoRaf: false`; add `lenis.raf(time * 1000)` to `gsap.ticker`; `gsap.ticker.lagSmoothing(0)`; call `ScrollTrigger.update` on Lenis scroll. Check the current `lenis/react` README for the exact pattern.
- Reduced motion: don't mount Lenis; `gsap.matchMedia()` branches everywhere.
- Every component uses `useGSAP({ scope })`; there's no global `ScrollTrigger.refresh()` spam. Refresh once after fonts load and once after images in case studies load.

### Live preview and progress (always on)
Michał wants to watch the site take shape the whole time.
- **One shared dev server that's always running.** Right after scaffolding on Day 1, the lead starts `npm run dev` in the background and gives Michał the URL (normally http://localhost:3000). It runs for the whole build, and the lead restarts it if it dies. Teammates never start their own server.
- **The preview never stays broken.** After every change, check that the page still renders in the shared server. If a change breaks it, fixing that comes first. Unfinished sections render as clearly labelled placeholders, never as errors.
- **`/progress` status page:** the lead builds it on Day 1, right after the shell. It shows one card per workstream with status (working, blocked or done), the current task, done and next lists, blockers, the last update time, and links into the site (e.g. `/#activity`). It reads `progress/*.json` at request time, refreshes itself every 10 s, uses the site tokens, and returns 404 in production.
- **`progress/<name>.json`:** each workstream, the lead included, owns one file and updates it after every task. Schema: `{ "agent", "updatedAt", "status": "working" | "blocked" | "done", "current", "done": [], "next": [], "blockers": [], "links": [] }`.
- **Vercel previews:** once the repo is connected (Day 1 step 9), the lead pushes at each milestone (end of Day 1 morning, end of Day 1, midday Day 2, end of Day 2, during Day 3) and asks Michał before each push. Every push gets its own preview URL that also works on a phone, and `/progress` shows the latest one.
- **How Michał watches:** the dev server URL in a browser, or beside the Claude panel in VS Code (Cmd+Shift+P → "Simple Browser: Show"); `/progress` for status; the Vercel preview link on a phone; Ctrl+T in Claude Code for the agent team's task list.

---

## 4. Signature moments: specs and acceptance criteria

### 4.1 First-visit intro → hero resolve *(hero-motion)*
- **Intro:** only on the first visit per session (`sessionStorage`). A full-screen `--bg` overlay; "Michał Gromek" in mono reveals letter by letter with a tiny counter in the corner, then the overlay exits with `clip-path: inset()` upward. Total ≤ 1.2 s. Skippable on any key or click. Not shown with reduced motion.
- **Hero resolve:** the headline resolves from mono glyphs to Geist (GSAP ScrambleText or React Bits `DecryptedText`, restyled). Line 1 is white, line 2 is `--text-muted` (two-tone). The sub-line and CTAs follow with a 40 ms stagger.
- The hero HTML is server-rendered and readable with JS disabled.
- **Acceptance:** Lighthouse LCP doesn't regress by more than 150 ms versus a build with the intro disabled (if it does, shorten or drop the intro); there's no layout shift (CLS < 0.02); returning visitors see only the resolve.

### 4.2 Ripple contribution grid *(ripple-grid)*
- **Data:** the GitHub GraphQL `contributionsCollection.contributionCalendar` for `mjgromek`, fetched server-side with `GITHUB_TOKEN` and revalidated every 6 h, with a fallback to `content/github-snapshot.json` (committed) if the token is missing or the call fails.
- **Layout:** 53 × 7 cells (desktop), cells about 11–12 px with a 3 px gap and 3 px radius, levels 0–4 from the DESIGN.md grid scale. On mobile, show the last ~20 weeks with larger cells (touch targets).
- **The wave (Ripples homage):** on pointerdown or Enter at cell (c₀, r₀), every cell gets `delay = hypot(c − c₀, r − r₀) × 22 ms` *(start)*, with the delay capped at about 700 ms. Each cell does scale 1 → 1.28 → 1 plus a highlight overlay at opacity 0 → 0.9 → 0, over about 420 ms, ease-out up and in-out back. Compute the distances yourself (don't rely on GSAP `grid` stagger, because the DOM order is column-major). A new click interrupts and restarts from the new origin (`overwrite: "auto"`).
- **Check-in moment:** `checkIn()` from the event bus sends a wave from *today's* cell. This fires on copy-email and on contact-form success.
- **Interaction details:** a single tab stop (`role="grid"`, roving tabindex, arrow keys move), and a mono tooltip "12 contributions · Tue 4 Mar" with no delay after the first. The total shows "N contributions in the last year" with CountUp on first view.
- **Seasonal palettes:** `lib/github/seasons.ts` defines Halloween (25–31 Oct, orange), winter frost (December, icy blues), King's Day (27 Apr, orange) and Michał's birthday (TODO). The legend shows a tiny mono label ("winter palette"). `?season=halloween` previews a palette.
- **Performance:** stays at 60 fps with 4× CPU throttling in Chrome DevTools. `will-change` is set only during the wave. If it can't hold 60 fps, switch to a `<canvas>` renderer behind the same API.
- **Reduced motion:** no wave; only the clicked cell highlights.

### 4.3 Button and card ripples *(ripple-grid)*
- `useRipple()`: on pointerdown, spawn a circle at the pointer (diameter = 2 × the distance to the farthest corner), animating scale 0 → 1 and opacity 0.22 → 0 over about 550 ms with ease-out, then remove it. It's clipped by the element's radius. The colour is `currentColor`, so it works on both white and outline pills.
- Press feedback is scale 0.97 over 120 ms. Keyboard activation ripples from the centre. Reduced motion: no ripple, press colour change only.
- Used on primary and outline CTAs, project cards, the contact form's submit button, and contact buttons. **Not** on nav links or text links.

### 4.4 Project → case study transition *(case-studies)*
- If the installed Next.js has stable React `<ViewTransition>` support (check the version-matched docs), share the card title and media with the case-study header. Otherwise use a GSAP Flip-style expansion of a card clone to the header rect, then navigate. ≤ 600 ms. Going back is a simple 240 ms fade.
- **Acceptance:** no flash of unstyled content, focus moves to the case-study `<h1>`, and it works with reduced motion (instant swap).

### 4.5 Contact intent slider *(contact)*
The ChatGPT effort-slider spell (DESIGN.md), used to say what a message is about. It sits at the top of the contact form and shapes the rest of it.
- **Control:** "What's this about?" with 4 snapping stops: **Just saying hi → Internship → Full-time role → Freelance project** (default: Just saying hi). It's a restyled native `<input type="range" min="0" max="3" step="1">`, so arrow keys, Home/End, touch and form submission work for free. `aria-valuetext` is the stop label, there's a visible accent focus ring, and the stops are labelled ticks you can also click.
- **Fill:** the track fill uses the accent, which shifts only in lightness and chroma by stop (e.g. oklch steps), **never to a second hue**. A faint particle shimmer inside the fill gets slightly denser and brighter at higher stops. It runs while the slider is hovered, focused or dragged, then settles within about 1.5 s; it never loops in the viewer's peripheral vision (CLAUDE.md anti-slop list). Particles animate only `transform` and `opacity` (or draw to a small canvas), at most about 24 of them, paused off-screen and when the tab is hidden.
- **Label morph:** the stop label above the track crossfades between stops (outgoing: opacity and a small blur and y shift, about 180 ms `ease-out`; incoming follows). All four labels share one grid cell, so the width never changes and there's no layout shift.
- **The form adapts:**
  - *Internship* and *Full-time role* reveal an optional **Company** field.
  - *Freelance project* reveals **Rough timeline** plus a "Prefer a call? Book 15 min" link (the Cal.com popup).
  - Revealed fields enter with opacity and a small y offset (about 240 ms); the fields below move with a Motion `layout` (transform) animation, never animated height. Values in hidden fields aren't submitted.
  - The **submit label** morphs with the same crossfade: "Say hi", "Send internship note", "Send role details", "Send project brief". All four share one cell, so the button width stays fixed.
  - The **email subject** is prefixed with the intent tag: `[Hi]`, `[Internship]`, `[Full-time]` or `[Freelance]` (e.g. "[Internship] Message from Ada").
- **Submit:** a Server Action (or `POST /api/contact`) validates everything again with zod on the server (intent enum, name, email, message, optional company and timeline, with length caps) and sends through Resend with reply-to set to the visitor. **Spam protection without a rate-limit service:**
  - a honeypot field (hidden from people and assistive tech);
  - a minimum fill time: the form records when it was first shown, and submissions under 3 s are rejected;
  - server-side zod;
  - Resend's free plan caps sending at 100 emails a day anyway.
  Bot rejections get a neutral response, so bots learn nothing.
- **Success:** the submit button morphs to ✓, `checkIn()` sends the grid ripple from today's cell, and `track("contact_sent")` and `track("contact_intent", { intent })` fire. On failure, the message stays in the form with a calm error and a copy-email button. No message content is logged.
- **Reduced motion:** no shimmer, an instant label and submit-text swap, and instant field reveals.
- **Acceptance:**
  - Keyboard only: you can reach every stop and submit.
  - Screen readers announce the stop label.
  - No layout shift from the label or button morph.
  - The shimmer stays within the frame budget with 4× CPU throttling.
  - The contact spec covers each stop's fields, the submit label, the subject tag, the honeypot and the 3 s rejection.

---

## 5. Section specs (home, top to bottom)

1. **Nav** *(hero-motion)*: a floating pill, centred at the top, that compacts on scroll down and returns on scroll up. Links: Work, About, Writing, Contact, a "CV" link, and a `⌘K` hint button. On mobile it's a sheet menu.
2. **Hero** *(hero-motion)*: chosen on Day 1: **Anchored** layout, **Iris** accent, headline option 1. No status line (removed by Michał on Day 1); the two-tone headline comes first, then subline + CTAs directly beneath (**See the work**, **Copy email** → `copyEmail("hero")`, which sends the grid check-in wave). On the right, aligned with the left column: the **git-log projects card**, mono header `~/projects · git log`, one row per `featured` project: 20 px avatar + "mjgromek", a curated conventional-commit one-liner (type/scope in Iris; recorded in CONTENT.md), then repo · short SHA · relative date. **Repo, SHA and date are real** (GitHub API with `GITHUB_TOKEN`, `'use cache: remote'` + `cacheLife` 6 h, committed snapshot fallback; never invented), and the meta line makes clear the SHA is the repo's latest commit, not the one-liner's. Rows are a keyboard-accessible list of links; they stagger in once (no loop) with a replay button; no stagger under reduced motion. Hover/focus on a row shows a preview: a real screenshot + the one-liner + the case-study link. Dot-grid texture behind.
3. **Selected work** *(case-studies; small card and More projects: projects-more)*: large bento cards for the four case studies (MeterFlow, Hardware Hub, AutoStyler++, EasyDev), each with a mono label (`01 / METERFLOW`), title, one-liner, stack tags and a real screenshot or recording (see §5.1). Then a smaller **Ile zostaje** card and a compact **More projects** list (Incident Investigator's placement pending Michał). The through-line from CONTENT.md introduces the section.
4. **Activity** *(ripple-grid)*: the ripple contribution grid plus the total, legend and season label. Caption: "Click any square."
5. **Experience** *(projects-more)*: a vertical timeline with mono dates; Codehive first, then Albert Heijn & Lidl ("self-funded studies"). Facts exactly as in CONTENT.md.
6. **About** *(projects-more)*: photo (`public/images/michal.jpg`), a short first-person paragraph (drafted from the CONTENT.md profile, approved by Michał), education (TU Delft, VU with thesis 9.0), languages row, MUN and student society.
7. **Writing** *(case-studies)*: latest posts (date, reading time). Hidden if there are zero posts.
8. **Contact** *(contact)*: the big copy-email button (morphs to ✓ "Copied", triggers `checkIn()`), the form with the §4.5 intent slider (name, email, message, plus fields that depend on the intent; zod validation on the server; honeypot; 3 s minimum fill time; Resend with reply-to = visitor and an `[Intent]` subject prefix; success triggers `checkIn()`), a "Book a 15-min call" button (Cal.com popup via `@calcom/embed-react`, lazy-loaded on intent, dark theme, accent brand colour), GitHub and LinkedIn links, and the CV download.
9. **Footer** *(lead)*: "Built with Next.js, GSAP & Lenis · source on GitHub", a **CI status line** in the site's own mono type ("● ci passing · date · sha", or "ci failing" when it is; never the word "verified" next to a red run), from the latest completed `ci.yml` run on main, linking to the runs, with a tooltip listing the gates (critique 2026-12-18 replaced the third-party badge), and a mono "last deployed" timestamp.

**Global** *(hero-motion / contact)*:
- **Cursor follower** (desktop with `pointer: fine` only; revised on Michał's request, 2026-12-18: "the cursor is just a lame dot"). One shape with three states:
  - **Idle:** a 14 px white disc with `mix-blend-mode: difference` (it inverts whatever it passes over), trailing with a short lag, plus a subtle velocity stretch along the direction of travel (≤ 1.3×, eases back to round at rest).
  - **Over links and buttons** (`a`, `button`, `[role=button]`, automatic, no attribute needed): it snaps to the element and morphs into a rounded rectangle around it (the element's own radius, about 6 px padding), sticking while the pointer is inside and following it slightly (≤ 4 px). On leave it shrinks back to the disc. Exit is faster than enter.
  - **Over `[data-cursor="<label>"]`** (project cards, Copy, Book): it grows into an ~88 px Iris disc with the mono label and a small arrow, no blend.
  - **Press:** scale 0.9. Hidden over inputs, text areas, code and during text selection. The native cursor stays visible everywhere. Nothing on touch or reduced motion. Must hold 60 fps (animation-performance check).
- **⌘K palette** (contact): Navigate (sections, projects, posts), Actions (Copy email, Download CV, Book a call), Links. Opens with ⌘K or Ctrl+K and the nav button, with a scale 0.96 → 1 plus fade over 200 ms (`ease-drawer`).

**Case-study page** *(template: case-studies; MeterFlow + Hardware Hub content: case-studies; AutoStyler++ + EasyDev content: projects-more)*: a header (title, one-liner, mono meta: stack, repo and live links), a full-bleed hero screenshot, and a sticky table of contents on desktop with a scroll-spy. Sections follow the CONTENT.md structure, with a "Key decision" callout style, code blocks (shiki), a click-to-zoom gallery and short muted recordings (§5.1). There's **one animated SVG architecture diagram per project** that draws on enter (DrawSVG). EasyDev's study includes its test run (warsaw-air-pipeline-test). A "Next project" footer link uses the same transition.

### 5.1 Visual layer: acceptance criteria *(visuals, used by case-studies, projects-more, hero-motion)*
- [ ] Every project image is a **real** screenshot or recording of the project (or the project's own repo figure). No stock imagery, no fake UIs, no mock dashboards.
- [ ] Selected Work: large bento cards, each showing its capture in a light CSS browser frame. Hover (`hover: hover` + `pointer: fine` only; revised by Michał, 2026-12-18): **the hovered card's screenshot zooms OUT** (at rest the image sits at scale 1.06 inside the frame, cropped from the top; on hover it eases to 1.0, so more of the screenshot is visible), the card border brightens from hairline to about 16 % white, and the Iris "Open" cursor disc does the bold part. **The other cards recede:** opacity 0.55 and `filter: blur(2px)` (a deliberate, Michał-requested exception to the transform/opacity rule; blur ≤ 2 px, on the card's media only if the whole-card blur costs frames). No glow, shadow or coloured ring. Keyboard focus-visible gets the same treatment plus the focus ring. Reduced motion: no zoom and no blur, only the opacity dim. Enter 400 ms (dur.panel, ease out), exit faster; reverses cleanly mid-hover, and moving straight from one card to another doesn't flash the siblings back to full.
- [ ] Case studies: a full-bleed hero screenshot; a click-to-zoom gallery (keyboard operable, Escape closes, focus returns); the animated architecture diagram; short muted recordings (≤ 8 s, MP4 + poster) that play only while in view, pause off-screen, never loop forever in peripheral vision unless paused off-screen, and show the poster under reduced motion.
- [ ] All images go through `next/image` (AVIF/WebP), lazy below the fold; **only the hero image is prioritised**. Fixed aspect ratios: zero CLS from media. Videos `preload="none"` or `metadata`, muted, `playsInline`.
- [ ] No personal data in any image or OG image: no emails, tokens, student numbers. AutoStyler dashboards have the student tables cropped or the student-ID column blurred.
- [ ] Numbers visible in screenshots are never turned into copy unless they're in CONTENT.md.
- [ ] The CLAUDE.md Lighthouse budgets still pass on `/` and `/work/meterflow` with all media in place.
- [ ] Nothing is used on the site before Michał approves the contact sheet.

### 5.2 Captures *(visuals)*
- 1440 px wide at 2× DPR, browser UI cropped, no personal data, saved to `public/projects/<slug>/`.
- **Hardware Hub:** the live demo, signed in with the README's published read-only demo account. Main views only; no admin actions.
- **Ile zostaje:** cloned to `~/dev/_captures` (outside this repo) and run locally; the PL and EN states, plus one 6–8 s recording of the gross → net calculation.
- **MeterFlow:** the React dashboard (meter day chart + data-quality table), only if Michał allows installing the .NET 11 SDK; otherwise diagrams only.
- **AutoStyler++:** the repo's own screenshots in `pipeline/docs/img/`: `mech_dash.png` and `sem_dash.png` (hero/gallery, student tables cropped or IDs blurred), `gating-flow.png` (architecture figure), optionally `codegrade-*.png`. Never `cogniti-credentials.png`; skip the other `cogniti-agent-config-*.png` unless they add something.
- **EasyDev:** a short terminal recording of a pipeline run, or our own animated diagram.
- A **contact sheet** of every processed capture (AutoStyler included) goes to Michał for approval before anyone uses them.

---

## 6. Schedule

With five agents working in parallel, the code isn't the bottleneck. Your inputs and the review checkpoints are. Have the §11 items ready by the morning of Day 1.

| When | Mode | Goal |
|---|---|---|
| Day 0 (tonight, ~1 h) | You | Accounts, keys, tooling (§1–2). Buy the domain and start Resend domain verification now, because DNS can take hours |
| Day 1 morning | Lead only (sequential) | Foundations, contracts, `/lab` checkpoint (you pick in ~15 min), first preview deploy |
| Day 1 afternoon → Day 2 | Agent team (5 teammates) | Build all sections and features in parallel |
| Day 2 evening | Lead + qa-verifier | Integration and the first polish pass |
| Day 3 | Lead + qa-verifier | Final polish, harden, SEO, domain, gates green → launch |

Not needed for v1, so deferred to after launch: the Writing section and first post (the section stays hidden while there are zero posts), the Figma review loop, and the §10 stretch items.

### Day 1 morning: foundations (one session, plan mode first)
1. Scaffold: `create-next-app` refuses non-empty folders, so scaffold into a temporary subfolder (`npx create-next-app@latest _scaffold` with TypeScript, App Router, Tailwind, ESLint, `src/`, `@/*` alias), move its contents into the repo root without overwriting the kit files, and delete `_scaffold`. Merge `.gitignore` and add `.env*.local`, `.claude/worktrees/` and Impeccable's runtime folders (see its README). Add scripts for `typecheck` and `test:e2e`, and add `.env.example` with variable names only. **Then immediately start the shared dev server in the background and give Michał the URL** (§3, Live preview).
2. Install: `gsap @gsap/react lenis motion geist resend zod @calcom/embed-react @vercel/analytics @vercel/speed-insights` and dev deps `@playwright/test @axe-core/playwright @lhci/cli`. Run `npx shadcn@latest init`, then add `dialog command tooltip`.
3. Tokens: DESIGN.md → CSS variables + Tailwind theme + `src/lib/motion/tokens.ts`. Fonts via Geist.
4. Motion infrastructure: GSAP registration, the Lenis provider wired to GSAP's ticker, `useReducedMotion`, a reveal-once helper.
5. Content: generate `src/content/profile.ts` from CONTENT.md with citation IDs, keeping every `TODO(michal)` visible in dev.
6. Shell: layout, `Section`, `Button` contract, the event bus, `track()`, and stub components for every section (headings and real copy only). Build the `/progress` page and `progress/lead.json`. Then update every `.claude/agents/*.md`: add `progress/<name>.json` to its owned paths, plus the rule "update it after every task; never leave the shared dev server broken; never start a second server". In `qa-verifier.md`, change "during Days 2–4" to "during the parallel build".
7. **Design checkpoint (Michał decides):** use Emil's `prototype` skill to build a `/lab` route with switchable variants: hero layout A/B × accent Signal/Iris/Ember × the 3 headline options. Screenshot them with Playwright MCP at 1440 and 375 widths. Michał picks; record the choice in DESIGN.md and delete `/lab`.
8. Run `/impeccable init` (it extends PRODUCT.md) and `/impeccable shape` for the home page.
9. Push → Vercel preview deploy works. CI skeleton (typecheck + lint + build) is green.

### Day 1 afternoon → Day 2: parallel build
See §7. Each teammate works through its tasks in this order: build, then verify with Playwright MCP screenshots, then `review-animations` (Emil), then fixes. Every task is checked against the acceptance criteria in §4 and §5. The lead merges and resolves cross-cutting issues daily, and runs `npm run build` at the end of each day.

### Day 2 evening: integration and first polish pass (lead + qa-verifier)
1. Full-page walkthrough with Playwright MCP at 375, 768 and 1440 widths, plus reduced motion.
2. `/impeccable critique` on home and one case study; fix the top issues.
3. Emil: `review-animations` → `improve-animations` → `remove-animations` (be ruthless) → `choreograph` the hero and the Work reveal → `break-ui` (long names, missing data, no JS).

### Day 3: final polish, harden, launch
**Morning:** `/impeccable polish`, then `/impeccable adapt` (mobile pass), then `/impeccable clarify` (copy; never change facts). Finish with `/impeccable document` and Emil's `learn-taste` to update DESIGN.md.

**Afternoon: harden and launch**
1. Performance: `/impeccable optimize`, Emil `animation-performance`, image sizes, lazy-load Cal.com, check bundle size (home JS ≤ ~200 KB gzipped *(start)*).
2. `/impeccable harden` (errors, empty states, overflow, contact-form failure and offline submit).
3. SEO: metadata, per-route OG images, sitemap, robots, JSON-LD `Person` (name, url, sameAs GitHub/LinkedIn, alumniOf, jobTitle "Full Stack Developer").
4. Analytics: Vercel Web Analytics + Speed Insights; events `cv_download`, `email_copied`, `cal_opened`, `contact_sent`, `contact_intent`, `case_study_75`. (Check whether your Vercel plan includes custom events; if not, use a free Umami Cloud account for events.)
5. Domain: add the apex + www in Vercel (www → apex redirect); verify the domain in Resend (SPF/DKIM) and send from `hello@<domain>`.
6. Real-device check (an iPhone, an Android, a slow laptop). Once all gates in §8 are green, promote to production.

### After launch
Finish the remaining content TODOs and update your LinkedIn and GitHub profile links to the new domain. Then do the deferred items: Writing and the first post, the Figma review loop, and the §10 stretch items.

---

## 7. Agent team

### Roster and ownership

| Teammate (agent type in `.claude/agents/`) | Model | Owns (may edit) | Delivers |
|---|---|---|---|
| **lead** (main session) | opus | `src/app/layout.tsx`, `page.tsx`, `globals.css`, `not-found.tsx`, `progress/` page, `components/ui/*` (except `ui/ripple/`), `lib/motion/*`, `lib/events.ts`, `lib/analytics.ts`, `lib/progress.ts`, `lib/utils.ts`, `content/profile.ts`, `scripts/`, `next.config.ts`, `package.json`, the spec docs (`CONTENT.md`, `DESIGN.md`, `PLAN.md`, `NOTES.md`, …), `.claude/agents/` | Contracts, integration, daily build, decisions, pushes (with Michał's OK) |
| **hero-motion** | opus | `components/nav/`, `hero/`, `preloader/` | §4.1, nav, hero + git-log card + row preview, intro |
| **ripple-grid** | opus | `components/activity/`, `components/ui/ripple/`, `lib/github/` (contributions **and** latest commits), `content/github-snapshot.json` | §4.2, §4.3, GitHub data layer |
| **case-studies** | sonnet | `app/work/` (except OG image files), `components/work/` (except the two projects-more files), `components/case-study/`, `diagrams/meterflow*`, `diagrams/hardware-hub*`, `content/projects/{meterflow,hardware-hub}.*`; post-launch: `app/writing/`, `components/writing/`, `content/posts/` | Bento, case-study template, MeterFlow + Hardware Hub studies, §4.4 transition |
| **projects-more** | sonnet | `diagrams/autostyler*`, `diagrams/easydev*`, `content/projects/{autostyler,easydev}.*`, `components/work/project-card-small.tsx`, `components/work/more-projects.tsx`, `sections/experience.tsx`, `sections/about.tsx` | AutoStyler++ + EasyDev studies, Ile zostaje card, More projects, Experience, About |
| **contact** | sonnet | `app/api/`, `components/contact/`, `components/command-palette/` | §4.5 (intent slider), Contact, ⌘K |
| **visuals** | sonnet | `public/projects/**` (except `hardware-hub/`, `easydev/`), `components/media/**`, every `opengraph-image.*` / `twitter-image.*` under `src/app/`, `~/dev/_captures/` (outside the repo) | §5.1, §5.2: captures, contact sheet, media components, OG images |
| **cursor** (Day 1 split) | sonnet | `components/cursor/` | §5 Global: cursor follower |
| **captures-local** (Day 1 split) | sonnet | `public/projects/hardware-hub/**`, `public/projects/easydev/**`, `~/dev/_captures/{hardware-hub,easydev}/` | Local-run captures + their contact sheet |
| **site-meta** (Day 1 split) | sonnet | `components/footer/`, `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts`, `app/icon.*`, `app/apple-icon.*` | Footer badge + last-deployed, sitemap, robots, icons |
| **qa-verifier** | sonnet | `tests/`, `playwright.config.ts`, `lighthouserc.json`, `.github/workflows/` | §8 gates; reports bugs to owners, **never edits their code** |

Every teammate also owns its own `progress/<name>.json`. No path is owned by two teammates; where a folder is split (`components/work/`, `diagrams/`, `content/projects/`, `app/work/`), ownership is by the file patterns above.

Rules:
- Only edit files you own. To change a shared contract (`Button`, the event bus, tokens), message **lead**.
- One shared `npm run dev` (the lead starts it). Teammates don't run `npm run build` (it clashes on `.next/`); only lead and qa-verifier do.
- Commit often with path-scoped commits (`git add <your paths>`); never `git add -A`.
- `package.json` dependency changes go through the lead (message the lead the package name and the reason).
- After every task, update your `progress/<name>.json` and check that the page still renders in the shared dev server. A broken preview is the top-priority fix.

### How to run it

**Option A (recommended): an agent team.** `.claude/settings.json` in this kit already sets `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`. Agent teams are experimental: they use more tokens, resuming a session doesn't bring in-process teammates back, and task status can lag. Start 3–7 teammates. If you hit usage limits, merge projects-more into case-studies. For split panes, run `claude` inside tmux or iTerm2 with `"teammateMode": "auto"` in `~/.claude/settings.json`.

**Option B (fallback): parallel worktree sessions.** Run one terminal per workstream: `claude --worktree hero-motion`, `claude --worktree ripple-grid`, and so on. Each session starts with "You are the `<name>` workstream; read `.claude/agents/<name>.md` and PLAN.md §4–§5." Each opens a PR, and the lead session merges. `.worktreeinclude` copies `.env.local` into each worktree.

### Kickoff prompts (paste into Claude Code)

**Day 1 (lead, start in plan mode with Shift+Tab):**
```
Read CLAUDE.md, PLAN.md (§0, §3, §6 Day 1), DESIGN.md, PRODUCT.md and CONTENT.md.
Plan Day 1 step by step, then execute it. Use the emil-design-eng and gsap-react skills for the
motion infrastructure, and taste-skill + /impeccable shape for the shell. Generate
src/content/profile.ts from CONTENT.md with citation IDs and NO new facts. Start the shared dev
server right after scaffolding, give me its URL, and build /progress early (§3). Build the /lab design
checkpoint, screenshot it with the Playwright MCP at 1440 and 375, and stop for my choice before step 8.
```

**Day 1 afternoon (lead, after the foundations are merged and green):**
```
Create an agent team. Spawn five teammates using the agent types hero-motion, ripple-grid,
case-studies, contact and qa-verifier from .claude/agents, with exactly those names.
Turn PLAN.md §4 and §5 into tasks with acceptance criteria and dependencies, assigned by the
ownership table in §7 (5–6 tasks per teammate). Before implementing, each teammate sends you
a short plan. Review it against the ownership rules and acceptance criteria. Don't implement
teammate tasks yourself. Every teammate updates its progress/<name>.json after each task and
must never leave the shared dev server broken. Merge, run `npm run build` at the end of each day,
ask me before each milestone push to GitHub, and keep a running list of cross-cutting issues in NOTES.md.
```

**Day 2 evening (lead):**
```
Run the Day 2 evening integration and polish steps from PLAN.md §6 in order. For each step, show me the
top 5 findings before fixing. Never change facts from CONTENT.md; copy edits only.
```

**Day 3 (lead):**
```
Run Day 3 from PLAN.md §6. Stop and ask me before: buying or attaching the domain, adding DNS
records, and promoting to production.
```

---

## 8. Quality gates (CI: `.github/workflows/ci.yml`)

On every PR:
1. `npm ci` → `typecheck` → `lint` → `check:content` → `build`
2. Playwright against `next start`:
   - `smoke.spec`: every route returns 200, no console errors, title and description present
   - `a11y.spec`: axe on every page, zero serious or critical issues
   - `reduced-motion.spec`: `reducedMotion: 'reduce'` → no Lenis class, no intro, the grid click produces no wave transforms
   - `ripple.spec`: a cell click animates neighbours; arrow-key navigation and the tooltip work
   - `contact.spec`: the intent slider (arrow keys, `aria-valuetext`, the fields and submit label per stop), server validation, honeypot, a submit under 3 s is rejected, the `[Intent]` subject prefix (mocked Resend), success → `checkIn()` fires
   - `cmdk.spec`: opens with ⌘K and Ctrl+K, filters, "Copy email" writes to the clipboard
   - `visual.spec`: screenshots at 375, 768 and 1440 for home and one case study (the grid is masked)
3. `npx impeccable detect src/`: fails the build on findings (exit code 2)
4. Lighthouse CI (`lighthouserc.json`) on `/` and `/work/meterflow` with the budgets from CLAUDE.md

The footer badge links to this workflow. These are the "verification gates" for the site itself.

---

## 9. Hosting notes

- **Vercel Hobby is non-commercial only.** A job-search portfolio fits. If the site starts actively marketing paid freelance services (revisit this if the Cal.com booking is used for paid work), move to Vercel Pro or deploy the same app to Cloudflare (Next.js via OpenNext). Keep the app portable: no Vercel-only APIs except Analytics, which is swappable.
- Preview deployment per PR; production deploys from `main`.
- Env vars: set them for Preview and Production in Vercel. `.env.local` is for local dev only; `.env.example` is committed with names only.
- Optional: Cloudflare Email Routing (free) so `hello@<domain>` forwards to Gmail and the site can show the nicer address.

### Cost summary
Domain about €10–15 a year · Resend (free plan: 100 emails a day), Cal.com and 21st.dev free tiers · Vercel Hobby free (or Pro if commercial).

---

## 10. Stretch (only after launch)

- The Writing section and first post (written by you)
- Figma review loop: code-to-canvas snapshots of the live pages, so you can annotate them
- **Ask-my-CV chat; needs an Anthropic API key** (with a monthly spend limit) and a rate-limit store. Cut from v1 on Day 1. The intent it keeps: answers are grounded only in CONTENT.md and the case studies (no RAG, since the whole corpus fits in the prompt), every factual sentence cites a `profile.ts` citation ID as a chip that scrolls to its source, it answers "insufficient evidence" instead of guessing, it never invents numbers, it treats user text as untrusted, and an eval set gates it in CI.
- A "Say hi" check-in button under the grid with a global counter in Upstash ("✓ × 128 today"), the full Ripples homage
- Second and third blog posts
- A `/uses` page (setup, AI coding workflow, the agents that built this site)
- A "How this site was built" case study: the agent team and its verification gates (strong for AI-engineering roles)
- Polish and Dutch language toggles (out of scope for v1)
- **Ile zostaje live demo** (Michał, Day 1: yes, after the main site is live), e.g. `ile-zostaje.mjgromek.dev`; then flip `projectCards[0].live` from a Todo to the URL

---

## 11. Michał's TODO list (only you can supply these)

**Deferred until Michał provides logins (Day 1: no logins during the build):**
- [ ] Vercel: connect `mjgromek/portfolio` (previews, production, env vars). Until then: local dev server + GitHub CI only.
- [ ] Railway: redeploy the Hardware Hub demo, then re-add its live link (profile.ts `projects["hardware-hub"].live` + the link fact).
- [ ] Any capture that needs a hosted, logged-in app.
- [ ] Domain + DNS (Day 3).

- [ ] LinkedIn URL
- [ ] General CV PDF (not an application-specific one) → `public/michal-gromek-cv.pdf`
- [ ] Portrait photo
- [x] Confirm the status line ("Open to Summer 2027 software engineering internships.")
- [ ] For each project: context, failure cases, real numbers (if any), screenshots or recordings
- [ ] Ask Codehive/EVA Meet what may be shown publicly
- [ ] Cal.com event link
- [ ] Domain choice and purchase
- [ ] Birthday (optional, for the seasonal palette)
- [ ] Day 1 checkpoint choices: hero layout, accent colour, headline
- [ ] First blog post, after launch (written by you; Claude can outline it)

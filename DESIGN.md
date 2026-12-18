# DESIGN.md

> Starting direction from the requirements interview. Day 1 finalises the tokens, and then `/impeccable document` and Emil's `learn-taste` keep this file current. Values marked *(start)* are starting points to validate with the skills and Playwright screenshots, not sacred numbers.

## Direction in one sentence

**A dark, quiet, precise canvas in Emil Kowalski's style, with a few engineered moments of delight that echo Michał's work: grids, signals, gates and citations.**

Mood words: *calm, exact, technical, warm-under-the-surface.* Not: neon, cyberpunk, glassy, playful-cartoon.

## References: what to take, what to leave

| Reference | Take | Leave |
|---|---|---|
| **Ripples check-in ripple** (designspells.com spell 271) | A grid of rounded cells. A tap sends a wave radiating from the tapped cell, with cells lifting and brightening in sequence. A counter morphs on the button ("✓ × 6"). | Mobile-app chrome |
| **GitHub Halloween graph** (Design Spells) | Seasonal palettes for the contribution grid (Halloween orange, winter frost, King's Day orange, a birthday). Small, delightful, discoverable. | GitHub's exact greens |
| **ChatGPT effort slider** (Design Spells) | A slider whose fill has a faint particle shimmer, label morph and a colour shift by level. Use it as the contact form's *intent* control (Just saying hi → Freelance project). Our version shifts only the accent's lightness and chroma, never to a second hue. | Bright saturated blue/purple |
| **Dharmesh Nayak** (dharmeshnayak.com) | Near-black canvas, a resolve-in hero headline, a floating pill nav, large-radius project cards, round icon buttons | Serif headlines (we're sans + mono), red sun glow |
| **Inkflow** (Dribbble) | A dot-matrix field as background texture; centred hero with a compact CTA row | Big 3D dot shape (too heavy); the chat bubble (no chat in v1) |
| **Nyxgate cybersecurity SaaS** (Dribbble) | Two-tone headline (white + muted grey); a monospace "● live" event feed card; a monospace keyword marquee; white-filled plus outline pill CTAs | Photo backgrounds |

## Colour *(start)*

Dark only. Neutral near-black with the faintest cool tint. Exactly one accent, used sparingly (≤ 5% of pixels): focus rings, live dots, filled grid cells, the primary hover state.

```css
--bg:          #0A0A0B;   /* page */
--surface-1:   #111113;   /* cards */
--surface-2:   #18181B;   /* raised, empty grid cells */
--border:      rgb(255 255 255 / 0.08);
--border-strong: rgb(255 255 255 / 0.14);
--text:        #EDEDED;
--text-muted:  #A1A1AA;   /* second line of the two-tone headline */
--text-faint:  #7C7C85;   /* mono labels, metadata (≈4.8:1 on --bg; was #71717A ≈4.06:1, failed AA). Not for text on --surface-2. */
--accent:      #8B8BFF;   /* Iris, chosen at the Day 1 checkpoint (2026-12-18) */
```

**Chosen on Day 1: Iris.** The candidates that were prototyped side by side in `/lab` (Signal and Ember stay defined in `globals.css` but unused; Ember sat too close to `--danger`):
- **Signal**: phosphor green `#3DDC97` ("systems healthy", pairs naturally with the contribution grid)
- **Iris**: soft violet `#8B8BFF` (Inkflow and Ripples feel, reads as "AI")
- **Ember**: warm orange-red `#FF6A3D` (Dharmesh warmth, the most distinctive)

Grid levels: five steps from `--surface-2` to `--accent`, generated in OKLCH so steps are perceptually even. Seasonal palettes swap only these five values.

Contrast: body text ≥ 7:1 and muted text ≥ 4.5:1 on `--bg`. Check with axe.

## Typography *(start)*

- **Geist Sans** for everything readable. **Geist Mono** for labels, metadata, the status line, code, the live feed and the marquee.
- Display (hero): clamp(44px, 7vw, 96px), weight 500–600, tracking −0.04em, line-height 0.95–1.0
- H2: clamp(28px, 3.5vw, 44px), tracking −0.03em
- Body: 16–17px, line-height 1.6, max 68ch
- Mono label: 11–12px, uppercase, tracking +0.08em, `--text-faint`
- Numbers in stats use `font-variant-numeric: tabular-nums`.

## Space, shape, texture *(start)*

- 4 px base grid; section padding clamp(96px, 14vh, 180px)
- Radius: cards 20–24 px, buttons fully round (pill), grid cells 3–4 px
- Borders are hairlines (`--border`); avoid heavy shadows; elevation comes from surface steps plus a 1 px inner highlight at the top edge
- Background texture: a static dot grid at 3–4% opacity, fading towards the edges with a radial mask (Inkflow). Optional faint film grain (React Bits `Noise`), ≤ 3% opacity.

## Motion system *(start; confirm with emil-design-eng)*

Tokens live in `src/lib/motion/tokens.ts` and as CSS variables.

| Token | Value | Use |
|---|---|---|
| `ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Default for anything entering or responding |
| `ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Things moving on screen from A to B |
| `ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheets, mobile menu, ⌘K |
| `dur-press` | 120 ms | Press scale (0.97) |
| `dur-fast` | 180 ms | Hover, tooltip, colour change |
| `dur-base` | 240 ms | Small enters and exits |
| `dur-panel` | 400 ms | Panels, dialogs, page fades |
| `dur-signature` | 600–900 ms | Hero resolve, ripple wave total, case study transition |

Rules:
- Exits are faster than entries (about 70% of the duration).
- Stagger children by 30–60 ms, and cap the total stagger at about 400 ms.
- Scroll-reveal once (no re-animating on scroll up). Reveal distance ≤ 16 px plus opacity, never big slides.
- Hover effects only on `(hover: hover) and (pointer: fine)`.
- Tooltips: no delay on subsequent hovers (Emil).
- Lenis: `lerp` ≈ 0.1 *(start)*, `syncTouch: false` (native touch scroll), off for reduced motion.

## Signature moments (see PLAN.md §4 for full specs)

1. **Intro and hero resolve:** a first-visit name reveal (≤ 1.2 s), then the headline resolves from mono glyphs to Geist (GSAP ScrambleText or React Bits `DecryptedText`, restyled). Returning visitors get the resolve only.
2. **Ripple contribution grid:** Michał's real GitHub contributions; clicking a cell sends a distance-staggered wave; seasonal palettes.
3. **Project → case study:** the card expands into the case-study header (View Transitions if stable in our Next version, otherwise a GSAP Flip-style transition).
4. **Contact intent slider:** a four-stop "What's this about?" slider whose shimmer fill intensifies by stop, with a morphing label and a form that adapts (fields, submit label, subject tag).
5. **Button ripples:** a soft ripple from the pointer on primary CTAs and cards (from the centre for keyboard activation).

## Components inventory

Floating pill nav (with ⌘K hint) · Hero, **Anchored layout** chosen on Day 1 (left-aligned two-tone headline with the status line above it, subline and CTAs directly below it, and a mono "~/projects · git log" card on the right aligned with that column) · Selected Work as full-width rows (2026-12-18, replaced the bento): wordmark name (real marks only: EasyDev's logo; no invented logos), the project's through-line claim, and a proof figure built in HTML (tool manifest, write-access matrix, verdict path, hook-test run), no screenshots; quiet hover, no dimming or blur of siblings; GitHub as an icon button · Hero chat greeting under the CTAs (types 2 s after the intro, then a time-aware hello; approved copy in CONTENT.md) · Git-log row preview shows wordmark + claim, not a screenshot · Contribution ripple grid with tooltip and legend · Experience timeline · About block (photo, education, languages, activities) · Writing list · Contact block (copy-email with morphing check, intent slider + adaptive form, Cal.com popup, socials, CV) · ⌘K palette · Cursor follower (desktop only) · Footer with "verified build" badge.

## Candidate React Bits / 21st components (evaluate, restyle, never use raw)

Names may differ slightly; check reactbits.dev.
- Text: `DecryptedText` / `ScrambledText` (hero resolve), `CountUp` (contribution total)
- Backgrounds: `DotGrid` (hero texture; disable its interactivity or keep it very subtle), `Noise`
- Interaction: `Magnet` (primary CTA only, subtle), `SpotlightCard` (project cards, very low intensity), `ClickSpark` (**no**: we use ripples)
- 21st.dev: command palette, timeline and animated tabs patterns, used for structure ideas only

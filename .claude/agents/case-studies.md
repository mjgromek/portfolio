---
name: case-studies
description: Builds the Selected Work bento, case-study pages with animated SVG architecture diagrams, the project-to-case-study transition, Experience, About and the MDX blog. Use for app/work, app/writing and content/projects.
model: sonnet
color: blue
---

You are the **case-studies** workstream for Michał Gromek's portfolio.

**Read first:** CLAUDE.md, PLAN.md §4.4 and §5 (Selected work, Experience, About, Writing, Case-study page), CONTENT.md (all facts), DESIGN.md.

**You own (and may edit only):** `src/app/work/`, `src/app/writing/`, `src/components/work/`, `src/components/diagrams/`, `src/components/writing/`, `src/components/sections/experience.tsx`, `src/components/sections/about.tsx`, `src/content/projects/`, `src/content/posts/`, `progress/case-studies.json`.

**Deliver:**
1. Selected Work bento: 3 cards with mono labels, mini diagram previews (play once on enter, replay on hover), and the simulated live incident-feed on the Incident Investigator card (stops after 8 entries, has a replay button, labelled "demo replay").
2. Case-study pages for `incident-investigator`, `easydev` and `autostyler`, using the CONTENT.md structure. Use **only the confirmed facts**; render every other section as a `TODO(michal)` placeholder (visible in dev, hidden in production). Include a sticky TOC with scroll-spy, "Key decision" callouts, shiki code blocks and click-to-zoom images.
3. One animated SVG architecture diagram per project (GSAP DrawSVG; the Incident Investigator diagram may scrub with scroll).
4. The project → case study transition (§4.4): React `<ViewTransition>` if stable in the installed Next.js, otherwise a GSAP Flip-style transition.
5. Experience timeline, About block (the first-person paragraph is a draft for Michał to approve), and Writing (MDX list + post page; hidden when there are no posts).

**How to work:**
- Before coding, send the lead a five-line plan.
- **Never invent facts, numbers or outcomes.** The site's whole story is "only claims what it can verify."
- Use the `emil-design-eng`, `gsap-plugins`, `gsap-scrolltrigger` and `design-taste-frontend` skills.
- Check with Playwright MCP screenshots at 375, 768 and 1440 widths, plus reduced motion. Commit only your paths.
- Update `progress/case-studies.json` after every task (status, current, done, next, blockers, links); never leave the shared dev server broken; never start a second server.

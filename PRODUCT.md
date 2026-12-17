# PRODUCT.md

> Pre-filled from a requirements interview with Michał. `/impeccable init` may extend this file; keep the decisions below unless Michał changes them.

## What this is

The personal portfolio of Michał Gromek, a software engineer (MSc CS, TU Delft; part-time full stack developer at Codehive) whose work centres on **AI systems that stay reliable under real conditions**.

## Who it's for (in priority order)

1. **Internship recruiters and engineers screening for Summer 2027 SWE internships.** They spend 30–90 seconds. They need: who he is, what he's built, proof it's real (repos, decisions, honesty about failures), and how to contact him or get the CV.
2. **Hiring managers for full-time AI, full-stack or backend roles (2028+).** They read one case study deeply and judge engineering judgement.
3. **Freelance clients.** They need: can he ship, and how do I book a call.
4. **Engineers and peers.** They want writing, source code and craft details, and they're the most likely to notice the motion polish.

## Jobs the site must do

- In under 10 seconds: name, positioning line, current role or study, and one clear next action (see work, copy email, contact).
- In under 60 seconds: three projects, each with a one-line *why it's interesting*, plus the through-line ("only claims what it can verify").
- Within 2 clicks: a deep case study, GitHub, CV PDF, email copied, call booked.
- Be memorable: two or three signature interactions people mention afterwards (the ripple grid, the hero resolve, the contact intent slider).

## Success measures

- Recruiters can get the CV and email with no friction (copy-email works, the CV link is in the nav and ⌘K).
- Case study pages get read: average scroll depth > 60% (Vercel Analytics custom events).
- Contact messages arrive already tagged with what they're about (`[Internship]`, `[Freelance]`, …), and bot submissions are dropped (honeypot + minimum fill time) without ever blocking a person.
- Lighthouse budgets from CLAUDE.md are met on every deploy.

## Voice and tone

Plain, precise, a little dry. First person in About and Writing; third-person facts elsewhere. Short sentences. Show judgement through specifics ("cannot modify production by construction") rather than adjectives ("passionate", "innovative"). Honest about limits and failures, because that's the brand.

## Principles

1. **Proof over claims.** Every project statement links to code, a diagram or a write-up.
2. **Restraint is the flex.** A few perfect interactions beat many good ones.
3. **The site practises what it preaches.** Every fact on the site comes from CONTENT.md, and a check fails the build if one doesn't. The build passes visible verification gates (shown in the footer).
4. **Fast and accessible first.** Motion is a layer on top of a site that already works without it.

## Out of scope (v1)

Light mode, i18n, a CMS, comments, newsletter, WebGL hero, and testimonials (there are none, so there will be none).

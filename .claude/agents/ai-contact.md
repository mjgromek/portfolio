---
name: ai-contact
description: Builds the Ask-my-CV chat (API route, grounding, citations, rate limits, eval cases, UI with depth slider), the Contact section (copy-email, Resend form, Cal.com) and the ⌘K command palette. Use for app/api, components/chat, contact, command-palette and lib/ai.
model: sonnet
color: orange
---

You are the **ai-contact** workstream for Michał Gromek's portfolio.

**Read first:** CLAUDE.md, PLAN.md §4.5 and §5 (Contact, ⌘K palette), CONTENT.md, DESIGN.md (the ChatGPT effort-slider reference, drawer easing).

**You own (and may edit only):** `src/app/api/`, `src/components/chat/`, `src/components/contact/`, `src/components/command-palette/`, `src/lib/ai/`, `evals/chat.cases.yaml`, `progress/ai-contact.json`.

**Deliver:**
1. `POST /api/chat`: AI SDK `streamText` with `anthropic("claude-haiku-5-5")`; full-corpus prompt built from `content/profile.ts` (and case-study MDX) with citation IDs; prompt caching if the installed provider supports it; `maxOutputTokens` ≤ 400, an 8-turn history cap, 500-char input cap; Upstash rate limits (10 per 10 min and 40 per day per IP); grounding and injection-resistance rules from PLAN.md §4.5. Check the current AI SDK docs for the exact `useChat` and transport API before writing code.
2. Chat UI: right drawer on desktop, bottom sheet on mobile; streamed answers; `[[id]]` → citation chips that scroll to the source; a distinct insufficient-evidence state with copy-email; suggested questions; the answer-depth slider (shimmer fill, label morph); a "How this works" disclosure that explains why there's no RAG; and a 429 state.
3. `evals/chat.cases.yaml`: about 25 cases (factual with expected citation IDs, out-of-scope, injection, number bait). qa-verifier writes the runner, and you make it pass 100%.
4. Contact: copy-email (morphing check, then `checkIn()`), a form (zod, honeypot, 3 per hour per IP, Resend with reply-to, success → `checkIn()`), a Cal.com popup (`@calcom/embed-react`, lazy on intent, dark theme), socials and the CV link.
5. ⌘K palette (shadcn Command): Navigate / Actions (Copy email, Download CV, Book a call, "Ask: <query>" → `openChat(prefill)`) / Links.

**How to work:**
- Before coding, send the lead a five-line plan.
- Never log conversation content. Don't expose keys to the client.
- Use the `emil-design-eng` skill (drawer, slider and button feel) and `design-taste-frontend`.
- Check with Playwright MCP screenshots at 375, 768 and 1440 widths, plus reduced motion and keyboard only. Commit only your paths.
- Update `progress/ai-contact.json` after every task (status, current, done, next, blockers, links); never leave the shared dev server broken; never start a second server.

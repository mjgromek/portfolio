# CONTENT.md: the single source of facts

Everything below is taken from Michał's CV (December 2026). Claude: **do not add facts that aren't here.** Anything marked `TODO(michal)` must be supplied by Michał. Until then, render a visible placeholder in dev and hide that element in production.

Michał: edit this file freely. It's the one place to change what the site says about you.

---

## Identity

- **Name:** Michał Gromek (keep the ł in the UI; use `michal` in URLs and slugs)
- **Positioning line:** Software engineer building AI systems that stay reliable under real conditions.
- **Location:** Delft, the Netherlands
- **Email:** michaljakubgromek@gmail.com
- **Phone:** do not publish
- **GitHub:** https://github.com/mjgromek
- **LinkedIn:** https://www.linkedin.com/in/micha%C5%82-gromek-8bb8a3281/ (Michał, 2026-12-18)
- **Status line:** Open to Summer 2027 software engineering internships. (Not shown in the hero: Michał, Day 1. Used only as a sentence in Contact.)
- **Résumé PDF:** `public/michal-gromek-cv.pdf`: the public version (no phone), meant to be downloadable (confirmed by Michał on Day 1).
- **Birthday (month and day only):** 05-26. Used only to switch the contribution grid to its birthday palette; never shown as text. The year is deliberately not recorded here.
- **Photo:** `public/images/michal.jpg` (supplied by Michał on Day 1); avatar: `public/images/avatar.jpg`

## Hero copy (option 1 chosen at the Day 1 checkpoint)

1. **Chosen.** Two-tone: **"Software engineer."** / *muted:* "Building AI systems that stay reliable."
2. **"I build AI systems that stay reliable under real conditions."**
3. **"Systems that don't make claims they can't back up."** / *muted:* "Software engineer · MSc CS, TU Delft"

Sub-line: *MSc Computer Science at TU Delft. Part-time full stack developer at Codehive, building production Python services on PostgreSQL and Azure.*

## Profile (About section source)

MSc Computer Science student at TU Delft, graduating in 2028, focused on distributed systems and data management. Works part-time as a full stack developer, building production Python services on PostgreSQL and Azure, with external API integrations and document-processing pipelines. His projects are about systems that only claim what they can verify: an energy-metering pipeline that AI agents can query but never change, an LLM code reviewer gated by deterministic checks, and verification gates that stop AI-generated code from being accepted unchecked.

**About paragraph, first person (approved by Michał, 2026-12-18; shown in the About section):**

I'm an MSc Computer Science student at TU Delft, graduating in 2028, focused on distributed systems and data management. I work part-time as a full stack developer, building production Python services on PostgreSQL and Azure, with external API integrations and document-processing pipelines. My projects are about systems that only claim what they can verify: an energy-metering pipeline that AI agents can query but never change, an LLM code reviewer gated by deterministic checks, and verification gates that stop AI-generated code from being accepted unchecked.

## Experience

### Codehive, placed at EVA Meet: Full Stack Developer (part-time)
- **Dates:** Nov 2026 – present
- Building production software for an energy metering company that collects consumption data for large industrial consumers.
- Integrated external contract and metering-company APIs (Offorte, EDSN) into the company's ordering platform.
- Built a tool that automates customer onboarding: contract PDF extraction with data redaction, drafted emails via the Microsoft Graph API, reply tracking and reminders.
- **Stack:** Python, FastAPI, PostgreSQL, React, Azure, AI coding agents
- ⚠️ No screenshots, client data or internal details beyond the above. TODO(michal): confirm with Codehive/EVA Meet what may be shown publicly.

### Albert Heijn and Lidl: Store Employee (part-time)
- **Dates:** 2024 – 2026
- Self-funded his studies alongside full-time study for two years.

## Education

### Delft University of Technology: MSc Computer Science
- **Dates:** Sept 2026 – 2028 (expected)
- Current coursework: Development and Operation of Distributed Applications (CS4295), Web-scale Data Management (CS4525), Elements of Statistical Learning (DSAIT4020)

### Vrije Universiteit Amsterdam: BSc Computer Science
- **Dates:** 2023 – 2026
- Bachelor thesis graded 9.0 / 10 (AutoStyler++)
- Selected grades: Computer Programming 9.5, Information Retrieval 8.5, Data Analytics and Privacy 8.5, Software Design 8.0, Data Structures and Algorithms 8.0

## Projects

Each case study uses this structure: **Problem → Constraints → Architecture (animated diagram) → Key decisions → What broke / limits → Outcome → Stack → Links.**
Only the bullets below are confirmed facts. Bullets quoted from a repo are **verbatim** from its README or ADRs (lineup decided by Michał on Day 1; facts added 2026-12-18). Every other section is `TODO(michal)` until he writes or approves it.

### Case study 1. MeterFlow
- **Slug:** `meterflow`
- **Repo:** https://github.com/mjgromek/meterflow
- **Stack:** C#, .NET 11, ASP.NET Core minimal API, SQLite, EF Core, Parquet, DuckDB, MCP server, React + TypeScript, Vite, xUnit, Docker, GitHub Actions
- **One-liner:** An energy-metering pipeline in C# on .NET 11.
- **What it is (README):**
  - Simulated meters send a reading every 5 minutes; the API validates and queues them, a background service stores them in SQLite, and the data is served as 15-minute consumption over REST, exported to Parquet, and exposed to AI agents through a read-only MCP server and a React dashboard.
  - All data is synthetic.
- **Key decisions (README, ADR-0017):**
  - An AI agent should answer questions such as "which meter had the most gaps yesterday?" without access to the database and without being able to change data. *(source: ADR-0017)*
  - It exposes three read-only tools: `list_meters`, `get_consumption(ean, from, to)` and `find_gaps(from, to)`. *(source: ADR-0017)*
  - Rejected: MCP tools reading SQLite directly (a second data path that can drift); write tools (an agent should not create or delete readings); one generic "query" tool (agents choose better between specific, well-described tools). *(source: ADR-0017)*
  - Dependencies point inward: Domain references nothing.
- **Diagram idea:** Simulator → API → bounded channel → background processor → SQLite; reads fan out to REST (15-min quarters), Parquet export, the React dashboard and a read-only MCP server (write tools bounce off).
- TODO(michal): problem context, what broke, screenshots (dashboard needs the .NET 11 SDK)

### Case study 2. Hardware Hub
- **Slug:** `hardware-hub`
- **Repo:** https://github.com/mjgromek/AI_Native_Hardware_Hub
- **Live demo:** offline (the Railway app returns 404). Redeploying needs Michał's Railway login, which is deferred. Don't link it while it's down; captures come from a local run.
- **Stack:** FastAPI, Vue 3, SQLite, Railway, Gemini, Claude Code
- **One-liner:** AI-assisted equipment management, rental, and maintenance platform
- **Context (Michał, Day 1):** An internal equipment-management tool for a booking platform's employees. Don't name the company on the site; link the repo as it is.
- **Key decisions (README):**
  - **whoever writes the tests never writes the code.** `test-author` can only touch `tests/`, the implementer can only touch `app/`, and the review agents have no write access at all. Without that split, one context writes a test and then quietly softens it to pass.
  - the model emits a filter, not an answer. It cannot hallucinate inventory, and the layer is unit testable against a mocked model.
  - the auditor proposes and never disposes. A model that writes state can be argued into writing state.
  - the claim is one conditional `UPDATE` whose rowcount *is* the decision. A guard that reads then decides cannot win a race.
  - Announced degradation: every response is labelled `semantic` or `keyword`
- **What broke (README):**
  - `/security-review` found a full admin takeover. SQLite recycles row ids, sessions named the row id, so a deleted admin's cookie could revive as a new account. **91 passing tests did not see it.**
  - Found by `/security-review`, not by TDD, because **TDD verifies the behaviours you thought to demand.**
- **Outcome (README):**
  - **198 tests**
  - Five phases. Each one is a branch, a red test commit, a green commit, a deploy, and a review gate before merging.
  - 20 architectural decisions. Six carry dated amendments, appended rather than rewritten
  - `AI_LOG.md` has an entry for every commit, enforced by a pre-commit hook, and seven long-form corrections indexed at the top.
- **Diagram idea:** Natural-language query → model emits a schema-validated filter (never an answer) → SQLite returns rows; the auditor proposes findings, a human disposes; separate lanes for test-author, implementer and read-only reviewers.
- TODO(michal): problem context

### Case study 3. AutoStyler++: LLM Code Review in a Live Course
- **Slug:** `autostyler`
- **Repo:** https://github.com/mjgromek/AutoStyler_CodeGrade_AutoGrader
- **Context:** Bachelor thesis, graded 9.0. Supervisor: Thilo Kielmann.
- **One-liner:** Deployed into CodeGrade, the platform a first-year C++ course already used, giving students style feedback in under a minute.
- **Key decisions (confirmed):**
  - Deterministic checks gate the LLM layer, so the same submission always produces the same verdict.
  - Validated against human graders, including the cases where the system disagreed with them.
- **Diagram idea:** a student submission goes through deterministic checks, then the LLM layer, then a verdict, with a side-by-side comparison against human graders.
- TODO(michal): student numbers (only if real), agreement stats (only if real), screenshots

### Case study 4. EasyDev: Verification Gates for AI Coding Agents
- **Slug:** `easydev`
- **Repo:** https://github.com/mjgromek/easydev-agentic-pipeline (open source, MIT)
- **One-liner:** A pipeline in which generated code cannot be accepted on its author's say-so: every change passes deterministic gates in version control first.
- **Key decisions (confirmed):** Published the defects it exposed in itself rather than only its successes.
- **More facts (README):**
  - A bounded-autonomy engineering pipeline for Claude Code.
  - The result is intentionally small: **4 agents, 8 skills, 4 deterministic hooks, and an explicit autonomy policy**.
  - A reviewer that can silently repair the code can also make its own verdict appear correct. EasyDev keeps the checker read-only so its job stays simple: **observe, measure, report**.
  - A command can exit `0` and still fail to produce the intended state. EasyDev checks the postcondition when the result matters.
  - The four hooks are covered by **28 fail-on-purpose cases** in `./hooks/test/run-hook-tests.sh`. (Michał, 2026-12-18: the script runs 28 and ends "28 passed, 0 failed"; the repo README's "19" is out of date.)
  - Nineteen findings against the pipeline itself are recorded in `docs/RUN-001-FINDINGS.md`, several of them fixed here; the rest carry an urgency condition in `.agent/BACKLOG.md`.
  - The pipeline is therefore evidenced, not production-proven.
- **Test run:** `warsaw-air-pipeline-test` (https://github.com/mjgromek/warsaw-air-pipeline-test) is EasyDev's test run, folded into this case study rather than shown as its own project. Its objective:
  - One desktop page showing current air quality for all 18 Warsaw districts, so someone deciding whether to cycle can see the air where they actually ride, not a single number for the whole city. *(source: warsaw-air-pipeline-test PROJECT.md)*
- **Diagram idea:** an AI-generated change passes gate 1 → gate 2 → gate 3 (each lights green or red), and only then is it merged. One change fails a gate on scroll.
- TODO(michal): numbers beyond the README's, screenshots or a terminal recording of a run

### Card. Ile zostaje
- **Slug:** `ile-zostaje`
- **Repo:** https://github.com/mjgromek/ile-zostaje (open source, MIT)
- **Stack:** TypeScript, Vite, React
- **One-liner:** **Ile zostaje** ("what's left") is a salary calculator for young people and students in Poland.
- **Facts (README, English section):**
  - Your data never leaves the browser — no backend, no account, no analytics; entries live in `localStorage` and the interface says so.
  - Every rate carries a cited official source with an effective date, and a rate that cannot be cited does not ship.
  - The tax year is data, not code: a rule buried in an `if` branch is treated as a defect.
  - The inverse is searched through the same engine rather than approximated by a multiplier, and because net is not monotone in gross, where several gross figures yield the entered net the app shows the lowest and says so on screen.
  - The app refuses to invent an hours-per-month constant — Poland has no fixed one
  - The result is an estimate, not tax advice.
- **Live demo:** after the main site launches (PLAN.md §10).

### More projects. Cloud Incident Investigator
- **Placement (Michał, Day 1):** one line under "More projects" (it's still on his CV). Not a case study and not in the hero.
- **Slug:** `incident-investigator`
- **Repo:** https://github.com/mjgromek/GCP_AI_Incident_Investigator
- **Stack:** Python, containers, serverless deployment, LLM agent (Google Cloud)
- **One-liner:** An agent that diagnoses a failing distributed service from logs, time-series metrics and deployment history, and attaches a citation to every claim it makes.
- **Key decisions (confirmed):**
  - Cannot modify production by construction: its identity holds no permissions that mutate, and the transport layer rejects any request that is not a read.
  - The system is allowed to answer "insufficient evidence", and any change that removes that outcome counts as a regression.
- **Diagram idea:** logs, metrics and deploy history flow into the agent; a read-only gate (mutations bounce off); then an answer with citation chips, or "insufficient evidence".
- **Hero/feature card idea:** a "live" incident-log feed in monospace (simulated, clearly labelled as a demo).
- TODO(michal): problem context, eval approach, failure cases, results, screenshots or demo recording

### Through-line (use in section intros, not as a slogan)
Every project shares one idea: **a system should only claim what it can verify.** Ile zostaje cites an official source for every rate. In Hardware Hub, whoever writes the tests never writes the code. MeterFlow gives AI agents a read-only MCP server and no write path. EasyDev won't accept code without passing gates. AutoStyler gates the LLM with deterministic checks.

### Home section headings (drafted by Claude from the facts above; approved by Michał on 2026-12-18)
Each heading is a claim, not a label, and reuses wording that already appears in this file. There are no section numbers or eyebrows.
- Work: "A system should only claim what it can verify." The rest of the through-line is the intro under it.
- Activity: the live GitHub total, "N contributions in the last year" (data, not copy).
- Experience: "Building production Python services on PostgreSQL and Azure."
- About: "Focused on distributed systems and data management."
- Contact: "Open to Summer 2027 software engineering internships." (the status line, used as the heading)

### Hero greeting (drafted by Claude; approved by Michał on 2026-12-18)
A chat-style message under the hero buttons. The opening follows the visitor's local time.
- Morning (05:00–11:59): "Good morning!"
- Afternoon (12:00–17:59): "Good afternoon!"
- Evening (18:00–04:59): "Good evening!"
- Message: "I'm Michał, an MSc CS student at TU Delft. Have a look around, and say hi below."
- Sender: "mjgromek" (GitHub handle), with the portrait.

### Hero git-log one-liners (copy in conventional-commit style, not real commits; the SHA and date beside each are real)
- MeterFlow: `feat(mcp): read-only tools for AI agents`
- Hardware Hub: `test: the test author never writes code`
- AutoStyler++: `feat: deterministic checks gate the LLM`
- EasyDev: `feat(hooks): refuse feat: without a test: first`
- Ile zostaje: `feat: every rate cites an official source`

## Skills

- **Languages:** Python (primary), SQL, TypeScript and JavaScript; Java and C++ from coursework
- **Backend & cloud:** FastAPI, REST APIs, PostgreSQL and data modelling, Docker, CI/CD, Linux, Git, Azure, Google Cloud; coursework in distributed applications and web-scale data management
- **AI:** LLM APIs, agents and tool use, retrieval and embeddings, evaluation; daily work with AI coding agents
- **Certifications:** CS50 Introduction to Programming with Python (Harvard), SQL for Data Analysts

Display these as plain grouped lists or tags. Never as progress bars or percentages.

## Languages (spoken)

Polish (native) · English (fluent, full degree taught in English) · German (B2) · Spanish (B2) · Dutch (basic, learning)

## Activities

- **Model United Nations:** organised a 50-participant conference in Lublin, Poland; attended the conference at UN Headquarters in New York.
- **Student society:** board member of the Polish student society at TU Delft (external relations and partnerships).

## Writing (blog)

After launch (not needed for v1): one post, written by Michał. Claude may outline it but must not ghost-write it.
Seed ideas:
1. "Why my incident agent is allowed to say 'insufficient evidence'"
2. "Gating an LLM with boring deterministic checks"

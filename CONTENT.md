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
- **LinkedIn:** TODO(michal): profile URL
- **Status line:** Open to Summer 2027 software engineering internships.
- **Résumé PDF:** TODO(michal): provide a *general* CV PDF. The current one is tailored to a specific application and shouldn't be the public download.
- **Photo:** TODO(michal): portrait, at least 1600 px on the long side, neutral or dark background works best

## Hero copy (options; pick one in the Day 1 checkpoint)

1. Two-tone: **"Software engineer."** / *muted:* "Building AI systems that stay reliable."
2. **"I build AI systems that stay reliable under real conditions."**
3. **"Systems that don't make claims they can't back up."** / *muted:* "Software engineer · MSc CS, TU Delft"

Sub-line: *MSc Computer Science at TU Delft. Part-time full stack developer at Codehive, building production Python services on PostgreSQL and Azure.*

## Profile (About section source)

MSc Computer Science student at TU Delft, graduating in 2028, focused on distributed systems and data management. Works part-time as a full stack developer, building production Python services on PostgreSQL and Azure, with external API integrations and document-processing pipelines. His projects are about systems that stay reliable under real conditions: an agent that diagnoses failing distributed services from logs and metrics, and verification gates that stop AI-generated code from being accepted unchecked.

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

## Projects (case studies)

Each case study uses this structure: **Problem → Constraints → Architecture (animated diagram) → Key decisions → What broke / limits → Outcome → Stack → Links.**
Only the bullets below are confirmed facts. Every other section is `TODO(michal)` until he writes or approves it.

### 1. Cloud Incident Investigator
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

### 2. EasyDev: Verification Gates for AI Coding Agents
- **Slug:** `easydev`
- **Repo:** https://github.com/mjgromek/easydev-agentic-pipeline (open source, MIT)
- **One-liner:** A pipeline in which generated code cannot be accepted on its author's say-so: every change passes deterministic gates in version control first.
- **Key decisions (confirmed):** Published the defects it exposed in itself rather than only its successes.
- **Diagram idea:** an AI-generated change passes gate 1 → gate 2 → gate 3 (each lights green or red), and only then is it merged. One change fails a gate on scroll.
- TODO(michal): which gates exist, the defects found, numbers if any, screenshots

### 3. AutoStyler++: LLM Code Review in a Live Course
- **Slug:** `autostyler`
- **Repo:** https://github.com/mjgromek/AutoStyler_CodeGrade_AutoGrader
- **Context:** Bachelor thesis, graded 9.0. Supervisor: Thilo Kielmann.
- **One-liner:** Deployed into CodeGrade, the platform a first-year C++ course already used, giving students style feedback in under a minute.
- **Key decisions (confirmed):**
  - Deterministic checks gate the LLM layer, so the same submission always produces the same verdict.
  - Validated against human graders, including the cases where the system disagreed with them.
- **Diagram idea:** a student submission goes through deterministic checks, then the LLM layer, then a verdict, with a side-by-side comparison against human graders.
- TODO(michal): student numbers (only if real), agreement stats (only if real), screenshots

### Through-line (use in section intros, not as a slogan)
All three projects share one idea: **a system should only claim what it can verify.** The incident agent cites evidence or says it doesn't know. EasyDev won't accept code without passing gates. AutoStyler gates the LLM with deterministic checks.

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
3. "How this site's AI chat cites its sources, and why it doesn't use RAG"

/**
 * Typed facts about Michał, transcribed from CONTENT.md (the single source of truth).
 *
 * Rules (CLAUDE.md non-negotiable #1):
 * - Nothing here may go beyond CONTENT.md. Wording is kept verbatim wherever it's prose.
 * - Every fact block has a stable citation ID (kept as anchors; the post-launch chat in PLAN.md §10 would cite them).
 * - Every `TODO(michal)` in CONTENT.md is a `Todo` value, so the UI can't print it as a fact.
 *   Render it with <Todo> (visible in dev/preview, hidden in production).
 * If CONTENT.md changes, change this file to match, and nothing else.
 */

// ── types ────────────────────────────────────────────────────────────────────

export type CitationId = `${"id" | "exp" | "edu" | "proj" | "skill" | "lang" | "act"}.${string}`;

/** A confirmed fact with a stable ID. */
export type Fact = { id: CitationId; text: string };

/** Mirrors "TODO(michal): …" in CONTENT.md. */
export type Todo = { todo: string };

export type Maybe<T> = T | Todo;

export const isTodo = (v: unknown): v is Todo =>
  typeof v === "object" && v !== null && "todo" in v && typeof (v as Todo).todo === "string";

export type SectionId = "top" | "work" | "activity" | "experience" | "about" | "writing" | "contact";
/** Projects with a case study at /work/<slug>. */
export type ProjectSlug = "meterflow" | "hardware-hub" | "autostyler" | "easydev";
export type CaseSection =
  | "problem"
  | "constraints"
  | "architecture"
  | "decisions"
  | "limits"
  | "outcome"
  | "stack"
  | "links";

/** line2 renders muted (the two-tone headline). */
export type HeroCopy = { id: 1 | 2 | 3; line1: string; line2?: string };

export interface Profile {
  name: "Michał Gromek";
  /** Use in URLs and slugs (no ł). */
  slug: "michal";
  positioning: Fact;
  location: Fact;
  email: Fact;
  github: Fact;
  linkedin: Maybe<string>;
  cv: Maybe<{ href: string }>;
  photo: Maybe<{ src: string; alt: string }>;
  status: Fact;
  heroOptions: readonly [HeroCopy, HeroCopy, HeroCopy];
  subline: Fact;
  /** Third-person summary (meta descriptions, OG, ⌘K). */
  summary: Fact;
  /** The About paragraph, first person (approved by Michał). */
  about: Fact;
  /** Use in section intros, not as a slogan. */
  throughLine: Fact;
  /** Home section headings (claims, not labels). Copy recorded in CONTENT.md; checked verbatim. */
  sectionHeadings: { work: string; experience: string; about: string; contact: string };
  /** Hero chat greeting: the opening follows the visitor's local time (CONTENT.md, approved). */
  greeting: { sender: string; morning: string; afternoon: string; evening: string; message: string };
}

export interface Experience {
  id: CitationId;
  org: string;
  placement?: string;
  role: string;
  employment: "part-time";
  start: string;
  end: string | "present";
  bullets: Fact[];
  stack?: string[];
  /** Disclosure limits that must be respected when presenting this role. */
  constraints?: string[];
  todos?: Todo[];
}

export interface Education {
  id: CitationId;
  school: string;
  degree: string;
  start: string;
  end: string;
  expected?: boolean;
  highlights: Fact[];
}

export interface Project {
  slug: ProjectSlug;
  index: 1 | 2 | 3 | 4;
  title: string;
  /** Short name for labels, the hero card and the bento. */
  short: string;
  repo: string;
  /** Public live demo. */
  live?: string;
  license?: "MIT";
  openSource?: boolean;
  stack: string[];
  oneLiner: Fact;
  /** This project's sentence of the through-line (verbatim): the Selected Work row leads with it. */
  claim: Fact;
  context?: Maybe<Fact[]>;
  decisions: Fact[];
  /** EasyDev: the test run folded into its case study. */
  testRun?: { repo: string; objective: Fact };
  /** Design brief for the animated diagram, not a fact to cite. */
  diagramIdea: string;
  /** Design brief for the bento card, not a fact to cite. */
  cardIdea?: string;
  /** Case-study sections in CONTENT.md order. Unconfirmed sections are Todo. */
  sections: Record<CaseSection, Fact[] | Todo>;
}

/** A smaller Selected Work card, without a case study. */
export interface ProjectCard {
  slug: "ile-zostaje";
  title: string;
  repo: string;
  license: "MIT";
  stack: string[];
  oneLiner: Fact;
  /** This project's sentence of the through-line (verbatim). */
  claim: Fact;
  facts: Fact[];
  live: Maybe<string>;
}

/** One line in the compact "More projects" list. */
export interface MoreProject {
  slug: "incident-investigator";
  title: string;
  repo: string;
  oneLiner: Fact;
  /** Shown only once Michał decides; until then the renderer hides it. */
  placement: Maybe<"more-projects">;
}

// ── identity ─────────────────────────────────────────────────────────────────

export const profile: Profile = {
  name: "Michał Gromek",
  slug: "michal",
  positioning: {
    id: "id.positioning",
    text: "Software engineer building AI systems that stay reliable under real conditions.",
  },
  location: { id: "id.location", text: "Delft, the Netherlands" },
  email: { id: "id.email", text: "michaljakubgromek@gmail.com" },
  github: { id: "id.github", text: "https://github.com/mjgromek" },
  linkedin: "https://www.linkedin.com/in/micha%C5%82-gromek-8bb8a3281/",
  cv: { href: "/michal-gromek-cv.pdf" },
  photo: { src: "/images/michal.jpg", alt: "Portrait of Michał Gromek" },
  status: { id: "id.status", text: "Open to Summer 2027 software engineering internships." },
  heroOptions: [
    { id: 1, line1: "Software engineer.", line2: "Building AI systems that stay reliable." },
    { id: 2, line1: "I build AI systems that stay reliable under real conditions." },
    {
      id: 3,
      line1: "Systems that don't make claims they can't back up.",
      line2: "Software engineer · MSc CS, TU Delft",
    },
  ],
  subline: {
    id: "id.subline",
    text: "MSc Computer Science at TU Delft. Part-time full stack developer at Codehive, building production Python services on PostgreSQL and Azure.",
  },
  summary: {
    id: "id.summary",
    text: "MSc Computer Science student at TU Delft, graduating in 2028, focused on distributed systems and data management. Works part-time as a full stack developer, building production Python services on PostgreSQL and Azure, with external API integrations and document-processing pipelines. His projects are about systems that only claim what they can verify: an energy-metering pipeline that AI agents can query but never change, an LLM code reviewer gated by deterministic checks, and verification gates that stop AI-generated code from being accepted unchecked.",
  },
  about: {
    id: "id.about",
    text: "I'm an MSc Computer Science student at TU Delft, graduating in 2028, focused on distributed systems and data management. I work part-time as a full stack developer, building production Python services on PostgreSQL and Azure, with external API integrations and document-processing pipelines. My projects are about systems that only claim what they can verify: an energy-metering pipeline that AI agents can query but never change, an LLM code reviewer gated by deterministic checks, and verification gates that stop AI-generated code from being accepted unchecked.",
  },
  throughLine: {
    id: "id.through-line",
    text: "Every project shares one idea: a system should only claim what it can verify. Ile zostaje cites an official source for every rate. In Hardware Hub, whoever writes the tests never writes the code. MeterFlow gives AI agents a read-only MCP server and no write path. EasyDev won't accept code without passing gates. AutoStyler gates the LLM with deterministic checks.",
  },
  sectionHeadings: {
    work: "A system should only claim what it can verify.",
    experience: "Building production Python services on PostgreSQL and Azure.",
    about: "Focused on distributed systems and data management.",
    contact: "Open to Summer 2027 software engineering internships.",
  },
  greeting: {
    sender: "mjgromek",
    morning: "Good morning!",
    afternoon: "Good afternoon!",
    evening: "Good evening!",
    message: "I'm Michał, an MSc CS student at TU Delft. Have a look around, and say hi below.",
  },
};

// ── experience ───────────────────────────────────────────────────────────────

export const experience: Experience[] = [
  {
    id: "exp.codehive",
    org: "Codehive",
    placement: "EVA Meet",
    role: "Full Stack Developer",
    employment: "part-time",
    start: "Nov 2026",
    end: "present",
    bullets: [
      {
        id: "exp.codehive.metering",
        text: "Building production software for an energy metering company that collects consumption data for large industrial consumers.",
      },
      {
        id: "exp.codehive.integrations",
        text: "Integrated external contract and metering-company APIs (Offorte, EDSN) into the company's ordering platform.",
      },
      {
        id: "exp.codehive.onboarding-tool",
        text: "Built a tool that automates customer onboarding: contract PDF extraction with data redaction, drafted emails via the Microsoft Graph API, reply tracking and reminders.",
      },
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "React", "Azure", "AI coding agents"],
    constraints: ["No screenshots, client data or internal details beyond the above."],
    todos: [{ todo: "Confirm with Codehive/EVA Meet what may be shown publicly" }],
  },
  {
    id: "exp.retail",
    org: "Albert Heijn and Lidl",
    role: "Store Employee",
    employment: "part-time",
    start: "2024",
    end: "2026",
    bullets: [
      {
        id: "exp.retail.self-funded",
        text: "Self-funded his studies alongside full-time study for two years.",
      },
    ],
  },
];

// ── education ────────────────────────────────────────────────────────────────

export const education: Education[] = [
  {
    id: "edu.tud",
    school: "Delft University of Technology",
    degree: "MSc Computer Science",
    start: "Sept 2026",
    end: "2028",
    expected: true,
    highlights: [
      {
        id: "edu.tud.coursework",
        text: "Current coursework: Development and Operation of Distributed Applications (CS4295), Web-scale Data Management (CS4525), Elements of Statistical Learning (DSAIT4020)",
      },
    ],
  },
  {
    id: "edu.vu",
    school: "Vrije Universiteit Amsterdam",
    degree: "BSc Computer Science",
    start: "2023",
    end: "2026",
    highlights: [
      { id: "edu.vu.thesis", text: "Bachelor thesis graded 9.0 / 10 (AutoStyler++)" },
      {
        id: "edu.vu.grades",
        text: "Selected grades: Computer Programming 9.5, Information Retrieval 8.5, Data Analytics and Privacy 8.5, Software Design 8.0, Data Structures and Algorithms 8.0",
      },
    ],
  },
];

// ── projects ─────────────────────────────────────────────────────────────────
// Lineup decided by Michał on Day 1. Repo facts are verbatim from the repos' READMEs/ADRs, via CONTENT.md.

const meterflowStack = ["C#", ".NET 11", "ASP.NET Core minimal API", "SQLite", "EF Core", "Parquet", "DuckDB", "MCP server", "React + TypeScript", "Vite", "xUnit", "Docker", "GitHub Actions"];
const meterflowArchitecture: Fact[] = [
  { id: "proj.meterflow.summary", text: "Simulated meters send a reading every 5 minutes; the API validates and queues them, a background service stores them in SQLite, and the data is served as 15-minute consumption over REST, exported to Parquet, and exposed to AI agents through a read-only MCP server and a React dashboard." },
  { id: "proj.meterflow.synthetic", text: "All data is synthetic." },
  { id: "proj.meterflow.inward", text: "Dependencies point inward: Domain references nothing." },
];
const meterflowDecisions: Fact[] = [
  { id: "proj.meterflow.mcp-why", text: "An AI agent should answer questions such as \"which meter had the most gaps yesterday?\" without access to the database and without being able to change data." },
  { id: "proj.meterflow.mcp-tools", text: "It exposes three read-only tools: list_meters, get_consumption(ean, from, to) and find_gaps(from, to)." },
  { id: "proj.meterflow.mcp-rejected", text: "Rejected: MCP tools reading SQLite directly (a second data path that can drift); write tools (an agent should not create or delete readings); one generic \"query\" tool (agents choose better between specific, well-described tools)." },
];

const hubStack = ["FastAPI", "Vue 3", "SQLite", "Railway", "Gemini", "Claude Code"];
const hubDecisions: Fact[] = [
  { id: "proj.hub.test-author", text: "whoever writes the tests never writes the code. test-author can only touch tests/, the implementer can only touch app/, and the review agents have no write access at all. Without that split, one context writes a test and then quietly softens it to pass." },
  { id: "proj.hub.filter-not-answer", text: "the model emits a filter, not an answer. It cannot hallucinate inventory, and the layer is unit testable against a mocked model." },
  { id: "proj.hub.auditor", text: "the auditor proposes and never disposes. A model that writes state can be argued into writing state." },
  { id: "proj.hub.atomic-claim", text: "the claim is one conditional UPDATE whose rowcount is the decision. A guard that reads then decides cannot win a race." },
  { id: "proj.hub.degradation", text: "Announced degradation: every response is labelled semantic or keyword" },
];
const hubLimits: Fact[] = [
  { id: "proj.hub.takeover", text: "/security-review found a full admin takeover. SQLite recycles row ids, sessions named the row id, so a deleted admin's cookie could revive as a new account. 91 passing tests did not see it." },
  { id: "proj.hub.tdd-limit", text: "Found by /security-review, not by TDD, because TDD verifies the behaviours you thought to demand." },
];

const easydevContext: Fact[] = [
  { id: "proj.easydev.what", text: "A bounded-autonomy engineering pipeline for Claude Code." },
];
const easydevDecisions: Fact[] = [
  { id: "proj.easydev.published-defects", text: "Published the defects it exposed in itself rather than only its successes." },
  { id: "proj.easydev.read-only-checker", text: "A reviewer that can silently repair the code can also make its own verdict appear correct. EasyDev keeps the checker read-only so its job stays simple: observe, measure, report." },
  { id: "proj.easydev.exit-code", text: "A command can exit 0 and still fail to produce the intended state. EasyDev checks the postcondition when the result matters." },
];
const easydevLimits: Fact[] = [
  { id: "proj.easydev.findings", text: "Nineteen findings against the pipeline itself are recorded in docs/RUN-001-FINDINGS.md, several of them fixed here; the rest carry an urgency condition in .agent/BACKLOG.md." },
  { id: "proj.easydev.evidenced", text: "The pipeline is therefore evidenced, not production-proven." },
];

const autostylerDecisions: Fact[] = [
  {
    id: "proj.autostyler.deterministic-gate",
    text: "Deterministic checks gate the LLM layer, so the same submission always produces the same verdict.",
  },
  {
    id: "proj.autostyler.human-validation",
    text: "Validated against human graders, including the cases where the system disagreed with them.",
  },
];

const todoSections = { problem: { todo: "Problem context" }, constraints: { todo: "Constraints" } } as const;

export const projects: Record<ProjectSlug, Project> = {
  meterflow: {
    slug: "meterflow",
    index: 3,
    title: "MeterFlow",
    short: "MeterFlow",
    repo: "https://github.com/mjgromek/meterflow",
    stack: meterflowStack,
    claim: { id: "proj.meterflow.claim", text: "MeterFlow gives AI agents a read-only MCP server and no write path." },
    oneLiner: { id: "proj.meterflow.one-liner", text: "An energy-metering pipeline in C# on .NET 11." },
    decisions: meterflowDecisions,
    diagramIdea: "Simulator → API → bounded channel → background processor → SQLite; reads fan out to REST (15-min quarters), Parquet export, the React dashboard and a read-only MCP server (write tools bounce off).",
    sections: {
      ...todoSections,
      architecture: meterflowArchitecture,
      decisions: meterflowDecisions,
      limits: { todo: "What broke" },
      outcome: { todo: "Outcome, screenshots (the dashboard needs the .NET 11 SDK)" },
      stack: [{ id: "proj.meterflow.stack", text: meterflowStack.join(", ") }],
      links: [{ id: "proj.meterflow.repo", text: "https://github.com/mjgromek/meterflow" }],
    },
  },
  "hardware-hub": {
    slug: "hardware-hub",
    index: 4,
    title: "Hardware Hub",
    short: "Hardware Hub",
    repo: "https://github.com/mjgromek/AI_Native_Hardware_Hub",
    // live: the Railway demo is offline; redeploy is deferred (needs Michał's login). Re-add the link only once it's up.
    stack: hubStack,
    claim: { id: "proj.hub.claim", text: "In Hardware Hub, whoever writes the tests never writes the code." },
    oneLiner: { id: "proj.hub.one-liner", text: "AI-assisted equipment management, rental, and maintenance platform" },
    /** Michał, Day 1: never name the company on the site. */
    context: [{ id: "proj.hub.context", text: "An internal equipment-management tool for a booking platform's employees." }],
    decisions: hubDecisions,
    diagramIdea: "Natural-language query → model emits a schema-validated filter (never an answer) → SQLite returns rows; the auditor proposes findings, a human disposes; separate lanes for test-author, implementer and read-only reviewers.",
    sections: {
      ...todoSections,
      architecture: { todo: "Architecture write-up (the diagram brief is in diagramIdea)" },
      decisions: hubDecisions,
      limits: hubLimits,
      outcome: [
        { id: "proj.hub.tests", text: "198 tests" },
        { id: "proj.hub.phases", text: "Five phases. Each one is a branch, a red test commit, a green commit, a deploy, and a review gate before merging." },
        { id: "proj.hub.adrs", text: "20 architectural decisions. Six carry dated amendments, appended rather than rewritten" },
        { id: "proj.hub.ai-log", text: "AI_LOG.md has an entry for every commit, enforced by a pre-commit hook, and seven long-form corrections indexed at the top." },
      ],
      stack: [{ id: "proj.hub.stack", text: hubStack.join(", ") }],
      links: [
        { id: "proj.hub.repo", text: "https://github.com/mjgromek/AI_Native_Hardware_Hub" },
      ],
    },
  },
  autostyler: {
    slug: "autostyler",
    index: 1,
    title: "AutoStyler++: LLM Code Review in a Live Course",
    short: "AutoStyler++",
    repo: "https://github.com/mjgromek/AutoStyler_CodeGrade_AutoGrader",
    stack: [],
    claim: { id: "proj.autostyler.claim", text: "AutoStyler gates the LLM with deterministic checks." },
    oneLiner: {
      id: "proj.autostyler.one-liner",
      text: "Deployed into CodeGrade, the platform a first-year C++ course already used, giving students style feedback in under a minute.",
    },
    context: [{ id: "proj.autostyler.context", text: "Bachelor thesis, graded 9.0. Supervisor: Thilo Kielmann." }],
    decisions: autostylerDecisions,
    diagramIdea:
      "A student submission goes through deterministic checks, then the LLM layer, then a verdict, with a side-by-side comparison against human graders.",
    sections: {
      ...todoSections,
      architecture: { todo: "Architecture write-up (the diagram brief is in diagramIdea)" },
      decisions: autostylerDecisions,
      limits: { todo: "Where it disagreed with human graders" },
      outcome: { todo: "Student numbers (only if real), agreement stats (only if real)" },
      stack: { todo: "Stack (not listed in CONTENT.md)" },
      links: [{ id: "proj.autostyler.repo", text: "https://github.com/mjgromek/AutoStyler_CodeGrade_AutoGrader" }],
    },
  },
  easydev: {
    slug: "easydev",
    index: 2,
    title: "EasyDev: Verification Gates for AI Coding Agents",
    short: "EasyDev",
    repo: "https://github.com/mjgromek/easydev-agentic-pipeline",
    license: "MIT",
    openSource: true,
    stack: [],
    claim: { id: "proj.easydev.claim", text: "EasyDev won't accept code without passing gates." },
    oneLiner: {
      id: "proj.easydev.one-liner",
      text: "A pipeline in which generated code cannot be accepted on its author's say-so: every change passes deterministic gates in version control first.",
    },
    context: easydevContext,
    decisions: easydevDecisions,
    testRun: {
      repo: "https://github.com/mjgromek/warsaw-air-pipeline-test",
      objective: { id: "proj.easydev.test-run", text: "One desktop page showing current air quality for all 18 Warsaw districts, so someone deciding whether to cycle can see the air where they actually ride, not a single number for the whole city." },
    },
    diagramIdea:
      "An AI-generated change passes gate 1 → gate 2 → gate 3 (each lights green or red), and only then is it merged. One change fails a gate on scroll.",
    sections: {
      ...todoSections,
      architecture: [{ id: "proj.easydev.small", text: "The result is intentionally small: 4 agents, 8 skills, 4 deterministic hooks, and an explicit autonomy policy." }],
      decisions: easydevDecisions,
      limits: easydevLimits,
      outcome: [{ id: "proj.easydev.hook-tests", text: "The four hooks are covered by 28 fail-on-purpose cases in ./hooks/test/run-hook-tests.sh." }],
      stack: { todo: "Stack (not listed in CONTENT.md)" },
      links: [
        {
          id: "proj.easydev.repo",
          text: "https://github.com/mjgromek/easydev-agentic-pipeline (open source, MIT)",
        },
      ],
    },
  },
};

export const projectOrder: ProjectSlug[] = ["autostyler", "easydev", "meterflow", "hardware-hub"];

/** Smaller cards in Selected Work: no case study. */
export const projectCards: ProjectCard[] = [
  {
    slug: "ile-zostaje",
    title: "Ile zostaje",
    repo: "https://github.com/mjgromek/ile-zostaje",
    license: "MIT",
    stack: ["TypeScript", "Vite", "React"],
    claim: { id: "proj.ile.claim", text: "Ile zostaje cites an official source for every rate." },
    oneLiner: { id: "proj.ile.one-liner", text: "Ile zostaje (\"what's left\") is a salary calculator for young people and students in Poland." },
    facts: [
      { id: "proj.ile.private", text: "Your data never leaves the browser — no backend, no account, no analytics; entries live in localStorage and the interface says so." },
      { id: "proj.ile.cited-rates", text: "Every rate carries a cited official source with an effective date, and a rate that cannot be cited does not ship." },
      { id: "proj.ile.tax-year-data", text: "The tax year is data, not code: a rule buried in an if branch is treated as a defect." },
      { id: "proj.ile.inverse", text: "The inverse is searched through the same engine rather than approximated by a multiplier, and because net is not monotone in gross, where several gross figures yield the entered net the app shows the lowest and says so on screen." },
      { id: "proj.ile.no-hours-constant", text: "The app refuses to invent an hours-per-month constant — Poland has no fixed one" },
      { id: "proj.ile.estimate", text: "The result is an estimate, not tax advice." },
    ],
    live: { todo: "Live demo after the main site launches (PLAN.md §10)" },
  },
];

/** Compact "More projects" list: one line each (Michał, Day 1). */
export const moreProjects: MoreProject[] = [
  {
    slug: "incident-investigator",
    title: "Cloud Incident Investigator",
    repo: "https://github.com/mjgromek/GCP_AI_Incident_Investigator",
    oneLiner: {
      id: "proj.incident.one-liner",
      text: "An agent that diagnoses a failing distributed service from logs, time-series metrics and deployment history, and attaches a citation to every claim it makes.",
    },
    placement: "more-projects",
  },
];

// ── featured (hero "git log" card) ───────────────────────────────────────────

export type FeaturedSlug = "meterflow" | "hardware-hub" | "autostyler" | "easydev" | "ile-zostaje";

/** A curated one-liner in conventional-commit style. Copy, not a real commit: SHA and date come from GitHub. */
export type CommitLine = {
  type: "feat" | "fix" | "test" | "docs" | "refactor" | "perf" | "build";
  scope?: string;
  subject: string;
};

export type Featured = {
  slug: FeaturedSlug;
  title: string;
  /** Repo name under github.com/mjgromek. */
  repo: string;
  commit: Maybe<CommitLine>;
  /** Case study route, or the Work section for projects without one. */
  href: string;
};

/** Hero card rows, in order (lineup decided by Michał on Day 1). One-liners are copy recorded in CONTENT.md; pending his approval. */
export const featured: Featured[] = [
  { slug: "meterflow", title: "MeterFlow", repo: "meterflow", commit: { type: "feat", scope: "mcp", subject: "read-only tools for AI agents" }, href: "/work/meterflow" },
  { slug: "hardware-hub", title: "Hardware Hub", repo: "AI_Native_Hardware_Hub", commit: { type: "test", subject: "the test author never writes code" }, href: "/work/hardware-hub" },
  { slug: "autostyler", title: "AutoStyler++", repo: "AutoStyler_CodeGrade_AutoGrader", commit: { type: "feat", subject: "deterministic checks gate the LLM" }, href: "/work/autostyler" },
  { slug: "easydev", title: "EasyDev", repo: "easydev-agentic-pipeline", commit: { type: "feat", scope: "hooks", subject: "refuse feat: without a test: first" }, href: "/work/easydev" },
  { slug: "ile-zostaje", title: "Ile zostaje", repo: "ile-zostaje", commit: { type: "feat", subject: "every rate cites an official source" }, href: "/#work" },
];

// ── skills, languages, activities ────────────────────────────────────────────

/** Plain grouped lists or tags. Never progress bars or percentages. */
export const skills: { id: CitationId; group: string; items: string[] }[] = [
  {
    id: "skill.languages",
    group: "Languages",
    items: ["Python (primary)", "SQL", "TypeScript and JavaScript", "Java and C++ from coursework"],
  },
  {
    id: "skill.backend-cloud",
    group: "Backend & cloud",
    items: [
      "FastAPI",
      "REST APIs",
      "PostgreSQL and data modelling",
      "Docker",
      "CI/CD",
      "Linux",
      "Git",
      "Azure",
      "Google Cloud",
      "Coursework in distributed applications and web-scale data management",
    ],
  },
  {
    id: "skill.ai",
    group: "AI",
    items: [
      "LLM APIs",
      "Agents and tool use",
      "Retrieval and embeddings",
      "Evaluation",
      "Daily work with AI coding agents",
    ],
  },
  {
    id: "skill.certifications",
    group: "Certifications",
    items: ["CS50 Introduction to Programming with Python (Harvard)", "SQL for Data Analysts"],
  },
];

export const spokenLanguages: Fact[] = [
  { id: "lang.polish", text: "Polish (native)" },
  { id: "lang.english", text: "English (fluent, full degree taught in English)" },
  { id: "lang.german", text: "German (B2)" },
  { id: "lang.spanish", text: "Spanish (B2)" },
  { id: "lang.dutch", text: "Dutch (basic, learning)" },
];

export const activities: (Fact & { title: string })[] = [
  {
    id: "act.mun",
    title: "Model United Nations",
    text: "Organised a 50-participant conference in Lublin, Poland; attended the conference at UN Headquarters in New York.",
  },
  {
    id: "act.society",
    title: "Student society",
    text: "Board member of the Polish student society at TU Delft (external relations and partnerships).",
  },
];

/** Blog seed ideas (post-launch). Ideas, not facts: never cite or present as published. */
export const postSeeds: string[] = [
  "Why my incident agent is allowed to say 'insufficient evidence'",
  "Gating an LLM with boring deterministic checks",
];

// ── citation index ───────────────────────────────────────────────────────────

/** Where each citation's source lives on the site. */
/** Citation key → case-study route. Ile zostaje and Incident Investigator have none: they cite /#work. */
const projectAnchor: Record<string, ProjectSlug> = {
  meterflow: "meterflow",
  hub: "hardware-hub",
  easydev: "easydev",
  autostyler: "autostyler",
};

export function citationHref(id: CitationId): string {
  const [kind, key] = id.split(".");
  switch (kind) {
    case "id":
      return key === "summary" || key === "about" || key === "location" ? "/#about" : "/#top";
    case "exp":
      return "/#experience";
    case "edu":
    case "skill":
    case "lang":
    case "act":
      return "/#about";
    case "proj": {
      const slug = projectAnchor[key];
      return slug ? `/work/${slug}` : "/#work";
    }
    default:
      return "/";
  }
}

function collectFacts(): Fact[] {
  const facts: Fact[] = [
    profile.positioning,
    profile.location,
    profile.email,
    profile.github,
    profile.status,
    profile.subline,
    profile.summary,
    profile.about,
    profile.throughLine,
    ...experience.flatMap((e) => e.bullets),
    ...education.flatMap((e) => e.highlights),
    ...spokenLanguages,
    ...activities.map(({ id, text }) => ({ id, text })),
    ...skills.map(({ id, group, items }) => ({ id, text: `${group}: ${items.join(", ")}` })),
  ];
  const seen = new Set<string>();
  for (const p of Object.values(projects)) {
    facts.push(p.oneLiner, p.claim, ...(p.context && !isTodo(p.context) ? p.context : []));
    if (p.testRun) facts.push(p.testRun.objective);
    for (const section of Object.values(p.sections)) {
      if (isTodo(section)) continue;
      for (const f of section) {
        if (!seen.has(f.id)) {
          seen.add(f.id);
          facts.push(f);
        }
      }
    }
  }
  for (const c of projectCards) facts.push(c.oneLiner, ...c.facts);
  for (const m of moreProjects) facts.push(m.oneLiner);
  return facts;
}

/** Every citable fact, keyed by citation ID. Built once at module load. */
export const citations: ReadonlyMap<CitationId, { text: string; href: string }> = new Map(
  collectFacts().map((f) => [f.id, { text: f.text, href: citationHref(f.id) }]),
);

/** Fact IDs that appear more than once (should always be empty; checked by tests/unit/profile.check.ts). */
export function duplicateCitationIds(): CitationId[] {
  const counts = new Map<CitationId, number>();
  const all = collectFacts();
  // project decisions appear in both `decisions` and `sections.decisions` by design: count each once
  const unique = [...new Map(all.map((f) => [`${f.id}|${f.text}`, f])).values()];
  for (const f of unique) counts.set(f.id, (counts.get(f.id) ?? 0) + 1);
  return [...counts].filter(([, n]) => n > 1).map(([id]) => id);
}

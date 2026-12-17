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
export type ProjectSlug = "incident-investigator" | "easydev" | "autostyler";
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
  /** About-section source paragraph (third person; the first-person draft is case-studies' job). */
  summary: Fact;
  /** Use in section intros, not as a slogan. */
  throughLine: Fact;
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
  index: 1 | 2 | 3;
  title: string;
  repo: string;
  license?: "MIT";
  openSource?: boolean;
  stack: string[];
  oneLiner: Fact;
  context?: Fact[];
  decisions: Fact[];
  /** Design brief for the animated diagram, not a fact to cite. */
  diagramIdea: string;
  /** Design brief for the bento card, not a fact to cite. */
  cardIdea?: string;
  /** Case-study sections in CONTENT.md order. Unconfirmed sections are Todo. */
  sections: Record<CaseSection, Fact[] | Todo>;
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
  linkedin: { todo: "LinkedIn profile URL" },
  cv: {
    todo: "General CV PDF (not an application-specific one) → public/michal-gromek-cv.pdf",
  },
  photo: {
    todo: "Portrait, at least 1600 px on the long side, neutral or dark background",
  },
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
    text: "MSc Computer Science student at TU Delft, graduating in 2028, focused on distributed systems and data management. Works part-time as a full stack developer, building production Python services on PostgreSQL and Azure, with external API integrations and document-processing pipelines. His projects are about systems that stay reliable under real conditions: an agent that diagnoses failing distributed services from logs and metrics, and verification gates that stop AI-generated code from being accepted unchecked.",
  },
  throughLine: {
    id: "id.through-line",
    text: "All three projects share one idea: a system should only claim what it can verify. The incident agent cites evidence or says it doesn't know. EasyDev won't accept code without passing gates. AutoStyler gates the LLM with deterministic checks.",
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

const incidentStack = ["Python", "containers", "serverless deployment", "LLM agent (Google Cloud)"];
const incidentDecisions: Fact[] = [
  {
    id: "proj.incident.readonly",
    text: "Cannot modify production by construction: its identity holds no permissions that mutate, and the transport layer rejects any request that is not a read.",
  },
  {
    id: "proj.incident.insufficient-evidence",
    text: 'The system is allowed to answer "insufficient evidence", and any change that removes that outcome counts as a regression.',
  },
];

const easydevDecisions: Fact[] = [
  {
    id: "proj.easydev.published-defects",
    text: "Published the defects it exposed in itself rather than only its successes.",
  },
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

export const projects: Record<ProjectSlug, Project> = {
  "incident-investigator": {
    slug: "incident-investigator",
    index: 1,
    title: "Cloud Incident Investigator",
    repo: "https://github.com/mjgromek/GCP_AI_Incident_Investigator",
    stack: incidentStack,
    oneLiner: {
      id: "proj.incident.one-liner",
      text: "An agent that diagnoses a failing distributed service from logs, time-series metrics and deployment history, and attaches a citation to every claim it makes.",
    },
    decisions: incidentDecisions,
    diagramIdea:
      'Logs, metrics and deploy history flow into the agent; a read-only gate (mutations bounce off); then an answer with citation chips, or "insufficient evidence".',
    cardIdea: 'A "live" incident-log feed in monospace (simulated, clearly labelled as a demo).',
    sections: {
      problem: { todo: "Problem context" },
      constraints: { todo: "Constraints" },
      architecture: { todo: "Architecture write-up (the diagram brief is in diagramIdea)" },
      decisions: incidentDecisions,
      limits: { todo: "Failure cases" },
      outcome: { todo: "Eval approach and results" },
      stack: [{ id: "proj.incident.stack", text: incidentStack.join(", ") }],
      links: [{ id: "proj.incident.repo", text: "https://github.com/mjgromek/GCP_AI_Incident_Investigator" }],
    },
  },
  easydev: {
    slug: "easydev",
    index: 2,
    title: "EasyDev: Verification Gates for AI Coding Agents",
    repo: "https://github.com/mjgromek/easydev-agentic-pipeline",
    license: "MIT",
    openSource: true,
    stack: [],
    oneLiner: {
      id: "proj.easydev.one-liner",
      text: "A pipeline in which generated code cannot be accepted on its author's say-so: every change passes deterministic gates in version control first.",
    },
    decisions: easydevDecisions,
    diagramIdea:
      "An AI-generated change passes gate 1 → gate 2 → gate 3 (each lights green or red), and only then is it merged. One change fails a gate on scroll.",
    sections: {
      problem: { todo: "Problem context" },
      constraints: { todo: "Constraints" },
      architecture: { todo: "Which gates exist" },
      decisions: easydevDecisions,
      limits: { todo: "The defects found" },
      outcome: { todo: "Numbers if any, screenshots" },
      stack: { todo: "Stack (not listed in CONTENT.md)" },
      links: [
        {
          id: "proj.easydev.repo",
          text: "https://github.com/mjgromek/easydev-agentic-pipeline (open source, MIT)",
        },
      ],
    },
  },
  autostyler: {
    slug: "autostyler",
    index: 3,
    title: "AutoStyler++: LLM Code Review in a Live Course",
    repo: "https://github.com/mjgromek/AutoStyler_CodeGrade_AutoGrader",
    stack: [],
    oneLiner: {
      id: "proj.autostyler.one-liner",
      text: "Deployed into CodeGrade, the platform a first-year C++ course already used, giving students style feedback in under a minute.",
    },
    context: [
      {
        id: "proj.autostyler.context",
        text: "Bachelor thesis, graded 9.0. Supervisor: Thilo Kielmann.",
      },
    ],
    decisions: autostylerDecisions,
    diagramIdea:
      "A student submission goes through deterministic checks, then the LLM layer, then a verdict, with a side-by-side comparison against human graders.",
    sections: {
      problem: { todo: "Problem context" },
      constraints: { todo: "Constraints" },
      architecture: { todo: "Architecture write-up (the diagram brief is in diagramIdea)" },
      decisions: autostylerDecisions,
      limits: { todo: "Where it disagreed with human graders" },
      outcome: { todo: "Student numbers (only if real), agreement stats (only if real), screenshots" },
      stack: { todo: "Stack (not listed in CONTENT.md)" },
      links: [
        { id: "proj.autostyler.repo", text: "https://github.com/mjgromek/AutoStyler_CodeGrade_AutoGrader" },
      ],
    },
  },
};

export const projectOrder: ProjectSlug[] = ["incident-investigator", "easydev", "autostyler"];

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

/** Hero card rows, in order (lineup decided by Michał on Day 1). One-liners need his approval. */
export const featured: Featured[] = [
  { slug: "meterflow", title: "MeterFlow", repo: "meterflow", commit: { todo: "approve the git-log one-liner" }, href: "/work/meterflow" },
  { slug: "hardware-hub", title: "Hardware Hub", repo: "AI_Native_Hardware_Hub", commit: { todo: "approve the git-log one-liner" }, href: "/work/hardware-hub" },
  { slug: "autostyler", title: "AutoStyler++", repo: "AutoStyler_CodeGrade_AutoGrader", commit: { todo: "approve the git-log one-liner" }, href: "/work/autostyler" },
  { slug: "easydev", title: "EasyDev", repo: "easydev-agentic-pipeline", commit: { todo: "approve the git-log one-liner" }, href: "/work/easydev" },
  { slug: "ile-zostaje", title: "Ile zostaje", repo: "ile-zostaje", commit: { todo: "approve the git-log one-liner" }, href: "/#work" },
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
const projectAnchor: Record<string, ProjectSlug> = {
  incident: "incident-investigator",
  easydev: "easydev",
  autostyler: "autostyler",
};

export function citationHref(id: CitationId): string {
  const [kind, key] = id.split(".");
  switch (kind) {
    case "id":
      return key === "summary" || key === "location" ? "/#about" : "/#top";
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
    profile.throughLine,
    ...experience.flatMap((e) => e.bullets),
    ...education.flatMap((e) => e.highlights),
    ...spokenLanguages,
    ...activities.map(({ id, text }) => ({ id, text })),
    ...skills.map(({ id, group, items }) => ({ id, text: `${group}: ${items.join(", ")}` })),
  ];
  const seen = new Set<string>();
  for (const p of Object.values(projects)) {
    facts.push(p.oneLiner, ...(p.context ?? []));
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

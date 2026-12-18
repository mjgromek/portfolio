/**
 * Content gate: src/content/profile.ts must not say anything CONTENT.md doesn't.
 *   npm run check:content
 * 1. Citation IDs are unique.
 * 2. Every citation links to a real section anchor or case-study route.
 * 3. Every citable fact's text appears verbatim in CONTENT.md (markdown emphasis ignored).
 *    Composed facts (skill groups, stack lists) are checked item by item.
 * 4. Hero options and the status line appear verbatim too.
 * 5. The hero git-log one-liners appear verbatim (they are copy, recorded in CONTENT.md).
 */
import { readFileSync } from "node:fs";
import path from "node:path";

import {
  citations,
  duplicateCitationIds,
  featured,
  isTodo,
  profile,
  projectCards,
  projects,
  skills,
  type CitationId,
} from "../src/content/profile";

const root = path.resolve(import.meta.dirname, "..");
const normalize = (s: string) =>
  s
    .replace(/\*\*|\*|`/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const content = normalize(readFileSync(process.env.CONTENT_PATH ?? path.join(root, "CONTENT.md"), "utf8"));
const errors: string[] = [];
const inContent = (text: string) => content.includes(normalize(text));

// 1. unique IDs
for (const id of duplicateCitationIds()) errors.push(`duplicate citation id: ${id}`);

// 2. hrefs resolve
const validHrefs = new Set<string>([
  "/#top",
  "/#about",
  "/#experience",
  "/#work",
  ...Object.keys(projects).map((slug) => `/work/${slug}`),
]);
for (const [id, { href }] of citations) {
  if (!validHrefs.has(href)) errors.push(`${id}: href ${href} does not resolve`);
}

// 3. facts are verbatim from CONTENT.md
const isStack = (id: CitationId) => id.endsWith(".stack");
const composed = new Set<CitationId>([...skills.map((s) => s.id), ...[...citations.keys()].filter(isStack)]);
for (const [id, { text }] of citations) {
  if (composed.has(id)) continue;
  // "(open source, MIT)" is CONTENT's annotation after the URL; the URL itself must appear.
  const check = text.replace(/ \(open source, MIT\)$/, "");
  if (!inContent(check)) errors.push(`${id}: not found verbatim in CONTENT.md → "${text}"`);
}
for (const s of skills) {
  for (const item of s.items) {
    if (!inContent(item)) errors.push(`${s.id}: item not in CONTENT.md → "${item}"`);
  }
}
for (const p of [...Object.values(projects), ...projectCards]) {
  for (const item of p.stack) {
    if (!inContent(item)) errors.push(`${p.slug} stack: item not in CONTENT.md → "${item}"`);
  }
}

// 4. hero copy and status
for (const h of profile.heroOptions) {
  for (const line of [h.line1, h.line2].filter(Boolean) as string[]) {
    if (!inContent(line)) errors.push(`hero option ${h.id}: not in CONTENT.md → "${line}"`);
  }
}

// 4b. home section headings (copy, recorded in CONTENT.md)
for (const [key, line] of Object.entries(profile.sectionHeadings)) {
  if (!inContent(line)) errors.push(`section heading ${key}: not in CONTENT.md → "${line}"`);
}

// 4c. hero greeting
for (const [key, line] of Object.entries(profile.greeting)) {
  if (!inContent(line)) errors.push(`greeting ${key}: not in CONTENT.md → "${line}"`);
}

// 5. git-log one-liners
for (const f of featured) {
  if (isTodo(f.commit)) continue;
  const line = `${f.commit.type}${f.commit.scope ? `(${f.commit.scope})` : ""}: ${f.commit.subject}`;
  if (!inContent(line)) errors.push(`featured ${f.slug}: one-liner not in CONTENT.md → "${line}"`);
}

if (errors.length) {
  console.error(`✗ content check failed (${errors.length}):\n  - ${errors.join("\n  - ")}`);
  process.exit(1);
}
console.log(`✓ content check passed: ${citations.size} citable facts, all verbatim from CONTENT.md`);

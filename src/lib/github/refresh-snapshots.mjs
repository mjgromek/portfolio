#!/usr/bin/env node
// Regenerates the two committed GitHub snapshots from REAL API responses (via the `gh` CLI, so it
// uses your own `gh auth login`; no token is read from .env files):
//   src/content/github-snapshot.json      contribution calendar (GraphQL)
//   src/lib/github/commits-snapshot.json  latest commit per repo (REST)
// Usage:
//   node src/lib/github/refresh-snapshots.mjs [extra-repo ...]
// The repo list is the current snapshot's keys plus any extra repos given. Owner: ripple-grid.
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";

const LOGIN = "mjgromek";
const calendarFile = new URL("../../content/github-snapshot.json", import.meta.url);
const commitsFile = new URL("./commits-snapshot.json", import.meta.url);

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

function gh(args) {
  return JSON.parse(execFileSync("gh", ["api", ...args], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }));
}

const now = new Date().toISOString();

// ── contribution calendar ────────────────────────────────────────────────────
const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
  totalContributions weeks{contributionDays{date contributionCount contributionLevel weekday}}}}}}`;
const cal = gh(["graphql", "-f", `query=${query}`, "-f", `login=${LOGIN}`]).data.user.contributionsCollection
  .contributionCalendar;
const days = cal.weeks.flatMap((w) => w.contributionDays);
if (days.length < 7) throw new Error(`calendar has only ${days.length} days`);
const calendar = {
  _note: `REAL data from the GitHub GraphQL contributionCalendar for ${LOGIN}. Fallback when GITHUB_TOKEN is missing or the call fails. Regenerate with node src/lib/github/refresh-snapshots.mjs; never edit by hand.`,
  fetchedAt: now,
  login: LOGIN,
  total: cal.totalContributions,
  start: days[0].date,
  startWeekday: days[0].weekday,
  counts: days.map((d) => d.contributionCount),
  levels: days.map((d) => LEVEL[d.contributionLevel]),
};
// One array per line keeps the diff readable.
const calendarJson =
  "{\n" +
  Object.entries(calendar)
    .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    .join(",\n") +
  "\n}\n";
await writeFile(calendarFile, calendarJson);
console.log(`calendar: ${calendar.total} contributions, ${days.length} days (${calendar.start} → ${days.at(-1).date})`);

// ── latest commit per repo ───────────────────────────────────────────────────
let existing = {};
try {
  existing = JSON.parse(await readFile(commitsFile, "utf8")).commits ?? {};
} catch {}
const repos = [...new Set([...Object.keys(existing), ...process.argv.slice(2)])];
const commits = {};
for (const repo of repos) {
  try {
    const [c] = gh([`repos/${LOGIN}/${repo}/commits?per_page=1`]);
    commits[repo] = { sha: c.sha, url: c.html_url, date: c.commit.committer.date };
    console.log(`commits: ${repo} ${c.sha.slice(0, 7)} ${c.commit.committer.date}`);
  } catch (err) {
    // Keep the previous real entry rather than dropping the repo.
    if (existing[repo]) commits[repo] = existing[repo];
    console.warn(`commits: ${repo} failed (${err.message.split("\n")[0]}), kept previous entry`);
  }
}
await writeFile(
  commitsFile,
  JSON.stringify(
    {
      _note: `REAL data from the GitHub API (repos/${LOGIN}/<repo>/commits?per_page=1), used when GITHUB_TOKEN is missing or the call fails. Regenerate with node src/lib/github/refresh-snapshots.mjs; never edit by hand.`,
      fetchedAt: now,
      commits,
    },
    null,
    2,
  ) + "\n",
);

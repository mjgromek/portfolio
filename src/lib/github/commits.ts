import "server-only";

import { cacheLife } from "next/cache";

import snapshot from "./commits-snapshot.json";

/**
 * Latest commit per repo for the hero's "git log" card. Written by the lead on Day 1 as the
 * contract; owner: ripple-grid (GitHub data layer). Everything here is REAL: SHAs and dates come
 * from the GitHub API, or from the committed snapshot (also real) when GITHUB_TOKEN is missing or
 * the API fails. Never invent a SHA or a date.
 */

export type RepoCommit = {
  repo: string;
  /** Full SHA; the UI shows the first 7 characters. */
  sha: string;
  url: string;
  /** ISO 8601, committer date. */
  date: string;
  source: "api" | "snapshot";
};

const OWNER = "mjgromek";
const snapshotCommits = snapshot.commits as Record<string, Omit<RepoCommit, "repo" | "source">>;

function fromSnapshot(repo: string): RepoCommit | null {
  const s = snapshotCommits[repo];
  return s ? { repo, ...s, source: "snapshot" } : null;
}

async function fetchLatest(repo: string, token: string): Promise<RepoCommit | null> {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${repo}/commits?per_page=1`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!res.ok) return null;
  const [c] = (await res.json()) as { sha: string; html_url: string; commit: { committer: { date: string } } }[];
  return c ? { repo, sha: c.sha, url: c.html_url, date: c.commit.committer.date, source: "api" } : null;
}

/** Latest commit for each repo, in the order given. Repos with no data at all are omitted. */
export async function getLatestCommits(repos: readonly string[]): Promise<RepoCommit[]> {
  "use cache: remote";
  cacheLife({ revalidate: 21600 }); // 6 h

  const token = process.env.GITHUB_TOKEN;
  const rows = await Promise.all(
    repos.map(async (repo) => {
      if (token) {
        try {
          const live = await fetchLatest(repo, token);
          if (live) return live;
        } catch {
          // fall through to the snapshot
        }
      }
      return fromSnapshot(repo);
    }),
  );
  return rows.filter((r): r is RepoCommit => r !== null);
}

/** Synchronous snapshot read, for Suspense fallbacks (same layout, real data, no CLS). */
export function getSnapshotCommits(repos: readonly string[]): RepoCommit[] {
  return repos.map(fromSnapshot).filter((r): r is RepoCommit => r !== null);
}

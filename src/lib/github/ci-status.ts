import "server-only";

import { cacheLife } from "next/cache";
import { z } from "zod";

/**
 * The latest COMPLETED ci.yml run on main, for the footer status line (site-meta).
 * A site about systems that only claim what they can verify must not say "verified" while CI is red,
 * so the footer renders this result in words instead of a third-party badge.
 * Cached for 10 min (still part of the prerendered shell); any failure reads as "unknown", never "passing".
 */

export type CiState = "passing" | "failing" | "unknown";
export type CiStatus = { state: CiState; sha?: string; date?: string };

const REPO = "mjgromek/portfolio";
const URL = `https://api.github.com/repos/${REPO}/actions/workflows/ci.yml/runs?branch=main&status=completed&per_page=1`;

const Runs = z.object({
  workflow_runs: z.array(
    z.object({
      conclusion: z.string().nullable(),
      head_sha: z.string(),
      updated_at: z.string(),
    }),
  ),
});

export async function getCiStatus(): Promise<CiStatus> {
  "use cache";
  cacheLife({ revalidate: 600 });

  try {
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(URL, {
      headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { state: "unknown" };
    const parsed = Runs.safeParse(await res.json());
    const run = parsed.success ? parsed.data.workflow_runs[0] : undefined;
    if (!run) return { state: "unknown" };
    // "cancelled" / "skipped" say nothing about the code: report them as unknown, not as passing.
    const state: CiState = run.conclusion === "success" ? "passing" : run.conclusion === "failure" ? "failing" : "unknown";
    return { state, sha: run.head_sha.slice(0, 7), date: run.updated_at.slice(0, 10) };
  } catch {
    return { state: "unknown" };
  }
}

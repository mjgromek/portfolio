import "server-only";

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

/**
 * One status file per workstream: progress/<agent>.json, edited only by its owner
 * (PLAN.md §3 "Live preview and progress"). The /progress page reads these at request time.
 */
export const ProgressFile = z.object({
  agent: z.string().min(1),
  updatedAt: z.iso.datetime({ offset: true }),
  status: z.enum(["working", "blocked", "done"]),
  current: z.string(),
  done: z.array(z.string()),
  next: z.array(z.string()),
  blockers: z.array(z.string()),
  links: z.array(z.object({ label: z.string(), href: z.string() })),
});
export type ProgressFile = z.infer<typeof ProgressFile>;
export type ProgressStatus = ProgressFile["status"];

export type ProgressEntry = { file: string } & (
  | { ok: true; data: ProgressFile }
  | { ok: false; error: string }
);

/** Every workstream gets a card, even before it has written its file. */
export const WORKSTREAMS = [
  "lead",
  "hero-motion",
  "ripple-grid",
  "case-studies",
  "projects-more",
  "contact",
  "visuals",
  "cursor",
  "captures-local",
  "site-meta",
  "qa-verifier",
] as const;

const PROGRESS_DIR = path.join(process.cwd(), "progress");

export type ProgressSnapshot = { checkedAt: number; entries: ProgressEntry[] };

/**
 * Reads and validates progress/*.json. A malformed file becomes an error entry, never a crash.
 * Call only at request time (after `await connection()`).
 */
export async function readProgress(): Promise<ProgressSnapshot> {
  const checkedAt = Date.now();
  let files: string[];
  try {
    files = (await readdir(PROGRESS_DIR)).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return { checkedAt, entries: [] };
  }

  const entries = await Promise.all(
    files.map(async (file): Promise<ProgressEntry> => {
      try {
        const raw: unknown = JSON.parse(await readFile(path.join(PROGRESS_DIR, file), "utf8"));
        const parsed = ProgressFile.safeParse(raw);
        if (parsed.success) return { file, ok: true, data: parsed.data };
        const issue = parsed.error.issues[0];
        return {
          file,
          ok: false,
          error: `${issue?.path.join(".") || "file"}: ${issue?.message ?? "invalid"}`,
        };
      } catch (err) {
        return { file, ok: false, error: err instanceof Error ? err.message : "unreadable" };
      }
    }),
  );
  return { checkedAt, entries };
}

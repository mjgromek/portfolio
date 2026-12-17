import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import {
  readProgress,
  WORKSTREAMS,
  type ProgressEntry,
  type ProgressFile,
  type ProgressStatus,
} from "@/lib/progress";

import { ProgressRefresher } from "./refresher";

export const metadata: Metadata = {
  title: "Progress",
  robots: { index: false, follow: false },
};

/**
 * Build status board (PLAN.md §3): one card per workstream, read from progress/*.json at
 * request time, refreshed every 10 s. Dev and previews only; 404 in production.
 */
export default function ProgressPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <main id="main" tabIndex={-1} className="container-page py-16 sm:py-24">
      <header className="mb-10 flex flex-col gap-3 sm:mb-14">
        <p className="label-mono">Build status</p>
        <h1 className="text-h2 text-fg">Progress</h1>
        <p className="max-w-[60ch] text-fg-muted">
          One card per workstream, read from <code className="font-mono text-sm">progress/*.json</code>.
          Refreshes every 10 seconds while this tab is open.
        </p>
      </header>
      <Suspense fallback={<BoardSkeleton />}>
        <Board />
      </Suspense>
      <ProgressRefresher />
    </main>
  );
}

async function Board() {
  await connection(); // request-time read under Cache Components
  const { checkedAt: now, entries } = await readProgress();

  const byAgent = new Map<string, ProgressEntry>();
  for (const entry of entries) {
    byAgent.set(entry.ok ? entry.data.agent : entry.file.replace(/\.json$/, ""), entry);
  }
  const extra = [...byAgent.keys()].filter(
    (name) => !(WORKSTREAMS as readonly string[]).includes(name),
  );
  const names = [...WORKSTREAMS, ...extra];
  const preview = process.env.VERCEL_BRANCH_URL;

  return (
    <>
      <p className="mb-6 font-mono text-xs text-fg-faint">
        Checked {formatClock(now)}
        {preview ? (
          <>
            {" · latest preview "}
            <a className="text-fg-muted underline underline-offset-4" href={`https://${preview}`}>
              {preview}
            </a>
          </>
        ) : null}
      </p>
      <ul className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        {names.map((name) => {
          const entry = byAgent.get(name);
          return (
            <li key={name}>
              {!entry ? (
                <PendingCard name={name} />
              ) : entry.ok ? (
                <StatusCard data={entry.data} now={now} />
              ) : (
                <InvalidCard file={entry.file} error={entry.error} />
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

const STATUS_STYLE: Record<ProgressStatus, { dot: string; label: string }> = {
  working: { dot: "bg-accent", label: "Working" },
  blocked: { dot: "bg-danger", label: "Blocked" },
  done: { dot: "bg-fg-muted", label: "Done" },
};

function Card({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "muted" | "danger" }) {
  return (
    <article
      className={
        "edge-highlight flex h-full flex-col gap-4 rounded-card border p-5 sm:p-6 " +
        (tone === "danger"
          ? "border-danger/40 bg-surface-1"
          : tone === "muted"
            ? "border-dashed border-hairline bg-transparent"
            : "border-hairline bg-surface-1")
      }
    >
      {children}
    </article>
  );
}

function StatusCard({ data, now }: { data: ProgressFile; now: number }) {
  const style = STATUS_STYLE[data.status];
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-mono text-sm text-fg">{data.agent}</h2>
        <span className="inline-flex items-center gap-2 font-mono text-xs text-fg-muted">
          <span aria-hidden className={`size-1.5 rounded-full ${style.dot}`} />
          {style.label}
        </span>
      </div>

      <p className="text-[15px] leading-snug text-fg">{data.current || "—"}</p>

      {data.blockers.length > 0 && (
        <List title="Blockers" items={data.blockers} className="text-danger" />
      )}
      {data.next.length > 0 && <List title="Next" items={data.next} />}
      {data.done.length > 0 && <List title={`Done (${data.done.length})`} items={data.done.slice(-5).reverse()} />}

      {data.links.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {data.links.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="rounded-full border border-hairline px-3 py-1 font-mono text-xs text-fg-muted transition-colors duration-(--dur-fast) hover:border-strong hover:text-fg"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      <p className="mt-auto font-mono text-xs text-fg-faint">
        Updated <time dateTime={data.updatedAt}>{formatAgo(now - Date.parse(data.updatedAt))}</time>
      </p>
    </Card>
  );
}

function List({ title, items, className }: { title: string; items: string[]; className?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="label-mono">{title}</h3>
      <ul className={`flex flex-col gap-1 text-sm text-fg-muted ${className ?? ""}`}>
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden className="text-fg-faint">–</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PendingCard({ name }: { name: string }) {
  return (
    <Card tone="muted">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-mono text-sm text-fg-muted">{name}</h2>
        <span className="font-mono text-xs text-fg-faint">Not started</span>
      </div>
      <p className="text-sm text-fg-faint">
        Waiting for <code className="font-mono">progress/{name}.json</code>.
      </p>
    </Card>
  );
}

function InvalidCard({ file, error }: { file: string; error: string }) {
  return (
    <Card tone="danger">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-mono text-sm text-fg">{file}</h2>
        <span className="inline-flex items-center gap-2 font-mono text-xs text-danger">
          <span aria-hidden className="size-1.5 rounded-full bg-danger" />
          Invalid file
        </span>
      </div>
      <p className="font-mono text-xs break-words text-fg-muted">{error}</p>
    </Card>
  );
}

function BoardSkeleton() {
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading status">
      {WORKSTREAMS.map((name) => (
        <li key={name} className="h-48 rounded-card border border-hairline bg-surface-1" />
      ))}
    </ul>
  );
}

function formatAgo(ms: number): string {
  if (!Number.isFinite(ms)) return "unknown";
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 36) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}

function formatClock(ms: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Europe/Amsterdam",
  }).format(ms);
}

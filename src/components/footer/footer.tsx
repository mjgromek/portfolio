/**
 * Footer (site-meta). Credits, source link, CI status line and a "last deployed" stamp.
 * The stamp reads build-time env as plain strings (never `new Date()` in render, see NOTES.md).
 */

import { Todo } from "@/components/ui/todo";
import { getCiStatus } from "@/lib/github/ci-status";

import { FooterBadge } from "./footer-badge";
import { REPO_URL } from "./gates";

const link = "underline decoration-hairline underline-offset-4 transition-colors duration-150 hover:text-fg-muted";

function deployStamp() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
  // BUILD_TIME is an optional ISO string set at build; formatted by slicing, no Date.
  const t = process.env.BUILD_TIME;
  const when = t && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(t) ? `${t.slice(0, 10)} ${t.slice(11, 16)} UTC` : null;
  if (sha) return `last deployed ${[when, sha].filter(Boolean).join(" · ")}`;
  if (when) return `local build · ${when}`;
  return null;
}

export async function Footer() {
  const stamp = deployStamp();
  const ci = await getCiStatus();
  return (
    <footer className="container-page flex flex-col gap-4 border-t border-hairline py-10 font-mono text-xs text-fg-faint lg:flex-row lg:items-center lg:justify-between">
      <p>
        Built with Next.js, GSAP &amp; Lenis ·{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={link}>
          source on GitHub
        </a>
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
        <FooterBadge status={ci} />
        <p data-deploy-stamp>
          {stamp ?? "local build"}
          {!stamp && <Todo inline className="ml-2" note="the stamp fills in on the first Vercel deploy (VERCEL_GIT_COMMIT_SHA)" />}
        </p>
      </div>
    </footer>
  );
}

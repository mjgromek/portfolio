/**
 * Footer (lead). Verified-build badge and "last deployed" arrive with CI (Day 1 step 9 / qa-verifier).
 */

import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="container-page flex flex-col gap-3 border-t border-hairline py-10 font-mono text-xs text-fg-faint sm:flex-row sm:items-center sm:justify-between">
      <p>Built with Next.js, GSAP &amp; Lenis</p>
      <p>
        <a href={profile.github.text} className="underline decoration-hairline underline-offset-4 hover:text-fg-muted">
          github.com/mjgromek
        </a>
      </p>
    </footer>
  );
}

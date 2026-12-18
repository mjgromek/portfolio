"use client";

import { track } from "@/lib/analytics";

export function CvLink({ href, className }: { href: string; className?: string }) {
  return (
    <a href={href} download className={className} onClick={() => track("cv_download", { from: "contact" })}>
      Download CV
    </a>
  );
}

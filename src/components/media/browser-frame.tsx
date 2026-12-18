import type { ReactNode } from "react";

/**
 * Light CSS frame around a capture: hairline border, rounded corners, three quiet dots.
 * No fake URL bar or chrome text. Server component; children carry their own fixed aspect ratio.
 */
export function BrowserFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <figure
      className={`overflow-hidden rounded-xl border border-white/10 bg-[#0b0b0c] ${className}`}
    >
      <div aria-hidden="true" className="flex h-7 items-center gap-1.5 border-b border-white/10 px-3">
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/15" />
      </div>
      <div className="relative">{children}</div>
    </figure>
  );
}

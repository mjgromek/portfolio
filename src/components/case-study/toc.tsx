"use client";

import { useEffect, useState } from "react";

import { scrollToId } from "@/lib/motion/scroll";
import { cn } from "@/lib/utils";

export type TocItem = { id: string; label: string };

/** Sticky table of contents (desktop) with a scroll-spy: the section nearest the top third is current. */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        // Of the sections currently in the band, the topmost wins.
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <p className="label-mono mb-4">On this page</p>
      <ol className="flex flex-col gap-1 border-l border-hairline">
        {items.map((item) => {
          const current = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={current ? "location" : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  scrollToId(item.id);
                  window.history.replaceState(null, "", `#${item.id}`);
                  setActive(item.id);
                }}
                className={cn(
                  "-ml-px block border-l py-1.5 pl-4 text-sm transition-colors duration-(--dur-fast) ease-(--ease-out)",
                  current
                    ? "border-accent text-fg"
                    : "border-transparent text-fg-muted [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg",
                )}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

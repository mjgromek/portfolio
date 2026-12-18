import { isTodo, moreProjects } from "@/content/profile";

/** Compact "More projects" list: one line each. Entries render only once `placement` is not a Todo. */
export function MoreProjects({ className = "" }: { className?: string }) {
  const items = moreProjects.filter((m) => m.placement && !isTodo(m.placement));
  if (items.length === 0) return null;
  return (
    <div className={className}>
      <h3 className="label-mono mb-4">More projects</h3>
      <ul className="flex flex-col divide-y divide-hairline border-y border-hairline">
        {items.map((m) => (
          <li key={m.slug}>
            <a
              href={m.repo}
              className="group grid gap-1 py-4 transition-colors duration-[180ms] sm:grid-cols-[240px_1fr_auto] sm:items-baseline sm:gap-6"
            >
              <span className="font-medium text-fg">{m.title}</span>
              <span className="text-sm text-fg-muted">{m.oneLiner.text}</span>
              <span aria-hidden className="hidden font-mono text-sm text-fg-faint transition-colors duration-[180ms] group-hover:text-fg sm:block">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

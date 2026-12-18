/** "Key decision" callout: a fact from the project's decisions, in a tinted, fully bordered aside with a leading label. */
export function KeyDecision({ children }: { children: React.ReactNode }) {
  return (
    <aside className="my-6 rounded-lg border border-accent/30 bg-accent/[0.06] px-5 py-4">
      <p className="label-mono mb-2 flex items-center gap-2 !text-accent">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
        Key decision
      </p>
      <p className="max-w-[62ch] text-fg first-letter:uppercase">{children}</p>
    </aside>
  );
}

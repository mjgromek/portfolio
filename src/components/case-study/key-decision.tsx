/** "Key decision" callout: a fact from the project's decisions, in an Iris-ruled aside. */
export function KeyDecision({ children }: { children: React.ReactNode }) {
  return (
    <aside className="my-6 rounded-r-lg border-l-2 border-accent bg-surface-1 py-4 pr-5 pl-5 edge-highlight">
      <p className="label-mono mb-2 !text-accent">Key decision</p>
      <p className="max-w-[62ch] text-fg first-letter:uppercase">{children}</p>
    </aside>
  );
}

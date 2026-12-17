import { cn } from "@/lib/utils";

/** Small mono tag for stacks and skills. Plain text, never a progress bar. */
export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-hairline px-2.5 py-1 font-mono text-xs leading-none text-fg-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

import { cn } from "@/lib/utils";

/**
 * Visible placeholder for a missing fact: "TODO(michal): …" (CONTENT.md rule).
 * Shown in development and on previews with NEXT_PUBLIC_SHOW_TODOS=1; renders nothing in production.
 */
export const SHOW_TODOS =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_SHOW_TODOS === "1";

export function Todo({ note, inline = false, className }: { note: string; inline?: boolean; className?: string }) {
  if (!SHOW_TODOS) return null;
  const Tag = inline ? "span" : "p";
  return (
    <Tag
      data-todo
      className={cn(
        "rounded-md border border-dashed border-[rgb(255_200_80/0.45)] font-mono text-xs text-[#f5c46b]",
        inline ? "inline-block px-1.5 py-0.5" : "px-3 py-2",
        className,
      )}
    >
      TODO(michal): {note}
    </Tag>
  );
}

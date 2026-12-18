import { SHOW_TODOS } from "@/components/ui/todo";
import { cn } from "@/lib/utils";

/**
 * Labelled stand-in for a capture that visuals hasn't delivered / Michał hasn't approved yet.
 * Dev and previews only (same switch as <Todo>); production renders nothing: never a fake UI.
 */
export function MediaPlaceholder({ note, aspect = "16 / 10", className }: { note: string; aspect?: string; className?: string }) {
  if (!SHOW_TODOS) return null;
  return (
    <div
      data-todo
      style={{ aspectRatio: aspect }}
      className={cn(
        "flex w-full items-center justify-center border border-dashed border-[rgb(255_200_80/0.45)] p-6 text-center font-mono text-xs text-[#f5c46b]",
        className,
      )}
    >
      TODO(michal): {note}
    </div>
  );
}

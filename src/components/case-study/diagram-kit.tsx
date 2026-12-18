/**
 * SVG primitives for the case-study architecture diagrams (server-safe, no hooks).
 * Compose them inside <DiagramFigure> (diagram-figure.tsx), which animates them:
 *   - `data-node` elements fade/rise in, in DOM order;
 *   - `data-draw` paths draw with DrawSVG; `data-tip` arrowheads fade in after their line.
 * Author in DOM order (node, edge, node, edge …) and the sequence follows it.
 * Coordinates are in the figure's viewBox. Text uses mono for labels, sans for sublines.
 */

import { cn } from "@/lib/utils";

export type NodeTone = "default" | "accent" | "muted";

const toneRect: Record<NodeTone, string> = {
  default: "fill-surface-1 stroke-white/20",
  accent: "fill-surface-1 stroke-accent",
  muted: "fill-transparent stroke-white/20 [stroke-dasharray:4_4]",
};

export function Node({
  x,
  y,
  w,
  h,
  title,
  lines = [],
  tone = "default",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  /** Up to two short sublines. */
  lines?: string[];
  tone?: NodeTone;
}) {
  const hasLines = lines.length > 0;
  const titleY = hasLines ? y + 22 : y + h / 2 + 4;
  return (
    <g data-node>
      <rect x={x} y={y} width={w} height={h} rx={8} strokeWidth={1.25} className={toneRect[tone]} />
      <text
        x={x + w / 2}
        y={titleY}
        textAnchor="middle"
        className={cn("fill-fg font-mono", tone === "muted" && "fill-fg-muted")}
        fontSize={13}
        fontWeight={500}
      >
        {title}
      </text>
      {lines.map((line, i) => (
        <text key={line} x={x + w / 2} y={titleY + 18 + i * 15} textAnchor="middle" className="fill-fg-muted" fontSize={11.5}>
          {line}
        </text>
      ))}
    </g>
  );
}

type Dir = "r" | "d" | "l" | "u";

/** A drawn path with an arrowhead at (tx, ty) pointing in `dir`. `d` is the SVG path data. */
export function Edge({
  d,
  tx,
  ty,
  dir,
  tone = "default",
}: {
  d: string;
  tx: number;
  ty: number;
  dir: Dir;
  tone?: "default" | "accent" | "muted";
}) {
  const s = 5;
  const tip: Record<Dir, string> = {
    r: `M${tx} ${ty} l${-s * 1.6} ${-s} v${s * 2} z`,
    l: `M${tx} ${ty} l${s * 1.6} ${-s} v${s * 2} z`,
    d: `M${tx} ${ty} l${-s} ${-s * 1.6} h${s * 2} z`,
    u: `M${tx} ${ty} l${-s} ${s * 1.6} h${s * 2} z`,
  };
  const stroke = tone === "accent" ? "stroke-accent" : tone === "muted" ? "stroke-white/25" : "stroke-white/40";
  const fill = tone === "accent" ? "fill-accent" : tone === "muted" ? "fill-white/25" : "fill-white/40";
  return (
    <g>
      <path
        data-draw
        d={d}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(stroke, tone === "muted" && "[stroke-dasharray:4_4]")}
        {...(tone === "muted" ? { "data-draw-dashed": "" } : {})}
      />
      <path data-tip d={tip[dir]} className={fill} />
    </g>
  );
}

/** A free-floating small label (edge captions, lane titles). */
export function Label({
  x,
  y,
  children,
  anchor = "start",
  tone = "muted",
}: {
  x: number;
  y: number;
  children: string;
  anchor?: "start" | "middle" | "end";
  tone?: "muted" | "faint" | "accent";
}) {
  return (
    <text
      data-node
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={11}
      className={cn("font-mono", tone === "accent" ? "fill-accent" : tone === "faint" ? "fill-fg-faint" : "fill-fg-muted")}
    >
      {children}
    </text>
  );
}

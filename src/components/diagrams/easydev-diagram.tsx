import { DiagramFigure } from "@/components/case-study/diagram-figure";
import { Edge, Label, Node } from "@/components/case-study/diagram-kit";

/** EasyDev: a generated change passes deterministic gates before it is merged; a failing change is refused. Labels reuse profile.ts facts. */
export function EasyDevDiagram() {
  const y = 60;
  const h = 84;
  const w = 130;
  const m = y + h / 2;
  const xs = [30, 210, 390, 570, 780];
  return (
    <DiagramFigure
      title="EasyDev: an AI-generated change passes three deterministic gates in version control, and only then is it merged. A change that fails a gate is refused."
      caption="Generated code cannot be accepted on its author's say-so."
      viewBox="0 0 960 300"
    >
      <Label x={30} y={34} tone="faint">DETERMINISTIC GATES</Label>
      <Node x={xs[0]} y={y} w={w} h={h} title="Change" lines={["AI-generated"]} />
      <Edge d={`M${xs[0] + w} ${m} H${xs[1]}`} tx={xs[1]} ty={m} dir="r" />
      <Node x={xs[1]} y={y} w={w} h={h} title="Gate 1" tone="accent" />
      <Edge d={`M${xs[1] + w} ${m} H${xs[2]}`} tx={xs[2]} ty={m} dir="r" />
      <Node x={xs[2]} y={y} w={w} h={h} title="Gate 2" tone="accent" />
      <Edge d={`M${xs[2] + w} ${m} H${xs[3]}`} tx={xs[3]} ty={m} dir="r" />
      <Node x={xs[3]} y={y} w={w} h={h} title="Gate 3" tone="accent" />
      <Edge d={`M${xs[3] + w} ${m} H${xs[4]}`} tx={xs[4]} ty={m} dir="r" />
      <Node x={xs[4]} y={y} w={w + 40} h={h} title="Merged" lines={["in version control"]} />

      <Edge d={`M${xs[2] + w / 2} ${y + h} V210`} tx={xs[2] + w / 2} ty={210} dir="d" tone="muted" />
      <Node x={xs[2] - 20} y={210} w={w + 40} h={50} title="Refused" lines={[]} tone="muted" />
      <Label x={xs[2] + w / 2 + 14} y={184} tone="faint">a failing gate stops it</Label>
    </DiagramFigure>
  );
}

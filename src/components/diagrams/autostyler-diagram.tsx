import { DiagramFigure } from "@/components/case-study/diagram-figure";
import { Edge, Label, Node } from "@/components/case-study/diagram-kit";

/** AutoStyler++: submission → deterministic checks → LLM layer → verdict, compared with human graders. Labels reuse profile.ts facts. */
export function AutoStylerDiagram() {
  const y = 70;
  const h = 90;
  const w = 170;
  const xs = [30, 270, 510, 750];
  const m = y + h / 2;
  return (
    <DiagramFigure
      title="AutoStyler++ pipeline: a student submission passes deterministic checks, which gate the LLM layer, and produces a verdict inside CodeGrade; the verdicts are compared with human graders, including the cases where they disagreed."
      caption="Deterministic checks gate the LLM layer, so the same submission always produces the same verdict."
      viewBox="0 0 960 300"
    >
      <Label x={30} y={36} tone="faint">INSIDE CODEGRADE</Label>
      <Node x={xs[0]} y={y} w={w} h={h} title="Submission" lines={["a student's C++"]} />
      <Edge d={`M${xs[0] + w} ${m} H${xs[1]}`} tx={xs[1]} ty={m} dir="r" />
      <Node x={xs[1]} y={y} w={w} h={h} title="Deterministic checks" lines={["same input,", "same verdict"]} tone="accent" />
      <Edge d={`M${xs[1] + w} ${m} H${xs[2]}`} tx={xs[2]} ty={m} dir="r" />
      <Label x={(xs[1] + w + xs[2]) / 2} y={m - 8} anchor="middle" tone="faint">gate</Label>
      <Node x={xs[2]} y={y} w={w} h={h} title="LLM layer" lines={["style feedback"]} />
      <Edge d={`M${xs[2] + w} ${m} H${xs[3]}`} tx={xs[3]} ty={m} dir="r" />
      <Node x={xs[3]} y={y} w={w} h={h} title="Verdict" lines={["in under a minute"]} />

      <Edge d={`M${xs[3] + w / 2} ${y + h} V215 H${xs[2] + w / 2}`} tx={xs[2] + w / 2} ty={215} dir="l" tone="muted" />
      <Node x={xs[1] + 40} y={190} w={w + 90} h={50} title="Human graders" lines={[]} tone="muted" />
      <Label x={xs[2] + w / 2 + 14} y={252} tone="faint">compared, including the disagreements</Label>
    </DiagramFigure>
  );
}

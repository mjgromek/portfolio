import { DiagramFigure } from "@/components/case-study/diagram-figure";
import { Edge, Label, Node } from "@/components/case-study/diagram-kit";

const W = 150;
const rowX = [30, 220, 410, 600, 790];
const h = (from: number, to: number, y: number) => `M${from} ${y} H${to}`;

/** Hardware Hub: three lanes. Labels reuse the confirmed facts in profile.ts; nothing here names the company. */
export function HardwareHubDiagram() {
  const a = 40;
  const b = 190;
  const c = 330;
  const ma = a + 42;
  const mb = b + 42;
  const mc = c + 42;
  const cw = 200;
  const cx = [30, 310, 590];
  return (
    <DiagramFigure
      title="Hardware Hub architecture in three lanes: a natural-language query goes to a model that emits a schema-validated filter, SQLite returns rows; an auditor proposes findings and a human disposes; a test-author, an implementer and read-only reviewers work in separate lanes."
      caption="The model emits a filter, not an answer; the auditor proposes and a person disposes."
      viewBox="0 0 960 450"
    >
      <Label x={30} y={26} tone="faint">SEARCH</Label>
      <Node x={rowX[0]} y={a} w={W} h={84} title="Natural-language" lines={["query"]} />
      <Edge d={h(rowX[0] + W, rowX[1], ma)} tx={rowX[1]} ty={ma} dir="r" />
      <Node x={rowX[1]} y={a} w={W} h={84} title="Model" lines={["emits a filter,", "never an answer"]} tone="accent" />
      <Edge d={h(rowX[1] + W, rowX[2], ma)} tx={rowX[2]} ty={ma} dir="r" />
      <Node x={rowX[2]} y={a} w={W} h={84} title="Schema check" lines={["validated filter"]} />
      <Edge d={h(rowX[2] + W, rowX[3], ma)} tx={rowX[3]} ty={ma} dir="r" />
      <Node x={rowX[3]} y={a} w={W} h={84} title="SQLite" lines={["returns rows"]} />
      <Edge d={h(rowX[3] + W, rowX[4], ma)} tx={rowX[4]} ty={ma} dir="r" />
      <Node x={rowX[4]} y={a} w={W} h={84} title="Results" lines={["semantic or keyword,", "labelled"]} />

      <Label x={30} y={176} tone="faint">AUDIT</Label>
      <Node x={rowX[0]} y={b} w={W} h={84} title="Auditor" lines={["a model"]} tone="accent" />
      <Edge d={h(rowX[0] + W, rowX[1], mb)} tx={rowX[1]} ty={mb} dir="r" />
      <Node x={rowX[1]} y={b} w={W} h={84} title="Findings" lines={["proposed"]} />
      <Edge d={h(rowX[1] + W, rowX[2], mb)} tx={rowX[2]} ty={mb} dir="r" />
      <Node x={rowX[2]} y={b} w={W} h={84} title="Human" lines={["disposes"]} />
      <Label x={rowX[3]} y={mb + 4}>the auditor never writes state</Label>

      <Label x={30} y={316} tone="faint">BUILD</Label>
      <Node x={cx[0]} y={c} w={cw} h={84} title="test-author" lines={["can only touch tests/"]} />
      <Edge d={h(cx[0] + cw, cx[1], mc)} tx={cx[1]} ty={mc} dir="r" />
      <Label x={(cx[0] + cw + cx[1]) / 2} y={mc - 8} anchor="middle" tone="faint">red test</Label>
      <Node x={cx[1]} y={c} w={cw} h={84} title="implementer" lines={["can only touch app/"]} />
      <Edge d={h(cx[1] + cw, cx[2], mc)} tx={cx[2]} ty={mc} dir="r" />
      <Label x={(cx[1] + cw + cx[2]) / 2} y={mc - 8} anchor="middle" tone="faint">green</Label>
      <Node x={cx[2]} y={c} w={cw} h={84} title="reviewers" lines={["no write access"]} tone="accent" />
    </DiagramFigure>
  );
}

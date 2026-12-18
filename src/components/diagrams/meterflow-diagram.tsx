import { DiagramFigure } from "@/components/case-study/diagram-figure";
import { Edge, Label, Node } from "@/components/case-study/diagram-kit";

const W = 150;
const rowX = [30, 220, 410, 600, 790];
const h = (from: number, to: number, y: number) => `M${from} ${y} H${to}`;

/** MeterFlow: ingest chain, then reads fan out from SQLite. Labels reuse the confirmed facts in profile.ts. */
export function MeterflowDiagram() {
  const y1 = 40;
  const mid = y1 + 42;
  const outs = [
    { x: 30, w: 170, title: "REST API", lines: ["15-minute consumption"] },
    { x: 230, w: 150, title: "Parquet export", lines: [] as string[] },
    { x: 410, w: 190, title: "React dashboard", lines: [] as string[] },
    { x: 630, w: 300, title: "MCP server", lines: ["read-only", "list_meters · get_consumption · find_gaps"], accent: true },
  ];
  return (
    <DiagramFigure
      title="MeterFlow architecture: simulated meters send readings to the API, which queues them through a bounded channel to a background service that stores them in SQLite; reads fan out to a REST API, a Parquet export, a React dashboard and a read-only MCP server."
      caption="Every read path hangs off the same SQLite store. All data is synthetic."
      viewBox="0 0 960 430"
    >
      <Label x={30} y={26} tone="faint">INGEST</Label>
      <Node x={rowX[0]} y={y1} w={W} h={84} title="Simulated meters" lines={["a reading every", "5 minutes"]} />
      <Edge d={h(rowX[0] + W, rowX[1], mid)} tx={rowX[1]} ty={mid} dir="r" />
      <Node x={rowX[1]} y={y1} w={W} h={84} title="API" lines={["validates", "and queues"]} />
      <Edge d={h(rowX[1] + W, rowX[2], mid)} tx={rowX[2]} ty={mid} dir="r" />
      <Node x={rowX[2]} y={y1} w={W} h={84} title="Bounded channel" lines={["queue"]} />
      <Edge d={h(rowX[2] + W, rowX[3], mid)} tx={rowX[3]} ty={mid} dir="r" />
      <Node x={rowX[3]} y={y1} w={W} h={84} title="Background service" lines={["stores readings"]} />
      <Edge d={h(rowX[3] + W, rowX[4], mid)} tx={rowX[4]} ty={mid} dir="r" />
      <Node x={rowX[4]} y={y1} w={W} h={84} title="SQLite" lines={["EF Core"]} tone="accent" />

      <Label x={30} y={214} tone="faint">SERVE</Label>
      {outs.map((o) => {
        const cx = o.x + o.w / 2;
        return (
          <g key={o.title}>
            <Edge d={`M860 ${y1 + 84} V176 H${cx} V240`} tx={cx} ty={240} dir="d" tone={o.accent ? "accent" : "default"} />
            <Node x={o.x} y={240} w={o.w} h={84} title={o.title} lines={o.lines} tone={o.accent ? "accent" : "default"} />
          </g>
        );
      })}
      <Edge d="M780 324 V362" tx={780} ty={362} dir="d" tone="muted" />
      <Node x={680} y={362} w={200} h={44} title="write tools" tone="muted" />
      <Label x={896} y={388}>rejected</Label>
    </DiagramFigure>
  );
}

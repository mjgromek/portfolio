/**
 * Proof figures for the Selected Work rows: one artifact per case study that shows the claim
 * the row makes, instead of a shrunk screenshot. Built in HTML so text stays at reading size
 * at every width. Every string is a fact from CONTENT.md (through profile.ts citations) or a
 * structural label taken from those facts (paths, tool names). Server components, no motion.
 */

import { Check, X } from "lucide-react";

import { citations, type CitationId, type ProjectSlug } from "@/content/profile";
import { cn } from "@/lib/utils";

function fact(id: CitationId): string {
  const f = citations.get(id);
  if (!f) throw new Error(`proofs: unknown fact ${id}`);
  return f.text;
}

function Proof({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure className="flex h-full flex-col">
      <div className="flex-1">{children}</div>
      <figcaption className="mt-6 border-t border-hairline pt-4 text-sm text-pretty text-fg-muted">{caption}</figcaption>
    </figure>
  );
}

/** ADR-0017: what the MCP server exposes, and what was rejected. */
function MeterflowProof() {
  const exposed = ["list_meters", "get_consumption(ean, from, to)", "find_gaps(from, to)"];
  const rejected = [
    { what: "write tools", why: "an agent should not create or delete readings" },
    { what: "MCP tools reading SQLite directly", why: "a second data path that can drift" },
    { what: "one generic \u201cquery\u201d tool", why: "agents choose better between specific, well-described tools" },
  ];
  return (
    <Proof caption="The MCP server's tool surface, from ADR-0017.">
      <p className="text-sm font-medium text-fg">Exposed to AI agents</p>
      <ul className="mt-3 flex flex-col gap-2">
        {exposed.map((t) => (
          <li key={t} className="flex items-center gap-3 font-mono text-sm text-fg">
            <Check aria-hidden className="size-4 shrink-0 text-accent" strokeWidth={2} />
            <span className="break-all">{t}</span>
            <span className="sr-only">(read-only)</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm font-medium text-fg">Rejected</p>
      <ul className="mt-3 flex flex-col gap-3">
        {rejected.map((r) => (
          <li key={r.what} className="grid grid-cols-[1rem_1fr] gap-x-3 text-sm">
            <X aria-hidden className="mt-0.5 size-4 text-fg-faint" strokeWidth={2} />
            <span className="text-fg-muted">
              <span className="text-fg-muted line-through decoration-fg-faint">{r.what}</span>
              <span className="block text-fg-faint">{r.why}</span>
            </span>
          </li>
        ))}
      </ul>
    </Proof>
  );
}

/** Hardware Hub: who may write where. The cell squares echo the contribution grid. */
function HardwareHubProof() {
  const dirs = ["tests/", "app/"] as const;
  const rows: { who: string; writes: (typeof dirs)[number] | null }[] = [
    { who: "test-author", writes: "tests/" },
    { who: "implementer", writes: "app/" },
    { who: "review agents", writes: null },
  ];
  return (
    <Proof caption={fact("proj.hub.test-author").split(". ")[1] + "."}>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Write access by agent</caption>
        <thead>
          <tr>
            <th scope="col" className="pb-3 text-left font-medium text-fg">
              Write access
            </th>
            {dirs.map((d) => (
              <th key={d} scope="col" className="w-20 pb-3 text-center font-mono font-normal text-fg-muted sm:w-28">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.who} className="border-t border-hairline">
              <th scope="row" className="py-3 text-left font-mono font-normal text-fg">
                {r.who}
              </th>
              {dirs.map((d) => {
                const yes = r.writes === d;
                return (
                  <td key={d} className="py-3 text-center">
                    <span
                      aria-hidden
                      className={cn(
                        "inline-block size-5 rounded-cell align-middle",
                        yes ? "bg-accent" : "border border-white/12",
                      )}
                    />
                    <span className="sr-only">{yes ? "writes" : "no write access"}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Proof>
  );
}

/** AutoStyler++: the deterministic gate sits before the LLM. */
function AutostylerProof() {
  const steps = [
    { label: "Student submission" },
    { label: "Deterministic checks", gate: true },
    { label: "LLM layer" },
    { label: "Verdict" },
  ];
  return (
    <Proof caption={fact("proj.autostyler.deterministic-gate")}>
      <ol className="flex flex-col">
        {steps.map((s, i) => (
          <li key={s.label} className="flex flex-col">
            {i > 0 ? <span aria-hidden className="ml-5 h-5 w-px bg-white/20" /> : null}
            <span
              className={cn(
                "flex items-center gap-3 rounded-lg border px-4 py-3 text-sm",
                s.gate ? "border-accent text-fg" : "border-white/12 text-fg-muted",
              )}
            >
              <span className="font-mono text-xs text-fg-faint">{i + 1}</span>
              {s.label}
              {s.gate ? <span className="sr-only">(gates the LLM layer)</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </Proof>
  );
}

/** EasyDev: the hook test run (Michał, 2026-12-18: the script ends "28 passed, 0 failed"). */
function EasydevProof() {
  return (
    <Proof caption={fact("proj.easydev.hook-tests")}>
      <pre className="overflow-x-auto rounded-lg border border-white/8 bg-bg p-4 font-mono text-sm leading-relaxed">
        <code>
          <span className="text-fg-faint">$ </span>
          <span className="text-fg">./hooks/test/run-hook-tests.sh</span>
          {"\n"}
          <span className="text-accent">28 passed</span>
          <span className="text-fg-muted">, 0 failed</span>
        </code>
      </pre>
      <p className="mt-5 text-sm text-fg-muted">{fact("proj.easydev.small")}</p>
    </Proof>
  );
}

export const proofs: Record<ProjectSlug, () => React.ReactElement> = {
  meterflow: MeterflowProof,
  "hardware-hub": HardwareHubProof,
  autostyler: AutostylerProof,
  easydev: EasydevProof,
};

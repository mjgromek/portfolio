import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { gates } from "../../src/components/footer/gates";
import { expect, test } from "../support/fixtures";

// No browser needed: run once, not per project.
test.beforeEach(({}, info) => test.skip(info.project.name !== "chromium-1440", "static check, runs once"));

const ci = readFileSync(path.join(process.cwd(), ".github/workflows/ci.yml"), "utf8");
const runLines = [...ci.matchAll(/^\s*(?:- )?run:\s*(.+)$/gm)].map((m) => m[1].trim());
const uses = runLines.join("\n");

/** Each footer gate label ↔ the ci.yml command that proves it runs. Add a row when adding a gate. */
const MAP: { label: RegExp; ci: RegExp }[] = [
  { label: /^typecheck/i, ci: /npm run typecheck/ },
  { label: /^lint/i, ci: /npm run lint/ },
  { label: /content check/i, ci: /npm run check:content/ },
  { label: /impeccable/i, ci: /impeccable detect/ },
  { label: /production build/i, ci: /npm run build/ },
  { label: /playwright/i, ci: /playwright test/ },
  { label: /lighthouse/i, ci: /lhci autorun/ },
];

test("every gate the footer lists is a step in ci.yml", () => {
  for (const gate of gates) {
    const row = MAP.find((m) => m.label.test(gate));
    expect(row, `gate "${gate}" has no mapping in tests/e2e/gates.spec.ts`).toBeTruthy();
    expect(uses, `footer claims "${gate}" but ci.yml has no step matching ${row!.ci}`).toMatch(row!.ci);
  }
});

test("every ci.yml gate step is listed in the footer", () => {
  for (const { label, ci: re } of MAP) {
    if (!re.test(uses)) continue;
    expect(gates.some((g) => label.test(g)), `ci.yml runs ${re} but the footer does not list it`).toBe(true);
  }
});

test("Playwright gate label names the specs that exist", () => {
  const label = gates.find((g) => /playwright/i.test(g))!;
  const specs = readdirSync("tests/e2e").map((f) => f.replace(".spec.ts", ""));
  const alias: Record<string, string> = { "reduced motion": "reduced-motion" };
  const named = label.split(":")[1].split(",").map((s) => s.trim().toLowerCase());
  for (const n of named) expect(specs, `label lists "${n}" with no spec`).toContain(alias[n] ?? n);
});

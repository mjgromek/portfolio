#!/usr/bin/env node
// Write progress/<agent>.json with a fresh updatedAt. Usage:
//   node scripts/progress.mjs <agent> '<json patch>'
// The patch is merged over the existing file (arrays are replaced, not merged).
import { readFile, writeFile, mkdir } from "node:fs/promises";

const [agent, patchJson = "{}"] = process.argv.slice(2);
if (!agent) {
  console.error("usage: node scripts/progress.mjs <agent> '<json patch>'");
  process.exit(1);
}
const file = new URL(`../progress/${agent}.json`, import.meta.url);
let current = { agent, status: "working", current: "", done: [], next: [], blockers: [], links: [] };
try {
  current = JSON.parse(await readFile(file, "utf8"));
} catch {}
const next = { ...current, ...JSON.parse(patchJson), agent, updatedAt: new Date().toISOString() };
await mkdir(new URL("../progress/", import.meta.url), { recursive: true });
await writeFile(file, JSON.stringify(next, null, 2) + "\n");
console.log(`progress/${agent}.json → ${next.status}: ${next.current}`);

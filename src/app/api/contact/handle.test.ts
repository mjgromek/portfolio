import assert from "node:assert/strict";
import { test } from "node:test";

import { handleContact, subjectFor, type Mail } from "./handle";

const good = {
  intent: "internship",
  name: "Ada",
  email: "ada@example.com",
  message: "Hello there",
  company: "Acme",
  timeline: "next week",
  website: "",
  elapsed: "5000",
};

function harness() {
  const sent: Mail[] = [];
  return { sent, deps: { to: "me@example.com", send: async (m: Mail) => void sent.push(m) } };
}

test("sends with reply-to, intent subject tag, and drops hidden-field values", async () => {
  const { sent, deps } = harness();
  assert.deepEqual(await handleContact(good, deps), { ok: true });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].replyTo, "ada@example.com");
  assert.equal(sent[0].subject, "[Internship] Message from Ada");
  assert.match(sent[0].text, /Company: Acme/);
  assert.doesNotMatch(sent[0].text, /Timeline/);
});

test("honeypot and <3s fills return neutral ok without sending", async () => {
  const a = harness();
  assert.deepEqual(await handleContact({ ...good, website: "x" }, a.deps), { ok: true });
  const b = harness();
  assert.deepEqual(await handleContact({ ...good, elapsed: "2999" }, b.deps), { ok: true });
  const c = harness();
  assert.deepEqual(await handleContact({ ...good, elapsed: "" }, c.deps), { ok: true });
  assert.equal(a.sent.length + b.sent.length + c.sent.length, 0);
});

test("invalid input reports fields; bad intent rejected", async () => {
  const { sent, deps } = harness();
  const r = await handleContact({ ...good, email: "nope", name: " " }, deps);
  assert.equal(r.ok, false);
  assert.ok(r.ok === false && r.error === "invalid" && r.fields.email && r.fields.name);
  const r2 = await handleContact({ ...good, intent: "spam" }, deps);
  assert.equal(r2.ok, false);
  assert.equal(sent.length, 0);
});

test("sender failure yields a failed result", async () => {
  const r = await handleContact(good, { to: "x", send: async () => { throw new Error("boom"); } });
  assert.deepEqual(r, { ok: false, error: "failed" });
});

test("subject can't carry newlines", () => {
  const s = subjectFor({ intent: "hi", name: "A\r\nBcc: x", email: "a@b.co", message: "m" });
  assert.ok(!/[\r\n]/.test(s));
});

test("bots get ok even when mail is not configured", async () => {
  const unconfigured = () => {
    throw new Error("not configured");
  };
  assert.deepEqual(await handleContact({ ...good, website: "x" }, unconfigured), { ok: true });
  assert.deepEqual(await handleContact({ ...good, elapsed: "100" }, unconfigured), { ok: true });
  assert.deepEqual(await handleContact(good, unconfigured), { ok: false, error: "failed" });
});

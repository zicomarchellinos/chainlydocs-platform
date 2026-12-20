"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { createStore } = require("../src/store");

test("templates list has 8 letter templates", () => {
  const s = createStore();
  assert.strictEqual(s.listTemplates().length, 8);
  assert.ok(s.listTemplates().some((t) => t.id === "lamaran"));
});
test("letter numbers increment with roman month", () => {
  const s = createStore();
  const d = new Date(2026, 11, 20);
  assert.strictEqual(s.nextNumber("u", d), "001/CD/XII/2026");
  assert.strictEqual(s.nextNumber("u", d), "002/CD/XII/2026");
  assert.strictEqual(s.nextNumber("other", d), "001/CD/XII/2026");
});
test("drafts save, list, delete per user", () => {
  const s = createStore();
  const d = s.saveDraft("u", { templateId: "izin", name: "Izin", values: { alasan: "sakit" } });
  assert.strictEqual(s.listDrafts("u").length, 1);
  assert.strictEqual(s.listDrafts("other").length, 0);
  assert.strictEqual(s.deleteDraft("u", d.id), true);
  assert.strictEqual(s.deleteDraft("u", d.id), false);
});
test("unknown template rejected", () => {
  const s = createStore();
  assert.throws(() => s.saveDraft("u", { templateId: "nope" }), /unknown template/);
});
test("activity logging validates type", () => {
  const s = createStore();
  s.logActivity("u", "surat", "Surat Lamaran");
  assert.throws(() => s.logActivity("u", "hack", "x"), /invalid type/);
});
test("stats counts by type and day range", () => {
  const s = createStore();
  s.logActivity("u", "surat", "a"); s.logActivity("u", "merge", "b"); s.logActivity("u", "merge", "c");
  const st = s.stats("u", 7);
  assert.strictEqual(st.total, 3);
  assert.strictEqual(st.inRange, 3);
  assert.strictEqual(st.byType.merge, 2);
  assert.strictEqual(st.perDay.length, 7);
  assert.strictEqual(st.perDay[6].count, 3);
});
test("stats 30 day range", () => {
  const s = createStore();
  assert.strictEqual(s.stats("u", 30).perDay.length, 30);
});
test("parseRange handles ranges, singles, dedupe, bounds", () => {
  const s = createStore();
  assert.deepStrictEqual(s.parseRange("1-3,5", 10), [1, 2, 3, 5]);
  assert.deepStrictEqual(s.parseRange("3-1,2", 10), [1, 2, 3]);
  assert.deepStrictEqual(s.parseRange("9-20", 10), [9, 10]);
  assert.strictEqual(s.parseRange("abc", 10), null);
  assert.strictEqual(s.parseRange("", 10), null);
});
test("signature name stored per user", () => {
  const s = createStore();
  assert.strictEqual(s.setSignatureName("u", "Budi"), "Budi");
  assert.strictEqual(s.setSignatureName("other", ""), "");
});
test("drafts capped at 30", () => {
  const s = createStore();
  for (let i = 0; i < 35; i++) s.saveDraft("u", { templateId: "kuasa" });
  assert.strictEqual(s.listDrafts("u").length, 30);
});

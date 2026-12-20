"use strict";
// ChainlyDocs store (in-memory mirror of the demo's localStorage model).
// Document files themselves are never stored server-side; only metadata.
const TEMPLATES = [
  { id: "lamaran", name: "Surat Lamaran Kerja", category: "Karier" },
  { id: "izin", name: "Surat Izin Tidak Masuk", category: "Pekerjaan" },
  { id: "keterangan", name: "Surat Keterangan", category: "Umum" },
  { id: "kuasa", name: "Surat Kuasa", category: "Hukum" },
  { id: "undangan", name: "Surat Undangan", category: "Umum" },
  { id: "resign", name: "Surat Pengunduran Diri", category: "Karier" },
  { id: "penawaran", name: "Surat Penawaran", category: "Bisnis" },
  { id: "beritaacara", name: "Berita Acara", category: "Umum" },
];
const TYPES = ["surat", "extract", "merge", "ttd"];
function createStore() {
  const users = new Map(); // userId -> {drafts:[], activity:[], signatureName:"", seq:0}
  const ensure = (u) => {
    if (!users.has(u)) users.set(u, { drafts: [], activity: [], signatureName: "", seq: 0 });
    return users.get(u);
  };
  let seq = 0;
  return {
    TEMPLATES, TYPES,
    listTemplates() { return TEMPLATES.map((t) => ({ ...t })); },
    nextNumber(user, date = new Date()) {
      const s = ensure(user); s.seq += 1;
      const rom = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"][date.getMonth()];
      return `${String(s.seq).padStart(3, "0")}/CD/${rom}/${date.getFullYear()}`;
    },
    saveDraft(user, draft = {}) {
      const tpl = TEMPLATES.find((t) => t.id === draft.templateId);
      if (!tpl) throw new Error("unknown template");
      const s = ensure(user);
      const d = { id: "draft-" + (++seq), templateId: tpl.id,
        name: String(draft.name || tpl.name).slice(0, 160),
        values: draft.values && typeof draft.values === "object" ? draft.values : {},
        at: new Date().toISOString() };
      s.drafts.unshift(d); s.drafts = s.drafts.slice(0, 30);
      return d;
    },
    listDrafts(user) { return ensure(user).drafts; },
    deleteDraft(user, id) {
      const s = ensure(user); const before = s.drafts.length;
      s.drafts = s.drafts.filter((d) => d.id !== id);
      return s.drafts.length < before;
    },
    logActivity(user, type, title) {
      if (!TYPES.includes(type)) throw new Error("invalid type");
      const s = ensure(user);
      const entry = { id: "act-" + (++seq), type,
        title: String(title || type).slice(0, 200), ts: Date.now() };
      s.activity.unshift(entry); s.activity = s.activity.slice(0, 300);
      return entry;
    },
    stats(user, days = 7, now = Date.now()) {
      const s = ensure(user);
      const byType = { surat: 0, extract: 0, merge: 0, ttd: 0 };
      const perDay = [];
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i);
        perDay.push({ date: d.toISOString().slice(0, 10), count: 0 });
      }
      let inRange = 0;
      for (const a of s.activity) {
        if (byType[a.type] != null) byType[a.type] += 1;
        const key = new Date(a.ts).toISOString().slice(0, 10);
        const day = perDay.find((d) => d.date === key);
        if (day) { day.count += 1; inRange += 1; }
      }
      return { days, inRange, total: s.activity.length, drafts: s.drafts.length, byType, perDay };
    },
    setSignatureName(user, name) {
      ensure(user).signatureName = String(name || "").slice(0, 120);
      return ensure(user).signatureName;
    },
    parseRange(str, total) {
      const out = [];
      if (!str || !String(str).trim()) return null;
      for (const part of String(str).split(",")) {
        const p = part.trim(); if (!p) continue;
        const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
        if (m) { let a = +m[1], b = +m[2]; if (a > b) [a, b] = [b, a];
          for (let i = a; i <= b; i++) if (i >= 1 && i <= total && !out.includes(i)) out.push(i); }
        else if (/^\d+$/.test(p)) { const i = +p;
          if (i >= 1 && i <= total && !out.includes(i)) out.push(i); }
        else return null;
      }
      return out.length ? out.sort((a, b) => a - b) : null;
    },
  };
}
module.exports = { createStore, TEMPLATES, TYPES };

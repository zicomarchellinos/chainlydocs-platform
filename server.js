"use strict";
// ChainlyDocs backend: serves the static demo and mirrors metadata APIs.
// Files are processed in the browser and never uploaded here.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { createStore } = require("./src/store");

const store = createStore();
const PORT = process.env.PORT || 4175;
const INDEX = path.join(__dirname, "public", "index.html");

function json(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise((resolve) => {
    let d = "";
    req.on("data", (c) => { d += c; if (d.length > 1e6) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(d || "{}")); } catch { resolve({}); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const user = req.headers["x-chainly-user"] || "guest";
  try {
    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(INDEX));
    }
    if (url.pathname === "/api/health") return json(res, 200, { ok: true, app: "chainlydocs" });
    if (url.pathname === "/api/templates" && req.method === "GET")
      return json(res, 200, { templates: store.listTemplates() });
    if (url.pathname === "/api/number" && req.method === "POST")
      return json(res, 200, { number: store.nextNumber(user) });
    if (url.pathname === "/api/drafts" && req.method === "GET")
      return json(res, 200, { drafts: store.listDrafts(user) });
    if (url.pathname === "/api/drafts" && req.method === "POST")
      return json(res, 201, { draft: store.saveDraft(user, await body(req)) });
    const dm = url.pathname.match(/^\/api\/drafts\/([\w-]+)$/);
    if (dm && req.method === "DELETE")
      return store.deleteDraft(user, dm[1])
        ? json(res, 200, { deleted: true }) : json(res, 404, { error: "not found" });
    if (url.pathname === "/api/activity" && req.method === "POST") {
      const b = await body(req);
      return json(res, 201, { entry: store.logActivity(user, b.type, b.title) });
    }
    if (url.pathname === "/api/stats" && req.method === "GET") {
      const days = url.searchParams.get("days") === "30" ? 30 : 7;
      return json(res, 200, { stats: store.stats(user, days) });
    }
    if (url.pathname === "/api/signature" && req.method === "POST") {
      const b = await body(req);
      return json(res, 200, { signatureName: store.setSignatureName(user, b.name) });
    }
    return json(res, 404, { error: "not found" });
  } catch (e) {
    return json(res, 400, { error: e.message });
  }
});
if (require.main === module) server.listen(PORT, () => console.log("ChainlyDocs http://localhost:" + PORT));
module.exports = server;

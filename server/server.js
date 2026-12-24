/* Node.js server: serves the built React app and a small JSON API */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = resolve(root, "dist");
const data = JSON.parse(readFileSync(join(root, "src/data/core.json"), "utf8"));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

const send = (res, code, type, body) => { res.writeHead(code, { "Content-Type": type + "; charset=utf-8" }); res.end(body); };
const json = (res, value) => send(res, 200, "application/json", JSON.stringify(value));

export const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const l = Math.max(0, data.L.findIndex(x => x[0] === url.searchParams.get("lang")));
    if (url.pathname === "/api/search") {
      const q = (url.searchParams.get("q") || "").trim().toLowerCase();
      return json(res, data.D.filter(d => !q || (d[1].join() + d[2].join()).toLowerCase().includes(q))
        .map(d => ({ category: data.C[d[0]][l], title: d[1][l], text: d[2][l] })));
    }
    if (url.pathname === "/api/jobs")
      return json(res, data.SH.c.flatMap(([key, , , shops]) => shops.map(([name, link]) => ({ category: data.SH.t[key][l], name, link }))));
    const file = resolve(dist, "." + decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
    if (!file.startsWith(dist + sep)) return send(res, 403, "text/plain", "Forbidden");
    send(res, 200, types[extname(file)] || "application/octet-stream", await readFile(file));
  } catch {
    send(res, 404, "text/plain", "Not found");
  }
});

const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`http://localhost:${port}`));

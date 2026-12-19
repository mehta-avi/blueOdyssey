// Tiny local preview server, no dependencies.  npm run dev  ->  http://localhost:4321
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "site");
const port = Number(process.env.PORT) || 4321;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

http.createServer((req, res) => {
  let file;
  try { file = path.join(root, decodeURIComponent(req.url.split("?")[0])); } catch { res.writeHead(400).end(); return; }
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  if (file.endsWith(path.sep) || file === root) file = path.join(file, "index.html");
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found"); return; }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" }).end(data);
  });
}).listen(port, "localhost", () => console.log(`Blue Odyssey: http://localhost:${port}`));

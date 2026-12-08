// Servidor local sem dependências: node server.js (abre http://localhost:3000)
const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const root = __dirname;
const port = Number(process.env.PORT) || 3000;
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".json": "application/json",
};

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  const file = path.join(root, url === "/" ? "index.html" : url);
  if (!file.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end("Não encontrado");
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
});

server.on("error", (err) => {
  console.error(err.code === "EADDRINUSE" ? `A porta ${port} já está em uso. Feche o outro servidor ou use PORT=3001.` : err);
  process.exit(1);
});

server.listen(port, () => {
  const address = `http://localhost:${port}`;
  console.log(`Site da Atribi no ar em ${address}  (Ctrl+C para parar)`);
  const open = process.platform === "win32" ? `start "" ${address}` : process.platform === "darwin" ? `open ${address}` : `xdg-open ${address}`;
  exec(open);
});

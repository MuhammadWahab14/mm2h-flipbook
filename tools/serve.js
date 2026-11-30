'use strict';
/** Tiny static server for local use: node tools/serve.js [port]  ->  http://localhost:4100/ */
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = process.argv[3] ? path.resolve(process.argv[3]) : path.join(__dirname, '..'); // optional: serve another folder, e.g. dist
const port = Number(process.argv[2]) || 4100;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };

http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  let file = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`Flipbook running at http://localhost:${port}/`));

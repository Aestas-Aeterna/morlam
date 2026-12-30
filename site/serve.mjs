// Shows the built website on this computer: npm run site:serve, then open the address it prints.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'out');
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', woff2: 'font/woff2' };
if (!fs.existsSync(path.join(OUT, 'index.html'))) { console.error('Build the site first: npm run site'); process.exit(1); }
const PORT = +(process.env.PORT ?? 8080);
http.createServer((q, r) => {
  let f; try { f = path.resolve(OUT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { r.writeHead(400); return r.end(); }
  if (f !== OUT && !f.startsWith(OUT + path.sep)) { r.writeHead(404); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end('not found'); }
  r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] ?? 'application/octet-stream', 'content-length': fs.statSync(f).size }); fs.createReadStream(f).pipe(r);
}).listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}/  (Ctrl+C stops it)`));

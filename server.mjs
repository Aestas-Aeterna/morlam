// Local server for the Morlam studio, shared by the npm version (npx morlam) and the desktop app (Electron).
// Fully offline: the studio, Strudel, the Morlam core and the sound pack are all served locally.
//
//   import { startStudio } from 'morlam-lang/server';
//   const { url, close } = await startStudio({ port: 0, soundsDir });
//
// paths:
//   /                → redirects to /studio/
//   /studio/…        → studio/ (the interface)
//   /strudel/web.js  → the @strudel/web bundle
//   /src/…           → the Morlam core (ES modules)
//   /play            → the file of `morlam play` (only there): GET its text, /play/events says when it was saved, POST what happened when it ran
//   /sounds/…        → the sound pack (strudel.json, Opus samples, morlam-synths.js)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.wasm': 'application/wasm', '.onnx': 'application/octet-stream',
  '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.flac': 'audio/flac',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
};

function strudelWebPath() {
  try { return require.resolve('@strudel/web/dist/index.js'); } catch (e) {}
  const p = path.join(ROOT, 'node_modules/@strudel/web/dist/index.js');
  return fs.existsSync(p) ? p : null;
}

// map a URL to a file inside the folder safely (never outside it)
function inside(dir, rel) {
  const p = path.resolve(dir, '.' + path.posix.normalize('/' + decodeURIComponent(rel)));
  return p === dir || p.startsWith(dir + path.sep) ? p : null;
}

export function startStudio({ port = 0, host = '127.0.0.1', soundsDir, studioDir, playFile, onPlayed, log = false } = {}) {
  const dirs = {
    studio: path.resolve(studioDir ?? process.env.MORLAM_STUDIO ?? path.join(ROOT, 'studio')),
    src: path.join(ROOT, 'src'),
    sounds: path.resolve(soundsDir ?? process.env.MORLAM_SOUNDS ?? path.join(ROOT, 'sounds')),
  };
  const strudel = strudelWebPath();
  const send = (res, file, status = 200) => {
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('Not found: ' + path.basename(file)); }
      res.writeHead(status, { 'content-type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'content-length': st.size, 'cache-control': 'no-cache' });
      fs.createReadStream(file).pipe(res);
    });
  };
  // one file that is written in another editor: the page asks for it, hears of every save, and reports back
  const listeners = new Set();
  const shown = () => JSON.stringify({ name: path.basename(playFile), path: playFile, text: fs.readFileSync(playFile, 'utf8').replace(/^\uFEFF/, '') });
  const follow = (req, res, p) => {
    const at = req.headers.host ?? '';   // the port may differ: an editor connected to another computer forwards it
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(at) || (req.headers.origin && req.headers.origin !== 'http://' + at)) { res.writeHead(403); return res.end(); }   // not for other web pages
    if (p === '/play/events') { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' }); res.write('retry: 500\n\n'); listeners.add(res); res.on('close', () => listeners.delete(res)); return; }
    if (req.method !== 'POST') { try { const t = shown(); res.writeHead(200, { 'content-type': MIME['.json'], 'cache-control': 'no-cache' }); return res.end(t); } catch (e) { res.writeHead(404); return res.end(); } }
    let body = ''; req.on('data', (d) => { if ((body += d).length > 1e5) req.destroy(); });
    req.on('end', () => { try { onPlayed?.(JSON.parse(body)); } catch (e) {} res.writeHead(204); res.end(); });
  };
  if (playFile) {
    let last = null;
    // asks the disk 4 times a second: works on every system and network folder, and with editors that replace the file when they save
    const look = () => { let t; try { t = shown(); } catch (e) { return; } if (t === last || (last !== null && !JSON.parse(t).text)) return; if (last !== null) for (const r of listeners) r.write(`data: ${t}\n\n`); last = t; };
    look(); fs.watchFile(playFile, { interval: 250 }, look);
  }
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const p = u.pathname;
    if (log) console.log(req.method, p);
    if (playFile && /^\/play(\/events)?$/.test(p)) return follow(req, res, p);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    if (p === '/favicon.ico') { res.writeHead(204); return res.end(); }
    if (p === '/' || p === '/studio') { res.writeHead(302, { location: '/studio/' }); return res.end(); }
    if (p === '/strudel/web.js') return strudel ? send(res, strudel) : (res.writeHead(500), res.end('@strudel/web is missing; please reinstall'));
    const m = p.match(/^\/(studio|src|sounds)(\/.*)$/);
    if (m) {
      let rel = m[2];
      if (m[1] === 'studio' && rel.endsWith('/')) rel += 'index.html';
      const file = inside(dirs[m[1]], rel);
      if (file) return send(res, file);
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      const a = server.address();
      resolve({ url: `http://${host}:${a.port}/studio/`, port: a.port, server, dirs, close: () => { if (playFile) fs.unwatchFile(playFile); for (const r of listeners) r.end(); return new Promise((r) => server.close(r)); } });
    });
  });
}

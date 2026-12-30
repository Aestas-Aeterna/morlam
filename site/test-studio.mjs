// Opens the studio of the built website under /morlam/, as GitHub Pages serves it, and plays code in it. node site/test-studio.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import puppeteer from 'puppeteer-core';
const SITE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(SITE, 'out'), TYPE = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', ogg: 'audio/ogg', wav: 'audio/wav', woff2: 'font/woff2' };
const bad = [], srv = http.createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(OUT, p.replace(/^\/morlam/, '').replace(/\/$/, '/index.html')); if (p === '/favicon.ico') { r.writeHead(204); return r.end(); } if (!p.startsWith('/morlam/') || !fs.existsSync(f)) { bad.push('404 ' + p); r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] ?? 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }), page = await b.newPage();
page.on('pageerror', (e) => bad.push('page error: ' + e.message)); page.on('request', (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith('http://127.0.0.1')) bad.push('asks another server: ' + r.url()); });
await page.goto(`http://127.0.0.1:${srv.address().port}/morlam/studio/`); await page.waitForFunction('window.__ready === true', { timeout: 60000 });
const CODES = { ...Object.fromEntries(['khaen', 'phin', 'klong'].map((n) => [n, fs.readFileSync(path.join(SITE, `../examples/solos/${n}.morlam`), 'utf8')])), effects: "setcpm(130/4)\nkick.groove('four').bank('tr909').duck()\nsaw: supersaw.play('[1,3] _ _ _').distort(1).indoor(5)", 'open air': "khaen.play('1 2 3 5').outdoor(30)" };
for (const [name, code] of Object.entries(CODES)) {
  const r = await page.evaluate(async (code) => {
    window.__evalError = null; window.__studio.editor.set(code); await window.__studio.run(); if (window.__evalError) return { err: String(window.__evalError.message ?? window.__evalError) };
    const c = getAudioContext(), a = c.createAnalyser(), d = new Float32Array(a.fftSize = 8192); getSuperdoughAudioController().output.destinationGain.connect(a); let peak = 0; const t = performance.now(); while (performance.now() - t < 8000 && peak < .02) { await new Promise((k) => setTimeout(k, 100)); a.getFloatTimeDomainData(d); for (const x of d) peak = Math.max(peak, Math.abs(x)); } return { peak };
  }, code);
  if (r.err || r.peak < .02) bad.push(`${name}: ${r.err ?? 'no sound, peak ' + r.peak}`); else console.log(`✓ ${name}: peak ${r.peak.toFixed(2)}`);
}
if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
await b.close(); srv.close(); for (const x of new Set(bad)) console.log('✗', x); process.exitCode = bad.length ? 1 : 0;

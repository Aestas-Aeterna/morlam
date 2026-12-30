// In Chrome: a long reverb played in two pieces (src/engine.mjs) is the same reverb as Strudel's, and costs less.
import puppeteer from 'puppeteer-core';
const { startStudio } = await import('../server.mjs');
const { url, close } = await startStudio({ port: 0 });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage(); page.on('pageerror', (e) => console.log('page:', e.message));
await page.goto(url); await page.waitForFunction('window.__ready === true', { timeout: 60000 });
const rows = await page.evaluate(async () => {
  const rows = [], sr = 44100;
  for (const [label, seconds, stereoIr, stereoIn] of [['0.6 s', 0.6, true, true], ['1.5 s', 1.5, true, true], ['4.5 s', 4.5, true, true], ['4.5 s, mono in', 4.5, true, false], ['3 s, mono reverb', 3, false, true], ['7.5 s', 7.5, true, true]]) {
    const secs = Math.ceil(seconds + 4), out = [], ms = [];
    for (const ours of [false, true]) {
      const c = new OfflineAudioContext(2, sr * secs, sr);
      await c.audioWorklet.addModule('/src/engine-worklets.js');
      let seed = 5; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648 - 1);
      const ir = c.createBuffer(stereoIr ? 2 : 1, seconds * sr, sr);
      for (let k = 0; k < ir.numberOfChannels; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = rnd() * 0.001 ** ((1.5 * i) / d.length); }
      const nb = c.createBuffer(stereoIn ? 2 : 1, 2.2 * sr, sr);
      for (let k = 0; k < nb.numberOfChannels; k++) { const d = nb.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = i % 30000 < 9000 ? rnd() * 0.5 : 0; }
      const src = c.createBufferSource(); src.buffer = nb; src.start(0.1);
      if (ours) { const r = window.__engine.room(c, [], ir); src.connect(r); r.connect(c.destination); } else { const v = c.createConvolver(); v.buffer = ir; src.connect(v).connect(c.destination); }
      await new Promise((r) => setTimeout(r, 200));
      const t = performance.now(), b = await c.startRendering(); ms.push((performance.now() - t) / secs / 10);
      out.push([b.getChannelData(0), b.getChannelData(1)]);
    }
    let e = 0, p = 0, worst = 0, end = 0;
    for (let k = 0; k < 2; k++) for (let i = 0; i < out[0][k].length; i++) { const a = out[0][k][i], d = a - out[1][k][i]; e += d * d; p += a * a; worst = Math.max(worst, Math.abs(d)); if (i > (2.5 + seconds) * sr) end = Math.max(end, Math.abs(out[1][k][i])); }
    rows.push({ label, db: 10 * Math.log10(Math.max(e, 1e-30) / p), worst, end, ms });
  }
  return rows;
});
if (process.env.V) console.log(rows);
let fail = 0;
for (const r of rows) { const ok = r.db < -90; if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} reverb of ${r.label}: difference ${r.db.toFixed(0)} dB below the reverb (largest sample ${r.worst.toPrecision(1)}), after the tail ${r.end.toExponential(0)}, cost ${r.ms[0].toFixed(1)} → ${r.ms[1].toFixed(1)} % of real time`); }
await browser.close(); await close(); process.exit(fail ? 1 : 0);

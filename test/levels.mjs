// Measures how loud each instrument really is in the studio (headless Chrome): plays each snippet for a few seconds
// and reads RMS / peak at the output. Usage: node test/levels.mjs snippets.json  ([{name, code}])
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const { startStudio } = await import('../server.mjs');
const { url, close } = await startStudio({ port: 0 });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
await page.evaluateOnNewDocument(() => {
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    if (dest instanceof AudioDestinationNode && !(dest.context instanceof OfflineAudioContext)) {
      const ctx = dest.context;
      if (!ctx.__tap) { const a = ctx.createAnalyser(); a.fftSize = 2048; orig.call(a, dest); ctx.__tap = a; window.__tap = a; }
      return orig.call(this, ctx.__tap, ...rest);
    }
    return orig.call(this, dest, ...rest);
  };
});
await page.goto(url);
await page.waitForFunction('window.__ready === true', { timeout: 60000 });
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const secs = +(process.env.SECS ?? 4);
for (const { name, code } of list) {
  const r = await page.evaluate(async (s, secs) => {
    try { window.__studio.editor.set(s); await window.__studio.run(); } catch (e) { return { err: String(e.message || e) }; }
    if (window.__evalError) return { err: String(window.__evalError.message || window.__evalError) };
    await new Promise((r) => setTimeout(r, 1200)); // let the previous snippet's tails die out
    const a = window.__tap; if (!a) return { err: 'no audio output' };
    const buf = new Float32Array(a.fftSize); let sum = 0, n = 0, peak = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < secs * 1000) {
      a.getFloatTimeDomainData(buf);
      for (const x of buf) { sum += x * x; n++; if (Math.abs(x) > peak) peak = Math.abs(x); }
      await new Promise((r) => setTimeout(r, 40));
    }
    return { rms: Math.sqrt(sum / n), peak };
  }, code, secs);
  const db = (x) => (x > 0 ? (20 * Math.log10(x)).toFixed(1) : '-inf');
  console.log(r.err ? `✗ ${name}: ${r.err}` : `${name.padEnd(14)} rms ${db(r.rms).padStart(6)} dB  peak ${db(r.peak).padStart(6)} dB`);
}
console.log('page errors:', errs.filter((e) => !/disconnect/.test(e)).slice(0, 5));
await browser.close(); await close();

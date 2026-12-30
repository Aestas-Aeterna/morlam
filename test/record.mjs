// Records what the studio plays (headless Chrome) to WAV files, for listening tests.
// Usage: node test/record.mjs snippets.json outdir   ([{name, code}]; SECS env = seconds per snippet, default 8)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const { startStudio } = await import('../server.mjs');
const { url, close } = await startStudio({ port: 0 });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => {
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    if (dest instanceof AudioDestinationNode && !(dest.context instanceof OfflineAudioContext)) {
      const ctx = dest.context;
      if (!ctx.__tap) {
        const sp = ctx.createScriptProcessor(4096, 2, 2);
        window.__rec = null;
        sp.onaudioprocess = (ev) => {
          for (let c = 0; c < 2; c++) ev.outputBuffer.getChannelData(c).set(ev.inputBuffer.getChannelData(c));
          if (window.__rec) for (let c = 0; c < 2; c++) window.__rec[c].push(new Float32Array(ev.inputBuffer.getChannelData(c)));
        };
        orig.call(sp, dest); ctx.__tap = sp; window.__sr = ctx.sampleRate;
      }
      return orig.call(this, ctx.__tap, ...rest);
    }
    return orig.call(this, dest, ...rest);
  };
});
await page.goto(url);
await page.waitForFunction('window.__ready === true', { timeout: 60000 });
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const outdir = process.argv[3]; fs.mkdirSync(outdir, { recursive: true });
const secs = +(process.env.SECS ?? 8);
for (const { name, code } of list) {
  const r = await page.evaluate(async (s, secs) => {
    // record from the moment play is pressed: the studio starts a sung song slightly before bar 1 (SING_PRE)
    window.__studio.editor.set(s); window.__rec = [[], []]; await window.__studio.run();
    if (window.__evalError) return { err: String(window.__evalError.message || window.__evalError) };
    await new Promise((r) => setTimeout(r, secs * 1000));
    const rec = window.__rec; window.__rec = null;
    window.__studio.stop?.();
    const join = (a) => { const n = a.reduce((x, y) => x + y.length, 0); const o = new Float32Array(n); let k = 0; for (const b of a) { o.set(b, k); k += b.length; } return Array.from(o); };
    return { sr: window.__sr, l: join(rec[0]), r: join(rec[1]) };
  }, code, secs);
  if (r.err) { console.log('✗', name, r.err); continue; }
  const n = r.l.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(r.sr, 24); buf.writeUInt32LE(r.sr * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(r.l[i] * 32767))), 44 + i * 4); buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(r.r[i] * 32767))), 46 + i * 4); }
  fs.writeFileSync(`${outdir}/${name}.wav`, buf);
  console.log('✓', name, (n / r.sr).toFixed(1), 's');
}
await browser.close(); await close();

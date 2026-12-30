// Plays every electronic instrument through its whole range (headless Chrome, offline render) and checks that it stays
// one instrument from low to high: loudness even from note to note, in tune, and nothing lost when left and right are
// added together (a phone speaker or a club system in mono).
// Usage: node test/electro-range.mjs [name ...]   exits with 1 when a check fails
import puppeteer from 'puppeteer-core';
import { startStudio } from '../server.mjs';
import { INSTRUMENTS } from '../src/instruments.mjs';

const ELECTRO = ['lead', 'fuzz', 'lofi', 'supersaw', 'pluck', 'bell', 'chip', 'hollow', 'cosmos', 'droplet', 'buzz', 'beam', 'anthem', 'whistle', 'stab', 'strings', 'sawbass', 'sub808', 'reese'];
const names = process.argv.slice(2).length ? process.argv.slice(2) : ELECTRO;
// Detuned voices drift in and out of phase, so one note may lose a little in mono; most of them may not.
const LIMIT = { jump: 6, spread: 12, cents: 25, mono: 12, monoUsual: 5 };
const STEP = 2, SR = 44100, NOTE = 0.5;

const { url, close } = await startStudio({ port: 0 });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });

async function render(name, notes) {
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForFunction('window.__ready === true', { timeout: 60000 });
  const b64 = await page.evaluate(async (name, notes) => {
    await initAudio().catch(() => {});
    hush();
    setcpm(120/4);
    const pat = globalThis[name].play(notes.map((n) => `${n} ~`).join('  ')).orbit(1).postgain(0.5);
    let blob;
    const create = URL.createObjectURL;
    URL.createObjectURL = (b) => { blob = b; return 'blob:x'; };
    HTMLAnchorElement.prototype.click = () => {};
    await renderPatternAudio(pat, 0.5, 0, Math.ceil(notes.length / 2), 44100, 128, false, 'x');
    URL.createObjectURL = create;
    const u = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  }, name, notes);
  await page.close();
  return Buffer.from(b64, 'base64');
}

// WAV to two Float64Arrays (16-bit or 32-bit float)
function channels(buf) {
  let at = 12, fmt, data;
  while (at < buf.length - 8) {
    const id = buf.toString('latin1', at, at + 4), size = buf.readUInt32LE(at + 4);
    if (id === 'fmt ') fmt = { kind: buf.readUInt16LE(at + 8), ch: buf.readUInt16LE(at + 10), bits: buf.readUInt16LE(at + 22) };
    if (id === 'data') { data = buf.subarray(at + 8, at + 8 + size); break; }
    at += 8 + size + (size & 1);
  }
  const bytes = fmt.bits / 8, n = Math.floor(data.length / bytes / fmt.ch);
  const read = bytes === 4 ? (i) => data.readFloatLE(i * 4) : (i) => data.readInt16LE(i * 2) / 32768;
  const L = new Float64Array(n), R = new Float64Array(n);
  for (let i = 0; i < n; i++) { L[i] = read(i * fmt.ch); R[i] = read(i * fmt.ch + fmt.ch - 1); }
  return [L, R];
}

const db = (x) => 10 * Math.log10(x + 1e-14);
// energy near one frequency (Goertzel with a Hann window)
function tone(x, f) {
  const w = (2 * Math.PI * f) / SR, c = 2 * Math.cos(w);
  let a = 0, b = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / x.length)) + c * a - b; b = a; a = v; }
  return a * a + b * b - c * a * b;
}
// how far from the note the harmonics sit, in cents
function detune(x, f0) {
  let best = 0, top = -1;
  for (let c = -80; c <= 80; c += 4) {
    let e = 0;
    for (let h = 1; h <= 4; h++) if (f0 * h < 12000) e += Math.sqrt(tone(x, f0 * h * 2 ** (c / 1200)));
    if (e > top) { top = e; best = c; }
  }
  return best;
}
// loudness: energy after a gentle high-pass, close to how the ear weighs low notes on ordinary speakers
function loud(x) {
  const k = Math.exp((-2 * Math.PI * 120) / SR);
  let lp = 0, e = 0;
  for (const v of x) { lp = v * (1 - k) + lp * k; const hp = v - 0.7 * lp; e += hp * hp; }
  return db(e / x.length);
}

let failed = 0;
const NAMES = 'c c# d d# e f f# g g# a a# b'.split(' ');
const noteName = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
await Promise.all([0, 1, 2, 3].map(async () => {
  while (names.length) {
    const name = names.shift(), [lo, hi] = INSTRUMENTS[name].range;
    const midi = [];
    for (let m = lo; m <= hi; m += STEP) midi.push(m);
    const [L, R] = channels(await render(name, midi.map(noteName)));
    const slot = NOTE * 2 * SR, rows = midi.map((m, i) => {
      const from = Math.round(i * slot), to = Math.round(from + NOTE * SR), l = L.subarray(from, to), r = R.subarray(from, to);
      const mid = l.map((v, j) => (v + r[j]) / 2), f0 = 440 * 2 ** ((m - 69) / 12);
      return { m, level: (loud(l) + loud(r)) / 2, mono: Math.max(loud(l), loud(r)) - loud(mid), cents: detune(mid.subarray(SR * 0.08, SR * 0.45), f0) };
    });
    const bad = [], lv = rows.map((r) => r.level), median = [...lv].sort((a, b) => a - b)[lv.length >> 1];
    rows.forEach((r, i) => {
      if (i && Math.abs(r.level - rows[i - 1].level) > LIMIT.jump) bad.push(`${noteName(r.m)} is ${(r.level - rows[i - 1].level).toFixed(0)} dB from its neighbour`);
      if (Math.abs(r.level - median) > LIMIT.spread) bad.push(`${noteName(r.m)} is ${(r.level - median).toFixed(0)} dB from the middle of the range`);
      if (Math.abs(r.cents) > LIMIT.cents) bad.push(`${noteName(r.m)} is ${r.cents} cents off`);
      if (r.mono > LIMIT.mono) bad.push(`${noteName(r.m)} loses ${r.mono.toFixed(0)} dB in mono`);
    });
    const usual = rows.map((r) => r.mono).sort((a, b) => a - b)[rows.length >> 1];
    if (usual > LIMIT.monoUsual) bad.push(`usually loses ${usual.toFixed(0)} dB in mono`);
    failed += bad.length;
    console.log(`${bad.length ? '✗' : '✓'} ${name.padEnd(9)} ${noteName(lo)}-${noteName(hi)}  levels ${lv.map((v) => Math.round(v - median)).join(' ')}`);
    for (const b of bad) console.log(`    ${b}`);
  }
}));
await browser.close();
await close();
console.log(failed ? `${failed} problems` : 'every electronic instrument is even, in tune and mono-safe over its range');
process.exit(failed ? 1 : 0);

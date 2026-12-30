// The faster audio processors (src/engine-worklets.js) must give the same samples as Strudel's own, and take less time.
// Node only: runs Strudel's bundled worklet code with and without ours, on the same input and the same random numbers.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const web = fs.readFileSync(createRequire(import.meta.url).resolve('@strudel/web/dist/index.js'), 'utf8');
const own = Buffer.from(/data:text\/javascript;base64,([A-Za-z0-9+/=]{2000,})/.exec(web)[1], 'base64').toString();
const ours = fs.readFileSync(new URL('../src/engine-worklets.js', import.meta.url), 'utf8');
const SR = 48000;
globalThis.sampleRate = SR; globalThis.currentTime = 0;
globalThis.AudioWorkletProcessor = class { constructor() { this.port = { postMessage() {} }; } };
function load(first) {
  const made = {};
  globalThis.registerProcessor = (n, c) => { made[n] = c; };
  delete globalThis.__morlamWorklets;
  if (first) (0, eval)(first);
  new Function('registerProcessor', own)(globalThis.registerProcessor);
  return made;
}
const A = load(null), B = load(ours);
const random = Math.random;
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
let fail = 0;
const line = (f) => Float32Array.from({ length: 128 }, (_, i) => f(i));
const k = (v) => () => Float32Array.of(v);
function run(made, name, params, { input, chans = 2, blocks = 3000, options = {} } = {}) {
  Math.random = seeded(7);
  const p = new made[name]({ processorOptions: options }), out = [], defaults = made[name].parameterDescriptors ?? [];
  const noise = seeded(3);
  let ms = 0;
  for (let b = 0; b < blocks; b++) {
    globalThis.currentTime = (b * 128) / SR;
    const ps = Object.fromEntries(defaults.map((d) => [d.name, Float32Array.of(d.defaultValue)]));
    for (const [n, f] of Object.entries(params)) ps[n] = f(b);
    const inp = input ? [input(b, noise)] : [[]], o = [Array.from({ length: chans }, () => new Float32Array(128))];
    const t = performance.now(), alive = p.process(inp, o, ps); ms += performance.now() - t;
    out.push(o[0], alive);
  }
  Math.random = random;
  return { out, ms };
}
function check(label, name, params, opts) {
  run(A, name, params, { ...opts, blocks: 300 }); run(B, name, params, { ...opts, blocks: 300 });   // warm up
  const a = run(A, name, params, opts), b = run(B, name, params, opts);
  let worst = 0, peak = 0;
  a.out.forEach((x, i) => {
    if (typeof x === 'boolean') { if (x !== b.out[i]) worst = Infinity; return; }
    x.forEach((ch, c) => ch.forEach((v, n) => { worst = Math.max(worst, Math.abs(v - b.out[i][c][n])); peak = Math.max(peak, Math.abs(v)); }));
  });
  const ok = worst === 0 && peak > 0.01;
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${label}: largest difference ${worst}, peak ${peak.toFixed(2)}, ${(a.ms / b.ms).toFixed(1)}x faster (${(a.ms * 1000 / 3000).toFixed(1)} → ${(b.ms * 1000 / 3000).toFixed(1)} µs a block)`);
}
const life = { begin: k(0.01), end: k(6) };
for (const v of [1, 2, 3, 5, 7]) check(`supersaw, ${v} voices`, 'supersaw-oscillator', { ...life, frequency: k(220), voices: k(v), freqspread: k(0.18), panspread: k(0.6) });
check('supersaw, sliding pitch', 'supersaw-oscillator', { ...life, frequency: k(440), voices: k(5), detune: (b) => (b < 1000 ? line((i) => 700 - (b * 128 + i) / 200) : Float32Array.of(60)) });
check('supersaw, trembling pitch', 'supersaw-oscillator', { ...life, voices: k(2), panspread: k(0.9), frequency: (b) => line((i) => 330 + 20 * Math.sin((b * 128 + i) / 1500)) });
check('supersaw, high and very wide', 'supersaw-oscillator', { ...life, frequency: k(9000), voices: k(7), freqspread: k(9) });
check('supersaw, ends', 'supersaw-oscillator', { begin: k(0.5), end: k(2), frequency: k(110) });
check('pulse', 'pulse-oscillator', { ...life, frequency: k(220), pulsewidth: k(0.5) });
check('pulse, trembling and narrow', 'pulse-oscillator', { ...life, pulsewidth: k(0.95), frequency: k(110), detune: (b) => line((i) => 30 * Math.sin((b * 128 + i) / 1500)) });
check('pulse, moving width', 'pulse-oscillator', { ...life, frequency: k(110), pulsewidth: (b) => line((i) => 0.5 + 0.3 * Math.sin((b * 128 + i) / 1500)) });
const stereo = (b, r) => [line(() => r() * 2 - 1), line(() => r() * 2 - 1)], mono = (b, r) => [line(() => r() * 2 - 1)], twin = (b, r) => { const x = line(() => r() * 2 - 1); return [x, x.slice()]; };
for (const algorithm of ['soft', 'hard', 'scurve', 'fold', 'diode', 'chebyshev', 0]) check(`distort ${algorithm}`, 'distort-processor', { distort: k(2), postgain: k(0.5) }, { input: stereo, options: { algorithm } });
check('distort, one side', 'distort-processor', { distort: k(1.4), postgain: k(0.7) }, { input: mono, chans: 1, options: { algorithm: 'soft' } });
check('distort, both sides alike', 'distort-processor', { distort: k(1.4), postgain: k(0.7) }, { input: twin, options: { algorithm: 'soft' } });
check('distort, input stops', 'distort-processor', { distort: k(1.4), postgain: k(0.7) }, { input: (b, r) => (b > 1000 ? [] : mono(b, r)), chans: 1, options: { algorithm: 'soft' } });
for (const [n, shape] of [['triangle', 0], ['sine', 1], ['ramp', 2], ['square', 4]]) check(`lfo ${n}`, 'lfo-processor', { ...life, time: k(3.3), frequency: k(5.5), depth: k(12), shape: k(shape), dcoffset: k(-0.5), min: k(-5), max: k(5.5), phaseoffset: k(0.2) }, { chans: 1 });
check('lfo, bent curve', 'lfo-processor', { ...life, frequency: k(5.5), dcoffset: k(0), min: k(0), max: k(1), curve: k(1.5), skew: k(1) }, { chans: 1 });
console.log(fail ? `${fail} failed` : 'all the same, sample for sample');
process.exit(fail ? 1 : 0);

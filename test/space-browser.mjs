// .indoor() / .outdoor() in a real browser: a slider moves a note that is already sounding; distance changes the place, never how loud or how bright it is.
// node test/space-browser.mjs
import puppeteer from 'puppeteer-core';
import { startStudio } from '../server.mjs';
const { url, close } = await startStudio({ port: 0 });
const br = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const p = await br.newPage(); let failed = 0; const ok = (c, t) => { console.log(`${c ? '✓' : '✗'} ${t}`); if (!c) failed++; };
await p.goto(url); await p.waitForFunction('window.__ready === true', { timeout: 60000 });
const play = (code, from, to, probe) => p.evaluate(async (code, from, to, probe) => {
  const ac = getAudioContext(); window.__studio.editor.set(code); await window.__studio.run(); if (window.__evalError) throw window.__evalError;
  if (!window.__an) { window.__an = new AnalyserNode(ac, { fftSize: 32768 }); window.__limiter.connect(window.__an); }
  const wait = (ms) => new Promise((k) => setTimeout(k, ms)), level = () => { const b = new Float32Array(32768); window.__an.getFloatTimeDomainData(b); return 10 * Math.log10(b.reduce((s, x) => s + x * x, 1e-12) / b.length); };
  const highs = () => { const f = new Float32Array(window.__an.frequencyBinCount); window.__an.smoothingTimeConstant = 0; window.__an.getFloatFrequencyData(f); const k = Math.round(2000 / (ac.sampleRate / 32768)); let lo = 1e-12, hi = 1e-12; f.forEach((x, i) => { const e = 10 ** (x / 10); if (i > k) hi += e; else lo += e; }); return 10 * Math.log10(hi / lo); };
  const mean = async (n) => { let a = 0, h = 0; for (let i = 0; i < n; i++) { a += level() / n; h += highs() / n; await wait(250); } return [a, h]; };
  (globalThis.__morlamSliders ??= {})[0] = from; await wait(1500); const [a, ah] = await mean(5); globalThis.__morlamSliders[0] = to; await wait(1300); const [b, bh] = await mean(5);
  const orbits = Object.keys(getSuperdoughAudioController().nodes).map(Number); hush(); await wait(300); return { a, b, ah, bh, orbits };
}, code, from, to, probe);
const held = "setcpm(4)\ns('pink').gain(.2)";   // steady noise: any change comes from the place
let r;
for (const [name, call, from, to] of [['outdoors', 'outdoor(slider(2, 1, 200))', 2, 150], ['in a field', "outdoor(slider(2, 1, 50), 'field')", 2, 50], ['indoors', 'indoor(slider(1, 1, 16))', 1, 16], ['in a room', "indoor(slider(.5, .3, 4), 'room')", 0.5, 4]]) {
  r = await play(`${held}.${call}`, from, to);
  ok(Math.abs(r.b - r.a) < (call.startsWith('outdoor') ? 2 : 1.5) && r.a > -60, `${name}, ${from} to ${to} m while it sounds: ${(r.b - r.a).toFixed(1)} dB, as loud`);
  // outdoors the moving air sways the highs by 1 to 2 dB while we listen, so it gets more room (the dull version lost over 5)
  ok(r.bh - r.ah > (call.startsWith('outdoor') ? -3.5 : -1.5), `${name}: highs ${(r.bh - r.ah).toFixed(1)} dB, not duller`);
}
r = await play("setcpm(120/4)\nstack(kick.hit('X X X X').duck().indoor(1), sawbass.play('1 1 1 1').indoor(3), khaen.play('1 2 3 5').outdoor('<2 9 40>'))", 0, 0);
ok(r.orbits.includes(31) && r.orbits.includes(32) && !r.orbits.includes(21), 'each place has its own bus, made only when it is used');
{ // after a short sound outdoors there is silence: nothing comes back
  const rest = await p.evaluate(async () => { const out = {}; for (const call of ['', '', ".outdoor(200)", ".outdoor(50, 'field')"]) {
    window.__studio.editor.set(`setcpm(20)\ns('white').decay(.02).sustain(0).gain(.5)${call}`); await window.__studio.run(); const an = new AnalyserNode(getAudioContext(), { fftSize: 1024 }); window.__limiter.connect(an); await new Promise((k) => setTimeout(k, 1200));
    const v = []; for (let i = 0; i < 700; i++) { const b = new Float32Array(1024); an.getFloatTimeDomainData(b); v.push(10 * Math.log10(b.reduce((s, x) => s + x * x, 1e-12) / 1024)); await new Promise((k) => setTimeout(k, 5)); }
    const top = Math.max(...v); out[call || 'dry'] = v.filter((x) => x > top - 45).length / v.length; hush(); await new Promise((k) => setTimeout(k, 600)); } return out; });
  ok(Object.values(rest).every((x) => x < rest.dry + 0.02 && x > 0), `outdoors a short sound is over as soon as without the effect: sounding ${Object.values(rest).map((x) => `${(100 * x).toFixed(1)} %`).join(', ')} of the time`); }
{ const missing = await p.evaluate(async () => (await Promise.all(['room', 'warehouse'].map(async (n) => ((await fetch(`/sounds/places/${n}.wav`)).ok ? '' : n)))).join(' ').trim()); ok(!missing, `the reflections of every place are there ${missing}`); }
await br.close(); await close(); console.log(failed ? `${failed} failed` : 'space ok'); process.exit(failed ? 1 : 0);

// .fade() / .fadeIn() / .fadeOut() in a real browser: how loud it really is while one held note sounds.
// node test/fade-browser.mjs
import puppeteer from 'puppeteer-core';
import { startStudio } from '../server.mjs';
import { curve } from '../src/fade.mjs';
const { url, close } = await startStudio({ port: 0 });
const br = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const p = await br.newPage(); let failed = 0; const ok = (c, t) => { console.log(`${c ? '✓' : '✗'} ${t}`); if (!c) failed++; };
await p.goto(url); await p.waitForFunction('window.__ready === true', { timeout: 60000 });
// loudness of every eighth of a bar, 0 dB = the same code without the fade
const levels = (code, bars) => p.evaluate(async (code, bars) => {
  await initAudio().catch(() => {}); hush(); await new Promise((k) => setTimeout(k, 1500)); setcpm(240/4);   // one bar = one second
  let blob; const make = URL.createObjectURL; URL.createObjectURL = (b) => { blob = b; return 'blob:x'; }; HTMLAnchorElement.prototype.click = () => {};
  await renderPatternAudio((0, eval)(`(${code})`), 1, 0, bars, 44100, 8192, false, 'x'); URL.createObjectURL = make;
  const x = (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await blob.arrayBuffer())).getChannelData(0), n = 5512, out = [];
  for (let i = 0; i + n <= bars * 44100 + 5; i += n) { let s = 1e-14; for (let k = i; k < i + n; k++) s += x[k] * x[k] / n; out.push(10 * Math.log10(s)); }
  return out;
}, code, bars);
const dB = (g) => 20 * Math.log10(Math.max(g, 1e-7)), mean = (f, i) => { let s = 0; for (let k = 0; k < 20; k++) s += f((i + (k + 0.5) / 20) / 8) ** 2 / 20; return Math.sqrt(s); };
async function same(name, plain, faded, bars, want, room = 1) {   // where it is louder than -30 dB it follows the curve, elsewhere it is nearly silent
  const [a, b] = [await levels(plain, bars), await levels(faded, bars)];
  const off = b.map((v, i) => { const w = dB(mean(want, i)), d = v - a[i]; return w > -30 ? Math.abs(d - w) : Math.max(0, d + 24); });
  ok(Math.max(...off) < room, `${name}: at most ${Math.max(...off).toFixed(1)} dB from the curve`);
}
const swell = (a, b = a) => (t) => { const x = t % (a + b); return curve(x / a) * curve((a + b - x) / b); };
const noise = "note('c4').slow(4).s('white').attack(0).release(0).gain(.2)";
{ // live: the sound that is playing now swells and fades, and nothing goes wrong
  const r = await p.evaluate(async () => {
    const errs = []; const log = (e) => errs.push(String(e.detail?.message ?? e.message ?? e)); document.addEventListener('strudel.log', (e) => { if (/error|not found/i.test(e.detail?.message ?? '')) log(e); }); window.addEventListener('error', log);
    window.__studio.editor.set("setcpm(240/4)\nstack(cosmos.play('[g3,d4] _ _ _').fade(1), fuzz.play('g2 _ _ _').fade(1), khaen.play('1 2 3 5').fade(1))"); await window.__studio.run(); if (window.__evalError) throw window.__evalError;
    const an = new AnalyserNode(getAudioContext(), { fftSize: 2048 }); window.__limiter.connect(an); await new Promise((k) => setTimeout(k, 1200)); const v = [];
    for (let i = 0; i < 200; i++) { const b = new Float32Array(2048); an.getFloatTimeDomainData(b); v.push(10 * Math.log10(b.reduce((s, x) => s + x * x, 1e-12) / 2048)); await new Promise((k) => setTimeout(k, 20)); }
    hush(); return { errs, top: Math.max(...v), low: Math.min(...v) };
  });
  ok(r.top - r.low > 25 && !r.errs.length, `live: swells ${(r.top - r.low).toFixed(0)} dB ${r.errs.slice(0, 2).join(' | ')}`); }
await p.reload(); await p.waitForFunction('window.__ready === true', { timeout: 60000 });   // the export makes an audio context of its own
await same('one held note, .fade(1)', noise, `${noise}.fade(1)`, 4, swell(1));
await same("one held note, .fade('1:3')", noise, `${noise}.fade('1:3')`, 4, swell(1, 3));
await same('short notes, .fade(2)', "s('white*16').attack(0).release(0).gain(.2)", "s('white*16').attack(0).release(0).gain(.2).fade(2)", 4, swell(2));
await same('.fadeIn(1) and .fadeOut(2) in a section', `section('a', 4, ${noise})`, `section('a', 4, ${noise}.fadeIn(1).fadeOut(2))`, 4, (t) => curve(t) * curve((4 - t) / 2));
await same('a section in a song', `song(section('a', 2, s('white').gain(.2)), section('b', 2, s('white').gain(.2)))`, `song(section('a', 2, s('white').gain(.2)), section('b', 2, s('white').gain(.2)).fadeOut(2))`, 4, (t) => (t < 2 ? 1 : curve((4 - t) / 2)), 1.5);
await same('a distorted sound', `${noise}.distort('4:.3:hard')`, `${noise}.distort('4:.3:hard').fade(2)`, 4, swell(2));
await same('with an echo and a reverb: nothing before it starts', `${noise}.room(.3)`, `${noise}.room(.3).fadeIn(4)`, 4, (t) => curve(t / 4), 3);
await same('in the open', `${noise}.outdoor(30)`, `${noise}.outdoor(30).fade(2)`, 4, swell(2), 2.5);
const long = noise.replace('slow(4)', 'slow(8)');
await same('a song in and out at once', `song(section('a', 8, ${noise}))`, `song(section('a', 8, ${noise})).fadeIn(4).fadeOut(4)`, 8, (t) => curve(t / 4) * curve((8 - t) / 4));
await same('a band that is changed afterwards', `stack(${long}).fast(2)`, `stack(${long}).fade(2).fast(2)`, 8, swell(2));
await same(".fade('<1 2>') in a note of 8 bars", long, `${long}.fade('<1 2>')`, 6, (t) => (t < 2 ? swell(1)(t) : swell(2)(t - 2)));
await same('.fadeOut(2, 4) in a note of 8 bars', long, `${long}.fadeOut(2, 4)`, 8, (t) => curve((4 - (t % 4)) / 2));
await same(".fadeOut('<1 4>', 4) in a note of 8 bars", long, `${long}.fadeOut('<1 4>', 4)`, 8, (t) => curve((4 - (t % 4)) / (t < 4 ? 1 : 4)));
await same('a note longer than its song', `song(section('a', 4, ${long}))`, `song(section('a', 4, ${long})).fadeOut(2)`, 8, (t) => curve((4 - (t % 4)) / 2));
await same(".fade('0:4') starts again at once", long, `${long}.fade('0:4')`, 8, (t) => curve((4 - (t % 4)) / 4));
{ // a 16-second sample, played once, far longer than its note
  await p.evaluate(async () => { const n = 16 * 8000, b = new DataView(new ArrayBuffer(44 + n * 2)), txt = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    txt(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); txt(8, 'WAVEfmt '); [[16, 4], [1, 2], [1, 2], [8000, 4], [16000, 4], [2, 2], [16, 2]].reduce((o, [v, w]) => (w === 4 ? b.setUint32(o, v, true) : b.setUint16(o, v, true), o + w), 16); txt(36, 'data'); b.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, (Math.random() - 0.5) * 20000, true);
    await samples({ fadelong: [URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }))] }, ''); });
  await same('the same with lengths that change', "s('<fadelong ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~>')", "s('<fadelong ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~>').fade('<1 2>')", 14, (t) => { const x = t % 6; return x < 2 ? swell(1)(x) : swell(2)(x - 2); }, 1.5);
  await same('a sample that rings on for 16 bars', "s('<fadelong ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~>')", "s('<fadelong ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~>').fade(1.5)", 14, swell(1.5), 1.5); }
{ const plain = await levels("stars.play('g7 _ _ _').postgain(.5)", 4), all = await levels("stars.play('g7 _ _ _').fade(2).postgain(.5)", 4); ok(all[0] < plain[0] - 25 && all[31] < plain[31] - 25 && Math.abs(all[15] - plain[15]) < 1, 'stars: silent at both ends, as loud as ever in the middle'); }
await br.close(); await close(); console.log(failed ? `${failed} failed` : 'fade ok'); process.exit(failed ? 1 : 0);

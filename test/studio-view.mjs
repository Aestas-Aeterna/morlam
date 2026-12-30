// What the studio shows while it plays (browser path, no desktop app, no voice):
// outlines, lit lines, about, F1, sliders. Each check here was a bug found by a review of the App rounds for 1.0.0.
import puppeteer from 'puppeteer-core';
const { startStudio } = await import(process.env.SERVER ?? '../server.mjs');
const { VERSION } = await import('../src/morlam.mjs');
const { url, close } = await startStudio({ port: 0 });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 820 });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.goto(url);
await page.waitForFunction('window.__ready === true', { timeout: 60000 });
let fail = 0;
const check = (ok, what, more) => { if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} ${what}${ok ? '' : ': ' + JSON.stringify(more)}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const play = (src) => page.evaluate(async (s) => { window.__evalError = null; window.__studio.editor.set(s); try { await window.__studio.run(); } catch (e) {} }, src);
// outlined words as line:text, gathered over a while
const hits = async (ms = 2500) => {
  const seen = new Set();
  for (let t = 0; t < ms; t += 50) {
    const r = await page.evaluate(() => { const v = window.__studio.editor.view; return [...document.querySelectorAll('.cm-hit')].map((e) => v.state.doc.lineAt(v.posAtDOM(e)).number + ':' + e.textContent); });
    r.forEach((x) => seen.add(x)); await sleep(50);
  }
  return [...seen];
};
const edit = (from, insert) => page.evaluate((f, i) => { const v = window.__studio.editor.view; v.dispatch({ changes: { from: f < 0 ? v.state.doc.length : f, insert: i } }); }, from, insert);
const type = async (cmd) => page.evaluate(async (c) => { document.getElementById('out').textContent = ''; const i = document.getElementById('cmdin'); i.value = c; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise((r) => setTimeout(r, 400)); return document.getElementById('out').innerText; }, cmd);

// .guide() really sounds, so its syllables are outlined even with no voice
await play("setcpm(120/4)\nstack(\n  kick.groove('four'),\n  sing('we go home now', '1 2 3 5').guide(),\n)");
{ const h = await hits(); check(['we', 'go', 'home', 'now'].every((w) => h.includes('4:' + w)), '.guide() outlines its syllables without a voice', h); }
const laneLine = (name) => page.evaluate((n) => { const v = window.__studio.editor.view, e = [...document.querySelectorAll('.cm-viz')].find((x) => x.textContent.trim() === n); return e ? v.state.doc.lineAt(v.posAtDOM(e)).number : null; }, name);
{ const kick = await laneLine('kick'), at = await laneLine('voice'); check(at === kick + 1, "the singer's lane sits under its sing( line", { kick, at }); }
// lyrics on lines of their own: the lane goes after the whole call, not between sing( and its words
await play("setcpm(120/4)\nstack(\n  kick.groove('four'),\n  sing(\n    'we go home now',\n    '1 2 3 5',\n  ).guide(),\n  phin.play('1'),\n)");
await sleep(1500);
{ const kick = await laneLine('kick'), at = await laneLine('voice'); check(at === kick + 4, "a sing( over several lines keeps its lane after the closing )", { kick, at }); }
// two sung lines on the same tune: each one's notes are outlined on its own line
await play("setcpm(120/4)\nstack(\n  sing('all the way back', '1 2 3 5').guide(),\n  sing('we go home now', '1 2 3 5').guide(),\n)");
{ const h = await hits(); check(['1', '2', '3', '5'].filter((n) => h.includes('3:' + n)).length >= 3 && ['1', '2', '3', '5'].filter((n) => h.includes('4:' + n)).length >= 3, 'two sing() on the same tune each outline their own notes', h); }
// sing() without a voice: nothing sung, so no lyric is outlined, and the voice line says why
await page.evaluate(() => window.__studio.stop());
await play("setcpm(120/4)\nstack(\n  kick.groove('four'),\n  sing('we go home now', '1 2 3 5'),\n)");
await sleep(300);
{ const h = await hits(); check(!h.some((x) => /^4:/.test(x)) && h.includes('3:four'), 'sing() without a voice outlines no lyric', h);
  const v = await page.evaluate(() => document.getElementById('voice')?.innerText || '');
  check(/desktop app/.test(v) && /\.guide\(\)/.test(v), 'sing() in the browser says singing runs in the desktop app', v); }
for (const w of [1024, 1280]) { await page.setViewport({ width: w, height: 820 }); await sleep(200);
  const f = await page.evaluate(() => { const full = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width <= e.getBoundingClientRect().width + 0.01; }; return { voice: full(document.getElementById('voice')), state: full(document.getElementById('state')) }; });
  check(f.voice && f.state, `the singing note and the main state are not cut at ${w} px`, f); }
for (const w of [900, 800, 640]) { await page.setViewport({ width: w, height: 820 }); await sleep(200);
  const f = await page.evaluate(() => { const full = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width <= e.getBoundingClientRect().width + 0.01 && e.scrollWidth <= e.clientWidth; }; return { state: full(document.getElementById('state')), voice: full(document.getElementById('voice')) }; });
  check(f.state && f.voice, `at ${w} px the main state and the singing note show in full (wrapping if they must)`, f); }
await page.setViewport({ width: 1280, height: 820 });
// edits in two places while playing, then a run with an error: the lines still there stay outlined
await play("setcpm(120/4)\nstack(\n  kick.groove('four'),\n  phin.play('1 2 3 5'),\n)");
await sleep(800);
await edit(0, '// one\n'); await edit(-1, '\n// two');
{ const h = await hits(1500); check(h.some((x) => /^5:[1235]$/.test(x)) && h.includes('4:four') && h.every((x) => /^5:[1235]$|^4:four$/.test(x)), 'outlines follow their lines after edits above and below, on the same text', h); }
// an edit inside one line (a number): the rest of that line stays outlined, and new text is not outlined before it plays
const editAt = (find, del, insert) => page.evaluate((fd, d, ins) => { const v = window.__studio.editor.view, f = v.state.doc.toString().indexOf(fd); v.dispatch({ changes: { from: f, to: f + d, insert: ins } }); }, find, del, insert);
await editAt("5')", 1, '6'); await sleep(300);
{ const h = await hits(2000); check(['1', '2', '3'].filter((n) => h.includes('5:' + n)).length >= 2 && !h.includes('5:6'), 'an edit inside a line keeps the rest of that line outlined, not the new note', h); }
await editAt("6')", 1, "5 6"); await sleep(300);
{ const h = await hits(2000); check(!h.some((x) => /6/.test(x)) && h.includes('5:3'), 'a note added at the end is not outlined before it is played', h); }
// a line split in two (Enter, then .gain on its own line): the notes stay outlined on their line
await editAt("5 6')", 5, "5 6')\n    .gain(.9"); await sleep(300);
{ const h = await hits(2000); check(['1', '2', '3'].filter((n) => h.includes('5:' + n)).length >= 2, 'splitting a line keeps its notes outlined', h); }
// a save from another editor (morlam play) replaces the text: what is still there keeps its outlines
await page.evaluate(() => { const e = window.__studio.editor; e.set(e.get() + "\nphin.plya('1')"); });
await page.evaluate(async () => { try { await window.__studio.run(); } catch (e) {} });
{ const h = await hits(1500); check(h.some((x) => /^5:[1235]$/.test(x)), 'outlines stay after a run with an error, while the last version plays', h); }
await page.evaluate(() => window.__studio.stop());
// a line cut and pasted elsewhere (the stack reordered) keeps its outlines on its new line
await play("setcpm(120/4)\nstack(\n  kick.groove('four'),\n  phin.play('1 2 3 5'),\n)");
await sleep(800);
await page.evaluate(() => { const v = window.__studio.editor.view, t = v.state.doc.toString(), a = t.indexOf("  kick"), b = t.indexOf("  phin"), c = t.indexOf('\n', b) + 1; v.dispatch({ changes: [{ from: a, to: b, insert: '' }, { from: c, insert: t.slice(a, b) }] }); });
{ const h = await hits(1500); check(['1', '2', '3', '5'].filter((n) => h.includes('3:' + n)).length >= 2 && h.includes('4:four'), 'lines moved by cut and paste keep their outlines', h); }
await page.evaluate(() => window.__studio.stop());
// the browser's singing note (also printed by morlam play) only when a line really needs the voice
for (const [src, want, what] of [
  ["sing('we go home now', '1 2 3 5')", true, 'a plain sing()'],
  ["const hook = sing('we go home now', '1 2 3 5')\nhook.guide()", false, 'hook.guide() on a variable'],
  ["sing('we go home now', '1 2 3 5').line(0).guide()", false, '.line(0).guide()'],
  ["/* sing('old words', '1 2') */\nsing('don\\'t go now', '1 2 3').guide()", false, "a sing() in a comment, and \\' in the words"],
]) { await play(src); const n = await page.evaluate(() => window.__studio.singNote()); check(n === want, `singing note for ${what}: ${want ? 'shown' : 'not shown'}`, n); }
await page.evaluate(() => window.__studio.stop());
// a sing( in a comment does not take the singer's lane
await play("setcpm(120/4)\n/* sing('old', '1') */\nstack(\n  kick.groove('four'),\n  sing('we go home now', '1 2 3 5').guide(),\n)");
await sleep(1500);
{ const kick = await laneLine('kick'), at = await laneLine('voice'); check(at === kick + 1, 'a sing( in a comment does not move the lane', { kick, at }); }
await page.evaluate(() => window.__studio.stop());
// deleting one of two identical lines: the copy that is not playing does not take its outlines
await play("setcpm(120/4)\nconst spare = stack(\n  phin.play('1 2 3 5'),\n)\nstack(\n  kick.groove('four'),\n  phin.play('1 2 3 5'),\n)");
await sleep(800);
await page.evaluate(() => { const v = window.__studio.editor.view, t = v.state.doc.toString(), a = t.lastIndexOf("  phin"), b = t.indexOf('\n', a) + 1; v.dispatch({ changes: { from: a, to: b } }); });
{ const h = await hits(1500); check(!h.some((x) => /^3:/.test(x)), 'deleting one of two identical lines does not outline the copy that is not playing', h); }
// a new version with nothing to outline clears the old outlines and lit lines
await play("setcpm(120/4)\nstack(\n  kick.groove('four'),\n  phin.play('1 2 3 5'),\n)"); await sleep(800);
await play("setcpm(120/4)\nkhaen.drone()"); await sleep(400);
{ const h = await hits(1000); check(h.length === 0, 'a version with nothing to outline clears the old outlines', h); }
// long messages in the status bar fit at the App's usual width while something plays
await page.evaluate(async () => { window.__studio.editor.set('// only a comment for now'); try { await window.__studio.run(); } catch (e) {} });
{ const f = await page.evaluate(() => { const s = document.getElementById('state'), r = document.createRange(); r.selectNodeContents(s); return { text: r.getBoundingClientRect().width, box: s.getBoundingClientRect().width, t: s.textContent }; });
  check(f.text <= f.box + 0.01, 'a long status message shows in full at 1280 px', f); }
await page.evaluate(() => window.__studio.stop());
// Windows line ends (\r\n): opening or saving the same file twice adds no blank lines
await page.evaluate(() => { const t = "setcpm(120/4)\r\nstack(\r\n  kick.groove('four'),\r\n)"; window.__studio.editor.set(t); window.__studio.editor.set(t.replace('four', 'four')); window.__studio.editor.set(t + '\r\n'); });
{ const t = await page.evaluate(() => window.__studio.editor.get()); check(t === "setcpm(120/4)\nstack(\n  kick.groove('four'),\n)\n", 'a file with Windows line ends opens without blank lines', t); }
{ const f = await page.evaluate(() => { window.__studio.editor.set(''); window.__studio.load('windows.morlam', "setcpm(120/4)\r\nkick.groove('four')\r\n"); return document.getElementById('file').textContent; });
  check(f === 'windows.morlam', 'a file with Windows line ends is not marked changed when opened', f); }
// a save that takes .guide() off (no voice in the browser): the lyrics stop being outlined at once
await play("setcpm(120/4)\nsing('we go home now', '1 2 3 5').guide()"); await sleep(1000);
await page.evaluate(async () => { const e = window.__studio.editor; e.set(e.get().replace('.guide()', '')); await window.__studio.run(); }); await sleep(400);
{ const h = await hits(1500); const lit = await page.evaluate(() => document.querySelectorAll('.cm-live').length);
  check(h.length === 0 && lit === 0, 'taking .guide() off (nothing left to outline) clears the outlines and lit lines', { h, lit }); }
await page.evaluate(() => window.__studio.stop());
// the first guess (used when the scan of a long piece is slow): .guide() after the call or on its name
for (const [src, want] of [["sing('a b', '1 2')", true], ["sing('a b', '1 2').guide()", false], ["const hook = sing('a b', '1 2')\nstack(kick.groove('four'), hook.guide())", false], ["const hook = sing('a b', '1 2')\nstack(kick.groove('four'), hook)", true], ["const h = sing(\n  'a',\n  '1',\n)\nh.line(0).guide()", false]])
  { const g = await page.evaluate((t) => window.__studio.guessSing(t), src); check(g === want, `first guess for ${JSON.stringify(src)}: ${want ? 'needs the voice' : 'no voice needed'}`, g); }
// an old-format file with Windows line ends is offered "convert" once
{ const n = await page.evaluate(async () => { window.__studio.editor.set(''); document.getElementById('out').textContent = ''; window.__studio.load('old.morlam', "tempo(120)\r\nband(phin.play('1+3 5,'), kick.groove('four'))\r\n"); try { await window.__studio.run(); } catch (e) {} await new Promise((r) => setTimeout(r, 300)); return (document.getElementById('out').innerText.match(/convert/g) || []).length; });
  check(n === 1, 'an old file with Windows line ends is offered convert once', n); }
// the browser's singing note is known at once for a piece with no sing()
{ await page.evaluate(async () => { window.__studio.editor.set("stack(\n  kick.groove('four'),\n  phin.play('1 2 3 5'),\n)"); await window.__studio.run(); });
  const ms = await page.evaluate(async () => { const t0 = performance.now(); await window.__studio.singNote(); return performance.now() - t0; });
  check(ms < 100, 'the singing note does not wait for the instrument scan', ms); await page.evaluate(() => window.__studio.stop()); }
// an instrument that sounds once, far into a long piece, still gets its lane (the scan reads every part of every cycle)
await play("setcpm(120/4)\nstack(\n  kick.groove('four'),\n  so.play('[~ ~ ~ ~ 1 " + '~ '.repeat(2043) + "]').slow(2048),\n)");
await sleep(3000);
{ const so = await laneLine('so'); check(so !== null, 'a sound heard once, late, gets a lane', so); }
await page.evaluate(() => window.__studio.stop());
// sliders: slider(.6) and slider(.6, 0) are 0 to 1, as in Strudel, and get a control
await page.evaluate(() => window.__studio.editor.set("stack(\n  phin.play('1 2').gain(slider(.6)),\n  so.play('1').gain(slider(.6, 0)),\n  kick.hit('x').gain(slider(.5, 0, 2)),\n)"));
await sleep(500);
{ const n = await page.evaluate(() => document.querySelectorAll('.cm-slider').length); check(n === 3, 'slider with 1, 2 and 3 numbers each draw a control', n); }
// about: four lines, the version on the first, nothing about the desktop app's parts in the browser
{ const said = await type('about'); const l = said.trim().split('\n');
  check(l[1]?.includes(VERSION) && l.length === 5 && !/Electron|ONNX/.test(said), 'about: 4 lines with the version, no desktop parts in the browser', l); }
// F1 fits small windows, and scrolls when it must
for (const [w, h] of [[1024, 700], [900, 600]]) {
  await page.setViewport({ width: w, height: h });
  await page.keyboard.press('F1'); await sleep(300);
  const r = await page.evaluate(() => { const e = document.querySelector('#help pre'); const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, sh: e.scrollHeight, ch: e.clientHeight, sw: e.scrollWidth, cw: e.clientWidth, s: getComputedStyle(e).overflow }; });
  check(r.l >= 0 && r.t >= 0 && r.r <= w && r.b <= h && r.s === 'auto', `F1 fits a ${w}×${h} window and scrolls`, r);
  await page.keyboard.press('Escape'); await sleep(100);
}
console.log('errors:', errs);
await browser.close(); await close();
process.exit(fail || errs.length ? 1 : 0);

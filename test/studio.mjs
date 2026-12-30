// 用 server.mjs 開 studio, 在無頭 Chrome 裡載入每個獨奏檔並播放 (npm 版與桌面版共用的路徑)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const { startStudio } = await import(process.env.SERVER ?? '../server.mjs');
const { url, close } = await startStudio({ port: 0 });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const errs = [], bad = [];
page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => d.accept());
page.on('console', async (m) => { if (m.type() === 'error') errs.push((await Promise.all(m.args().map((a) => a.evaluate((v) => (v instanceof Error ? v.message : String(v))).catch(() => '?')))).join(' ') || m.text()); });
page.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
page.on('request', (r) => { if (!r.url().startsWith(url.replace('/studio/', ''))) bad.push('外部請求 ' + r.url()); });
await page.goto(url);
await page.waitForFunction('window.__ready === true', { timeout: 60000 });
const sounds = await page.evaluate(() => Object.keys(soundMap.get()).filter((k) => /khaen|phin_rs|so_rs|wot|ranat|thaigong/.test(k)).length);
console.log('studio ready:', url, 'sample names loaded', sounds);
let fail = 0;
for (const f of fs.readdirSync(process.env.DIR ?? 'examples/solos').filter((f) => f.endsWith('.morlam')).sort()) {
  const src = fs.readFileSync((process.env.DIR ?? 'examples/solos') + '/' + f, 'utf8');
  const r = await page.evaluate(async (s) => { try { window.__studio.editor.set(s); await window.__studio.run(); return { ok: true }; } catch (e) { return { ok: false, e: String(e.message || e) }; } }, src);
  await new Promise((r) => setTimeout(r, 1500));
  const err = await page.evaluate(() => window.__evalError && String(window.__evalError.message || window.__evalError));
  const ok = r.ok && !err;
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${f}${ok ? '' : '：' + (r.e || err)}`);
}
// mistakes a beginner makes: the studio must stop with an error that names the fix
for (const [src, want] of [
  [`khean.drone()`, /khaen/], [`phin.plya('1 2')`, /play/], [`phin.play('1 x 3 5')`, /x/], [`lai('yia')\nkhaen.drone()`, /yai/],
  [`stack(kick.groove('four') ching.groove())`, /comma/], [`section('intro', khaen.drone())`, /bars/], [`phin.play('1+3+5')`, /\[1,3,5\]/],
]) {
  const err = await page.evaluate(async (s) => { window.__evalError = null; try { window.__studio.editor.set(s); await window.__studio.run(); } catch (e) { window.__evalError ??= e; } return window.__evalError && window.__morlam.explainError(window.__evalError, s); }, src);   // the words the person sees
  const ok = !!err && want.test(err);
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} wrong program ${JSON.stringify(src)}${ok ? '' : ': ' + err}`);
}
// the command line: a file from an earlier Morlam is offered an update, and plays after convert; every other command answers
const type = async (cmd) => { await page.evaluate((c) => { document.getElementById('out').textContent = ''; const i = document.getElementById('cmdin'); i.value = c; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); }, cmd); await new Promise((r) => setTimeout(r, 700)); return page.evaluate(() => document.getElementById('out').textContent + ' | ' + document.getElementById('state').textContent); };
{ const offer = await page.evaluate(async () => { window.__evalError = null; window.__studio.editor.set("tempo(120)\nband(phin.play('1+3 5,'), kick.groove('four'))"); await window.__studio.run(); return document.getElementById('out').textContent; });
  const said = await type('convert'), text = await page.evaluate(() => window.__studio.editor.get());
  await page.evaluate(() => { window.__evalError = null; }); await type('play');
  const err = await page.evaluate(() => window.__evalError && String(window.__evalError.message));
  const ok = /type convert/.test(offer) && /updated/.test(said) && text === "setcpm(120/4)\nstack(phin.play('[1,3] 5-'), kick.groove('four'))" && !err;
  if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} convert updates an old file, which then plays`, ok ? '' : { offer, said, text, err }); }
for (const [src, yes, no] of [["const x = .4\nphin.play('1 2').bright(x)", /line 2: bright: change it by hand[^]*by hand/, /updated/], ["const r = '1+3 5,'\nconst all2 = [r]\nphin.play(all2[0])", /check this one: the text[^]*updated 1 place /, /by hand/], ["tempo(120)\nconst o = { a: phin.play('1 2') }\no.a.room(.3)", /check this one: only an instrument/, /by hand/]]) {
  await page.evaluate((c) => window.__studio.editor.set(c), src);
  const said = await type('convert'), ok = yes.test(said) && !no.test(said); if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} convert says what to look at in ${JSON.stringify(src)}${ok ? '' : ': ' + said}`); }
await page.evaluate(async () => { window.__studio.editor.set("phin.play('1 2 3 5')"); await window.__studio.run(); });
for (const [cmd, want] of [['explain', /phin/], ['code', /setcpm/], ['convert', /nothing to convert/], ['about', /morlam studio/], ['voice', /desktop app/], ['voice install', /desktop app/], ['stop', /stop/i], ['zzz', /zzz/]]) {
  const said = await type(cmd), ok = want.test(said); if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} command ${cmd}${ok ? '' : ': ' + said.slice(0, 200)}`); }
// a run that fails, or only prints, and opening another file leave what plays as it is: its speed, its lai and its notes
{ const play = (c) => page.evaluate(async (s) => { document.getElementById('out').textContent = ''; window.__studio.editor.set(s); await window.__studio.run(); return document.getElementById('out').textContent; }, c);
  const now = () => page.evaluate(() => ({ cps: +window.__strudel.scheduler.cps.toFixed(5), bpm: window.__morlam.state.bpm, lai: window.__morlam.state.lai.label, notes: window.__strudel.scheduler.pattern.queryArc(0, 1).map((h) => h.value.note).join(' ') }));
  await play("lai('sutsanaen')\nsetcpm(90/4)\nstack(phin.play('1 2 3 5').plain(), kick.hit('x x x x'))");
  const was = JSON.stringify(await now());
  for (const c of ["help('play')", "phin.plya('1')", "setcpm(200/4)\nlai('noi')\nphin.plya('1')", 'setcpm(120/4)', "explain(phin.play('1 2'))", 'const a = 1']) {
    const said = await play(c), is = JSON.stringify(await now()), ok = is === was && (!/explain/.test(c) || /phin: melody/.test(said)); if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} what plays stays the same after ${JSON.stringify(c)}${ok ? '' : ': ' + was + ' → ' + is + said}`); }
  for (const [shift, want] of [[false, /phin: melody[^]*kick: rhythm/], [true, /setcpm\(90\/4\)[^]*tr909_bd/]]) {
    const said = await page.evaluate((shiftKey) => { document.getElementById('out').textContent = ''; dispatchEvent(new KeyboardEvent('keydown', { key: 'e', ctrlKey: true, shiftKey, cancelable: true })); return document.getElementById('out').textContent; }, shift);
    const ok = want.test(said); if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} Ctrl+${shift ? 'Shift+' : ''}E lists what plays${ok ? '' : ': ' + said}`); }
  const level = async () => { await new Promise((r) => setTimeout(r, 1300)); return page.evaluate(() => { const a = getAnalyserById(1, 2048), b = new Float32Array(2048); a.getFloatTimeDomainData(b); return Math.max(...b.map(Math.abs)); }); };
  const check = (ok, what, more) => { if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} ${what}${ok ? '' : ': ' + JSON.stringify(more)}`); };
  // a muted line is silence, also when it is the only one
  await play("a: acid.play('1111 1111 1111 1111')"); const loud = await level(); await play("_a: acid.play('1111 1111 1111 1111')"); await level(); const quiet = await level();
  check(loud > .02 && quiet < .01, 'muting the only line makes silence', { loud, quiet });
  // sliders belong to the song that plays: dragging and typing move them, another file does not
  const heard = () => page.evaluate(() => window.__strudel.scheduler.pattern.queryArc(0, 1)[0].value.velocity);
  await play("phin.play('1 2 3 5').plain().gain(slider(.8, 0, 1))"); const v1 = await heard();
  await page.evaluate(() => window.__studio.editor.set("// hi\nphin.play('1 2 3 5').plain().gain(slider(.4, 0, 1))")); const v2 = await heard();
  await page.evaluate(() => { window.__studio.editor.set(''); window.__studio.load('b.morlam', "phin.play('1 2 3 5').gain(slider(0, 0, 1))"); }); const v3 = await heard();
  check(Math.abs(v1 - .8) < .01 && Math.abs(v2 - .4) < .01 && v3 === v2, 'a slider moves what plays; opening another file does not', { v1, v2, v3 });
  // while samples load, what plays keeps its speed; a second Ctrl+Enter changes nothing; stop holds
  await page.evaluate(() => { const f = window.fetch; window.fetch = async (u, ...a) => { if (/slow\.wav/.test(String(u))) { await new Promise((r) => setTimeout(r, 1200)); throw new Error('no such file'); } return f(u, ...a); }; });
  const slowRun = (end) => `await samples({ slowone: '${Math.random()}slow.wav' }, 'https://localhost/')\n${end}`;
  const start = async (c) => { await page.evaluate((s) => { window.__studio.editor.set(s); window.__late = window.__studio.run(); }, c); await new Promise((r) => setTimeout(r, 300)); };
  await play("lai('sutsanaen')\nsetcpm(90/4)\nphin.play('1 2 3 5').plain()"); const before = JSON.stringify(await now());
  await start(slowRun("phin.plya('1')")); const during = JSON.stringify(await now());
  await page.evaluate(() => window.__studio.run()); await page.evaluate(() => window.__late); const after = JSON.stringify(await now());
  check(during === before && after === before, 'what plays keeps its speed and lai while a new version loads its samples', { before, during, after });
  await start(slowRun('khaen.drone()')); await page.evaluate(() => window.__studio.stop()); await page.evaluate(() => window.__late); await new Promise((r) => setTimeout(r, 200));
  const stopped = await page.evaluate(() => [window.__strudel.scheduler.started, document.getElementById('state').textContent]); check(!stopped[0] && /stopped/.test(stopped[1]), 'stop holds while samples load', stopped);
  // Ctrl+Enter twice, a newer version, or stop and play again, all while samples load: the newest one plays, at its own speed
  const after2 = async (first, then, stop) => { await start(first); if (stop) await page.evaluate(() => window.__studio.stop()); await page.evaluate(async (c) => { if (c) window.__studio.editor.set(c); await window.__studio.run(); await window.__late; }, then); await new Promise((r) => setTimeout(r, 1300)); return { ...(await now()), state: await page.evaluate(() => document.getElementById('state').textContent) }; };
  const good = "setcpm(100/4)\nstack(phin.play('1 2 3 5').plain(), kick.hit('x x x x'))", next = "setcpm(60/4)\nkick.hit('x x x x')";
  for (const [what, before, first, then, bpm, stop] of [['twice, from silence', null, slowRun(good), '', 100], ['twice, with labels', null, slowRun("setcpm(100/4)\na: phin.play('1 2')\nb: kick.hit('x x')"), '', 100], ['twice, while a song plays', next, slowRun(good), '', 100], ['a newer version', "setcpm(200/4)\nhat.hit('x x x x')", slowRun(good), next, 60], ['the older one fails', "setcpm(200/4)\nhat.hit('x x x x')", slowRun("phin.plya('1')"), next, 60], ['stop, then play', "setcpm(200/4)\nhat.hit('x x x x')", slowRun(good), next, 60, true]]) {
    await page.evaluate(() => window.__studio.stop()); if (before) await play(before);
    const r = await after2(first, then, stop); check(r.bpm === bpm && Math.abs(r.cps - bpm / 240) < 1e-4 && /^▶ playing/.test(r.state) && (!r.notes.trim()) === (then === next), `run again while samples load: ${what}`, r); }
  await play(next); await start("await new Promise(() => {})\nphin.play('1')"); { const r = await page.evaluate(async () => { window.__studio.stop(); window.__studio.editor.set("setcpm(90/4)\nphin.play('1 2')"); await Promise.race([window.__studio.run(), new Promise((r) => setTimeout(r, 3000))]); return document.getElementById('state').textContent; }); check(/^▶ playing/.test(r) && (await now()).bpm === 90, 'code that waits forever does not hold up the next run', r); }
  // a slider keeps working when lines are added around it, and when it is moved during a load
  await play("phin.play('1 2 3 5').plain().gain(slider(.8, 0, 1))");
  await page.evaluate(() => window.__studio.editor.set("setcpm(90/4)\nconst b2 = kick.hit('x').gain(slider(.1, 0, 1))\nphin.play('1 2 3 5').plain().gain(slider(.3, 0, 1))")); const v4 = await heard();
  check(Math.abs(v4 - .3) < .01, 'a slider still moves what plays after a line with another slider is added', v4);
  await start(slowRun("phin.play('1 2 3 5').plain().gain(slider(.8, 0, 1))")); await page.evaluate(() => { const ed = window.__studio.editor; ed.set(ed.get().replace('slider(.8', 'slider(.2')); }); await page.evaluate(() => window.__late); const v5 = await heard();
  check(Math.abs(v5 - .2) < .01, 'a slider moved while samples load stays where it is', v5);
  check(/hello/.test(await play("print('hello')\n_a: phin.play('1')")), 'print() shows next to a muted line', '');
  await play("a: phin.play('1 2 3 5')\nSb: kick.hit('x x x x')\nall(x => x.lpf(300))");
  const said = await type('explain'), ok = /lpf\(300\)[^]*kick/.test(said) && !/phin/.test(said); if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} explain lists only the solo line, with all()${ok ? '' : ': ' + said}`); }
const t0 = await page.evaluate(() => getAudioContext().currentTime); await new Promise((r) => setTimeout(r, 500));
console.log('AudioContext advanced', (await page.evaluate(() => getAudioContext().currentTime) - t0).toFixed(2), 's');
console.log('errors:', errs.filter((e) => !/disconnect/.test(e)), 'failed requests:', bad);
await browser.close(); await close();
process.exit(fail || bad.length ? 1 : 0);

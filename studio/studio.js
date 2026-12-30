// morlam studio — the editor shared by `npx morlam` (browser) and the Windows app (Electron).
// No buttons, no presets: an empty editor, keyboard shortcuts, files opened from disk or dropped in.
import { createEditor } from './vendor/editor.js';
import { createMorlam, VERSION } from '/src/morlam.mjs';
import { wrapMini, preprocessMap, lint, updateCode, needsUpdate, noteTokens, afterLines } from '/src/glue.mjs';
import { INSTRUMENTS, INSTRUMENT_NAMES, THAI_NAMES } from '/src/instruments.mjs';
import { loadPlaces } from '/src/space.mjs';
import { createEngine } from '/src/engine.mjs';

const $ = (id) => document.getElementById(id);
const out = window.__out;
const desk = window.morlamDesktop || null; // set by the Electron preload; absent in the browser
const BROWSER_SING = '♪ singing needs the desktop app · try .guide()';
const sungNames = new Set();   // sung lines that can be heard now (a take is loaded)
let voiceSilent = !desk;   // no voice to sing with (the browser, or the desktop app before voice import)
desk?.voiceStatus?.().then((v) => { voiceSilent = v.missing.length > 0; }).catch(() => {});

// ── version in the help screen (desktop build number, or the package version) ──
{
  const pre = document.querySelector('#help pre');
  if (pre) pre.textContent = pre.textContent.replace('morlam studio', 'morlam studio ' + (desk?.version || VERSION));
}

// ── status bar ──
const setState = (t, err) => { $('state').textContent = t; $('state').title = t; $('state').className = err ? 'err' : ''; };
// the singing voice reports on its own, beside the main state: "▶ playing" or an error stays readable while lines render
let voiceDone = 0;
const setVoice = (t, err) => {
  if (err) { setState(t, true); return; }
  const v = $('voice'); if (!v) { setState(t); return; }
  v.textContent = t; v.title = t; clearTimeout(voiceDone);
  if (/ready/.test(t)) voiceDone = setTimeout(() => { v.textContent = ''; }, 6000);   // "all lines ready" is news once, then it goes
};

// ── file state ──
const DRAFT = 'morlam.studio.draft.v1';
let file = { name: 'untitled.morlam', path: null, handle: null };
let saved = '';
const dirty = () => editor.get() !== saved;
const showFile = () => {
  const n = file.name + (dirty() ? ' ●' : '');
  $('file').textContent = n;
  document.title = n + ' — morlam';
  desk?.setTitle?.(document.title);
};

const following = new URLSearchParams(location.search).has('play') && !desk;   // `morlam play file`: the file is written in another editor, see the end of this file
let draft = null;
if (!following) try { draft = JSON.parse(localStorage.getItem(DRAFT) || 'null'); } catch (e) {}

const editor = createEditor($('ed'), {
  doc: draft?.text ?? '',
  onRun: () => run(),
  onStop: () => stop(),
  onSave: () => save(false),
  onChange: (text) => {
    moveSliders(text);
    showFile();
    if (!following) try { localStorage.setItem(DRAFT, JSON.stringify({ text, name: file.name, path: file.path, saved })); } catch (e) {}
  },
});
if (draft) { file.name = draft.name || file.name; file.path = draft.path || null; saved = draft.saved ?? ''; }
showFile();
editor.focus();

const load = (name, text, path = null, handle = null) => {
  if (!/\.morlam$/i.test(name)) { out('✗ Morlam only opens .morlam files (got ' + name + ')', 'err'); return; }
  if (dirty() && editor.get().trim() && !confirmDiscard()) return;
  file = { name, path, handle };
  desk?.setDocPath?.(path);
  saved = text.replace(/\r\n?/g, '\n');   // the editor keeps \n: a Windows file is not "changed" by opening it
  otherFile = true;   // what plays keeps its own sliders
  editor.set(text);
  showFile();
  out('opened ' + (path || name), 'dim');
  offerConvert(text);
  editor.focus();
};
// No dialogs in the IDE: a second Ctrl+O / drop within 3 s confirms discarding unsaved edits.
let discardArmed = 0;
const confirmDiscard = () => {
  if (Date.now() - discardArmed < 3000) return true;
  discardArmed = Date.now();
  out('This file has unsaved changes. Do it again within 3 s to discard them, or press Ctrl+S first.', 'err');
  return false;
};

const open = async () => {
  try {
    if (desk) { const f = await desk.open(); if (f) load(f.name, f.text, f.path); return; }
    if (window.showOpenFilePicker) {
      const [h] = await showOpenFilePicker({ types: [{ description: 'Morlam', accept: { 'text/plain': ['.morlam'] } }] });
      const f = await h.getFile(); load(f.name, await f.text(), null, h); return;
    }
    const inp = Object.assign(document.createElement('input'), { type: 'file', accept: '.morlam' });
    inp.addEventListener('change', async () => { const f = inp.files[0]; if (f) load(f.name, await f.text()); });
    inp.click();
  } catch (e) { if (e?.name !== 'AbortError') out('✗ could not open: ' + e.message, 'err'); }
};

const save = async (as) => {
  if (following) { out('this file is written in your editor: change and save it there', 'dim'); return; }
  const text = editor.get();
  try {
    if (desk) {
      const p = as || !file.path ? await desk.saveAs(text, file.name) : await desk.save(file.path, text);
      if (!p) return;
      file.path = p; file.name = p.split(/[\\/]/).pop(); desk?.setDocPath?.(p);
    } else if (window.showSaveFilePicker) {
      if (as || !file.handle) file.handle = await showSaveFilePicker({ suggestedName: file.name, types: [{ description: 'Morlam', accept: { 'text/plain': ['.morlam'] } }] });
      const w = await file.handle.createWritable(); await w.write(text); await w.close();
      file.name = file.handle.name;
    } else {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: file.name });
      a.click(); URL.revokeObjectURL(a.href);
    }
    saved = text;
    try { localStorage.setItem(DRAFT, JSON.stringify({ text, name: file.name, path: file.path, saved })); } catch (e) {}
    showFile();
    out('saved ' + (file.path || file.name), 'dim');
  } catch (e) { if (e?.name !== 'AbortError') out('✗ could not save: ' + e.message, 'err'); }
};

// Morlam 1.0 writes as Strudel does: [1,3,5], 5-, setcpm(132/4), stack(). A file from an earlier Morlam stops with an error; offer to update it.
const OLD_FILE = 'this file was written for an earlier Morlam (tempo(), band(), 1+3+5 …): type convert in the command line (Ctrl+`) to update it · Ctrl+Z undoes it';
let offered = null;   // once per text: opening the file and then running it does not say it twice
function offerConvert(text) { text = text.replace(/\r\n?/g, '\n'); try {   // the same file with Windows line ends is offered once
  if (text !== offered && needsUpdate(text)) { offered = text; out(following ? 'this file was written for an earlier Morlam: open it in the studio (type morlam in the terminal) and type convert there' : OLD_FILE, 'err'); return true; } } catch (e) {} return false; }
function convertFile() {
  const old = editor.get(), r = updateCode(old), n = r.changes.filter((c) => c.to != null).length;
  if (!r.changes.length) { out('nothing to convert: this file is already written for this Morlam', 'dim'); return; }
  const v = editor.view;
  if (n) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: r.text } });   // one step: Ctrl+Z puts it back
  for (const c of r.changes.slice(0, 30)) out((c.to == null ? `line ${c.line}: ${c.what}` : c.from ? `line ${c.line}: ${c.from}  →  ${c.to}` : `line ${c.line}: added ${c.to}`) + (c.direct === false ? '   ← check this one: the text is not written straight into play() or sing()' : c.unsure ? '   ← check this one: only an instrument needs the .size(.6), a stack() does not' : ''), 'dim');
  if (r.changes.length > 30) out(`… and ${r.changes.length - 30} more lines`, 'dim');
  if (n < r.changes.length) out(`${r.changes.length - n === 1 ? 'the line' : 'the lines'} above without a → must be changed by hand: .bright() went from 0 to 1, .lpf() is in Hz (.bright(.4) was .lpf(1029))`, 'err');
  if (!n) return;
  out(`✓ updated ${n} place${n === 1 ? '' : 's'} · Ctrl+Enter to play, Ctrl+S to save, Ctrl+Z to undo`, 'dim');
  setState('converted · not saved yet');
}
const newFile = () => {
  if (dirty() && editor.get().trim() && !confirmDiscard()) return;
  file = { name: 'untitled.morlam', path: null, handle: null }; saved = ''; otherFile = true; editor.set(''); showFile(); editor.focus();
};

// drag a file into the window
addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('drag'); });
addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('drag'); });
addEventListener('drop', async (e) => {
  e.preventDefault(); document.body.classList.remove('drag');
  const f = e.dataTransfer?.files?.[0]; if (!f) return;
  load(f.name, await f.text(), desk?.pathForFile?.(f) || null);
});
// double-clicked .morlam file (desktop)
desk?.onOpenFile?.((f) => load(f.name, f.text, f.path));

// ── engine ──
let ready = false, current = null, written = null, reading = null, nothing = false, currentCode = null, M = null, audioReady = false, strudelHush = null;
const printed = [];
const SOUNDS = new URL('/sounds/', location.href).href;

let strudelRepl = null;
const engine = createEngine(globalThis);   // keeps long, dense songs playing without gaps: src/engine.mjs
let playingCode = '';
const audioContext = new AudioContext({ latencyHint: 'playback' });
if (!window.initStrudel) setState('Strudel did not load', true);
else engine.prepare(audioContext).then(() => initStrudel({
  // Strudel 1.4.0 closes its own default AudioContext inside webaudioRepl(); hand it a fresh one.
  audioContext,
  onEvalError: (e) => { window.__evalError = e; },
  // .scope() / .spectrum() give an instrument its own analyser (the core sets analyze: name); the waveform at the end is the whole mix, see safetyLimiter()
  ...engine.clock(audioContext),
  // explain and code need the parts as they were written: what Strudel gives back after a run is one plain pattern
  beforeEval: () => {
    const lines = {}, p = Pattern.prototype.p;
    Pattern.prototype.p = function (id) { if (/^_|_$/.test(String(id))) reading.muted = true; else lines[String(id).includes('$') ? id + Object.keys(lines).length : id] = this; return p.call(this, id); };
    const after = afterLines();
    for (const k of ['all', 'each']) { const f = globalThis[k]; globalThis[k] = (x) => { after[k](x); return f(x); }; }
    reading = { lines, after, muted: false };
  },
  editPattern: (p) => {
    if (!playingNow) return current ?? globalThis.silence;   // a run that was left behind ends now: it changes nothing
    // code that makes no sound (help('play'), setcpm(120/4) alone): what plays goes on, Strudel would put silence in its place
    // (Strudel's own silence, put there because the code gave no pattern). A muted line, rests or silence written out do play: silence
    const { lines, after, muted } = reading, named = muted || Object.keys(lines).length > 0;
    nothing = !named && (p === globalThis.silence || (after.used() && silentPattern(p))) && !/\bsilence\b/.test(playingCode);
    if (nothing && current) return current;
    written = named ? after.heard(lines) : p; return engine.share(p, playingCode);
  },
  prebake: () => samples(SOUNDS + 'strudel.json', SOUNDS).catch((e) => out('sound pack did not load, using synths: ' + e.message, 'err')),
})).then(async (r) => {
  strudelRepl = r;
  engine.install(r);
  const src = await fetch(SOUNDS + 'morlam-synths.js').then((r) => (r.ok ? r.text() : ''));
  if (src) Function(src)();
  M = createMorlam(globalThis, { onPrint: (t) => printed.push(t), setCpm: (cpm) => strudelRepl.scheduler.setCps(cpm / 60) });
  strudelHush = globalThis.hush;   // keep Strudel's own hush: Morlam's hush() (a language function) replaces the global
  Object.assign(globalThis, M, M.__run.names);
  // Strudel puts its own setcpm/setcps back on the page at every run (they only know cycles, not the beats in a bar):
  // keep Morlam's, which set the same clock and also the beats, so setcpm(132/3) is 3 beats a bar here as in Node
  for (const [n, f] of [['setcpm', M.setcpm], ['setcps', M.setcps], ['setCpm', M.setcpm], ['setCps', M.setcps]])
    Object.defineProperty(globalThis, n, { get: () => f, set() {}, configurable: true, enumerable: true });
  globalThis.m = wrapMini(globalThis, globalThis.m);
  // samples({ verse: 'verse.wav' }, 'vocals/'): in the desktop app a relative path is read from the folder of the open .morlam file
  const strudelSamples = globalThis.samples;
  window.MorlamVoice?.init({
    desk, out, setState: setVoice,
    register: async (name, url) => { await strudelSamples({ [name]: [url] }); try { await loadBuffer(url, getAudioContext()); } catch (e) {} sungNames.add(name); },
  });
  const isAbs = (u) => /^([a-z][\w+.-]*:|\/)/i.test(u);
  const docBase = (b) => {
    if (!desk || (b && isAbs(b))) return b;
    if (!file.path) throw new Error('save this file first: samples() reads "' + (b || '…') + '" from the folder the .morlam file is in');
    return 'morlam-doc://doc/' + (b || '').replace(/^\.\//, '');
  };
  globalThis.samples = async (map, base, ...rest) => {
    if (typeof map === 'string' && !isAbs(map)) map = docBase(map);
    else if (typeof map === 'object' && map && (base == null || base === '') && !Object.values(map).flat().every((v) => isAbs(String(v)))) base = docBase('');
    else if (base != null && base !== '') base = docBase(base);
    // what plays goes on at its own speed and lai while the new version waits here
    // (and a newer Ctrl+Enter, or stop, ends the wait: the run that asked for these sounds is over)
    const mine = current && playingNow ? keepPlaying() : null, over = () => { if (playingNow?.over) throw new Error(SUPERSEDED); };
    if (mine) playingNow.back();
    const wait = (job) => (playingNow ? Promise.race([job, playingNow.cancelled]) : job);
    const res = await wait(strudelSamples(map, base, ...rest));
    over();
    // load and decode every file now: Strudel only fetches a sample at its first hit, and a long vocal that is hit
    // once every 16 bars would be skipped that first time
    if (map && typeof map === 'object') {
      const urls = [];
      for (const k of Object.keys(map)) {
        const d = getSound(k)?.data?.samples;
        urls.push(...(Array.isArray(d) ? d : d && typeof d === 'object' ? Object.values(d).flat() : []));
      }
      if (urls.length && urls.length <= 300) {
        setState('loading samples… (' + urls.length + ')');
        const ac = getAudioContext();
        await wait(Promise.all(urls.map((u) => loadBuffer(String(u), ac).catch(() => out('✗ could not load ' + u, 'err')))));
        over();
      }
    }
    if (mine) { mine.back(); moveSliders(editor.get()); }   // a slider moved during the wait counts
    return res;
  };
  // the places of .indoor() / .outdoor(): decoded now, for live sound and for export, so the first note does not wait for them
  await Promise.all([...new Set([getAudioContext().sampleRate, 44100, 48000])].map((r) => loadPlaces(r)));
  safetyLimiter();
  // completion in the editor: instruments with what they are, the language's functions, and the actions after a dot
  try {
    const k = M.known || {}, inst = new Set(INSTRUMENT_NAMES);
    const globals = [...INSTRUMENT_NAMES.map((n) => ({ label: n, detail: INSTRUMENTS[n]?.en || 'instrument' })),
      ...(k.globals || []).filter((n) => !inst.has(n)).map((n) => ({ label: n, detail: 'function' })),
      ...Object.entries(THAI_NAMES).map(([th, en]) => ({ label: th, detail: en }))];
    // most used first (counted 12-24 in the course and the examples), so .pl offers play before plain
    const USED = ['play', 'gain', 'hit', 'bank', 'lpf', 'drone', 'plain', 'groove', 'duck', 'pan', 'follow', 'delay', 'slow', 'fast', 'outdoor', 'avoid', 'hpf', 'size', 'attack', 'room', 'lpenv', 'repeat', 'release', 'mask', 'postgain', 'rangex', 'style', 'fill', 'glide', 'orbit', 'haze', 'up', 'late', 'indoor', 'juxBy', 'sustain', 'lpq', 'down', 'once', 'lastOf', 'distort', 'fade', 'fadeIn', 'fadeOut'];
    const USED_G = ['setcpm', 'section', 'kick', 'phin', 'khaen', 'lai', 'stack', 'ching', 'klong', 'song', 'sawbass', 'ramana', 'hat', 'so', 'clap', 'snare', 'phinelec', 'krap', 'ponglang', 'sing', 'slider'];
    const boost = (list, n) => { const i = list.indexOf(n); return i < 0 ? 0 : 50 - i; };
    for (const g of globals) g.boost = boost(USED_G, g.label);
    // only names a part really has: the language's own, and Strudel's that exist on a pattern; never JavaScript's inner ones
    const INNER = new Set(['constructor', 'toString', 'valueOf', 'with', 'mod', 'def', 'name', 'build', 'events', 'strudel', 'repeat']);
    const real = (n) => !INNER.has(n) && !n.startsWith('_') && ((k.methods || []).includes(n) || typeof globalThis.Pattern?.prototype?.[n] === 'function');
    const methods = [...new Set([...(k.methods || []), ...USED])].filter(real).sort().map((n) => ({ label: n, detail: 'action', boost: boost(USED, n) }));
    // Strudel's own functions that the course uses, and language functions missing from the list
    for (const n of ['note', 'stack']) if (typeof globalThis[n] === 'function' && !globals.some((g) => g.label === n)) globals.push({ label: n, detail: 'function', boost: 0 });
    editor.setWords({ globals, methods });
  } catch (e) {}
  try { M.setcpm(135/4); M.lai('yai'); } catch (e) {}   // Strudel starts at 120 BPM, Morlam's default is 135: set both now
  ready = true; window.__ready = true; window.__morlam = M; window.__strudel = strudelRepl;
  setState('ready · Ctrl+Enter to play · Ctrl+C to stop · F1 shortcuts');
}).catch((e) => setState('engine failed to load: ' + e.message, true));

const setsSpeed = (code) => /(^|[^.\w$])(tempo|setcpm|setcps|setCpm|setCps)\s*\(|\.(cpm|cps)\s*\(/.test(code);
const stripComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').trimEnd();
const errLine = (msg) => { const m = /第\s*(\d+)\s*行|line\s*(\d+)/i.exec(msg || ''); return m ? +(m[1] || m[2]) : 0; };

// how what plays now is set: speed, lai, sung lines, sliders, drawing
let busy = null, newest = 0, stops = 0, playingNow = null;
const SUPERSEDED = 'a newer run took over';
function keepPlaying() {
  const keep = M.__run.keep(), sch = strudelRepl.scheduler, cps = sch.cps, was = { vizKinds, playingCode }, sliders = { ...globalThis.__morlamSliders }, shape = songSliders;
  return { back() { keep(); sch.setCps(cps); ({ vizKinds, playingCode } = was); setSliders(sliders); songSliders = shape; } };
}
// sliders: the editor keeps the numbers in the text, the song that plays has its own. Dragging one, or typing another number, moves
// the song's too. A slider is found again by its line, counted from the top and from the end, so lines can be added and changed
// around it. Another file's sliders do not touch what plays
let songSliders = [], otherFile = false;
const slidersOf = (text) => stripComments(text).split('\n').flatMap((l) => { const plain = l.replace(/((?<![\w$.])slider\(\s*)[^,()]*/g, '$1').replace(/\s/g, ''); return (l.match(/(?<![\w$.])slider\(/g) ?? []).map((x, i) => i + plain); });
function setSliders(from) { const s = (globalThis.__morlamSliders ??= {}); for (const k of Object.keys(s)) delete s[k]; Object.assign(s, from); }
const takeSliders = (text) => { setSliders(globalThis.__morlamEditorSliders); songSliders = slidersOf(text); otherFile = false; };
function moveSliders(text) {
  if (otherFile && stripComments(text) !== playingCode) return;
  otherFile = false;
  const a = songSliders, b = slidersOf(text), from = globalThis.__morlamEditorSliders ?? {}, to = (globalThis.__morlamSliders ??= {});
  let top = 0, end = 0;
  while (top < a.length && top < b.length && a[top] === b[top]) top++;
  while (end < a.length - top && end < b.length - top && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  a.forEach((_, k) => { const n = k < top || a.length === b.length ? k : k >= a.length - end ? k + b.length - a.length : -1; if (from[n] != null) to[k] = from[n]; });
}

// one run at a time: a newer one ends the wait of the one before it, and starts when that one is out of the way
async function run() {
  const my = ++newest;
  playingNow?.cancel();
  while (busy) await busy;
  if (my !== newest) return;   // stopped, or run again, in the meantime
  busy = runCode().finally(() => { playingNow = null; busy = null; });
  return busy;
}
async function runCode() {
  try { getAudioContext().resume().catch(() => {}); } catch (e) {}
  if (!ready) { setState('engine still loading…', true); return; }
  const text = editor.get();
  if (lastTrack && lastTrack !== hitSrc?.track) lastTrack.done();   // a run that never played needs no tracking
  const track = (lastTrack = editor.track());
  if (!text.trim()) { setState('the editor is empty: write some Morlam, or Ctrl+O to open a file'); return; }
  const still = () => (current ? ' · still playing the last version' : '');
  if (!stripComments(text).trim()) { setState('there is only a comment here: write something to play under it, e.g. phin.play("1 2 3 5")' + still(), true); return; }
  // a version that does not run, or only prints, leaves what plays as it is: its speed, its lai and its drawing too
  const stop1 = stops, was = (playingNow = keepPlaying());
  was.cancelled = new Promise((r) => { was.cancel = () => { was.over = true; r(); }; });
  const back = () => { if (current) was.back(); };
  printed.length = 0; M.state.warnings.length = 0; M.state.speedSet = null; if (M.state.sung) M.state.sung.length = 0; M.state.version++;
  try {
    if (!audioReady) { audioReady = true; await initAudio().catch(() => {}); }
    window.__evalError = null;
    flushReset(); safetyLimiter();   // a stop just before this play: finish cutting the old voices first
    vizKinds = vizKindsOf(text);
    takeSliders(text);
    // no setcpm() or lai() in this version: back to the defaults, so deleting setcpm(90/4) does not leave the song at 90
    { const code = stripComments(text); try { if (!setsSpeed(code)) M.setcpm(135/4); if (!/(^|[^.\w$])lai\s*\(/.test(code)) M.lai('yai'); } catch (e) {} }
    if (!/\bsing\s*\(/.test(stripComments(text))) setVoice('');
    // a line sung on the very first beat starts up to 0.6 s early (the breath in, before bar 1): when starting from silence with singing in
    // the code, start the clock that much before cycle 0 so the first pass does not drop it
    const sch = strudelRepl?.scheduler;
    if (sch && !sch.started && /\bsing\s*\(/.test(stripComments(text))) {
      const plain = stripComments(text), cpm = /\bsetcpm\(\s*(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?)\s*)?\)/.exec(plain);
      const cps = cpm ? cpm[1] / (cpm[2] ?? 1) / 60 : +(/\btempo\(\s*(\d+(?:\.\d+)?)/.exec(plain)?.[1] ?? 135) / 240;   // cycles a second
      sch.lastEnd = -0.65 * cps;   // a line can start 0.6 s before its vowel (the breath in)
    }
    const T = [performance.now()];
    playingCode = stripComments(text);
    if (current) engine.lookAhead(((window.__runTimes?.evaluate ?? 0) + (window.__runTimes?.viz ?? 0) + (window.__runTimes?.grids ?? 0)) / 1000);   // the old version plays on while the new one is read
    const pm = preprocessMap(text), src = pm.code;
    const fresh = !!sch && !sch.started;
    nothing = false;
    // code that waits for something that never comes (a dead address) must not hold up the next run: it gets 0.3 s to end, then it is left behind
    const pat = await Promise.race([evaluate(src, !fresh), was.cancelled.then(() => new Promise((r) => setTimeout(r, 300)))]);   // from silence: set the pattern, start the clock below once its first sounds are loaded
    T.push(performance.now());
    if (stop1 !== stops) { halt(); return; }   // stopped while the samples loaded
    if (was.over && (window.__evalError || !pat)) { back(); return; }   // the newer run says what happened
    if (window.__evalError) throw window.__evalError;
    if (pat?.__hush || /(^|\n)\s*hush\(\s*\)\s*;?\s*$/.test(stripComments(text))) { halt(); return; }
    // help('play'), print(…) and explain() alone: show what they printed, and do not call that an error
    if (!pat && printed.length) { back(); for (const p of printed.splice(0)) out(p); setState(current ? '▶ still playing the last version · Ctrl+C to stop' : 'printed below · write something to play, then Ctrl+Enter'); return; }
    if (!pat) throw new Error('the last line must be something to play, e.g. stack(…)');
    // setcpm(120/4) alone, or a part that never sounds: say so instead of "playing" silence, and leave what plays alone
    if (nothing && printed.length) { back(); for (const p of printed.splice(0)) out(p); setState(current ? '▶ still playing the last version · Ctrl+C to stop' : 'printed below · write something to play, then Ctrl+Enter'); return; }
    if (nothing || (!current && silentPattern(pat))) { back(); for (const p of printed.splice(0)) out(p); setState('nothing here makes a sound: add something to play, e.g. phin.play("1 2 3 5")' + still(), true); return; }
    // Strudel's evaluate puts its own speed (120 BPM) back when the code sets none: set Morlam's again
    try { if (!setsSpeed(stripComments(text))) M.setcpm(135/4); } catch (e) {}
    if (fresh) {
      const my = ++runSeq, slow = await Promise.race([preloadStart(pat), was.cancelled]);
      if (my !== runSeq || was.over) return;   // stopped, or run again, while the sounds loaded: that one decides
      sch.start();
      if (slow) loadingNote = true;
    }
    const again = !!current;
    playingNow = null;   // from here on this is what plays
    current = pat; currentCode = written; hitSrc?.track.done(); hitSrc = { text, track, toEditor: pm.toEditor, strings: stringSpans(src) }; hitKey = null;   // null: even "nothing to outline" is drawn once
    vizDone = placeViz(pat, again).then(() => { if (current === pat) showGrids(); }); T.push(performance.now());   // lanes and grids follow a few frames later
    showGrids(); T.push(performance.now());
    editor.setPlaying(true);
    editor.flash();
    editor.markError(0);
    const o = document.getElementById('out'); if (o) o.querySelectorAll('.err').forEach((e) => e.remove());   // the last error is fixed
    for (const p of printed) out(p);
    for (const w of M.state.warnings) out('⚠ ' + w, 'dim');
    try { for (const w of lint(text)) out('⚠ ' + w.text, 'dim'); } catch {}   // runs, but not what it looks like
    T.push(performance.now()); window.__runTimes = { evaluate: T[1] - T[0], viz: T[2] - T[1], grids: T[3] - T[2], rest: T[4] - T[3] };
    await Promise.race([getAudioContext().resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
    const st = getAudioContext().state;
    if (st !== 'running') setState('audio is "' + st + '": click in the window, then Ctrl+Enter', true);
    else if (silentPattern(pat)) setState('▶ playing, but there is nothing to hear: every line is muted, or there are only rests');
    else setState('▶ playing · ' + new Date().toLocaleTimeString('en-GB') + (loadingNote ? ' · some sounds are still loading: the first notes may be missing' : ' · Ctrl+C or type stop to end'));
    loadingNote = false;
  } catch (e) {
    back();
    for (const p of printed.splice(0)) out(p);   // what ran before the error still printed
    const msg = M.explainError ? M.explainError(e, text) : e.message;
    out('✗ ' + msg, 'err');
    offerConvert(text);
    editor.markError(errLine(msg), msg.replace(/^\s*(Line|line)\s*\d+\s*:\s*/, ''));
    setState(current ? '✗ error · still playing the last version that worked' : '✗ error, see the message below', true);
  }
}
// Stop everything now: halt the scheduler, then cut every voice that is still ringing (long drones, reverb and
// delay tails) with a 30 ms fade so it does not click. Superdough's controller.reset() disconnects all orbits;
// they are rebuilt on the next play.
let pendingReset = null;
const flushReset = () => { const f = pendingReset; pendingReset = null; if (f) try { f(); } catch (e) {} };
// Safety limiter on the master output: a loud passage is held just under full level instead of clipping.
// The audio controller builds a new output node after each reset, so this re-routes it before every play.
let limiter = null, routed = null;
function safetyLimiter() {
  try {
    const ctx = getAudioContext(), g = getSuperdoughAudioController()?.output?.destinationGain;
    if (!g || g === routed) return;
    if (!limiter) {
      limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -3; limiter.knee.value = 0; limiter.ratio.value = 20;
      limiter.attack.value = 0.002; limiter.release.value = 0.12;
      limiter.connect(ctx.destination);
      window.__limiter = limiter;
    }
    g.disconnect(); g.connect(limiter); g.connect(getAnalyserById(1, 2048)); routed = g;
  } catch (e) { console.warn('limiter', e); }
}
function silenceAll() {
  try {
    const c = getSuperdoughAudioController(), ctx = getAudioContext(), g = c?.output?.destinationGain;
    if (g) { const now = ctx.currentTime; g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + 0.03); }
    const f = () => c.reset();
    pendingReset = f;
    setTimeout(() => { if (pendingReset === f) flushReset(); }, 45);
  } catch (e) {}
}
// Strudel loads a sample when its first note is due, and that note is dropped: on the first play the opening phin or khaen
// notes were missing (the review of 12-24 measured phin starting 0.7 s late, 2.5 s with an empty cache)
let runSeq = 0, loadingNote = false;
async function preloadStart(pat) {   // true when it gave up waiting
  const jobs = new Map(), ac = getAudioContext();
  try {
    for (const h of pat.queryArc(0, 2)) {
      const v = h.value; if (!v || typeof v !== 'object' || !v.s) continue;
      const s = v.bank ? `${v.bank}_${v.s}` : v.s, data = getSound?.(s)?.data;
      if (data?.type !== 'sample' || !data.samples) continue;
      try { const { url } = getSampleInfo({ ...v, s }, data.samples); if (url && !jobs.has(url) && !getLoadedBuffer?.(url)) jobs.set(url, loadBuffer(url, ac, s).catch(() => {})); } catch (e) {}
    }
  } catch (e) {}
  if (!jobs.size) return false;
  setState('loading sounds… (' + jobs.size + ')');
  return Promise.race([Promise.all(jobs.values()).then(() => false), new Promise((r) => setTimeout(() => r(true), 4000))]);
}
function silentPattern(pat) {
  try { for (const [a, b] of [[0, 1], [1, 8]]) if (pat.queryArc(a, b).some((h) => h.hasOnset?.() ?? true)) return false; return true; } catch (e) { return false; }
}
function stop() { newest++; stops++; playingNow?.cancel(); halt(); }
function halt() { runSeq++; if (ready) { strudelHush(); silenceAll(); } setVoice(''); current = null; hitKey = ''; editor.setHits([]); vizScan++; editor.setViz([]); editor.setPlaying(false); setState('■ stopped'); }

// ── shortcuts outside the editor keymap ──
let vizOn = true;
addEventListener('keydown', (e) => {
  if (tap && tapKey(e)) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === 't') { e.preventDefault(); startTap(); return; }
  if (e.key === 'F1') { e.preventDefault(); $('help').hidden = !$('help').hidden; return; }
  if (e.key === 'Escape' && !$('help').hidden) { $('help').hidden = true; editor.focus(); return; }
  if (!mod) return;
  if (k === 'c' && !e.shiftKey && !e.altKey) {
    const inCmd = document.activeElement === $('cmdin');
    const hasSel = inCmd ? $('cmdin').selectionStart !== $('cmdin').selectionEnd : !editor.view.state.selection.main.empty || !!String(getSelection()).length;
    if (!hasSel) { e.preventDefault(); stop(); }
    return;
  }
  if (e.key === '`' || e.code === 'Backquote') { e.preventDefault(); $('cmdin').focus(); return; }
  if (k === 'o') { e.preventDefault(); open(); }
  else if (k === 's') { e.preventDefault(); save(e.shiftKey); }
  else if (k === 'n') { e.preventDefault(); newFile(); }
  else if (k === 'l') { e.preventDefault(); $('out').textContent = ''; }
  else if (k === 'b') { e.preventDefault(); vizOn = !vizOn; if (!vizOn || !current) editor.setViz([]); else if (lastVizText === editor.get()) editor.setViz(lastViz); else placeViz(current); }   // at once: the lanes were found when it started
  else if (k === 'e') {
    e.preventDefault();
    if (!current || !M) { out('nothing is playing yet.', 'dim'); return; }
    COMMANDS[e.shiftKey ? 'code' : 'explain']();
  }
  else if (k === 'enter' && document.activeElement?.closest?.('#ed') == null) { e.preventDefault(); run(); }
  else if (k === '.' && document.activeElement?.closest?.('#ed') == null) { e.preventDefault(); stop(); }
}, true);
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { try { if (ready) getAudioContext().resume().catch(() => {}); } catch (e) {} }, true);
// ── command line (like a terminal prompt) ──
const COMMANDS = {
  play: () => run(), stop: () => stop(),
  open: () => open(), save: () => save(false), 'save as': () => save(true), new: () => newFile(),
  clear: () => { $('out').textContent = ''; }, help: () => { $('help').hidden = false; },
  explain: () => { if (current && M) try { out(M.explain(currentCode)); } catch (err) { out('✗ ' + M.explainError(err), 'err'); } else out('nothing is playing yet.', 'dim'); },
  voice: async () => {
    if (!desk) { out('singing runs in the desktop app', 'dim'); return; }
    const vs = await desk.voiceStatus();
    out(`${vs.credit}, by ${vs.author} · ${vs.page}`, 'dim'); out('License: ' + vs.license, 'dim');
    if (vs.missing.length) { out('not installed yet: type voice install to see how to get it', 'dim'); return; }
    out('Voicebank terms:', 'dim'); out((await MorlamVoice.terms()) || '(no terms file in this voicebank)', 'dim');
  },
  'voice install': async () => { if (!desk) { out('singing runs in the desktop app', 'dim'); return; } await MorlamVoice.guide(); },
  'voice import': async (file) => { if (!desk) { out('singing runs in the desktop app', 'dim'); return; } setState('installing the voice…'); if (!(await MorlamVoice.install(file))) return; voiceSilent = false; if (current) run(); else setState('ready · Ctrl+Enter to play'); },
  'voice remove old': async () => { if (!desk) { out('singing runs in the desktop app', 'dim'); return; } const r = await desk.voiceRemoveOld(); out(r.removed ? `removed ${r.mb} MB: voices from an earlier Morlam and lines sung before the last update` : 'nothing old to remove', 'dim'); },
  'voice page': async () => { if (!desk) { out('singing runs in the desktop app', 'dim'); return; } out('opened ' + (await desk.voicePage()) + ' in your browser: download the zip there, then type voice import', 'dim'); },
  // short: who made it and under what license; `about all` prints CREDITS.md in full
  about: async () => {
    out('morlam studio ' + (desk?.version || VERSION) + ' · Morlam × techno, live-coded on Strudel', 'dim');
    const a = desk?.about ? await desk.about() : null;
    out('License: GNU AGPL-3.0-or-later' + (a && !/AFFERO/i.test(a.license || '') ? ' (see LICENSE)' : '') + '. Music you make belongs to you.', 'dim');
    out(desk ? 'Built on Strudel, CodeMirror, ONNX Runtime and Electron. Singing voice: type voice.' : 'Built on Strudel and CodeMirror. Singing runs in the desktop app.', 'dim');
    out(desk ? 'Every source and license: type about all' : 'Every source and license: CREDITS.md in the Morlam folder', 'dim');
  },
  'about all': async () => {
    const a = desk?.about ? await desk.about() : null;
    out(a?.credits ? a.credits.trim() : 'Every source and license is in CREDITS.md in the Morlam folder (the browser cannot open it from here).', 'dim');
  },
  convert: () => convertFile(),
  code: () => { if (current && M) try { out(M.code(currentCode)); } catch (err) { out('✗ ' + M.explainError(err), 'err'); } else out('nothing is playing yet.', 'dim'); },
};
const history = []; let hIdx = 0;
$('cmdin').addEventListener('keydown', (e) => {
  const inp = $('cmdin');
  if (e.key === 'Enter') {
    e.preventDefault();
    const raw = inp.value.trim(), c = raw.toLowerCase().replace(/\(\s*\)$/, '');
    inp.value = '';
    if (!c) return;
    history.push(raw); hIdx = history.length;
    out('› ' + raw, 'dim');
    const arg = /^voice import\s+(.+)$/i.exec(raw);   // the one command that takes a word after it: a file path, typed as it is
    if (arg) COMMANDS['voice import'](arg[1].replace(/^["']|["']$/g, ''));
    else if (COMMANDS[c]) COMMANDS[c]();
    else out('✗ unknown command "' + c + '". Commands: ' + Object.keys(COMMANDS).join(', '), 'err');
  } else if (e.key === 'ArrowUp') { if (hIdx > 0) inp.value = history[--hIdx]; e.preventDefault(); }
  else if (e.key === 'ArrowDown') { inp.value = hIdx < history.length - 1 ? history[++hIdx] : (hIdx = history.length, ''); e.preventDefault(); }
  else if (e.key === 'Escape') { e.preventDefault(); editor.focus(); }
});

$('help').addEventListener('click', () => { $('help').hidden = true; editor.focus(); });

// ── live lines: which source lines belong to which instruments / sections ──
// Statements are split by bracket depth; a variable inherits the instruments of the statement that defines it,
// so `const phinA = phin.play(…)` and a later line that mentions phinA both light up when phin sounds.
const NAMES = [...INSTRUMENT_NAMES.map((n) => [n, n]), ...Object.entries(THAI_NAMES)];
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NAME_RES = NAMES.map(([alias, inst]) => [new RegExp('(^|[^\\p{L}\\p{N}_$.])' + esc(alias) + '\\s*\\.', 'u'), inst]);
const stripLine = (l) => l.replace(/\/\/.*$/, '');
const codeOnly = (l) => stripLine(l).replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g, "''");
function lineMap(text, knownSections = []) {
  // a line names a section with section('x', …) or with any call whose first argument is a known section name (feature('x', …))
  const secRes = knownSections.map((n) => [n, new RegExp('\\(\\s*[\'"]' + esc(n) + '[\'"]')]);
  const lines = text.split('\n');
  const info = lines.map(() => ({ insts: new Set(), section: null, stmt: -1, plain: false, song: false }));
  const varInsts = new Map(), varSection = new Map(), defStmt = new Map();
  let i = 0, stmtNo = 0;
  while (i < lines.length) {
    if (!stripLine(lines[i]).trim()) { i++; continue; }
    // one statement: until brackets close and the next line is not a continuation (.x or + …)
    let depth = 0, j = i;
    for (;;) {
      for (const ch of codeOnly(lines[j])) depth += '([{'.includes(ch) ? 1 : ')]}'.includes(ch) ? -1 : 0;
      if (j + 1 >= lines.length) break;
      if (depth > 0 || /^\s*[.+]/.test(lines[j + 1])) { j++; continue; }
      break;
    }
    const all = new Set(); let def = null, cur = null;
    for (let k = i; k <= j; k++) {
      const raw = stripLine(lines[k]), c = codeOnly(lines[k]), it = info[k];
      it.stmt = stmtNo;
      if (k === i) { const m = /^\s*(?:(?:const|let|var)\s+|(?:async\s+)?function\s+)([\p{L}_$][\p{L}\p{N}_$]*)/u.exec(c); if (m) def = m[1]; }
      const sm = /section\(\s*['"]([^'"]+)['"]/.exec(raw);
      const own = sm ? sm[1] : (secRes.find(([, re]) => re.test(raw)) || [])[0];
      if (own) cur = own;
      it.section = cur; it.ownSection = own || null;   // lines after it in the same statement belong to it too
      if (/\bsong\s*\(/.test(c)) it.song = true;
      const played = raw.replace(/\.follow\(.*$/, '');   // x.follow(ponglang.play(…)): only x sounds
      for (const [re, inst] of NAME_RES) if (re.test(played)) it.insts.add(inst);
      for (const [v, set] of varInsts) if (v !== def && new RegExp('(^|[^\\p{L}\\p{N}_$.])' + esc(v) + '(?![\\p{L}\\p{N}_$])', 'u').test(c)) { set.forEach((x) => it.insts.add(x)); (it.refs ??= []).push(v); }
      for (const [v, name] of varSection) if (new RegExp('(^|[^\\p{L}\\p{N}_$.])' + esc(v) + '(?![\\p{L}\\p{N}_$])', 'u').test(c)) it.refSections = [...(it.refSections || []), name];
      it.insts.forEach((x) => all.add(x));
      it.plain = !it.insts.size && !it.song && !!raw.trim();
    }
    if (def) { varInsts.set(def, all); defStmt.set(def, stmtNo); if (cur) varSection.set(def, cur); }
    stmtNo++; i = j + 1;
  }
  info.defStmt = defStmt;
  return info;
}
let liveInfo = [], liveKey = '', liveSecNames = [];
// Which lines are lit: the lines where the notes sounding now are written (each note knows its place in the code), the
// lines that use a part that is sounding (phin.play(riff) while riff's notes play, kit: drums() while drums() plays),
// a section's own line while it plays, and, for sounds that have no place in the code (a drone), the lines that name them.
// Before 12-24 a line lit whenever its instrument sounded anywhere, so every function using that instrument lit together.
let lineStarts = [], lineStartsOf = '', lineTexts = [];
const lineAt = (off) => { let lo = 0, hi = lineStarts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (lineStarts[m] <= off) lo = m; else hi = m - 1; } return lo + 1; };
function updateLive(haps, t) {
  const now = haps.filter((h) => { const b = h.whole.begin.valueOf(), e = h.whole.end.valueOf(); return b <= t && (e > t || t - b < 0.25); });   // short hits stay lit for a quarter cycle, so lines do not flicker
  const insts = new Set(now.map((h) => laneOf(h.value)));
  const secs = new Set(now.map((h) => h.value.section).filter(Boolean));
  const tagged = secs.size > 0;
  const lit = new Set();
  const text = editor.get();
  if (text !== lineStartsOf && liveInfo.length) liveInfo = lineMap(text, liveSecNames);
  if (text !== lineStartsOf) { lineStartsOf = text; lineTexts = text.split('\n').map(stripLine); lineStarts = [0]; for (let i = 0; i < text.length; i++) if (text[i] === '\n') lineStarts.push(i + 1); }
  const shift = hitSrc && text !== hitSrc.text ? (x) => mapHit(x, 1, text) : (x) => x;
  const unplaced = new Set();   // instruments sounding notes that do not know their place (a drone)
  for (const h of now) {
    const locs = [...(h.context?.locations ?? []), ...(h.context?.marks ?? []).flatMap((m) => m.locations ?? [])];
    if (!locs.length || !hitSrc) { unplaced.add(laneOf(h.value)); continue; }
    for (const l of locs) { const off = shift(hitSrc.toEditor(l.start)); if (off >= 0) lit.add(lineAt(off)); }
  }
  const outOfSection = (it) => it.section && tagged && !secs.has(it.section);
  liveInfo.forEach((it, k) => {
    if ([...it.insts].some((x) => unplaced.has(x)) && !outOfSection(it)) lit.add(k + 1);   // a drone: by name
    if (it.ownSection && tagged && secs.has(it.ownSection)) lit.add(k + 1);              // the line that starts the section playing now
    if (it.refSections && tagged && it.refSections.some((n) => secs.has(n))) lit.add(k + 1); // song(intro, drop…): the current one
  });
  // a part is sounding when a line of its statement is lit; the lines that use it light too (twice: a part of a part)
  const defStmt = liveInfo.defStmt || new Map(), defs = new Set(defStmt.values());
  const placedStmts = new Set([...lit].map((n) => liveInfo[n - 1]?.stmt));
  for (let pass = 0; pass < 2; pass++) {
    const litStmts = new Set([...lit].map((n) => liveInfo[n - 1]?.stmt));
    liveInfo.forEach((it, k) => {
      if (defs.has(it.stmt) && !placedStmts.has(it.stmt)) return;   // loud() uses riff, but loud() is not playing
      if (it.refs?.some((v) => litStmts.has(defStmt.get(v))) && !outOfSection(it)) lit.add(k + 1);
    });
  }
  // a lit line's own continuation lines (.lpf(…) under phin.play(…)) and the plain lines of its statement
  const litStmts = new Set([...lit].map((n) => liveInfo[n - 1]?.stmt));
  liveInfo.forEach((it, k) => { if (it.plain && litStmts.has(it.stmt) && it.stmt >= 0 && /^\s*\./.test(lineTexts[k] ?? '')) lit.add(k + 1); });
  const key = [...lit].sort((a, b) => a - b).join(',');
  if (key !== liveKey) { liveKey = key; editor.setLive([...lit]); }
  for (const c of editor.canvases().values()) {
    const w = c.parentElement; if (!w) continue;
    w.classList.toggle('cm-viz-live', c.dataset.id === 'scope' ? insts.size > 0 : insts.has(c.dataset.id.slice(5)));
  }
}

// ── inline visuals (like Strudel's _punchcard / _scope): a small punchcard under each instrument's line, a waveform at the end ──
const laneOf = (v) => String(v.inst ?? v.s ?? '?').replace(/_rs.*$|_pp$|_ff$/, '');
const pitchOf = (v) => {
  const n = v.note ?? (v.s ? null : v.n);   // n on a sample is which recording, not a pitch
  if (typeof n === 'number') return Math.round(n);   // whole semitones: .haze() spreads copies a few cents apart, which are one note to the eye
  const m = /^([a-g])(#|b|s)?(-?\d)?$/i.exec(String(n ?? ''));
  if (!m) return null;
  return 12 * (+(m[3] ?? 3) + 1) + { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()] + (m[2] === '#' || m[2] === 's' ? 1 : m[2] === 'b' ? -1 : 0);
};
// .punchcard() .pianoroll() .scope() .spectrum() written on an instrument choose its visual (Strudel's names);
// with none written, an instrument gets a punchcard
let vizKinds = new Map();
function vizKindsOf(text) {
  const kinds = new Map(), info = lineMap(text), lines = text.split('\n');
  lines.forEach((raw, k) => {
    const code = raw.replace(/\/\/.*$/, '');
    for (const m of code.matchAll(/\.(punchcard|pianoroll|scope|spectrum)\(\s*\)/g)) {
      const before = code.slice(0, m.index);
      let best = null, at = -1;
      for (const inst of info[k].insts) { const i = before.lastIndexOf(inst); if (i > at) { at = i; best = inst; } }
      const targets = best ? [best] : [...info[k].insts];
      for (const n of targets) kinds.set(n, m[1]);
    }
  });
  return kinds;
}
// Finding every instrument of a long piece means querying many cycles. Done in one go this blocked the page for
// over 100 ms on each Ctrl+Enter, long enough for the scheduler (0.1 s ahead) to drop or delay notes: the "lag".
// Now it runs in slices of a few ms between frames; a newer run cancels an older scan.
let vizScan = 0, vizDone = Promise.resolve(), sungLines = 0, sungSeen = null;
// does what plays need the singing voice? No sing( at all: no, at once. Otherwise yes as soon as the scan meets a sung
// note, or no when the scan ends without one (.guide() notes need no voice)
const sungKnown = () => (!singCalls(editor.get()).length ? Promise.resolve(false) : Promise.race([vizDone.then(() => sungLines > 0), sungSeen?.p ?? Promise.resolve(false)]));   // sungLines: lines the last scan found that need the voice (.guide() needs none)
const nextSlice = (ms = 0) => new Promise((r) => setTimeout(r, ms));
let scannedWords = '';
async function placeViz(pat, again) {   // again: something was playing already, so its frames and notes come first
  // only numbers changed, and nothing is sung: the lanes are the ones on screen, so checking them can take its time
  const words = editor.get().replace(/[\d.]+/g, '#'), same = again && words === scannedWords && !/\bsing\s*\(/.test(words);
  const rest = !again ? 0 : same ? 8 : 1.5;
  const my = ++vizScan;
  liveKey = null;
  const seen = new Set(), openFades = [], secNames = new Set(), sung = new Map(), t0 = performance.now();
  { let r; sungSeen = { p: new Promise((x) => (r = x)) }; sungSeen.yes = r; }
  let rested = 0;
  try {
    // a dense piece can take 70 ms for one cycle: then it is read in halves, quarters… so no slice holds the page long
    let step = 1 / 4;   // starts small: the first slice must not hold the page either
    for (let c = 0, next = 0, s0 = performance.now(); c < 512 && performance.now() - t0 - rested < 1500; c = next) {
      const busy = performance.now() - s0;
      if (busy > 6) { const r0 = performance.now(); await nextSlice(busy * rest); rested += again ? performance.now() - r0 : 0; if (my !== vizScan) return; s0 = performance.now(); }
      const q0 = performance.now(), got = pat.queryArc(c, c + step), took = performance.now() - q0;
      next = c + step;   // every part is read once: the size changes only for the next slice
      if (Number.isInteger(next)) { if (took > 12 && step > 1 / 16) step /= 2; else if (took < 2 && step < 1) step *= 2; }
      for (const h of got) { engine.warm(h.value); if (h.value.fade && openFades.length < 9999 && (!h.whole || +h.part.begin === +h.whole.begin || Number.isInteger(+h.part.begin))) openFades.push(h); seen.add(laneOf(h.value)); if (h.value.section) secNames.add(h.value.section); if (h.value.sing && !sung.has(h.value.sing.key)) sungSeen.yes(true), sung.set(h.value.sing.key, { key: h.value.sing.key, sing: h.value.sing, lineId: (h.value.section || '') + ':' + h.value.sing.line }); if (h.value.viz) vizKinds.set(laneOf(h.value), h.value.viz); }
    }
  } catch (e) {}
  if (my !== vizScan) return;
  for (const w of M.looseFades?.(openFades) ?? []) out('⚠ ' + w, 'dim');   // these notes were read anyway
  scannedWords = words;
  const lines = editor.get().split('\n');
  const names = [...seen];
  liveSecNames = [...secNames]; liveInfo = lineMap(editor.get(), liveSecNames); lineStartsOf = '';
  sungLines = sung.size;
  if (desk && window.MorlamVoice) MorlamVoice.update([...sung.values()]).catch((e) => out('✗ singing: ' + e.message, 'err'));
  else if (!desk && sung.size) setVoice(BROWSER_SING);
  let last = lines.length; while (last > 1 && !lines[last - 1].trim()) last--;
  const items = [], used = new Set();
  for (const name of names) {
    const re = new RegExp('(^|[^\\w.])' + name.replace(/[^\w]/g, '') + '\\s*\\.');
    const reSing = name === 'voice' ? /(^|[^\w.$])sing\s*\(/ : null;   // the singer's lane goes under its sing( line
    let i = lines.findIndex((l) => re.test(l.replace(/\/\/.*$/, '')));
    if (i < 0 && reSing) {   // the whole sing( call: lyrics on their own lines stay together, the lane goes after its )
      const t = editor.get(), c = singCalls(t)[0];
      if (c) i = lineOfPos(t, c.to) - 1;
    }
    if (i < 0) { items.push({ line: last, id: 'lane:' + name, kind: vizKinds.get(name) || 'punchcard', label: name }); continue; }
    used.add(i);
    while (i + 1 < lines.length && /^\s*\./.test(lines[i + 1])) i++;   // chained .calls on the next lines
    items.push({ line: i + 1, id: 'lane:' + name, kind: vizKinds.get(name) || 'punchcard', label: name });
  }
  items.push({ line: last, id: 'scope', kind: 'scope' });
  document.body.classList.toggle('many-lanes', items.length > 9);   // long pieces: thinner lanes so the code stays readable
  lastViz = items; lastVizText = editor.get();
  editor.setViz(vizOn ? items : []);
}
let lastViz = [], lastVizText = '';
const fitCanvas = (c) => { const r = devicePixelRatio || 1, w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } };

// ── the notes sounding now, outlined in the code (as in Strudel) ──
// Strudel gives each note hap.context.locations: where its characters are in the code that was evaluated, which is
// preprocess(editor text). preprocessMap's toEditor turns those offsets back into editor offsets; only places inside
// a quoted string are shown, so a note never outlines code around it. A sung line uses its marks, one per syllable.
let hitSrc = null, hitKey = '', lastTrack = null;
function stringSpans(src) {
  const spans = [];
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { const j = src.indexOf('\n', i); i = j < 0 ? src.length : j; continue; }
    if (c === '/' && src[i + 1] === '*') { const j = src.indexOf('*/', i + 2); i = j < 0 ? src.length : j + 1; continue; }
    if (c === "'" || c === '"' || c === '`') { let j = i + 1; while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; j++; } spans.push([i + 1, j]); i = j; }
  }
  return spans;
}
// where a place of the text that played is now: through the editor's own record of the edits, or, for a line that was
// cut and pasted elsewhere (a stack reordered), by finding that whole line again when it is there once
let movedMemo = { now: null, map: new Map() };
function mapHit(x, assoc, now) {
  const m = hitSrc.track.map(x, assoc);
  if (m >= 0) return m;
  if (movedMemo.now !== now) movedMemo = { now, map: new Map() };
  const o = hitSrc.text, ls = o.lastIndexOf('\n', x - 1) + 1, nl = o.indexOf('\n', ls), le = nl < 0 ? o.length : nl;
  let at = movedMemo.map.get(ls);
  if (at === undefined) {
    const line = o.slice(ls, le), once = (t) => { const k = t.indexOf(line); return k >= 0 && t.indexOf(line, k + 1) < 0; };
    const k = line.trim().length >= 6 && once(o) ? now.indexOf(line) : -1;   // a line that was there twice could be either copy
    at = k >= 0 && now.indexOf(line, k + 1) < 0 && (k === 0 || now[k - 1] === '\n') ? k : -1;
    movedMemo.map.set(ls, at);
  }
  return at < 0 || x > le ? -1 : at + (x - ls);
}
function showHits(haps, t) {
  if (!hitSrc) return;
  const ranges = [], { toEditor, strings } = hitSrc, seen = new Set();
  const add = (l) => {
    if (!strings.some(([a, b]) => l.start >= a && l.end <= b)) return;
    const from = toEditor(l.start), to = toEditor(l.end - 1) + 1;
    if (!(from >= 0) || to <= from) return;
    const k = from + ':' + to; if (!seen.has(k)) { seen.add(k); ranges.push([from, to]); }
  };
  for (const h of haps) {
    const b0 = h.whole.begin.valueOf();
    if (!(b0 <= t && h.whole.end.valueOf() > t)) continue;
    // a sung line is one event: its marks say which syllable (letters and note) is sounding now
    const marks = h.context?.marks;
    if (marks?.length) { for (const m of marks) if (b0 + m.begin <= t && b0 + m.end > t) for (const l of m.locations ?? []) add(l); continue; }
    for (const l of h.context?.locations ?? []) add(l);
  }
  const now = editor.get();
  let rs = ranges;
  // since the run the text changed: an outline moves with its text, and goes only if that text itself was changed
  if (now !== hitSrc.text) { const o = hitSrc.text; rs = ranges.map(([a, b]) => [mapHit(a, 1, now), mapHit(b, -1, now), a, b]).filter(([f, e, a, b]) => f >= 0 && e > f && now.slice(f, e) === o.slice(a, b)).map(([f, e]) => [f, e]); }
  const key = rs.map((r) => r.join(':')).sort().join(',');
  if (key === hitKey) return;
  hitKey = key;
  editor.setHits(rs.map(([from, to]) => ({ from, to })));
}
// ── the four inline visuals ──
const keyOf = (v) => pitchOf(v) ?? String(v.s ?? v.note ?? '?');
const alphaOf = (b0, e0, t) => (b0 <= t && e0 > t ? 1 : b0 > t ? 0.5 : 0.22);
function playhead(g, x, H, r) { g.globalAlpha = 1; g.fillRect(Math.round(x - r / 2), 0, r, H); }
// like Strudel's _punchcard: time runs right to left past a playhead in the middle; one row per pitch (or sound);
// a note that is sounding now is drawn hollow
function drawPunchcard(g, W, H, r, hs, t, back, ahead) {
  const x = (c2) => ((c2 - (t - back)) / (back + ahead)) * W;
  const keys = [...new Set(hs.map((h) => keyOf(h.value)))].sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? b - a : String(a).localeCompare(String(b))));
  const rows = Math.max(keys.length, 1), rh = rows === 1 ? H : Math.min(H / rows, 12 * r), top = (H - rows * rh) / 2;
  const gap = rows === 1 ? 0 : Math.max(r, rh * 0.22);
  for (const h of hs) {
    const row = keys.indexOf(keyOf(h.value)), b0 = h.whole.begin.valueOf(), e0 = h.whole.end.valueOf();
    const bx = x(b0) + r, bw = Math.max(x(e0) - x(b0) - 2 * r, 2 * r), by = top + row * rh + gap / 2, bh = Math.max(rh - gap, 1.5 * r);
    if (b0 <= t && e0 > t) { g.globalAlpha = 1; g.lineWidth = 1.5 * r; g.strokeRect(bx + 0.75 * r, by + 0.75 * r, Math.max(bw - 1.5 * r, r), Math.max(bh - 1.5 * r, r)); }
    else { g.globalAlpha = b0 > t ? 1 : 0.55; g.fillRect(bx, by, bw, bh); }
  }
  if (hs.length) { g.globalAlpha = 0.6; g.fillRect(Math.round(x(t) - r / 2), 0, r, H); }
}
// pitch on the vertical axis (one row per semitone, a faint line at every C), time across; drums fall back to one row per sound
function drawPianoroll(g, W, H, r, hs, t, back, ahead) {
  const x = (c2) => ((c2 - (t - back)) / (back + ahead)) * W;
  const ps = hs.map((h) => pitchOf(h.value)).filter((p) => p != null);
  if (!ps.length) return drawPunchcard(g, W, H, r, hs, t, back, ahead);
  const lo = Math.min(...ps) - 1, hi = Math.max(...ps) + 1, span = Math.max(hi - lo, 9), mid = (lo + hi) / 2;
  const top = mid + span / 2, rh = H / (span + 1), y = (p) => (top - p) * rh;
  g.globalAlpha = 0.16;
  for (let p = Math.ceil(top - span); p <= top; p++) if (p % 12 === 0) g.fillRect(0, Math.round(y(p) + rh / 2), W, r);
  for (const h of hs) {
    const p = pitchOf(h.value); if (p == null) continue;
    const b0 = h.whole.begin.valueOf(), e0 = h.whole.end.valueOf(), on = b0 <= t && e0 > t;
    g.globalAlpha = alphaOf(b0, e0, t);
    const bx = x(b0) + r, bw = Math.max(x(e0) - x(b0) - 2 * r, 2 * r), bh = Math.max(rh - r, 2 * r);
    g.fillRect(bx, y(p), bw, bh);
    if (on) { g.globalAlpha = 0.35; g.fillRect(bx - r, y(p) - r, bw + 2 * r, bh + 2 * r); }
  }
  playhead(g, x(t), H, r);
}
// The analysers hear the sound as it leaves the app; the ear hears it the sound card's delay later. Keep a few frames and
// draw the one from that long ago, so the waveform and the bars stay with the outlines and the punchcards.
const heardFrames = new Map();
function heard(id, kind, read) {
  const k = id + ':' + kind, now = performance.now(), q = heardFrames.get(k) || [];
  q.push({ t: now, d: read() }); heardFrames.set(k, q);
  let ctx; try { ctx = getAudioContext(); } catch (e) { return q[q.length - 1].d; }
  const lag = (ctx.outputLatency || ctx.baseLatency || 0) * 1000;
  while (q.length > 1 && q[1].t <= now - lag) q.shift();
  return q[0].d;
}
// waveform, started at a rising zero crossing so it stands still instead of sliding
function drawScope(g, W, H, r, id) {
  let an; try { an = getAnalyserById(id, 2048); } catch (e) { return; }
  const d = heard(id, 't', () => { const x = new Float32Array(an.fftSize); an.getFloatTimeDomainData(x); return x; });
  let s0 = 0; for (let i = 1; i < d.length / 2; i++) if (d[i - 1] < 0 && d[i] >= 0) { s0 = i; break; }
  const n = d.length / 2;
  let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[s0 + i]));
  const gain = id === 1 ? 0.45 : 0.42 / Math.max(pk, 0.08);   // an instrument's own scope is scaled to fill its strip
  g.globalAlpha = 0.18; g.fillRect(0, Math.round(H / 2), W, r);
  g.globalAlpha = 1; g.lineWidth = 1.5 * r; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const px = (i / n) * W, py = H / 2 - d[s0 + i] * H * gain; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.stroke();
}
// frequency bars on a log scale, 40 Hz to 16 kHz, with a slow fall so it reads calmly
const specHold = new Map();
function drawSpectrum(g, W, H, r, id) {
  let an; try { an = getAnalyserById(id, 2048); } catch (e) { return; }
  const d = heard(id, 'f', () => { const x = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(x); return x; });
  const ctx = getAudioContext(), nyq = ctx.sampleRate / 2, bars = 56, bw = W / bars;
  const hold = specHold.get(id) || new Float32Array(bars); specHold.set(id, hold);
  for (let b = 0; b < bars; b++) {
    const f0 = 40 * Math.pow(400, b / bars), f1 = 40 * Math.pow(400, (b + 1) / bars);
    let m = -140; for (let k = Math.floor(f0 / nyq * d.length); k <= Math.min(d.length - 1, Math.ceil(f1 / nyq * d.length)); k++) m = Math.max(m, d[k]);
    const v = Math.max(0, Math.min(1, (m + 90) / 70));
    hold[b] = Math.max(v, hold[b] - 0.03);
    const h = Math.max(hold[b] * H, r);
    g.globalAlpha = 0.35 + 0.65 * hold[b];
    g.fillRect(b * bw + r / 2, H - h, Math.max(bw - r, r), h);
  }
}
// getTime() runs ahead of what you hear: Strudel plays a note 0.1 s (its latency) after it is read, one clock step (0.05 s) after
// getTime() reaches it, and the sound card adds its own delay. Measured 12-24: the sound left the app 35–62 ms after the outline
// lit, and reached the ear 70 ms after that on the test machine. The visuals use the time you hear instead.
function heardLag() {
  const sch = strudelRepl?.scheduler, ctx = getAudioContext();
  const sec = (sch?.latency ?? 0.1) - (sch?.clock?.duration ?? 0.05) + (ctx.outputLatency || ctx.baseLatency || 0);
  return Math.max(0, sec) * (sch?.cps ?? 0.5);
}
const frame = () => {
  requestAnimationFrame(frame);
  if (!ready || !current) return;
  let t = 0; try { t = getTime() - heardLag(); } catch (e) { return; }
  const back = 2, ahead = 2;   // playhead in the middle, as in Strudel
  let haps = [];
  // the engine reads each cycle once, for the sound and the visuals together, and one piece per frame
  try {
    current.readAhead(t, ahead + 0.5);
    haps = current.notes(t - back, t + ahead);
  } catch (e) {}
  // a sung line lights only once it can be heard: not without a voice, and not while its first take is still being sung
  // (.guide() tones carry no sing and always light)
  haps = haps.filter((h) => !h.value?.sing || (!voiceSilent && sungNames.has(h.value.s) && window.MorlamVoice?.state.ready.has(h.value.sing.key)));   // an older take of an edited line plays other words: not lit
  updateLive(haps, t);
  showHits(haps, t);
  const cs = editor.canvases();
  if (!vizOn || !cs.size) return;
  for (const [id, c] of cs) {
    if (!c.isConnected) continue;
    fitCanvas(c);
    const g = c.getContext('2d'), W = c.width, H = c.height, r = devicePixelRatio || 1;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#fff'; g.strokeStyle = '#fff';
    if (id === 'scope') { drawScope(g, W, H, r, 1); continue; }
    const name = id.slice(5), kind = c.dataset.kind, hs = haps.filter((h) => laneOf(h.value) === name);
    if (kind === 'scope') drawScope(g, W, H, r, name);
    else if (kind === 'spectrum') drawSpectrum(g, W, H, r, name);
    else if (kind === 'pianoroll') drawPianoroll(g, W, H, r, hs, t, back, ahead);
    else drawPunchcard(g, W, H, r, hs, t, back, ahead);
  }
};
requestAnimationFrame(frame);


// ── sing(): the beat grid under each sing(), and tapping a line's rhythm ──
// sing( calls in the code, in order (the core keeps the Sung objects in call order in M.state.sung)
function singCalls(text) {
  // comments (// and /* */) are blanked out, so a sing( in one is not a call; strings may hold \' and the like
  const calls = [], code = text.replace(/\/\*[^]*?(\*\/|$)|\/\/[^\n]*|(['"`])(?:\\.|(?!\2)[^\\\n])*\2?/g, (m, _e, q) => (q ? m : m.replace(/[^\n]/g, ' ')));
  for (const m of code.matchAll(/\bsing\(/g)) {
    // the string arguments and the closing paren
    let i = m.index + 5, depth = 1; const args = [];
    while (i < code.length && depth) {
      const ch = code[i];
      if (ch === '\'' || ch === '"' || ch === '`') { let end = i + 1; while (end < code.length && code[end] !== ch) end += code[end] === '\\' ? 2 : 1; if (end >= code.length) break; if (depth === 1) args.push({ from: i + 1, to: end, q: ch }); i = end + 1; continue; }
      if (ch === '(' || ch === '[' || ch === '{') depth++; else if (ch === ')' || ch === ']' || ch === '}') depth--;
      i++;
    }
    calls.push({ from: m.index, to: i, lyric: args[0], melody: args[1] });
  }
  return calls;
}
// a first guess from the text alone, for when the scan of a long piece takes longer than the terminal should wait
// (.guide() right after the call, or on the name it is kept in: const hook = sing(…) … hook.guide())
const silentSing = (text) => {
  const code = text.replace(/\/\*[^]*?(\*\/|$)|\/\/[^\n]*/g, (m) => m.replace(/[^\n]/g, ' ')), chain = '(\\s*\\.\\w+\\([^()]*\\))*\\s*\\.guide\\(\\)';
  return singCalls(text).some((c) => {
    if (new RegExp('^' + chain).test(code.slice(c.to))) return false;
    const name = /(?:const|let|var)\s+([\w$]+)\s*=\s*$/.exec(code.slice(0, c.from))?.[1];
    return !(name && new RegExp('(^|[^\\w$.])' + name.replace(/\$/g, '\\$') + chain).test(code.slice(c.to)));
  });
};
const lineOfPos = (text, pos) => text.slice(0, pos).split('\n').length;
function showGrids() {
  const sung = M?.state?.sung || [], text = editor.get(), calls = singCalls(text), items = [];
  calls.forEach((c, n) => { const sg = sung[n]; if (!sg?.grid) return; try { items.push({ line: lineOfPos(text, c.to), text: sg.grid(), cls: tap && tap.n === n ? 'tap' : '' }); } catch (e) {} });
  editor.setNotes(items);
}
// Tapping: put the cursor in a sing() (on a lyric line to choose that line), press Ctrl+T, then while the song loops
// press Space once per syllable. The taps become the line's rhythm (M.tapRhythm), written into its melody line.
// Timing: each key press is placed at the moment you heard (the key event's own timestamp, mapped through the audio
// output's timestamp, so the output delay is taken out), minus Strudel's scheduling latency (0.1 s).
let tap = null;
const STRUDEL_LATENCY = 0.1;
function startTap() {
  if (!current || !M) { setState('play the song first (Ctrl+Enter), then Ctrl+T on a sing() line to tap its rhythm', true); return; }
  const text = editor.get(), pos = editor.view.state.selection.main.head, calls = singCalls(text);
  const n = calls.findIndex((c) => pos >= c.from && pos <= c.to);
  if (n < 0) { setState('put the cursor in a sing(…) first, on the lyric line you want to tap', true); return; }
  const sg = M.state.sung?.[n], c = calls[n];
  if (!sg) { setState('this sing() did not run: press Ctrl+Enter first', true); return; }
  // which line: the cursor's line inside the lyric (or the melody), counting non-empty lines
  let li = 0;
  for (const a of [c.lyric, c.melody]) if (a && pos >= a.from && pos <= a.to) li = text.slice(a.from, pos).split('\n').slice(0, -1).filter((x) => x.trim()).length;
  li = Math.min(li, sg._lines.length - 1);
  const line = sg._lines[li];
  if (line.melodyText == null) { setState('first write the melody one line per lyric line (one line of notes under each line of words), then tap again', true); return; }
  const syls = line.syls.length;
  tap = { n, li, line, syls, times: [], key: line.render.key };
  setState(`● tapping line ${li + 1} "${line.text}": press Space once per syllable (${syls}) as the song loops · Esc cancels`);
  showGrids();
}
function tapKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); tap = null; showGrids(); setState('tapping cancelled'); return true; }
  if (e.key !== ' ' || e.repeat) return e.key.length === 1;   // swallow other typing while tapping
  e.preventDefault(); e.stopPropagation();
  const ctx = getAudioContext(), ts = ctx.getOutputTimestamp?.();
  const heard = ts && ts.performanceTime ? ts.contextTime + (e.timeStamp - ts.performanceTime) / 1000 : ctx.currentTime - (ctx.outputLatency || 0) - (ctx.baseLatency || 0);
  const cps = M.state.bpm / (60 * M.state.beats);
  tap.times.push(getTime() + (heard - ctx.currentTime - STRUDEL_LATENCY) * cps);   // in cycles, as the song heard it
  setState(`● tapping line ${tap.li + 1}: ${tap.times.length}/${tap.syls} · Esc cancels`);
  if (tap.times.length >= tap.syls) finishTap();
  return true;
}
function finishTap() {
  const t = tap; tap = null;
  try {
    // where this line's bar started in the loop we tapped over: from the event of the line's first syllable
    const c0 = t.times[0], spbCyc = 1 / M.state.beats, l = t.line;
    // the line's first syllable as it plays: sung (line or syllable event, starts preBeats early) or .guide() (on the beat)
    // a sung event starts some time before the vowel of syllable 0: the whole line l.pre s early (0.6 with a breath in, else 0.25),
    // a syllables() event 0.25 s early. preOf gives that time for an event, or null if the event does not start at syllable 0
    const y0 = l.syls[0], cps = M.state.bpm / (60 * M.state.beats), linePre = l.pre ?? 0.25;
    const preOf = (h) => { const pre = l.render.lead - (h.value.begin ?? 0) * l.total; return [linePre, 0.25].some((x) => Math.abs(pre - x) < 1e-4) ? pre : null; };
    const hs = current.queryArc(c0 - 64, c0 + 1).filter((h) => h.hasOnset() && h.value.inst === 'voice' &&
      ((h.value.sing?.key === t.key && preOf(h) != null) || (!h.value.sing && h.value.lyric === y0.text && h.value.note === y0.midi)));
    const starts = hs.map((h) => h.whole.begin.valueOf() + (h.value.sing ? preOf(h) * cps : 0) - y0.beat0 * spbCyc + l.melodyStart * spbCyc);   // the bar of this line
    const bar = starts.filter((b) => b <= c0 + 0.125).sort((a, b) => b - a)[0];
    if (bar == null) throw new Error('could not find the line in the music: is it playing?');
    const secs = t.times.map((c) => Math.max(0, (c - bar) / (M.state.bpm / (60 * M.state.beats))));
    // the line's own pitches: as written when they can be read one by one, otherwise as note names from the sung pitches
    let notes = pitchesOf(l.melodyText);
    if (notes.length !== t.syls) notes = l.syls.map((y) => noteName(y.midi));
    const melody = M.tapRhythm(secs, { bpm: M.state.bpm, notes });
    // write it back: line t.li of the melody, one line per lyric line
    const text = editor.get(), call = singCalls(text)[t.n], sg = M.state.sung[t.n];
    const lines = sg._lines.map((x, i) => (i === t.li ? melody : x.melodyText));
    const indent = (text.slice(text.lastIndexOf('\n', call.from) + 1, call.from).match(/^\s*/) || [''])[0] + '  ';
    const q = '`';
    const body = '\n' + lines.map((x) => indent + x).join('\n') + '\n' + indent.slice(2);
    const fromQ = call.melody.from - 1, toQ = call.melody.to + 1;
    editor.view.dispatch({ changes: { from: fromQ, to: toQ, insert: q + body + q } });
    out(`♪ line ${t.li + 1} tapped (seconds from the line's start: ${secs.map((x) => x.toFixed(2)).join(' ')}): ${melody}`, 'dim');
    setState('♪ rhythm written into the melody · Ctrl+Enter to hear it');
    run();
  } catch (err) { out('✗ ' + (M.explainError ? M.explainError(err) : err.message), 'err'); setState('✗ tapping did not work, see below', true); showGrids(); }
}
// the pitches of a melody line, in order, one per note or chord ([1,3,5], 5-, 1'), without rhythm marks: the core's noteTokens
const noteName = (m) => ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b'][((Math.round(m) % 12) + 12) % 12] + (Math.floor(Math.round(m) / 12) - 1);
const pitchesOf = (m) => noteTokens(m);

window.__engine = engine;
window.__studio = { run, stop, open, save, load, editor, singNote: async () => !desk && (await sungKnown()), guessSing: (t) => silentSing(t), startTap, tapKey: (e) => tap && tapKey(e), get tap() { return tap; }, get current() { return current; } };

// ── `morlam play file`: plays the file as it is on disk, again after every save, and tells the terminal how it went ──
if (following) {
  const tell = (r) => fetch('/play', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(r) }).catch(() => {});
  let playSeq = 0;
  const playIt = async () => {
    const my = ++playSeq;
    await run();
    if (my !== playSeq) return;   // a newer save is already on its way: only the last one reports
    const s = $('state'), err = s.className === 'err', said = [...document.querySelectorAll('#out .err')].pop()?.textContent ?? s.textContent;
    if (err && getAudioContext().state !== 'running') { setState('click here once to hear ' + file.name, true); tell({ wait: true }); } else { const note = !err && (await Promise.race([sungKnown(), new Promise((r) => setTimeout(() => r(silentSing(editor.get())), 600))])) ? BROWSER_SING.replace('♪ ', '') : undefined; if (my === playSeq) tell({ ok: !err, text: said.replace(/^✗\s*/, '').replace(/^Line \d+:\s*/, ''), line: errLine(said), note }); }
  };
  const show = (f) => { file = { name: f.name, path: f.path, handle: null }; saved = f.text.replace(/\r\n?/g, '\n'); otherFile = true; editor.set(f.text); showFile(); offerConvert(f.text); };
  let lost = 0;
  fetch('/play').then((r) => r.json()).then((f) => {
    show(f);
    const began = setInterval(() => { if (ready) { clearInterval(began); playIt(); } }, 50);
    const unlock = () => { if (getAudioContext().state !== 'running') getAudioContext().resume().then(playIt); };
    for (const e of ['pointerdown', 'keydown']) addEventListener(e, unlock, true);
    const ev = new EventSource('/play/events');
    ev.onopen = () => { clearTimeout(lost); lost = 0; };
    ev.onmessage = (m) => { show(JSON.parse(m.data)); if (ready) playIt(); };
    ev.onerror = () => { lost ||= setTimeout(() => { stop(); setState('morlam play has ended in the terminal', true); }, 1500); };   // Ctrl+C there stops the sound here
  }).catch((e) => setState('could not read the file: ' + e.message, true));
}

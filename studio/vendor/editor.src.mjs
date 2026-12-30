// CodeMirror 6 editor for Morlam Studio, bundled to studio/vendor/editor.js by esbuild.
import { EditorView, ViewPlugin, keymap, placeholder, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, Decoration, WidgetType } from '@codemirror/view';
import { EditorState, StateEffect, StateField, ChangeSet, MapMode } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting, bracketMatching, indentOnInput } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import { autocompletion, completionKeymap, acceptCompletion } from '@codemirror/autocomplete';
import { syntaxTree } from '@codemirror/language';

const theme = EditorView.theme({
  '&': { color: '#fff', backgroundColor: 'transparent', height: '100%', fontSize: '15px' },
  '.cm-scroller': { fontFamily: '"JetBrains Mono","IBM Plex Sans Thai",ui-monospace,monospace', lineHeight: '1.65', fontVariantLigatures: 'none' },
  '.cm-content': { caretColor: '#fff', padding: '14px 0' },
  '.cm-cursor': { borderLeftColor: '#fff', borderLeftWidth: '2px' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'rgba(255,255,255,.42)', border: 'none', paddingLeft: '8px' },
  '.cm-activeLine': { backgroundColor: 'rgba(255,255,255,.07)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#fff' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(255,255,255,.28) !important' },
  '.cm-matchingBracket': { backgroundColor: 'rgba(255,255,255,.25)', outline: 'none' },
  '.cm-flash': { backgroundColor: 'rgba(255,255,255,.22)', transition: 'background-color .4s' },
  '.cm-errline, &.cm-playing .cm-line.cm-errline': { backgroundColor: 'rgba(255,70,110,.30)', boxShadow: 'inset 3px 0 0 #ff6b8b', opacity: '1' },
  '.cm-errmsg': { margin: '0 0 0 2ch', padding: '5px 10px 9px', borderLeft: '3px solid #ff6b8b', backgroundColor: 'rgba(10,20,110,.55)', color: '#fff', fontSize: '13px', lineHeight: '1.5', whiteSpace: 'pre-wrap' },
  '.cm-errmsg .hint': { color: 'rgba(255,255,255,.75)' },
  '&.cm-playing .cm-line': { opacity: '.6', transition: 'opacity .12s' },
  '&.cm-playing .cm-line.cm-live': { opacity: '1', textShadow: '0 0 10px rgba(255,255,255,.55)' },
  '&.cm-playing .cm-viz': { opacity: '.5' },
  '&.cm-playing .cm-viz.cm-viz-live': { opacity: '1' },
  '.cm-slider': { display: 'inline-block', verticalAlign: 'middle', margin: '0 6px 0 4px', lineHeight: '0' },
  '.cm-slider input': { WebkitAppearance: 'none', appearance: 'none', width: '64px', height: '6px', margin: '0', borderRadius: '3px', cursor: 'ew-resize',
    background: 'linear-gradient(to right, rgba(255,255,255,.9) var(--p, 50%), rgba(255,255,255,.22) var(--p, 50%))', outline: 'none' },
  '.cm-slider input::-webkit-slider-thumb': { WebkitAppearance: 'none', width: '14px', height: '14px', borderRadius: '50%', background: '#fff', border: 'none', boxShadow: '0 0 0 2px rgba(255,255,255,.0)' },
  '.cm-slider input:focus::-webkit-slider-thumb': { boxShadow: '0 0 0 2px #fff' },
  '&.cm-playing .cm-line .cm-slider': { opacity: '1' },
  '.cm-tooltip.cm-tooltip-autocomplete': { backgroundColor: '#0c1f9e', border: '1px solid rgba(255,255,255,.35)', color: '#fff' },
  '.cm-tooltip.cm-tooltip-autocomplete > ul': { fontFamily: '"JetBrains Mono",ui-monospace,monospace', fontSize: '13px', maxHeight: '14em' },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li': { padding: '1px 10px 1px 6px' },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: '#fff', color: '#0c1f9e' },
  '.cm-completionDetail': { marginLeft: '1.2em', fontStyle: 'normal', opacity: '.7' },
  '.cm-completionMatchedText': { textDecoration: 'none', fontWeight: '700' },
  '.cm-completionIcon': { display: 'none' },
  '.cm-placeholder': { color: 'rgba(255,255,255,.45)' },
  '.cm-hit': { outline: '1.5px solid #fff', outlineOffset: '1px', borderRadius: '2px' },
  '.cm-note': { margin: '0 0 0 2ch', padding: '2px 0 8px', font: 'inherit', fontSize: '12px', lineHeight: '1.45', color: 'rgba(225,235,255,.78)', whiteSpace: 'pre', overflowX: 'auto' },
  '.cm-note.tap': { color: '#fff', borderLeft: '3px solid #fff', paddingLeft: '8px' },
  '.cm-viz': { padding: '1px 0 3px 2ch', lineHeight: '0', display: 'flex', alignItems: 'center', gap: '10px' },
  '.cm-viz canvas': { display: 'block', width: 'min(640px, calc(100% - 110px))', height: '24px', flex: 'none' },   // about one line of code: the code stays the main thing
  '.cm-viz-name': { fontSize: '11px', lineHeight: '1', color: 'rgba(255,255,255,.55)', letterSpacing: '.04em', whiteSpace: 'nowrap' },
  '.cm-viz-live .cm-viz-name': { color: '#fff' },
  '.cm-viz-scope canvas': { height: '28px' },
  '.cm-viz-pianoroll canvas': { height: '30px' },
  '.cm-viz-spectrum canvas': { height: '26px' },
}, { dark: true });

const hl = HighlightStyle.define([
  { tag: t.comment, color: 'rgba(225,235,255,.66)', fontStyle: 'italic' },
  { tag: [t.string, t.special(t.string)], color: '#fff6b0' },
  { tag: [t.number, t.bool], color: '#9ff0ff' },
  { tag: [t.keyword, t.definitionKeyword], color: '#ffc2e2' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#ffffff', fontWeight: '700' },
  { tag: t.propertyName, color: '#d8e2ff' },
  { tag: t.variableName, color: '#ffffff' },
  { tag: [t.operator, t.punctuation, t.bracket], color: 'rgba(255,255,255,.75)' },
]);

// inline visuals: a small canvas under a line (punchcard of one instrument, or the waveform)
const canvases = new Map(); // id -> canvas
class VizWidget extends WidgetType {
  constructor(id, kind, label) { super(); this.id = id; this.kind = kind; this.label = label || ''; }
  eq(o) { return o.id === this.id && o.kind === this.kind && o.label === this.label; }
  toDOM() {
    const wrap = document.createElement('div');
    wrap.className = 'cm-viz cm-viz-' + this.kind;
    const c = canvases.get(this.id) || document.createElement('canvas');
    c.dataset.id = this.id; c.dataset.kind = this.kind;
    canvases.set(this.id, c);
    wrap.append(c);
    if (this.label) { const n = document.createElement('span'); n.className = 'cm-viz-name'; n.textContent = this.label; wrap.append(n); }
    return wrap;
  }
  ignoreEvent() { return true; }
}
class ErrWidget extends WidgetType {
  constructor(msg) { super(); this.msg = msg; }
  eq(o) { return o.msg === this.msg; }
  toDOM() {
    const d = document.createElement('div'); d.className = 'cm-errmsg';
    this.msg.split('\n').forEach((t, i) => { const s = document.createElement('div'); if (i) s.className = 'hint'; s.textContent = (i ? '' : '✗ ') + t; d.append(s); });
    return d;
  }
  ignoreEvent() { return false; }
}
// ── slider(value, min, max, step): a small control drawn in the code. Dragging it rewrites the value in the
// text (so the file keeps it) and writes globalThis.__morlamEditorSliders[n] (n = 0, 1, 2… in order of appearance),
// which the running pattern reads continuously, so the sound changes without restarting.
const SLIDER_RE = /\bslider\(\s*(-?\d*\.?\d+)\s*(?:,\s*(-?\d*\.?\d+)\s*(?:,\s*(-?\d*\.?\d+)\s*(?:,\s*(-?\d*\.?\d+)\s*)?)?)?\)/g;   // slider(.6) is 0 to 1, as in Strudel
// 1 for each character inside a comment or a string, 0 in code
function codeMask(t) {
  const m = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) {
    const c = t[i], d = t[i + 1];
    let j = -1;
    if (c === '/' && d === '/') { j = t.indexOf('\n', i); if (j < 0) j = t.length; }
    else if (c === '/' && d === '*') { j = t.indexOf('*/', i + 2); j = j < 0 ? t.length : j + 2; }
    else if (c === "'" || c === '"' || c === '`') { j = i + 1; while (j < t.length && t[j] !== c && !(c !== '`' && t[j] === '\n')) { if (t[j] === '\\') j++; j++; } j = Math.min(j + 1, t.length); }
    if (j >= 0) { m.fill(1, i, j); i = j - 1; }
  }
  return m;
}
const sliders = (doc) => {
  const out = [], text = doc.toString();
  // the same order the code is numbered in when it runs (glue.mjs skips comments and strings): one pass that knows where
  // each comment and string is, so a slider( in /* */, a // line holding /*, or "don't" in a string do not shift the numbers
  const skip = codeMask(text);
  let n = 0;
  // every slider( in the code takes a number, as in glue.mjs, also one this control cannot draw (slider(.5), a name)
  for (const c of text.matchAll(/(?<![\w$.])slider\(/g)) {
    if (skip[c.index]) continue;   // in a comment or a string
    const k = n++;
    SLIDER_RE.lastIndex = c.index;
    const m = SLIDER_RE.exec(text);
    if (!m || m.index !== c.index) continue;
    const vFrom = m.index + m[0].indexOf(m[1], 7);
    out.push({ n: k, at: m.index + m[0].indexOf('(') + 1, vFrom, vTo: vFrom + m[1].length, value: +m[1], min: m[2] != null ? +m[2] : 0, max: m[3] != null ? +m[3] : 1, step: m[4] != null ? +m[4] : null });
  }
  return out;
};
const sliderStore = () => (globalThis.__morlamEditorSliders ??= {});
const decimals = (s) => (String(s).split('.')[1] || '').length;
const fmt = (v, sl) => { const st = sl.step ?? (sl.max - sl.min) / 100; const d = Math.min(4, Math.max(decimals(sl.min), decimals(sl.max), sl.step != null ? decimals(sl.step) : decimals(st.toPrecision(1)))); return (+v.toFixed(d)).toString(); };
function setSlider(view, sl, v) {
  v = Math.min(sl.max, Math.max(sl.min, v));
  const text = fmt(v, sl);
  sliderStore()[sl.n] = +text;
  const cur = sliders(view.state.doc).find((x) => x.n === sl.n);
  if (cur) view.dispatch({ changes: { from: cur.vFrom, to: cur.vTo, insert: text } });
}
const fill = (i) => i.style.setProperty('--p', ((+i.value - +i.min) / ((+i.max - +i.min) || 1)) * 100 + '%');
class SliderWidget extends WidgetType {
  constructor(sl) { super(); this.sl = sl; }
  eq(o) { return o.sl.n === this.sl.n && o.sl.min === this.sl.min && o.sl.max === this.sl.max && o.sl.step === this.sl.step; }
  updateDOM(dom) { const i = dom.firstChild; if (document.activeElement !== i) i.value = this.sl.value; dom.sl = this.sl; fill(i); return true; }
  toDOM(view) {
    const w = document.createElement('span'); w.className = 'cm-slider'; w.sl = this.sl;
    const i = document.createElement('input'); i.type = 'range';
    i.min = this.sl.min; i.max = this.sl.max; i.step = this.sl.step ?? 'any'; i.value = this.sl.value;
    fill(i);
    i.addEventListener('input', () => { fill(i); setSlider(view, w.sl, +i.value); });
    i.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); view.focus(); } });
    w.append(i);
    return w;
  }
  ignoreEvent() { return true; }
}
const sliderPlugin = ViewPlugin.fromClass(class {
  constructor(view) { this.build(view); }
  update(u) { if (u.docChanged) this.build(u.view); }
  build(view) {
    const list = sliders(view.state.doc), store = sliderStore();
    for (const k of Object.keys(store)) delete store[k];
    for (const sl of list) store[sl.n] = sl.value;                 // typing a new number also moves the sound
    this.decorations = Decoration.set(list.map((sl) => Decoration.widget({ widget: new SliderWidget(sl), side: -1 }).range(sl.at)));
  }
}, { decorations: (v) => v.decorations });
// Alt+←/→ (Alt+Shift for big steps): move the slider on the cursor's line
const nudge = (dir, big) => (view) => {
  const pos = view.state.selection.main.head, line = view.state.doc.lineAt(pos);
  const list = sliders(view.state.doc).filter((s) => s.at >= line.from && s.at <= line.to);
  if (!list.length) return false;
  const sl = list.reduce((a, b) => (Math.abs(b.at - pos) < Math.abs(a.at - pos) ? b : a));
  const st = (sl.step ?? (sl.max - sl.min) / 100) * (big ? 10 : 1);
  setSlider(view, sl, sl.value + dir * st);
  return true;
};
// plain text under a line (the beat grid of a sing())
class NoteWidget extends WidgetType {
  constructor(text, cls) { super(); this.text = text; this.cls = cls || ''; }
  eq(o) { return o.text === this.text && o.cls === this.cls; }
  toDOM() { const d = document.createElement('pre'); d.className = 'cm-note ' + this.cls; d.textContent = this.text; return d; }
  ignoreEvent() { return true; }
}
const setNotes = StateEffect.define();
const notesField = StateField.define({
  create: () => Decoration.none,
  update(v, tr) { v = v.map(tr.changes); for (const e of tr.effects) if (e.is(setNotes)) v = e.value; return v; },
  provide: (f) => EditorView.decorations.from(f),
});
const setViz = StateEffect.define();
const vizField = StateField.define({
  create: () => Decoration.none,
  update(v, tr) {
    v = v.map(tr.changes);
    for (const e of tr.effects) if (e.is(setViz)) v = e.value;
    return v;
  },
  provide: (f) => EditorView.decorations.from(f),
});

// live lines: while playing, lines that are sounding now get .cm-live; the rest are dimmed by the .cm-playing class
const setLive = StateEffect.define();
const liveField = StateField.define({
  create: () => Decoration.none,
  update(v, tr) {
    v = v.map(tr.changes);
    for (const e of tr.effects) if (e.is(setLive)) v = e.value;
    return v;
  },
  provide: (f) => EditorView.decorations.from(f),
});

// the notes that are sounding now: an outline around the characters in the code that wrote them (as in Strudel)
const setHits = StateEffect.define();
const hitField = StateField.define({
  create: () => Decoration.none,
  update(v, tr) {
    v = v.map(tr.changes);
    for (const e of tr.effects) if (e.is(setHits)) v = e.value;
    return v;
  },
  provide: (f) => EditorView.decorations.from(f),
});
const hitMark = Decoration.mark({ class: 'cm-hit' });

// line flash (on run) and error line marks
const setMarks = StateEffect.define();
const marks = StateField.define({
  create: () => Decoration.none,
  update(v, tr) {
    v = v.map(tr.changes);
    for (const e of tr.effects) if (e.is(setMarks)) v = e.value;
    return v;
  },
  provide: (f) => EditorView.decorations.from(f),
});

// completion: names of instruments and functions at the start of a word, actions after a dot; never inside a string or a comment
let words = { globals: [], methods: [] };
function complete(ctx) {
  const node = syntaxTree(ctx.state).resolveInner(ctx.pos, -1).name;
  if (/String|Comment|Template/.test(node)) return null;
  const dot = ctx.matchBefore(/\.[\p{L}_$][\p{L}\p{N}_$]*$|\.$/u);
  if (dot) return { from: dot.from + 1, options: words.methods, validFor: /^[\p{L}\p{N}_$]*$/u };
  const w = ctx.matchBefore(/[\p{L}_$][\p{L}\p{N}_$]*$/u);
  if (!w || (w.from === w.to && !ctx.explicit) || (w.to - w.from < 2 && !ctx.explicit)) return null;
  const before = ctx.state.sliceDoc(Math.max(0, w.from - 1), w.from);
  if (/[\p{L}\p{N}_$.]/u.test(before)) return null;
  return { from: w.from, options: words.globals, validFor: /^[\p{L}\p{N}_$]*$/u };
}

// the changes that turn a into b: whole lines that stay are kept (longest common run of lines); inside a changed block
// with as many lines on both sides, each line keeps what is the same at its two ends
function diffChanges(a, b) {
  if (a === b) return [];
  const A = a.split('\n'), B = b.split('\n');
  let p = 0; while (p < A.length && p < B.length && A[p] === B[p]) p++;
  let q = 0; while (q < A.length - p && q < B.length - p && A[A.length - 1 - q] === B[B.length - 1 - q]) q++;
  const n = A.length - p - q, m = B.length - p - q;
  if (n * m > 250000) return [{ from: 0, to: a.length, insert: b }];
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[p + i] === B[p + j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const pairs = [];   // matching lines [i in A, j in B], with the common ends as sentinels
  for (let i = 0; i < p; i++) pairs.push([i, i]);
  for (let i = 0, j = 0; i < n && j < m;) { if (A[p + i] === B[p + j]) { pairs.push([p + i, p + j]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  for (let k = q; k > 0; k--) pairs.push([A.length - k, B.length - k]);
  pairs.push([A.length, B.length]);
  const sa = [0], sb = [0];
  for (const l of A) sa.push(sa[sa.length - 1] + l.length + 1);
  for (const l of B) sb.push(sb[sb.length - 1] + l.length + 1);
  const out = [];
  let i0 = 0, j0 = 0;
  for (const [i1, j1] of pairs) {
    if (i1 > i0 || j1 > j0) {
      if (i1 - i0 === j1 - j0) for (let k = 0; k < i1 - i0; k++) {
        const x = A[i0 + k], y = B[j0 + k]; let pp = 0; while (pp < x.length && pp < y.length && x[pp] === y[pp]) pp++;
        let qq = 0; while (qq < x.length - pp && qq < y.length - pp && x[x.length - 1 - qq] === y[y.length - 1 - qq]) qq++;
        out.push({ from: sa[i0 + k] + pp, to: sa[i0 + k] + x.length - qq, insert: y.slice(pp, y.length - qq) });
      } else {
        // whole lines, each with its newline; the last line's newline is not in the text, so a block at the end
        // either drops the newline it would add, or (only deleting) takes the newline before it instead
        let from = sa[i0], to = sa[i1], ins = B.slice(j0, j1).map((l) => l + '\n').join('');
        if (from > a.length) { from = to = a.length; ins = '\n' + ins.slice(0, -1); }   // new lines after the last one
        else if (to > a.length) { to = a.length; if (ins) ins = ins.slice(0, -1); else if (from > 0) from--; }
        out.push({ from, to, insert: ins });
      }
    }
    i0 = i1 + 1; j0 = j1 + 1;
  }
  return out;
}
export function createEditor(parent, { doc = '', onRun, onStop, onSave, onChange } = {}) {
  const trackers = new Set();   // edits since a run, for mapping what plays onto the text as it is now
  const keys = [
    { key: 'Mod-Enter', run: () => { onRun?.(); return true; } },
    { key: 'Mod-.', run: () => { onStop?.(); return true; } },
    { key: 'Alt-ArrowRight', run: nudge(1) }, { key: 'Alt-ArrowLeft', run: nudge(-1) },
    { key: 'Alt-Shift-ArrowRight', run: nudge(1, true) }, { key: 'Alt-Shift-ArrowLeft', run: nudge(-1, true) },
    { key: 'Tab', run: acceptCompletion },
    indentWithTab,
  ];
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        placeholder("phin.play('1 2 3 5')   ← an example: type it, then Ctrl+Enter to play, Ctrl+C to stop · F1 all keys"),
        lineNumbers(), highlightActiveLineGutter(), highlightActiveLine(), drawSelection(), history(),
        EditorView.lineWrapping, bracketMatching(), indentOnInput(), javascript(), syntaxHighlighting(hl), theme, marks, vizField, liveField, notesField, hitField, sliderPlugin,
        autocompletion({ override: [complete], icons: false, maxRenderedOptions: 40, defaultKeymap: false }),
        keymap.of([...keys, ...completionKeymap.filter((k) => k.key !== 'Enter'), ...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((u) => { if (u.docChanged) { for (const k of trackers) k.ch = k.ch.compose(u.changes); onChange?.(u.state.doc.toString()); } }),
        EditorState.tabSize.of(2),
      ],
    }),
  });
  const api = {
    view,
    // { globals: [{ label, detail }], methods: [...] } from the running core
    setWords(w) { words = { globals: w.globals || [], methods: w.methods || [] }; },
    get: () => view.state.doc.toString(),
    // only what differs is replaced (a save from another editor changes a few lines), so what plays keeps its place
    // Windows line ends (\r\n) come in as \n, as the editor keeps them
    set: (text) => view.dispatch({ changes: diffChanges(view.state.doc.toString(), text.replace(/\r\n?/g, '\n')), effects: setMarks.of(Decoration.none) }),
    focus: () => view.focus(),
    flash() {
      const ds = [];
      for (let i = 1; i <= view.state.doc.lines; i++) { const l = view.state.doc.line(i); ds.push(Decoration.line({ class: 'cm-flash' }).range(l.from)); }
      view.dispatch({ effects: setMarks.of(Decoration.set(ds)) });
      setTimeout(() => view.dispatch({ effects: setMarks.of(Decoration.none) }), 180);
    },
    // items: [{ line, id, kind }] — a block widget is placed after each line (1-based)
    setViz(items) {
      const ds = [];
      const keep = new Set(items.map((i) => i.id));
      for (const k of [...canvases.keys()]) if (!keep.has(k)) canvases.delete(k);
      for (const it of [...items].sort((a, b) => a.line - b.line)) {
        if (it.line < 1 || it.line > view.state.doc.lines) continue;
        ds.push(Decoration.widget({ widget: new VizWidget(it.id, it.kind, it.label), block: true, side: 1 }).range(view.state.doc.line(it.line).to));
      }
      view.dispatch({ effects: setViz.of(Decoration.set(ds, true)) });
    },
    // items: [{ line, text, cls }]: a plain text block under each line (1-based)
    setNotes(items) {
      const ds = [];
      for (const it of [...items].sort((a, b) => a.line - b.line)) if (it.line >= 1 && it.line <= view.state.doc.lines) ds.push(Decoration.widget({ widget: new NoteWidget(it.text, it.cls), block: true, side: 3 }).range(view.state.doc.line(it.line).to));
      view.dispatch({ effects: setNotes.of(Decoration.set(ds, true)) });
    },
    canvases: () => canvases,
    // every edit from now on: map(pos, assoc) is where that place of the text is now, -1 once it was deleted
    track() {
      const k = { ch: ChangeSet.empty(view.state.doc.length), map: (pos, assoc = 1) => { try { return k.ch.mapPos(pos, assoc, MapMode.TrackDel) ?? -1; } catch { return -1; } }, done: () => trackers.delete(k) };
      trackers.add(k); return k;
    },
    setPlaying(on) { view.dom.classList.toggle('cm-playing', !!on); if (!on) view.dispatch({ effects: setLive.of(Decoration.none) }); },
    // lines: sorted array of 1-based line numbers that are sounding now
    setLive(lines) {
      const ds = [];
      for (const n of lines) if (n >= 1 && n <= view.state.doc.lines) ds.push(Decoration.line({ class: 'cm-live' }).range(view.state.doc.line(n).from));
      view.dispatch({ effects: setLive.of(Decoration.set(ds, true)) });
    },
    // ranges: [{ from, to }] character offsets in the document, outlined until the next call
    setHits(ranges) {
      const n = view.state.doc.length, ds = [];
      for (const r of ranges) if (r.from >= 0 && r.to > r.from && r.to <= n) ds.push(hitMark.range(r.from, r.to));
      view.dispatch({ effects: setHits.of(Decoration.set(ds, true)) });
    },
    // marks the line red and shows the message right under it (msg: first line = what is wrong, '→ …' lines = hint)
    markError(line, msg) {
      if (!line || line > view.state.doc.lines) { view.dispatch({ effects: setMarks.of(Decoration.none) }); return; }
      const l = view.state.doc.line(line), ds = [Decoration.line({ class: 'cm-errline' }).range(l.from)];
      if (msg) ds.push(Decoration.widget({ widget: new ErrWidget(msg), block: true, side: 2 }).range(l.to));
      view.dispatch({ effects: setMarks.of(Decoration.set(ds, true)) });
    },
  };
  return api;
}

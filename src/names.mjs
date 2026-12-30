// names.mjs — rewrites the Morlam names that Strudel already has a name for (1.0.0-beta.2) to Strudel's, keeping the sound:
//   .soft()            →  .gain(.5)
//   .bright(.4)        →  .lpf(1029)          (Morlam's 0..1 was 200 · 60^x Hz; '<.2 .8>' are mapped number by number;
//                                           slider(.4) → slider(.4).rangex(200, 12000), which turns the same way)
//   tempo(132)         →  setcpm(132/4)       (the /4 is the beats in a bar)
//   band(a, b)         →  stack(a, b)
//   .room(.3)          →  .room(.3).size(.6)  (Morlam added a room size of .6; Strudel's .room() alone does not)
//   .lastOf(4, 'soft') →  .lastOf(4, 'quiet'), and 'echo' → 'trail' (the change names that were Strudel words)
// Only code is changed, never text in quotes or comments, except example code kept in a ` text (the lessons).
// .room() on a stack or a section of Strudel patterns had no size added: convertNames(src, { roomAt }) can leave those out.
import { maskCode } from './errors.mjs';
import { convertMarks } from './marks.mjs';
import { INSTRUMENTS, THAI_NAMES } from './instruments.mjs';

export const brightToHz = (x) => Math.round(200 * Math.pow(60, Math.max(0, Math.min(1, x))));
const CHANGE_NAMES = { soft: 'quiet', echo: 'trail' };
const NUM = /^\s*(-?(?:\d+\.?\d*|\.\d+))\s*$/;
const fmt = (x) => String(+x.toFixed(4)).replace(/^0\./, '.');

// the end of the ( ) that opens at `open` (an index of "("), in masked code
function closeOf(code, open) {
  let d = 0;
  for (let k = open; k < code.length; k++) { if (code[k] === '(') d++; else if (code[k] === ')' && --d === 0) return k; }
  return -1;
}
// split the text between ( ) at its top-level commas (the masked text says where the commas are)
function args(src, code, a, b) {
  const out = []; let d = 0, s = a;
  for (let k = a; k < b; k++) { const c = code[k]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === ',' && d === 0) { out.push(src.slice(s, k)); s = k + 1; } }
  if (src.slice(s, b).trim() || out.length) out.push(src.slice(s, b));
  return out;
}

function brightArg(arg) {
  if (arg == null || !arg.trim()) return fmt(brightToHz(0.5));
  const m = NUM.exec(arg); if (m) return String(brightToHz(+m[1]));
  const q = /^\s*(['"`])([\d.\s<>[\]~@!*,]+)\1\s*$/.exec(arg);
  if (q) return q[1] + q[2].replace(/\d*\.?\d+/g, (x) => String(brightToHz(+x))) + q[1];
  const sl = /^\s*slider\(\s*(\d*\.?\d+)\s*(?:,\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\s*)?(,[^()]*)?\)\s*$/.exec(arg);
  if (sl) return `slider(${sl[1]}${sl[2] != null ? `, ${sl[2]}, ${sl[3]}` : ''}${sl[4] ?? ''}).rangex(200, 12000)`;   // the slider moves as before: rangex is Strudel's 200 · 60^x
  return null;
}

export function convertNames(source, opts = {}) {
  const src = String(source), { code, spans } = maskCode(src), edits = [], changes = [];
  const lineOf = (k) => src.slice(0, k).split('\n').length;
  const add = (a, b, to, what, unsure = false) => { edits.push([a, b, to]); changes.push({ line: lineOf(a), from: src.slice(a, b), to, what, unsure }); };
  const before = (k) => code[k - 1] ?? '';
  // function band(…) {, const band = …, { tempo(b) { … } }: a name of this file's own. (band) => …: only inside that function
  const made = (name, at) => new RegExp(`(?<![\\w$.])${name}\\s*(?:=(?![=>])|\\([^()\\n]*\\)[ \\t]*\\{)|\\bfunction\\s+${name}\\b`).test(code) || !!paramOf(code, name, at);
  let roomN = 0;
  for (const m of code.matchAll(/(\.?)\b(soft|bright|tempo|band|room)\s*\(/g)) {
    const at = m.index, name = m[2], dot = m[1] === '.', open = at + m[0].length - 1, close = closeOf(code, open);
    if (close < 0) continue;
    if (dot !== (name === 'soft' || name === 'bright' || name === 'room')) continue;
    if (!dot && (/[\w$.]/.test(before(at)) || made(name, at))) continue;   // a band() or tempo() made in this file is not Morlam's
    const list = args(src, code, open + 1, close);
    if (name === 'soft') { if (!list.length) add(at, close + 1, '.gain(.5)', 'soft'); continue; }
    if (name === 'bright') { const hz = brightArg(list[0]); if (list.length <= 1 && hz != null) add(at, close + 1, `.lpf(${hz})`, 'bright'); else changes.push({ line: lineOf(at), from: src.slice(at, close + 1), to: null, what: 'bright: change it by hand to .lpf(Hz)' }); continue; }
    if (name === 'tempo') { if (list.length === 1) { const v = list[0].trim(); add(at, close + 1, `setcpm(${/^[\w$.]+$/.test(v) ? v : `(${v})`}/4)`, 'tempo'); } continue; }
    if (name === 'band') { if (list.length && !list.every((x) => NUM.test(x))) add(at, at + 4, 'stack', 'band'); continue; }
    if (name === 'room') {
      const k = roomN++, on = opts.roomAt ? opts.roomAt(k) : true, unsure = on === null;
      // only an instrument took a size as the second number; on a stack the old .room(.3, .8) was Strudel's room(.3)
      if (list.length === 2) { add(at, close + 1, on === false ? `.room(${list[0].trim()})` : `.room(${list[0].trim()}).size(${list[1].trim()})`, 'room', unsure); continue; }
      if (on === false) continue;
      if (/^\s*\.size\s*\(/.test(code.slice(close + 1))) continue;   // already says its size
      if (list.length <= 1) add(close + 1, close + 1, '.size(.6)', 'room', unsure);
    }
  }
  // the change names 'soft' and 'echo' (.lastOf(4, 'soft'), .sometimes('echo')) were the same words as Strudel's .soft()
  // and .echo(), with another meaning: they are 'quiet' and 'trail' now, and do the same
  for (const m of code.matchAll(/\.(lastOf|firstOf|sometimesBy|sometimes|often|rarely|someCyclesBy)\s*\(/g)) {
    const open = m.index + m[0].length - 1, close = closeOf(code, open);
    if (close < 0) continue;
    let k = open + 1;
    for (const a of args(src, code, open + 1, close)) {
      const q = /^(\s*)(['"])(soft|echo)\2\s*$/.exec(a);
      if (q) { const at = k + q[1].length; add(at, at + q[3].length + 2, `${q[2]}${CHANGE_NAMES[q[3]]}${q[2]}`, 'change name'); }
      k += a.length + 1;
    }
  }
  // example code kept in a ` text (the lessons): the same, inside the text
  for (const [a, b] of spans) {
    if (src[a] !== '`' || !/\w\(/.test(src.slice(a + 1, b - 1)) || src.slice(a, b).includes('${')) continue;
    const r = convertNames(src.slice(a + 1, b - 1));
    if (r.out !== src.slice(a + 1, b - 1)) { edits.push([a + 1, b - 1, r.out]); for (const c of r.changes) changes.push({ ...c, line: lineOf(a + 1) + c.line - 1 }); }
  }
  edits.sort((x, y) => y[0] - x[0] || y[1] - x[1]);   // from the end; at one place the replacement first, then what goes in front of it
  let out = src;
  for (const [a, b, to] of edits) out = out.slice(0, a) + to + out.slice(b);
  return { out, changes };
}

// The studio's convert command: a file from an earlier Morlam in one step, marks (1+3+5 → [1,3,5]) and names (tempo → setcpm).
// The code is not run, so what a .room() is on is read from the text: the start of its chain, through the names it is kept in.
// Strudel's own patterns, sing(), a whole stack() or song() and x inside a change had no size added; an instrument and a
// section() did. kindAt() says which: true = size added, false = none, null = the text does not tell (added, and the list says to check it).
const NO_SIZE = /^(stack|band|song|sing|s|sound|note|n|chord|freq|mini|m|silence|arrange|cat|seq|sequence|slowcat|fastcat)$/;
const SIZED = new Set(['section', ...Object.keys(INSTRUMENTS), ...Object.keys(THAI_NAMES)]);
const WORD = '[\\p{L}\\p{M}\\p{N}_$]', word = new RegExp(WORD, 'u');
const named = (name) => `(?<!${WORD}|\\.)${name.replace(/\$/g, '\\$')}(?!${WORD})`;
const skip = (code, k) => { while (/\s/.test(code[k] ?? '')) k++; return k; };
const skipBack = (code, k) => { while (/\s/.test(code[k - 1] ?? '')) k--; return k; };
const openOf = (code, close) => { let d = 0; for (let k = close; k >= 0; k--) { if (')]}'.includes(code[k])) d++; else if ('([{'.includes(code[k]) && --d === 0) return k; } return -1; };
const endOf = (code, open) => { let d = 0; for (let k = open; k < code.length; k++) { if ('([{'.includes(code[k])) d++; else if (')]}'.includes(code[k]) && --d === 0) return k; } return code.length; };
const agree = (kinds) => { const k = kinds.filter((x) => x !== undefined); return k.length && k.every((x) => x === k[0]) ? k[0] : null; };   // undefined: the name is being looked up already (m = m.gain(.5))
// the expression that starts at k: phin.play(…), (stack(…)), (p) => …, x => { return … }
function kindAt(code, k, seen = new Map()) {
  k = skip(code, k);
  if (k >= code.length) return null;
  if (`'"\``.includes(code[k])) return false;   // "1 2".note() is Strudel's
  if (code[k] === '(') {
    const after = skip(code, endOf(code, k) + 1);
    return code.startsWith('=>', after) ? bodyKind(code, after + 2, seen) : kindAt(code, k + 1, seen);
  }
  let e = k; while (word.test(code[e] ?? '')) e++;
  if (e === k) return null;
  const name = code.slice(k, e), next = skip(code, e);
  if (code.startsWith('=>', next)) return bodyKind(code, next + 2, seen);
  return nameKind(code, name, k, seen);
}
function bodyKind(code, k, seen) {
  k = skip(code, k);
  if (code[k] !== '{') return kindAt(code, k, seen);
  const back = [...code.slice(k, endOf(code, k)).matchAll(/\breturn\b/g)].map((m) => kindAt(code, k + m.index + 6, seen));
  return agree(back);
}
// every name is looked up once: `seen` keeps the answer, and stops a name that is made from itself
function nameKind(code, name, at, seen) {
  const param = paramOf(code, name, at), key = param ? `${param.of} ${param.nth}` : name;
  if (param?.change) return false;
  if (param && !param.of) return null;
  if (seen.has(key)) return seen.get(key);
  seen.set(key, undefined);
  const kind = param ? argKind(code, param, seen) : madeKind(code, name, at, seen);
  seen.set(key, kind);
  return kind;
}
const argKind = (code, { of, nth }, seen) => agree([...code.matchAll(new RegExp(`${named(of)}\\s*\\(`, 'gu'))].filter((m) => !/\bfunction\s+$/.test(code.slice(0, m.index)))
  .map((m) => { const o = m.index + m[0].length - 1, list = commas(code, o + 1, endOf(code, o)); return nth < list.length ? kindAt(code, list[nth], seen) : null; }));
function madeKind(code, name, at, seen) {
  const made = [...code.matchAll(new RegExp(`${named(name)}\\s*=(?![=>])`, 'gu'))].map((m) => kindAt(code, m.index + m[0].length, seen));
  for (const m of code.matchAll(new RegExp(`\\bfunction\\s+${named(name)}\\s*\\(`, 'gu'))) made.push(bodyKind(code, endOf(code, m.index + m[0].length - 1) + 1, seen));
  if (made.length) return agree(made);
  if (name === 'section' && code[skip(code, at + 7)] === '(') {   // a section of only Strudel's own patterns had no size added
    const o = skip(code, at + 7), parts = commas(code, o + 1, endOf(code, o)).slice(2).map((k) => kindAt(code, k, new Map(seen)));
    return parts.length && parts.every((x) => x === false) ? null : true;
  }
  return NO_SIZE.test(name) ? false : SIZED.has(name) ? true : null;
}
// where each argument between a and b starts
const commas = (code, a, b) => { const out = [a]; let d = 0; for (let k = a; k < b; k++) { if ('([{'.includes(code[k])) d++; else if (')]}'.includes(code[k])) d--; else if (code[k] === ',' && !d) out.push(k + 1); } return code.slice(a, b).trim() ? out : []; };
// is this name, used at `at`, what a function around it was given? { change: true } = x in .lastOf(4, x => …); { of, nth } = the function's name and which argument
function paramOf(code, name, at) {
  let found = null;
  for (const f of functionsOf(code)) {
    if (f.from > at) break;
    const nth = f.body > at || f.end() < at ? -1 : f.names.indexOf(name);
    if (nth >= 0) found = f.call ? { change: !/^(map|flatMap|forEach|filter|reduce|from|each)$/.test(f.call) } : { of: f.of, nth };
  }
  return found;
}
// every function in the text, found once: what it is given, where its body is, and its name or the call it is written in
let listed = { code: null, list: [] };
function functionsOf(code) {
  if (listed.code === code) return listed.list;
  const list = [...code.matchAll(/(?:\(([^()]*)\)|([\p{L}_$][\p{L}\p{M}\p{N}_$]*))\s*=>|\bfunction\b\s*([\p{L}_$][\p{L}\p{M}\p{N}_$]*)?\s*\(([^()]*)\)/gu)].map((m) => {
    const body = skip(code, m.index + m[0].length), front = code.slice(Math.max(0, m.index - 200), m.index), call = /[(,]\s*$/.test(front) ? callAround(code, m.index) : null;
    let last;
    const end = () => {   // { … } or, without them, up to the , or ) that ends the expression
      if (last == null) { last = endOf(code, body); if (code[body] !== '{') { let d = 0; for (last = body; last < code.length; last++) { const c = code[last]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c) ? d-- === 0 : (c === ',' || c === ';') && !d) break; } } }
      return last;
    };
    return { from: m.index, body, end, call, of: call ? null : m[3] ?? new RegExp(`(${WORD}+)\\s*=\\s*$`, 'u').exec(front)?.[1], names: (m[1] ?? m[2] ?? m[4] ?? '').split(',').map((x) => x.split('=')[0].trim()) };
  });
  listed = { code, list };
  return list;
}
// the name in front of the ( ) that is open at k
function callAround(code, k) {
  let d = 0;
  for (k--; k >= 0; k--) { if (')]}'.includes(code[k])) d++; else if ('([{'.includes(code[k]) && d-- === 0) break; }
  return code[k] === '(' ? new RegExp(`(${WORD}+)\\s*$`, 'u').exec(code.slice(0, k))?.[1] ?? null : null;
}
// what the .room( at `at` (its dot) is on: walk back over .name( … ) to where the chain starts
function roomOnPart(code, at, seen) {
  for (let k = at; ;) {
    k = skipBack(code, k);
    if (`'"\``.includes(code[k - 1])) return false;
    let group = -1;
    if (code[k - 1] === ')') { group = openOf(code, k - 1); if (group < 0) return null; k = skipBack(code, group); }
    const e = k; while (word.test(code[k - 1] ?? '')) k--;
    if (k === e) return group < 0 ? null : kindAt(code, group, seen);
    const j = skipBack(code, k);
    if (code[j - 1] !== '.') return nameKind(code, code.slice(k, e), k, seen);
    if (group < 0) return null;   // o.a.room(): what o.a is, is not in the text
    k = j - 1;
  }
}
export function updateCode(text) {
  const marks = convertMarks(text), { code } = maskCode(marks.text), rooms = [...code.matchAll(/\.room\s*\(/g)].map((m) => m.index), seen = new Map();
  // only a file that is surely old gets the sizes: not one where a text in a name merely looks like old notes
  const old = marks.changes.some((c) => c.direct) || convertNames(marks.text, { roomAt: () => false }).changes.length > 0;
  const names = convertNames(marks.text, { roomAt: (k) => (old ? roomOnPart(code, rooms[k], seen) : false) });
  return { text: names.out, changes: [...marks.changes, ...names.changes].sort((a, b) => a.line - b.line) };
}
// text in a name that only looks like old notes ('1*2 3/2') does not make a file old; the convert command lists it, to check
export const needsUpdate = (text) => updateCode(text).changes.some((c) => c.to != null && c.direct !== false);

// Which .room() calls are on an instrument: the code is run once with the k-th .room( written as .__room(k, …).
// run(code, { onRoom }) is node-run's runMorlam. Returns a Set of k, or null when the code does not run.
export function roomsOnParts(source, run) {
  const src = convertNames(source, { roomAt: () => false }).out, { code } = maskCode(src);   // the other names first, so it runs
  let out = '', last = 0, k = 0;
  for (const m of code.matchAll(/\.room\s*\(/g)) {
    const open = m.index + m[0].length - 1, close = closeOf(code, open);
    if (close < 0) continue;
    const empty = !src.slice(open + 1, close).trim();
    out += src.slice(last, m.index) + `.__room(${k++}${empty ? '' : ', '}`; last = open + 1;
  }
  out += src.slice(last);
  if (!k) return new Set();
  const hits = new Set();
  const r = run(out, { onRoom: (n) => hits.add(n) });
  if (!r.ok) return null;
  try { r.pattern.queryArc(0, 16); } catch (e) { /* only for the record */ }
  return hits;
}

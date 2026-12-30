// errors.mjs — friendly errors: say what is wrong, why, how to fix it, and guess what you meant to type

export class MorlamError extends Error {
  constructor(message, { hint, where, code } = {}) {
    super(message + (hint ? `\n→ ${hint}` : ''));
    this.name = 'MorlamError';
    this.short = message;
    this.hint = hint;
    this.where = where;
    this.code = code;
  }
}

export function distance(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? m[i - 2][j - 2] + 1 : Infinity);
  return m[a.length][b.length];
}

// return the closest candidate (only when it is close enough)
export function didYouMean(word, candidates) {
  let best = null, bd = Infinity;
  for (const c of candidates) {
    const d = distance(String(word), c);
    if (d < bd) { bd = d; best = c; }
  }
  const limit = Math.max(1, Math.floor(String(word).length / 3));
  return bd <= limit ? best : null;
}

export const suggest = (word, candidates) => {
  const g = didYouMean(word, candidates);
  return g ? `Did you mean "${g}"?` : `Available: ${candidates.slice(0, 14).join(', ')}${candidates.length > 14 ? '…' : ''}`;
};

// words people try first, and the name Morlam (and Strudel) uses for them
const OTHER_NAMES = {
  volume: ['gain', '.gain(.5) is half as loud'], vol: ['gain', '.gain(.5) is half as loud'], loud: ['gain', '.gain(1.2) is a bit louder'], level: ['gain', '.gain(.5) is half as loud'], quiet: ['gain', '.gain(.5) is half as loud'],
  reverb: ['room', '.room(.5) adds a room; .indoor(8) puts it 8 m away in a hall'], echo: ['delay', '.delay(.3) adds an echo'],
  filter: ['lpf', '.lpf(800) cuts the highs above 800 Hz'], lowpass: ['lpf', '.lpf(800) cuts the highs above 800 Hz'], cutoff: ['lpf', '.lpf(800) cuts the highs above 800 Hz'], highpass: ['hpf', '.hpf(200) cuts the lows below 200 Hz'],
  octave: ['up', '.up() is one octave higher, .down() one lower'], higher: ['up', '.up() is one octave higher'], lower: ['down', '.down() is one octave lower'], pitch: ['transpose', '.transpose(2) moves every note 2 semitones up'],
  reverse: ['rev', '.rev() plays it backwards'], backwards: ['rev', '.rev() plays it backwards'], distortion: ['distort', ".distort(1.5) makes it rough"],
  repeat: ['fast', '.fast(2) plays it twice in the same time; everything loops by itself'], loop: [null, 'every part loops by itself; .slow(2) makes the loop twice as long'],
  tempo: [null, 'the speed is set once for the whole song, on its own line at the top: setcpm(120/4) (120 BPM, 4 beats a bar)'], bpm: [null, 'the speed is set once for the whole song, on its own line at the top: setcpm(120/4) (120 BPM, 4 beats a bar)'],
  speed: [null, '.fast(2) plays twice as fast; setcpm(120/4) sets the speed of the whole song'],
  stop: ['mute', '.mute() silences one part; Ctrl+. stops everything'], silence: ['mute', '.mute() silences one part'],
};
// instruments people look for, and the closest one Morlam has
const NEAR_INSTRUMENT = {
  guitar: "use phin (the Isan lute: phin.play('1 2 3 5')), or pluck for an electronic one", lute: "use phin: phin.play('1 2 3 5')", banjo: "use phin: phin.play('1 2 3 5')",
  violin: "use so (the Isan fiddle: so.play('1 2 3 5'))", fiddle: "use so: so.play('1 2 3 5')", erhu: "use so: so.play('1 2 3 5')",
  xylophone: "use ranat (ranat.play('1 2 3 5')) or ponglang", marimba: "use ranat (ranat.play('1 2 3 5')) or ponglang", flute: "use wot (the Isan panpipe: wot.play('1 2 3 5')), or whistle", panpipe: "use wot: wot.play('1 2 3 5')",
  harmonica: "use khaen (the Isan mouth organ: khaen.play('1 2 3 5'))", accordion: "use khaen (khaen.play('1 2 3 5')) or organ", piano: "use organ (organ.play('[a3,c4,e4]')), or bell and pluck", keys: "use organ, bell or pluck", keyboard: "use organ, bell or pluck",
  drums: "each drum has its own name: kick, snare, hat, clap, tom, crash (kick.hit('x x x x'))", drum: "each drum has its own name: kick, snare, hat, clap, tom (kick.hit('x x x x'))", kit: "each drum has its own name: kick, snare, hat; .bank('tr808') picks the kit",
  cymbal: "use ching (small Thai cymbals) or crash", hihat: "use hat: hat.hit('x x x x')", gong: "use khong: khong.play('1 _ _ _')",
  voice: "use sing(): sing('we move', '1 2 _ _')", vocal: "use sing(): sing('we move', '1 2 _ _')", vocals: "use sing(): sing('we move', '1 2 _ _')", singer: "use sing(): sing('we move', '1 2 _ _')",
  synth: "use lead, pad, pluck, bell, supersaw (lead.play('a4 c5 e5'))", bass808: "use sub808", '808': "use sub808 for the bass, or kick.hit('x x x x').bank('tr808') for the drums",
};
const INSTRUMENT_GROUPS = "Thai: khaen phin so ranat wot ponglang haisong khong; drums: kick snare hat clap tom ching klong; electronic: lead pad pluck bell bass acid supersaw strings";
// Strudel's own actions that work on any part (to suggest the right spelling of a typo like .fats())
const STRUDEL_ACTIONS = ['fast', 'slow', 'rev', 'every', 'lastOf', 'firstOf', 'sometimes', 'sometimesBy', 'often', 'rarely', 'jux', 'juxBy', 'ply', 'chop', 'striate', 'room', 'size', 'delay', 'delaytime', 'delayfeedback', 'gain', 'postgain', 'pan', 'lpf', 'hpf', 'lpq', 'hpq', 'bpf', 'vowel', 'crush', 'coarse', 'distort', 'shape', 'speed', 'attack', 'decay', 'sustain', 'release', 'clip', 'legato', 'late', 'early', 'degrade', 'degradeBy', 'segment', 'struct', 'mask', 'euclid', 'off', 'superimpose', 'layer', 'add', 'sub', 'mul', 'transpose', 'scale', 'arp', 'swing', 'swingBy', 'iter', 'palindrome', 'chunk', 'range', 'rangex', 'orbit', 'velocity', 'color', 'pianoroll', 'punchcard', 'scope', 'spectrum'];
const otherName = (w) => { const o = OTHER_NAMES[String(w).toLowerCase()]; return o ? (o[0] ? `Morlam calls it ".${o[0]}()": ${o[1]}` : o[1].charAt(0).toUpperCase() + o[1].slice(1)) : null; };

// turn raw browser / Strudel errors into plain language (used by the studio)
export function explainJsError(err, known) {
  const msg = String(err?.message ?? err);
  let m = msg.match(/^(\w+) is not defined/) || msg.match(/Can't find variable: (\w+)/);
  if (m) {
    const near = NEAR_INSTRUMENT[m[1].toLowerCase()];
    if (near) return `Morlam has no "${m[1]}": ${near}`;
    const g = didYouMean(m[1], known.globals);
    return `"${m[1]}" is not something Morlam knows. ${g ? `Did you mean "${g}"?` : `Instruments (lowercase): ${INSTRUMENT_GROUPS}. help() lists them all`}`;
  }
  // a.b.c is not a function: the chain tells what went wrong
  m = msg.match(/^([\w$]+(?:\.[\w$]+)*)\.([\w$]+) is not a function/);
  if (m) {
    const chain = m[1].split('.'), last = m[2];
    const inst = known.instruments ?? [];
    // khaen.drone.p / khaen.drone.gain: an action used without ( )
    if (chain.length >= 2 && known.methods.includes(chain[chain.length - 1]))
      return `"${m[1]}" needs ( ): write ${m[1]}() — every action ends with ( ), even when it has nothing inside`;
    // noise.hit: the name before the dot is not an instrument
    if (chain.length === 1 && inst.length && !inst.includes(chain[0])) {
      const g = didYouMean(chain[0], inst);
      return `"${chain[0]}" is not an instrument, so it has no ".${last}()". ${g ? `Did you mean "${g}"?` : `Instruments: ${inst.slice(0, 12).join(', ')}…`}`;
    }
    if (chain.length === 1 && inst.includes(chain[0])) {
      if (otherName(last)) return `${chain[0]} has no ".${last}()". ${otherName(last)}`;
      const g = didYouMean(last, [...new Set([...known.methods, ...STRUDEL_ACTIONS])].filter((x) => x !== last));
      return `${chain[0]} has no ".${last}()". ${g ? `Did you mean ".${g}()"?` : ''}`.trim();
    }
  }
  // something before .x( is empty: almost always a function that has no return
  m = msg.match(/Cannot read propert(?:y|ies) of undefined \(reading '([\w$]+)'\)/) ?? msg.match(/undefined is not an object \(evaluating '.*\.([\w$]+)'\)/);
  if (m) return `this part is empty, so it has no ".${m[1] === 'p' ? 'name' : m[1]}". A function used here gives nothing back: write return in front of what it makes, e.g. function drums() { return kick.groove('four') }`;
  m = msg.match(/\.?(\w+) is not a function/);
  if (m) {
    if (otherName(m[1])) return `".${m[1]}()" is not an action. ${otherName(m[1])}`;
    const g = didYouMean(m[1], [...new Set([...known.methods, ...STRUDEL_ACTIONS])].filter((x) => x !== m[1]));
    return `".${m[1]}()" is not an action. ${g ? `Did you mean ".${g}()"?` : 'help() lists every action'}`;
  }
  if (/\[mini\] parse error/.test(msg)) return 'a pattern in quotes is not finished: every [ needs a ], every < needs a >, every { needs a }';
  if (/Unexpected token|Unexpected identifier|missing \)|Unterminated/.test(msg))
  { const pos = msg.match(/\((\d+):(\d+)\)/);
    return `Syntax error${pos ? ` on line ${pos[1]}` : ''} (${msg.replace(/\s*\(\d+:\d+\)/, '')}). Common causes: unmatched brackets, a missing quote, or a missing comma between lines.`; }
  return msg;
}

// Find the source line an error belongs to. Uses, in order: the line from a syntax error, the text the error is about
// (a melody, a groove name, a method), then the place named in the message (phin.play(), .gain() …).
export function lineOf(source, err) {
  const src = String(source);
  const lineAt = (i) => src.slice(0, i).split('\n').length;
  const msg = String(err?.message ?? err);
  const pos = msg.match(/\((\d+):(\d+)\)/);
  if (pos) return +pos[1];
  const { code, spans } = maskCode(src), textStarts = new Set(spans.map((x) => x[0]));
  const all = (hay, needle, ok = () => true) => { const at = []; for (let i = hay.indexOf(needle); i >= 0; i = hay.indexOf(needle, i + 1)) if (ok(i)) at.push(i); return at; };
  // when the same thing is written more than once, take the one whose value the message names: .gain(.5) … .gain(-2) → "not 2"
  const pick = (at, needle) => {
    if (at.length < 2 || !/\($/.test(needle)) return at[0] ?? -1;
    const named = at.find((i) => { const arg = src.slice(i + needle.length, src.indexOf(')', i)).trim().replace(/^['"`]|['"`]$/g, ''); return arg && new RegExp(`\\b(?:not|of) ['"]?${arg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(msg.split('\n')[0]); });
    return named ?? at[0];
  };
  const find = (needle) => {
    if (!needle) return -1;
    const who = /^(\w+)\.(\w+)\(\)/.exec(msg);   // "kick.hit(): …": the text that comes after kick.hit(
    for (const q of ["'", '"', '`']) { const at = all(src, q + needle + q, (i) => textStarts.has(i)); if (at.length) return (who && at.find((i) => new RegExp(`\\b${who[1]}\\s*\\.\\s*${who[2]}\\s*\\(\\s*$`).test(code.slice(Math.max(0, i - 60), i)))) ?? at[0]; }
    // in the code itself, not in comments or texts
    const at = all(code, needle);
    if (at.length) return pick(at, needle);
    return all(src, needle, (i) => code[i] === src[i] || spans.some(([a, b]) => i > a && i < b))[0] ?? -1;   // inside a text is fine, inside a comment is not
  };
  const search = (re) => code.search(re);
  const w = err?.where ?? {};
  // a NaN: the first such call whose argument does arithmetic ('<.5 .8>' * .5), not simply the first such call
  if (w.nan && w.text) {
    for (let i = code.indexOf(w.text); i >= 0; i = code.indexOf(w.text, i + 1)) {
      let d = 0, j = i + w.text.length - 1;
      for (; j < code.length; j++) { if (code[j] === '(') d++; else if (code[j] === ')' && --d === 0) break; }
      if (/[*\/+-]|\bNaN\b|\bundefined\b/.test(code.slice(i + w.text.length, j).replace(/\s+/g, ''))) return lineAt(i);
    }
  }
  for (const needle of [w.text, w.group]) {
    const i = find(needle);
    // a melody over several lines (in backticks): where.at is the place of the wrong beat inside the text
    if (i >= 0 && needle === w.text && w.at != null) return lineAt(i + (src[i] === "'" || src[i] === '"' || src[i] === '`' ? 1 : 0) + w.at);
    if (i >= 0) return lineAt(i);
  }
  const who = msg.match(/^(\w+)\.(\w+)\(\)/) ?? msg.match(/^(\w+) has no "\.(\w+)/);
  if (who) { const i = search(new RegExp(`\\b${who[1]}\\s*\\.\\s*${who[2]}\\b`)); if (i >= 0) return lineAt(i); }
  const undef = msg.match(/^(\w+) is not defined/) ?? msg.match(/"(\w+)" is not something/);
  if (undef) { const i = search(new RegExp(`\\b${undef[1]}\\b`)); if (i >= 0) return lineAt(i); }
  if (/this part is empty|reading '|undefined is not an object/.test(msg)) {
    // the first function with no return
    const re = /function\s+([\w$]+)\s*\([^)]*\)\s*\{/g; let f;
    while ((f = re.exec(code))) {
      let d = 0, j = f.index + f[0].length - 1;
      for (; j < code.length; j++) { if (code[j] === '{') d++; else if (code[j] === '}' && --d === 0) break; }
      if (!/\breturn\b/.test(code.slice(f.index, j))) return lineAt(f.index);
    }
  }
  const chainFn = msg.match(/^([\w$]+(?:\.[\w$]+)*)\.[\w$]+ is not a function/) ?? msg.match(/^"([\w$.]+)" needs \( \)/) ?? msg.match(/^"([\w$]+)" is not an instrument/) ?? msg.match(/^([\w$]+) has no "\./);
  if (chainFn) { const i = search(new RegExp(`\\b${chainFn[1].replace(/[.$]/g, (c) => '\\s*\\' + c + '\\s*')}`)); if (i >= 0) return lineAt(i); }
  const notFn = msg.match(/\.?(\w+) is not a function/) ?? msg.match(/"\.(\w+)\(\)" is not an action/);
  if (notFn) { const i = search(new RegExp(`\\.\\s*${notFn[1]}\\b`)); if (i >= 0) return lineAt(i); }
  return null;
}

// Read code the way JavaScript does and return it with comments and texts blanked out (same length, same lines),
// so a check never trips over a word in a comment or an apostrophe in a lyric. Also returns where each text is,
// and the first ' or " text that is not closed on its line, or ` text that is never closed.
export function maskCode(source) {
  const src = String(source), n = src.length, spans = [], out = src.split('');
  let i = 0, open = null;
  const blank = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' '; };
  const tpl = [];   // open `…${ frames: { start, depth }
  // a / starts a regex (not a division) after these, or at the start
  const regexOK = (k) => { let p = k - 1; while (p >= 0 && /\s/.test(out[p])) p--; if (p < 0) return true; const ch = out[p]; if ('(,=:[!&|?{};+-*%<>~^'.includes(ch)) return true; const w = /([A-Za-z_$][\w$]*)$/.exec(out.slice(Math.max(0, p - 10), p + 1).join('')); return !!w && /^(return|typeof|case|in|of|delete|void|throw)$/.test(w[1]); };
  // read a ` text from k (just after the ` or after a ${ … }); returns where it stops: after the closing `, or at ${
  const readTpl = (k, start) => {
    for (; k < n; k++) {
      if (src[k] === '\\') { k++; continue; }
      if (src[k] === '`') { blank(start + 1, k); return { end: k + 1, closed: true }; }
      if (src[k] === '$' && src[k + 1] === '{') { blank(start + 1, k); return { end: k + 2, inner: true }; }
    }
    blank(start + 1, n); return { end: n, closed: false };
  };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { let j = src.indexOf('\n', i); if (j < 0) j = n; blank(i, j); i = j; continue; }
    if (c === '/' && d === '*') { const j = src.indexOf('*/', i + 2); const e = j < 0 ? n : j + 2; blank(i, e); i = e; continue; }
    if (c === '/' && regexOK(i)) {
      let j = i + 1, cls = false;
      for (; j < n && src[j] !== '\n'; j++) { if (src[j] === '\\') { j++; continue; } if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break; }
      if (j < n && src[j] === '/') { blank(i + 1, j); i = j + 1; while (i < n && /[a-z]/.test(src[i])) i++; continue; }
    }
    if (tpl.length) {
      const f = tpl[tpl.length - 1];
      if (c === '{') f.depth++;
      else if (c === '}') {
        if (f.depth === 0) {   // back into the ` text
          tpl.pop(); const r = readTpl(i + 1, i);
          out[i] = '}';
          if (r.inner) { tpl.push({ start: f.start, depth: 0 }); i = r.end; continue; }
          if (!r.closed && !open) open = { at: f.start, q: '`' };
          spans.push([f.start, r.end]); i = r.end; continue;
        }
        f.depth--;
      }
    }
    if (c === "'" || c === '"') {
      let j = i + 1, closed = false;
      for (; j < n; j++) {
        if (src[j] === '\\') { j++; continue; }
        if (src[j] === c) { closed = true; break; }
        if (src[j] === '\n') break;
      }
      if (!closed && !open) open = { at: i, q: c };
      const e = closed ? j + 1 : j;
      spans.push([i, e]); blank(i + 1, closed ? j : e); i = e; continue;
    }
    if (c === '`') {
      const r = readTpl(i + 1, i);
      if (r.inner) { tpl.push({ start: i, depth: 0 }); i = r.end; continue; }
      if (!r.closed && !open) open = { at: i, q: '`' };
      spans.push([i, r.end]); i = r.end; continue;
    }
    i++;
  }
  return { code: out.join(''), spans, open };
}

// The first text in quotes whose [ ] < > { } do not match (Strudel reads these texts as patterns): { line, message, hint } or null
export function unbalancedText(source) {
  const src = String(source), { spans } = maskCode(src), pair = { ']': '[', '>': '<', '}': '{' }, close = { '[': ']', '<': '>', '{': '}' };
  for (const [a, b] of spans) {
    const q = src[a], t = src.slice(a + 1, src[b - 1] === q ? b - 1 : b), st = [];
    let bad = null;
    for (const c of t) { if (c in close) st.push(c); else if (c in pair) { if (st.pop() !== pair[c]) { bad = c; break; } } }
    if (!bad && !st.length) continue;
    const line = src.slice(0, a).split('\n').length, show = q + t + q;
    if (q === '"' && /\bsing\s*\(\s*$/.test(src.slice(Math.max(0, a - 20), a))) return { line, message: `the words ${show} are in " ", and Strudel reads " " as notes`, hint: `put words in ' ' or \` \`: sing(\`${t}\`, …)` };
    if (bad) return { line, message: `in ${show}, a ${bad} closes something that was never opened`, hint: `every ${pair[bad]} needs its own ${bad}, in order: '1 [2 3]', '<1 2>'` };
    const fixed = q + t + st.reverse().map((c) => close[c]).join('') + q;
    return { line, message: `in ${show}, the ${st[st.length - 1]} is never closed`, hint: `write ${fixed}` };
  }
  return null;
}

// When the code does not parse, say exactly what is wrong on which line, and show that line fixed.
// Returns { line, message, hint } or null. Checks, in order: a quote never closed, notes without quotes, a missing dot,
// a bracket never closed or one too many, and two parts side by side without a comma (inside stack(…), sing(…), song(…)).
export function diagnoseCode(source) {
  const src = String(source), lines = src.split('\n');
  const starts = [0]; for (let k = 0; k < src.length; k++) if (src[k] === '\n') starts.push(k + 1);
  const lineAt = (i) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= i) lo = m; else hi = m - 1; } return lo + 1; };
  const textOf = (n) => lines[n - 1] ?? '';
  const show = (s) => s.trim().slice(0, 90);
  const { code: codeOnly, spans, open } = maskCode(src);
  // 1. a quote that is not closed
  if (open) {
    const n = lineAt(open.at), L = textOf(n), at = open.at - starts[n - 1], q = open.q;
    if (q === '`') return { line: n, message: 'this ` is never closed', hint: 'a ` text ends with another `' };
    const clean = (line) => !maskCode(line).open;
    // an apostrophe inside '…' ends the text early: sing('we can't stop', …)
    const ap = /[A-Za-z]'[A-Za-z]/.exec(L);
    if (q === "'" && ap) {
      const p = ap.index + 1, o = L.lastIndexOf("'", p - 1), c = L.indexOf("'", p + 1);
      const fixed = o >= 0 && c >= 0 ? L.slice(0, o) + '`' + L.slice(o + 1, c) + '`' + L.slice(c + 1) : null;
      if (fixed && clean(fixed)) return { line: n, message: `the ' in "${/[A-Za-z]+'[A-Za-z]+/.exec(L)[0]}" ends the text too early`, hint: `put that text in \` \` instead: ${show(fixed)}` };
    }
    // one quote too many in the middle of a text: phin.play('1' 2 3')
    const qs = [...L.matchAll(new RegExp(q, 'g'))].map((m) => m.index);
    const inner = qs.filter((k) => /[^\s(),\[+=:]/.test(L.slice(0, k).trimEnd().slice(-1) || '(') && /[^\s(),\]+;]/.test(L.slice(k + 1).trimStart()[0] || ')'));
    if (inner.length === 1 && qs.length % 2 === 1) {
      const fixed = L.slice(0, inner[0]) + L.slice(inner[0] + 1);
      if (clean(fixed)) return { line: n, message: `there is one ${q} too many in the middle of the text`, hint: `a text has one ${q} at its start and one at its end: ${show(fixed)}` };
    }
    const before = L.slice(0, at + 1), rest = L.slice(at + 1);
    const m = /^([^)]*?)(\s*\).*)?$/.exec(rest);
    const nextText = /^(.*?[^\s,])(\s*,\s*['"`].*)$/.exec(rest);
    const fixed = nextText ? before + nextText[1] + q + nextText[2] : m && m[2] ? before + m[1] + q + m[2] : L + q;
    return { line: n, message: `the ${q} before "${show(rest).slice(0, 20)}" is never closed`, hint: `the text needs a ${q} at its end too: ${show(fixed)}` };
  }
  // 1b. a name is missing after const: const = phin.play('1')
  const noname = /\b(const|let|var)\s*=/.exec(codeOnly);
  if (noname) { const n = lineAt(noname.index); return { line: n, message: `a name is missing after ${noname[1]}`, hint: `write a name between ${noname[1]} and =: ${show(textOf(n).replace(new RegExp(`\\b${noname[1]}\\s*=`), `${noname[1]} tune =`))}` }; }
  // 1c. a . with nothing after it: phin.play('1 2').
  const dot = /\.(?=\s*(?:$|[;)\],]|\n\s*(?:$|[^\s.\w$])))/.exec(codeOnly.replace(/\.\.\.|\d\.\d|\d\./g, (m) => m.replace(/\./g, '_')));
  if (dot && /[\w$)\]'"`]\s*$/.test(codeOnly.slice(0, dot.index))) { const n = lineAt(dot.index); return { line: n, message: 'there is a . with nothing after it', hint: `remove it, or put an action after it, e.g. .gain(.5): ${show(textOf(n).replace(/\.\s*$/, ''))}` }; }
  // 1d. two dots: phin.play('1')..gain(.5)
  const dd = /[\w$)\]'"`]\s*\.\.(?=[A-Za-z_$])/.exec(codeOnly);
  if (dd) { const n = lineAt(dd.index); return { line: n, message: 'there are two dots in a row', hint: `one . before each action: ${show(textOf(n).replace(/\.\.(?=[A-Za-z_$])/, '.'))}` }; }
  // 2. notes or a rhythm written without quotes: phin.play(1 2 3 5), kick.hit(x . x .)
  const bare = /\.(play|hit|groove|drone|tune)\(\s*([0-9a-gx~_.\[<][0-9a-gx~_.,'#\-\[\]<>\s]*?\s[0-9a-gx~_.,'#\-\[\]<>\s]*?)\)/.exec(codeOnly);
  if (bare && /[0-9x~_]/.test(bare[2])) {
    const n = lineAt(bare.index);
    return { line: n, message: bare[1] === 'hit' ? 'the rhythm needs quotes around it' : 'the notes need quotes around them', hint: `write ${show(textOf(n).replace(bare[0], `.${bare[1]}('${bare[2].trim()}')`))}` };
  }
  // 2b. the dot is missing: phin play('1 2')
  const nodot = /(^|[^\w$.])([a-z][\w$]*)[ \t]+(play|hit|groove|drone|tune|gain|fast|slow|room|delay|style|bank|up|down)\s*\(/.exec(codeOnly);
  if (nodot && !/^(function|return|const|let|var|new|typeof|await|async|else|case|of|in)$/.test(nodot[2])) {
    const n = lineAt(nodot.index + nodot[1].length);
    return { line: n, message: `a . is missing between "${nodot[2]}" and "${nodot[3]}"`, hint: `write ${show(textOf(n).replace(new RegExp(`\\b${nodot[2]}[ \\t]+${nodot[3]}\\s*\\(`), `${nodot[2]}.${nodot[3]}(`))}` };
  }
  // 3 and 4: brackets, and two values side by side inside ( ) with no comma between them
  const stack = []; const pair = { ')': '(', ']': '[', '}': '{' };
  const spanAt = new Map(spans.map(([a, b]) => [a, b]));
  let lastKind = '';
  let lastEnd = -1;   // where the value before ends (a closed ( ), a name, a number, a text), or -1
  const NOT_VALUE = /^(function|return|const|let|var|new|typeof|await|async|else|case|of|in|instanceof|void|delete|yield|throw|do)$/;
  for (let i = 0; i < codeOnly.length; i++) {
    const c = codeOnly[i];
    if (/\s/.test(c)) continue;
    const isText = spanAt.has(i);
    const word = /[A-Za-z_$]/.test(c) ? /^[A-Za-z_$][\w$]*/.exec(codeOnly.slice(i, i + 80))[0] : null;
    const num = /[0-9]/.test(c) ? /^[0-9]*\.?[0-9]+(e[0-9]+)?/.exec(codeOnly.slice(i, i + 40))[0] : null;
    if (lastEnd >= 0 && (isText || num || (word && !/^(of|in|instanceof)$/.test(word))) && stack.length && stack[stack.length - 1][0] === '(') {
      const n = lineAt(lastEnd), n2 = lineAt(i), L = textOf(n), cut = lastEnd + 1 - starts[n - 1];
      const [, openAt] = stack[stack.length - 1], callee = /([\w$]+)\s*$/.exec(codeOnly.slice(Math.max(0, openAt - 30), openAt))?.[1];
      // a new line after a ( that was opened on the line before, and never closed: the ) is missing, not a comma
      if (n2 > n && lineAt(openAt) === n) {
        const fix = L.replace(/\s*(\/\/.*)?$/, (m, cm) => ')' + (cm ? ' ' + cm : ''));
        return { line: n, message: 'this ( is never closed', hint: `add ) where it ends: ${show(fix)}` };
      }
      // phin.play('1 2 3' 5): the 5 belongs inside the quotes
      if (lastKind === 'text' && num && n === n2 && /^(play|hit|drone|tune)$/.test(callee ?? '')) {
        const q = src[lastEnd], fixed = L.slice(0, cut - 1) + ' ' + num + q + L.slice(i + num.length - starts[n - 1]);
        return { line: n, message: `the ${num} is outside the quotes`, hint: `every note goes inside the quotes: ${show(fixed)}` };
      }
      const what = isText ? src.slice(i, Math.min(spanAt.get(i), i + 20)) : word ?? num;
      const fixed = L.slice(0, cut) + ',' + (n === n2 && L[cut] !== ' ' ? ' ' : '') + L.slice(cut);
      return { line: n2, message: `a comma is missing before ${isText ? what : `"${what}"`}`, hint: `things inside ( ) are separated by commas: ${show(fixed)}${n !== n2 ? ` (the comma goes at the end of line ${n})` : ''}` };
    }
    if (isText) { const e = spanAt.get(i); lastEnd = e - 1; lastKind = 'text'; i = e - 1; continue; }
    if (word) { lastEnd = NOT_VALUE.test(word) ? -1 : i + word.length - 1; lastKind = 'word'; i += word.length - 1; continue; }
    if (num) { lastEnd = i + num.length - 1; lastKind = 'num'; i += num.length - 1; continue; }
    lastEnd = -1; lastKind = '';
    if ('([{'.includes(c)) { stack.push([c, i]); continue; }
    if (')]}'.includes(c)) {
      const top = stack.pop();
      if (!top || top[0] !== pair[c]) {
        const n = lineAt(i);
        return top ? { line: n, message: `this ${c} closes a ${top[0]} from line ${lineAt(top[1])}`, hint: `brackets close in the opposite order they open: ( [ ] ) and [ ( ) ], never ( [ ) ]` }
          : { line: n, message: `there is one ${c} too many`, hint: `remove one ${c}: every ${c} closes a ${pair[c]} that was opened before it` };
      }
      if (c === ')' || c === ']') lastEnd = i;
    }
  }
  if (stack.length) {
    const [c, i] = stack[stack.length - 1]; const n = lineAt(i); const close = { '(': ')', '[': ']', '{': '}' }[c];
    const L = textOf(n);
    const fix = c !== '{' && (stack.length === 1 || lineAt(stack[0][1]) === n) ? L.replace(/\s*(\/\/.*)?$/, (m, cm) => close + (cm ? ' ' + cm : '')) : null;
    const fname = /function\s+([\w$]+)/.exec(L)?.[1];
    return { line: n, message: `this ${c} is never closed`, hint: fix ? `add ${close} where it ends: ${show(fix)}` : c === '{' ? `add } after the last line of ${fname ? `function ${fname}` : 'this block'} (every { needs a })` : `add a ${close} where this part ends` };
  }
  return null;
}

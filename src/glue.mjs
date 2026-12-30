import { MorlamError, maskCode } from './errors.mjs';
// glue.mjs — connects Morlam to the Strudel REPL (shared by the studio and the tests)
//
// Strudel's transpiler turns "double-quoted strings" into m('…') (mini-notation). Thai solfege is not valid mini-notation,
// so we wrap it: when parsing fails we return an empty pattern and keep the original text on __morlamSource,
// so Morlam functions can read it back. This lets users write either single or double quotes.
export function wrapMini(S, origM) {
  return function m(str, offset) {
    let p;
    try { p = origM(str, offset); } catch (e) { p = new S.Pattern(() => []); p.__miniError = e; }
    try { Object.defineProperty(p, '__morlamSource', { value: str, enumerable: false }); } catch (e) {}
    return p;
  };
}

// Strudel's transpiler parses every "double-quoted string" as mini-notation before playing (to highlight what is playing);
// Thai solfege and | bar lines make it throw. Before handing code to the transpiler, double-quoted strings that do not look like mini-notation become single-quoted.
// Only the string content matters (see MORLAM_ONLY). Comments, single-quoted and backtick strings are left alone.
// Morlam notation that is not valid mini-notation: Thai letters, | bar lines, ' octave marks; and the spellings from before
// 1.0 (+ chords, "5," low notes, /3 ^3 3* 3!), so they reach Morlam's reader and get its error that names the new spelling
// Also 1.0's own "5-" (mini-notation cannot read a - after a note) and "3:slide", so they keep their Morlam meaning
const MORLAM_ONLY = /[\u0E00-\u0E7F|+']|\d,(?=[\s)\],]|$)|(?:^|[\s[(])[/^]\d|\d[*!](?=[\s)\]]|$)|[\d'#b]-(?=[\s,)\]_:(]|$)|:(?:slide|grace|shake|plain)\b/;
// Chinese characters and full-width punctuation are not Morlam (outside comments)
const CJK = /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/;
const CJK_RUN = /^[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]+/;
// Also: every slider( call gets its order number (__slider(k, …)) so the studio can move it live, and every untagged
// `backtick string` gets the tag __t, so it stays a normal JavaScript template string (Strudel would read it as mini-notation).
// marks a Chinese / Japanese keyboard or a phone types instead of the plain keys: name the key to press instead
const CURLY = { '‘': "'", '’': "'", '“': '"', '”': '"', '。': '.', '、': ',', '「': "'", '」': "'", '【': '[', '】': ']', '《': '<', '》': '>', '～': '~', '—': '-', '…': '...' };
const plainKey = (c) => CURLY[c] ?? (c >= '\uff01' && c <= '\uff5e' ? String.fromCharCode(c.charCodeAt(0) - 0xfee0) : null);
const keyError = (c, line) => {
  const k = plainKey(c);
  const what = /[‘’“”]/.test(c) ? 'a curly quote' : 'a full-width mark';
  return new MorlamError(`Line ${line}: "${c}" is ${what}; type ${k} instead`, { hint: `switch the keyboard to English (half-width) input and type ${k}; phones and Chinese input methods change ${k} into ${c}`, code: 'language' });
};
// Where each string of the code is, so every note can carry hap.context.locations for the exact token that made it (the
// studio outlines it). Offsets are in the output (the code that is evaluated: the same offsets Strudel gives its "mini"
// strings). LITERALS lists every string of the last preprocess() as [text, offset]; Morlam matches a note text back to them
// (also when a song builds it with return, +, .repeat() or join). A string written straight into play( hit( groove(
// syllable( sing( also becomes __s('1 2 3', 41), so two parts with the same text still point at their own line; __s gives
// the string back unchanged. Nothing else in the code changes, so evaluating costs the same.
// preprocessMap(code).toEditor(offset) maps any offset of the output back to the editor text.
export const LITERALS = { list: [], run: 0 };
const DIRECT = /(?:\.(?:play|hit|groove|syllable)|(?:^|[^\w$.])sing)\(\s*$/;
// sing('words', 'melody'): the melody, the second argument, gets its own place too (two lines with the same tune), also
// when the words are a variable, have a \' in them or a comment comes in between: the open brackets are counted
const SING_OPEN = /(?:^|[^\w$.])sing\s*$/;
// setcpm(<a> / <b>): where its closing bracket is and what <b> is, when the last thing it does is divide (null otherwise:
// setcpm(33) and setcpm(t) are as in Strudel, 4 beats a bar)
function meterOf(code, open) {
  let depth = 0, slash = -1;
  for (let j = open + 1; j < code.length; j++) {
    const ch = code[j];
    if (ch === "'" || ch === '"' || ch === '`' || (ch === '/' && (code[j + 1] === '/' || code[j + 1] === '*'))) return null;   // keep it simple: plain numbers and names
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') {
      if (depth === 0) { if (ch !== ')' || slash < 0) return null; const b = code.slice(slash + 1, j).trim(); return /^[\w$.]+$|^\([^()]*\)$/.test(b) ? { close: j, beats: b } : null; }
      depth--;
    } else if (ch === ',' && depth === 0) return null;
    else if (ch === '/' && depth === 0) slash = j;
    else if ((ch === '+' || ch === '-') && depth === 0 && slash >= 0 && code.slice(slash + 1, j).trim()) slash = -2;   // 132/3 + 1: not a bar
  }
  return null;
}
export function preprocess(code) { return preprocessMap(code).code; }
export function preprocessMap(code) {
  let out = '', i = 0, sliders = 0;
  const calls = [];   // open brackets: { sing, args } (args = commas so far at that level)
  const pending = new Map();   // offset of a closing bracket → text to put in front of it
  const n = code.length;
  const lits = [];
  const map = []; // [outOffset, codeOffset, verbatim]: where each copied run starts
  const copy = (s) => { const L = map[map.length - 1]; if (!(L && L[2] && L[0] + (i - L[1]) === out.length)) map.push([out.length, i, true]); out += s; };
  const ins = (s) => { map.push([out.length, i, false]); out += s; };
  while (i < n) {
    const c = code[i], d = code[i + 1];
    if (c === '/' && d === '/') { const j = code.indexOf('\n', i); const e = j < 0 ? n : j; copy(code.slice(i, e)); i = e; continue; }
    if (c === '/' && d === '*') { const j = code.indexOf('*/', i + 2); const e = j < 0 ? n : j + 2; copy(code.slice(i, e)); i = e; continue; }
    if (plainKey(c)) throw keyError(c, code.slice(0, i).split('\n').length);
    if (CJK.test(c)) {
      const line = code.slice(0, i).split('\n').length;
      const word = code.slice(i).match(CJK_RUN)[0];
      throw new MorlamError(`Line ${line}: "${word}" is Chinese; Morlam code is written in English`, { hint: 'use English names and ASCII marks (Thai solfege and Thai instrument names are the only non-English spellings); comments can say anything', code: 'language' });
    }
    // setcpm(132/3): the number after / is the beats in a bar. Morlam is told it as setcpm(132/3, 3); Strudel itself sees the same speed
    // Any setcpm(a / b) counts, however it is written: setcpm (132/3), setcpm((132)/3), setcpm(132/b), setcpm(132/3.0).
    // The extra number goes in front of the closing bracket, when the loop gets there
    if (pending.has(i)) { ins(pending.get(i)); pending.delete(i); }
    if (c === 's' && /^setcpm\s*\(/.test(code.slice(i, i + 40)) && !/[\w$.]/.test(code[i - 1] ?? '')) {
      const open = code.indexOf('(', i), m = meterOf(code, open);
      if (m) pending.set(m.close, `, (${m.beats})`);
    }
    if (c === 's' && code.startsWith('slider(', i) && !/[\w$.]/.test(code[i - 1] ?? '')) {
      const empty = /^\s*\)/.test(code.slice(i + 7));
      ins(`__slider(${sliders++}${empty ? '' : ', '}`); i += 7; continue;
    }
    if (c === "'" || c === '`' || c === '"') {
      let j = i + 1;
      while (j < n && code[j] !== c) { if (code[j] === '\\') j++; if (c !== '`' && code[j] === '\n') break; j++; }
      const body = code.slice(i + 1, j);
      const k = body.search(CJK);
      if (k >= 0 && plainKey(body[k]) && !/[\u3400-\u9fff]/.test(body)) throw keyError(body[k], code.slice(0, i + 1 + k).split('\n').length);
      if (k >= 0) {
        const line = code.slice(0, i + 1 + k).split('\n').length;
        throw new MorlamError(`Line ${line}: "${body.slice(k).match(CJK_RUN)[0]}" is Chinese; Morlam code is written in English`, { hint: 'text in quotes is English too: lyrics (the singer sings English), section names, slider names; a // comment can say anything', code: 'language' });
      }
      // every string in the code, except an object key ({ 'a': 1 }) and a tagged template (g`…`); without escapes or ${ },
      // so its letters are where they were written
      const key = /[{,]\s*$/.test(out) && /^\s*:/.test(code.slice(j + 1, j + 200));
      const tagged = c === '`' && /([\w$]+|[)\]])\s*$/.test(out) && !/(^|[^\w$])(return|typeof|case|in|of|yield|await|else|do|void|delete|throw|new)\s*$/.test(out);
      // a simple escape (don\'t, \", \\) is fine too: the text is kept with where its escapes are, so its letters still map back
      // a text with escapes (don\'t, \", \\, \n, \x67, \u00e9) is kept with where its escapes are (esc: the index of each
      // letter written as an escape, once for every extra character it takes), so its letters still map back. Any other
      // backslash (octal, the end of a line, a lone \ at the end) gives no place, as before
      const unescape = (b) => {
        if (!b.includes('\\')) return { value: b, esc: [] };
        let value = ''; const esc = [];
        for (let q = 0; q < b.length; q++) {
          if (b[q] !== '\\') { value += b[q]; continue; }
          const m = /^\\(x[\da-fA-F]{2}|u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|0(?!\d)|[^\r\n\dxu])/.exec(b.slice(q));
          if (!m) return null;
          const e = m[0], ch = e[1] === 'x' || e[1] === 'u' ? String.fromCodePoint(parseInt(e.slice(2).replace(/[{}]/g, ''), 16)) : ({ n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' })[e[1]] ?? e[1];
          for (let x = 1; x < e.length - ch.length + 1; x++) esc.push(value.length);
          value += ch; q += e.length - 1;
        }
        return { value, esc };
      };
      const un = j < n && code[j] === c ? unescape(body) : null;
      const plain = !!un && !key && !tagged && !(c === '"' && MORLAM_ONLY.test(body) && body.includes('\\')) && !(c === '`' && body.includes('${'));
      const value = un?.value ?? body, esc = un?.esc ?? [];
      const top = calls[calls.length - 1];
      const wrap = plain && (DIRECT.test(out) || (top?.sing && top.args === 1 && top.fresh));
      if (top) top.fresh = false;
      if (wrap) ins('__s(');
      if (c === '`') { const w = /([\w$]+|[)\]])\s*$/.exec(out); if (!w || /^(return|typeof|case|in|of|yield|await|else|do|void|delete|throw|new)$/.test(w[1])) ins('__t'); }
      let at = out.length + 1; // where the text starts in the output
      if (c === '"' && MORLAM_ONLY.test(body)) {
        // "1' 2": as '1\' 2' its letters would move; a plain template string keeps them where they are
        if (body.includes("'") && !/[`\\]|\$\{/.test(body)) { ins('__t'); at = out.length + 1; ins('`'); i++; copy(body); i += body.length; ins('`'); i -= body.length + 1; }
        else { const q = "'" + body.replace(/\\(["'])/g, '$1').replace(/'/g, "\\'") + "'"; if (q.length === j + 1 - i) copy(q); else ins(q); }   // "1\' 2": its \' stays one '
      } else copy(code.slice(i, j + 1));
      i = j + 1;
      if (plain && body) lits.push(esc.length ? [value, { at, esc }] : [value, at]);
      if (wrap) ins(esc.length ? `, ${at}, [${esc.join(',')}])` : `, ${at})`);
      continue;
    }
    if (c === '(' || c === '[' || c === '{') calls.push({ sing: c === '(' && SING_OPEN.test(out), args: 0 });
    else if (c === ')' || c === ']' || c === '}') calls.pop();
    else if (c === ',' && calls.length) { const t = calls[calls.length - 1]; t.args++; t.fresh = true; }
    if (!/[\s,]/.test(c) && calls.length && c !== '(' && c !== '[' && c !== '{') calls[calls.length - 1].fresh = false;
    copy(c); i++;
  }
  const toEditor = (o) => {
    let lo = 0, hi = map.length - 1;
    if (hi < 0) return o;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (map[m][0] <= o) lo = m; else hi = m - 1; }
    const [oo, co, verb] = map[lo];
    return verb ? co + (o - oo) : co;
  };
  LITERALS.list = lits; LITERALS.run++;
  return { code: out, toEditor, literals: lits };
}

// Named parts, as in Strudel: "drums: beat(.6)" becomes beat(.6).p('drums'); "_drums:" mutes it. The Strudel REPL (studio) does
// this itself; outside it (Node, tests) runLabelled collects the named parts and plays them together, like the REPL.
export function runLabelled(S, run, after = afterLines()) {
  const named = {};
  const old = S.Pattern.prototype.p;
  S.Pattern.prototype.p = function (id) {
    if (typeof id === 'string' && (id.startsWith('_') || id.endsWith('_'))) return S.silence;
    if (typeof id === 'string' && id.includes('$')) id = id + Object.keys(named).length;   // every $: line plays, as in Strudel
    named[id] = this; return this;
  };
  try {
    const last = run();
    return Object.keys(named).length ? Object.assign(after.play(S, named), { _named: named }) : last;
  } finally { if (old) S.Pattern.prototype.p = old; else delete S.Pattern.prototype.p; }
}

// all(f) and each(f), as in Strudel: f changes everything that plays, or each line by itself. A name that starts with S
// (Sb: …) is a solo: only those lines play. heard(lines) is what sounds, written so that explain() and code() can list it.
export function afterLines() {
  const alls = []; let one = null;
  const playing = (lines) => { const solo = Object.keys(lines).filter((k) => k.length > 1 && k.startsWith('S')); return solo.length ? solo.map((k) => lines[k]) : Object.values(lines); };
  const heard = (lines) => {
    const act = (members, f) => ({ _made: { members, acts: [{ who: 'all', args: [f] }] } });
    const ps = playing(lines).map((p) => { if (!one) return p; const q = p._morlam ? one(p) : null; return q?._morlam ? q : act([p], one); });
    return alls.reduce((x, f) => act([x], f), { _members: ps });
  };
  return {
    all: (f) => { alls.push(f); }, each: (f) => { one = f; }, used: () => alls.length > 0 || one != null, heard,
    play: (S, lines) => Object.assign(alls.reduce((p, f) => f(p), S.stack(...playing(lines).map((p) => (one ? one(p) : p)))), heard(lines)),
  };
}

// lint(code): warnings for code that runs but does not do what it looks like (Strudel plays it this way too):
// a name used twice (only the last part with that name plays), lines without a name next to named ones (not played),
// and several unnamed lines (only the last one plays). Returns [{ line, message }].
const SETUP = /^(tempo|lai|scale|samples|print|explain|code|help|tunes|grooves|setcps|setcpm|hush|await|const|let|var|function|return|if|for|while|import|export|all|each|class|async|else|try|switch|do)\b|^[\w$]+\s*=[^=>]/;
export function lint(code) {
  const out = [], labels = new Map(), unnamed = [];
  let depth = 0, i = 0, lineStart = true, line = 1, prev = '';
  const n = code.length;
  while (i < n) {
    const c = code[i], d = code[i + 1];
    if (c === '\n') { line++; lineStart = true; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && d === '/') { while (i < n && code[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const j = code.indexOf('*/', i + 2); const e = j < 0 ? n : j + 2; line += (code.slice(i, e).match(/\n/g) ?? []).length; i = e; continue; }
    if (lineStart && depth === 0) {
      lineStart = false;
      const rest = code.slice(i, code.indexOf('\n', i) < 0 ? n : code.indexOf('\n', i));
      const lab = /^([A-Za-z_$][\w$]*)\s*:(?!:)/.exec(rest);
      const continues = /[.,([{+\-*/=&|?:!<>%]$/.test(prev) || /^[.)\]}?:,+\-*/=&|<>%]/.test(rest);
      if (lab && !continues) {
        const name = lab[1];
        if (name.includes('$')) labels.set(name + '#' + line, line);   // $: is a part without its own name; every $: line plays (Strudel numbers them)
        else if (!/^_|_$/.test(name)) { if (labels.has(name)) out.push({ line, message: `the name "${name}:" is also on line ${labels.get(name)}; only the last part with a name plays, so give each part its own name (e.g. ${name}2:)` }); else labels.set(name, line); }
        else labels.set(name + '#muted' + line, line);
      } else if (!continues && /^[A-Za-z_$(\[]/.test(rest) && !SETUP.test(rest)) unnamed.push({ line, text: rest.trim().slice(0, 30) });
    }
    lineStart = false;
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < n && code[j] !== c) { if (code[j] === '\\') j++; if (code[j] === '\n') { if (c !== '`') break; line++; } j++; }
      prev = c; i = j + 1; continue;
    }
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
    prev = c; i++;
  }
  if (labels.size && unnamed.length)
    for (const u of unnamed) out.push({ line: u.line, message: `this line has no name, so it is not played (only lines with a name play when some have one); put a name in front, e.g. melody: ${u.text}` });
  if (!labels.size && unnamed.length > 1)
    out.push({ line: unnamed[0].line, message: `lines ${unnamed.map((u) => u.line).join(', ')} are separate pieces and only the last one plays; give each a name (drums: …, melody: …) to play them together, or put them in stack(…)` });
  const masked = maskCode(code).code;   // comments and texts blanked out: a word in a comment is not code
  const lineAt = (k) => masked.slice(0, k).split('\n').length;
  // .play['1 2'] instead of .play('1 2'): JavaScript reads it, and nothing plays
  { const re = /\.(play|hit|groove|drone|tune|gain|sing)\s*\[/g; let m;
    while ((m = re.exec(masked))) out.push({ line: lineAt(m.index), message: `.${m[1]} takes ( ), not [ ]: write .${m[1]}('…'), so it plays` }); }
  // a function that makes a part but does not give it back: it plays nothing where it is used
  { const re = /function\s+([\w$]+)\s*\([^)]*\)\s*\{|(?:const|let|var)\s+([\w$]+)\s*=\s*(?:\([^)]*\)|[\w$]+)\s*=>\s*\{/g; let f;
    while ((f = re.exec(masked))) {
      let d = 0, j = f.index + f[0].length - 1;
      for (; j < masked.length; j++) { if (masked[j] === '{') d++; else if (masked[j] === '}' && --d === 0) break; }
      const body = masked.slice(f.index + f[0].length, j);
      const made = /([\w$]+\.(?:play|hit|groove|drone|tune)\s*\(|\b(?:band|section|song|sing|stack)\s*\()/.exec(body);
      if (made && !/\breturn\b/.test(body)) {
        const name = f[1] ?? f[2], ln = lineAt(f.index);
        const st = f.index + f[0].length + made.index, first = code.slice(Math.max(f.index + f[0].length, code.lastIndexOf('\n', st) + 1), code.indexOf('\n', st) < 0 ? j : Math.min(j, code.indexOf('\n', st))).trim().slice(0, 50);
        const head = f[1] ? `function ${name}() {` : code.slice(f.index, f.index + f[0].length).replace(/\s+/g, ' ');
        out.push({ line: ln, message: `${name}() makes ${made[1].replace(/\s*\($/, '(…)')} but does not give it back, so ${name}() plays nothing; put return in front: ${head} return ${first}${first.length >= 50 ? '…' : ''} }` });
      }
    } }
  return out.sort((a, b) => a.line - b.line).map((w) => ({ ...w, text: `Line ${w.line}: ${w.message}` }));
}

// for the studio: updating a file from an earlier Morlam (updateCode, needsUpdate) and the notes of a melody line (noteTokens)
export { updateCode, needsUpdate } from './names.mjs';
export { noteTokens } from './notation.mjs';

// notation.mjs — Morlam notation: one group = one beat
//
// The whole set of rules:
//   1. A group of characters separated by spaces = 1 beat. 4 beats = 1 bar. Spaces and line breaks are only for reading
//      (leave two spaces or start a new line between bars). Marks that Strudel also has mean the same as in Strudel.
//   2. However many symbols a beat has, the beat is split into that many equal parts.
//   3. Notes can be written three ways, and mixed:
//        numbers     1 2 3 4 5 ... (= degree of the current lai, never out of tune)   ← the standard way
//        note names  a4 c5 eb4 (like Strudel's note())
//        Thai solfege ด ร ม ฟ ซ ล ท (= C D E F G A B, as in Isan teaching scores; optional)
//   4. _ holds the previous note; ~ is a rest (as in Strudel's mini-notation).
//   5. ' raises an octave, - lowers an octave; # sharp, b flat (after numbers and solfege). Note names are lowercase (a4, eb5).
//   6. ( ) slur: the notes inside are hammered / bowed together (each instrument decides how).
//      If a beat would have more than 4 parts, the slurred notes share one part (compatible with Sainaen Studio scores).
//   7. [ ] squeezes its contents into one part (finer rhythm, as in Strudel); [1,3] plays notes together (a chord), and
//      [1 2, 5 _] plays two lines at once, both as in Strudel, where , stacks.
//   8. Playing marks after a note, with Strudel's : (as in "bd:3"): 3:slide slide into the note, 3:grace touch the note
//      above first, 3:shake long-note technique, 3:plain no ornament.
//   Marks that mean something else in Strudel are not used for anything else: , stacks, * / ! are fast, slow and
//   repeat there. Morlam before 1.0 wrote 5, 1+3 /3 ^3 3* 3!; these stop with an error that names the new spelling
//   (node tools/convert.mjs updates files, and --back turns them back).

import { MorlamError, didYouMean } from './errors.mjs';
import { toV1 } from './marks.mjs';

// ── rational numbers (no floating point drift with triplets) ──
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export class R {
  constructor(n, d = 1) { const g = gcd(n, d) || 1; const s = d < 0 ? -1 : 1; this.n = (s * n) / g; this.d = (s * d) / g; }
  add(o) { return new R(this.n * o.d + o.n * this.d, this.d * o.d); }
  mul(o) { return new R(this.n * o.n, this.d * o.d); }
  div(k) { return new R(this.n, this.d * k); }
  get v() { return this.n / this.d; }
}
export const lcm = (a, b) => (a / gcd(a, b)) * b;

const THAI = { 'ด': 'C', 'ร': 'D', 'ม': 'E', 'ฟ': 'F', 'ซ': 'G', 'ล': 'A', 'ท': 'B' };
// one official spelling per mark; common wrong forms get an error that names the right one
const WRONG = { '–': '_', '—': '_', '.': '~', '·': '~', '～': '~', '＿': '_', '’': "'", '\u0E4D': "'", '\u0E3A': '-', '♯': '#', '♭': 'b', '，': ',', '。': '~', '＋': '+', '（': '(', '）': ')', '｜': '|' };
let slurIds = 0;
const ALLOWED = "numbers 1-9, lowercase note names like a4, _ hold, ~ rest, ( ) slur, [ ] subdivide, [1,3] chord, ' octave up, - octave down, # sharp, b flat, :slide :grace :shake :plain after a note (optional Thai solfege: ด ร ม ฟ ซ ล ท)";
// the spellings before 1.0, and the new one (an error names it)
const V1 = "Morlam 1.0 uses Strudel's marks; in the App, the command convert updates old files";
const TECH = { slide: 'slide', grace: 'grace', shake: 'shake', plain: 'none' };

const VERSION_NOTE = "0.4 changed - to _ and . to ~; tools/convert.mjs updates old files";
// split text into groups (beats) at spaces, but a [ … ] with spaces inside stays one group, as in Strudel: [tum pa]
// each with where it starts in the text (code units), for highlighting the playing note in the editor
function groupsAt(text) {
  const out = []; let cur = '', depth = 0, at = 0, k = 0;
  for (const c of text) {
    if (c === '[') depth++;
    if (c === ']') depth = Math.max(0, depth - 1);
    if (/\s/.test(c) && depth === 0) { if (cur) out.push({ g: cur, at }); cur = ''; } else { if (!cur) at = k; cur += c; }
    k += c.length;
  }
  if (cur) out.push({ g: cur, at });
  return out;
}
// comments become spaces of the same length, so positions in the text stay the same
const blankComments = (text) => text.replace(/\/\/[^\n]*/g, (m) => ' '.repeat(m.length));

// split one group (one beat) into elements
function tokenizeGroup(g, ctx) {
  const chars = [...g];
  let i = 0;
  const err = (what, hint) => {
    const shown = ctx.pos?.length && ctx.text ? ctx.text.slice(ctx.pos[0], ctx.pos[ctx.pos.length - 1] + 1) : g;   // the beat as it was typed, spaces and all
    throw new MorlamError(`${ctx.who}: beat ${ctx.beat} "${shown}" ${what}`, { hint, where: { beat: ctx.beat, group: g, text: ctx.text, at: ctx.pos?.[Math.min(i, ctx.pos.length - 1)] }, code: 'notation' });
  };
  const readMarks = (tok) => {
    while (i < chars.length) {
      const c = chars[i];
      if (c === '*' || c === '!') err(`has "${c}" after a note; in Strudel ${c} means ${c === '*' ? 'faster' : 'repeat'}`, /\d/.test(chars[i + 1] ?? '') ? `Morlam writes the notes of one beat side by side: ${tok.src.repeat(Math.min(4, +chars[i + 1] || 2))} (0.6 code: ${tok.src}${c === '*' ? ':shake' : ':plain'} is the old ${tok.src}${c})` : `write ${tok.src}${c === '*' ? ':shake' : ':plain'} (${V1})`);
      else if (c === ':') {
        const w = /^:(slide|grace|shake|plain|[a-z]*)/.exec(chars.slice(i).join(''))[1];   // 3:shakec4 is 3:shake then c4
        if (!TECH[w]) err(`has ":${w}"; after a note : names how it is played`, `${tok.src}:slide (slide into it), ${tok.src}:grace (touch a neighbouring note first), ${tok.src}:shake (long-note technique), ${tok.src}:plain (no ornament)`);
        tok.tech = TECH[w]; i += w.length;
      }
      else if (c === "'") tok.oct++;
      else if (c === '-') tok.oct--;
      else if (c === '#') tok.acc++;
      else if (c === 'b' && tok.kind !== 'abs') tok.acc--;
      else break;
      i++;
    }
    return tok;
  };
  // every token gets loc: [start, end) in the text (ctx.pos maps a char of the group to its place in the text)
  const readOne = () => {
    const s = i, t = readOne0();
    if (ctx.pos && t && typeof t === 'object') t.loc = [ctx.pos[s], ctx.pos[i - 1] + 1];
    return t;
  };
  // 1+3+5_ → [1,3,5]_ : the beat the person wrote, the 1.0 way
  // the old-spelled notes around position i, written the 1.0 way: '[1+3 5]' at + → [1,3]; '/5,' → 5-:slide; '5,,' → 5--
  const OLDCH = /[0-9a-g\u0E00-\u0E7F'#,+/^*!]/u;
  const newSpelling = (fallback) => {
    // read the run in the text as written (inside [ ] the spaces are gone from chars: '[1+3 5]' is '[1+35]' there)
    const src = ctx.pos && ctx.text ? ctx.text : chars;
    let a = ctx.pos && ctx.text ? ctx.pos[i] : i, b = a;
    while (a > 0 && OLDCH.test(src[a - 1])) a--;
    while (b < src.length && OLDCH.test(src[b])) b++;
    const run = typeof src === 'string' ? src.slice(a, b) : src.slice(a, b).join(''), v = toV1(run);
    return v === run || /\[,|,\]|,,|^[+,]|\+/.test(v) ? fallback : v;
  };
  const readOne0 = () => {
    const c = chars[i];
    if (THAI[c]) { i++; return readMarks({ t: 'note', kind: 'thai', pc: THAI[c], oct: 0, acc: 0, src: c }); }
    if (c === '0') err('has 0, but numbers start at 1', "1 is the home note of the lai; for a note below it write 5- (- = one octave down): '5- 1 2 3'");
    if (c === ',') err('has a , outside [ ]', `one octave down is now - after the note: write ${newSpelling('5-')} (in Strudel , plays things together; a chord is [1,3]. ${V1.replace("Morlam 1.0 uses Strudel's marks; ", '')})`);
    if (c === '-') err('has "-" on its own', "for a rest write ~ (in Strudel a lone - is a rest too), to hold the note before it write _; - right after a note is one octave down: 5- (no space)");
    if (c === '+') err(`has "+"; a chord is written ${newSpelling('[1,3]')} in Morlam 1.0, as in Strudel`, V1);
    if (/[0-9]/.test(c)) { i++; return readMarks({ t: 'note', kind: 'deg', deg: +c, oct: 0, acc: 0, src: c }); }
    if (/[A-G]/.test(c)) err(`has "${c}"; note names are lowercase`, `write ${c.toLowerCase()}${chars.slice(i + 1).join('')}`);
    if (/[a-g]/.test(c)) {
      const rest = chars.slice(i).join('');
      const m = rest.match(/^([a-g])(#|b(?=-?\d))?(-?\d)?/);
      i += m[0].length;
      return readMarks({ t: 'note', kind: 'abs', pc: m[1].toUpperCase(), acc: m[2] ? (m[2] === 'b' ? -1 : 1) : 0, octave: m[3] != null ? +m[3] : null, oct: 0, src: m[0] });
    }
    if (c === '|' || c === '｜') err('has "|"; Morlam has no bar-line mark (in Strudel | is a random choice)', 'leave two spaces or start a new line between bars');
    if (WRONG[c]) err(`has "${c}"; write "${WRONG[c]}" instead`, `marks are the same as in Strudel: _ hold, ~ rest${c === '-' || c === '.' ? ` (Morlam ${VERSION_NOTE})` : ''}; ' octave up, - octave down, # sharp, b flat`);
    if (c === '_') { i++; return { t: 'hold' }; }
    if (c === '~') { i++; return { t: 'rest' }; }
    if (c === '(') {
      const open = i; i++; const items = [];
      // a , in ( ) that is not inside [ ]: (3,8) is Strudel's euclid; ([1,3] 5) is a slur with a chord in it
      const inner = chars.slice(i, chars.indexOf(')', i) < 0 ? undefined : chars.indexOf(')', i));
      let dep = 0; const bareComma = inner.some((ch) => (ch === '[' ? (dep++, false) : ch === ']' ? (dep--, false) : ch === ',' && dep === 0));
      if (bareComma) err('has ( , ): that is Strudel\'s euclid rhythm, which melodies do not use', '( ) around notes is a slur: (35); a chord is [3,5]');
      while (i < chars.length && chars[i] !== ')') items.push(readOne());
      if (chars[i] !== ')') err('has a ( that is never closed', 'every ( needs a matching )');
      i++;
      // the outline of a slur starts at its ( (the last note already reaches the ))
      if (items[0]?.loc && ctx.pos) items[0].loc = [ctx.pos[open], items[0].loc[1]];
      const id = ++slurIds;   // which slur the note belongs to (sing() sings one slur on one syllable)
      items.forEach((x) => x.t === 'note' && ((x.slur = true), (x.slurId = id)));
      return { t: 'slur', items };
    }
    if (c === '[') {
      i++; const layers = [[]];
      while (i < chars.length && chars[i] !== ']') {
        if (chars[i] === ',') { i++; layers.push([]); continue; }
        layers[layers.length - 1].push(readOne());
        if (chars[i] === '+') err(`has "+"; a chord is written ${newSpelling('[1,3]')} in Morlam 1.0, as in Strudel`, V1);
      }
      if (chars[i] !== ']') err('has a [ that is never closed', 'every [ needs a matching ]');
      if (layers.every((l) => !l.length)) err('has an empty [ ]', 'put the notes of the beat inside: [1 2]; for a quiet beat write ~');
      i++;
      if (layers.length === 1) return { t: 'squeeze', items: layers[0] };
      if (layers.some((l) => !l.length)) err('has a , with nothing on one side', 'e.g. [1,3,5]');
      // [1,3,5]: one note on each side of the commas = a chord
      if (layers.every((l) => l.length === 1 && l[0].t === 'note')) {
        const chord = { t: 'chord', notes: layers.map((l) => l[0]) };
        if (chord.notes[0].loc) chord.loc = [chord.notes[0].loc[0], chord.notes[chord.notes.length - 1].loc[1]];
        return chord;
      }
      return { t: 'stack', layers: layers.map((l) => ({ t: 'squeeze', items: l })) };   // [1 2, 5 _]: two lines at once
    }
    // playing marks: /3 slide in, ^3 grace note, 3* long-note technique (phin bend, so / khaen / wot vibrato, xylophone roll), 3! no ornament
    if (c === '/' || c === '^') {
      const next = chars.slice(i + 1).join('').match(/^([0-9]|[a-g]\d?|[\u0E00-\u0E7F])/)?.[0] ?? '3';
      err(`has "${c}" before a note; in Strudel ${c === '/' ? '/ means slower' : '^ is something else'}`, `write ${newSpelling(next + (c === '/' ? ':slide' : ':grace'))} (${V1})`);
    }
    if (c === '*' || c === '!') err(`has "${c}"; in Strudel ${c} means ${c === '*' ? 'faster' : 'repeat'}`, `after a note write 3${c === '*' ? ':shake' : ':plain'} (${V1})`);
    if (c === ')' || c === ']') err(`has an extra "${c}"`, 'brackets come in pairs');
    if (c === 'x' || c === 'X' || c === 'o') err(`has "${c}"`, 'melodic instruments take notes (1 2 3 or a4); x and o are for percussion with .hit().');
    err(`has "${c}", which is not a note`, `You can use: ${ALLOWED}`);
  };
  const out = [];
  while (i < chars.length) {
    const tok = readOne();
    if (tok.t === 'skip') continue;
    out.push(tok);
  }
  return out;
}

// elements of one beat → slots; applies the slur squeeze rule
function slotsOf(items) {
  const expanded = items.flatMap((x) => (x.t === 'slur' ? x.items : [x]));
  if (expanded.length <= 4 || !items.some((x) => x.t === 'slur')) return expanded;
  return items.map((x) => (x.t === 'slur' ? { t: 'squeeze', items: x.items } : x));
}

// expand a slot into events; time unit: beats (R)
function emit(slot, begin, dur, out, text) {
  if (slot.t === 'squeeze') {
    const subs = slotsOf(slot.items);
    if (!subs.length) return;
    const d = dur.div(subs.length);
    subs.forEach((s, k) => emit(s, begin.add(d.mul(new R(k))), d, out, text));
    return;
  }
  if (slot.t === 'stack') { for (const l of slot.layers) emit(l, begin, dur, out, text); return; }
  if (slot.t === 'hold') {
    const last = out[out.length - 1];
    if (last) {
      last.dur = last.dur.add(dur);
      // the held note's box grows over the _ (on the same line)
      if (last.loc && slot.loc && !text.slice(last.loc[1], slot.loc[1]).includes('\n')) last.loc = [last.loc[0], slot.loc[1]];
    } else out.push({ rest: true, begin, dur });
    return;
  }
  if (slot.t === 'rest') { out.push({ rest: true, begin, dur }); return; }
  const notes = slot.t === 'chord' ? slot.notes : [slot];
  const tech = notes.find((n) => n.tech)?.tech;
  const slurId = notes.find((n) => n.slurId)?.slurId;
  out.push({ begin, dur, notes, slur: notes.some((n) => n.slur), ...(slurId ? { slurId } : {}), ...(tech ? { tech } : {}), ...(slot.loc ? { loc: [...slot.loc] } : {}) });
}

// main entry: text → { events, beats, warnings }; each note event has loc: [start, end), its place in text
// beats in a bar, for the warnings below; Morlam sets it with setcpm(132/3)
export const METER = { beats: 4 };

export function parseMelody(text, who = 'melody') {
  if (typeof text !== 'string') throw new MorlamError(`${who}: needs some notes in quotes`, { hint: "e.g. phin.play('1 2 3 5')", code: 'type' });
  const warnings = [];
  const clean = blankComments(text);
  const tokens = groupsAt(clean);
  // do re mi: say what to write instead of failing on a letter
  const sol = tokens.find(({ g }) => /^(do|re|mi|sol|la|ti|si)$/i.test(g));
  if (sol) throw new MorlamError(`${who}: "${sol.g}" is solfege, which Morlam does not read`, { hint: "write numbers: 1 2 3 4 5 are the five notes of the lai, from its home note up; or note names with an octave: do re mi is c4 d4 e4", where: { text }, code: 'notation' });
  const events = [];
  let beat = 0;
  for (const { g, at } of tokens) {
    // the group without spaces, and where each of its chars is in the text
    let compact = ''; const pos = []; let off = at;
    for (const c of g) { if (!/\s/.test(c)) { compact += c; for (let q = 0; q < c.length; q++) pos.push(off + q); } off += c.length; }
    const items = tokenizeGroup(compact, { who, beat: beat + 1, text, pos });
    const slots = slotsOf(items);
    if (!slots.length) continue;
    if (slots.length > 8) warnings.push(`beat ${beat + 1} "${g}" is split into ${slots.length} parts, which is very dense; missing a space?`);
    const d = new R(1, slots.length);
    slots.forEach((s, k) => emit(s, new R(beat).add(d.mul(new R(k))), d, events, clean));
    beat++;
  }
  if (!beat) throw new MorlamError(`${who}: there are no notes`, { hint: "e.g. '1 2 3 5'", code: 'empty' });
  if (beat % METER.beats !== 0) warnings.push(`${beat} beats is not a multiple of ${METER.beats}${METER.beats === 4 ? '' : ' (the beats in a bar)'}, so it will drift against the bars when it loops (add _ or ~ to fill)`);
  return { events: mergeRests(events), beats: beat, warnings };
}

function mergeRests(ev) {
  const out = [];
  for (const e of ev) {
    const last = out[out.length - 1];
    if (e.rest && last?.rest) last.dur = last.dur.add(e.dur);
    else out.push(e);
  }
  return out;
}

// parse a percussion rhythm: again one group = one beat, letters are strokes, UPPERCASE = accent
export function parseRhythm(text, strokes, who = 'rhythm') {
  if (typeof text !== 'string') throw new MorlamError(`${who}: needs a rhythm in quotes`, { hint: "e.g. kick.hit('x x x x')", code: 'type' });
  const valid = Object.keys(strokes);
  const tokens = groupsAt(blankComments(text));
  const events = [];
  let beat = 0;
  const parseSlots = (chars, ctxBeat, g, at) => {
    const out = []; let i = 0;
    const one = () => { const s = i, r = one0(); return r.sq || r.rest ? r : { ...r, loc: [at + s, at + i] }; };
    const one0 = () => {
      const c = chars[i++];
      if (c === '[') { const sub = []; while (i < chars.length && chars[i] !== ']') { if (/\s/.test(chars[i])) { i++; continue; } sub.push(one()); } i++; return { sq: sub }; }
      if (c === '~' || c === '_') return { rest: true }; // _ (Strudel's elongate) on a drum is the same as a rest
      if (c === '|' || c === '｜') throw new MorlamError(`${who}: "|" is not a bar line in Morlam (in Strudel | is a random choice)`, { where: { text }, hint: 'leave two spaces or start a new line between bars', code: 'rhythm' });
      if (c === '.' || c === '-' || WRONG[c]) throw new MorlamError(`${who}: beat ${ctxBeat} "${g}" has "${c}"; write "~" for a rest`, { where: { text }, hint: `in rhythms ~ is a rest, as in Strudel; to put two syllables in one beat write [tum pa] (${VERSION_NOTE})`, code: 'rhythm' });
      const key = c.toLowerCase();
      if (strokes[key]) return { stroke: key, accent: c !== key };
      // Strudel's own marks: say how Morlam writes the same thing
      const SAY = { '*': 'Morlam writes the hits of one beat side by side: xxxx is four in a beat', '!': 'to repeat, write the beat again: x x x x', '/': 'for a slower beat, give it more beats: x _ (hit and hold)', '<': 'one per bar goes in an action, e.g. .gain(\'<1 .5>\'); hits are written out', '@': 'to make a hit longer, hold it with _: x _ _', '?': 'for random hits use .sometimesBy(.5, \'rest\')', '(': "Strudel's euclid x(3,8) is not used here; write the hits out, two to a beat: x~ ~x ~~ x~ is x(3,8) in one bar", ',': 'to play two drums at once, put both in stack()' };
      if (SAY[c]) throw new MorlamError(`${who}: beat ${ctxBeat} "${g}" has "${c}"; that is a Strudel mark Morlam rhythms do not use`, { where: { text }, hint: SAY[c], code: 'rhythm' });
      throw new MorlamError(`${who}: beat ${ctxBeat} "${g}" has "${c}", which is not a stroke of this instrument`, { where: { text },
        hint: `This instrument has: ${valid.map((k) => `${k}${strokes[k].say ? ` or ${strokes[k].say[0]}` : ''} = ${strokes[k].en}`).join(', ')}; ~ is a rest; UPPERCASE = accent`, code: 'rhythm',
      });
    };
    while (i < chars.length) out.push(one());
    return out;
  };
  const put = (slot, begin, dur) => {
    if (slot.sq) { const d = dur.div(slot.sq.length); slot.sq.forEach((s, k) => put(s, begin.add(d.mul(new R(k))), d)); return; }
    if (slot.rest) { events.push({ rest: true, begin, dur }); return; }
    events.push({ begin, dur, stroke: slot.stroke, accent: slot.accent, ...(slot.loc ? { loc: slot.loc } : {}) });
  };
  // stroke syllables: ching, chap, tum, pa ... a whole group that is one syllable = one hit on this beat; [tum pa] splits the beat
  const sayMap = {};
  for (const [k, v] of Object.entries(strokes)) for (const w of v.say ?? []) { sayMap[w.toLowerCase()] = { stroke: k, accent: false }; sayMap[w.toUpperCase()] = { stroke: k, accent: true }; }
  const bySay = (g, at) => {
    const br = /^\[(.*)\]$/s.exec(g);
    if (!br && /-/.test(g) && g.split('-').every((p) => sayMap[p])) throw new MorlamError(`${who}: "${g}": to put two syllables in one beat write [${g.split('-').join(' ')}]`, { where: { text }, hint: `[ ] splits a beat, as in Strudel (${VERSION_NOTE})`, code: 'rhythm' });
    const parts = br ? br[1].trim().split(/\s+/) : [g];
    if (br && !/\s/.test(br[1])) return null; // [xt] letters: handled by parseSlots
    if (!parts.every((p) => p === '~' || sayMap[p])) {
      // a word that is not a syllable of this instrument (or mixed case) is an error, not a guess
      if (/[\p{L}\p{M}]{2,}/u.test(g) && ![...g].every((c) => '~[]'.includes(c) || strokes[c.toLowerCase()])) {
        const bad = parts.find((p) => p !== '~' && !sayMap[p]) ?? g;
        const all = Object.values(strokes).flatMap((v) => v.say ?? []);
        throw new MorlamError(`${who}: "${bad}" is not a stroke of this instrument`, { where: { text }, hint: `${didYouMean(bad.toLowerCase(), all) ? `Did you mean "${didYouMean(bad.toLowerCase(), all)}"? ` : ''}syllables: ${all.join(', ')} (lowercase, or UPPERCASE for an accent)`, code: 'rhythm' });
      }
      return null;
    }
    // where each syllable is: inside [ ] after the bracket, else the whole group
    const locs = []; if (br) { const re = /\S+/g; let m; while ((m = re.exec(br[1]))) locs.push([at + 1 + m.index, at + 1 + m.index + m[0].length]); } else locs.push([at, at + g.length]);
    return parts.map((p, k) => (p === '~' ? { rest: true } : { ...sayMap[p], loc: locs[k] }));
  };
  for (const { g, at } of tokens) {
    const slots = (g.length > 1 && bySay(g, at)) || parseSlots([...g], beat + 1, g, at);
    const d = new R(1, slots.length);
    slots.forEach((s, k) => put(s, new R(beat).add(d.mul(new R(k))), d));
    beat++;
  }
  if (!beat) throw new MorlamError(`${who}: the rhythm is empty`, { hint: "e.g. 'x x x x'", code: 'empty' });
  return { events: mergeRests(events), beats: beat, warnings: beat % METER.beats ? [`the rhythm has ${beat} beats, not a multiple of ${METER.beats}${METER.beats === 4 ? '' : ' (the beats in a bar)'}`] : [] };
}

// the notes of a melody as written, one per note or chord, in order (rests and _ left out): '1 2_ [3,5] 5-:slide' →
// ['1', '2', '[3,5]', '5-:slide'], a slur (35) is one; the studio uses it to put tapped rhythms on the same notes
export function noteTokens(text) {
  const t = String(text ?? '');
  const out = [];
  if (!t.trim()) return out;   // nothing written yet: no notes
  let slur = null;
  for (const e of parseMelody(t, 'melody').events) {
    if (e.rest || !e.loc) { slur = null; continue; }
    const raw = t.slice(e.loc[0], e.loc[1]).split(/[\s_]/)[0];
    // a chord [1,3] is one token; the [ ] of a group such as '[d4 c4]' are not part of the note
    const tok = /^\[[^\[\]]*,[^\[\]]*\]/.exec(raw)?.[0] ?? raw.replace(/[[\]()]/g, '');
    if (e.slurId && e.slurId === slur) out[out.length - 1] += tok;   // a slur is one syllable: (35)
    else out.push(e.slurId ? '(' + tok : tok);
    if (e.slurId && e.slurId !== slur) slur = e.slurId;
    else if (!e.slurId) slur = null;
  }
  return out.map((x) => (x.startsWith('(') ? x + ')' : x));
}

// marks.mjs — Morlam 1.0 writes notes with Strudel's marks; this turns code with the 0.6 marks into 1.0 and back.
// Used by tools/convert.mjs (files) and the studio (the convert command). Pure functions: text in, text out.
//   1+3+5 → [1,3,5]   5, → 5-   /3 → 3:slide   ^3 → 3:grace   3* → 3:shake   3! → 3:plain
import { maskCode } from './errors.mjs';
import { parseMelody } from './notation.mjs';

// ── 0.6 → 1.0 and back, for one melody text ──
const THAI = 'ดรมฟซลท';
const TECH_OLD = { slide: '/', grace: '^', shake: '*', plain: '!' };
// a 0.6 note at k: [/ or ^] number | Thai | note name, then its marks; returns { end, text } in 1.0 spelling, or null
function oldNote(s, k, inBrackets = false) {
  let j = k, pre = null, core, kind;
  if (s[j] === '/' || s[j] === '^') { pre = s[j]; j++; }
  if (/[1-9]/.test(s[j] ?? '')) { core = s[j]; kind = 'deg'; j++; }
  else if (THAI.includes(s[j] ?? '_')) { core = s[j]; kind = 'thai'; j++; }
  else if (/[a-g]/.test(s[j] ?? '')) { const m = /^([a-g])(#|b(?=-?\d))?(-?\d)?/.exec(s.slice(j)); core = m[0]; kind = 'abs'; j += m[0].length; }
  else return null;
  let marks = '', tech = null;
  for (; j < s.length; j++) {
    const c = s[j];
    if (c === '*') tech = 'shake'; else if (c === '!') tech = 'plain';
    else if (c === "'") marks += "'"; else if (c === ',' && !inBrackets) marks += '-'; else if (c === '#') marks += '#';
    else if (c === 'b' && kind !== 'abs') marks += 'b'; else break;
  }
  if (pre) tech = pre === '/' ? 'slide' : 'grace';
  return { end: j, text: core + marks + (tech ? ':' + tech : '') };
}
export function toV1(str) {
  // inside [ ] a , is always Strudel's "at the same time" ([1, 3, 5], [1 2, 5 _]): never the 0.6 octave mark
  let out = '', k = 0, depth = 0;
  while (k < str.length) {
    if (str[k] === '[') depth++; else if (str[k] === ']') depth = Math.max(0, depth - 1);
    // a chord already written the 1.0 way ([1,3,5]) is copied as it is, so converting twice changes nothing
    if (str[k] === '[') {
      const close = str.indexOf(']', k), inner = close > k ? str.slice(k + 1, close) : '';
      const parts = inner.split(',');
      if (parts.length > 1 && parts.every((p) => p && (NEW_NOTE.exec(p)?.[0] ?? '') === p)) { out += str.slice(k, close + 1); k = close + 1; depth--; continue; }
    }
    const n = oldNote(str, k, depth > 0);
    if (!n) { out += str[k++]; continue; }
    const chord = [n.text]; let j = n.end;
    while (str[j] === '+') { const m = oldNote(str, j + 1, depth > 0); if (!m) break; chord.push(m.text); j = m.end; }
    out += chord.length > 1 ? `[${chord.join(',')}]` : n.text; k = j;
  }
  return out;
}
const NEW_NOTE = /^(?:[1-9]|[ดรมฟซลท]|[a-g](?:#|b(?=-?\d))?(?:-?\d)?)(?:['#\-]|b(?![a-g]))*(?::(?:slide|grace|shake|plain))?/;
function newNoteBack(t) {
  const m = /^(.*?)(?::(slide|grace|shake|plain))?$/.exec(t);
  let core = m[1];
  const abs = /^[a-g]/.test(core);
  const head = abs ? /^[a-g](?:#|b(?=-?\d))?(?:-?\d)?/.exec(core)[0] : core[0];
  core = head + core.slice(head.length).replace(/-/g, ',');
  if (!m[2]) return core;
  return m[2] === 'slide' || m[2] === 'grace' ? TECH_OLD[m[2]] + core : core + TECH_OLD[m[2]];
}
export function fromV1(str) {
  // [1,3,5] with one note on each side of the commas → 1+3+5
  let s = str.replace(/\[([^\[\]\s]+)\]/g, (all, inner) => {
    const parts = inner.split(',');
    return parts.length > 1 && parts.every((p) => (NEW_NOTE.exec(p)?.[0] ?? '') === p) ? parts.join('+') : all;
  });
  let out = '', k = 0;
  while (k < s.length) {
    const m = (k === 0 || !/[\w']/.test(s[k - 1]) || /[\])_~+(\[]/.test(s[k - 1]) || /[0-9ดรมฟซลท'#:\-]/.test(s[k - 1]) || /:(?:slide|grace|shake|plain)$/.test(s.slice(0, k))) ? NEW_NOTE.exec(s.slice(k)) : null;
    if (m && m[0]) { out += newNoteBack(m[0]); k += m[0].length; } else out += s[k++];
  }
  return out;
}

// is this text a melody in 0.6 marks that 1.0 spells differently?
const MEL = /^[0-9a-g\u0E00-\u0E7F#',+()[\]/^*!_~]+$/u;
// already in 1.0 marks (5-, 3:slide, [1,3]): never converted twice
const isNew = (body) => /[0-9ดรมฟซลท'#]-|:(?:slide|grace|shake|plain)\b|\[[^\]+]*,[^\]+]*\]/.test(body);
// a list of numbers such as '57,62' (a test's expected notes), not a melody
const isList = (body) => /^\s*\d+(?:,\d+)+\s*$/.test(body) && /\d\d/.test(body);
const needsV1 = (body) => { const g = body.split(/\s+/).filter(Boolean); return g.length > 0 && !isNew(body) && !isList(body) && g.every((x) => MEL.test(x)) && /[0-9\u0E00-\u0E7F]/u.test(body) && /[,+/^*!]/.test(body) && toV1(body) !== body; };
const isV1 = (body) => { const g = body.split(/\s+/).filter(Boolean); return g.length > 0 && g.every((x) => /^[0-9a-g\u0E00-\u0E7F#'\-()[\],_~:a-z]+$/u.test(x)) && /[0-9\u0E00-\u0E7F]/u.test(body) && fromV1(body) !== body; };
// strings that are Strudel's own patterns, rhythms or names, never Morlam notes
// a string given to a Strudel or Morlam method other than .play() / .drone() (.up('0 12*2'), .ply('2!3')) is not a melody
const NOT_NOTES = /(?:[=!]==?\s*|\.(?!play\b|drone\b)[A-Za-z_$][\w$]*\s*\(\s*(?:[^()]*,\s*)?|\b(?:note|n|s|sound|m|mini|gain|velocity|pan|fast|slow|hit|groove|bank|struct|mask|euclid|lpf|hpf|room|delay|style|section|tune|lai|scale|samples|setcps|setcpm|slider|bright|indoor|outdoor|fadeIn|fadeOut|fade|print|help|p|seg|segment|chord|voicing|arp)\s*\(\s*(?:[^()]*,\s*)?|\b[A-Za-z_$][\w$]*\s*:\s*)$/;
const NOTES = /(?:\.(?:play|drone)\s*\(\s*|\bsing\s*\((?:[^()]|\([^()]*\))*,\s*)$/;

// walk JavaScript / Morlam source: convert the strings that are notes, skip comments
// text that already plays in 1.0 is 1.0 code: it is never converted ('[1, 3, 5]', '[1 2, 5 _]')
const playsIn1 = (body) => { try { parseMelody(body, 'check'); return true; } catch { return false; } };
export function convertSource(src, way = 'v1') {
  const changes = [];
  const { code, spans } = maskCode(src);
  let out = '', last = 0;
  for (const [a, b] of spans) {
    const q = src[a], closed = src[b - 1] === q && b - a > 1, body = src.slice(a + 1, closed ? b - 1 : b);
    if (q === '`' && body.includes('${')) continue;
    let conv = body, direct = false;
    if (q === '`' && /\w\(/.test(body)) conv = convertSource(body, way).out;   // example code kept in a ` text (lessons)
    else {
      const before = code.slice(Math.max(0, a - 120), a);
      direct = NOTES.test(before);
      const ok = way === 'v1' ? needsV1(body) : isV1(body);
      // a string that is not written straight into play() / sing() must look like a melody, not like arithmetic ('3/4', '2*3')
      const looks = direct || body.trim().split(/\s+/).length >= 2 || !/\d[/*!]\d/.test(body);
      // kept in a name: where the name is used says what it is. const pat = '1*2 3/2' for .struct(pat) is Strudel's, for phin.play(pat) it is a melody
      const kept = !direct && way === 'v1' ? /(?<![\w$.])([\w$]+)\s*=\s*$/.exec(before)?.[1] : null;
      const uses = kept ? [...code.matchAll(new RegExp(`(?<![\\w$.])${kept.replace(/\$/g, '\\$')}(?![\\w$])`, 'g'))].map((m) => code.slice(Math.max(0, m.index - 120), m.index)).filter((t, i, all) => t !== before && !/\b(?:const|let|var)\s+(?:[^=;\n]*,\s*)?$/.test(t)) : [];
      if (uses.length && uses.every((t) => NOT_NOTES.test(t))) continue;
      if (uses.length && uses.every((t) => NOTES.test(t))) direct = true;
      if (ok && looks && (direct || !NOT_NOTES.test(before)) && (way !== 'v1' || !playsIn1(body))) conv = way === 'v1' ? toV1(body) : fromV1(body);
    }
    if (conv !== body) { changes.push({ line: src.slice(0, a).split('\n').length, from: body, to: conv, direct }); out += src.slice(last, a + 1) + conv; last = closed ? b - 1 : b; }
  }
  return { out: out + src.slice(last), changes };
}

// a Markdown file: the code in ``` blocks, and inline code that calls play( sing( drone(
export function convertMarkdown(md, way = 'v1') {
  const changes = [];
  const fix = (codeText, at) => { const r = convertSource(codeText, way); for (const c of r.changes) changes.push({ ...c, line: md.slice(0, at).split('\n').length + c.line - 1 }); return r.out; };
  const out = md.replace(/```([^\n]*)\n([\s\S]*?)```|`([^`\n]+)`/g, (all, lang, block, inline, at) => {
    if (block != null) return '```' + lang + '\n' + fix(block, at + lang.length + 4) + '```';
    return /\b(play|sing|drone)\s*\(/.test(inline) ? '`' + fix(inline, at) + '`' : all;
  });
  return { out, changes };
}


// for names.mjs (the studio's convert command): convertMarks(code) → { text, changes: [{ line, from, to }] }, usesOldMarks(code) → true / false
export function convertMarks(text) { const r = convertSource(String(text)); return { text: r.out, changes: r.changes.map(({ line, from, to, direct }) => ({ line, from, to, direct })) }; }   // direct: false = a string not written straight into play() / sing(); worth a look
export const usesOldMarks = (text) => /[,+/^*!]/.test(String(text)) && convertSource(String(text)).changes.length > 0;

// convert.mjs — updates Morlam code to the marks of the current version, and back.
//   node tools/convert.mjs file.morlam [more files…]        rewrites the files in place and lists every change
//   node tools/convert.mjs --dry file.morlam                only lists the changes
//   node tools/convert.mjs --back file.morlam               turns 1.0 marks back into the 0.6 ones (the way back)
//   node tools/convert.mjs --from 0.3 file.morlam           code written before 0.4 (the step below, then run again)
//   node tools/convert.mjs --names file.morlam              1.0.0-beta.1 names to Strudel's: tempo(132) → setcpm(132/4), band() → stack(),
//                                                           .soft() → .gain(.5), .bright(.4) → .lpf(1029), .room(.3) → .room(.3).size(.6)
//                                                           (the size only where it was on an instrument: the code is run once to see). Same sound
// .md files: only the code inside ``` blocks and `inline` code that calls play( / sing( / drone( is changed.
//
// 0.6 → 1.0: Strudel's marks mean what they mean in Strudel (only inside notes: .play('…'), .drone('…'), sing(…, '…')
// and the melodies kept in names or in the tune library):
//   1+3+5   →  [1,3,5]    a chord: in Strudel , plays things together
//   5,      →  5-         one octave down (1' is still one octave up)
//   /3  ^3  →  3:slide  3:grace     in Strudel / is slower
//   3*  3!  →  3:shake  3:plain     in Strudel * is faster and ! repeats
//   ( ) slur stays: Strudel has no slur, and Morlam stops at ( , ) (Strudel's euclid) inside notes
// before 0.4 (--from 0.3):  - hold → _,  . rest → ~,  | bar line → two spaces,  tum-pa → [tum pa]
import fs from 'node:fs';
import { INSTRUMENTS } from '../src/instruments.mjs';
import { maskCode } from '../src/errors.mjs';

import { toV1, fromV1, convertSource, convertMarkdown } from '../src/marks.mjs';
import { convertNames, roomsOnParts } from '../src/names.mjs';
import { runMorlam } from '../src/node-run.mjs';
export { toV1, fromV1, convertSource, convertMarkdown };

// --names: one piece of code, with the room sizes found by running it
export function convertNamesRun(src) { const hits = roomsOnParts(src, runMorlam); return { ...convertNames(src, { roomAt: (k) => !!hits?.has(k) }), ran: hits != null }; }
export function convertNamesMarkdown(md) {
  const changes = [];
  const out = md.replace(/```([^\n]*)\n([\s\S]*?)```|`([^`\n]+)`/g, (all, lang, block, inline, at) => {
    const code = block ?? inline, r = block != null ? convertNamesRun(code) : convertNames(code, { roomAt: () => false });
    for (const c of r.changes) changes.push({ ...c, line: md.slice(0, at).split('\n').length + c.line - (block != null ? 0 : 1) });
    if (block != null && !r.ran && /\.room\s*\(/.test(code)) changes.push({ line: md.slice(0, at).split('\n').length, from: '.room(', to: null, what: 'this block does not run on its own: add .size(.6) by hand after an instrument\'s .room()' });
    return block != null ? '```' + lang + '\n' + r.out + '```' : '`' + r.out + '`';
  });
  return { out, changes };
}

// ── before 0.4 (kept for very old files) ──
const SYL = new Set(Object.values(INSTRUMENTS).flatMap((d) => Object.values(d.strokes ?? {}).flatMap((s) => s.say ?? [])).flatMap((w) => [w.toLowerCase(), w.toUpperCase()]));
const MEL03 = /^[0-9a-g\u0E00-\u0E7F#',+()[\]/^*!.\-_~|\\]+$/u;
const RHY = /^[xXoOtTgG.\-_~[\]|]+$/;
const isSylGroup = (g) => g.split(/[-.]/).every((p) => p === '' || SYL.has(p)) && /[a-zA-Z]{2}/.test(g);
const groupOk = (g) => g === '|' || MEL03.test(g) || RHY.test(g) || isSylGroup(g);
export function convertNotation03(str) {
  if (str.includes('${') || str.trim().length < 2 || /^\d+(\.\d+)+$/.test(str.trim()) || /\be\.g\./.test(str)) return str;
  const groups = str.split(/\s+/).filter(Boolean);
  if (!groups.length || !groups.every(groupOk) || !/[-.|]/.test(str)) return str;
  let out = str.replace(/(^|\s)\|(?=\s|$)/g, '$1 ').replace(/\|/g, '');
  out = out.replace(/\S+/g, (g) => {
    if (isSylGroup(g) && /[-.]/.test(g)) {
      const parts = g.split(/([-.])/).filter((p) => p !== '-' && p !== '');
      return parts.length > 1 ? `[${parts.map((p) => (p === '.' ? '~' : p)).join(' ')}]` : parts[0];
    }
    return g.replace(/([a-g](?:#|b)?)-(\d)/g, '$1\u0000$2').replace(/-/g, '_').replace(/\./g, '~').replace(/\u0000/g, '-');
  });
  return out.replace(/ {3,}/g, '  ').replace(/\s+$/, (m) => (str.match(/\s+$/) ? m : ''));
}
function convertSource03(src) {
  const changes = [], { spans } = maskCode(src);
  let out = '', last = 0;
  for (const [a, b] of spans) {
    const q = src[a], closed = src[b - 1] === q && b - a > 1, body = src.slice(a + 1, closed ? b - 1 : b);
    const conv = q === '`' && /\w\(/.test(body) && !body.includes('${') ? convertSource03(body).out : convertNotation03(body);
    if (conv !== body) { changes.push({ line: src.slice(0, a).split('\n').length, from: body, to: conv, direct: true }); out += src.slice(last, a + 1) + conv; last = closed ? b - 1 : b; }
  }
  return { out: out + src.slice(last), changes };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry'), back = args.includes('--back'), names = args.includes('--names');
  const from = args.includes('--from') ? args[args.indexOf('--from') + 1] : '0.6';
  const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--from');
  if (!files.length) { console.log('usage: node tools/convert.mjs [--dry] [--back] [--from 0.3] [--names] file.morlam …'); process.exit(1); }
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    // a file already in 1.0 marks: 0.3's - meant "hold", 1.0's - means "one octave down", so --from 0.3 would change its notes
    if (from === '0.3' && /:(?:slide|grace|shake|plain)\b|\[[^\]\s+]*,[^\]\s+]*\]/.test(src)) { console.log(`${f}: already uses Morlam 1.0 marks (3:slide, [1,3]); --from 0.3 is only for code written before 0.4. Not changed.`); continue; }
    if (from === '0.3' && /[0-9ดรมฟซลท'#]-/.test(src)) console.log(`${f}: note: --from 0.3 reads "5-" as 0.3's hold (5 _). In Morlam 1.0 "5-" is 5 one octave down; if this file is 1.0, do not use --from 0.3.`);
    if (names) {
      const r = f.endsWith('.md') ? convertNamesMarkdown(src) : convertNamesRun(src);
      if (!f.endsWith('.md') && !r.ran && /\.room\s*\(/.test(src)) console.log(`${f}: the code does not run, so .room() got no .size(.6): add it by hand after an instrument's .room()`);
      for (const ch of r.changes) console.log(ch.to == null ? `${f}:${ch.line}  ${ch.what}  '${ch.from}'` : `${f}:${ch.line}  '${ch.from}'  →  '${ch.to}'`);
      if (!dry && r.out !== src) fs.writeFileSync(f, r.out);
      continue;
    }
    const { out, changes } = from === '0.3' ? convertSource03(src) : f.endsWith('.md') ? convertMarkdown(src, back ? 'v0.6' : 'v1') : convertSource(src, back ? 'v0.6' : 'v1');
    for (const ch of changes) console.log(`${f}:${ch.line}${ch.direct ? '' : ' (check: not written straight into play/sing)'}  '${ch.from}'  →  '${ch.to}'`);
    if (!dry && changes.length) fs.writeFileSync(f, out);
  }
}

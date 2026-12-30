// node test/voice/suite.mjs [--core]
//   checks the core timing of every case in cases.mjs (no audio needed; also run by npm test), then writes
//   test/voice/out/requests.json for check.py, which renders the lines and checks the audio.
import fs from 'node:fs';
import { runMorlam } from '../../src/node-run.mjs';
import { CASES } from './cases.mjs';
const coreOnly = process.argv.includes('--core');
const out = new URL('./out/', import.meta.url).pathname;
const reqs = [];
let bad = 0;
const near = (a, b) => Math.abs(a - b) < 1e-6;
for (const c of CASES) {
  const r = runMorlam(`setcpm(${c.bpm}/4)\nlai('yai')\n${c.code}`);
  if (!r.ok) { console.log(`✗ ${c.name}: ${r.error}`); bad++; continue; }
  const pat = r.pattern, spb = 60 / c.bpm, fails = [];
  if (!pat._sung && c.stack) {
    // .harmony() / .double(): a stack of sung lines; every line's vowel must land on the same beats as the main line
    const haps = pat.queryArc(0, 64).filter((x) => x.hasOnset() && x.value.sing);
    const seen = new Map(); for (const h of haps) if (!seen.has(h.value.sing.key)) seen.set(h.value.sing.key, h);
    const lines = [...seen.values()], fails = [];
    if (lines.length < 2) fails.push(`only ${lines.length} sung line(s); expected the main line and the extra voice`);
    const starts = lines.map((h) => h.whole.begin.valueOf() * 4 * spb + h.value.sing.lead - h.value.begin * h.value.sing.total);
    if (starts.some((s) => Math.abs(s - starts[0]) > 1e-6)) fails.push(`first vowels at ${starts.map((s) => s.toFixed(3)).join(', ')} s: not together`);
    const durs = lines.map((h) => h.value.sing.notes.map((n) => n.dur).join(','));
    if (durs.some((d) => d !== durs[0])) fails.push('the extra voice has different note lengths');
    for (const h of lines) reqs.push({ ...h.value.sing, case: c.name });
    bad += fails.length > 0;
    console.log(`${fails.length ? '✗' : '✓'} ${c.name} (${c.bpm} BPM): ${lines.length} voices, midi ${lines.map((h) => h.value.sing.notes.filter((n) => n.text && n.text !== '-').map((n) => n.midi).join(' ')).join(' / ')}, gain ${lines.map((h) => +(h.value.gain ?? 1).toFixed(2)).join(' / ')}${fails.map((f) => `\n    ✗ ${f}`).join('')}`);
    continue;
  }
  if (!pat._sung) { console.log(`✗ ${c.name}: not a sung pattern`); bad++; continue; }
  // where a cut of the rendered line puts the vowel of a syllable: event start + (lead + time in line) - begin·total
  const cycBeats = pat._beats;
  for (const l of pat._lines) {
    const vowelOf = (x) => x.whole.begin.valueOf() * 4 * spb + l.render.lead - x.value.begin * l.total;
    const hs = pat.queryArc(-1, cycBeats / 4 + 1).filter((x) => x.hasOnset() && x.value.s === l.name);
    const h = hs.sort((a, b) => Math.abs(vowelOf(a) - l.beat0 * spb) - Math.abs(vowelOf(b) - l.beat0 * spb))[0];
    if (!h) { fails.push(`line "${l.text}" has no event`); continue; }
    const vowel = vowelOf(h);
    if (!near(vowel, l.beat0 * spb)) fails.push(`line "${l.text}": first vowel at ${(vowel / spb).toFixed(3)} beats, should be ${l.beat0}`);
    if (h.value.begin * l.total < 0) fails.push(`line "${l.text}": begin before the audio`);
    let t = 0;
    for (const n of l.render.notes) t += n.dur;
    if (!near(l.render.lead + t + l.render.tail, l.total) && Math.abs(l.render.lead + t + l.render.tail - l.total) > 1e-3) fails.push(`line "${l.text}": notes add up to ${t}, total ${l.total}`);
  }
  // .syllables(): every syllable's vowel on its own note
  const sylHaps = pat.syllables().queryArc(-1, cycBeats / 4 + 1).filter((x) => x.hasOnset());
  for (const l of pat._lines) for (const y of l.syls) {
    const h = sylHaps.find((x) => x.value.s === l.name && near(x.whole.begin.valueOf() * 4, y.beat0 - y.preBeats));
    if (!h) { fails.push(`syllable "${y.text}" has no event`); continue; }
    const vowel = h.whole.begin.valueOf() * 4 * spb + (l.render.lead + (y.beat0 - l.beat0) * spb) - h.value.begin * l.total;
    if (!near(vowel, y.beat0 * spb)) fails.push(`syllable "${y.text}": vowel at ${(vowel / spb).toFixed(3)} beats, should be ${y.beat0}`);
    if (h.value.end <= h.value.begin) fails.push(`syllable "${y.text}": empty cut`);
  }
  for (const l of pat._lines) reqs.push({ ...l.render, case: c.name });
  bad += fails.length > 0;
  console.log(`${fails.length ? '✗' : '✓'} ${c.name} (${c.bpm} BPM): ${pat._lines.map((l) => l.syls.map((y) => y.text).join(' ')).join(' / ')}${fails.map((f) => `\n    ✗ ${f}`).join('')}`);
  if (!coreOnly) for (const w of r.warnings) console.log(`   ⚠ ${w}`);
}
if (!coreOnly) {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(out + 'requests.json', JSON.stringify(reqs, null, 1));
  console.log(`${reqs.length} lines → ${out}requests.json`);
}
console.log(bad ? `voice core: ${bad} case(s) fail` : `voice core: all ${CASES.length} cases on the beat`);
process.exit(bad ? 1 : 0);

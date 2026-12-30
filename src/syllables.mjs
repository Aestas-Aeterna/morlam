// syllables.mjs — English words → syllables (count, stress, spelling), for sing()
//
// A rule-based guess, corrected by a list built from the CMU Pronouncing Dictionary (tools/build-syllables.mjs) for every
// word where the guess is wrong. So "after" gives 2 syllables (af·ter) without typing a-fter; a hyphen still overrides.

import { SYLLABLE_FIXES } from './data/syllable-fixes.mjs';

// short words that are usually unstressed in a sung line
export const FUNCTION_WORDS = new Set(('a an the and or but if of to in on at by for from with as is am are was were be been ' +
  'i me my you your he him his she her it its we us our they them their this that these those do does did ' +
  'have has had will would can could shall should may might must not no so than then there here what when who how ' +
  "i'm you're we're they're it's i'll you'll we'll don't can't won't").split(' '));

const VOWELS = /[aeiouy]+/g;

// the rule-based guess: count vowel groups, then the usual English corrections
export function guessCount(w) {
  w = w.toLowerCase().replace(/[^a-z']/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  let s = w.replace(/'/g, '');
  s = s.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, (m) => m.slice(0, 1)); // silent final e / es / ed
  s = s.replace(/^y/, '');
  const n = (s.match(VOWELS) || []).length;
  let extra = 0;
  if (/[^aeiouy]le$/.test(w)) extra++;                // ta-ble
  if (/(ia|io|eo|ua|uo)/.test(w) && !/(tion|sion|cious|tious|ious)/.test(w)) extra++; // li-on, vi-a
  return Math.max(1, n + extra);
}

export function guessStress(w, n) {
  if (n === 1) return FUNCTION_WORDS.has(w.toLowerCase()) ? '0' : '1';
  return '1' + '0'.repeat(n - 1);
}

// split the spelling into n parts at vowel groups (for display and for the singer's text): af·ter, ci·ty, a·live
export function splitSpelling(w, n) {
  if (n <= 1) return [w];
  let groups = [];
  const re = /[aeiouy]+/gi;
  let m;
  while ((m = re.exec(w))) groups.push([m.index, m.index + m[0].length]);
  if (groups.length && groups[0][0] === 0 && /^y/i.test(w) && groups.length > n) groups.shift(); // y- at the start is a consonant
  // a silent final e (a-live, be-lieve, ti-me) or -es / -ed does not make a syllable of its own
  const last = groups[groups.length - 1];
  if (groups.length > n && last && /e$/i.test(w.slice(last[0], last[1])) && /^(e|es|ed)$/i.test(w.slice(last[0])) && last[1] - last[0] === 1) groups.pop();
  // still too many: join the two groups closest together (li-on stays, but "ea" in heav-en is already one group)
  while (groups.length > n) {
    let k = 0, gap = Infinity;
    for (let i = 0; i < groups.length - 1; i++) { const g = groups[i + 1][0] - groups[i][1]; if (g < gap) { gap = g; k = i; } }
    groups.splice(k, 2, [groups[k][0], groups[k + 1][1]]);
  }
  // too few: split the longest vowel group (h-our → ho·ur, li-on)
  while (groups.length < n) {
    let k = -1, len = 1;
    groups.forEach(([a, b], i) => { if (b - a > len) { len = b - a; k = i; } });
    if (k < 0) break;
    const [a, b] = groups[k];
    const mid = a + Math.ceil((b - a) / 2) - (b - a > 2 ? 1 : 0);
    groups.splice(k, 1, [a, mid], [mid, b]);
  }
  if (groups.length < n) { // no vowels to split: cut evenly
    const out = [];
    for (let k = 0; k < n; k++) out.push(w.slice(Math.round((k * w.length) / n), Math.round(((k + 1) * w.length) / n)));
    return out;
  }
  // cut between vowel groups, giving one consonant to the next syllable (af-ter, ci-ty, mor-ning)
  const out = [];
  let p = 0;
  for (let k = 0; k < n - 1; k++) {
    const endV = groups[k][1], nextV = groups[k + 1][0];
    const c = nextV - endV <= 1 ? endV : nextV - 1;
    out.push(w.slice(p, c)); p = c;
  }
  out.push(w.slice(p));
  return out;
}

// word → { syls: ['af', 'ter'], stress: '10', known: true }
export function syllablesOf(word) {
  const clean = word.toLowerCase().replace(/[^a-z']/g, '');
  const fix = SYLLABLE_FIXES[clean];
  const n = fix ? +fix[0] : guessCount(clean);
  const stress = fix && fix.length > 1 ? fix.slice(1) : guessStress(clean, n);
  return { syls: splitSpelling(word, n), stress, n };
}

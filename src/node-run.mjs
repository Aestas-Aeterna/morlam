// Run Morlam code in Node (silently): used by the morlam check / morlam code commands
import * as core from '@strudel/core';
import * as mini from '@strudel/mini';
import * as tonal from '@strudel/tonal';   // .scale() .voicing() .transpose(), as in the studio
import * as tr from '@strudel/transpiler';
import fs from 'node:fs';
import { createMorlam } from './morlam.mjs';
import { wrapMini, preprocess, runLabelled, lint, afterLines } from './glue.mjs';

let S = null;
function strudel(synthsFile) {
  if (S) return S;
  mini.miniAllStrings?.();
  S = { ...core, ...mini, ...tonal };
  if (synthsFile && fs.existsSync(synthsFile)) {
    const names = Object.keys(S).filter((k) => /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u.test(k));
    new Function(...names, fs.readFileSync(synthsFile, 'utf8'))(...names.map((k) => S[k]));
  }
  return S;
}

export function runMorlam(src, { synthsFile, onRoom } = {}) {
  const S = strudel(synthsFile);
  const prints = [], warnings = [];
  try { for (const w of lint(src)) warnings.push(w.text); } catch (e) { /* lint never blocks running */ }
  const M = createMorlam(S, { onPrint: (x) => prints.push(x), onWarning: (w) => warnings.push(w), onRoom });
  // samples() loads audio files in the studio; in Node (morlam check) there is no audio, so it only remembers the names
  const loaded = [];
  const samples = (map) => { if (map && typeof map === 'object') loaded.push(...Object.keys(map)); return Promise.resolve(); };
  // Strudel's tempo calls setcpm() and setcps() are Morlam's (they also set the beats in a bar), as in the studio
  const after = afterLines(), nothing = (f) => (x) => { f(x); return S.silence; };
  const scope = { ...S, samples, ...M, ...M.__run.names, all: nothing(after.all), each: nothing(after.each), m: wrapMini(S, S.m) };
  const names = Object.keys(scope).filter((k) => /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u.test(k));
  try {
    // top-level `await samples(…)` works in the studio (Strudel's evaluate is async); here the code runs synchronously
    const src2 = src.replace(/(^|[^\w.$])await\s+(?=samples\s*\()/g, '$1');
    const out = tr.transpiler(preprocess(src2), { wrapAsync: false, addReturn: true, emitMiniLocations: true }).output.replace(/\bawait\s+(?=samples\s*\()/g, '');
    const pattern = runLabelled(S, () => new Function(...names, '{' + out + '}')(...names.map((k) => scope[k])), after);
    if (/\.fade(In|Out)\b/.test(src) && pattern) warnings.push(...M.looseFades(pattern.queryArc(0, 32)));
    return { ok: true, pattern, M, prints, warnings, explain: () => M.explain(pattern), code: () => M.code(pattern) };
  } catch (e) {
    if (process.env.MORLAM_RAW) console.error("RAW:", e?.message);
    return { ok: false, error: M.explainError(e, src), M, prints, warnings };
  }
}

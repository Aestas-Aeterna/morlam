// 等價性測試: Morlam 程式 vs. code() 轉寫出來的純 Strudel 程式, 在 Strudel 裡查詢 45  bars, 逐 events比對
import { S } from './setup.mjs';
import * as tr from '@strudel/transpiler';
import fs from 'node:fs';
import { createMorlam } from '../src/morlam.mjs';
import { wrapMini, preprocess } from '../src/glue.mjs';
import { LESSONS } from '../src/lessons.mjs';
const M = createMorlam(S, { onPrint: () => {} });
const scope = { ...S, ...M, m: wrapMini(S, S.m) };
const names = Object.keys(scope).filter((k) => /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u.test(k));
const run = (src) => new Function(...names, '{' + tr.transpiler(preprocess(src), { wrapAsync: false, addReturn: true, emitMiniLocations: false }).output + '}')(...names.map((k) => scope[k]));
const sig = (pat, n) => pat.queryArc(0, n).filter((h) => h.hasOnset()).map((h) => {
  const v = h.value;
  return [h.whole.begin.valueOf().toFixed(6), v.s, typeof v.note === 'string' ? S.noteToMidi(v.note) : +(+v.note).toFixed(3), +(v.velocity ?? 1).toFixed(3), +(v.gain ?? 1).toFixed(3)].join('|');
}).sort();
const progs = [['examples/lai-nok-sai.morlam.js', fs.readFileSync(new URL('../examples/lai-nok-sai.morlam.js', import.meta.url), 'utf8'), 45], ...LESSONS.map((l) => [l.title, l.code, 8])];
let fail = 0;
for (const [name, src, n] of progs) {
  try {
    const a = run(src);
    const strudelSrc = M.code(a).replace(/^setcpm.*$/m, '');
    if (/copy it from your own code|function|=>/.test(strudelSrc.replace(/\(h\) => h\.whole\.begin < 1/g, '').replace(/x => x\./g, '').replace(/\(\) =>/g, ''))) { console.log(`－ ${name}: has a custom function, skipped`); continue; }
    const b = run(strudelSrc);
    const A = sig(a, n), B = sig(b, n);
    const same = A.length === B.length && A.every((x, i) => x === B[i]);
    if (!same) { fail++; const i = A.findIndex((x, i) => x !== B[i]); console.log(`✗ ${name}: ${A.length} vs ${B.length}  events；第一個差異\n   Morlam ${A[i]}\n   Strudel ${B[i]}`); }
    else console.log(`✓ ${name}: ${A.length}  events identical`);
  } catch (e) { fail++; console.log(`✗ ${name}：${e.message}`); }
}
process.exit(fail ? 1 : 0);

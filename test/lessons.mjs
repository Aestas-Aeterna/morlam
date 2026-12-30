// 實際執行每一課的程式碼 (經過 Strudel 轉譯器, 和瀏覽器一樣), 檢查都能產生聲音事件
import { S } from './setup.mjs';
import * as tr from '@strudel/transpiler';
import { createMorlam } from '../src/morlam.mjs';
import { wrapMini, preprocess } from '../src/glue.mjs';
import { LESSONS } from '../src/lessons.mjs';
const printed = [];
const M = createMorlam(S, { onPrint: (t) => printed.push(t) });
const scope = { ...S, ...M, m: wrapMini(S, S.m) };
const names = Object.keys(scope).filter((k) => /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u.test(k));
let fail = 0;
for (const L of LESSONS) {
  try {
    const out = tr.transpiler(preprocess(L.code), { wrapAsync: false, addReturn: true, emitMiniLocations: true }).output;
    const pat = new Function(...names, '{' + out + '}')(...names.map((k) => scope[k]));
    const haps = pat.queryArc(0, 8).filter((h) => h.hasOnset());
    const ex = M.explain(pat);
    if (!haps.length) throw new Error('no sound events');
    console.log(`✓ ${L.title}: 8  bars ${haps.length}  events`);
  } catch (e) { fail++; console.log(`✗ ${L.title}：${M.explainError(e)}`); }
}
console.log(printed.length ? `print() output ${printed.length}  blocks` : '');
process.exit(fail ? 1 : 0);

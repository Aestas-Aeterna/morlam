// 執行 examples/ 裡的每個 Morlam 程式, 印出 explain(), 並比較與純 Strudel 版的行數
import { S } from './setup.mjs';
import * as tr from '@strudel/transpiler';
import fs from 'node:fs';
import { createMorlam } from '../src/morlam.mjs';
import { wrapMini, preprocess } from '../src/glue.mjs';
const M = createMorlam(S);
const scope = { ...S, ...M, m: wrapMini(S, S.m) };
const names = Object.keys(scope).filter((k) => /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u.test(k));
let fail = 0;
for (const f of fs.readdirSync(new URL('../examples/', import.meta.url)).filter((f) => f.endsWith('.morlam.js'))) {
  const src = fs.readFileSync(new URL('../examples/' + f, import.meta.url), 'utf8');
  try {
    const out = tr.transpiler(preprocess(src), { wrapAsync: false, addReturn: true, emitMiniLocations: true }).output;
    const pat = new Function(...names, '{' + out + '}')(...names.map((k) => scope[k]));
    const n = pat.queryArc(0, 45).filter((h) => h.hasOnset()).length;
    console.log(`✓ ${f}: 45  bars ${n}  events, ${src.split('\n').filter((l) => l.trim() && !l.trim().startsWith('//')).length}  lines of code (no comments)`);
    if (process.argv.includes('-v')) { console.log(M.explain(pat)); fs.writeFileSync(new URL('../examples/' + f.replace('.morlam.js', '.strudel.js'), import.meta.url), M.code(pat) + '\n'); }
  } catch (e) { fail++; console.log(`✗ ${f}：${M.explainError(e)}`); console.log(e.stack); }
}
process.exit(fail ? 1 : 0);

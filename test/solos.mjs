// 執行 examples/solos/ 裡每個 .morlam 檔: 要能執行、有聲音, 而且不能有任何警告
import { S } from './setup.mjs';
import * as tr from '@strudel/transpiler';
import fs from 'node:fs';
import { createMorlam } from '../src/morlam.mjs';
import { wrapMini, preprocess } from '../src/glue.mjs';
const dir = new URL('../examples/solos/', import.meta.url);
let fail = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.morlam')).sort()) {
  const M = createMorlam(S);
  const scope = { ...S, ...M, m: wrapMini(S, S.m) };
  const names = Object.keys(scope).filter((k) => /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u.test(k));
  const src = fs.readFileSync(new URL(f, dir), 'utf8');
  try {
    const out = tr.transpiler(preprocess(src), { wrapAsync: false, addReturn: true, emitMiniLocations: true }).output;
    const pat = new Function(...names, '{' + out + '}')(...names.map((k) => scope[k]));
    const n = pat.queryArc(0, 16).filter((h) => h.hasOnset()).length;
    const ex = M.explain(pat);
    const warns = ex.split('\n').filter((l) => l.includes('⚠'));
    const ok = n > 0 && !warns.length;
    if (!ok) fail++;
    console.log(`${ok ? '✓' : '✗'} ${f}: ${src.split('\n')[0].replace('// ', '')}, 16  bars ${n}  events${warns.length ? '\n   ' + warns.join('\n   ') : ''}`);
    if (process.argv.includes('-v')) console.log(ex);
  } catch (e) { fail++; console.log(`✗ ${f}：${M.explainError(e)}`); }
}
process.exit(fail ? 1 : 0);

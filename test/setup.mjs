// 測試環境: @strudel/core + mini + tonal, 載入 morlam-synths.js
import * as core from '@strudel/core';
import * as mini from '@strudel/mini';
import fs from 'node:fs';
import { createMorlam } from '../src/morlam.mjs';
mini.miniAllStrings?.();
export const S = { ...core, ...mini };
// the synth recipes of the Isan instruments
const synthPath = new URL('../sounds/morlam-synths.js', import.meta.url);
const synthSrc = fs.readFileSync(synthPath, 'utf8');
new Function(...Object.keys(S).filter(k => /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u.test(k)), synthSrc)(...Object.keys(S).filter(k => /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u.test(k)).map(k => S[k]));
export const M = createMorlam(S);
export const q = (pat, a = 0, b = 1) => pat.queryArc(a, b).filter(h => h.hasOnset()).sort((x, y) => x.whole.begin - y.whole.begin);

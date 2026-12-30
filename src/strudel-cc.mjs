// strudel-cc.mjs — entry point for strudel.cc: paste at the top of the editor, then write Morlam below
// (bundled by tools/build-strudel-cc.mjs into dist/morlam-for-strudel.js, which contains no double-quoted strings,
//  because strudel.cc treats double-quoted strings as mini-notation)
import { createMorlam } from './morlam.mjs';
const g = globalThis;
if (!g.__morlamSynthsLoaded) { g.__morlamInstallSynths?.(); g.__morlamSynthsLoaded = true; }
const M = createMorlam(g, { prefer: g.__morlamPrefer ?? 'synth' });
for (const [k, v] of Object.entries(M)) if (!['state', 'Part', 'Section', 'MorlamError', 'CHANGES', 'known'].includes(k)) g[k] = v;
g.morlam = M;

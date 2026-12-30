// Every name Morlam gives (globals, methods on all patterns, methods on instrument parts) is checked against Strudel's.
// the author's rules (2026-12-25): 1) the same job uses Strudel's name; 2) a Strudel name Morlam strengthens must give Strudel's
// result for plain Strudel input, the extra is an option; 3) a Morlam-only feature gets a name Strudel does not have.
// A new name that Strudel also has fails here until it is listed below with the rule it follows.
import fs from 'node:fs';
import * as core from '@strudel/core'; import * as mini from '@strudel/mini'; import * as tonal from '@strudel/tonal';
const web = JSON.parse(fs.readFileSync(new URL('./data/strudel-web-names.json', import.meta.url)));
const desc = (k) => { const d = Object.getOwnPropertyDescriptor(core.Pattern.prototype, k); return d && (d.value ?? d.get); };
const before = new Map(Object.getOwnPropertyNames(core.Pattern.prototype).map((k) => [k, desc(k)]));
const strudelGlobals = new Set([...Object.keys(core), ...Object.keys(mini), ...Object.keys(tonal), ...web.globals, 'slider', 'setcpm', 'setcps', 'hush', 'samples']);
const strudelMethods = new Set([...before.keys(), ...web.methods]);
const { createMorlam } = await import('../src/morlam.mjs');
const M = createMorlam({ ...core, ...mini, ...tonal }, {});
// the overlaps known today, each with the rule it follows (see knowledge/strudel-overlap.md)
const KNOWN = {
  // rule 2: Strudel's own use gives Strudel's result
  scale: 2, slider: 2, hush: 2, lastOf: 2, firstOf: 2, sometimesBy: 2, sometimes: 2, someCyclesBy: 2, often: 2, rarely: 2, echo: 2, sound: 2,
  // setcpm(132/3): the same speed as in Strudel; Morlam also reads the 3 as the beats in a bar
  setcpm: 2, setcps: 2,
  // stack(): Strudel's, and with patterns in it .gain() keeps the balance (the author: Morlam's .gain multiplies); .play() with notes is Morlam's,
  // .play() alone is Strudel's; .soft(x) and band(x) are Strudel's, only the old .soft() and band(parts) stop with an error
  stack: 2, play: 2, soft: 2, band: 2,
  // on instrument parts: the same job, kept in the part so the playing standard still applies (rule 2)
  gain: 2, room: 2, delay: 2, bank: 2, duck: 2, pianoroll: 2, punchcard: 2, scope: 2, spectrum: 2,
};
let fail = 0; const seen = [];
const check = (name, where) => { if (name.startsWith('_') || name === 'constructor') return; if (KNOWN[name] == null) { fail++; console.log(`✗ ${where} "${name}" is also a Strudel name: follow rule 1, 2 or 3 and list it in KNOWN`); } else seen.push(name); };
for (const k of Object.keys(M)) if (strudelGlobals.has(k)) check(k, 'global');
for (const k of Object.getOwnPropertyNames(core.Pattern.prototype)) if (before.has(k) ? before.get(k) !== desc(k) && desc(k)?.__strudel !== before.get(k) : strudelMethods.has(k)) check(k, 'pattern method');   // a setting that only adds the NaN error is Strudel's own
const part = M.phin.play('1'); let o = part;
while (o && o !== core.Pattern.prototype && o !== Object.prototype) { for (const k of Object.getOwnPropertyNames(o)) if (strudelMethods.has(k) && typeof part[k] === 'function') check(k, 'instrument method'); o = Object.getPrototypeOf(o); }
const unused = Object.keys(KNOWN).filter((k) => !seen.includes(k));
if (unused.length) console.log(`  (listed but no longer overlapping: ${unused.join(', ')}; they can be taken off the list)`);
console.log(fail ? `✗ ${fail} names clash with Strudel` : `✓ every Morlam name that Strudel also has is listed with its rule (${new Set(seen).size} names)`);
process.exit(fail ? 1 : 0);

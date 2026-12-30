// morlam.mjs — the Morlam language core (built on Strudel, AGPL-3.0-or-later)
//
// Design principles:
//   1. Think in instruments and roles, not in the difference between s() / note() / n().
//   2. One group of characters = one beat (like Isan teaching scores); no need to learn < > [ ] @ ! * / first.
//   3. A lai name instead of a scale string; numbers always stay in the mode, never out of tune.
//   4. Think in BPM and bars, not cycles.
//   5. Song form (intro, solos, everyone together) is part of the language; no manual masks.
//   6. Every Morlam object IS a Strudel pattern: chain any Strudel method, and code() shows the plain Strudel version.
//   7. Where Strudel already has a name (gain, room, delay, pan, lastOf, sometimesBy, fast, slow ...), Morlam uses the same name.
//   8. Errors speak plainly, say which line, and guess what you meant to type.

import { makePlayer, PLAYING } from './playing.mjs';
import { LAI, LAI_ALIASES, makeLai, degreeToMidi, keyOffset, PC_NAMES, pcOf, SCALES, makeScale } from './lai.mjs';
import { parseMelody, parseRhythm, R, lcm, METER } from './notation.mjs';
import { INSTRUMENTS, INSTRUMENT_NAMES, THAI_NAMES, LEVELS, KITS } from './instruments.mjs';
import { GROOVES } from './grooves.mjs';
import { syllablesOf } from './syllables.mjs';
import { MorlamError, suggest, didYouMean, explainJsError, lineOf, diagnoseCode, unbalancedText, maskCode } from './errors.mjs';
import { LITERALS } from './glue.mjs';
import { installSynths } from './synths.mjs';
import { installSpace, PLACES } from './space.mjs';
import { installFade, READS as INTERNAL, FADES } from './fade.mjs';
import { LAI_LIBRARY } from './data/isan-lai-library.mjs';
import { LAM_PHLOEN } from './data/lai-lam-phloen.mjs';

export const VERSION = '1.0.0';

const midiName = (m) => PC_NAMES[((Math.round(m) % 12) + 12) % 12] + (Math.floor(Math.round(m) / 12) - 1);
const fmt = (x) => (typeof x === 'number' ? +x.toFixed(4) : Array.isArray(x) ? `[${x.map(fmt).join(', ')}]` : x && typeof x === 'object' ? `{ ${Object.entries(x).map(([k, v]) => `${/^[\w$]+$/.test(k) ? k : `'${k}'`}: ${fmt(v)}`).join(', ')} }` : JSON.stringify(x));
// beats in bars, as code: 4 beats in bars of 3 are 4/3, not 1.3333
const inBars = (beats, B) => (Number.isInteger(+(beats / B * 1e4).toFixed(6)) ? beats / B : `${beats}/${B}`);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// lets explain() say "8 beats (2 bars)"
const beatsText = (b, B = 4) => `${+b.toFixed(2)} beats${b % B === 0 ? ` (${b / B} bar${b === B ? '' : 's'})` : ''}`;

// .bright(x) is gone: the error names the .lpf() it was (0 = 200 Hz … 1 = 12000 Hz)
const brightHz = (x) => Math.round(200 * Math.pow(60, clamp(x, 0, 1)));
const brightGone = (x) => new MorlamError(`.bright() is not a Morlam name any more; write .lpf(${typeof x === 'number' ? brightHz(x) : 1549}), as in Strudel`, { hint: `.lpf(Hz) lets through what is below Hz: 200 is dark, 12000 is bright${typeof x === 'number' ? `; .bright(${x}) was .lpf(${brightHz(x)})` : ''}`, code: 'renamed', where: { text: '.bright(' } });

// named changes, used like Strudel functions: .lastOf(4, 'fast'), .sometimes('trail')
const CHANGES = {
  fast: { en: 'twice as fast', fn: (p) => p.fast(2), code: '.fast(2)' },
  slow: { en: 'half speed', fn: (p) => p.slow(2), code: '.slow(2)' },
  rev: { en: 'reversed', fn: (p) => p.rev(), code: '.rev()' },
  ply: { en: 'every note twice', fn: (p) => p.ply(2), code: '.ply(2)' },
  up: { en: 'an octave up', fn: (p) => p.withValue((v) => (typeof v.note === 'number' ? { ...v, note: v.note + 12 } : v)), code: '.add(note(12))' },
  down: { en: 'an octave down', fn: (p) => p.withValue((v) => (typeof v.note === 'number' ? { ...v, note: v.note - 12 } : v)), code: '.add(note(-12))' },
  clip: { en: 'every note cut short', fn: (p) => p.clip(0.45), code: '.clip(.45)' },
  backward: { en: 'the sound itself played backwards', fn: (p) => p.speed(-1), code: '.speed(-1)' },
  rest: { en: 'silent (the whole bar)', fn: (p) => p.withValue((v) => ({ ...v, velocity: 0 })), code: '.velocity(0)' },
  trail: { en: 'a quiet echo after each note', fn: (p) => p.off(1 / 8, (x) => x.withValue((v) => ({ ...v, velocity: (v.velocity ?? 1) * 0.5 }))), code: '.off(1/8, x => x.mul(velocity(.5)))' },
  quiet: { en: 'half as loud', fn: (p) => p.withValue((v) => ({ ...v, velocity: (v.velocity ?? 1) * 0.5 })), code: '.mul(velocity(.5))' },
};
// names from before the standard, with the standard name (they give an error, they do not run)
// the methods that take a change: .lastOf(4, 'fast')
const CHANGE_TAKERS = /^(?:lastOf|firstOf|sometimesBy|sometimes|often|rarely|someCyclesBy)$/;
const OLD_CHANGES = { double: 'fast', half: 'slow', reverse: 'rev', stutter: 'ply', soft: 'quiet', echo: 'trail' };

// automatic octaves: each note takes the octave closest to the previous note, then the whole line moves near center
export function smoothOctaves(midis, center) {
  const out = [];
  let prev = null;
  for (const m of midis) {
    if (m == null) { out.push(null); continue; }
    let x = m;
    if (prev != null) { while (x - prev > 6) x -= 12; while (prev - x > 6) x += 12; }
    out.push(x); prev = x;
  }
  const vals = out.filter((x) => x != null).sort((a, b) => a - b);
  const med = vals[Math.floor(vals.length / 2)];
  const shift = Math.round((center - med) / 12) * 12;
  return out.map((x) => (x == null ? null : x + shift));
}

// a sung line has Strudel's methods, and what they give back keeps Morlam's .gain() (keepLevel, in this._kl): made once
// for each Strudel, not at every run (about 1000 methods)
const SUNG_BASES = new WeakMap();
function sungBase(Pattern, skip) {
  if (SUNG_BASES.has(Pattern)) return SUNG_BASES.get(Pattern);
  class SungBase extends Pattern {}
  const keep = (self, out) => (self._kl && out instanceof Pattern ? self._kl(out, self._gainSet) : out);
  const inside = (self, a) => (self._kl && typeof a === 'function' && !(a instanceof Pattern) ? (x, ...r) => a(self._kl(x, self._gainSet), ...r) : a);
  for (const name of Object.getOwnPropertyNames(Pattern.prototype)) {
    const d = Object.getOwnPropertyDescriptor(Pattern.prototype, name);
    if (name === 'constructor' || name === 'gain' || name.startsWith('_') || skip.has(name)) continue;
    if (typeof d.value === 'function' && d.writable) {
      Object.defineProperty(SungBase.prototype, name, { configurable: true, writable: true, value(...a) { return keep(this, d.value.apply(this, a.map((x) => inside(this, x)))); } });
    } else if (d.get) {
      // .add, .mul …: a getter that gives a function (with .add.squeeze … on it)
      Object.defineProperty(SungBase.prototype, name, { configurable: true, get() { const f = d.get.call(this), self = this;
        return typeof f === 'function' ? new Proxy(f, { apply(fn, th, a) { return keep(self, fn.apply(th, a)); },
          get(fn, k) { const v = fn[k]; return typeof v === 'function' ? (...a) => keep(self, v(...a)) : v; } }) : f; } });
    }
  }
  SUNG_BASES.set(Pattern, SungBase);
  return SungBase;
}

export function createMorlam(S, options = {}) {
  // Strudel's own, kept before Morlam's setcpm, stack and band replace the globals in the studio
  const strudelStack = S.stack, strudelBand = S.band;
  // Strudel's own setcpm is looked up when the speed changes, not now: in the studio it only exists once a song has been
  // run, and it is put back on the page at every run. The host can hand over its clock instead (options.setCpm)
  const strudelSetcpm0 = S.setcpm;
  const strudelSetcpm = (cpm) => {
    if (options.setCpm) return options.setCpm(cpm);
    const f = typeof S.setcpm === 'function' && !S.setcpm.__morlam ? S.setcpm : strudelSetcpm0;
    if (typeof f === 'function' && !f.__morlam) f(cpm);
  };
  installSynths(S);
  const space = installSpace(S);
  // a faded band or section is still one, and a faded song still knows its sections
  const fades = installFade(S, (base, list, put) => {
    const each = (ps) => ps.map((p) => list.reduce((q, { who, args }) => q[who](...args), p));
    if (base instanceof Section) return new Section(base.name, base.bars, each(base.members));
    if (base._members) { const ps = each(base._members); return Object.assign(strudelStack(...ps), { _members: ps }); }
    return base._sections ? Object.assign(put(base), { _fades: list, _sections: base._sections, _acts: base._acts, ...(base.from ? { from: (n) => list.reduce((q, { who, args }) => q[who](...args), base.from(n)) } : {}) }) : base._made ? Object.assign(put(base), { _made: { members: base._made.members, acts: [...base._made.acts, ...list] } }) : put(base);
  });
  { // .outdoor('far'): a distance must be a number of metres (a word is a place, and goes second)
    const check = space.check;
    space.check = (kind, metres, place) => {
      if (typeof metres === 'string' && !/\d/.test(metres) && !(metres in (PLACES[kind] ?? {}))) throw new MorlamError(`.${kind}() needs the distance in metres, a number like ${kind === 'indoor' ? 8 : 30}, not "${metres}"`, { hint: `e.g. .${kind}(${kind === 'indoor' ? 8 : 30}), or with a slider: .${kind}(slider(${kind === 'indoor' ? 4 : 30}, 1, ${kind === 'indoor' ? 16 : 100}))`, code: 'type', where: { text: `.${kind}(` } });
      return check(kind, metres, place);
    };
  }
  const { playStyle } = makePlayer(S, { getBpm: () => state?.bpm ?? 135, getBeats: () => state?.beats ?? 4, hasSample: (b) => bankLoaded(b) });
  if (typeof S.Pattern.prototype.art !== 'function') S.register('art', (a, pat) => pat.set({ art: a }));
  // so .phinstyle() etc. produced by code() also work in plain Strudel (same as dist/morlam-playing.js)
  // Strudel's lastOf / firstOf / sometimesBy … also take a Morlam change name on any pattern: .lastOf(4, 'ply')
  for (const [m, at] of [['lastOf', 1], ['firstOf', 1], ['sometimesBy', 1], ['sometimes', 0], ['often', 0], ['rarely', 0], ['someCyclesBy', 1]]) {
    const orig = S.Pattern.prototype[m];
    if (typeof orig !== 'function' || orig.__morlam) continue;
    const wrapped = function (...a) {
      if (a[at] instanceof S.Pattern && typeof a[at].__morlamSource === 'string') a[at] = a[at].__morlamSource;   // "quiet", in double quotes
      if (typeof a[at] === 'string') {
        const c = CHANGES[a[at]];
        if (OLD_CHANGES[a[at]]) throw new MorlamError(`.${m}(): "${a[at]}" is an old name; write '${OLD_CHANGES[a[at]]}'`, { hint: `changes: ${Object.keys(CHANGES).join(', ')}`, code: 'renamed', where: { text: a[at] } });
        if (!c) throw new MorlamError(`.${m}(): there is no change called "${a[at]}"`, { hint: suggest(a[at], Object.keys(CHANGES)) ?? `changes: ${Object.keys(CHANGES).join(', ')}`, code: 'change', where: { text: a[at] } });
        a[at] = c.fn;
      } else if (typeof a[at] === 'function') probeChange?.(a[at], `.${m}()`);
      return orig.apply(this, a);
    };
    wrapped.__morlam = true;
    S.Pattern.prototype[m] = wrapped;
  }
  for (const name of Object.keys(PLAYING)) {
    if (typeof S.Pattern.prototype[name + 'style'] !== 'function')
      S.Pattern.prototype[name + 'style'] = function (amount, opts) { return playStyle(name, amount, this, opts && typeof opts === 'object' ? { ...opts, ...(opts.use ? { use: [].concat(opts.use).join(' ').split(/\s+/) } : {}), ...(opts.avoid ? { avoid: [].concat(opts.avoid).join(' ').split(/\s+/) } : {}) } : undefined); };
  }

  const state = {
    bpm: 135,
    beats: 4,   // beats in a bar: setcpm(132/3) is three. One bar is one Strudel cycle
    lai: makeLai('yai'),
    prefer: options.prefer ?? 'rebuilt', // 'rebuilt': use rebuilt samples when loaded; 'synth': synths only
    version: 0,
    warnings: [],
    sung: [],   // every sing() of this run, in call order (the studio clears it before each run, like warnings)
  };
  METER.beats = state.beats;
  const bump = () => { state.version++; };
  const warn = (w) => { if (!state.warnings.includes(w)) state.warnings.push(w); options.onWarning?.(w); };
  // in a song of 3 (or any bar but 4), a part that does not fill whole bars is said when it runs, not only in explain():
  // old 4-beat grooves are the likely mistake there
  const meterWarn = (inst, ws) => { if (state.beats !== 4) for (const w of ws ?? []) if (/not a multiple of/.test(w)) warn(`${inst}: ${w}`); };

  // ── sound choice ──
  const bankLoaded = (bank) => {
    const map = S.soundMap?.get?.() ?? options.soundMap;
    return !map || bank in map; // assume loaded when we cannot tell
  };
  const PC_NAMES = ['c', 'c#', 'd', 'eb', 'e', 'f', 'f#', 'g', 'ab', 'a', 'bb', 'b'];
  const TECHS = ['hammer', 'legato', 'slide', 'grace', 'bend', 'vibrato', 'roll', 'shake'];
  const techList = (v) => {
    if (typeof v !== 'string') throw new MorlamError('techniques are written as one string', { hint: "e.g. .only('hammer slide')", code: 'style', where: { text: '.only(' } });
    const xs = v.split(' ').filter(Boolean);
    for (const t of xs) if (!TECHS.includes(t)) throw new MorlamError(`There is no technique called "${t}"`, { hint: (suggest(t, TECHS) ?? '') + ` (techniques: ${TECHS.join(', ')})`, code: 'style', where: { text: t } });
    return xs;
  };
  const optsCode = (o) => '{ ' + Object.entries(o).map(([k, v]) => `${k}: ${Array.isArray(v) ? (v.every((x) => typeof x === 'number') ? `[${v.join(', ')}]` : `'${v.join(' ')}'`) : typeof v === 'string' ? `'${v}'` : JSON.stringify(v)}`).join(', ') + ' }';
  const soundOf = (def, prefer) => {
    if (prefer !== 'synth' && def.rebuilt && bankLoaded(def.rebuilt)) return { type: 'sample', bank: def.rebuilt, variants: def.variants ?? 1 };
    if (def.synth) return { type: 'synth', name: def.synth };
    return { type: 'sample', bank: def.rebuilt, variants: def.variants ?? 1 };
  };
  const applySound = (pat, snd, { clip, attack, release } = {}) => {
    if (snd.type === 'synth') {
      if (typeof pat[snd.name] !== 'function')
        throw new MorlamError(`The synth "${snd.name}" is not loaded`, { hint: 'load sounds/morlam-synths.js first (the studio loads it for you)', code: 'sound' });
      return { pat: pat[snd.name](), code: `.${snd.name}()` };
    }
    let p = pat.s(snd.bank);
    let code = `.s("${snd.bank}")`;
    if (clip) { p = p.clip(clip); code += `.clip(${clip})`; }
    if (attack != null) { p = p.attack(attack); code += `.attack(${attack})`; }
    if (release != null) { p = p.release(release); code += `.release(${release})`; }
    return { pat: p, code };
  };

  // ── events → Strudel pattern and the equivalent mini-notation text ──
  // locOf(e): [start, end] in the editor for the token that made event e (or null)
  function eventsToPattern(events, beats, valueOf, locOf = () => null) {
    let L = 1;
    for (const e of events) { L = lcm(L, e.begin.d); L = lcm(L, e.dur.d); }
    const segs = events.map((e) => [Math.round(e.dur.v * L), e.rest ? null : valueOf(e), e.rest ? null : locOf(e)]);
    const pats = segs.map(([w, v, loc]) => [w, v == null ? S.silence : withLocs(Array.isArray(v) ? strudelStack(...v.map((x) => S.pure(x))) : S.pure(v), loc && [loc])]);
    // mini text (for code())
    const tok = (v) => (v == null ? '~' : Array.isArray(v) ? `[${v.map((x) => midiName(x.note)).join(',')}]` : v.note != null ? midiName(v.note) : 'x');
    let pat, lanesMini = null;
    const at = events.map((e) => Math.round(e.begin.v * L));
    if (events.every((e, k) => k === 0 || at[k] >= at[k - 1] + segs[k - 1][0])) pat = S.timeCat(...pats);
    else {
      // [1 2, 5 _]: some notes start before the one before them ends. Put the notes in lanes that never overlap, and play the lanes together
      const total = Math.round(beats * L), lanes = [];
      events.forEach((e, k) => {
        let lane = lanes.find((l) => l.end <= at[k]);
        if (!lane) lanes.push((lane = { end: 0, parts: [] }));
        if (at[k] > lane.end) lane.parts.push([at[k] - lane.end, S.silence]);
        if (at[k] > lane.end) (lane.mini ??= []).push(`~@${at[k] - lane.end}`);
        lane.parts.push(pats[k]); lane.end = at[k] + segs[k][0];
        (lane.mini ??= []).push(`${tok(segs[k][1])}@${segs[k][0]}`);
      });
      pat = strudelStack(...lanes.map((l) => S.timeCat(...l.parts, ...(l.end < total ? [[total - l.end, S.silence]] : []))));
      lanesMini = '[' + lanes.map((l) => [...l.mini, ...(l.end < total ? [`~@${total - l.end}`] : [])].join(' ')).join(', ') + ']';
    }
    const bars = beats / state.beats;
    if (bars !== 1) pat = pat.slow(bars);
    // shorter: drop @ when all weights are equal
    const same = segs.every(([w]) => w === segs[0][0]);
    const mini = lanesMini ?? segs.map(([w, v]) => tok(v) + (!same && w > 1 ? `@${w}` : '')).join(' ');
    return { pat, mini, slow: bars };
  }

  // ── pitch: solfege / number / note name → MIDI ──
  function resolveNote(n, ctx) {
    let m;
    if (n.kind === 'midi') return n.midi + ctx.octave * 12;
    if (n.kind === 'deg') {
      if (n.deg === 0) throw new MorlamError(`${ctx.who}: numbers start at 1 (1 = the home note of the lai)`, { hint: 'for lower notes write 5- or 4- (- after a note = one octave down)', code: 'degree' });
      m = degreeToMidi(ctx.lai, n.deg, ctx.center);
    } else if (n.kind === 'thai') {
      // fixed solfege: ด = C, placed in the instrument's octave (octaves split at C), transposed with the khaen key
      const pc = pcOf(n.pc);
      const centerOct = Math.floor(ctx.center / 12);
      // use the C near the center as the reference
      let base = centerOct * 12;
      if (ctx.center - base > 9) base += 12; // e.g. center = A: C is 9 semitones below, stay in the same octave
      m = base + pc + ctx.lai.offset;
    } else {
      const pc = pcOf(n.pc);
      if (n.octave != null) m = (n.octave + 1) * 12 + pc;
      else { m = Math.floor(ctx.center / 12) * 12 + pc; if (m - ctx.center > 6) m -= 12; if (ctx.center - m > 6) m += 12; }
    }
    return m + n.oct * 12 + n.acc + ctx.octave * 12;
  }

  // ── Part: one instrument's part. It is itself a Strudel Pattern ──
  const PART_METHODS = new Set();
  class Part extends S.Pattern {
    constructor(inst, spec = {}) {
      super((st) => this.build().pat.query(st));
      this._inst = inst;
      this._spec = { kind: 'empty', octave: 0, loud: 1, style: null, mods: [], muted: false, chan: 2, ...spec };
      this._cache = null;
      this._morlam = true;
      return guard(this);
    }
    with(extra) { return new Part(this._inst, { ...this._spec, ...extra }); }
    // _mod: a Morlam change kept in the part (not Strudel's .mod(), which is modulo and passes through as it is)
    _mod(label, fn, code) { return this.with({ mods: [...this._spec.mods, { label, fn, code }] }); }
    get def() { return INSTRUMENTS[this._inst]; }
    get name() { return this._inst; }

    // ── content ──
    play(text) {
      // .play() with nothing inside is Strudel's (start playing); with notes it is Morlam's
      if (!arguments.length && typeof S.Pattern.prototype.play === 'function') return S.Pattern.prototype.play.call(this);
      if (this.def.kind === 'drum') throw new MorlamError(`${this._inst} is percussion; write ${this._inst}.hit(…) or ${this._inst}.groove(…)`, { hint: ".play() is for melodic instruments", code: 'kind', where: { text: `${this._inst}.play` } });
      if (text instanceof Part) throw new MorlamError(`${this._inst}.play() takes notes; to follow another part write ${this._inst}.follow(part, 'same')`, { hint: "densities: same, eighth, beat, twobeats, bar", code: 'kind', where: { text: `${this._inst}.play` } });
      const t = textOf(text, `${this._inst}.play()`);
      const parsed = parseMelody(t, `${this._inst}.play()`); // check now, so the error points at this line
      // 3:slide etc. need a playing standard; synths and pads have none, so say it instead of playing the note plain without a word
      if (!PLAYING[this.def.style] && parsed.events.some((e) => e.tech && e.tech !== 'none')) warn(`${this._inst} plays notes plain: :slide :grace :shake are ways of playing that Isan instruments have (phin, so, khaen, ranat …); on ${this._inst} they do nothing${this.def.kind === 'synth' || /lead|bass|acid|reese|sub808|sawbass/.test(this._inst) ? `; for a slide between notes use .glide()` : ''}`);
      return this.with({ kind: 'melody', text: t, place: placeOf(t), locAll: null });
    }
    hit(text) {
      if (this.def.kind !== 'drum') throw new MorlamError(`${this._inst} plays notes; write ${this._inst}.play(…)`, { hint: `.hit() is for percussion (kick, klong, ching …): kick.hit('x x x x'); for ${this._inst}: ${this._inst}.play('1 2 3 5')`, code: 'kind', where: { text: `${this._inst}.hit` } });
      text = textOf(text, `${this._inst}.hit()`);
      parseRhythm(text, this.def.strokes ?? { x: {}, o: {} }, `${this._inst}.hit()`); // check now
      return this.with({ kind: 'rhythm', text, place: placeOf(text), locAll: null });
    }
    groove(name = Object.keys(GROOVES[this._inst] ?? {})[0]) {
      name = textOf(name, `${this._inst}.groove()`);
      const where = placeOf(name)?.(0, name.length) ?? null;
      const table = GROOVES[this._inst];
      if (!table) throw new MorlamError(`${this._inst} has no built-in grooves`, { hint: `Instruments with grooves: ${Object.keys(GROOVES).join(', ')}. You can also write .hit('x . x .')`, code: 'groove', where: { text: `${this._inst}.groove` } });
      const g = table[name];
      if (!g) throw new MorlamError(`${this._inst} has no groove called "${name}"`, { hint: suggest(name, Object.keys(table)), code: 'groove', where: { text: name } });
      return this.with({ kind: 'rhythm', text: g.beats, grooveName: name, place: null, locAll: where }); // every hit points at the groove's name
    }
    drone(rhythm) {
      if (this.def.kind === 'drum') throw new MorlamError(`${this._inst} is percussion and has no drone`, { hint: 'for a drone use khaen, phin, so, pad or bass', code: 'kind', where: { text: `${this._inst}.drone` } });
      const r = rhythm ? textOf(rhythm, `${this._inst}.drone()`) : null;
      if (r && /[0-9ดรมฟซลท]|[a-g]\d/.test(r)) throw new MorlamError(`${this._inst}.drone() takes a rhythm, not notes`, { hint: `the drone plays the lai's home notes; give it a rhythm such as ${this._inst}.drone('x ~ x ~'), or play notes with ${this._inst}.play('${r}')`, code: 'kind', where: { text: r } });
      return this.with({ kind: 'drone', text: r });
    }
    tune(name) { return this.with({ kind: 'tune', tune: findTune(name) }); }
    follow(source, density = 'beat') {
      if (!(source instanceof Part)) throw new MorlamError(`${this._inst}.follow() needs another instrument part`, { hint: "e.g. so.follow(ponglang.tune('noksai'), 'beat')", code: 'follow', where: { text: `${this._inst}.follow` } });
      if (!FOLLOW[density]) throw new MorlamError(`.follow() has no density called "${density}"`, { hint: suggest(density, Object.keys(FOLLOW)), code: 'follow', where: { text: density } });
      return this.with({ kind: 'follow', source, density });
    }

    // ── adjustments ──
    up(n = 1) { return typeof n === 'number' ? this.with({ octave: this._spec.octave + n }) : this._octaves(n, 12, 'up'); }
    down(n = 1) { return typeof n === 'number' ? this.with({ octave: this._spec.octave - n }) : this._octaves(n, -12, 'down'); }
    // .up('<0 1>'): another octave per bar
    _octaves(n, by, who) {
      n = numOrPat(n, `.${who}()`);
      return this._mod(`${saidOf(n)} octaves ${who}`, (p) => p.add(S.note(n.fmap((x) => x * by))), codeOf(n) ? `.add(note(${codeOf(n)}.fmap(x => x * ${by})))` : callCode(who, [n]));
    }
    // .gain(.5): volume, like Strudel's gain (Morlam keeps accents and dynamics and scales them)
    gain(x) {
      if (typeof x === 'string' && !/[0-9]/.test(x)) throw new MorlamError(`.gain() needs a number, not '${x}'`, { hint: '.gain(.5) is half as loud, .gain(1.2) a bit louder; one per bar: .gain(\'<1 .5>\')', code: 'type', where: { text: '.gain(' } });
      const most = typeof x === 'string' ? Math.max(...(x.replace(/[*\/!@:%?]\s*\d*\.?\d+/g, '').match(/\d*\.?\d+/g) ?? ['0']).map(Number)) : x;
      if (typeof x === 'string') x = miniOf(x);
      if (typeof most === 'number' && most > 10) throw new MorlamError(`.gain() of ${most} is far too loud`, { hint: '1 is the normal volume: .gain(.5) is half as loud, .gain(1.5) louder', code: 'range', where: { text: '.gain(' } });
      if (x instanceof S.Pattern) return this._mod(`volume ${saidOf(x)}`, (p) => p.mul(S.velocity(x)), levelCode(x));
      if (typeof x !== 'number' || x < 0) throw new MorlamError(`.gain() needs a number of 0 or more`, { hint: 'e.g. .gain(.5) for half volume, .gain(1.2) a bit louder', code: 'range', where: { text: '.gain(' } });
      if (this._spec.loud * x > 10) throw new MorlamError(`.gain() ${+this._spec.loud.toFixed(3)} × ${x} is far too loud`, { hint: '1 is the normal volume: a second .gain() makes the first one quieter or louder', code: 'range', where: { text: '.gain(' } });
      return this.with({ loud: this._spec.loud * x });   // a second .gain() makes the first one quieter (the author 12-25)
    }
    // Strudel's .soft(x) is a kind of distortion; Morlam's old .soft() (half as loud) is .gain(.5)
    soft(...args) {
      oldName('soft', args);
      return this._mod('Strudel .soft()', (p) => p.soft(...args), `.soft(${args.map(argCode).join(', ')})`);
    }
    // playing: .style(.8) adds more; advanced: .style(.8, { use: 'hammer slide', avoid: 'roll', drone: false, parallel: false })
    style(amount = 0.7, opts) {
      let keep = false;
      if (amount && typeof amount === 'object') { opts = amount; amount = this._spec.style ?? 0.5; keep = this._spec.style == null; }
      if (typeof amount !== 'number' || amount < 0 || amount > 1) throw new MorlamError('.style() needs a number from 0 to 1', { hint: 'e.g. .style(.8); 1 is the most ornaments; for none write .plain()', code: 'type', where: { text: '.style(' } });
      const o = { ...(this._spec.styleOpts ?? {}) };
      for (const [k, v] of Object.entries(opts ?? {})) {
        if (!['use', 'avoid', 'drone', 'parallel', 'tongue', 'dynamics'].includes(k)) throw new MorlamError(`.style() does not know "${k}"`, { hint: suggest(k, ['use', 'avoid', 'drone', 'parallel', 'tongue', 'dynamics']), code: 'style', where: { text: k } });
        o[k] = (k === 'use' || k === 'avoid') ? techList(v) : v;
      }
      return keep ? this.with({ styleOpts: o }) : this.with({ style: clamp(+amount, 0, 1), styleOpts: o });
    }
    only(techs) { return this.style({ use: techs }); }
    // tonguing for wind instruments: 0 = all legato, 1 = tongue every note
    tongue(x = 1) {
      if (typeof x !== 'number' || x < 0 || x > 1) throw new MorlamError('.tongue() needs a number from 0 to 1', { hint: '0 = all legato, 1 = tongue every note; wot defaults to about .25', code: 'type', where: { text: '.tongue(' } });
      return this.style({ tongue: x });
    }
    avoid(techs) { return this.style({ avoid: techs }); }
    plain() { return this.with({ style: 0 }); }
    // sound source: 'rebuilt' (rebuilt samples) or 'synth'
    timbre(which) {
      if (!['rebuilt', 'synth'].includes(which)) throw new MorlamError(`.timbre() is either 'rebuilt' or 'synth'`, { hint: suggest(String(which), ['rebuilt', 'synth']), code: 'sound', where: { text: '.timbre(' } });
      return this.with({ prefer: which });
    }
    // .sound(name) is Strudel's sound() (= .s()); choosing rebuilt or synth is .timbre()
    sound(which) {
      if (['rebuilt', 'synth'].includes(which)) throw new MorlamError(`.sound('${which}') is the old way; write .timbre('${which}')`, { hint: ".sound(name) is Strudel's sample name; .timbre() chooses 'rebuilt' or 'synth'", code: 'renamed', where: { text: `.sound(` } });
      return this._mod(`Strudel .sound()`, (p) => p.sound(which), `.sound(${fmt(which)})`);
    }
    lai(name, key) { return this.with({ lai: resolveLai(name, key) }); }
    chan(n) {
      if (![1, 2, 3].includes(n)) throw new MorlamError('.chan() is 1, 2 or 3', { hint: 'chan (Thai "layer"): 3 = half speed (sam chan), 2 = normal, 1 = double speed (chan diao)', code: 'chan', where: { text: '.chan(' } });
      return this.with({ chan: n });
    }
    mute() { return this.with({ muted: true }); }
    // play once at the start of the section (e.g. a gong marking the section)
    once() {
      return this._mod('plays once at the start of the section', (p) => new S.Pattern((st) => p.query(st).filter((h) => { const b = h.whole?.begin.valueOf() ?? 0; return b >= 0 && b < 1 - 1e-9; })), '.filterHaps((h) => h.whole.begin < 1) /* first bar of the section only */');
    }
    // lo (call and response): answer another instrument's phrase `beats` later (same phrase, own range);
    // with no number, one bar later, whatever the beats in a bar (4 in most songs, 3 in a song in 3)
    answer(source, beats) {
      if (!(source instanceof Part)) throw new MorlamError(`${this._inst}.answer() needs the instrument part it answers`, { hint: `e.g. ${this._inst}.answer(phin.play('1 2 3 5'))`, code: 'follow', where: { text: `${this._inst}.answer` } });
      const f = this.follow(source, 'same');
      if (beats == null) return f._mod('answers one bar later', (p) => p.late(1), '.late(1)');
      return f._mod(`answers ${beats} beats later`, (p) => p.late(beats / state.beats), `.late(${inBars(beats, state.beats)})`);
    }
    // ── sound effects (same names as Strudel) ──
    // .room(.4): reverb, as in Strudel; the size of the room is Strudel's .size(.6)
    room(x = 0.4, ...rest) {
      if (rest.length) throw new MorlamError(`.room() takes one number, as in Strudel; the size of the room is .size(): .room(${argCode(x)}).size(${argCode(rest[0])})`, { hint: '.size(.6) is a medium room, .size(.9) a big hall', code: 'renamed', where: { text: '.room(' } });
      x = numOrPat(x, '.room()');
      return this._mod(`reverb ${saidOf(x)}`, (p) => p.room(x).withValue((v) => (v?.space?.size ? { ...v, roomsize: v.space.size } : v)), callCode('room', [x]));
    }
    // .delay(.3): echo; the delay time follows the tempo (a dotted eighth)
    delay(x = 0.3, feedback = 0.35) {
      x = numOrPat(x, '.delay()');
      const t = +(60 / state.bpm * 0.75).toFixed(4);
      return this._mod(`delay ${saidOf(x)}`, (p) => p.delay(x).delaytime(t).delayfeedback(feedback), `${callCode('delay', [x])}.delaytime(${t}).delayfeedback(${feedback})`);
    }
    // ── where the instrument stands: distance in metres, and the place. slider(30, 1, 100) moves it while it plays ──
    // .indoor(8) = in a big warehouse, 8 metres away; .indoor(2, 'room'). .outdoor(30) = in the open, far away but no echo; .outdoor(15, 'field')
    indoor(metres, place) { const c = space.check('indoor', metres, place); return this._mod(`indoors (${c.place}), ${c.metres.__code ?? c.metres} m away`, (p) => space.apply(p, c.p, c.metres), c.code); }
    outdoor(metres, place) { const c = space.check('outdoor', metres, place); return this._mod(`outdoors (${c.place}), ${c.metres.__code ?? c.metres} m away`, (p) => space.apply(p, c.p, c.metres), c.code); }
    // ── comes out of nothing and goes back: lengths in bars ──
    // these come after every other change, wherever they are written: .fade(2).fast(2) = .fast(2).fade(2), still 2 bars
    last(label, fn, code) { return this.with({ mods: [...this._spec.mods, { label, fn, code, last: true }] }); }
    // .fade(2) = 2 bars in, 2 bars out, again and again; .fade('1:3'). .fadeIn(4) / .fadeOut(4) = the first / last 4 bars of the section
    fade(bars, every) { const c = fades.check('fade', bars, every); return this.last(c.says, (p) => fades.apply(p, c), c.code); }
    fadeIn(bars, every) { const c = fades.check('fadeIn', bars, every); return this.last(c.says, (p) => fades.apply(p, c), c.code); }
    fadeOut(bars, every) { const c = fades.check('fadeOut', bars, every); return this.last(c.says, (p) => fades.apply(p, c), c.code); }
    // ── inline visuals (same names as Strudel, without the underscore: Morlam's visuals are always inline) ──
    // they do not change the sound; each note carries viz (and scope/spectrum also analyze = the instrument) for the studio
    punchcard() { return this._mod('shown as a punchcard', (p) => p.withValue((v) => ({ ...v, viz: 'punchcard' })), '.punchcard()'); }
    pianoroll() { return this._mod('shown as a piano roll', (p) => p.withValue((v) => ({ ...v, viz: 'pianoroll' })), '.pianoroll()'); }
    scope() { const a = this._inst; return this._mod('shown as a scope', (p) => p.withValue((v) => ({ ...v, viz: 'scope', analyze: a })), `.analyze('${a}').scope()`); }
    spectrum() { const a = this._inst; return this._mod('shown as a spectrum', (p) => p.withValue((v) => ({ ...v, viz: 'spectrum', analyze: a })), `.analyze('${a}').spectrum()`); }
    // .bright(x) was Morlam's name for a low-pass filter; Strudel's .lpf(Hz) is the one name now
    bright(x) { throw brightGone(x); }
    // for tools/convert.mjs: which .room() in the code is on an instrument (Morlam added .size(.6) there)
    __room(k, ...a) { options.onRoom?.(k); return this.room(...a); }
    // ── changes over time (same names as Strudel; a change is a name like 'fast' or a function) ──
    lastOf(n, change) {
      const c = changeOf(change, `.lastOf(${n}, …)`);
      return this._mod(`last bar of every ${argCode(n)}: ${c.en}`, (p) => p.lastOf(n, c.fn), `.lastOf(${argCode(n)}, x => x${c.code})`);
    }
    firstOf(n, change) {
      const c = changeOf(change, `.firstOf(${n}, …)`);
      return this._mod(`first bar of every ${argCode(n)}: ${c.en}`, (p) => p.firstOf(n, c.fn), `.firstOf(${argCode(n)}, x => x${c.code})`);
    }
    sometimesBy(chance, change) {
      if (typeof chance !== 'number' || chance < 0 || chance > 1) throw new MorlamError('.sometimesBy() needs a chance from 0 to 1 first', { hint: "e.g. .sometimesBy(.3, 'trail')", code: 'type', where: { text: '.sometimesBy(' } });
      const c = changeOf(change, '.sometimesBy(…)');
      return this._mod(`${Math.round(chance * 100)}% of the time: ${c.en}`, (p) => p.sometimesBy(chance, c.fn), `.sometimesBy(${chance}, x => x${c.code})`);
    }
    sometimes(change) { if (change == null) changeOf(null, '.sometimes()'); return this.sometimesBy(0.5, change); }
    often(change) { if (change == null) changeOf(null, '.often()'); return this.sometimesBy(0.75, change); }
    rarely(change) { if (change == null) changeOf(null, '.rarely()'); return this.sometimesBy(0.25, change); }
    fill(every = 4, rhythm = null) {
      if (this.def.kind !== 'drum') throw new MorlamError('.fill() is for percussion (drum fills)', { hint: "melodic instruments can use .lastOf(4, 'fast')", code: 'fill', where: { text: '.fill(' } });
      const table = GROOVES[this._inst] ?? {};
      if (rhythm != null) rhythm = textOf(rhythm, '.fill()');
      const text = rhythm == null ? table.fill?.beats ?? 'xxxx xxxx xxxx XXXX' : table[rhythm]?.beats ?? textOf(rhythm, '.fill()');
      const fillPart = this.with({ kind: 'rhythm', text, mods: [], loud: this._spec.loud });
      return this._mod(`fill in the last bar of every ${every}`, (p) => p.lastOf(every, () => fillPart.build().pat), `.lastOf(${every}, () => /* fill */ ${fillPart.code()})`);
    }
    // ── electronic effects ──
    // .bank('tr808'): drum kit, like Strudel's bank()
    bank(name) {
      if (!this.def.kits) throw new MorlamError(`${this._inst} has no drum kits`, { hint: `.bank() works on ${INSTRUMENT_NAMES.filter((n) => INSTRUMENTS[n].kits).join(', ')}`, code: 'bank', where: { text: '.bank(' } });
      name = textOf(name, '.bank()');
      if (!KITS.includes(name)) throw new MorlamError(`There is no drum kit called "${name}"`, { hint: suggest(name, KITS), code: 'bank', where: { text: name } });
      return this.with({ bank: name });
    }
    // .duck(): sidechain. Every hit pushes the synths down for a moment; as in Strudel the argument is an orbit (the synths are on orbit 2)
    duck(orbit = 2) {
      if (orbit && typeof orbit === 'object') orbit = textOf(orbit, '.duck()');
      return this._mod(`ducks ${orbit === 2 ? 'the synths' : `orbit ${orbit}`} (sidechain)`, (p) => (typeof orbit === 'number' ? p.withValue((v) => ({ ...v, duckorbit: space.ducked(orbit) })) : p.duckorbit(orbit)).duckdepth(0.8).duckattack(0.18), `.duckorbit(${fmt(orbit)}).duckdepth(0.8).duckattack(0.18)`);
    }
    // .glitch(0..1, slices): cut each note into slices; some are shortened, reversed, an octave up or missing
    glitch(amount = 0.5, slices = 2) {
      if (this.def.kind === 'drum') throw new MorlamError('.glitch() is for melodic instruments', { hint: "percussion can use .sometimesBy(.3, 'ply')", code: 'kind', where: { text: '.glitch(' } });
      if (typeof amount !== 'number' || amount < 0 || amount > 1) throw new MorlamError('.glitch() needs a number from 0 to 1', { hint: 'e.g. .glitch(.5), or .glitch(.5, 4) for 4 slices per note', code: 'range', where: { text: '.glitch(' } });
      if (![1, 2, 3, 4, 6, 8, 16].includes(slices)) throw new MorlamError('.glitch() can cut a note into 1, 2, 3, 4, 6, 8 or 16 slices', { hint: 'e.g. .glitch(.5, 4)', code: 'range', where: { text: '.glitch(' } });
      return this._mod(`glitch ${amount} (${slices} slices per note)`, (p) => p.mglitch(amount, slices), `.mglitch(${amount}, ${slices})`);
    }
    strudel(fn, label = 'custom Strudel change') { return this._mod(label, fn, `/* ${fn.toString()} */`); }

    // ── building ──
    events() { return this.build().events; }
    build() {
      if (this._cache && this._cache.version === state.version) return this._cache;
      const r = buildPart(this);
      this._cache = { ...r, version: state.version };
      return this._cache;
    }
    code() { return this.build().code; }
    explain() { return explainPart(this); }
    toString() { return `[${this._inst} ${this._spec.kind}]`; }
  }
  for (const k of Object.getOwnPropertyNames(Part.prototype)) PART_METHODS.add(k);
  // Inside a change (.lastOf(4, x => x.lpf(400))) x is a plain Strudel pattern, not an instrument. The Morlam methods
  // that only change the sound work there too; the ones that need the instrument give a clear error when the code runs.
  const plainOk = {
    bright(x) { throw brightGone(x); },
    __room(k, ...a) { return this.room(...a); },
    up(n = 1) { return this.withValue((v) => (typeof v?.note === 'number' ? { ...v, note: v.note + 12 * n } : v)); },
    down(n = 1) { return this.withValue((v) => (typeof v?.note === 'number' ? { ...v, note: v.note - 12 * n } : v)); },
    mute() { return this.withValue((v) => (v && typeof v === 'object' ? { ...v, velocity: 0 } : v)); },
  };
  for (const [k, fn] of Object.entries(plainOk)) if (typeof S.Pattern.prototype[k] !== 'function' || k === 'bright') S.Pattern.prototype[k] = fn;
  // NaN stops on every pattern too (a sung line, cat(), sine.range(), plain Strudel): each setting and each moving number
  for (const k of [...Object.keys(S.controls ?? {}), 'range', 'rangex', 'range2', 'segment', 'early', 'late']) {
    const d = Object.getOwnPropertyDescriptor(S.Pattern.prototype, k), orig = d?.value;   // .mul .add … are getters: left as they are
    if (typeof orig !== 'function' || orig.__nan || !d.writable) continue;
    const wrapped = function (...a) { noNaN(k, a); return orig.apply(this, a); };
    wrapped.__nan = true; wrapped.__strudel = orig; S.Pattern.prototype[k] = wrapped;
  }
  // the example in that error is code too: it runs as it is written
  const BEFORE = { style: ".style({ use: 'slide' })", only: ".only('slide')", avoid: ".avoid('slide')", tongue: '.tongue(.5)', plain: '.plain()', timbre: ".timbre('synth')", lai: ".lai('noi')", chan: '.chan(1)', once: '.once()', answer: ".answer(khaen.play('5 3 2 1'))", punchcard: '.punchcard()', pianoroll: '.pianoroll()', scope: '.scope()', spectrum: '.spectrum()' };
  for (const k of PART_METHODS) {
    if (/^(constructor|build|code|explain|mod|with|toString|play|hit|groove|drone|tune)$|^_/.test(k) || typeof S.Pattern.prototype[k] === 'function') continue;
    S.Pattern.prototype[k] = function () {
      throw new MorlamError(`.${k}() needs an instrument, but inside a change (x => …) x is a plain Strudel pattern`, { hint: `put .${k}() on the instrument before the change, e.g. ${k === 'follow' ? "so.follow(phin.play('1 2 3 5'))" : k === 'fill' ? "kick.hit('x x x x').fill(4)" : `phin.play('1 2 3 5')${BEFORE[k] ?? ''}`}.lastOf(4, x => x.fast(2))`, code: 'change', where: { text: `.${k}(` } });
    };
  }
  // run a change once on a test pattern while the code is evaluated, so a mistake inside it shows as an error now
  // instead of silence later (Strudel calls it only while playing)
  const probeChange = (fn, who) => {
    if (typeof fn !== 'function') return;
    try { fn(S.pure({ note: 60, s: 'triangle' })); }
    catch (e) { if (e instanceof MorlamError) throw new MorlamError(`${who}: ${e.short ?? e.message}`, { hint: e.hint, code: e.code, where: e.where }); }
  };
  // names from before the standard: they stop with an error that names the standard one
  const RENAMED = { loud: 'gain', space: 'room', tone: 'lpf', each: 'lastOf', maybe: 'sometimesBy', left: 'pan', right: 'pan' };
  for (const [old, now] of Object.entries(RENAMED)) {
    Part.prototype[old] = function () {
      const how = { maybe: ".sometimesBy(chance, change), e.g. .sometimesBy(.3, 'trail')", left: '.pan(x) (0 = left, .5 = center, 1 = right)', right: '.pan(x) (0 = left, .5 = center, 1 = right)' }[old] ?? `.${now}()`;
      throw new MorlamError(`.${old}() is not a Morlam name; write ${how}`, { hint: 'Morlam uses the same names as Strudel where Strudel has one', code: 'renamed', where: { text: `.${old}(` } });
    };
  }

  // .echo(): Strudel's echo(times, time, feedback) works as in Strudel; .echo() alone was Morlam's old name for .delay()
  Part.prototype.echo = function (...args) {
    oldName('echo', args);
    return this._mod(`Strudel .echo()`, (p) => p.echo(...args), callCode('echo', args));
  };
  PART_METHODS.add('echo');
  // Morlam's old meanings of Strudel names stop with an error everywhere: on an instrument, on a stack or a song, and on
  // x inside a change (x => x.soft()), so no old file plays something else without saying so
  // a number that is NaN plays nothing and says nothing (in Strudel too): it comes from arithmetic on a pattern text,
  // const level = '<.5 .8>' … .gain(level * .5). Stop with an error that says how to write it
  // methods that take notes, rhythms or names have their own errors for a wrong value
  const TEXT_METHODS = new Set(['play', 'hit', 'groove', 'fill', 'tune', 'style', 'only', 'avoid', 'syllable', 'follow', 'answer', 'lai', 'drone', 'timbre', 'sing']);
  function noNaN(prop, args) {
    if (TEXT_METHODS.has(prop)) return;
    const bad = (a, d = 0) => (typeof a === 'number' && Number.isNaN(a)) || (d < 2 && Array.isArray(a) && a.some((x) => bad(x, d + 1)))
      || (d < 2 && a && Object.getPrototypeOf(a) === Object.prototype && Object.values(a).some((x) => bad(x, d + 1)));   // .set({ gain: NaN })
    if (!args.some(bad)) return;
    const name = prop === 'slider' ? 'slider()' : `.${prop}()`, plain = /^(range|rangex|range2|segment|early|late|slider)$/.test(prop);
    const fix = prop === 'gain' ? "a second .gain() multiplies, so write .gain(level).gain(.5), or write the numbers out: .gain('<.25 .4>')"
      : plain ? `${name} takes plain numbers: write the number itself, e.g. ${prop === 'slider' ? 'slider(.4, 0, 1)' : `sine.${prop === 'segment' ? 'segment(16)' : prop + '(.25, 1)'}`}`
      : `write the numbers out, e.g. .${prop}('<400 800>') in place of .${prop}('<200 400>' * 2)`;
    throw new MorlamError(`${name} got NaN ("not a number"), so it would play nothing`, { hint: `this happens when a pattern text such as '<.5 .8>' is used in arithmetic: '<.5 .8>' * .5 is NaN in JavaScript. ${fix[0].toUpperCase() + fix.slice(1)}`, code: 'nan', where: { text: prop === 'slider' ? 'slider(' : `.${prop}(`, nan: true } });
  }
  function oldName(prop, args) {
    noNaN(prop, args);
    if (prop === 'soft' && !args.length) throw new MorlamError('.soft() is not a Morlam name any more; write .gain(.5)', { hint: 'Morlam uses the same names as Strudel: .gain(.5) is half as loud', code: 'renamed', where: { text: '.soft(' } });
    if (prop === 'echo' && args.length < 3) throw new MorlamError('.echo() needs three numbers, as in Strudel: .echo(times, time, feedback)', { hint: "e.g. .echo(3, 1/8, .5) repeats each note 3 times, 1/8 bar apart; .echo(.5) was the old Morlam name of .delay(.5)", code: 'renamed', where: { text: '.echo(' } });
    if (prop === 'room' && args.length > 1) throw new MorlamError(`.room() takes one number, as in Strudel; the size of the room is .size(): .room(${argCode(args[0])}).size(${argCode(args[1])})`, { hint: '.size(.6) is a medium room, .size(.9) a big hall', code: 'renamed', where: { text: '.room(' } });
  }
  // x inside a change (.off(1/8, x => x.gain(.5)), .lastOf(4, x => …)) is a plain Strudel pattern. It is wrapped so that
  // .gain() there scales the level as everywhere in Morlam (the accents and the balance stay), and the old names stop
  const inside = (x) => (x instanceof S.Pattern && !x.__inside ? new Proxy(x, {
    get(t, prop) {
      if (prop === '__inside') return true;
      const v = t[prop];
      if (typeof prop !== 'string' || typeof v !== 'function' || prop.startsWith('_') || prop === 'constructor' || !(prop in S.Pattern.prototype)) return v;
      return (...a) => {
        oldName(prop, a);
        if (prop === 'gain' && a.length === 1) return inside(t.mul(S.gain(volume(a[0]))));
        const out = v.apply(t, a.map(insideFn));
        return out instanceof S.Pattern ? inside(out) : out;
      };
    },
  }) : x);
  const insideFn = (f) => (typeof f === 'function' && !f.__inside && !(f instanceof S.Pattern) ? Object.assign((x, ...r) => f(inside(x), ...r), { __inside: true, toString: () => f.toString() }) : f);
  // Proxy: (1) calling a Strudel method keeps it a Part (so .gain() etc. still work); (2) suggests a name on typos
  const BENIGN = new Set(['then', 'toJSON', 'constructor', 'length', 'prototype', 'asymmetricMatch', 'nodeType', 'tagName', '$$typeof', 'valueOf', 'inspect']);
  function guard(part) {
    return new Proxy(part, {
      get(t, prop, recv) {
        if (typeof prop === 'string' && RENAMED[prop]) return Reflect.get(t, prop, recv);
        if (typeof prop === 'symbol' || prop in t) {
          const v = Reflect.get(t, prop, recv);
          if (typeof v === 'function' && typeof prop === 'string' && PART_METHODS.has(prop) && !prop.startsWith('_') && prop !== 'constructor')
            return function (...args) { noNaN(prop, args); return v.apply(this, args); };
          if (typeof v === 'function' && typeof prop === 'string' && !PART_METHODS.has(prop) && !prop.startsWith('_')
            && !INTERNAL.has(prop) && prop in S.Pattern.prototype) {
            return (...args) => {
              // Strudel names that mean something else than people expect: .filter(fn) keeps some notes, .octave() is a synth control
              if (prop === 'filter' && typeof args[0] !== 'function') throw new MorlamError(`.filter() keeps only the notes that pass a test, so .filter(${argCode(args[0])}) plays nothing`, { hint: '.lpf(800) cuts the highs above 800 Hz', code: 'method', where: { text: '.filter(' } });
              if ((prop === 'fast' || prop === 'slow') && (args.length === 0 || args[0] == null || (typeof args[0] === 'number' && args[0] <= 0) || (typeof args[0] === 'string' && /^\s*(-|0+(\.0*)?\s*$)/.test(args[0])))) throw new MorlamError(`.${prop}() needs a number above 0`, { hint: prop === 'fast' ? '.fast(2) plays it twice as fast' : '.slow(2) plays it half as fast, so it takes 2 bars', code: 'range', where: { text: `.${prop}(` } });
              if (prop === 'octave') throw new MorlamError(`.octave() does not move ${t._inst}'s notes`, { hint: ".up() is one octave higher and .down() one lower; in the notes, 1' is the octave above 1 and 5- the 5 below", code: 'method', where: { text: '.octave(' } });
              oldName(prop, args);
              for (const a of args) if (typeof a === 'function' && !(a instanceof S.Pattern)) probeChange(insideFn(a), `.${prop}()`);   // a mistake inside x => … shows now
              // Strudel's .velocity(x) replaces each note's velocity, which is where Morlam keeps .gain(x): keep the .gain(x), so
              // .gain(.5).velocity(.8) plays at .4 in either order, as in Strudel
              // (and a number stack(…).gain() before it, kept in vmul; one after it comes later anyway)
              const vm = t._spec.vmul ?? 1, keepV = (sp) => (typeof sp?.loud === 'number' ? sp.loud : 1) * vm;
              if (prop === 'velocity') return t._mod('Strudel .velocity()', (p, sp) => { const v = p.velocity(...args); return keepV(sp) !== 1 ? v.mul(S.velocity(keepV(sp))) : v; },
                (sp) => `${callCode('velocity', args)}${keepV(sp) !== 1 ? `.mul(velocity(${+keepV(sp).toFixed(4)}))` : ''}`);
              return t._mod(`Strudel .${prop}()`, (p) => p[prop](...args.map(insideFn)), callCode(prop, args)); }
          }
          return v;
        }
        if (prop.startsWith('_') || BENIGN.has(prop)) return undefined;
        const g = didYouMean(prop, [...PART_METHODS].filter((k) => !k.startsWith('_') && k !== 'constructor' && k !== prop));
        if (g) throw new MorlamError(`${t._inst} has no ".${prop}()"`, { hint: `Did you mean ".${g}()"?`, code: 'method', where: { text: '.' + prop } });
        return undefined;
      },
    });
  }
  // Strudel methods the engine uses internally; never wrap these as Parts
  // Strudel's moving numbers keep their own code, so code() can write .lpf(sine.range(200, 900).slow(4)) out again
  const MOVES = ['range', 'rangex', 'range2', 'fast', 'slow', 'early', 'late', 'segment'];
  function coded(pat, src) {
    pat.__code = src;
    for (const m of MOVES) {
      const f = pat[m];
      if (typeof f === 'function') pat[m] = (...a) => { const c = a.map((x) => String(argCode(x))), out = f.apply(pat, a); return c.some((x) => x.includes(LOST)) ? out : coded(out, `${src}.${m}(${c.join(', ')})`); };
    }
    return pat;
  }
  for (const k of ['sine', 'sine2', 'cosine', 'cosine2', 'saw', 'saw2', 'isaw', 'isaw2', 'tri', 'tri2', 'itri', 'itri2', 'square', 'square2', 'perlin', 'rand', 'rand2']) if (S[k] instanceof S.Pattern && !S[k].__code) coded(S[k], k);
  let fnNames = null;
  const LOST = '…';   // a value whose code is not known
  const nativeName = (f) => (fnNames ??= new Map(Object.keys(S).filter((k) => typeof S[k] === 'function').map((k) => [S[k], k]))).get(f);   // rev, not its inside
  const argCode = (a) => {
    if (typeof a === 'function') {
      return nativeName(a) ?? fnCode(a);
    }
    if (a instanceof S.Pattern) return a._morlam ? a.code() : a.__code ?? (a.__morlamSource != null ? fmt(a.__morlamSource) : LOST);
    return fmt(a);
  };
  // a function as it was typed: running a program puts each text into __s('…', 41) or m('…', 41), 41 = its place in the editor
  const TEXT = `('(?:\\\\.|[^'\\\\])*'|"(?:\\\\.|[^"\\\\])*")`;
  const unwrapped = (src) => src.replace(new RegExp(`\\bm\\(${TEXT}, *\\d+\\)`, 'g'), (_, t) => JSON.stringify(t.slice(1, -1).replace(/\\(['"])/g, '$1'))).replace(new RegExp(`\\b__s\\(${TEXT}, *\\d+(?:, *\\[[\\d,]*\\])?\\)`, 'g'), '$1').replace(/\b__slider\(\d+, */g, 'slider(').replace(/\b__t`/g, '`');
  // a change (x => …) as code. .gain() in it scales the level in Morlam, and replaces it in Strudel; a name from outside the
  // function (x => x.lpf(high)) is not in what code() writes, so such a function counts as not known
  const JS_WORDS = /^(?:const|let|var|return|function|if|else|for|of|in|while|do|new|typeof|true|false|null|undefined|this|async|await|switch|case|break|continue|default|throw|try|catch|finally|void|instanceof|class)$/;
  function fnCode(f, asTyped = false) {
    let src = unwrapped(f.toString()).replace(new RegExp(`\\.(${CHANGE_TAKERS.source.slice(4, -2)})\\(([^()'"]*)(['"])(\\w+)\\3\\)`, 'g'), (all, who, first, q, c) => (CHANGES[c] ? `.${who}(${first}x => x${CHANGES[c].code})` : all));
    let { code } = maskCode(src);
    const own = new Set([...code.matchAll(/(?:\(([^()]*)\)|([\p{L}_$][\p{L}\p{M}\p{N}_$]*))\s*=>|\bfunction\b[^(]*\(([^()]*)\)|\b(?:const|let|var)\s+([^=;]+)=/gu)].flatMap((m) => (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '').split(/[^\p{L}\p{M}\p{N}_$]+/u)));
    for (const [n] of code.matchAll(/(?<![\p{L}\p{M}\p{N}_$.])[\p{L}_$][\p{L}\p{M}\p{N}_$]*(?![\p{L}\p{M}\p{N}_$]|\s*:)/gu)) if (!own.has(n) && !JS_WORDS.test(n) && !(n in S) && !(n in globalThis)) return LOST;
    if (!asTyped) for (let at; (at = code.search(/\.gain\(/)) >= 0;) {
      let d = 0, k = at + 5;
      for (; k < code.length; k++) { if (code[k] === '(') d++; else if (code[k] === ')' && --d === 0) break; }
      src = `${src.slice(0, at)}.mul(gain(${src.slice(at + 6, k)}))${src.slice(k + 1)}`; code = maskCode(src).code;
    }
    return src;
  }
  // .lpf(300) as code; when a value is not known the action is a comment, so what code() writes still runs
  // the named changes are Morlam's: .lastOf(4, 'fast') is written .lastOf(4, x => x.fast(2))
  const argsCode = (who, args) => args.map((a) => { const c = CHANGE_TAKERS.test(who) && CHANGES[typeof a === 'string' ? a : a?.__morlamSource]; return c ? `x => x${c.code}` : String(argCode(a)); });
  // what a pattern or a number says in explain(), and its code (null when it is not known)
  const codeOf = (x) => { const c = String(argCode(x)); return c.includes(LOST) ? null : c; };
  const saidOf = (x) => codeOf(x) ?? 'follows a pattern';
  const levelCode = (x) => (codeOf(x) ? `.mul(velocity(${codeOf(x)}))` : callCode('gain', [x]));   // Strudel's .gain() would replace each part's own level
  const callCode = (who, args) => { const c = argsCode(who, args); return c.some((x) => x.includes(LOST)) ? `/* .${who}(…) is not written out here: copy it from your own code */` : `.${who}(${c.join(', ')})`; };

  const textOf = (x, who) => {
    if (typeof x === 'string') return x;
    if (x && typeof x.__morlamSource === 'string') return x.__morlamSource; // double-quoted string in the studio
    if (x instanceof S.Pattern) throw new MorlamError(`${who}: please use single quotes`, { hint: "in strudel.cc double quotes are read as Strudel mini-notation; write '…' (the Morlam studio accepts both)", code: 'quote' });
    const drum = /\.(hit|fill)\(/.test(who), words = who === 'sing()';
    throw new MorlamError(`${who}: needs ${words ? 'words' : drum ? 'a rhythm' : /\.play\(/.test(who) ? 'notes' : 'text'} in quotes`, { hint: `e.g. ${words ? "sing('we move after dark', '1 1 3 5  6 _ _ ~')" : drum ? "kick.hit('x x x x')" : "phin.play('1 2 3 5')"}`, code: 'type', where: { text: who.replace(/\(\)$/, '(').replace(/^\w+\./, '.') } });
  };
  // where a string was written: preprocess() turns every string in the code into __s('1 2 3', 41), 41 = where its text is in
  // the evaluated code (the offsets Strudel uses for its own "mini" strings). Songs build their notes in functions, with +,
  // .repeat() and join, so placeOf(text) finds each piece of the text among the strings of this run (longest first) and
  // maps every char back: then each note carries hap.context.locations [{ start, end }] (the studio outlines the playing token).
  // Text that was computed (not written anywhere) has no place.
  // LOC: text → offset, from the strings of the last preprocess() (the first place a text is written), and __s() moves
  // a text to the place of the call that is running now. CANDS: the texts, longest first, for matching built text.
  const LOC = new Map(); let locRun = -1, CANDS = [];
  const syncLoc = () => {
    if (locRun === LITERALS.run) return;
    locRun = LITERALS.run; LOC.clear();
    for (const [t, at] of LITERALS.list) if (!LOC.has(t)) LOC.set(t, at);
    CANDS = [...LOC.keys()].filter((k) => /\S/.test(k)).sort((a, b) => b.length - a.length);
  };
  // a place is an offset, or { at, esc } for a text with escapes (esc: the indexes of the letters written as \x)
  const posOf = (e, k) => (typeof e === 'number' ? e + k : e.at + k + e.esc.filter((i) => i < k).length);
  const __s = (x, at, esc) => {
    const t = typeof x === 'string' ? x : x?.__morlamSource;
    if (typeof t === 'string' && t && Number.isInteger(at)) { syncLoc(); LOC.set(t, Array.isArray(esc) && esc.length ? { at, esc } : at); }
    return x;
  };
  // Strudel reads strings as mini-notation (e.g. .lpf('<200 800>')): with its place when it was written, else with none
  // (the sound layer's own strings, like .s('phin'), would otherwise point at the first characters of the code)
  if (typeof S.setStringParser === 'function' && typeof S.m === 'function') S.setStringParser((str) => { syncLoc(); return S.m(str, LOC.has(str) && typeof LOC.get(str) === 'number' ? LOC.get(str) - 1 : -1); });
  const placeOf = (T) => {
    syncLoc();
    if (typeof T !== 'string' || !T || !LOC.size) return null;
    const pos = new Array(T.length);
    const step = [];   // how far the next letter is in the code: 1, more after an escape such as \'
    const fill = (p, a, n) => { for (let k = 0; k < n; k++) { pos[p + k] = posOf(a, k); step[p + k] = posOf(a, k + 1) - pos[p + k]; } };
    if (LOC.has(T)) fill(0, LOC.get(T), T.length);
    else {
      const cands = CANDS.filter((k) => T.includes(k));
      if (!cands.length) return null;
      for (let p = 0; p < T.length;) { const c = cands.find((k) => T.startsWith(k, p)); if (c) { fill(p, LOC.get(c), c.length); p += c.length; } else p++; }
    }
    // [s, e) of the text → its place: from the first placed char, as far as the chars stay together
    return (s, e) => {
      let f = s; while (f < e && pos[f] == null) f++;
      if (f >= e) return null;
      let k = f; while (k + 1 < e && pos[k + 1] != null && pos[k + 1] - pos[k] === step[k]) k++;
      return [pos[f], pos[k] + (step[k] ?? 1)];
    };
  };
  // a mini-notation string written by the user (gain('.5 1')): its leaves point at the editor, as in Strudel; internal ones have none
  const noLoc = (p) => p.withContext(({ locations, ...c }) => c);
  // a text with escapes gets no place here: Strudel's own parser would count its letters as written
  const miniOf = (x, user = true) => { if (user) syncLoc(); const at = user && LOC.has(x) && typeof LOC.get(x) === 'number' ? LOC.get(x) : null; const p = S.m ? S.m(x, at == null ? -1 : at - 1) : noLoc(S.mini(x)); p.__code = fmt(x); return p; };
  const OURS = new WeakSet(); // the locations Morlam made (the rest, from internal strings, are dropped in buildPart)
  const locObj = ([start, end]) => { const l = { start, end }; OURS.add(l); return l; };
  const withLocs = (pat, locs) => { if (!locs?.length) return pat; const ls = locs.map(locObj); return pat.withContext((c) => ({ ...c, locations: [...(c.locations ?? []), ...ls] })); };
  const numOrPat = (x, who) => {
    if (typeof x === 'string' && /\d/.test(x)) return miniOf(x);
    if (x instanceof S.Pattern || typeof x === 'number') return x;
    throw new MorlamError(`${who} needs a number${typeof x === 'string' ? `, not '${x}'` : ''}`, { hint: `e.g. ${who.replace('()', '(.4)')}`, code: 'type', where: { text: who.replace('()', '(') } });
  };
  const changeOf = (c, who) => {
    if (typeof c === 'function') { const fn = insideFn(c); probeChange(fn, who); return { en: 'custom change', fn, code: codeOf(c) ? `.apply(${codeOf(c)})` : callCode('apply', [c]) }; }
    // .lastOf(4) / .sometimes(): the change itself is missing
    if (c == null) { const call = who.replace(/\(.*\)$/, ''); const n = /\((\d+)/.exec(who)?.[1]; throw new MorlamError(`${call}() needs the change to make: which one?`, { hint: `e.g. ${call}(${n ? n + ', ' : ''}'fast')  (changes: ${Object.keys(CHANGES).join(', ')})`, code: 'change', where: { text: call + '(' } }); }
    const k = textOf(c, who);
    if (OLD_CHANGES[k]) throw new MorlamError(`${who}: "${k}" is an old name; write '${OLD_CHANGES[k]}'`, { hint: `changes: ${Object.keys(CHANGES).join(', ')}`, code: 'renamed', where: { text: k } });
    if (!CHANGES[k]) throw new MorlamError(`${who}: there is no change called "${k}"`, { hint: suggest(k, Object.keys(CHANGES)), code: 'change', where: { text: k } });
    return CHANGES[k];
  };

  // ── density (heterophony) ──
  const FOLLOW = {
    same: { win: null, en: 'the same notes' },
    eighth: { win: new R(1, 2), en: 'one note per half beat' },
    beat: { win: new R(1), en: 'one note per beat' },
    twobeats: { win: new R(2), en: 'one note per two beats' },
    bar: { win: null, bar: true, en: 'one note per bar' },
  };

  // ── tune library ──
  const TUNES = buildTuneIndex();
  function buildTuneIndex() {
    const list = [];
    // a classic with hand-corrected octaves (from morlam-theory/ensemble)
    list.push({
      id: 'noksai', title: 'lai nok sai bin kham thung (octaves corrected by hand)', thai: 'ลายนกไซบินข้ามทุ่ง', instrument: 'ponglang', source: 'suda12345678.blogspot.com, octaves corrected by the research thread',
      text: "~มซล ลด'ซล _มซล ลด'ซล  ~ด'ร'ม' ม'ซ'ร'ม' _ด'ร'ม' ม'ซ'ร'ม'  ~มซล ลด'ซล _มซล ลด'ซล  ~ม'ร'ด' ลด'ซล _ม'ร'ด' ลด'ซล  ~ซ'ม'ร' ด'ลซล _ซ'ม'ร' ด'ลซล  ~ซ'ม'ร' ม'ด'ม'ร' ม'ด'ม'ร' ด'ลซล  ~ด'ร'ม' ม'ซ'ร'ม' _ด'ร'ม' ม'ซ'ร'ม'  ม'ด'ม'ร' ด'ลซล ม'ด'ม'ร' ด'ลซล",
      kind: 'thai',
    });
    for (const [k, lines] of Object.entries(LAM_PHLOEN)) {
      if (k === 'p1_rubato') continue;
      list.push({ id: `phloen${k.slice(1)}`, title: `lai lam phloen, part ${k.slice(1)}`, thai: 'ลายลำเพลิน', instrument: 'phin', source: 'Sainaen Studio teaching score (YouTube)', text: lines.join(' '), kind: 'thai' });
    }
    LAI_LIBRARY.forEach((t, i) => {
      if (t.flags?.some((f) => /not an Isan tune|ไม่ใช่/.test(f)) || /เพลงชาติ/.test(t.title)) return;
      list.push({ id: `lib${i}`, title: t.title, instrument: t.instrument, source: t.source, mini: t.mini, style: t.style, beats: t.beats, flags: t.flags, kind: 'mini' });
    });
    return list;
  }
  function findTune(name) {
    const key = textOf(name, '.tune()');
    const t = TUNES.find((x) => x.id === key);
    if (!t) throw new MorlamError(`No tune called "${key}" in the library`, { hint: `${didYouMean(key, TUNES.map((x) => x.id)) ? `Did you mean "${didYouMean(key, TUNES.map((x) => x.id))}"? ` : ''}tunes() lists every tune id, e.g. ${TUNES.slice(0, 6).map((x) => x.id).join(', ')}`, code: 'tune', where: { text: String(key) } });
    return t;
  }
  function tuneEvents(t) {
    if (t.kind === 'thai') return parseMelody(t.text, t.title);
    // mini: "note@weight", one weight = a 16th note; in phrase style each [..] group = 1 beat
    const events = [];
    let pos = new R(0);
    if (t.style === 'phrase') {
      for (const g of t.mini.match(/\[[^\]]*\]|\S+/g)) {
        const notes = g.replace(/[[\]]/g, '').trim().split(/\s+/);
        const d = new R(1, notes.length);
        for (const n of notes) { events.push(n === '~' ? { rest: true, begin: pos, dur: d } : { begin: pos, dur: d, notes: [absNote(n)] }); pos = pos.add(d); }
      }
    } else {
      for (const tok of t.mini.split(/\s+/)) {
        const [n, w] = tok.split('@');
        const d = new R(Math.round((w ? +w : 1) * 4), 16);
        events.push(n === '~' ? { rest: true, begin: pos, dur: d } : { begin: pos, dur: d, notes: [absNote(n)] });
        pos = pos.add(d);
      }
    }
    let beats = Math.ceil(pos.v);
    if (pos.v < beats) events.push({ rest: true, begin: pos, dur: new R(Math.round((beats - pos.v) * 48), 48) });
    if (beats % state.beats) { const pad = state.beats - (beats % state.beats); events.push({ rest: true, begin: new R(beats), dur: new R(pad) }); beats += pad; }
    return { events, beats, warnings: t.flags ?? [], autoOctave: true };
  }
  const absNote = (n) => { const m = n.match(/^([a-g])(b|#)?(\d)$/); return { kind: 'abs', pc: m[1].toUpperCase(), acc: m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0, octave: +m[3], oct: 0 }; };

  // ── one Part → { pat, code, events, info } ──
  function buildPart(part) {
    const sp = part._spec, def = part.def, inst = part._inst;
    const laiObj = sp.lai ?? state.lai;
    const ctx = { lai: laiObj, center: def.center ?? 60, octave: sp.octave, who: inst };
    const info = { inst, kind: sp.kind, lai: laiObj, warnings: [] };
    // editor place of each note / hit (play, hit: the token; groove: its name)
    const locOf = (e) => (sp.locAll ? sp.locAll : e.absLoc ? e.absLoc : (sp.kind === 'melody' || sp.kind === 'rhythm') && sp.place && e.loc ? sp.place(e.loc[0], e.loc[1]) : null);
    let pat, code, events = [], beats = 4;
    const styleProfile = def.style;
    const slurArt = inst === 'so' ? 'legato' : 'hammer';

    if (sp.kind === 'empty') {
      throw new MorlamError(`"${inst}" has nothing to play yet`, { hint: `add ${def.kind === 'drum' ? ".hit('x . x .') or .groove()" : ".play('1 2 3 5'), .drone() or .tune('noksai')"}`, code: 'empty', where: { text: inst } });
    }

    if (def.kind === 'drum') {
      if (sp.kind !== 'rhythm') throw new MorlamError(`${inst} is percussion and cannot use .${sp.kind === 'melody' ? 'play' : sp.kind}()`, { hint: ".hit('x . x .') or .groove()", code: 'kind', where: { text: inst + '.' } });
      const strokes = def.strokes;
      const parsed = parseRhythm(sp.text, strokes, `${inst}.hit()`);
      info.warnings.push(...parsed.warnings); meterWarn(inst, parsed.warnings);
      beats = parsed.beats;
      let idx = 0;
      const { pat: raw } = eventsToPattern(parsed.events, beats, (e) => ({ stroke: e.stroke, velocity: (e.accent ? 1 : 0.78) * sp.loud * (strokes[e.stroke]?.soft ?? 1), n: idx++ }), locOf);
      events = parsed.events;
      const layers = [], codes = [];
      for (const [k, sdef] of Object.entries(strokes)) {
        if (!parsed.events.some((e) => e.stroke === k)) continue;
        const snd = soundOf(sdef.kit ? { ...sdef, rebuilt: `${sp.bank ?? KITS[0]}_${sdef.kit}` } : sdef, sp.prefer ?? state.prefer);
        info.sound ??= snd;
        let lp = raw.filterValues((v) => v.stroke === k);
        if (snd.type === 'sample' && snd.variants > 1) lp = lp.withValue((v) => ({ ...v, n: v.n % snd.variants }));
        const { pat: sp2, code: c2 } = applySound(lp, snd);
        layers.push(sp2);
                codes.push({ k, c2, snd });
      }
      pat = layers.length === 1 ? layers[0] : strudelStack(...layers);
      // code: one line per stroke
      const perStroke = codes.map(({ k, c2 }) => {
        return `s("${rhythmMini(parsed.events, k)}")${velCode(parsed.events.map((e) => (e.rest || e.stroke !== k ? null : (e.accent ? 1 : 0.78) * sp.loud * (strokes[k]?.soft ?? 1))), parsed.events)}${beats !== state.beats ? `.slow(${inBars(beats, state.beats)})` : ''}${c2}`;
      });
      code = perStroke.length === 1 ? perStroke[0] : `stack(\n    ${perStroke.join(',\n    ')}\n  )`;
      info.summary = `rhythm, ${beatsText(beats, state.beats)}, ${parsed.events.filter((e) => !e.rest).length} hits${sp.grooveName ? ` (groove "${sp.grooveName}": ${GROOVES[inst][sp.grooveName].en})` : ''}`;
    } else {
      let parsed;
      if (sp.kind === 'melody') parsed = parseMelody(sp.text, `${inst}.play()`);
      else if (sp.kind === 'tune') { parsed = tuneEvents(sp.tune); info.tune = sp.tune; }
      else if (sp.kind === 'rhythm') {
        // a melodic instrument playing a rhythm: x = tonic (degree 1 of the lai)
        const r = parseRhythm(sp.text, { x: { en: 'the home note (1)' }, o: { en: 'the fifth above it' } }, `${inst}.hit()`);
        parsed = { ...r, events: r.events.map((e) => (e.rest ? e : { ...e, notes: [{ kind: 'deg', deg: e.stroke === 'o' ? fifthOf(laiObj) : 1, oct: 0, acc: 0 }], accent: e.accent })) };
      } else if (sp.kind === 'drone') parsed = droneEvents(inst, sp, laiObj);
      else if (sp.kind === 'follow') parsed = followEvents(sp.source, sp.density, ctx);
      info.warnings.push(...(parsed.warnings ?? [])); meterWarn(inst, parsed.warnings);
      beats = parsed.beats;
      // resolve pitches
      let resolved = parsed.events.map((e) => (e.rest ? e : { ...e, midis: e.midis ?? e.notes.map((n) => resolveNote(n, ctx)) }));
      if (parsed.autoOctave) {
        const flat = smoothOctaves(resolved.map((e) => (e.rest ? null : e.midis[0])), ctx.center + sp.octave * 12);
        resolved = resolved.map((e, i) => (e.rest ? e : { ...e, midis: [flat[i]] }));
        info.warnings.push('the library score has no octave marks, so the smoothest octaves were chosen (may differ from the original)');
      }
      // range check
      const all = resolved.flatMap((e) => e.midis ?? []);
      if (all.length && def.range) {
        const lo = Math.min(...all), hi = Math.max(...all);
        if (lo < def.range[0] - 2 || hi > def.range[1] + 2) info.warnings.push(`range ${midiName(lo)}–${midiName(hi)} is outside the natural range of ${inst} (${midiName(def.range[0])}–${midiName(def.range[1])}) and may sound odd; move it with .up() or .down()`);
        else if (def.covers && (sp.prefer ?? state.prefer) !== 'synth' && (lo < def.covers[0] - 3 || hi > def.covers[1] + 3)) info.warnings.push(`range ${midiName(lo)}–${midiName(hi)} is outside the rebuilt samples of ${inst} (${midiName(def.covers[0])}–${midiName(def.covers[1])}); notes outside are pitch-shifted and may sound unnatural`);
        info.range = [lo, hi];
      }
      events = resolved;
      // technique per note: your own marks (:slide :grace :shake :plain) first, slurs = hammer-on / legato bow, the rest is up to automatic playing
      const artOf = (e) => (e.rest ? null : e.tech ?? (e.slur ? slurArt : null));
      const valueOf = (e) => {
        const vel = (e.accent ? 1 : e.velocity ?? 1) * sp.loud;
        const mk = (m) => { const v = { note: m }; if (vel !== 1) v.velocity = +vel.toFixed(3); if (artOf(e) && styleProfile) v.art = artOf(e); return v; };
        return e.midis.length === 1 ? mk(e.midis[0]) : e.midis.map(mk);
      };
      const built = eventsToPattern(resolved, beats, valueOf, locOf);
      pat = built.pat;
      let c = `note("${built.mini}")${built.slow !== 1 ? `.slow(${inBars(beats, state.beats)})` : ''}`;
      do { // do…while(false) instead of a label: the strudel.cc transpiler rewrites labels into .p()
      // khaen.drone(): with the dedicated drone sample (khaen_drone), one breath per bar, random start, overlapping (playing standard drone.in = 'always')
      const dprof = PLAYING[def.style]?.drone;
      if (sp.kind === 'drone' && !sp.text && dprof?.in === 'always' && (sp.prefer ?? state.prefer) !== 'synth' && bankLoaded(dprof.sample)) {
        const k = dprof.keys?.[PC_NAMES[((laiObj.center % 12) + 12) % 12]];
        if (k != null) {
          const [b0, b1] = [].concat(dprof.skip ?? [0.05, 0.4]);
          const vel = +(sp.loud ?? 1).toFixed(3);
          pat = S.s(dprof.sample).n(k).begin(S.rand.range(b0, b1 ?? b0)).attack(dprof.attack ?? 0.25).release(dprof.release ?? 0.5).clip(1);
          c = `s("${dprof.sample}").n(${k}).begin(rand.range(${b0}, ${b1 ?? b0})).attack(${dprof.attack ?? 0.25}).release(${dprof.release ?? 0.5}).clip(1)`;
          if (vel !== 1) { pat = pat.velocity(vel); c += `.velocity(${vel})`; }
          if (def.room) { pat = pat.room(def.room); c += `.room(${def.room})`; if (def.roomsize) { pat = pat.size(def.roomsize); c += `.size(${def.roomsize})`; } }
          code = c;
          events = resolved;
          info.style = 0;
          info.sound = { type: 'sample', bank: dprof.sample };
          info.summary = `drone (${dprof.sample}, one breath per bar)`;
          break;
        }
      }
      // sound + playing
      // drone: use the rebuilt sample (e.g. khaen's 8-second note) when loaded, otherwise the dedicated drone synth
      const prefer = sp.prefer ?? state.prefer;
      const snd = sp.kind === 'drone' && def.droneSynth
        ? (def.droneRebuilt && prefer !== 'synth' && bankLoaded(def.droneRebuilt) ? { type: 'sample', bank: def.droneRebuilt, variants: 1 } : { type: 'synth', name: def.droneSynth })
        : soundOf(def.sounds, prefer);
      const amount = sp.style ?? (styleProfile && sp.kind !== 'drone' ? 0.5 : 0);
      const hasManual = resolved.some(artOf);
      const useStyle = styleProfile && (amount > 0 || hasManual);
      const eo = { ...(sp.styleOpts ?? {}) };
      // instruments that always drone (khaen): the drone key follows the current lai; in synth mode or without a matching sample, pass the notes
      const prof = PLAYING[styleProfile];
      if (prof?.drone?.in === 'always' && eo.drone !== false && sp.kind !== 'drone') {
        const pcName = PC_NAMES[((laiObj.center % 12) + 12) % 12];
        if (snd.type === 'sample' && prof.drone.keys?.[pcName] != null && bankLoaded(prof.drone.sample)) { if (pcName !== 'a') eo.key = pcName; }
        else eo.droneNotes = laiObj.droneMidi;
      }
      const so = Object.keys(eo).length ? eo : null;
      const styleCall = `.${styleProfile}style(${amount}${so ? ', ' + optsCode(so) : ''})`;
      const doStyle = (pt) => playStyle(styleProfile, amount, pt, so);
      if (snd.type === 'sample') {
        const s1 = applySound(pat, snd, { clip: def.clip, attack: def.attack, release: def.release });
        pat = s1.pat; c += s1.code;
        if (useStyle) { pat = doStyle(pat); c += styleCall; }
        else if (snd.variants > 1) { pat = pat.n(miniOf(`<${[...Array(snd.variants).keys()].join(' ')}>`, false)); c += `.n("<${[...Array(snd.variants).keys()].join(' ')}>")`; }
      } else {
        if (useStyle) { pat = doStyle(pat); c += styleCall; }
        const s1 = applySound(pat, snd);
        pat = s1.pat; c += s1.code;
      }
      // the band's shared room (playing standard tone.room)
      if (def.room && snd.type === 'sample') { pat = pat.room(def.room); c += `.room(${def.room})`; if (def.roomsize) { pat = pat.size(def.roomsize); c += `.size(${def.roomsize})`; } }
      const vc = velCode(resolved.map((e) => (e.rest ? null : (e.accent ? 1 : e.velocity ?? 1) * sp.loud)), resolved);
      // slurs → .art("auto … hammer …") (auto = automatic playing decides)
      let ac = '';
      if (hasManual && styleProfile) {
        let L = 1;
        for (const e of resolved) L = lcm(L, e.dur.d);
        ac = `.art("${resolved.map((e) => { const w = Math.round(e.dur.v * L); return (e.rest ? '~' : artOf(e) ?? 'auto') + (w > 1 ? `@${w}` : ''); }).join(' ')}")`;
      }
      code = c.replace(/^(note\("[^"]*"\))/, `$1${vc}${ac}`);
      info.style = useStyle ? amount : 0;
      info.sound = snd;
      const notes = resolved.reduce((a, e) => a + (e.rest ? 0 : e.midis.length), 0);
      info.summary = `${{ melody: 'melody', tune: `tune "${sp.tune?.title}"`, rhythm: 'rhythm', drone: 'drone', follow: `follows another part (${FOLLOW[sp.density]?.en})` }[sp.kind]}, ${beatsText(beats, state.beats)}, ${notes} note${notes === 1 ? '' : 's'}`;
      } while (false);
    }
    // chan (speed layer)
    if (sp.chan === 3) { pat = pat.slow(2); code += '.slow(2)'; }
    if (sp.chan === 1) { pat = pat.fast(2); code += '.fast(2)'; }
    // the instrument's mix level (measured, see LEVELS in instruments.mjs)
    // multiplied (not set), so the per-note levels of the playing standard (accents, humanize, rolls) are kept
    const level = LEVELS[inst]?.[info.sound?.type] ?? LEVELS[inst]; // { sample, synth } when the two sources differ in loudness
    if (level != null) { pat = pat.mul(S.gain(level)); code += `.mul(gain(${level}))`; }
    if (def.orbit > 1) { pat = pat.orbit(def.orbit); code += `.orbit(${def.orbit})`; } // the synth bus, for kick.duck()
    pat = pat.withValue((v) => (v && typeof v === 'object' && !Array.isArray(v) ? { ...v, base: v.gain ?? 0.8 } : v));   // the level before any change, for .flicker()
    // the sound layer's own strings (.s('phin'), …) are read as mini-notation too and point at nothing in the editor: keep only the notes' places
    pat = pat.withContext((c) => (c.locations ? { ...c, locations: c.locations.filter((l) => OURS.has(l)) } : c));
    // custom changes
    for (const m of [...sp.mods.filter((m) => !m.last), ...sp.mods.filter((m) => m.last)]) { pat = m.fn(pat, sp); code += typeof m.code === 'function' ? m.code(sp) : m.code; }
    if (sp.muted) { pat = S.silence; code = `/* muted */ silence`; }
    // for visualization: every note carries its instrument name (superdough ignores it; code() does not print it)
    pat = pat.withValue((v) => (v && typeof v === 'object' && !Array.isArray(v) ? { ...v, inst } : v));
    info.beats = beats;
    return { pat, code, events, beats, info };
  }

  // velocity in Strudel: one number if all equal, otherwise a pattern with the same shape as the rhythm
  function velCode(vels, events) {
    const on = vels.filter((v) => v != null);
    if (!on.length || on.every((v) => v === 1)) return '';
    if (on.every((v) => v === on[0])) return `.velocity(${+on[0].toFixed(3)})`;
    let L = 1;
    for (const e of events) L = lcm(L, e.dur.d);
    return `.velocity("${events.map((e, i) => { const w = Math.round(e.dur.v * L); return (vels[i] == null ? '0' : +vels[i].toFixed(3)) + (w > 1 ? `@${w}` : ''); }).join(' ')}")`;
  }

  function rhythmMini(events, k) {
    let L = 1;
    for (const e of events) { L = lcm(L, e.dur.d); }
    return events.map((e) => { const w = Math.round(e.dur.v * L); return (e.rest || e.stroke !== k ? '~' : 'x') + (w > 1 ? `@${w}` : ''); }).join(' ');
  }

  // which degree is the fifth: 4 in the five-note lai, 5 in seven-note scales
  const fifthOf = (l) => (l.pcs.length === 7 ? 5 : 4);

  function droneEvents(inst, sp, laiObj) {
    let notes;
    if (inst === 'khaen' || inst === 'pad') notes = laiObj.droneMidi.map((m) => ({ midi: m }));
    else if (inst === 'phin' || inst === 'phinelec') notes = [{ deg: 1, oct: -1 }, { deg: fifthOf(laiObj), oct: -2 }]; // open strings: low tonic + the fifth below (lai yai = A3 + E3)
    else notes = [{ deg: 1 }];
    const toN = (x) => (x.midi != null ? { kind: 'midi', midi: x.midi } : { kind: 'deg', deg: x.deg, oct: x.oct ?? 0, acc: 0 });
    const text = sp.text ?? (inst === 'khaen' || inst === 'pad' || inst === 'so' ? 'x _ _ _' : 'x ~ x ~');
    // drone: - holds, parsed again with the melody rules
    const m = parseMelody(text.replace(/x/gi, '1'), `${inst}.drone()`);
    const events = m.events.map((e) => (e.rest ? e : { ...e, notes: notes.map(toN) }));
    return { events, beats: m.beats, warnings: [] };
  }

  function followEvents(source, density, ctx) {
    const src = source.build();
    const evs = src.events.filter((e) => !e.rest && e.midis);
    const beats = src.beats;
    const f0 = FOLLOW[density], f = f0.bar ? { ...f0, win: new R(state.beats) } : f0;   // a bar is as many beats as setcpm says
    let out;
    // a followed note points at the note it follows
    const pl = source._spec.place, absOf = (e) => e.absLoc ?? (pl && e.loc ? pl(e.loc[0], e.loc[1]) : null);
    if (!f.win) out = src.events.map((e) => ({ ...e, absLoc: absOf(e) }));
    else {
      out = [];
      const n = Math.round(beats / f.win.v);
      for (let i = 0; i < n; i++) {
        const t0 = f.win.mul(new R(i)), t1 = f.win.mul(new R(i + 1));
        // end-weighted: take the note sounding at the END of this window
        const probe = t1.v - 1e-6;
        const e = [...evs].reverse().find((x) => x.begin.v <= probe && x.begin.v + x.dur.v > probe) ?? [...evs].reverse().find((x) => x.begin.v < t1.v && x.begin.v >= t0.v);
        out.push(e ? { begin: t0, dur: f.win, midis: [e.midis[0]], absLoc: absOf(e) } : { rest: true, begin: t0, dur: f.win });
      }
    }
    // move into this instrument's range: shift the whole line by octaves near center
    const vals = out.filter((e) => !e.rest).map((e) => e.midis[0]).sort((a, b) => a - b);
    const med = vals[Math.floor(vals.length / 2)] ?? ctx.center;
    const shift = Math.round((ctx.center + ctx.octave * 12 - med) / 12) * 12; // .up() / .down() move the followed line too
    out = out.map((e) => (e.rest ? e : { ...e, midis: e.midis.map((m) => m + shift) }));
    // merge neighbouring rests
    return { events: out, beats, warnings: [] };
  }

  function explainPart(part) {
    const b = part.build();
    const d = part.def, i = b.info;
    const bits = [i.summary];
    if (i.range) bits.push(`range ${midiName(i.range[0])}–${midiName(i.range[1])}`);
    if (d.kind === 'pitched' && i.lai !== state.lai) bits.push(i.lai.label);
    if (i.sound) bits.push(i.sound.type === 'sample' ? `rebuilt sample ${i.sound.bank}` : `synth`);
    if (i.style) bits.push(`auto playing ${i.style}`);
    if (part._spec.chan !== 2) bits.push(`chan ${part._spec.chan} (${part._spec.chan === 3 ? 'half speed' : 'double speed'})`);
    const lines = [`${part._inst}: ${bits.join(' · ')}`];
    for (const m of part._spec.mods) lines.push(`  + ${m.label}`);
    for (const w of i.warnings) lines.push(`  ⚠ ${w}`);
    return lines.join('\n');
  }

  // ── lai, tempo ──
  function resolveLai(name, key) {
    if (name && typeof name === 'object' && name.pcs) return name;
    const k = LAI_ALIASES[String(textOf(name, 'lai()'))];
    if (!k) throw new MorlamError(`There is no lai called "${name}"`, { hint: suggest(name, Object.keys(LAI)), code: 'lai', where: { text: String(name) } });
    if (key != null && keyOffset(key) == null) throw new MorlamError(`"${key}" is not a khaen key`, { hint: 'write an uppercase note name: A, G, D, Bb, F#', code: 'key', where: { text: String(key) } });
    return makeLai(k, key);
  }
  function lai(name, key) {
    if (name == null) return state.lai;
    state.lai = resolveLai(name, key);
    bump();
    return state.lai;
  }
  // scale('g:minor'): a Western scale instead of a lai; the numbers in .play() then count its notes (8 = the tonic an octave up)
  function scale(name, ...rest) {
    if (name == null) return state.lai;
    if (rest.length && typeof S.scale === 'function') return S.scale(name, ...rest); // Strudel's own scale(name, pattern)
    const t = textOf(name, 'scale()'), m = t.match(/^([a-g][b#]?):(.+)$/);
    if (!m || PC_NAMES == null || pcOf(m[1][0].toUpperCase() + m[1].slice(1)) == null) throw new MorlamError(`scale() needs a note and a scale name, not "${t}"`, { hint: "e.g. scale('g:minor') or scale('bb:major')", code: 'scale', where: { text: t } });
    if (!SCALES[m[2]]) throw new MorlamError(`There is no scale called "${m[2]}"`, { hint: suggest(m[2], Object.keys(SCALES)), code: 'scale', where: { text: t } });
    state.lai = makeScale(m[1], m[2]);
    bump();
    return state.lai;
  }
  // the speed and the bar: bpm beats a minute, `beats` beats in a bar (one Strudel cycle)
  function speed(bpm, beats) {
    if (!(bpm > 0))   // any speed above 0, as in Strudel
      throw new MorlamError(`setcpm() needs a speed of more than 0 beats a minute, not ${bpm}`, { hint: 'write beats a minute / beats in a bar, as in Strudel: setcpm(132/4) is 132 BPM in 4, setcpm(132/3) is 132 BPM in 3', code: 'tempo', where: { text: 'setcpm(' } });
    state.bpm = bpm; state.beats = beats; METER.beats = beats;
    bump();
    strudelSetcpm?.(bpm / beats);
    return bpm;
  }
  // tempo(132) was Morlam's name for Strudel's setcpm(132/4)
  function tempo(bpm) { throw new MorlamError(`tempo() is not a Morlam name any more; write setcpm(${typeof bpm === 'number' ? bpm : 132}/4), as in Strudel`, { hint: 'setcpm(beats a minute / beats in a bar): setcpm(132/4) is 132 BPM in 4, setcpm(132/3) is 132 BPM in 3', code: 'renamed', where: { text: 'tempo(' } }); }
  // Strudel's setcpm(cycles a minute). Written setcpm(132/3), the 3 is the beats in a bar: the studio and Node pass it on
  // as setcpm(132/3, 3). A plain setcpm(33) is as in Strudel: 33 bars a minute, of 4 beats
  function setcpm(cpm, beats = 4) {
    if (typeof cpm !== 'number' || !Number.isFinite(cpm)) throw new MorlamError(`setcpm() needs a number${cpm === undefined ? ' in the ( )' : `, not ${typeof cpm === 'string' ? `'${cpm}'` : cpm}`}`, { hint: 'setcpm(132/4) is 132 BPM in 4, setcpm(132/3) is 132 BPM in 3', code: 'tempo', where: { text: 'setcpm(' } });
    // setcpm(132/17) or setcpm(100/2.5): Strudel takes the speed, and so does Morlam; only 1 to 16 whole beats make a bar
    if (!(Number.isInteger(beats) && beats >= 1 && beats <= 16)) {
      warn(`setcpm(…/${+(+beats).toFixed?.(3) || beats}): a bar has 1 to 16 whole beats, so this plays at that speed with 4 beats a bar (write setcpm(132/3) for 3)`);
      beats = 4;
    }
    // a second setcpm() in the same code: only the last one counts, as in Strudel
    const bpm = +(cpm * beats).toFixed(6);
    if (state.speedSet && (state.speedSet.bpm !== bpm || state.speedSet.beats !== beats))
      warn(`setcpm() is in this code more than once; only the last one counts (${bpm} BPM, ${beats} beats a bar). Keep one setcpm() at the top`);
    state.speedSet = { bpm, beats };
    speed(bpm, beats);
    return cpm;
  }
  // the speed, the lai and the sung lines as they are now; what it returns puts them back (a program that did not run changes nothing that plays)
  function keep() {
    const { bpm, beats, lai: was, speedSet } = state, sung = [...state.sung];
    return () => { state.lai = was; speed(bpm, beats); state.speedSet = speedSet; state.sung.splice(0, Infinity, ...sung); };
  }
  setcpm.__morlam = true; setcps.__morlam = true;   // Morlam's own: never called as if it were Strudel's
  function setcps(cps) { if (typeof cps !== 'number' || !(cps > 0)) throw new MorlamError('setcps() needs a number of more than 0', { hint: 'setcps(.5) is 30 bars a minute; setcpm(132/4) is easier to read', code: 'tempo', where: { text: 'setcps(' } }); setcpm(cps * 60); return cps; }

  // ── band, sections, whole song ──
  const parts = (xs) => dedupeDrones(xs.flat(Infinity).filter((x) => x && x !== true));
  // if the same band already has khaen.drone(), the khaen melody drops its own drone (otherwise there are two)
  function dedupeDrones(ps) {
    const droneInsts = new Set(ps.filter((p) => p?._morlam && p._spec?.kind === 'drone').map((p) => p._inst));
    return ps.map((p) => (p?._morlam && p._spec?.kind !== 'drone' && droneInsts.has(p._inst) && PLAYING[p.def?.style]?.drone?.in === 'always' && p._spec.styleOpts?.drone == null
      ? p.with({ styleOpts: { ...(p._spec.styleOpts ?? {}), drone: false } }) : p));
  }
  // Strudel's own .gain replaces the level of every note, which would throw away the balance between the instruments. So on a band,
  // a section or a song .gain(x) multiplies, also after other methods: stack(…).outdoor(20).gain(.5) = stack(…).gain(.5).outdoor(20)
  const volume = (x) => {
    noNaN('gain', [x]);
    if (typeof x === 'number' && x > 10) throw new MorlamError(`.gain() of ${x} is far too loud`, { hint: '1 is the normal volume: .gain(.5) is half as loud, .gain(1.5) louder', code: 'range', where: { text: '.gain(' } });
    if (typeof x === 'string') x = miniOf(x);
    if (!(x instanceof S.Pattern) && (typeof x !== 'number' || x < 0)) throw new MorlamError('.gain() needs a number of 0 or more', { hint: 'e.g. stack(…).gain(.5) for half volume', code: 'range', where: { text: '.gain(' } });
    return x;
  };
  // a plain Strudel sound with no gain of its own plays at Strudel's default .8; stack(s('bd')).gain(.5) in Strudel plays it
  // at .5, so here its gain becomes 1 and the velocity carries the .5 (the same loudness; Morlam parts always carry a gain)
  // a second sung voice (harmony, double): as loud as the tune in gain, quieter in velocity, so a later .gain() keeps the
  // balance; Strudel's .velocity() would replace that, so .velocity() right after .harmony() or .double() keeps it too
  // (not .postgain(): songs set their last level with it)
  const quietVoice = (p, x) => p.withValue((v) => (v && typeof v === 'object' ? { ...v, velocity: (v.velocity ?? 1) * x } : v));
  // only the real sung line or harmony (a fade wraps them in a Proxy, which must stay); a stack() keeps its own balance
  const REAL = new WeakSet(), real = (x) => (REAL.add(x), x);
  const scaleGain = (p, k) => (REAL.has(p) && p._sung ? p._scaled(k) : REAL.has(p) && p.__twoScale ? p.__twoScale(k) : p._members && typeof p.gain === 'function' && !p._sections ? p.gain(k) : S.Pattern.prototype.withValue.call(p, (v) => (v && typeof v === 'object' && !Array.isArray(v) ? { ...v, gain: (v.gain ?? 1) * k } : v)));
  const twoVoices = (main, second, x) => real(Object.assign(strudelStack(main, quietVoice(second, x)), {
    velocity: (...a) => twoVoices(main.velocity(...a), second.velocity(...a), x),
    __twoScale: (k) => twoVoices(scaleGain(main, k), scaleGain(second, k), x),
    gain: (g) => (main._sung && second._sung ? twoVoices(main.gain(g), second.gain(g), x) : strudelStack(main, quietVoice(second, x)).gain(g)) }));
  const fullGain = (v) => (v && typeof v === 'object' && !Array.isArray(v) && v.gain == null ? { ...v, gain: 1 } : v);
  const mulLevel = (p, x) => p.mul(S.velocity(x)).withValue(fullGain);
  // stack(…).gain(.5): each part quieter by itself, in its own level (a number: the gain, so a .velocity() after it keeps it)
  // (a Morlam part keeps it in vmul too, for its .velocity())
  const quieter = (p, x) => (p._morlam ? p._mod(`stack volume ${saidOf(x)}`, (pp) => pp.mul(S.velocity(x)), levelCode(x)).with(typeof x === 'number' ? { vmul: (p._spec.vmul ?? 1) * x } : {})
    : typeof x === 'number' ? Object.assign(scaleGain(p, x), { _made: { members: [p], acts: [{ who: 'gain', args: [x], g: true }] } })
    : Object.assign(mulLevel(p, x), { _made: { members: [p], acts: [{ who: 'gain', args: [x] }] } }));
  // _bars: how long the section or the song is, for .fadeIn() and .fadeOut(), also after other methods
  function balanced(pat, bars = pat._bars) {
    if (bars != null) pat._bars = bars;
    // an action on a whole song keeps it a song: explain() and code() still list its sections, .from() still works;
    // an action on a stack() leaves a plain pattern, and _made says what it was made of
    const keepSong = (out, who, args) => {
      if (!(out instanceof S.Pattern) || out === pat) return out;
      if (!pat._sections) { const made = pat._made ?? (pat._members && { members: pat._members, acts: [] }); if (made) out._made = { members: made.members, acts: [...made.acts, { who, args }] }; return out; }
      out._sections = pat._sections; out._acts = [...(pat._acts ?? []), { who, args }];
      if (pat.from) out.from = (name) => { const f = pat.from(name); return who === 'gain' ? f.gain(...args) : f[who](...args); };
      return out;
    };
    if (!Object.hasOwn(pat, 'gain')) pat.gain = (x) => balanced(keepSong(mulLevel(pat, volume(x)), 'gain', [x]), bars);
    const all = new Proxy(pat, {
      get(t, prop) {
        const v = t[prop];
        if (typeof v !== 'function' || typeof prop !== 'string' || Object.hasOwn(t, prop) || prop.startsWith('_') || INTERNAL.has(prop) || !(prop in S.Pattern.prototype)) return v;
        // a proxy, because some methods carry more of them (.add.out)
        return new Proxy(v, { apply(f, self, args) { oldName(prop, args); const out = f.apply(t, args.map(insideFn)); return out instanceof S.Pattern && !Object.hasOwn(out, 'gain') ? balanced(keepSong(out, prop, args), bars) : out; } });
      },
    });
    for (const who of FADES) pat[who] = (...args) => fades.lasting(all, [{ who, args }]);
    return all;
  }
  function stackParts(...xs) {
    const ps = parts(xs);
    ps.forEach((p) => p._morlam && p.build()); // build now so errors show up here, not while playing
    const pat = strudelStack(...ps);
    pat._members = ps;
    // stack(...).bank('tr808'): the kit goes to every member that has drum kits (Strudel's own .bank would look for tr808_tr909_bd)
    pat.bank = (name) => {
      const withKits = ps.filter((p) => p._morlam && p.def?.kits);
      if (!withKits.length) throw new MorlamError('nothing in this stack() has drum kits', { hint: `.bank() works on ${INSTRUMENT_NAMES.filter((n) => INSTRUMENTS[n].kits).join(', ')}`, code: 'bank', where: { text: '.bank(' } });
      return stackParts(...ps.map((p) => (p._morlam && p.def?.kits ? p.bank(name) : p)));
    };
    pat.gain = (x) => { x = volume(x); return stackParts(...ps.map((p) => quieter(p, x))); };
    // stack(…).velocity(x): Strudel's, on every part by itself, so each part's own level stays (a Morlam part keeps its
    // .gain(), a harmony keeps its balance), the same loudness as in Strudel
    pat.velocity = (...a) => { noNaN('velocity', a); return stackParts(...ps.map((p) => (p._morlam ? p.velocity(...a) : Object.assign(p.velocity(...a), { _made: { members: [p], acts: [{ who: 'velocity', args: a }] } })))); };
    return balanced(pat);
  }
  // stack(…) is Strudel's. Morlam also keeps the balance inside it: .gain(.5) makes every part quieter in proportion
  // (Morlam's .gain, as on one instrument), .bank('tr808') changes every drum kit, and a khaen melody does not add a
  // second drone. Anything that is not a pattern (stack('bd', 'hh')) goes to Strudel's stack as it is
  function stack(...xs) { const all = xs.flat(Infinity).filter((x) => x && x !== true); return all.length && all.every((x) => x instanceof S.Pattern) ? stackParts(...xs) : strudelStack(...xs); }
  // band(…) was Morlam's name for stack(…); Strudel's own band(x) (bitwise AND of numbers, as in
  // n("7").band(3)) still works; on an instrument it changes nothing, as in Strudel on a sound
  function band(...args) {
    if (!args.length || args.some((a) => a instanceof S.Pattern || Array.isArray(a))) throw new MorlamError('band() is not a Morlam name any more; write stack(…), as in Strudel', { hint: "stack(khaen.drone(), phin.play('1 2 3 5'), kick.groove('four'))", code: 'renamed', where: { text: 'band(' } });
    return strudelBand(...args);
  }

  // a Section is a pattern too: evaluate just `solo` to loop that section (for rehearsing live)
  class Section extends S.Pattern {
    constructor(name, bars, members) {
      // every note carries its section name too (the studio lights up that section's line; code() does not print it)
      const made = (alone) => (members.length ? fades.within(strudelStack(...members), bars, alone).withValue((v) => (v && typeof v === 'object' && !Array.isArray(v) ? { ...v, section: name } : v)) : S.silence);
      const pattern = made(false), solo = made(true);   // in a song; by itself, over and over
      super((st) => solo.query(st));
      Object.assign(this, { name, bars, members, pattern, _members: members });
    }
    times(n) { return sectionOf(this.name, this.bars * n, this.members); }
  }
  // section(…).gain(.5) is still a section, so it can go into song()
  function sectionOf(name, bars, members) {
    const s = new Section(name, bars, members);
    s.gain = (x) => { x = volume(x); return sectionOf(name, bars, members.map((p) => quieter(p, x))); };
    // section(…).outdoor(30), .mul(…), .room(.3) …: the same on every part inside, and it stays a section
    for (const m of ['mul', 'outdoor', 'indoor', 'room', 'delay', 'lpf', 'hpf', 'size', '__room', 'pan', 'velocity', 'postgain', 'distort', 'crush', 'shape', 'up', 'down', 'transpose']) {
      if (m in s && !(m in S.Pattern.prototype)) continue;
      Object.defineProperty(s, m, { configurable: true, writable: true, value: (...a) => sectionOf(name, bars, members.map((p) => {
        if (typeof p[m] !== 'function') throw new MorlamError(`.${m}() does not work on every part of section "${name}"`, { hint: `put .${m}() on the parts inside section(), e.g. section('${name}', ${bars}, phin.play('1 2 3 5').${m}(…))`, code: 'section', where: { text: `.${m}(` } });
        return p[m](...a);
      })) });
    }
    return balanced(s, bars);
  }
  function section(...args) {
    let name = null;
    if (typeof args[0] === 'string' || args[0]?.__morlamSource) name = textOf(args.shift(), 'section()');
    const bars = args.shift();
    if (typeof bars !== 'number' || bars <= 0 || bars % 1)
      throw new MorlamError(typeof bars === 'number' ? `section() lasts a whole number of bars, 1 or more, not ${bars}` : `section() needs the number of bars${name ? ` after "${name}"` : ''}`, { hint: "e.g. section('intro', 4, khaen.drone())", code: 'section', where: { text: name ? `'${name}'` : 'section(' } });
    const members = parts(args);
    members.forEach((p) => p._morlam && p.build());
    return sectionOf(name ?? 'section', bars, members);
  }
  function song(...xs) {
    const secs = xs.flat(Infinity);
    secs.forEach((s, i) => { if (typeof s === 'string') throw new MorlamError(`song() takes the sections themselves, not their names in quotes ('${s}')`, { hint: `make it first, then use its name without quotes: const ${/^[a-z]\w*$/i.test(s) ? s : 'verse'} = section('${s}', 8, phin.play('1 2 3 5')) and song(${/^[a-z]\w*$/i.test(s) ? s : 'verse'})`, code: 'song', where: { text: `'${s}'` } }); });
    secs.forEach((s, i) => { if (!(s instanceof Section)) throw new MorlamError(`item ${i + 1} in song() is not a section`, { hint: s instanceof S.Pattern ? "song() takes sections, each with its name and its number of bars: song(section('a', 4, phin.play('1 2 3 5'), kick.hit('x x x x'))). If this was a section(…) with an action after it, put the action on the parts inside instead, or after song(…) for the whole song" : "first define sections with const intro = section('intro', 4, …), then write song(intro, verse, …)", code: 'song', where: { text: 'song(' } }); });
    const make = (list) => {
      // a sung line starts SING_PRE before its beat (its consonants); cut into sections, a line on a section's first beat
      // would start before the section and wrap to its end. So the voice is arranged PRE later, then moved back.
      const pre = (BREATH_IN * state.bpm) / (60 * state.beats);   // the earliest a sung line starts
      // each section tells its parts how many bars it has, so a grace note never leads past its end (src/playing.mjs)
      const bounded = (p, n) => new S.Pattern((st) => p.query(st.setControls({ ...st.controls, __morlamBars: n })));
      const arr = (f) => S.arrange(...list.map((s) => [s.bars, bounded(f(s.pattern), s.bars)]));
      const pat = state.sung.length
        ? strudelStack(arr((p) => p.filterValues((v) => !v?.sing)), arr((p) => p.filterValues((v) => v?.sing).late(pre)).early(pre))
        : arr((p) => p);
      pat._sections = list;
      pat.from = (name) => {
        name = textOf(name, '.from()');
        const i = list.findIndex((s) => s.name === name);
        if (i < 0) throw new MorlamError(`The song has no section called "${name}"`, { hint: suggest(name, list.map((s) => s.name)), code: 'song', where: { text: name } });
        return make(list.slice(i));
      };
      const out = balanced(pat, list.reduce((n, s) => n + s.bars, 0));
      // song(…).gain(.5) / .velocity(.5) with a number: on every section, so each part keeps its own level, as in Strudel
      const g0 = pat.gain, v0 = out.velocity;
      pat.gain = (x) => (typeof x === 'number' ? make(list.map((s) => s.gain(x))) : g0(x));
      pat.velocity = (...a) => (a.length === 1 && typeof a[0] === 'number' ? make(list.map((s) => s.velocity(...a))) : v0(...a));
      return out;
    };
    return make(secs);
  }

  // ── explaining and converting ──
  const actsCode = (acts) => acts.map(({ who, args, g }) => (who === 'gain' ? (g ? `.mul(gain(${+args[0]}))` : levelCode(args[0])) : who === 'all' ? allCode(args[0]) : callCode(who, args))).join('');
  const allCode = (f) => { const c = nativeName(f) ?? fnCode(f, true); return c === LOST ? callCode('all', [f]) : `.apply(${c})`; };   // all(f) and each(f) are Strudel's: f gets a plain pattern
  const actsSaid = (acts) => acts.map(({ who, args }) => `.${who}(${args.map(argCode).join(', ')})`).join('');
  // one thing inside explain(): an instrument, a sung line, a stack (with the actions after it), or a plain Strudel pattern
  function explainOne(p) {
    if (p?._morlam) return p.explain();
    if (p instanceof Section) p = { _sections: [p] };
    if (p?._sections) return explainSong(p);
    if (p?._sung && !Object.hasOwn(p, '_made')) return `sung: ${p._lines.map((l) => l.text).join(' / ')}\n${singGrid(p)}`;
    const made = p?._made ?? (p?._members && { members: p._members, acts: [] });
    if (!made) return '(Strudel pattern)';
    const list = made.members.map(explainOne);
    return made.acts.length ? [`${list.length > 1 ? 'these together' : 'this'}, then ${actsSaid(made.acts)}:`, ...list.map(indent)].join('\n') : list.join('\n');
  }
  const songFades = (x) => (x._fades ?? []).map(({ who, args: [a, every] }) => fades.check(who, a, every, who === 'fade' ? undefined : x._bars));
  function explain(x) {
    if (x == null) throw new MorlamError('explain() needs a part inside the ( )', { hint: "e.g. explain(phin.play('1 2 3 5')), or make a name first: const tune = phin.play('1 2 3 5') and then explain(tune)", code: 'type', where: { text: 'explain(' } });
    const out = [];
    out.push(`tempo ${state.bpm} BPM, ${state.beats} beats a bar (${+(60 * state.beats / state.bpm).toFixed(2)} s per bar), ${state.lai.label}`);
    out.push(explainOne(x));
    return out.join('\n');
  }
  function explainSong(x) {
    const out = [];
    {
      let bar = 1;
      for (const s of x._sections) {
        out.push(`\n▸ ${s.name}: bars ${bar}–${bar + s.bars - 1} (${s.bars} bars, about ${+(s.bars * 60 * state.beats / state.bpm).toFixed(1)} s)`);
        for (const p of s.members) out.push(indent(explainOne(p).replaceAll(fades.ALONE, '')));
        bar += s.bars;
      }
      for (const act of x._acts ?? []) out.push(`\nthe whole song: ${actsSaid([act])}`);
      for (const c of songFades(x)) out.push(`\nthe whole song ${c.says}`);
      out.push(`\ntotal ${bar - 1} bars, about ${Math.round((bar - 1) * 60 * state.beats / state.bpm)} s`);
    }
    return out.join('\n');
  }
  const indent = (s) => s.split('\n').map((l) => '  ' + l).join('\n');
  function code(x) {
    if (x == null) throw new MorlamError('code() needs a part inside the ( )', { hint: "e.g. code(phin.play('1 2 3 5')), or make a name first: const tune = phin.play('1 2 3 5') and then code(tune)", code: 'type', where: { text: 'code(' } });
    const partCode = (p) => {
      if (p?._morlam) return p.code();
      if (p instanceof Section) p = { _sections: [p] };
      if (p?._sections) return songCode(p);
      const made = p?._made ?? (p?._members && { members: p._members, acts: [] });
      return made ? `stack(\n  ${made.members.map(partCode).join(',\n').replaceAll('\n', '\n  ')}\n)${actsCode(made.acts)}`  : p?.__code?.startsWith('/*') === false ? p.__code : `silence ${p?.__code ?? '/* a Strudel pattern: copy it from your own code */'}`;   // what cannot be written out is silence, so the rest still runs
    };
    // plain Strudel does not know how long the section is: .fadeOut(4) becomes .fadeOut(4, 8)
    const forBars = (c, bars) => c.replace(/\.(fadeIn|fadeOut)\((\d*\.?\d+|'[^']*'|[\w$]+\([^()]*\))\)/g, `.$1($2, ${bars})`);
    const songCode = (x) => {
      const head = ['arrange('];
      for (const s of x._sections) head.push(`  [${s.bars}, stack( // ${s.name}\n    ${s.members.map((p) => forBars(partCode(p), s.bars)).join(',\n    ')}\n  )],`);
      return [...head, `)${actsCode(x._acts ?? [])}${songFades(x).map((c) => c.code).join('')}`].join('\n');
    };
    const body = partCode(x);
    const head = [`// Strudel code converted from Morlam ${VERSION}`, `// load first: sounds/morlam-synths.js, ${/\.(?:indoor|outdoor|up|down|mute)\(/.test(body) ? 'dist/morlam-for-strudel.js (.outdoor(), .up() and the like are in it)' : 'dist/morlam-playing.js (playing standard)'} and the sound pack sounds/strudel.json`, `setcpm(${state.bpm}/${state.beats})`, `globalThis.morlamBeats = ${state.beats}   // beats in a bar, for the playing standard`, ''];
    return [...head, body].join('\n');
  }

  // help('play') and so on: what it does, real code, what you hear
  const HELP_TOPICS = {
    play: ["phin.play('1 2 3 5'): notes for a melodic instrument. Each group between spaces is one beat.",
      "  '1 2 3 5'      four beats, one note each. The numbers are the notes of the lai: in lai yai 1 2 3 4 5 are A C D E G, 6 is 1 again an octave up, 7 is 2 up, up to 9 (= 4 up)",
      "  '1 2 _ 3'      _ makes the note before it last one more beat (2 lasts two beats; phin may touch a neighbouring note just before the 3, .plain() leaves that out)",
      "  '1 ~ 3 ~'      ~ is a rest",
      "  '12 3 5 6'     two notes in one group share the beat (1 and 2 are half a beat each); [1 2] does the same",
      "  \"1' 5-\"         ' after a note is one octave up, - one octave down (the ' needs \" \" around the notes)",
      "  '[1,3,5] _ _ _' notes inside [ ] with , between them play together (a chord, as in Strudel), here for four beats",
      "  '3:slide 3:grace 3:shake 3:plain'   how one note is played: slide into it, touch a neighbouring note first (phin from below, so and khaen from above), the instrument's long-note sound (bend, vibrato or roll), no ornament",
      "  '(35)'         a slur: the notes inside ( ) are played in one movement, together one beat",
      "  'a4 c5 e5 _'   note names with an octave also work, like Strudel"],
    hit: ["kick.hit('x x x x'): a rhythm for a drum. Each group between spaces is one beat.",
      "  'x x x x'      four hits, one per beat (four on the floor)",
      "  'X x x x'      UPPERCASE is louder",
      "  'x ~ x ~'      ~ is a rest",
      "  'xx x xxx x'   two letters in one group share the beat, three make a triplet",
      "  ching.hit('ching chap ching chap')   Thai drums also take their syllables; help('ching') lists them"],
    groove: ["ching.groove('chingchap'): a rhythm that is already written for that drum.", "  help('ching') or grooves() lists the names; kick.groove('four') is four on the floor"],
    drone: ["khaen.drone(): the long held notes of the lai, under the whole song. khaen.drone('x _ x _') breathes on beats 1 and 3."],
    sing: ["sing('we move after dark', '1 1 3 5  6 _ _ ~'): the singer sings each syllable on one note.",
      "  after has two syllables (af·ter), so these 4 words are 5 syllables for the 5 notes 1 1 3 5 6; explain() shows how each word was split",
      "  a - in a word sets the split yourself: fi-re is two syllables, fire is one",
      "  _ holds a syllable longer, ~ is a rest; a comma in the words makes the singer breathe there",
      "  in backticks `…` the words and the melody can have one line per sung line; then an error names the line",
      "  .guide() plays a plain tone instead of the voice, to check the rhythm right away"],
    stack: ["stack(a, b, c): parts that play at the same time, separated by commas (Strudel's stack).", "  stack(khaen.drone(), phin.play('1 2 3 5'), kick.hit('x x x x'))", "  stack(…).gain(.5) makes every part quieter and keeps their balance"],
    section: ["section('verse', 8, a, b): a part of the song: its name, how many bars it lasts, then the parts that play in it.", "  the parts loop until the bars are over"],
    song: ["song(intro, verse, chorus): the sections one after another, then it starts again from the top.",
      "  const intro = section('intro', 4, khaen.drone())", "  const verse = section('verse', 8, khaen.drone(), phin.play('1 2 3 5'))", "  song(intro, verse)"],
    setcpm: ["setcpm(120/4): Strudel's speed. 120 beats a minute, 4 beats in a bar, so a bar lasts 2 seconds. Write it once, at the top.", "  setcpm(120/3) is 3 beats in a bar (a waltz); one group in .play() and .hit() is still one beat"],
    lai: ["lai('yai'): which five notes 1 2 3 4 5 are. " + Object.entries(LAI).map(([k, l]) => `${k}: ${l.notes.join(' ')}`).join('; '), "  lai('yai', 'E') moves the same lai so that 1 is E"],
    gain: [".gain(.5): half as loud; .gain(1.2) a bit louder. The accents inside the part stay. .gain('<1 .5>') changes it every bar."],
    room: [".room(.5): Strudel's reverb, a room around the sound. 0 is dry, 1 is very wet. .size(.6) is how big the room is (.9 a big hall)."],
    lpf: [".lpf(800): Strudel's low-pass filter. Only what is below 800 Hz gets through: 200 is dark, 12000 is bright."],
    indoor: [".indoor(8): the sound stands 8 metres away in a big warehouse (from .3 to 16). .indoor(2, 'room') is in a small room (up to 4).",
      "  the distance changes how far it sounds, not how loud: .gain() does that", "  drag it while it plays: .indoor(slider(4, 1, 16))"],
    outdoor: [".outdoor(30): 30 metres away in the open (up to 200), with no echo. .outdoor(15, 'field') is a field (up to 50).",
      "  drag it while it plays: .outdoor(slider(30, 1, 100))"],
    fade: ["strings.play('[1,3] _ _ _').fade(2): the sound comes out of nothing over 2 bars, goes away over the next 2, and again.",
      "  .fade('1:3')          1 bar in, 3 bars out; .fade(.25) is one beat each way",
      "  .fadeIn(4)            the first 4 bars of the section; .fadeOut(4) its last 4. On a song(): the first and last bars of the song",
      "  works on any instrument, sing(), stack(), section() and song(); a held note fades while it sounds"],
    slider: ["slider(.5, 0, 1): a slider in the code that starts at .5 and goes from 0 to 1. Drag it while the music plays.", "  phin.play('1 2 3 5').gain(slider(.5, 0, 1))"],
    style: [".style(.7): how much the player decorates (slides, hammer-ons, rolls), from 0 (plain) to 1. .plain() is none."],
    fill: ["kick.hit('x x x x').fill(): a drum fill in the last bar of every 4 bars. .fill(8) every 8 bars."],
    follow: ["so.follow(phin.play('1 2 3 5'), 'beat'): so plays along with the phin, one note per beat. Other speeds: " + Object.keys(FOLLOW).join(', ')],
  };
  HELP_TOPICS.band = ['band() is now stack(), as in Strudel.', ...HELP_TOPICS.stack]; HELP_TOPICS.tempo = ['tempo(120) is now setcpm(120/4), as in Strudel.', ...HELP_TOPICS.setcpm];
  HELP_TOPICS.bright = ['.bright() is now .lpf(Hz), as in Strudel.', ...HELP_TOPICS.lpf]; HELP_TOPICS.soft = ['.soft() is now .gain(.5).', ...HELP_TOPICS.gain];
  HELP_TOPICS.notes = HELP_TOPICS.play; HELP_TOPICS.rhythm = HELP_TOPICS.hit; HELP_TOPICS.fadeIn = HELP_TOPICS.fadeOut = HELP_TOPICS.fade;
  // help() shows its text in the studio's output panel (and the terminal), and also gives it back
  function help(topic) { const t = helpText(topic); options.onPrint?.(t); return t; }
  function helpText(topic) {
    if (typeof topic === 'function' && topic.name) topic = topic.name;   // help(sing) works like help('sing')
    else if (topic?._inst) topic = topic._inst;                           // help(phin) like help('phin')
    if (topic != null) topic = textOf(topic, 'help()');
    if (!topic) return [
      'Morlam quick reference. The code at the start of each line can be pasted as it is; help(\'play\') tells more about one word.',
      '',
      '  setcpm(120/4)                     the speed: 120 beats a minute, 4 beats in a bar (one line at the top)',
      "  lai('yai')                        the five notes the numbers use: " + Object.keys(LAI).join(', '),
      "  phin.play('1 2 3 5')              four notes, one per beat; 1 is the home note of the lai",
      "  phin.play('1 2 _ [3 5]')          _ makes 2 last one more beat; [3 5] puts two notes in one beat; ~ is a rest",
      "  kick.hit('X x x x')               a rhythm: x is a hit, X a louder hit, ~ nothing",
      "  ching.groove('chingchap')         a rhythm that is already written (help('ching') lists them)",
      '  khaen.drone()                     the long held notes under a song',
      "  sing('we move', '1 2 _ _')        the singer sings one syllable per note",
      "  stack(phin.play('1 2 3 5'), kick.hit('x x x x'))        parts that play at the same time",
      "  song(section('intro', 4, khaen.drone()), section('verse', 8, phin.play('1 2 3 5'), kick.hit('x x x x')))",
      '                                    sections one after another: a name, how many bars, then the parts',
      '',
      "  these go after a part, e.g. phin.play('1 2 3 5').gain(.5):",
      '                 .gain(.5) half as loud · .up() an octave higher · .room(.5) a room · .delay(.3) an echo',
      "                 .indoor(8) 8 m away in a big warehouse · .outdoor(30) 30 m away outside · .lpf(800) darker",
      "                 .lastOf(4, x => x.fast(2)) twice as fast in every 4th bar · .sometimes(x => x.up()) now and then",
      '                 .fade(2) in and out of nothing, 2 bars each way · .fadeIn(4) .fadeOut(4) the first and last bars of a section',
      "  slider(.5, 0, 1)                  a slider you drag while it plays: .gain(slider(.5, 0, 1))",
      "  explain(phin.play('1 2')) says what it plays · code(phin.play('1 2')) shows it as plain Strudel ·" + ' tunes() grooves() list the library',
      '  instruments: ' + INSTRUMENT_NAMES.join(', '),
    ].join('\n');
    if (HELP_TOPICS[topic]) return HELP_TOPICS[topic].join('\n');
    const t = THAI_NAMES[String(topic)] ?? String(topic);
    if (INSTRUMENTS[t]) {
      const d = INSTRUMENTS[t];
      const g = GROOVES[t] ? `\n  grooves: ${Object.entries(GROOVES[t]).map(([k, v]) => `${k} (${v.en})`).join('; ')}` : '';
      const st = d.strokes ? `\n  strokes: ${Object.entries(d.strokes).map(([k, v]) => `${k} = ${v.en}`).join(', ')}` : '';
      const thai = Object.keys(THAI_NAMES).find((k) => THAI_NAMES[k] === t);   // only a Thai name that also works as code
      return `${t}: ${d.en}; role: ${d.role}${thai ? `; Thai name: ${thai} (${thai}.play(…) works too)` : ''}${d.tip ? `\n  ${d.tip}` : ''}${st}${g}`;
    }
    if (LAI[t]) { const l = LAI[t]; return `lai ${t} (${l.thai}): ${l.notes.join(' ')}, drone ${'[' + l.drone.map(midiName).join(',') + ']'}; ${l.mood}`; }
    return `No help for "${t}". ${suggest(t, [...Object.keys(HELP_TOPICS), ...INSTRUMENT_NAMES, ...Object.keys(LAI)])}`;
  }
  const tunes = () => TUNES.map((t) => `${t.id.padEnd(9)} ${t.title} (${t.instrument})`).join('\n');
  const grooves = (inst) => {
    inst = inst?._inst ?? inst;   // grooves(kick) like grooves('kick')
    if (inst && !GROOVES[inst]) throw new MorlamError(`${inst} has no built-in grooves`, { hint: `instruments with grooves: ${Object.keys(GROOVES).join(', ')}`, code: 'groove', where: { text: 'grooves(' } });
    return Object.entries(inst ? { [inst]: GROOVES[inst] } : GROOVES).map(([i, g]) => `${i}: ${Object.keys(g).join(', ')}`).join('\n');
  };

  // instrument objects: phin, khaen … (every method call returns a new Part; the original never changes)
  const instruments = Object.fromEntries(INSTRUMENT_NAMES.map((k) => [k, new Part(k)]));

  // print: send text to the studio's output panel (console in Node)
  // explain(…) and code(…) written in a program show their text by themselves; print(explain(…)) shows it once
  let shown = null;
  const print = (x) => { const t = typeof x === 'string' ? x : x?.__morlamSource ?? String(x); if (t !== shown) (options.onPrint ?? console.log)(t); shown = null; return t; };
  const showing = (f) => (x) => { const t = f(x); print(t); return (shown = t); };

  // slider(value, min, max, step): a live control, same name and argument order as Strudel.
  // The studio draws a slider at it and writes the dragged value to globalThis.__morlamSliders[k] (k = its order in the code);
  // preprocess() numbers every slider( call, so the value changes while playing without restarting. Elsewhere it stays at value.
  const makeSlider = (k, value, min = 0, max = 1, step) => {
    noNaN('slider', [value, min, max]);
    if (typeof value !== 'number') throw new MorlamError('the first argument of slider() is its starting value', { hint: 'e.g. .gain(slider(.5, 0, 1))', code: 'slider', where: { text: 'slider(' } });
    if (typeof min !== 'number' || typeof max !== 'number' || !(max > min)) throw new MorlamError('slider(value, min, max): min and max are numbers and max is larger', { hint: 'e.g. slider(800, 200, 4000)', code: 'slider', where: { text: 'slider(' } });
    const pat = k == null ? S.pure(value) : S.ref(() => globalThis.__morlamSliders?.[k] ?? value);
    coded(pat, `slider(${value}, ${min}, ${max}${step != null ? `, ${step}` : ''})`);   // slider(.4).rangex(200, 12000): code() still shows where the number comes from
    pat.__slider = { k, value, min, max, step };
    return pat;
  };
  const slider = (...a) => makeSlider(null, ...a);
  const __slider = (k, ...a) => makeSlider(k, ...a);
  // __t: plain JavaScript template strings (preprocess tags them so Strudel does not read them as mini-notation)
  const __t = (strs, ...vals) => strs.reduce((a, x, i) => a + x + (i < vals.length ? String(vals[i]?.__morlamSource ?? vals[i]) : ''), '');
  // choir was a synthetic "ah": the only voice in Morlam is sing(), so old code gets a clear error instead of silence
  const noChoir = () => { throw new MorlamError('choir is no longer an instrument: the only voice in Morlam is sing()', { hint: "for long soft chords write strings, e.g. strings.play('[a3,c4,e4] _ _ _')", code: 'renamed', where: { text: 'choir' } }); };
  const choir = new Proxy(noChoir, { get: (t, p) => (typeof p === 'string' && !/^(_|then$|constructor$|prototype$|name$|length$|toString$|valueOf$|toJSON$)/.test(p) ? noChoir() : t[p]) });
  const knob = () => { throw new MorlamError('knob() is an old name; write slider(value, min, max)', { hint: 'e.g. .gain(slider(.8, 0, 1)), same as Strudel', code: 'renamed', where: { text: 'knob(' } }); };

  // Thai instrument names are optional aliases: แคน is khaen, พิณ is phin …
  const thaiAliases = Object.fromEntries(Object.entries(THAI_NAMES).map(([th, en]) => [th, instruments[en]]));

  // hush(): stop playing (same name as Strudel). Returns silence marked __hush so the studio knows to stop.
  // ── sing(lyrics, melody): words sung on the beat ──
  // Lyrics: one line per line of text (each line is rendered whole by the singer). Words are split into syllables by the
  // dictionary (after → af·ter); a - inside a word sets the split yourself (fi-re). Melody: the same notation as the instruments, one note per syllable,
  // _ holds a syllable, ~ is a breath. setcpm() and lai() decide the real time and pitch, so the voice always fits the song.
  // The result is a pattern of sample events: the studio renders each line with the installed voice, caches it and plays it as the
  // sample "sung_<key>"; until a line is ready it stays silent (or plays the previous take of the same line).
  // Render contract (see VOICE.md): audio = SING_LEAD s before the first vowel + the line + SING_TAIL s, padded or cut to
  // exactly that length; syllable k's vowel starts at SING_LEAD + its time in the line.
  // PRE: how long before its vowel a sung line may start (consonant clusters like "str" take up to ~0.22 s). The line
  // event is moved that much earlier in the pattern (not with nudge, which Strudel's scheduler cannot do that far
  // ahead), so the vowel lands on the beat. A syllable inside a line takes at most half the time since the previous one.
  // BREATH_IN: a line that follows a rest starts this early, with an audible breath (the singer's lead is BREATH_LEAD)
  const SING_LEAD = 0.4, SING_TAIL = 0.6, SING_PRE = 0.25, SYL_PRE = 0.2, BREATH_IN = 0.6, BREATH_LEAD = 0.8;
  const hash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  // the checks of an instrument's .gain(), for a sung line
  function voiceGain(x) {
    noNaN('gain', [x]);
    if (typeof x === 'string' && !/[0-9]/.test(x)) throw new MorlamError(`.gain() needs a number, not '${x}'`, { hint: ".gain(.5) is half as loud, .gain(1.2) a bit louder; one per bar: .gain('<1 .5>')", code: 'type', where: { text: '.gain(' } });
    const most = typeof x === 'string' ? Math.max(...(x.replace(/[*\/!@:%?]\s*\d*\.?\d+/g, '').match(/\d*\.?\d+/g) ?? ['0']).map(Number)) : x;
    if (typeof most === 'number' && most > 10) throw new MorlamError(`.gain() of ${most} is far too loud`, { hint: '1 is the normal volume: .gain(.5) is half as loud, .gain(1.5) louder', code: 'range', where: { text: '.gain(' } });
    if (typeof x === 'number' && !(x >= 0)) throw new MorlamError('.gain() needs a number of 0 or more', { hint: 'e.g. .gain(.5) for half volume, .gain(1.2) a bit louder', code: 'range', where: { text: '.gain(' } });
    return volume(x);
  }
  // a sung line after a Strudel method (.room(), .pan(), .velocity() …) is a plain pattern; this keeps Morlam's .gain()
  // on it: once the level is set (set), a later .gain() makes it quieter again instead of replacing it (the author 12-25)
  // x => x.gain(.5) inside .lastOf(), .off() …: x keeps the level too
  function levelInside(a, set) { return typeof a === 'function' && !(a instanceof S.Pattern) ? (x, ...r) => a(keepLevel(x, set), ...r) : a; }
  function keepLevel(p, set) {
    if (!(p instanceof S.Pattern) || p._sung || p._morlam) return p;
    if (p.__keepLevel) { if (p.__set === set) return p; p = p.__target; }
    return new Proxy(p, {
      get(t, prop) {
        if (prop === '__keepLevel') return true;
        if (prop === '__set') return set;
        if (prop === '__target') return t;
        if (prop === 'gain') return (y) => { y = voiceGain(y); return keepLevel(set ? t.mul(S.gain(y)) : S.Pattern.prototype.gain.call(t, y), true); };
        if (prop === '_kl') return keepLevel;
        const v = Reflect.get(t, prop);
        if (typeof v !== 'function' || typeof prop !== 'string' || prop.startsWith('_') || INTERNAL.has(prop) || !(prop in S.Pattern.prototype)) return v;
        return new Proxy(v, { get(f, k) { const w = f[k]; return typeof w === 'function' ? (...a) => { const out = w(...a); return out instanceof S.Pattern ? keepLevel(out, set) : out; } : w; },
          apply(f, self, args) { const out = f.apply(t, args.map((a) => levelInside(a, set))); return out instanceof S.Pattern ? keepLevel(out, set) : out; } });
      },
    });
  }
  class Sung extends sungBase(S.Pattern, INTERNAL) {
    constructor(lines, beats, voice, level) {
      const B = state.beats, cyc = beats / B;
      // context: locations = the lyric line and its notes in the editor; marks = each syllable's own time (cycles from the
      // event's start, so they stay right after .early / .late) and place, for outlining the syllable as it is sung
      const cycOf = (l, beat) => (beat - (l.beat0 - l.preBeats)) / B;
      const lineHaps = lines.map((l) => ({ b: (l.beat0 - l.preBeats) / B, e: l.beat1 / B, v: { s: l.name, begin: (l.render.lead - l.pre) / l.total, gain: level, sing: l.render, inst: 'voice', lyric: l.text },
        c: l.locs ? { locations: l.locs.map(([start, end]) => ({ start, end })), marks: l.syls.map((y) => ({ begin: cycOf(l, y.beat0), end: cycOf(l, y.beat1), text: y.text, locations: y.locs.map(([start, end]) => ({ start, end })) })) } : {} }));
      const query = (st) => {
        const out = [];
        const c0 = Math.floor(st.span.begin.valueOf() / cyc) - 1, c1 = Math.ceil(st.span.end.valueOf() / cyc);
        for (let c = c0; c <= c1; c++) for (const h of lineHaps) {
          const wb = c * cyc + h.b, we = c * cyc + h.e;
          const b = Math.max(wb, st.span.begin.valueOf()), e = Math.min(we, st.span.end.valueOf());
          if (e <= b) continue;
          out.push(new S.Hap(new S.TimeSpan(S.Fraction(wb), S.Fraction(we)), new S.TimeSpan(S.Fraction(b), S.Fraction(e)), h.v, h.c));
        }
        return out;
      };
      super(query);
      REAL.add(this);
      Object.assign(this, { _lines: lines, _beats: beats, _voice: voice, _level: level, _sung: true, _kl: keepLevel });
    }
    // one event per syllable, cut out of the rendered line, in the original timing: then any Strudel change works per syllable
    syllables() {
      const ev = this._lines.flatMap((l) => l.syls.map((y) => ({ b: y.beat0 - y.preBeats, e: y.beat1, v: { s: l.name, begin: y.begin, end: y.end, pre: +(y.preBeats * 60 / l.render.bpm).toFixed(4), gain: this._level, sing: l.render, inst: 'voice', lyric: y.text }, locs: y.locs })));
      return keepLevel(timedEvents(ev, this._beats), this._gainSet);
    }
    // .guide(): hear the rhythm and pitch at once, before the singer is ready: a plain tone per syllable, in the exact
    // timing and pitch the singer will get (like a guide track). Swap .guide() for nothing to hear the voice.
    guide() {
      const ev = this._lines.flatMap((l) => l.syls.map((y) => ({ b: y.beat0, e: y.beat1, v: { note: y.midi, s: 'triangle', gain: 0.5 * this._level, attack: 0.005, release: 0.06, inst: 'voice', lyric: y.text }, locs: y.locs })));
      return timedEvents(ev, this._beats);
    }
    // .line(n): only line n (from 0) or several ('0 2'), in its place in the song: loop one line while you fix it
    line(which) {
      const want = String(which).trim().split(/\s+/).map(Number);
      const bad = want.find((i) => !(i >= 0 && i < this._lines.length));
      if (bad !== undefined) throw new MorlamError(`.line(): there is no line ${bad}; this lyric has ${this._lines.length} (0 to ${this._lines.length - 1})`, { hint: 'count lines from 0', code: 'sing', where: { text: '.line(' } });
      const idx = this._idx ?? this._lines.map((_, i) => i);
      const out = new Sung(this._lines.filter((_, i) => want.includes(i)), this._beats, this._voice, this._level);
      // _idx: which lines of the whole lyric, because .harmony(), .double() and .vib() sing it all again and keep the same lines
      return this.__mKeep(out, { _idx: idx.filter((_, i) => want.includes(i)) });
    }
    // a new sung line made from this one: the same lyric, and the same place in state.sung (_root) for the studio
    __mKeep(out, extra) {
      return Object.assign(out, { __code: this.__code, __melody: this.__melody, _args: this._args, _idx: this._idx, _root: this._root ?? this, _gainSet: this._gainSet }, extra);
    }
    // .gain(x): the first one sets the voice's level (as in Strudel), a second one makes it quieter again (the author 12-25),
    // and it stays a sung line, so .harmony(), .line() and another .gain() still work after it
    gain(x) {
      x = voiceGain(x);
      if (typeof x !== 'number') return keepLevel(this._gainSet ? this.mul(S.gain(x)) : S.Pattern.prototype.gain.call(this, x), true);
      const level = this._gainSet ? this._level * x : x;
      if (level > 10) throw new MorlamError(`.gain() ${+this._level.toFixed(3)} × ${x} is far too loud`, { hint: '1 is the normal volume: a second .gain() makes the first one quieter or louder', code: 'range', where: { text: '.gain(' } });
      return this.__mKeep(new Sung(this._lines, this._beats, this._voice, level), { _args: this._args && { ...this._args, opts: { ...this._args.opts, gain: level } }, _gainSet: true });
    }
    // stack(…).gain(.5) on a sung line: quieter, still a sung line (the first .gain() written on it is still the first)
    _scaled(k) { return this.__mKeep(new Sung(this._lines, this._beats, this._voice, this._level * k), { _args: this._args && { ...this._args, opts: { ...this._args.opts, gain: this._level * k } } }); }
    __mPick(p) { return this._idx == null ? p : p.line(this._idx.join(' ')); }
    // the whole lyric sung again with other options (.vib(), .vibmod()), in this line's level and lines
    _resing(o) {
      const a = this._args;
      return this.__mPick(this._same(sing(a.lyrics, a.melody, { ...a.opts, gain: this._level, ...o, _replace: this._root ?? this })));
    }
    _same(p) { p._gainSet = this._gainSet; return p;
    }
    // .harmony(n): a second voice n lai steps above (negative: below), sung as its own lines, quieter (default 2 steps)
    harmony(n = 2) {
      if (typeof n !== 'number' || !Number.isInteger(n) || n === 0) throw new MorlamError('.harmony() needs a whole number of lai steps', { hint: '.harmony(2) sings two steps above, .harmony(-2) two below', code: 'sing', where: { text: '.harmony(' } });
      const a = this._args;
      // .44 of the tune, kept in velocity, so a .gain() after it sets both voices and the balance stays
      return twoVoices(this, this.__mPick(this._same(sing(a.lyrics, a.melody, { ...a.opts, gain: this._level, _steps: n, _shift: a.shift }))), 0.44);
    }
    // .double(): the same line an octave lower, very quiet, to thicken the voice
    double() {
      const a = this._args;
      return twoVoices(this, this.__mPick(this._same(sing(a.lyrics, a.melody, { ...a.opts, gain: this._level, _shift: a.shift - 12 }))), 0.15);
    }
    // .vib(hz) / .vibmod(semitones): Strudel's vibrato names; for the voice they go to the singer (so the vibrato starts
    // after the note's onset, as a singer does) instead of wobbling the recording. .vibmod(0) turns it off.
    vib(hz) { return this._resing({ vib: +hz }); }
    vibmod(depth) { return this._resing({ vibmod: +depth }); }
    // the rhythm grid as text: one row per line, one column per sixteenth, the syllable where it starts, = while it lasts
    grid() { return singGrid(this); }
    // .syllable('0 0 1 3'): play syllables by number (counting from 0 over the whole lyric), like Strudel's slice(n, '0 0 1 3')
    syllable(indexes) {
      // on a new rhythm the cut starts with its consonant on the beat, as a chopped sample does
      const all = this._lines.flatMap((l) => l.syls.map((y) => ({ s: l.name, begin: y.begin, end: y.end, gain: this._level, sing: l.render, inst: 'voice', lyric: y.text })));
      const locs = this._lines.flatMap((l) => l.syls.map((y) => y.locs));
      const pat = typeof indexes === 'string' ? miniOf(indexes) : indexes instanceof S.Pattern ? indexes : S.pure(indexes);
      const pick = (i) => {
        const k = Math.round(+i);
        if (!(k >= 0 && k < all.length)) throw new MorlamError(`.syllable(): there is no syllable ${i}; this lyric has ${all.length} (0 to ${all.length - 1})`, { hint: "count from 0, e.g. .syllable('0 0 1 2')", code: 'sing', where: { text: '.syllable(' } });
        return k;
      };
      for (const h of pat.queryArc(0, 64)) pick(h.value);   // a wrong number is an error now, not silence while it plays ('<0 1 … 9>' has one a bar)
      // each cut points at its syllable in the lyric
      return pat.withHap((h) => { const k = pick(h.value); const L = locs[k] ?? []; return new S.Hap(h.whole, h.part, all[k], { ...h.context, locations: [...(h.context.locations ?? []), ...L.map(([start, end]) => ({ start, end }))] }); });
    }
  }
  const timedEvents = (ev, beats) => {
    const B = state.beats, cyc = beats / B;
    return new S.Pattern((st) => {
      const out = [];
      const c0 = Math.floor(st.span.begin.valueOf() / cyc) - 1, c1 = Math.ceil(st.span.end.valueOf() / cyc);
      for (let c = c0; c <= c1; c++) for (const x of ev) {
        const wb = c * cyc + x.b / B, we = c * cyc + x.e / B;
        const b = Math.max(wb, st.span.begin.valueOf()), e = Math.min(we, st.span.end.valueOf());
        if (e > b) out.push(new S.Hap(new S.TimeSpan(S.Fraction(wb), S.Fraction(we)), new S.TimeSpan(S.Fraction(b), S.Fraction(e)), x.v, x.locs?.length ? { locations: x.locs.map(([start, end]) => ({ start, end })) } : {}));
      }
      return out;
    });
  };
  // the voice sings clearly from D3 to E5 (below D3 the words blur); the shortest syllable that still sounds like a word; the longest comfortable note
  // FAST_RANGE (round range-1, LEONA): fast words blur above D5 and below G3 (130 bpm, a syllable every 0.115 s: Whisper 12% at
  // C4–D5, 45% five semitones higher, 27% ten lower, 5% five lower). Slower syllables stay clear higher (0.15 s: G5, 0.2 s: B5,
  // 0.3 s: D6), so only syllables under FAST_SYL count. Nothing is moved: a line with FAST_SHARE of its syllables that fast gets a warning
  const VOICE_RANGE = [50, 76], FAST_RANGE = [55, 74], FAST_SYL = 0.13, FAST_SHARE = 0.3, BREATH = 0.15, MIN_SYL = 0.09, LONG_NOTE = 6, LONG_LINE = 16;
  // lyrics → lines of syllables. Words split by the dictionary (after → af·ter); a - in a word sets the split (a-fter).
  // each syllable also gets loc: [start, end) in the lyric text (the word's letters, split in order)
  function lyricSyllables(lyrics) {
    const lines = []; { let o = 0; for (const raw of lyrics.split('\n')) { const lead = raw.length - raw.trimStart().length; if (raw.trim()) lines.push({ line: raw.trim(), at: o + lead }); o += raw.length + 1; } }
    return lines.map(({ line, at }) => {
      const bad = /[^A-Za-z0-9'’\-\s,.!?;:"()]/.exec(line);
      if (bad) throw new MorlamError(`sing(): "${bad[0]}" is not English; lyrics are written in English letters`, { hint: 'Morlam sings in English; write the words in English', code: 'sing', where: { text: bad[0] } });
      const num = /\d+/.exec(line);
      if (num) throw new MorlamError(`sing(): write the number ${num[0]} as a word`, { hint: 'e.g. 2 → two, 24 → twen-ty four', code: 'sing', where: { text: num[0] } });
      // a comma (or . ; : ! ?) after a word: the rest that follows it is an audible breath
      const toks = [...line.matchAll(/\S+/g)].filter((m) => /[a-z]/i.test(m[0]));
      const raw = toks.map((m) => m[0].replace(/’/g, "'"));
      const breathAfter = raw.map((w) => /[,.!?;:]["')]*$/.test(w));
      const words = raw.map((w) => w.replace(/[,.!?;:"()]/g, ''));
      const syls = [];
      words.forEach((w, wi) => {
        const word = w.replace(/-/g, '');
        let parts, stress;
        if (w.includes('-')) { parts = w.split('-').filter(Boolean); stress = syllablesOf(word).stress; if (stress.length !== parts.length) stress = '1' + '0'.repeat(parts.length - 1); }
        else ({ syls: parts, stress } = syllablesOf(w));
        // where each part is in the written word (- and punctuation skipped); if the parts do not spell the word, the whole word
        const w0 = at + toks[wi].index, src = toks[wi][0];
        const letters = [...src].map((ch, q) => [ch.toLowerCase(), w0 + q]).filter(([ch]) => /[a-z']/.test(ch));
        const spelled = parts.join('').toLowerCase() === letters.map(([ch]) => ch).join('');
        const lead = letters.length ? letters[0][1] : w0, tail = letters.length ? letters[letters.length - 1][1] + 1 : w0 + src.length;
        let q = 0;
        parts.forEach((t, k) => {
          const loc = spelled && t.length ? [letters[q][1], letters[q + t.length - 1][1] + 1] : [lead, tail];
          q += t.length;
          syls.push({ text: t, word, wi, k, of: parts.length, stress: stress[k] === '1', breath: k === parts.length - 1 && breathAfter[wi], loc });
        });
      });
      return { text: line, words, syls, loc: [at, at + line.length] };
    });
  }
  const showSyls = (l) => l.words.map((w, wi) => l.syls.filter((y) => y.wi === wi).map((y) => y.text).join('·')).join(' ');
  // no melody given: a draft from the words. Stressed syllables get a beat; a run of unstressed syllables shares beats
  // two to a beat (an odd one out gets a beat of its own, first); the line's last syllable gets two beats; each line is
  // filled to whole bars. Pitch moves over the lai: unstressed 3, stressed 5 or 4, line ends 2 then 1.
  function draftMelody(lines) {
    return lines.map((l, li) => {
      const groups = [];
      const ys = l.syls;
      const deg = (y, j) => (j === ys.length - 1 ? (li % 2 ? '1' : '2') : y.stress ? (groups.length % state.beats < state.beats / 2 ? '5' : '4') : '3');
      let j = 0;
      while (j < ys.length) {
        const last = j === ys.length - 1;
        if (last) { groups.push(deg(ys[j], j), '_'); j++; continue; }
        if (ys[j].stress) { groups.push(deg(ys[j], j)); j++; continue; }
        let run = 0;
        while (j + run < ys.length - 1 && !ys[j + run].stress) run++;
        if (run % 2) { groups.push(deg(ys[j], j)); j++; run--; }
        for (let r = 0; r < run; r += 2) { groups.push(`[${deg(ys[j], j)} ${deg(ys[j + 1], j + 1)}]`); j += 2; }
      }
      while (groups.length % state.beats) groups.push('~');
      return groups.join(' ');
    }).join('\n');
  }
  function singGrid(sung) {
    const rows = [];
    const beats = sung._beats;
    // bar numbers on the first beat, a dot on the other beats
    const ruler = Array.from({ length: beats }, (_, b) => (b % state.beats === 0 ? `|${String(b / state.beats + 1).padEnd(4)}` : '.   ')).join('') + '|';
    rows.push('bar  ' + ruler);
    sung._lines.forEach((l, i) => {
      const cells = Array(beats * 4).fill(' ');
      for (const y of l.syls) {
        const a = Math.round(y.beat0 * 4), z = Math.max(a + 1, Math.round(y.beat1 * 4));
        for (let k = a; k < z && k < cells.length; k++) cells[k] = '=';
        const t = y.text;
        for (let k = 0; k < t.length && a + k < z && a + k < cells.length; k++) cells[a + k] = t[k];
        if (t.length > z - a && a < cells.length) cells[Math.min(z, cells.length) - 1] = '…';
      }
      rows.push(`${String(i).padStart(3)}  ` + cells.map((c, k) => (k % (4 * state.beats) === 0 ? '|' : '') + c).join('') + '|');
    });
    return rows.join('\n');
  }
  // tapRhythm(taps, opts): turn key taps (seconds, one per syllable, from the start of the line's bar) into notation for
  // sing(), on a sixteenth grid. Each syllable holds until the next tap, at most 2 beats, then rests. opts.notes: the
  // pitches to write (default all 1; usually the melody's own notes, so only the rhythm changes); opts.bpm (the tempo).
  function tapRhythm(taps, opts = {}) {
    const bpm = opts.bpm ?? state.bpm, spb = 60 / bpm, grid = opts.grid ?? 4;
    if (!Array.isArray(taps) || !taps.length) throw new MorlamError('tapRhythm(): no taps', { hint: 'tap once per syllable', code: 'sing', where: { text: 'tapRhythm(' } });
    const notes = opts.notes ?? taps.map(() => '1');
    if (notes.length !== taps.length) throw new MorlamError(`tapRhythm(): ${taps.length} taps for ${notes.length} syllables`, { hint: 'tap once per syllable, then try again', code: 'sing', where: { text: 'tapRhythm(' } });
    let slots = taps.map((t) => Math.max(0, Math.round((t / spb) * grid)));
    for (let i = 1; i < slots.length; i++) if (slots[i] <= slots[i - 1]) slots[i] = slots[i - 1] + 1; // two taps in one sixteenth
    const last = slots[slots.length - 1];
    const total = Math.ceil((last + 2 * grid) / (state.beats * grid)) * state.beats * grid; // whole bars, with room to hold the last syllable
    const cells = Array(total).fill('~');
    slots.forEach((a, i) => {
      const end = Math.min(slots[i + 1] ?? total, a + 2 * grid);
      cells[a] = String(notes[i]);
      for (let k = a + 1; k < end; k++) cells[k] = '_';
    });
    // one group per beat, simplified: [x _ _ _] → x, [x _ y _] → [x y], [_ _ _ _] → _
    const groups = [];
    for (let b = 0; b < total / grid; b++) {
      let g = cells.slice(b * grid, b * grid + grid);
      if (g.every((c) => c === g[0]) && (g[0] === '_' || g[0] === '~')) { groups.push(g[0]); continue; }
      while (g.length > 1 && g.length % 2 === 0 && g.every((c, k) => k % 2 === 0 || c === (g[k - 1] === '~' ? '~' : '_'))) g = g.filter((_, k) => k % 2 === 0);
      groups.push(g.length === 1 ? g[0] : `[${g.join(' ')}]`);
    }
    const bars = [];
    for (let i = 0; i < groups.length; i += 4) bars.push(groups.slice(i, i + 4).join(' '));
    return bars.join('  ');
  }
  function sing(lyrics, melody, opts = {}) {
    lyrics = textOf(lyrics, 'sing()');
    if (melody && typeof melody === 'object' && !(melody instanceof S.Pattern) && !melody.__morlamSource) { opts = melody; melody = undefined; }
    // editor places of the two strings (harmony, double, vib reuse the main line's)
    const lyricAt = opts._at ? opts._at.lyrics : placeOf(lyrics);
    // Morlam has one voice (English; the App installs it); there is nothing to choose. The id 'chiaki' is a fixed
    // name from the first test voice, kept so the keys of lines already sung do not change; the App keeps sung lines per
    // installed voice (LEONA)
    if ('voice' in opts) throw new MorlamError('sing() has one voice, so there is no voice option', { hint: "remove voice: …; e.g. sing('we move after dark', '1 1 3 5  6 _ ~ ~')", code: 'sing', where: { text: 'voice' } });
    const voice = 'chiaki';
    const level = opts.gain ?? 0.8;
    const lyricLines = lyricSyllables(lyrics);
    if (!lyricLines.length) throw new MorlamError('sing() has no words', { hint: "e.g. sing('we move after dark', '1 1 3 5  6 _ _ ~')", code: 'sing', where: { text: 'sing(' } });
    const nSyl = lyricLines.reduce((a, l) => a + l.syls.length, 0);
    let drafted = false;
    if (melody === undefined || melody === null) { melody = draftMelody(lyricLines); drafted = true; }
    else melody = textOf(melody, 'sing()');
    const melodyAt = opts._at ? opts._at.melody : drafted ? null : placeOf(melody);
    // the melody can have one line per lyric line: then a mismatch is reported for that line
    // comments end at the end of their own line (so a // note after one melody line does not hide the next lines)
    const melLines = melody.split('\n').map((l) => l.replace(/\/\/.*$/, '').trim()).filter(Boolean);
    // a slur (12) is one syllable sung over several notes (a melisma), so it counts as one note here
    const unitsOf = (evs) => { const u = []; for (const e of evs) { if (e.rest) continue; const prev = u[u.length - 1]; if (prev && e.slurId && prev[0].slurId === e.slurId) prev.push(e); else u.push([e]); } return u; };
    const countNotes = (m) => unitsOf(parseMelody(m, 'sing()').events).length;
    // the whole text (comments and empty lines are spaces to the parser), so each note knows its place in the melody string
    const parsed = parseMelody(melody, 'sing()');
    const units = unitsOf(parsed.events);
    const notes = units.map((u) => u[0]);
    if (units.some((u) => u.some((e) => e.notes.length > 1))) throw new MorlamError('sing(): one voice sings one note at a time', { hint: "a chord [1,3] goes on another instrument, e.g. strings.play('[1,3] _ _ _'), next to the voice in stack()", code: 'sing', where: { text: melody } });
    const fixHint = (more) => more === 'notes'
      ? 'one note per syllable: add words, split a word with - (a-fter), or hold a syllable with _ instead of a new note'
      : 'one note per syllable: add notes, or write fewer syllables (a word with - sets its syllables: fi-re is two, fire is one)';
    if (melLines.length === lyricLines.length && melLines.length > 1) {
      melLines.forEach((m, i) => {
        const n = countNotes(m), l = lyricLines[i];
        if (n !== l.syls.length) throw new MorlamError(`sing(): line ${i + 1} "${l.text}" has ${l.syls.length} syllable${l.syls.length === 1 ? '' : 's'} (${showSyls(l)}) but its melody has ${n} note${n === 1 ? '' : 's'}`, { hint: fixHint(n > l.syls.length ? 'notes' : 'syls'), code: 'sing', where: { text: m } });
      });
    } else if (notes.length !== nSyl) {
      // find the first line where the notes run out of step, assuming earlier lines are right
      throw new MorlamError(`sing(): the words have ${nSyl} syllables but the melody has ${notes.length} notes. The words are sung as: ${lyricLines.map(showSyls).join(' / ')}`, { hint: fixHint(notes.length > nSyl ? 'notes' : 'syls') + '; tip: write the melody one line per lyric line, then the error names the line', code: 'sing', where: { text: melody } });
    }
    const ctx = { lai: state.lai, center: 62, octave: 0, who: 'sing()' };
    // a harmony line (.harmony(n)) moves every number n steps along the lai
    const steps = opts._steps ?? 0;
    const stepNote = (n) => { if (!steps) return n; if (n.kind !== 'deg') throw new MorlamError('.harmony() works on melodies written in numbers', { hint: 'write the melody with lai numbers (1 2 3 5) so the harmony can follow the lai', code: 'sing', where: { text: '.harmony(' } }); const len = ctx.lai.pcs.length, z = n.deg - 1 + steps, o = Math.floor(z / len); return { ...n, deg: z - o * len + 1, oct: (n.oct ?? 0) + o }; }; // 1 two steps down = 4 an octave lower
    let midis = units.flatMap((u) => u.map((e) => resolveNote(stepNote(e.notes[0]), ctx)));
    // keep the voice in its clear range: move the whole lyric by octaves if that puts more of it inside
    const outside = (sh) => midis.reduce((a, m) => a + Math.max(0, VOICE_RANGE[0] - (m + sh)) + Math.max(0, m + sh - VOICE_RANGE[1]), 0);
    let shift = 0;
    // octave marks (' -) or note names with an octave (d3) mean the octave was chosen: keep it as written
    const written = /['’]|[1-9ดรมฟซลท][#b]?-|\b[a-g][#b]?(?:\d|-)/i.test(melLines.join(' '));
    if (opts._shift !== undefined) { shift = opts._shift; midis = midis.map((m) => m + shift); } // harmony / double: the main line's octave
    else if (!written) for (const sh of [12, -12, 24, -24]) if (outside(sh) < outside(shift)) shift = sh;
    if (opts._shift !== undefined) { /* no notes for a harmony line */ }
    else if (shift) { midis = midis.map((m) => m + shift); warn(`sing(): the melody was moved ${Math.abs(shift) / 12} octave${Math.abs(shift) > 12 ? 's' : ''} ${shift > 0 ? 'up' : 'down'} to ${midiName(Math.min(...midis))}–${midiName(Math.max(...midis))}, where the singer is clear (${midiName(VOICE_RANGE[0])}–${midiName(VOICE_RANGE[1])}); add ' or - after a note to choose the octave yourself`); }
    else if (outside(0) > 0) warn(`sing(): some notes are outside the singer's clear range (${midiName(VOICE_RANGE[0])}–${midiName(VOICE_RANGE[1])}): ${midiName(Math.min(...midis))}–${midiName(Math.max(...midis))}; they may sound strained`);
    // fast lines out of FAST_RANGE: a warning for that line (round range-1). A syllable's time is until the next syllable
    // starts, so short rests (held through when sung) count with it
    { let q = 0, mi = 0;
      lyricLines.forEach((ll, li) => {
        const us = units.slice(q, q + ll.syls.length); q += ll.syls.length;
        const n = us.reduce((a, u) => a + u.length, 0), ms = midis.slice(mi, mi + n); mi += n;
        if (!us.length) return;
        const st0 = us.map((u) => u[0].begin.v), span = st0.slice(0, -1).map((b, j) => (st0[j + 1] - b) * 60 / state.bpm);
        if (span.filter((d) => d < FAST_SYL).length < FAST_SHARE * us.length) return;
        const lo = Math.min(...ms), hi = Math.max(...ms);
        if (hi <= FAST_RANGE[1] && lo >= FAST_RANGE[0]) return;
        warn(`sing(): ${steps ? 'the harmony of ' : ''}line ${li + 1} has fast words at ${midiName(lo)}–${midiName(hi)}; fast words are clearest between ${midiName(FAST_RANGE[0])} and ${midiName(FAST_RANGE[1])} (${hi > FAST_RANGE[1] ? 'higher' : 'lower'} they may blur): sing it ${hi > FAST_RANGE[1] ? 'lower' : 'higher'} or slower if the words are hard to follow`);
      }); }
    if (drafted) warn(`sing(): no melody given, so a draft was made from the word stress: \`${melody}\`. Copy it into sing() and change it`);
    const secPerBeat = 60 / state.bpm;
    // where each line starts and ends (beats), to find the rest before it (the first line follows the last one, looping)
    const bounds = []; { let q = 0; for (const ll of lyricLines) { const us = units.slice(q, q + ll.syls.length); q += ll.syls.length; const le = us[us.length - 1][us[us.length - 1].length - 1]; bounds.push([us[0][0].begin.v, le.begin.v + le.dur.v]); } }
    const vib = opts.vib, vibmod = opts.vibmod;
    let k = 0, mi = 0;
    const lines = lyricLines.map((ll, li) => {
      const sl = ll.syls;
      const us = units.slice(k, k + sl.length); k += sl.length;
      const ns = us.map((u) => u[0]);
      const lastE = us[us.length - 1][us[us.length - 1].length - 1];
      const beat0 = ns[0].begin.v, beat1 = lastE.begin.v + lastE.dur.v;
      const lineSec = (beat1 - beat0) * secPerBeat;
      if (lineSec > LONG_LINE) warn(`sing(): line ${li + 1} is ${lineSec.toFixed(1)} s long; split it into two lines so each is sung (and ready) sooner`);
      // a line after a rest of a beat or more (and at least BREATH_IN s) starts with an audible breath in, as a singer
      // takes one before a phrase: its event starts BREATH_IN s before the first vowel, the singer gets a longer lead
      const gapBefore = li ? beat0 - bounds[li - 1][1] : beat0 + parsed.beats - bounds[bounds.length - 1][1];
      const breathIn = opts.breaths !== false && gapBefore >= 1 - 1e-9 && gapBefore * secPerBeat >= BREATH_IN;
      const lead = breathIn ? BREATH_LEAD : SING_LEAD, linePre = breathIn ? BREATH_IN : SING_PRE;
      const total = lead + lineSec + SING_TAIL;
      // notes for the singer: syllable, its word (wi = which word in the line), pitch, duration in seconds; a gap before
      // the next syllable becomes a breath
      const render = { voice, lead, tail: SING_TAIL, total: +total.toFixed(4), bpm: state.bpm, ...(state.beats !== 4 ? { bpb: state.beats } : {}), ...(breathIn ? { breath: 'in' } : {}), ...(vib != null ? { vib } : {}), ...(vibmod != null ? { vibmod } : {}), notes: [] };
      const short = [];
      const syls = us.map((u, j) => {
        const e = u[0], uEnd = u[u.length - 1].begin.v + u[u.length - 1].dur.v;
        const midi = midis[mi];
        const t = (e.begin.v - beat0) * secPerBeat, d = (uEnd - e.begin.v) * secPerBeat;
        if (d < MIN_SYL) short.push(sl[j].text);
        if (d > LONG_NOTE) warn(`sing(): "${sl[j].text}" in line ${li + 1} is held ${d.toFixed(1)} s; add a breath (~) inside long notes if it wavers`);
        const next = ns[j + 1] ? (ns[j + 1].begin.v - beat0) * secPerBeat : lineSec;
        // a melisma: the syllable, then { text: '-' } for each further note of the slur (same vowel, new pitch)
        u.forEach((x, q) => render.notes.push(q === 0 ? { text: sl[j].text, word: sl[j].word, wi: sl[j].wi, midi: midis[mi++], dur: +(x.dur.v * secPerBeat).toFixed(4) } : { text: '-', midi: midis[mi++], dur: +(x.dur.v * secPerBeat).toFixed(4) }));
        // a breath shorter than BREATH s inside a line sounds choppy (found in a test song): the note is held through it instead
        const gap = next - (t + d);
        // a rest is silent; after a comma in the lyric it is an audible breath (breath: 'in')
        if (gap > 1e-6 && (gap >= BREATH || !ns[j + 1])) render.notes.push({ text: null, dur: +gap.toFixed(4), ...(sl[j].breath ? { breath: 'in' } : {}) });
        else if (gap > 1e-6) render.notes[render.notes.length - 1].dur = +(render.notes[render.notes.length - 1].dur + gap).toFixed(4);
        const prev = j ? t - (us[j - 1][0].begin.v - beat0) * secPerBeat : Infinity;
        const pre = j ? Math.min(SYL_PRE, prev / 2) : SING_PRE;
        const nextPre = ns[j + 1] ? Math.min(SYL_PRE, (next - t) / 2) : 0;
        const endT = ns[j + 1] ? next - nextPre : lineSec + SING_TAIL * 0.6;
        // editor places: the syllable in the lyric, and its note(s) in the melody (a slur from its first to its last note)
        const nl = melodyAt && e.loc ? melodyAt(e.loc[0], (u[u.length - 1].loc ?? e.loc)[1]) : null;
        const locs = [...(lyricAt && lyricAt(...sl[j].loc) ? [lyricAt(...sl[j].loc)] : []), ...(nl ? [nl] : [])];
        return { text: sl[j].text, midi, beat0: e.begin.v, beat1: uEnd, preBeats: pre / secPerBeat, begin: Math.max(0, (lead + t - pre) / total), end: Math.min(1, (lead + endT) / total), locs, noteLoc: nl };
      });
      if (short.length) warn(`sing(): in line ${li + 1}, ${short.length === 1 ? `"${short[0]}" is` : `${short.length} syllables (${short.slice(0, 4).join(' ')}${short.length > 4 ? ' …' : ''}) are`} shorter than ${MIN_SYL * 1000} ms at ${state.bpm} BPM and may not be clear; give them longer notes, or sing fewer words`);
      const key = hash(JSON.stringify(render));
      render.key = key; render.line = li; render.text = ll.text;
      // the line's places: its lyric line and the span of its notes
      const noteLocs = syls.map((y) => y.noteLoc).filter(Boolean);
      const lineLoc = lyricAt?.(...ll.loc);
      const locs = [...(lineLoc ? [lineLoc] : []), ...(noteLocs.length ? [[noteLocs[0][0], noteLocs[noteLocs.length - 1][1]]] : [])];
      return { name: 'sung_' + key, text: ll.text, beat0, beat1, pre: linePre, preBeats: linePre / secPerBeat, total, render, syls, locs: locs.length ? locs : null };
    });
    // each line's own melody text and the beat where it starts, when the melody is written one line per lyric line
    // (the studio replaces one line after tapping a rhythm: tapRhythm counts taps from melodyStart)
    if (melLines.length === lines.length) {
      let at = 0;
      melLines.forEach((m, i) => { lines[i].melodyText = m; lines[i].melodyStart = at; at += parseMelody(m, 'sing()').beats; });
    }
    const out = new Sung(lines, parsed.beats, voice, level);
    const { _replace, ...keep } = opts;
    out._args = { lyrics, melody, opts: { ...keep, _at: { lyrics: lyricAt, melody: melodyAt } }, shift };
    // state.sung lists the sing() calls in order: harmony lines are not calls of their own, and .vib() / .vibmod()
    // replace the call they came from
    const at = _replace ? state.sung.indexOf(_replace) : -1;
    if (at >= 0) state.sung[at] = out;
    else if (opts._shift === undefined) state.sung.push(out);
    out.__code = `/* sung: ${lyricLines.map(showSyls).join(' / ')} */`;
    out.__melody = melody;
    return out;
  }

  const hush = () => { const p = new S.Pattern(() => []); p.__hush = true; return p; };

  const api = {
    ...instruments, ...thaiAliases, hush, tempo, setcpm, setcps, lai, scale, stack, band, section, song, explain, print, slider, sing, tapRhythm, __slider, __t, __s, knob, choir, code, help, tunes, grooves,
    state, Part, Section, MorlamError, CHANGES,
    __run: { names: { explain: showing(explain), code: showing(code) }, keep },   // for the studio and Node: what these two names are inside a program, and keep()
    looseFades: (pat) => { try { return fades.loose(pat); } catch { return []; } },   // warnings for what is about to play
    known: { globals: [...INSTRUMENT_NAMES, 'hush', 'setcpm', 'setcps', 'lai', 'scale', 'stack', 'section', 'song', 'explain', 'print', 'slider', 'sing', 'tapRhythm', 'code', 'help', 'tunes', 'grooves'], methods: [...PART_METHODS], instruments: [...INSTRUMENT_NAMES] },
    // explainError(error, source): plain-language message, starting with "Line N:" when the line can be found in source
    explainError: (e, source) => {
      // code that does not parse: say what exactly, on which line, and show the line fixed
      if (!(e instanceof MorlamError) && source && /Unexpected|Unterminated|missing \)|SyntaxError|Invalid or unexpected/.test(String(e?.message ?? e) + (e?.name ?? ''))) {
        const d = diagnoseCode(source);
        if (d) return `Line ${d.line}: ${d.message}\n→ ${d.hint}`;
      }
      if (source && /\[mini\] parse error/.test(String(e?.message ?? e))) { const d = unbalancedText(source); if (d) return `Line ${d.line}: ${d.message}\n→ ${d.hint}`; }
      const emsg = String(e?.message ?? e);
      const code = source ? maskCode(source).code : '';   // the code without comments and texts
      const lineAtC = (k) => code.slice(0, k).split('\n').length;
      const dup = /Identifier '([\w$]+)' has already been declared/.exec(emsg);
      if (dup) {
        const re = new RegExp(`\\b(const|let|var|function)\\s+${dup[1]}\\b`, 'g'), at = [...code.matchAll(re)].map((m) => m.index);
        let k = 2; while (new RegExp(`\\b${dup[1]}${k}\\b`).test(code)) k++;
        return `${at.length > 1 ? `Line ${lineAtC(at[1])}: ` : ''}the name "${dup[1]}" is used twice\n→ each name means one thing: call the second one something else, e.g. ${dup[1]}${k}`;
      }
      // a name used before it is made, or never made: say where to make it
      // const a = …, then a = 2
      if (/^Assignment to constant variable/.test(emsg) && source) {
        const masked = maskCode(source).code, names = [...masked.matchAll(/\bconst\s+([\w$]+)/g)].map((m) => m[1]);
        for (const n of names) { const re = new RegExp(`(^|[^.\\w$])${n.replace('$', '\\$')}\\s*=(?!=)`, 'g'); let m; while ((m = re.exec(masked))) { const at = m.index + m[1].length; if (!/\bconst\s+$/.test(masked.slice(Math.max(0, at - 10), at))) { const ln = masked.slice(0, at).split('\n').length; return `Line ${ln}: "${n}" was made with const, so it cannot be given a new value\n→ give the new value its own name (const ${n}2 = …), or make the first one with let: let ${n} = …`; } } }
      }
      const undef = /^([\w$]+) is not defined/.exec(emsg) ?? /^Cannot access '([\w$]+)' before initialization/.exec(emsg);
      if (undef && source && !api.known.globals.includes(undef[1])) {
        const name = undef[1], uses = [...code.matchAll(new RegExp(`(?<![\\w$.])${name.replace('$', '\\$')}(?![\\w$])`, 'g'))].map((m) => m.index);
        const made = new RegExp(`\\b(const|let|var|function)\\s+${name.replace('$', '\\$')}\\b`).exec(code);
        const at = uses.find((k) => !made || k !== made.index + made[0].length - name.length) ?? -1;
        if (at >= 0 && made && made.index > at) {
          return `Line ${lineAtC(at)}: "${name}" is used before it is made (line ${lineAtC(made.index)})\n→ move line ${lineAtC(made.index)} above line ${lineAtC(at)}: a name has to be made before it is used`;
        }
        // the calls still open where the name is: the innermost one says what the name should be
        const open = []; for (let k = 0; k < at; k++) { if (code[k] === '(') { const w = /([\w$]+)\s*$/.exec(code.slice(Math.max(0, k - 20), k)); open.push(w ? w[1] : ''); } else if (code[k] === ')') open.pop(); }
        const inner = open[open.length - 1];
        if (/^(help|lai|scale|groove|grooves|tune|bank|style)$/.test(inner)) {
          const ln = lineAtC(at), lineText = String(source).split('\n')[ln - 1], col = at - code.lastIndexOf('\n', at - 1) - 1;
          const fixed = (lineText.slice(0, col) + `'${name}'` + lineText.slice(col + name.length)).trim();
          return `Line ${ln}: the word ${name} needs quotes\n→ write ${fixed.slice(0, 90)}`;
        }
        const fn = /^(song|band|section|stack|arrange)$/.test(inner) ? inner : null;
        const declared = [...code.matchAll(/\b(?:const|let|var|function)\s+([\w$]+)/g)].map((m) => m[1]);
        const near = declared.find((d) => d.toLowerCase() === name.toLowerCase()) ?? didYouMean(name, declared);
        if (at >= 0 && near) return `Line ${lineAtC(at)}: "${name}" is never made\n→ did you mean "${near}" (made on line ${lineAtC(code.search(new RegExp(`\\b(const|let|var|function)\\s+${near.replace('$', '\\$')}\\b`)))})? Upper and lower case count`;
        if (at >= 0 && fn) return `Line ${lineAtC(at)}: "${name}" is used in ${fn}() but never made\n→ make it first, above this line, e.g. const ${name} = ${fn === 'song' ? `section('${name}', 8, phin.play('1 2 3 5'))` : "phin.play('1 2 3 5')"}`;
        if (at >= 0 && !api.known.instruments.includes(name) && !/[A-Z]/.test(name[0])) {
          const NEAR = explainJsError(e, api.known);
          if (/^Morlam has no/.test(NEAR)) return `Line ${lineAtC(at)}: ${NEAR}`;
          if (!/Did you mean/.test(NEAR) && open.length) return `Line ${lineAtC(at)}: "${name}" is used but never made\n→ make it above this line, e.g. const ${name} = …, or write the value itself in its place`;
        }
      }
      // a line that ends with a . joins the next line to it: phin.play('1 2').⏎kick.hit('x x')
      if (source && /Cannot read propert|undefined is not an object|is not a function|is not defined/.test(emsg)) {
        const dot = /[\w$)\]'"`][ \t]*\.[ \t]*\n/.exec(code.replace(/\d\.(?=[ \t]*\n)/g, (m) => m[0] + '_'));
        if (dot) { const ln = lineAtC(dot.index); return `Line ${ln}: this line ends with a . so it is joined to the next line\n→ remove the . at the end of line ${ln}, or put an action after it, e.g. .gain(.5)`; }
      }
      // song(intro, chorus) where chorus is never made: Strudel has its own chorus(), so the name exists but is not a section
      if (e instanceof MorlamError && /^item (\d+) in song\(\) is not a section/.test(emsg) && source) {
        const n = +/^item (\d+)/.exec(emsg)[1], call = /\bsong\s*\(/.exec(code);
        if (call) {
          let d = 0, k = call.index + call[0].length, argStart = k, idx = 1, arg = null;
          for (; k < code.length; k++) { const c = code[k]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (d-- === 0) break; } else if (c === ',' && d === 0) { if (idx === n) break; idx++; argStart = k + 1; } }
          arg = idx === n ? source.slice(argStart, k).trim() : null;
          if (arg && /^[\w$]+$/.test(arg) && !new RegExp(`\\b(const|let|var|function)\\s+${arg}\\b`).test(code))
            return `Line ${lineAtC(argStart)}: "${arg}" is used in song() but never made\n→ make it first, above this line, e.g. const ${arg} = section('${arg}', 8, phin.play('1 2 3 5'))`;
        }
      }
      const msg = e instanceof MorlamError ? e.message : explainJsError(e, api.known);
      if (/^line \d+/i.test(msg) || /on line \d+/.test(msg)) return msg;
      const line = source ? lineOf(source, e) : null;
      return line ? `Line ${line}: ${msg}` : msg;
    },
  };
  return api;
}

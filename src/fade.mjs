// fade.mjs: a sound that comes out of nothing and goes back into it.
//   .fade(2)       swells for 2 bars, fades away for 2 bars, again and again. .fade('1:3') = 1 bar in, 3 bars out. .fade(.25) = one beat each way
//   .fadeIn(4)     the first 4 bars of the section; .fadeOut(4) its last 4. .fadeOut(4, 8) = the last 4 of every 8 bars, also outside a section
// The length takes a number, a slider, or a pattern: each value lasts for one whole fade, so .fade('<1 2>') is 1 bar in and out, then 2 in and out.
// Strudel has the parts, but not this: .attack()/.release() shape every single note, and .gain() is read once when a note starts, so a
// held note or a sung line cannot fade with it. Here each note gets one gain node that follows the bars while it sounds. No worklets.
import { MorlamError } from './errors.mjs';

// how loud at x (0 = silent, 1 = full): half a cosine, which leaves silence and reaches the top without a corner
export const curve = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * x));

// f = { in, out, every, at, loop }: bars in, bars out, the bars it repeats in, and where in them the note starts
// held = the note's length in bars. What rings on after it does not jump back to full: it starts again only if it does so out of silence
// f.turns = fades of different lengths, laid end to end from bar 0: turns(n) = the nth of them, { in, out, every, start }, turns.at(bar) = which one that bar is in.
// Then f.at counts from bar 0, and f.first = the one the note starts in
const laps = (f, after, held) => (f.loop ? Math.max(0, Math.floor((f.at + (f.in && f.out ? after : Math.min(after, held - 1e-6))) / f.every)) : 0);
export function levelAt(f, after = 0, held = Infinity) {
  if (f.turns) {
    const x = f.at + after; let n = Math.max(f.first, f.turns.at(Math.min(x, f.at + held - 1e-6)));
    for (const last = f.turns.at(x); n < last && f.turns(n).out && f.turns(n + 1).in;) n++;   // after the note
    const now = f.turns(n); return levelAt({ ...now, at: x - now.start });
  }
  const x = f.at + after - f.every * laps(f, after, held);
  return (f.in ? curve(x / f.in) : 1) * (f.out ? curve((f.every - x) / f.out) : 1);
}
export const level = (fades, after = 0, held = Infinity) => fades.reduce((l, f) => l * levelAt(f, after, held), 1);

// what is put at the end instead of the start of the sound: these change with how loud it goes in
const DIRTY = ['distort', 'shape', 'crush', 'coarse', 'compressor', 'drive'];
const TAIL = 6, LONGEST = 120, EDGE = 0.003;   // seconds: a sound of unknown length after its note, the longest sample that is followed, a jump without a click

// a gain node that follows the fades from `start` to `end` (seconds). The note itself is held for `held` seconds
export function fader(ctx, fades, start, end, held = Infinity) {
  const perBar = fades[0].seconds, long = end - start, at = (s) => level(fades, s / perBar, held / perBar);
  const node = new GainNode(ctx, { gain: at(0) }), times = [];
  const parts = fades.flatMap((f) => { if (!f.turns) return [f]; const all = []; for (let n = f.first, end = f.at + long / perBar; n <= f.turns.at(end); n++) all.push(f.turns(n)); return all; });
  const step = Math.max(0.01, Math.min(...parts.flatMap((f) => [f.in, f.out].filter((x) => x > 0))) * perBar / 24);   // straight lines between 24 points of each fade
  for (let s = step; s < long + step; s += step) times.push(s);
  // where it starts again without a way in or out it jumps: a point on each side
  const jump = (s) => { if (s < Math.min(long, held)) times.push(s - 1e-5, s + EDGE); };
  for (const f of fades) {
    if (f.turns) for (let n = f.first + 1, end = f.at + Math.min(long, held) / perBar; n <= f.turns.at(end); n++) jump((f.turns(n).start - f.at) * perBar);
    else if (f.loop && !(f.in && f.out)) for (let b = f.every * (Math.floor(f.at / f.every) + 1) - f.at; b * perBar < Math.min(long, held); b += f.every) jump(b * perBar);
  }
  let last = at(0), flat = null;
  node.gain.setValueAtTime(last, start);
  for (const s of times.sort((a, b) => a - b)) {
    if (s <= 0) continue;
    const now = at(s);
    if (Math.abs(now - last) < 1e-5) { flat = start + s; continue; }   // nothing moves: no points
    if (flat != null) { node.gain.setValueAtTime(last, flat); flat = null; }
    node.gain.linearRampToValueAtTime(now, start + s); last = now;
  }
  return node;
}

// how long a sound can go on after its note. A sample without .clip() plays to its end
function tail(S, value) {
  if (value.clip != null) return 0;
  try {
    const get = (n) => S[n] ?? globalThis[n], data = get('getSound')(value.s)?.data;
    if (data?.type !== 'sample') return TAIL;
    const { url, playbackRate = 1 } = get('getSampleInfo')(value, data.samples), buffer = get('getLoadedBuffer')(url);
    return buffer ? Math.min(LONGEST, buffer.duration / (playbackRate || 1)) : TAIL;
  } catch { return TAIL; }
}

// teach Strudel's audio engine the key `fade` on a note. False when there is no audio engine
let waiting = null;
function hook(S) {
  const register = S.registerChainEffect ?? globalThis.registerChainEffect;
  if (typeof register !== 'function') return false;
  register('fade', ({ audioContext, fx, value, start, gateEnd, releaseEnd }) => {
    if (!fx.fade?.length) return undefined;
    const make = () => fader(audioContext, fx.fade, start, Math.max(releaseEnd, gateEnd + tail(S, value)), gateEnd - start);
    // a distorted sound fades after its distortion, or it would only get cleaner. Strudel makes the last node in the same step as this call
    if (DIRTY.some((k) => value[k] != null) && value.ir == null && hookOrbits()) { waiting = make; return undefined; }
    return make();
  });
  return true;
}
function hookOrbits() {
  const orbit = globalThis.getSuperdoughAudioController?.()?.getOrbit(1), proto = orbit && Object.getPrototypeOf(orbit);
  if (!proto?.connectToOutput) return false;
  if (proto.__fade) return true;
  const { connectToOutput, sendReverb, sendDelay } = proto;
  const through = (node) => (waiting ? node.connect(waiting()) : node);
  proto.connectToOutput = function (node) { const out = through(node); waiting = null; return connectToOutput.call(this, out); };
  proto.sendReverb = function (node, amount) { return sendReverb.call(this, through(node), amount); };
  proto.sendDelay = function (node, amount) { return sendDelay.call(this, through(node), amount); };
  proto.__fade = true;
  return true;
}

// methods that read, draw or play a pattern instead of changing it
export const READS = new Set(['query', 'queryArc', 'withValue', 'fmap', 'withHap', 'withHaps', 'withHapSpan', 'withQuerySpan', 'withQueryTime', 'withHapTime',
  'splitQueries', 'filterHaps', 'filterValues', 'firstCycle', 'firstCycleValues', 'showFirstCycle', 'sortHapsByPart', 'onTrigger', 'log', 'logValues',
  'appLeft', 'appRight', 'appBoth', 'appWhole', 'bindWhole', 'bind', 'outerBind', 'innerBind', 'squeezeBind', 'trigzeroJoin', 'trigJoin', 'outerJoin', 'innerJoin', 'squeezeJoin', 'resetJoin', 'restartJoin', 'polyJoin', 'join',
  'collect', 'arpWith', 'defragmentHaps', 'stepJoin', 'withContext', 'withLoc', 'withLocation', 'setContext', 'stripContext', 'filterOnsets', 'discreteOnly', 'onsetsOnly', 'withState', 'p', 'q', 'pianoroll', 'punchcard', 'draw', 'drawLine', 'tag', 'filterWhen']);
export const FADES = ['fade', 'fadeIn', 'fadeOut'];

// build(base, list, put): the faded form of a pattern that is more than a pattern (a band, a section, a song)
export function installFade(S, build = (base, list, put) => put(base)) {
  hook(S);
  const proto = S.Pattern.prototype;
  const fail = (who, what, hint) => { throw new MorlamError(`.${who}() ${what}`, { hint, code: 'range', where: { text: `.${who}(` } }); };
  const EG = { fade: "e.g. .fade(2): 2 bars in, 2 bars out; .fade('1:3'): 1 in, 3 out", fadeIn: "e.g. .fadeIn(4): the first 4 bars of the section", fadeOut: "e.g. .fadeOut(4): the last 4 bars of the section" };

  // the values of a pattern one after another, one for each fade. A bar without a value has no fade, and neither has a value that is no length
  const inTurn = (pat, read) => {
    let values = [], cycle = 0, sliders = '';
    const good = (v) => { const l = read(v); return l.every((n) => n >= 0 && n < Infinity) ? l : [0, 0]; };
    const nth = (n) => {
      while (values.length <= n) { const haps = pat.queryArc(cycle, ++cycle), on = haps.filter((h) => h.hasOnset()).sort((a, b) => a.whole.begin - b.whole.begin); values.push(...(haps.length ? on.map((h) => good(h.value)) : [[0, 0]])); }
      return values[n];
    };
    nth.fresh = () => { const now = Object.values(globalThis.__morlamSliders ?? {}).join(); if (now === sliders) return true; sliders = now; values = []; cycle = 0; return false; };   // a slider inside the pattern moved
    return nth;
  };
  // those fades laid end to end, or one in every `bars` bars
  const made = new WeakMap();
  const endToEnd = (nth, bars = 0) => {
    if (!made.has(nth)) made.set(nth, new Map());
    const known = made.get(nth); if (known.has(bars)) return known.get(bars);
    let all = [];
    const turns = (n) => {
      while (all.length <= n) { const v = nth(all.length), [a, b] = bars ? cut(v, bars) : v, l = all.at(-1); all.push({ in: a, out: b, every: bars || a + b || 1, start: l ? l.start + l.every : 0 }); }
      return all[n];
    };
    turns.at = (bar) => {
      if (bars) return Math.max(0, Math.floor(bar / bars + 1e-9));
      while (!all.length || all.at(-1).start + all.at(-1).every <= bar) turns(all.length);
      let lo = 0, hi = all.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (all[m].start <= bar) lo = m; else hi = m - 1; }
      return lo;
    };
    turns.fresh = () => { if (!nth.fresh()) { for (const o of known.values()) o.clear(); } };
    turns.clear = () => { all = []; };
    known.set(bars, turns); return turns;
  };
  const cut = ([a, b], bars) => [Math.min(a, bars), Math.min(b, bars)];   // no longer than the section
  // the argument as a pattern of [bars in, bars out]
  const lengths = (who, x, every) => {
    const read = (v) => { const [a, b = a] = [].concat(v).map(Number); return who === 'fade' ? [a, b] : who === 'fadeIn' ? [a, 0] : [0, a]; };
    const check = (v) => {
      const parts = [].concat(v).map(Number);
      if (parts.some((n) => !(n >= 0) || n === Infinity)) fail(who, `needs a number of bars, not ${JSON.stringify(v)}`, EG[who]);
      if (parts.length > (who === 'fade' ? 2 : 1)) fail(who, who === 'fade' ? 'takes two lengths at most: in and out' : 'takes one length', EG[who]);
      return v;
    };
    if (who === 'fade' && every != null) fail(who, 'takes both lengths in quotes', `e.g. .fade('${typeof x === 'number' && typeof every === 'number' ? `${x}:${every}` : '1:3'}')`);
    if (every != null && !(typeof every === 'number' && every > 0)) fail(who, 'takes a number of bars as its second value', "e.g. .fadeOut(4, 8): the last 4 of every 8 bars");
    if (x == null) fail(who, 'needs a length in bars', EG[who]);
    const fits = (v) => { const n = Math.max(...read(v)); if (every != null && n > every) fail(who, `is ${n} bars long, but comes back every ${every}`, `the second number is the longer one, e.g. .${who}(${every}, ${n})`); return v; };
    if (typeof x === 'number') { check(x); fits(x); return { pat: S.pure(read(x)), code: `${x}` }; }
    if (typeof x === 'string' || x?.__morlamSource) {
      const text = x.__morlamSource ?? x, pat = S.mini(text);
      pat.queryArc(0, 64).forEach((h) => fits(check(h.value)));
      return { pat: pat.fmap(read), code: `'${text}'`, nth: /^\s*[\d.:]+\s*$/.test(text) ? null : inTurn(pat, read) };
    }
    if (!(x instanceof S.Pattern)) fail(who, 'needs a number of bars', EG[who]);
    const steps = !x.__slider && x.queryArc(0, 1).every((h) => h.whole);   // cat(1, 2); a slider and signals such as sine are read as they are now
    return { pat: x.fmap(read), code: x.__code ?? '/* pattern */', nth: steps ? inTurn(x, read) : null };
  };
  // a sung line starts a little before its beat: count from the beat (a syllable says how early it starts in pre, seconds)
  const early = (v) => { const x = v?.sing; if (!x) return 0; const s = v.end == null ? x.lead - v.begin * x.total : v.pre ?? 0.2; return Math.max(0, (s * x.bpm) / (60 * (x.bpb ?? 4))) || 0; };   // seconds to cycles; bpb: beats in a bar
  const place = (h, every) => { const at = h.whole.begin.valueOf(); return at - every * Math.floor((at + early(h.value) + 1e-3) / every); };

  const ALONE = ' of its section (in no section or song: again and again)';
  const bars = (n) => (n === '1' ? '1 bar' : `${n} bars`);
  const says = (who, code, every, own) => {
    const [a, b = a] = code.replace(/^'(.*)'$/, '$1').split(':'), one = /^[\d.]+$/;
    if (who === 'fade') return one.test(a) && one.test(b) ? `fades in over ${bars(a)} and out over ${bars(b)}, again and again` : `fades in and out, ${code} bars each way`;
    const side = who === 'fadeIn' ? ['in', 'first'] : ['out', 'last'];
    return every != null ? `fades ${side[0]} over the ${side[1]} ${code} of every ${bars(`${every}`)}` : `fades ${side[0]} over the ${side[1]} ${bars(code)}${own != null ? '' : ALONE}`;
  };
  // own = the bars of the section or song it is written on, when no second value is given
  const check = (who, x, every, own) => {
    const l = lengths(who, x, every), all = every ?? own;
    return { ...l, who, every: all, says: says(who, l.code, every, own), code: `.${who}(${l.code}${all != null ? `, ${all}` : ''})` };
  };
  const turned = (h, turns) => {   // the part of a note's fade that comes from fades of different lengths
    turns.fresh();
    const at = h.whole.begin.valueOf(), first = turns.at(Math.max(0, at + early(h.value) + 1e-3)), { in: a, out: b, every } = turns(first);
    return { in: a, out: b, every, at, first, turns, loop: true };
  };
  const apply = (pat, { who, pat: length, every, nth, code }) => new S.Pattern((state) => {
    const seconds = 1 / (state.controls._cps || 0.5), open = who !== 'fade' && every == null;
    return pat.query(state).map((h) => {
      if (!h.whole || !h.value || typeof h.value !== 'object' || Array.isArray(h.value)) return h;
      const add = (f) => h.withValue((v) => ({ ...v, fade: [...(v.fade ?? []), { ...f, open, seconds, ...(open ? { nth, code } : {}) }] }));
      if (nth) return add(turned(h, endToEnd(nth, every ?? 0)));
      const t = h.whole.begin.valueOf() + early(h.value) + 1e-3, now = length.query(state.setSpan(new S.TimeSpan(S.Fraction(t), S.Fraction(t + 1e-6))))[0];
      let [a, b] = now?.value ?? [0, 0]; if (!(a + b > 0)) return h;
      if (every != null) [a, b] = cut([a, b], every);
      return add({ in: a, out: b, every: every ?? a + b, at: place(h, every ?? a + b), loop: true });
    });
  });
  // in a section, .fadeIn() and .fadeOut() belong to its first and last bars. alone = the section plays by itself, over and over:
  // a note longer than the section then fades every time; in a song it would sound on into the next section
  const within = (pat, bars, alone = false) => pat.withHap((h) => (!h.value?.fade?.some((f) => f.open) ? h
    : h.withValue((v) => ({ ...v, fade: v.fade.map(({ nth, code, ...f }) => {
      if (!f.open) return f;
      if (!nth) { const [a, b] = cut([f.in, f.out], bars); return { ...f, in: a, out: b, every: bars, at: place(h, bars), open: false, loop: alone }; }
      const now = turned(h, endToEnd(nth, bars)); if (alone) return { ...f, ...now, open: false };
      const { turns, first, ...one } = now; return { ...f, ...one, turns: undefined, at: one.at - turns(first).start, open: false, loop: false };
    }) }))));
  // .fadeIn(4) or .fadeOut(4) that is in no section and no song: nothing tells it where the end is, so it starts again after its own length
  const loose = (haps) => {
    const found = new Map();
    for (const h of haps) for (const f of h.value?.fade ?? []) if (f.open && !found.has(f.code)) found.set(f.code, f.nth ? null : f.every);
    return [...found].map(([code, n]) => { const who = code.slice(0, -1); return `${code} is not in a section or a song, so it starts again ${n ? `every ${bars(`${n}`)}` : 'as soon as it is over'}. For one fade put it in a section: section('end', ${n ? Math.max(1, Math.ceil(n)) : 8}, …) with ${code}; or say how often it comes back: ${who}, ${n ? n * 4 : 16})`; });
  };

  // The bars are counted in the finished sound, so a fade comes after every other change, wherever it is written:
  // the faded pattern keeps the one without the fade, sends every later method there, and fades what comes back
  const lasting = (base, list) => {
    const faded = build(base, list, (p) => list.reduce((q, { who, args: [x, every] }) => apply(q, check(who, x, every, who === 'fade' ? undefined : base._bars)), p));
    const carry = (f) => new Proxy(f, {
      apply(g, self, args) { const out = g.apply(base, args); return out instanceof S.Pattern ? lasting(out, list) : out; },
      get(g, k) { const v = g[k]; return typeof v === 'function' && Object.hasOwn(g, k) ? carry(v) : v; },   // .add.out and so on
    });
    return new Proxy(faded, {
      get(t, prop) {
        if (FADES.includes(prop)) return (...args) => lasting(base, [...list, { who: prop, args }]);
        if (typeof prop !== 'string' || prop === 'constructor' || prop === 'play' || prop.startsWith('_') || READS.has(prop) || Object.hasOwn(t, prop)) return prop in t ? t[prop] : base[prop];
        const v = base[prop];
        return typeof v === 'function' ? carry(v) : t[prop] ?? v;
      },
    });
  };

  for (const who of FADES) if (typeof proto[who] !== 'function') proto[who] = function (...args) { return lasting(this, [{ who, args }]); };
  return { check, apply, within, lasting, loose, ALONE };
}

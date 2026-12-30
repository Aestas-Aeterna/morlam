// space.mjs — where a sound stands: .indoor(metres, place) and .outdoor(metres, place).
// metres = distance from the listener; it takes a number, a pattern ('<5 40>') or a live slider(30, 1, 100).
// Distance never makes a sound quieter or duller: use .gain() and .lpf() for those (the author's decision).
// A sound is never delayed, however far away it is: it stays on the beat.
import { MorlamError, suggest } from './errors.mjs';

// Indoors the walls tell the distance: a place is its reflections.
// ir      the reflections of the place (sounds/places, built by tools/make-places.py)
// seconds their length. It also undoes the browser's level matching of an impulse response, which depends only on the length: 3.804 / √seconds
// far     metres at which direct and reflected sound are equally strong
// heard   how loud these reflections are to the ear (K-weighted power, music-like spectrum) next to direct sound of the same strength; test/space-browser.mjs checks the result
// highs   the part of that above 4 kHz, where walls swallow sound: the direct sound makes up the rest, so cymbals stay as loud
// Outdoors nothing comes back: no reflections, no echo (the author's decision). What the ear has left when loudness and brightness stay the same, each at its full strength at `max` metres:
// blur    a near sound has sharp peaks in its overtones, a far one has them spread over a few thousandths of a second (Griesinger). Q of the all-pass filters: they change only the timing, not how loud or bright anything is
// ground  what soft ground takes away around 350 Hz: the body of a sound that stands close, in dB
// air     moving air: how much the highs come and go, in dB
// width   what is left of the stereo width: from far away even a whole band is one point
export const PLACES = {
  indoor: {
    warehouse: { ir: 'space_warehouse', seconds: 1.4, far: 4, heard: 3.1, highs: 0.5, max: 16, orbits: 30 },
    room: { ir: 'space_room', seconds: 0.6, far: 0.85, heard: 2.8, highs: 0.5, max: 4, orbits: 10 },
  },
  outdoor: {
    open: { max: 200, blur: 7, ground: -5.5, air: 2.5, width: 0.15 },
    field: { max: 50, blur: 4, ground: -4, air: 1.5, width: 0.35 },
  },
};
export const MIN_METRES = 0.3;
for (const kind of Object.values(PLACES)) for (const [name, p] of Object.entries(kind)) p.name = name;
const BLUR = [900, 1250, 1750, 2400, 3300, 4600, 6400, 8900], GROUND = 350;   // Hz
const LOWS = 140, HIGHS = 3800;   // Hz: below and above these the direct sound carries what the reflections lack
const MAKEUP = 0.35;   // the part of the ground's dip that is given back, so the whole stays as loud
const clampTo = (x, a, b) => Math.min(b, Math.max(a, x));

// how a sound stands at `d` metres: as loud as without the place, at every distance
export function settings(p, d) {
  if (!p.ir) {
    const a = (d / p.max) ** 0.41;   // how far something seems grows with metres to the power of .41 (measured outdoors, 25 to 800 m)
    const wide = 1 - (1 - p.width) * a;
    return { blur: 0.1 + p.blur * a, ground: p.ground * a, level: 10 ** ((-MAKEUP * p.ground * a) / 20), drift: p.air * a, driftRight: p.air * a, wide, narrow: 1 - wide, kept: Math.sqrt(1 - wide * wide) };
  }
  const ratio = d / p.far, level = 1 / Math.sqrt(1 + p.heard * ratio * ratio);
  const s = { direct: level, reflected: level * ratio * (3.804 / Math.sqrt(p.seconds)), lows: -20 * Math.log10(level) };   // the reflections hold no lows (they would boom), so the direct lows stay full: a far kick keeps its weight
  if (p.highs) s.highs = 10 * Math.log10((1 - p.highs * (level * ratio) ** 2) / (level * level));
  return s;
}

// ── without Strudel's audio engine at hand (plain Node, other hosts): the same idea with Strudel's controls on each note ──
// one note's controls moved to `d` metres
function move(v, p, d) {
  const own = v.space ?? { orbit: v.orbit ?? 1, delay: v.delay };   // as it was before any .indoor()/.outdoor(): the last one counts
  const { roomsize, roomfade, roomlp, roomdim, room, ir, dry, ...rest } = v, s = settings(p, d);
  if (!p.ir) {   // no reverb at all; without the audio engine only the narrowing can be heard
    const { size, ...from } = own, out = { ...rest, space: { ...from, pan: from.pan ?? v.pan ?? null }, orbit: own.orbit };
    if (out.space.pan != null) out.pan = 0.5 + (out.space.pan - 0.5) * s.wide;
    return out;
  }
  const out = { ...rest, ...(own.pan != null ? { pan: own.pan } : {}), space: { ...own, size: p.seconds }, ir: p.ir, roomsize: p.seconds, room: s.reflected, dry: s.direct, orbit: (own.orbit % 10) + p.orbits };   // Strudel has one reverb per orbit, so each place has orbits of its own; a later .room() changes how much, not the place
  if (own.delay != null) out.delay = own.delay * s.direct;
  return out;
}

// ── in the browser: one small chain per distance, not per note ──
// Every (place, distance) or (place, slider) gets an orbit of its own. What Strudel plays there goes through one chain
//   indoors   direct (lows and highs kept full) → the place's orbit (30s warehouse, 10s room)
//             ↘ reflected → one convolver per place ↗
//   outdoors  blur → ground → moving air, left and right each on its own → width → the original orbit
// so notes cost nothing extra, and a slider moves what is already sounding: drones, pads, a whole sung line, without cutting tails.
const SLOTS = new Map(), BYID = new Map(), FIRST = 1000;
const slotFor = (p, base, metres, slider) => {
  const key = `${p.name}|${base}|${slider ? `s${slider.k}|${slider.min}|${slider.max}` : metres}`;
  let s = SLOTS.get(key);
  if (!s) { s = { id: FIRST + SLOTS.size, p, base, metres, slider }; SLOTS.set(key, s); BYID.set(s.id, s); }
  if (slider) s.slider = slider;
  return s.id;
};
const metresOf = (s) => {
  const x = s.slider ? Number(globalThis.__morlamSliders?.[s.slider.k] ?? s.slider.value) : s.metres;
  return clampTo(Number.isFinite(x) ? x : MIN_METRES, MIN_METRES, s.p.max);
};

// the reflections, decoded once per sample rate (live and exported sound can differ)
const buffers = new Map();
export function loadPlaces(rate, base = globalThis.location ? new URL('/sounds/', globalThis.location.href).href : '') {
  return Promise.all(Object.values(PLACES).flatMap((k) => Object.values(k)).filter((p) => p.ir).map((p) => {
    const key = `${p.ir}|${rate}`;
    if (!buffers.has(key)) {
      const url = globalThis.getSound?.(p.ir)?.data?.samples?.[0] ?? `${base}places/${p.name}.wav`;
      const job = { buffer: null };
      job.ready = fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }).then((b) => new OfflineAudioContext(2, 1, rate).decodeAudioData(b)).then((b) => (job.buffer = b)).catch(() => { buffers.delete(key); return null; });
      buffers.set(key, job);
    }
    return buffers.get(key).ready;
  }));
}

// moving air: the loudness of the highs drifts, slower than about .5 Hz (Lincke et al. 2025); one endless loop per audio context
const airs = new WeakMap();
function movingAir(ctx) {
  let src = airs.get(ctx);
  if (!src) {
    const rate = 3000, n = rate * 24, b = ctx.createBuffer(1, n, rate), x = b.getChannelData(0);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const parts = Array.from({ length: 28 }, (_, i) => { const f = (i + 1) / 24; return [f, rnd() * Math.PI, 1 / Math.sqrt(1 + (f / 0.5) ** 4)]; });   // whole turns in 24 s, so the loop has no seam
    const coarse = Array.from({ length: 24 * 32 }, (_, i) => parts.reduce((v, [f, ph, a]) => v + a * Math.sin(2 * Math.PI * f * (i / 32) + ph), 0));   // 32 points a second, straight lines between
    const k = 1 / Math.sqrt(coarse.reduce((q, v) => q + v * v, 0) / coarse.length);   // standard deviation 1
    for (let i = 0; i < n; i++) { const c = (i * 32) / rate, m = Math.floor(c), g = c - m; x[i] = k * (coarse[m] * (1 - g) + coarse[(m + 1) % coarse.length] * g); }
    src = [0, 11].map((at) => { const a = new AudioBufferSourceNode(ctx, { buffer: b, loop: true }); a.start(0, at); return a; }); airs.set(ctx, src);   // left and right read the same loop 11 seconds apart: they never move together
  }
  return src;
}

function outside(slot, ctx, now, from, home) {
  const params = { blur: [] }; let last = from;
  for (const frequency of BLUR) { const f = new BiquadFilterNode(ctx, { type: 'allpass', frequency, Q: now.blur }); params.blur.push(f.Q); last = last.connect(f); }
  const ground = new BiquadFilterNode(ctx, { type: 'peaking', frequency: GROUND, Q: 0.7, gain: now.ground }), split = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 }), both = new ChannelMergerNode(ctx, { numberOfInputs: 2 });
  last.connect(ground).connect(split);
  [params.drift, params.driftRight] = [0, 1].map((side) => {
    const shelf = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 1200, gain: 0 }), amount = new GainNode(ctx, { gain: now.drift }); shelf.gain.automationRate = 'k-rate';
    movingAir(ctx)[side].connect(amount).connect(shelf.gain); split.connect(shelf, side).connect(both, 0, side); return amount.gain;
  });
  const wide = new GainNode(ctx, { gain: now.wide }), narrow = new GainNode(ctx, { gain: now.narrow, channelCount: 1, channelCountMode: 'explicit' }), level = new GainNode(ctx, { gain: now.level });
  // what the narrowing takes from the sides goes into the middle, a quarter turn later, so it adds up to the same power for any sound
  const quarter = (frequency) => new BiquadFilterNode(ctx, { type: 'allpass', frequency, Q: 0.199 }), whole = quarter(2569), sides = quarter(478), kept = new GainNode(ctx, { gain: now.kept }), pair = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 });
  both.connect(whole); whole.connect(wide).connect(level); whole.connect(narrow).connect(level); both.connect(pair);
  [0.5, -0.5].forEach((gain, side) => pair.connect(new GainNode(ctx, { gain }), side).connect(sides)); sides.connect(kept).connect(level); level.connect(home.summingNode);
  Object.assign(params, { ground: ground.gain, wide: wide.gain, narrow: narrow.gain, level: level.gain, kept: kept.gain });
  return { slot, ctx, params, at: metresOf(slot) };
}

function buildChain(slot, orbit, home) {
  const ctx = orbit.summingNode.context, now = settings(slot.p, metresOf(slot));
  const from = orbit.summingNode; from.disconnect();
  if (!slot.p.ir) return outside(slot, ctx, now, from, home);
  const direct = new GainNode(ctx, { gain: now.direct }), reflected = new GainNode(ctx, { gain: now.reflected }), lows = new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: LOWS, gain: now.lows });
  const params = { direct: direct.gain, reflected: reflected.gain, lows: lows.gain };
  let clear = lows;
  if (slot.p.highs) { clear = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: HIGHS, gain: now.highs }); lows.connect(clear); params.highs = clear.gain; }
  from.connect(lows); clear.connect(direct).connect(home.summingNode);
  if (!home.__place) {
    const conv = home.__place = new ConvolverNode(ctx); conv.connect(home.summingNode);
    const key = `${slot.p.ir}|${ctx.sampleRate}`, have = buffers.get(key)?.buffer;
    if (have) conv.buffer = have; else loadPlaces(ctx.sampleRate).then(() => { const b = buffers.get(key)?.buffer; if (b) conv.buffer = b; });
  }
  from.connect(reflected).connect(home.__place);
  return { slot, ctx, params, at: metresOf(slot) };
}

// sliders: look about 30 times a second, glide to the new distance in about a tenth of a second (no clicks)
let watching = null; const moving = new Set();
function watch() {
  watching ??= setInterval(() => {
    for (const c of moving) {
      if (c.ctx.state === 'closed' || c.orbit.gone) { moving.delete(c); continue; }
      const d = metresOf(c.slot); if (d === c.at) continue;
      c.at = d; const s = settings(c.slot.p, d);
      for (const [k, param] of Object.entries(c.params)) for (const x of [param].flat()) x.setTargetAtTime(s[k], c.ctx.currentTime, 0.035);
    }
    if (!moving.size) { clearInterval(watching); watching = null; }
  }, 33);
}

// teach Strudel's audio controller that orbits from FIRST up are the chains above. False when there is no audio engine to teach.
function hook() {
  const c = globalThis.getSuperdoughAudioController?.(), proto = c && Object.getPrototypeOf(c);
  if (!proto || typeof proto.getOrbit !== 'function') return false;
  if (proto.__space) return true;
  const { getOrbit, reset } = proto;
  proto.getOrbit = function (n, channels) {
    const slot = BYID.get(Number(n));
    if (!slot || this.nodes[n] != null) return getOrbit.call(this, n, channels);
    const home = getOrbit.call(this, slot.p.ir ? (slot.base % 10) + slot.p.orbits : slot.base, channels), orbit = getOrbit.call(this, n, channels);
    const chain = buildChain(slot, orbit, home); chain.orbit = orbit;
    if (slot.slider && !(chain.ctx instanceof OfflineAudioContext)) { moving.add(chain); watch(); }
    return orbit;
  };
  proto.reset = function () { for (const o of Object.values(this.nodes)) o.gone = true; return reset.call(this); };
  proto.__space = true;
  return true;
}

export function installSpace(S) {
  // orbits in use per original orbit: .duck() keeps pushing down the synths (orbit 2) after they moved into a place
  const moved = new Map();
  const ducked = (n) => { if (!moved.has(n)) moved.set(n, [n]); return moved.get(n); };
  const proto = S.Pattern.prototype;
  // without the sound pack there is no recording of the place: Strudel's own reverb of the same length stands in
  const irOf = (p) => (typeof globalThis.getSound === 'function' && !globalThis.getSound(p.ir) ? undefined : p.ir);

  const check = (kind, metres, place) => {
    const names = Object.keys(PLACES[kind]), who = `.${kind}()`, where = { text: `.${kind}(` };
    if (typeof place !== 'string') place = place?.__morlamSource ?? (place == null ? names[0] : place);
    const metresText = typeof metres === 'string' ? metres : metres?.__morlamSource;   // "far" in double quotes arrives as a pattern that knows its text
    const other = kind === 'indoor' ? 'outdoor' : 'indoor';
    // a place name where the distance goes: .outdoor('field', 30), .outdoor('room'), .indoor('Warehouse')
    if (typeof metresText === 'string' && !/\d/.test(metresText)) {
      const w = metresText.trim(), lw = w.toLowerCase(), eg0 = `.${kind}(${kind === 'indoor' ? 8 : 30}`;
      if (PLACES[kind][lw]) throw new MorlamError(`${who} takes the distance first, then the place`, { hint: `e.g. ${eg0}, '${lw}')`, code: 'type', where });
      if (PLACES[other][lw]) throw new MorlamError(`${who}: "${w}" is ${other}`, { hint: `write .${other}(${other === 'indoor' ? 8 : 30}, '${lw}')`, code: 'space', where });
      throw new MorlamError(`${who} needs the distance in metres, a number like ${kind === 'indoor' ? 8 : 30}, not "${w}"`, { hint: `e.g. ${eg0})${suggest(lw, names) ? `; places: ${names.join(', ')}` : ''}`, code: 'type', where });
    }
    const p = PLACES[kind][place];
    if (!p) {
      throw new MorlamError(`${who} has no place called "${place}"`, { hint: PLACES[other][place] ? `"${place}" is ${other}: write .${other}(${typeof metres === 'number' ? metres : 5}, '${place}')` : suggest(String(place), names), code: 'space', where });
    }
    const eg = `e.g. .${kind}(${kind === 'indoor' ? Math.min(8, p.max) : 30}${place === names[0] ? '' : `, '${place}'`}), or with a slider: .${kind}(slider(${p.max / 4}, 1, ${p.max})${place === names[0] ? '' : `, '${place}'`})`;
    const range = (x) => { if (!(x >= MIN_METRES && x <= p.max)) throw new MorlamError(`${who}: the distance in '${place}' goes from ${MIN_METRES} to ${p.max} metres, not ${x}`, { hint: eg, code: 'range', where }); };
    if (metres?.__slider) { range(metres.__slider.max); range(Math.max(MIN_METRES, metres.__slider.min)); }   // a slider may start at 0: that is as close as it gets
    else if (typeof metres === 'number') range(metres);
    else if (typeof metres === 'string') { const src = metres; metres = S.mini(metres); metres.__code = `'${src}'`; }
    else if (!(metres instanceof S.Pattern)) throw new MorlamError(`${who} needs the distance in metres`, { hint: eg, code: 'type', where });
    else if (metresText != null && metres.__code == null) metres.__code = `'${metresText}'`;   // code() writes it as it was typed
    // a pattern of distances ('<2 8>', "1e2"): every value of the first bars must be metres in range, as a plain number is
    if (metres instanceof S.Pattern && !metres.__slider) {
      const vals = metres.queryArc(0, 8).map((h) => h.value);   // a signal (sine.range(2, 8)) has values without onsets
      if (!vals.length) throw new MorlamError(`${who} needs the distance in metres, not "${metresText ?? 'a silent pattern'}"`, { hint: eg, code: 'type', where });
      for (const v of vals) { const x = typeof v === 'string' && v.trim() !== '' ? Number(v) : v; if (typeof x !== 'number' || Number.isNaN(x)) throw new MorlamError(`${who} needs the distance in metres, not "${v}"`, { hint: eg, code: 'type', where }); range(x); }
    }
    return { p, metres, place, code: `.${kind}(${metres.__code ?? (typeof metres === 'number' ? metres : '/* pattern */')}${place === names[0] ? '' : `, '${place}'`})` };
  };

  const apply = (pat, p, metres) => {
    const perNote = (q) => q.withValue(([v, d]) => place(d)(v));
    const slider = metres?.__slider?.k != null && hook() ? metres.__slider : null;
    // patterns: steps of a quarter of a doubling, which nobody hears, so a sweep does not make endless chains
    const step = (d) => clampTo(2 ** (Math.round(Math.log2(d) * 4) / 4), MIN_METRES, p.max);
    const live = (d) => (v) => {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
      const { roomsize, roomfade, roomlp, roomdim, room, ir, ...rest } = v, base = v.space?.orbit ?? v.orbit ?? 1, m = Number(d);
      if (p.ir) { const list = ducked(base), home = (base % 10) + p.orbits; if (!list.includes(home)) list.push(home); }
      return { ...rest, space: { orbit: base }, orbit: slotFor(p, base, slider ? 0 : typeof metres === 'number' ? m : step(clampTo(Number.isFinite(m) ? m : MIN_METRES, MIN_METRES, p.max)), slider) };
    };
    const dist = metres instanceof S.Pattern ? metres : S.pure(metres);
    const place = (d) => (v) => {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
      const m = Number(d), out = move(v, p, clampTo(Number.isFinite(m) ? m : MIN_METRES, MIN_METRES, p.max));
      if (!p.ir) return out;
      if (irOf(p) == null) delete out.ir;
      const list = ducked(out.space.orbit); if (!list.includes(out.orbit)) list.push(out.orbit);
      return out;
    };
    // a pattern is read where the sound is on the beat: a sung line starts a little before it, so its first vowel can land there
    const early = (h) => { const x = h.value?.sing; if (!x) return 0; return ((h.value.end == null ? x.lead - h.value.begin * x.total : (h.value.pre ?? Math.min(0.2, h.whole.duration.valueOf() * 30 * (x.bpb ?? 4) / x.bpm))) * x.bpm) / (60 * (x.bpb ?? 4)); };   // bpb: beats in a bar
    const at = (h) => { const t = (h.whole ?? h.part).begin.valueOf() + early(h) + 1e-6; return dist.queryArc(t, t + 1e-6)[0]; };
    const q = !(metres instanceof S.Pattern) || slider ? pat.withValue((v) => [v, slider ? slider.value : metres])
      : new S.Pattern((st) => pat.query(st).flatMap((h) => { const d = at(h); return d ? [h.withValue((v) => [v, d.value])] : []; }));
    return new S.Pattern((st) => (hook() ? q.withValue(([v, d]) => live(d)(v)) : perNote(q)).query(st));
  };
  for (const kind of Object.keys(PLACES)) {
    if (typeof proto[kind] === 'function') continue;
    proto[kind] = function (metres, place) { const c = check(kind, metres, place); return apply(this, c.p, c.metres); };
  }
  return { check, apply, ducked };
}

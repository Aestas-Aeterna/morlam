// engine.mjs: makes long and dense songs play without gaps. It changes how the work is done, never what is heard.
//
//   const engine = createEngine(globalThis);
//   await engine.prepare(audioContext);                 // before Strudel loads its own audio worklets
//   initStrudel({ audioContext, ...engine.clock(audioContext), editPattern: (p) => engine.share(p, code), … })
//   engine.install(repl);                               // after initStrudel
//   engine.lookAhead(seconds);                          // before work that will hold up the page for about that long
//
// What was slow, and what this does:
//   1. Strudel's scheduler asks the whole song for its notes every 0.05 s, and the visuals ask again. Asking for half a
//      cycle at once costs little more than asking for 0.05 s, so share() asks once and both read the answer.
//   2. Strudel's oscillators worked out the same numbers for every sample: see engine-worklets.js.
//   3. Strudel keeps one reverb per orbit and builds it again whenever a note asks for another size than the note before.
//      install() keeps one for each size. The browser also works through a long reverb at the same cost for every second of
//      it, however faint: room() lets engine-worklets.js play all but the start.
//   4. A sample is only loaded when its first note is due, so that note is skipped. warm() loads it before.
//   5. Every note carried several silent sources only to notice its own end: timers do that now.
//   6. The scheduler looks 0.2 s ahead: when the page was busy for longer (Ctrl+Enter on a long song) it dropped the notes of
//      that time. clock() looks further ahead, as far as this computer turns out to need, and waits rather than drop a note.

const PARTS = 2;        // a cycle is read in halves: one read is short enough not to hold up the sound
const KEEP = 24;        // halves kept, about 12 cycles
const ROOMS = 6;        // different reverbs kept on one orbit
const DRAG_MS = 400;    // this long after its last move, a slider rests
const DRAG_PARTS = 8;   // while it moves, a cycle is read in eighths
const FAR = 0.4;        // seconds the scheduler works ahead at most, on top of Strudel's own 0.2. Notes that wait cost sound load too, so no more than needed
// these answer differently each time they are asked, so they are never kept
const LIVE = /\b(mouse[xy]|ref|cc|midin|midikeys|gamepad|keyDown|whenKey|timeline)\b/i;

export function createEngine(S) {
  const now = () => performance.now();

  let live = false, moving = () => false;   // code that must be read as late as possible; a slider that moves now

  // ── 6. the scheduler's clock ──
  let scheduler = null, audio = null, shift = null, tick = null, last = 0, gap = 0, slip = 0;
  // Strudel's clock schedules up to getTime() + 0.2 s in steps of 0.05 s, and skips what is before getTime(). Here it is told a time at which
  // it does just its next step (0.1 ms on either side: it rounds), so it can look at the real time between two steps.
  // When the page was busy for longer than it was ahead, the music waits for it: from there everything is `slip` seconds later, and no
  // note is lost. (A note sounds 0.1 s after its step: 0.07 s late is still in time.)
  const time = () => audio.currentTime - slip;
  function runTo(ahead) {
    const phase = () => scheduler?.clock.getPhase() ?? 0, began = now();
    if (!phase()) { tick(); return; }
    try {
      for (let i = 0; i < 40 && phase() < time() + ahead + 0.2; i++) {
        if (phase() < time() - 0.07) { slip = audio.currentTime - phase() + Math.min(0.3, gap); engine.waits++; }   // and a little more, to get ahead again
        else if (phase() > time() + 0.2 && now() - began > 60) break;   // enough for now: let the page draw
        shift = phase() - 0.1999; tick();
      }
    } finally { shift = null; }
  }
  const ahead = () => (live ? 0 : Math.min(FAR, Math.max(0, gap - 0.13) * 1.5));
  const topUp = () => { if (scheduler?.started && tick) runTo(ahead()); };
  const clock = (ctx) => {
    audio = ctx;
    return {
      getTime: () => { if (!scheduler?.clock.getPhase()) slip = 0; return shift ?? time(); },   // a new start: no waiting yet
      onSchedule: (hap, t, cps) => S.webaudioOutput(hap, t + slip, cps),
      setInterval: (f, ms) => {
        tick = f; last = 0; gap = 0;
        return globalThis.setInterval(() => {
          const t = ctx.currentTime;
          gap = Math.max(last ? t - last : 0, gap * 0.995); last = t;   // the longest wait of the last half minute
          runTo(ahead());
        }, ms);
      },
    };
  };
  const lookAhead = (seconds) => { if (scheduler?.started && tick && !live) runTo(Math.min(1, seconds * 1.2)); };

  // ── 1. each half cycle is read once ──
  function share(source, code = '') {
    const kept = new Map(), small = new Map();   // small: what the scheduler reads while a slider moves
    const positions = () => { const s = globalThis.__morlamSliders; return s ? Object.values(s).join() : ''; };
    let cps = null, sliders = positions(), movedAt = -Infinity, version = 0, dirty = false, readAt = 0, cost = 0, restFrom = 0;
    live = LIVE.test(code);
    const query = (a, b) => {
      const t = now(), haps = source.queryArc(a, b, { _cps: cps ?? S.getCps?.() ?? 0.5, cyclist: 'cyclist' }).filter((h) => h.hasOnset());
      cost = now() - t;
      gap = Math.max(gap, 0.1 + cost / 500);   // on a slow computer: look further ahead before the first wait, not after it
      return haps;
    };
    const read = (k) => {
      let part = kept.get(k);
      if (!part || part.version !== version) {
        part = { haps: query(k / PARTS, (k + 1) / PARTS), version };
        for (const h of part.haps) warm(h.value);
        kept.delete(k); kept.set(k, part);
        if (kept.size > KEEP) kept.delete(kept.keys().next().value);
      }
      return part.haps;
    };
    const readSmall = (k) => {
      let haps = small.get(k);
      if (!haps) { small.set(k, haps = query(k / DRAG_PARTS, (k + 1) / DRAG_PARTS)); if (small.size > 8) small.delete(small.keys().next().value); }
      return haps;
    };
    // sliders are read when the notes are: after a move everything is read again, in small pieces while it goes on, and not more
    // often than this computer can keep up with. The visuals keep the old notes until the slider rests
    moving = () => {
      const key = positions();
      if (key !== sliders) { sliders = key; movedAt = now(); version++; dirty = true; }
      if (dirty && now() - readAt > Math.max(80, cost * 6)) { small.clear(); dirty = false; readAt = now(); }
      return now() - movedAt < DRAG_MS;
    };
    const pat = new S.Pattern((state) => {
      const { begin, end } = state.span, a = begin.valueOf(), b = end.valueOf();
      if (!state.controls.cyclist) return source.query(state);   // anyone but the scheduler
      if (state.controls._cps !== cps) { cps = state.controls._cps; version++; dirty = true; }   // some sounds are written in seconds
      if (live || b - a > 1) return source.query(state);
      const [parts, from] = moving() ? [DRAG_PARTS, readSmall] : [PARTS, read], out = [];
      for (let k = Math.floor(a * parts); k < b * parts; k++) {
        for (const h of from(k)) {
          const t = h.whole.begin.valueOf();
          if (t >= a && t < b) out.push(h.withValue((v) => (v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : v)));   // superdough writes into the values
        }
      }
      return out;
    });
    // for the visuals: the notes that start between two times, of the halves read so far
    pat.notes = (a, b) => {
      const out = [];
      for (let k = Math.floor(a * PARTS); k < b * PARTS; k++) for (const h of kept.get(k)?.haps ?? []) { const t = h.whole.begin.valueOf(); if (t >= a && t < b) out.push(h); }
      return out;
    };
    // read one half that is not read yet, up to `ahead` cycles after t; true if there was one. Called once per frame, so the
    // reading is spread out and the scheduler finds it done
    pat.readAhead = (t, ahead = 2) => {
      const drag = moving(), first = Math.floor(t * PARTS);
      for (let k = first; k < (t + ahead) * PARTS; k++) {
        const part = kept.get(k);
        if (!part || (!drag && part.version !== version)) {
          if (k > first + 1 && now() - restFrom < cost * 3) return false;   // only the visuals need it yet: leave time for frames
          topUp(); read(k); restFrom = now(); return true;   // the sound first, then the reading
        }
      }
      return false;
    };
    return pat;
  }

  // ── 4. load a sample before its first note ──
  const warmed = new Map();   // a sung line gets new sound under the same name when it is sung again
  function warm(v) {
    if (!v || typeof v !== 'object' || !v.s) return;
    const key = `${v.bank ?? ''}/${v.s}/${v.n ?? 0}/${v.note ?? v.freq ?? ''}`;
    try {
      const s = v.bank ? `${v.bank}_${v.s}` : v.s, data = S.getSound?.(s)?.data;
      if (data && warmed.get(key) === data.samples) return;
      if (data?.type !== 'sample' || !data.samples) return;   // not known yet: ask again next time
      warmed.set(key, data.samples);
      const { url } = S.getSampleInfo({ ...v, s }, data.samples);
      if (!S.getLoadedBuffer(url)) S.loadBuffer(url, S.getAudioContext(), s).catch(() => warmed.delete(key));
    } catch (e) { /* Strudel reports it when the note plays */ }
  }

  // ── 2. ──
  const prepare = (ctx, url = new URL('./engine-worklets.js', import.meta.url).href) => ctx.audioWorklet.addModule(url).then(() => { tails = true; }).catch((e) => console.warn('engine worklets', e));

  // ── 5. Strudel waits for the end of a note with a silent sound source and a silent gain, two or more for every note, all
  // of them worked out for every sample. A plain timer does the same. Only that use is replaced (one argument, live audio);
  // ducking keeps Strudel's, it has to be exact ──
  let exact = 0;
  function lightTimers() {
    const Source = globalThis.ConstantSourceNode;
    if (!Source || Source.__morlam) return;
    class Timer {   // what Strudel's webAudioTimeout uses of a ConstantSourceNode
      constructor(ctx) { this.ctx = ctx; this.onended = null; }
      connect(node) { node.disconnect(); return node; }   // the silent gain is not needed either
      disconnect() {}
      start() {}
      stop(at = 0) { this.at = at; clearTimeout(this.id); this.wait(); }
      wait() {
        const left = (this.at - this.ctx.currentTime) * 1000;
        if (left > 0) this.id = setTimeout(() => this.wait(), Math.max(left, 5));
        else this.id = setTimeout(() => this.onended?.({ target: this }), 0);
      }
    }
    Object.setPrototypeOf(Timer.prototype, AudioNode.prototype);   // Strudel checks that it releases an AudioNode
    globalThis.ConstantSourceNode = class extends Source {
      static __morlam = true;
      constructor(ctx, options) { if (options || exact || ctx instanceof OfflineAudioContext) super(ctx, options); else return new Timer(ctx); }
    };
  }

  // ── 3. one reverb for each size, and long ones in two pieces ──
  const HEAD = 16384;   // samples the browser's convolver plays; the rest is 'morlam-reverb-tail' in engine-worklets.js
  let tails = false;
  const asked = (value, has) => value === undefined || value === has;
  function room(ctx, args, given) {   // given: a finished reverb, for the test
    const conv = given ? ctx.createConvolver() : ctx.createReverb(...args);   // Strudel's own: makes the reverb and puts it in conv.buffer, now or a moment later
    if (!given && (!tails || !(ctx instanceof AudioContext))) return conv;
    const input = new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit' });
    const own = Object.getOwnPropertyDescriptor(ConvolverNode.prototype, 'buffer');
    let tail = null;
    input.connect(conv);
    const split = (ir) => {
      tail?.port.postMessage({ stop: true }); tail?.disconnect(); if (tail) input.disconnect(tail); tail = null;
      if (!ir || ir.length < HEAD * 2 || ir.numberOfChannels !== 2) { conv.normalize = true; own.set.call(conv, ir); return; }
      // the browser sets the level of a reverb from all of it, so that is done here before it is cut
      let power = 0;
      for (let c = 0; c < ir.numberOfChannels; c++) for (const x of ir.getChannelData(c)) power += x * x;
      power = Math.max(Math.sqrt(power / (ir.numberOfChannels * ir.length)), 0.000125);
      const level = (10 ** (-58 / 20) / power) * (44100 / ir.sampleRate);
      const side = (c) => ir.getChannelData(c).map((x) => x * level);
      const left = side(0), right = side(1), head = ctx.createBuffer(2, HEAD, ir.sampleRate);
      head.copyToChannel(left.subarray(0, HEAD), 0); head.copyToChannel(right.subarray(0, HEAD), 1);
      conv.normalize = false; own.set.call(conv, head);
      tail = new AudioWorkletNode(ctx, 'morlam-reverb-tail', { outputChannelCount: [2] });
      const rest = { left: left.slice(HEAD), right: right.slice(HEAD) };
      tail.port.postMessage(rest, [rest.left.buffer, rest.right.buffer]);
      input.connect(tail); for (const to of outs) tail.connect(to);
    };
    const outs = new Set(), connect = input.connect.bind(input), disconnect = input.disconnect.bind(input);
    if (given ?? conv.buffer) split(given ?? conv.buffer);
    Object.defineProperty(conv, 'buffer', { get: () => own.get.call(conv), set: split, configurable: true });
    input.connect = (to, ...rest) => { if (to === conv || to === tail) return connect(to, ...rest); outs.add(to); conv.connect(to); tail?.connect(to); return to; };
    input.disconnect = (...to) => {
      if (to.length) return disconnect(...to);
      outs.clear(); disconnect(); conv.disconnect(); tail?.port.postMessage({ stop: true }); tail?.disconnect(); tail = null;
    };
    input.conv = conv;
    return input;
  }

  function install(repl) {
    scheduler = repl?.scheduler ?? null;
    const controller = S.getSuperdoughAudioController(), Controller = Object.getPrototypeOf(controller);
    if (Controller.__morlam) return;
    Controller.__morlam = true;
    lightTimers();
    const Orbit = Object.getPrototypeOf(controller.getOrbit(1));
    const { disconnect, duck: duckOrbit } = Orbit, { duck } = Controller;
    Orbit.getReverb = function (...args) {
      const [duration, fade, lp, dim, ir, irspeed, irbegin] = args;
      const fits = (r) => { const c = r?.conv ?? r; return c && asked(duration, c.duration) && asked(fade, c.fade) && asked(lp, c.lp) && asked(dim, c.dim) && asked(irspeed, c.irspeed) && asked(irbegin, c.irbegin) && c.ir === ir; };
      const rooms = (this.rooms ??= []);
      let r = fits(this.reverbNode) ? this.reverbNode : rooms.find(fits);
      if (!r) {
        if (rooms.length < ROOMS) { r = room(this.audioContext, args); r.connect(this.summingNode); rooms.push(r); }
        else { r = rooms[0]; (r.conv ?? r).generate(...args); }   // all places taken: the one unused for longest is built again
      }
      if (rooms.at(-1) !== r) { rooms.splice(rooms.indexOf(r), 1); rooms.push(r); }
      return (this.reverbNode = r);
    };
    Orbit.disconnect = function () { this.rooms?.forEach((r) => r.disconnect()); disconnect.call(this); };
    Orbit.duck = function (...a) { exact++; try { duckOrbit.apply(this, a); } finally { exact--; } };
    // ducking an orbit nothing has played on yet: nothing to do. Strudel wrote an error for every hit
    Controller.duck = function (orbits, t, onset = 0, attack = 0.1, depth = 1) {
      const all = [orbits].flat(), at = all.flatMap((o, i) => (this.nodes[o] == null ? [] : [i]));
      if (at.length === all.length) return duck.call(this, orbits, t, onset, attack, depth);
      const pick = (x) => { const list = [x].flat(); return at.map((i) => list[i] ?? list[0]); };
      if (at.length) duck.call(this, at.map((i) => all[i]), t, pick(onset), pick(attack), pick(depth));
    };
  }

  const engine = { share, clock, lookAhead, warm, prepare, install, room, waits: 0 };   // waits: how often the music had to wait
  return engine;
}

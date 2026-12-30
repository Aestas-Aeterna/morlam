// Morlam / Isan synth instrument library for Strudel
// Everything is synthesised with Strudel's oscillators, noise, FM, filters and envelopes; no samples are loaded (no VCSL, dirt-samples, etc.).
// License: AGPL-3.0-or-later (same as Strudel)
//
// Usage: paste the whole file at the top of the https://strudel.cc editor, then write your pattern below it.
// Each instrument is a pattern method:
//   pitched instruments: note("a3 c4 d4 e4").khaen()   or   n("0 2 4").scale("A:minor pentatonic").phin()
//   percussion:          s("~ x ~ x").ching()           (the s value only triggers; any value works)
// Parameters are already tuned; you can still override them afterwards, e.g. .khaen().lpf(1200).room(.4)
//
// Instrument names match the theory docs: khaen, phin, ponglang, wot, so, ching, chap, klong, krap, haisong
// Extra voices: khaendrone, phinelec, khong, chapyai, klongslap, klongtum
//
// Percussion decays are carried by release, so they are not cut off by the pattern's step length.
// Note: parameters chained outside a stack override every layer, so layered instruments set their envelopes inside each layer.

// ── Khaen แคน: free-reed mouth organ. Saw + square (each detuned ±7 cents), with breath noise and light vibrato ──
register('khaen', (pat) =>
  stack(
    pat.add(note(0.07)).s('sawtooth').gain(0.32),
    pat.add(note(-0.07)).s('square').gain(0.16),
  )
    .attack(0.03).decay(0.1).sustain(0.85).release(0.08)
    .lpf(1900).lpq(2).lpenv(1.5).lpattack(0.02).lpdecay(0.2)
    .noise(0.06)
    .vib(5.5).vibmod(0.08)
);

// Khaen drone: darker and longer than the melody. Example: note("[e5,a5]").khaendrone()
register('khaendrone', (pat) =>
  pat.s('sawtooth').gain(0.2)
    .attack(0.2).sustain(1).release(0.4)
    .lpf(900).lpq(1).noise(0.04)
);

// ── Phin พิณ: three-string plucked lute. Saw + fast filter envelope for the pluck, a little FM for metallic string colour ──
register('phin', (pat) =>
  pat.s('sawtooth')
    .attack(0.001).decay(0.45).sustain(0).release(0.3)
    .lpf(700).lpenv(5).lpattack(0.001).lpdecay(0.12).lpq(4)
    .fm(0.6).fmh(2).fmdecay(0.08).fmsustain(0)
    .gain(0.6)
);

// Electric phin (common in modern morlam): pulse wave + distortion
register('phinelec', (pat) =>
  pat.s('pulse').pw(0.3)
    .attack(0.001).decay(0.35).sustain(0.15).release(0.15)
    .lpf(1200).lpenv(4).lpdecay(0.1).lpq(6)
    .distort(0.6).gain(0.45)
);

// ── Pong lang โปงลาง: hanging log xylophone. Triangle + high-ratio FM strike transient, short decay ──
register('ponglang', (pat) =>
  pat.s('triangle')
    .attack(0.001).decay(0.32).sustain(0).release(0.3)
    .fm(2.5).fmh(3.93).fmdecay(0.035).fmsustain(0)
    .lpf(5000).hpf(150)
    .gain(0.8)
);

// ── Wot โหวด: circular panpipe. Sine + triangle, breath noise, vibrato ──
register('wot', (pat) =>
  stack(
    pat.s('sine').gain(0.5),
    pat.s('triangle').gain(0.15),
  )
    .attack(0.04).decay(0.1).sustain(0.8).release(0.15)
    .noise(0.04).vib(5).vibmod(0.12)
);

// ── So ซอ (so isan bowed fiddle): saw with slow attack, resonant filter, deeper vibrato ──
register('so', (pat) =>
  pat.s('sawtooth')
    .attack(0.08).decay(0.2).sustain(0.75).release(0.2)
    .lpf(2400).lpq(5).hpf(220)
    .noise(0.03)
    .vib(6).vibmod(0.22)
    .gain(0.4)
);

// ── Hai song ไหซอง: clay-jar bass (plucked rubber band + jar resonance). Low sine + short pitch envelope ──
// Example: note("a2 ~ e2 a2").haisong()
register('haisong', (pat) =>
  stack(
    pat.s('sine').penv(3).pdecay(0.03),
    pat.s('triangle').gain(0.25),
  )
    .attack(0.004).decay(0.5).sustain(0).release(0.4)
    .lpf(500).lpq(3)
    .gain(0.9)
);

// ── Percussion ──────────────────────────────────────────────

// Ching ฉิ่ง open stroke (light, on the off-beat): high inharmonic FM + noise transient
register('ching', (pat) =>
  stack(
    pat.note(103).s('sine')
      .attack(0.001).decay(1.2).sustain(0).release(1.2)
      .fm(9).fmh(2.76).fmdecay(1.2).fmsustain(0.2).gain(0.33),
    pat.s('white').attack(0.001).decay(0.025).sustain(0).release(0.02).gain(0.08),
  ).hpf(2800)
);

// Chap ฉับ: the damped accent of the ching (on the beat). Matches the theory docs: see the demo for s("[chap ching]*4")
register('chap', (pat) =>
  stack(
    pat.note(103).s('sine')
      .attack(0.001).decay(0.07).sustain(0).release(0.05)
      .fm(9).fmh(2.76).fmdecay(0.05).fmsustain(0).gain(0.45),
    pat.s('white').attack(0.001).decay(0.03).sustain(0).release(0.02)
      .bpf(5000).bpq(1).gain(0.18),
  ).hpf(2500)
);

// Chap yai ฉาบใหญ่: large cymbals. Mostly noise, plus a layer of high FM metal
register('chapyai', (pat) =>
  stack(
    pat.s('white').attack(0.001).decay(0.5).sustain(0).release(0.5)
      .bpf(7000).bpq(0.6).gain(0.55),
    pat.note(84).s('sine').attack(0.001).decay(0.5).sustain(0).release(0.5)
      .fm(16).fmh(2.41).fmdecay(0.5).fmsustain(0.3).gain(0.12),
  ).hpf(2500)
);

// Krap กรับ: bamboo/wood clappers. A short, pitched clack
register('krap', (pat) =>
  stack(
    pat.s('white').attack(0.001).decay(0.04).sustain(0).release(0.03)
      .bpf(2200).bpq(4).gain(0.9),
    pat.note(79).s('triangle').attack(0.001).decay(0.05).sustain(0).release(0.03)
      .fm(3).fmh(1.7).fmdecay(0.02).fmsustain(0).gain(0.5),
  )
);

// Klong กลอง: Isan drum (klong yao long drum etc.). Sine + pitch envelope + strike noise
// Default G2; change it afterwards with .note(): s("x ~ x x").klong().note(45)
register('klong', (pat) =>
  stack(
    pat.note(43).s('sine').attack(0.001).decay(0.45).sustain(0).release(0.4)
      .penv(14).pdecay(0.07),
    pat.s('brown').attack(0.001).decay(0.03).sustain(0).release(0.02)
      .lpf(1800).gain(0.6),
  )
);

// klongslap: high open slap with the palm near the rim
register('klongslap', (pat) =>
  stack(
    pat.note(57).s('sine').attack(0.001).decay(0.12).sustain(0).release(0.1)
      .penv(7).pdecay(0.03),
    pat.s('white').attack(0.001).decay(0.05).sustain(0).release(0.03)
      .bpf(2500).bpq(1.2).gain(0.7),
  )
);

// klongtum: big drum, lower and longer (usable as a techno kick)
register('klongtum', (pat) =>
  pat.note(31).s('sine')
    .attack(0.001).decay(0.9).sustain(0).release(0.8)
    .penv(10).pdecay(0.12).gain(1.1)
);

// Gong Khong / Mong ฆ้อง: inharmonic FM for metallic partials, long decay, pitch drifts slightly down
register('khong', (pat) =>
  pat.s('sine')
    .attack(0.002).decay(2.8).sustain(0).release(2.8)
    .fm(1.6).fmh(1.414).fmdecay(1.5).fmsustain(0.15)
    .penv(-0.35).pdecay(0.6)
    .gain(0.7)
);

// ── isan(): dispatch to the instruments above by the s name ──
// So the theory docs' notation works directly, for example:
//   s("[chap ching]*4").isan()
//   s("klong ~ klongslap klong").isan()
//   note("a3 c4 d4").s("khaen").isan()
const ISAN_INSTRUMENTS = [
  'khaen', 'khaendrone', 'phin', 'phinelec', 'ponglang', 'wot', 'so', 'haisong',
  'ching', 'chap', 'chapyai', 'krap', 'klong', 'klongslap', 'klongtum', 'khong',
];
register('isan', (pat) =>
  stack(...ISAN_INSTRUMENTS.map((name) => pat.filterValues((v) => v.s === name)[name]()))
);

// ───────────────────────────────────────────────────────────────────────────
// Playing rules for the rebuilt instruments (samples-public): they apply to any melody, not to one song
// ───────────────────────────────────────────────────────────────────────────
// khaen: one continuous breath, notes played legato (new note fades in over 35 ms, old note fades out over 90 ms, so they overlap),
// each note starts at a different point in its sample (so no two notes are identical), over a drone blown with the same breath.
// Each "khaen" sample already includes its octave pipe (real khaen pipes come in octave pairs); tuning error is within ±5 cents.
const KHAEN_DRONE_KEYS = { a: 0, d: 1, e: 2, g: 3, c: 4 }
register('khaenmel', (pat) =>
  pat.s('khaen').begin(rand.range(0.05, 0.45)).attack(0.035).release(0.09).clip(1))
// Drone: each cycle starts at a new point in the sample and overlaps the previous one, so there is no gap
globalThis.khaenDrone = (key = 'a') =>
  s('khaen_drone').n(KHAEN_DRONE_KEYS[key] ?? 0).begin(rand.range(0.05, 0.4)).attack(0.25).release(0.5).clip(1)
// Melody plus drone in one call: note("a4 c5 e5 ...").khaenlai('a')
register('khaenlai', (key, pat) => stack(pat.khaenmel(), khaenDrone(key).gain(0.55)))
// wot (measured on ~4,000 note changes in ลายสุดสะแนน, 2026-12-22): most note changes are slurred, not tongued.
//   Fast runs dip only ~2-3 dB between notes, repeated notes ~3.5-4 dB, after long notes ~6 dB; full breaks (>12 dB) are only 3-14%, mostly at phrase starts.
//   Default wotmel: slurred (skips the blown attack at the start of the sample, short crossfade); about a quarter of notes are randomly tongued and re-attacked.
//   Manual: wotslur (all slurred), wottongue (all tongued); you can also override with .clip()/.begin() after wotmel.
register('wotslur', (pat) => pat.s('wot').begin(rand.range(0.03, 0.06)).attack(0.02).release(0.05).clip(1).room(0.3).roomsize(1))
register('wottongue', (pat) => pat.s('wot').attack(0.01).release(0.03).clip(0.88).room(0.3).roomsize(1))
// Attack and dynamics (measured on ลายสุดสะแนน, 2026-12-22): every note of a real wot has its own level (sd ~6 dB after removing the pitch trend),
//   and each note is pushed in while it is blown (about 7 dB of change within a note, mostly a crescendo). Equal, instant notes are what made the old version sound electronic.
//   wotmel gives each note its own velocity, a slow phrase-level swell (perlin), and a random 20-90 ms attack on slurred notes.
register('wotmel', (pat) => pat.s('wot').begin(rand.range(0.03, 0.06)).attack(rand.early(0.37).range(0.02, 0.09)).release(0.05).clip(1)
  .velocity(rand.early(0.71).range(0.35, 1).mul(perlin.slow(3).range(0.6, 1)))
  .sometimesBy(0.25, (x) => x.begin(0).attack(rand.early(0.53).range(0.008, 0.03)).release(0.03).clip(0.85)).room(0.3).roomsize(1))
// pong lang / ranat: every note decays naturally and is not cut by the next (samples extended to 2 s following the measured decay)
register('ponglangmel', (pat) => pat.s('ponglang'))
register('ranatmel', (pat) => pat.s('ranat'))

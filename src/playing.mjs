// playing.mjs — the shared standard for HOW each instrument is played (Morlam playing standard v1)
//
// Goal: the user only writes the melody (a line of notes) and each instrument knows how a real player would play it:
//   how notes connect (plucked, blown, bowed, struck), when to add ornaments, whether to pluck open strings in gaps,
//   whether to double in octaves, fewer ornaments when fast, more on slow long notes ... all written as data in one profile
//   per instrument and handled by one engine (playStyle). Adding or changing an instrument only changes data, not code.
//
// Time is always in beats (1 bar = 4 beats = 1 cycle); conditions in seconds (minSec / maxSec) follow the current tempo,
// so the same melody gets a different ornament density at 100 BPM and at 160 BPM (like a real player).
//
// ─── profile fields ───────────────────────────────────────────
// family      'pluck' | 'bow' | 'breath' | 'strike'   a label only; behaviour comes from the fields below
// tone        the sound (see TONE below)
// shake       the technique behind the long-note mark *: phin bend, winds and bowed strings vibrato, xylophones roll
// sound       { sample, variants, techniques: { technique: dedicated sample }, techniqueVariants: { technique: takes per pitch }, layers: [velocity layers] }
//             layers: harder is brighter: the sample is chosen from this note's velocity (beat accent × random), e.g.
//               [{ sample: 'phin_rs_p', below: .78, variants: 2 }, { sample: 'phin_rs_f', above: .95, variants: 2 }]
//             loudness still comes from gain; technique samples have no layers
//             sample: added when no s is set; variants: how many versions to rotate (n); techniques: techniques with their own sample switch to it
// connect     how notes connect
//   mode      'pluck'  every note is plucked again; cut makes a new note on the same string stop the old one
//             'breath' winds: the air never stops, connected notes start in the steady part of the sample (skip), grace notes replace the previous note's tail (monophonic)
//             'bow'    bowed strings: like breath (several notes in one bow)
//             'tongue' tonguing: every note starts from the beginning (keeps the attack); clip + a short release leave a gap between notes (wot)
//             'strike' struck: every note decays naturally, notes never cut each other
//   cut       cut group number (for pluck)
//   skip      where connected notes start in the sample (fraction 0–1, or [min, max] random per note so notes are never identical)
//   vary      true: every note (including the first of a phrase) starts at a random point in skip; startAttack is the attack of a phrase's first note
//   attack / release  attack of connected notes, release of all notes (seconds); clip: how much of the note actually sounds (for tongue, e.g. .85)
//   tongue    occasional tonguing in breath mode: { chance: .25, attack, release, clip }; users change it with .tongue(0–1) or .style({ tongue: 0–1 })
// ornaments   rules checked in order, the first match wins; each is multiplied by the playing amount (0–1) to get its chance
//   { technique: a name or an array of names (one picked at random), when: conditions, chance: 0–1 (default 1), maxRun: n }
//   always: true   the rule is part of how the instrument is played (haisong re-plucking): it applies at any amount above 0
//   maxRun: at most this many notes in a row with the same technique (e.g. phin plucks, hammers, plucks: hammer maxRun is 1)
//   when conditions (all must match):
//     step: [min, max]     distance from the previous note (semitones, absolute); 0 = same note
//     leap: n              at least n semitones from the previous note
//     up / down: true      moving up / down
//     minBeats / maxBeats  length of this note (beats)
//     minSec / maxSec      length of this note (seconds, from the tempo)
//     onBeat: true         on the beat
//     afterNote: true      directly after another note (not after a rest)
//     phraseStart: true    after a rest or at the start of a phrase
// techniques  parameters per technique (defaults when missing)
//     hammer   hammer-on: no new pluck, soft onset      { gain: .6, skip: .004 }
//     legato   legato bow: no new bow stroke             { gain: .85 }
//     slide    slide in from below (or above)           { from: -2, beats: 1/12, gain: .45 }
//     grace    grace note: touch a neighbour first      { from: 2, beats: 1/8, gain: .5 }
//     bend     string bend / shake                       { vib: 5, depth: .15 }
//     roll     roll (rua): a long note becomes fast repeated strikes { every: 1/4 (beat), fade: .3 (how much quieter at the end), vary: dB of random level per strike }
//     vibrato  vibrato                                   { vib: 5.5, depth: .1 }
// drone       drone notes
//   in gaps: { notes: ['a3','e3'], in: 'gaps', minGapBeats: .5, gain: .3, cut: 2, chance: 1 } (phin open strings)
//   always:  { in: 'always', sample: 'khaen_drone', keys: { a: 0, d: 1, … }, gain: .55, attack: .25, release: .5, skip: [.05, .4] }
//     one breath of drone for every cycle that has melody, in the key of the current lai; without a matching sample, droneNotes are played with the tone sample
// parallel    parallel notes (e.g. ranat octaves, pong lang two mallets)
//   { interval: -12, gain: .55, when: {… same as ornaments' when}, chance: 1 }
// dynamics    each note's own velocity + a slow rise and fall over the phrase (multiplied into velocity); connected attacks are random too, so notes push in
//   { note: [.35, 1] (skew moves the distribution louder or softer), phrase: { cycles: 3, range: [.6, 1] }, attack: [.02, .09] }
//   users: .style({ dynamics: 0 }) off, .style({ dynamics: .5 }) half, 1 default
// accent      { onBeat: 1, offBeat: .82, other: .7 }   velocity on the beat, off the beat, elsewhere
// humanize    { gain: .15 }                           velocity randomly up to 15% lower; time: .01 = each note up to 10 ms early or late
//             { db: 4, center: -3, max: 0 }          or: random velocity in dB, normal distribution (sd db, mean center dB, at most max dB, clipped to ±2 sd)
//
// ─── user control (advanced) ──────────────────────────────────
// marks in the notes: /3 slide in   ^3 grace note   3* long-note technique   3! no ornament   (3 4) hammer-on / legato
// methods: .style(.8) amount   .only('hammer slide') only these   .avoid('roll') not these
//          .style(.6, { drone: false, parallel: false })   no open strings, no parallel notes
//          .style(.6, { parallel: { interval: 7, gain: .4 } })   parallel fifths instead
//          .plain() nothing automatic (marks you wrote still work)
//
// ─── TONE (the sound) ──────────────────────────────────────────
// tone: {
//   rebuilt:   rebuilt sample name (the Strudel name in samples-rebuilt or samples-public)
//   synth:     synth when there is no sample (the register name in morlam-synths.js)
//   covers:    [lowest, highest] notes the samples really cover (MIDI; far outside sounds unnatural and gives a warning)
//   gain:      this instrument's base level in the band (around 0.9 for all)
//   hold:      'clip' (the note lasts until the next note: winds, bowed) | 'ring' (let it decay: plucked, struck)
//   room / roomsize: base room. Winds and bowed strings all use room .3, roomsize 1 (measured from phrase ends in real recordings, RT60 about 0.4 s); plucked and struck about .1
// }
// users switch the source with .timbre('synth') / .timbre('rebuilt'), brightness with .lpf(Hz) and reverb with .room().
// ────────────────────────────────────────────────────────────

export const PLAYING_VERSION = 1;

export const PLAYING = {
  // phin: three-string plucked lute. Fast steps use hammer-ons, long notes after leaps slide, long notes on the beat get a grace note or bend, gaps get open strings A3 / E3
  phin: {
    tone: { rebuilt: 'phin_rs', synth: 'phin', covers: [52, 88], gain: 1, hold: 'ring', room: 0.12 },
    shake: 'bend',
    family: 'pluck',
    sound: { sample: 'phin_rs', variants: 5, techniques: { hammer: 'phin_hammer', slide: 'phin_slide', bend: 'phin_bend' }, techniqueVariants: { hammer: 2, slide: 2, bend: 2 },
      layers: [{ sample: 'phin_rs_p', below: 0.65, variants: 3 }, { sample: 'phin_rs_f', above: 0.95, variants: 3 }] },
    connect: { mode: 'pluck', cut: 1 },
    ornaments: [
      { technique: 'hammer', when: { step: [1, 2], maxBeats: 0.5, afterNote: true }, maxRun: 1 },
      { technique: 'slide', when: { leap: 3, minBeats: 1 } },
      { technique: ['grace', 'bend'], when: { onBeat: true, minBeats: 1 } },
    ],
    techniques: { grace: { from: -2 }, slide: { from: -2 } },
    drone: { notes: ['a3', 'e3'], in: 'gaps', minGapBeats: 0.5, gain: 0.3, cut: 2, pick: [0.7, 0.3] },
    accent: { onBeat: 1, offBeat: 0.82, other: 0.7 },
    humanize: { gain: 0.15 },
  },
  // electric phin: same technique, with its own hammer / slide / bend samples
  phinelec: {
    tone: { rebuilt: 'phinelec_rs', synth: 'phinelec', covers: [52, 88], gain: 0.9, hold: 'ring', room: 0.12 },
    shake: 'bend',
    family: 'pluck',
    sound: { sample: 'phinelec_rs', variants: 5, techniques: { hammer: 'phinelec_hammer', slide: 'phinelec_slide', bend: 'phinelec_bend' }, techniqueVariants: { hammer: 2, slide: 2, bend: 2 },
      layers: [{ sample: 'phinelec_rs_p', below: 0.65, variants: 3 }, { sample: 'phinelec_rs_f', above: 0.95, variants: 3 }] },
    connect: { mode: 'pluck', cut: 11 }, // each instrument its own cut group: phin 1 (open strings 2), phinelec 11 (12), so 13
    ornaments: [
      { technique: 'hammer', when: { step: [1, 2], maxBeats: 0.5, afterNote: true }, maxRun: 1 },
      { technique: 'slide', when: { leap: 3, minBeats: 1 } },
      { technique: 'bend', when: { onBeat: true, minBeats: 1 } },
    ],
    techniques: { slide: { from: -2 } },
    drone: { notes: ['a3', 'e3'], in: 'gaps', minGapBeats: 0.5, gain: 0.25, cut: 12, pick: [0.7, 0.3] },
    accent: { onBeat: 1, offBeat: 0.82, other: 0.7 },
    humanize: { gain: 0.15 },
  },
  // so: two-string bowed fiddle. Several notes per bow, steps use the legato sample, leaps slide; so_rs already has measured vibrato
  so: {
    tone: { rebuilt: 'so_rs', synth: 'so', covers: [55, 81], gain: 0.9, hold: 'clip', room: 0.3, roomsize: 1 },
    shake: 'vibrato',
    family: 'bow',
    sound: { sample: 'so_rs', variants: 3, techniques: { legato: 'so_legato', slide: 'so_slide' } },
    connect: { mode: 'bow', cut: 13, skip: 0.05, attack: 0.02, release: 0.1 },
    ornaments: [
      { technique: 'legato', when: { step: [1, 2], maxBeats: 0.5, afterNote: true }, maxRun: 3 },
      { technique: 'slide', when: { leap: 3, minBeats: 1 } },
    ],
    techniques: { slide: { from: -2 } },
    accent: { onBeat: 1, offBeat: 0.9, other: 0.82 },
    humanize: { db: 4, center: -3, max: 0 }, // real recordings: note level sd 3.8–5.3 dB; only lower, never push up, to avoid clipping
  },
  // khaen: one breath, changing notes only opens holes; the ornament is a quick grace note from above
  khaen: {
    tone: { rebuilt: 'khaen', synth: 'khaen', covers: [55, 87], gain: 0.9, hold: 'clip', room: 0.3, roomsize: 1 },
    shake: 'vibrato',
    family: 'breath',
    connect: { mode: 'breath', skip: [0.05, 0.45], vary: true, attack: 0.035, startAttack: 0.05, release: 0.09 },  // measured from Isan khaen solos: notes overlap, a change drops only 2–4 dB overall; sample v4 attack 0–20 ms
    drone: { in: 'always', sample: 'khaen_drone', keys: { a: 0, d: 1, e: 2, g: 3, c: 4 }, gain: 0.55, attack: 0.25, release: 0.5, skip: [0.05, 0.4] },
    ornaments: [
      { technique: 'grace', when: { leap: 3, minBeats: 1 } },
      { technique: 'grace', when: { onBeat: true, minBeats: 1, minSec: 0.4 } },
    ],
    techniques: { grace: { from: 2 } },
    accent: { onBeat: 1, offBeat: 0.93, other: 0.88 },
    humanize: { gain: 0.08 },
  },
  // wot: circular panpipe, mostly legato with occasional tonguing
  wot: {
    tone: { rebuilt: 'wot', synth: 'wot', covers: [67, 88], gain: 0.8, hold: 'clip', room: 0.3, roomsize: 1 },
    shake: 'grace', // the sample already has a natural 6–7 Hz vibrato after 0.25 s, so none is added
    family: 'breath',
    // mostly legato, about a quarter of notes tongued (measured from about 4,000 note changes in lai sutsanaen: fast runs drop only 2.4 dB median at a change, 17% drop more than 6 dB)
    connect: { mode: 'breath', skip: [0.03, 0.06], vary: true, attack: 0.02, startAttack: 0.02, release: 0.05,
      tongue: { chance: 0.25, attack: [0.008, 0.03], release: 0.03, clip: 0.85 } },
    // dynamics (measured from lai sutsanaen: after removing the pitch trend, note levels have sd about 6 dB, neighbours differ about 7.7 dB; notes swell +3 dB while blown)
    dynamics: { note: [0.28, 1], phrase: { cycles: 3, range: [0.6, 1] }, attack: [0.02, 0.09] },
    ornaments: [
      { technique: 'grace', when: { leap: 3, minBeats: 1 } },
      { technique: 'grace', when: { onBeat: true, minBeats: 1, minSec: 0.4 }, chance: 0.5 },
    ],
    techniques: { grace: { from: 2 } },
    accent: { onBeat: 1, offBeat: 0.9, other: 0.85 },
    humanize: { gain: 0.1 },
  },
  // pong lang: two-mallet xylophone. Long notes are held with rolls (rua), long notes on the beat get octaves with both mallets
  ponglang: {
    tone: { rebuilt: 'ponglang', synth: 'ponglang', covers: [52, 85], gain: 0.9, hold: 'ring', room: 0.1 },
    shake: 'roll',
    family: 'strike',
    connect: { mode: 'strike', release: 0.3 },
    ornaments: [
      { technique: 'roll', when: { minBeats: 2 } },
      { technique: 'roll', when: { minBeats: 1, minSec: 0.5 }, chance: 0.5 },
    ],
    techniques: { roll: { every: 1 / 4, fade: 0.35 } },
    parallel: { interval: -12, gain: 0.5, when: { onBeat: true, minBeats: 1 }, chance: 0.6 },
    accent: { onBeat: 1, offBeat: 0.85, other: 0.75 },
    humanize: { gain: 0.15 },
  },
  // ranat: Thai xylophone. Its signature is octaves in both hands (khu paet), long notes roll
  ranat: {
    tone: { rebuilt: 'ranat', synth: 'ponglang', covers: [54, 78], gain: 0.85, hold: 'ring', room: 0.1 },
    sound: { sample: 'ranat', variants: 3 },
    shake: 'roll',
    family: 'strike',
    connect: { mode: 'strike', release: 0.3 },
    ornaments: [
      { technique: 'roll', when: { minBeats: 2 } },
      { technique: 'roll', when: { minBeats: 1, minSec: 0.6 }, chance: 0.5 },
    ],
    techniques: { roll: { every: 1 / 4, fade: 0.3 } },
    parallel: { interval: -12, gain: 0.6 },
    accent: { onBeat: 1, offBeat: 0.85, other: 0.75 },
    humanize: { gain: 0.12 },
  },
  // haisong: clay jar bass. The player plucks the rubber band fast and keeps re-plucking a held note
  // (about 11 plucks a second in the recording), each pluck a little different in strength
  haisong: {
    tone: { rebuilt: 'haisong_rs', synth: 'haisong', covers: [38, 55], gain: 1, hold: 'clip' },
    sound: { sample: 'haisong_rs', variants: 5 },
    shake: 'roll',
    family: 'strike',
    connect: { mode: 'strike', release: 0.2 },
    ornaments: [
      { technique: 'roll', when: { minBeats: 1 }, always: true },
    ],
    techniques: { roll: { every: 1 / 5, fade: 0.1, vary: 10 } }, // 10 dB spread ≈ velocity 0.3–1
    accent: { onBeat: 1, offBeat: 0.85, other: 0.75 },
    humanize: { db: 7, center: -4, max: 0, time: 0.012 }, // real recording: pluck level sd about 7 dB (about 0.3–1); plucks land ±12 ms
  },
  // khong: gong. Strike and let it ring, long notes roll; the samples are rebuilt from the Iowa Thai gong C4–C5
  khong: {
    tone: { rebuilt: 'thaigong', synth: 'khong', covers: [60, 72], gain: 0.8, hold: 'ring', room: 0.15 },
    shake: 'roll',
    family: 'strike',
    connect: { mode: 'strike', release: 1.5 },
    ornaments: [],
    techniques: { roll: { every: 1 / 4, fade: 0.2 } },
    accent: { onBeat: 1, offBeat: 0.85, other: 0.75 },
    humanize: { gain: 0.1 },
  },
};

const TECH_DEFAULTS = {
  hammer: { gain: 0.6, skip: 0.004 },
  legato: { gain: 0.85, skip: 0.004 },
  slide: { from: -2, beats: 1 / 12, gain: 0.45 },
  grace: { from: 2, beats: 1 / 8, gain: 0.5 },
  bend: { vib: 5, depth: 0.15 },
  roll: { every: 1 / 4, fade: 0.3 },
  vibrato: { vib: 5.5, depth: 0.1 },
};

// check a profile for mistakes (for people writing rules): returns a list of problems, empty = fine
export function checkProfile(name, p) {
  const errs = [];
  const known = ['dynamics', 'tone', 'shake', 'family', 'sound', 'connect', 'ornaments', 'techniques', 'drone', 'parallel', 'accent', 'humanize'];
  for (const k of Object.keys(p)) if (!known.includes(k)) errs.push(`${name}: unknown field "${k}"`);
  if (p.connect && !['pluck', 'breath', 'bow', 'tongue', 'strike'].includes(p.connect.mode)) errs.push(`${name}: connect.mode must be pluck / breath / bow / tongue / strike`);
  if (p.humanize?.db != null && !(p.humanize.db >= 0 && p.humanize.db <= 12)) errs.push(`${name}: humanize.db must be between 0 and 12`);
  for (const [i, o] of (p.ornaments ?? []).entries()) if (o.maxRun != null && !(o.maxRun >= 1)) errs.push(`${name}: ornaments[${i}].maxRun must be a whole number of 1 or more`);
  const conds = ['step', 'leap', 'up', 'down', 'minBeats', 'maxBeats', 'minSec', 'maxSec', 'onBeat', 'afterNote', 'phraseStart'];
  for (const [i, o] of (p.ornaments ?? []).entries()) {
    for (const t of [].concat(o.technique)) if (!TECH_DEFAULTS[t]) errs.push(`${name}: ornaments[${i}] has no technique "${t}" (techniques: ${Object.keys(TECH_DEFAULTS).join(', ')})`);
    for (const c of Object.keys(o.when ?? {})) if (!conds.includes(c)) errs.push(`${name}: ornaments[${i}].when does not know "${c}"`);
  }
  for (const t of Object.keys(p.techniques ?? {})) if (!TECH_DEFAULTS[t]) errs.push(`${name}: techniques has no "${t}"`);
  return errs;
}

// engine: makePlayer(S, { profiles, getBpm, getBeats }) → { playStyle(name, amount, pat), PLAYING }. getBeats: beats in a bar (one cycle)
export function makePlayer(S, { profiles = PLAYING, getBpm = () => 135, getBeats = () => 4, hasSample = () => true } = {}) {
  const { Pattern, Hap, TimeSpan, Fraction, noteToMidi } = S;

  const rnd = (seed) => {
    let t = (seed + 0x6d2b79f5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const midiOf = (v) => (typeof v.note === 'number' ? v.note : typeof v.note === 'string' ? noteToMidi(v.note) : typeof v.n === 'number' ? v.n : null);
  const pickSkip = (sk, seed) => (Array.isArray(sk) ? sk[0] + (sk[1] - sk[0]) * rnd(seed) : sk);
  const tech = (p, t) => ({ ...TECH_DEFAULTS[t], ...(p.techniques?.[t] ?? {}) });
  const span = (b, e) => new TimeSpan(b, e);

  function matches(when = {}, c) {
    if (when.step && !(c.prev !== null && Math.abs(c.iv) >= when.step[0] && Math.abs(c.iv) <= when.step[1] && (when.step[0] > 0 ? c.iv !== 0 : true))) return false;
    if (when.leap != null && !(c.prev !== null && Math.abs(c.iv) >= when.leap)) return false;
    if (when.up && !(c.iv > 0)) return false;
    if (when.down && !(c.iv < 0)) return false;
    if (when.minBeats != null && c.beats < when.minBeats - 1e-9) return false;
    if (when.maxBeats != null && c.beats > when.maxBeats + 1e-9) return false;
    if (when.minSec != null && c.sec < when.minSec - 1e-9) return false;
    if (when.maxSec != null && c.sec > when.maxSec + 1e-9) return false;
    if (when.onBeat && !c.onBeat) return false;
    if (when.afterNote && !c.connected) return false;
    if (when.phraseStart && c.connected) return false;
    return true;
  }

  function playCycle(haps, p, amount, cycle, before, opts = {}) {
    const allowed = (t) => (!opts.use || opts.use.includes(t)) && !(opts.avoid ?? []).includes(t);
    const on = haps.filter((h) => h.hasOnset()).sort((a, b) => a.whole.begin.sub(b.whole.begin).valueOf());
    const prior = [...before.filter((h) => h.hasOnset()), ...on];
    const isConnected = (b) => prior.some((h) => h.whole.begin.valueOf() < b - 1e-9 && h.whole.end.valueOf() >= b - 1e-6);
    const mono = ['breath', 'bow', 'tongue'].includes(p.connect?.mode);
    const tongue = p.connect?.mode === 'tongue';
    const secPerBeat = 60 / (getBpm() || 135), B = getBeats() || 4;
    const out = [];
    let lastArt = null, run = 0; // how many notes in a row used the same technique (for maxRun)
    on.forEach((h, i) => {
      const v = { ...h.value };
      const m = midiOf(v);
      const begin = h.whole.begin.valueOf();
      const beats = h.whole.end.sub(h.whole.begin).valueOf() * B;
      const prevHap = [...before.filter((x) => x.hasOnset()), ...on.slice(0, i)].filter((x) => x.whole.begin.valueOf() < begin - 1e-9).pop();
      const prev = prevHap ? midiOf(prevHap.value) : null;
      const next = on[i + 1];
      const iv = prev === null || m === null ? 0 : m - prev;
      const r = rnd(Math.round(cycle * 977 + begin * 4096 + (m ?? 0) * 31));
      const beatPos = ((begin * B) % 1 + 1) % 1;
      const ctx = { prev, iv, beats, sec: beats * secPerBeat, onBeat: beatPos < 1e-6, connected: isConnected(begin) };

      // 1. choose the technique: the user's (.art) first, 'auto' = the rules decide
      let art = v.art === 'auto' ? undefined : v.art;
      if (!art && m !== null && amount > 0) {
        for (const [k, o] of (p.ornaments ?? []).entries()) {
          if (!o.always && r >= amount) continue; // always: part of how the instrument is played, not an ornament
          if (!matches(o.when, ctx)) continue;
          if (o.chance != null && rnd(Math.round(r * 1e6) + k) > o.chance) continue;
          if (o.maxRun != null && [].concat(o.technique).includes(lastArt) && run >= o.maxRun) continue;
          const ts = [].concat(o.technique).map((t) => (t === 'shake' ? p.shake : t)).filter((t) => t && allowed(t));
          if (!ts.length) continue;
          art = ts[Math.floor(rnd(Math.round(r * 1e6)) * ts.length)];
          break;
        }
      }
      if (art && art === lastArt) run++; else { lastArt = art ?? null; run = art ? 1 : 0; }
      if (art === 'shake') art = p.shake ?? 'vibrato'; // long-note technique: each instrument decides bend, vibrato or roll
      if (art === 'none') art = null;
      // 2. sound, version, cut
      const snd = p.sound ?? {};
      if (snd.sample && v.s === undefined) v.s = snd.sample;
      if ((snd.variants ?? 1) > 1 && v.n === undefined) v.n = Math.floor(rnd(Math.round(r * 7e5)) * snd.variants);
      if (p.connect?.cut && v.cut === undefined) v.cut = p.connect.cut;
      // 3. velocity
      const A = p.accent ?? { onBeat: 1, offBeat: 0.82, other: 0.7 };
      const acc = ctx.onBeat ? A.onBeat : Math.abs(beatPos - 0.5) < 1e-6 ? A.offBeat : A.other;
      const Hm = p.humanize ?? {};
      if (Hm.db) {
        // four uniform randoms added ≈ normal distribution
        const z = Math.max(-2, Math.min(2, ([1, 2, 3, 4].reduce((a, k) => a + rnd(Math.round(r * 3e5) + k * 101), 0) - 2) * Math.sqrt(3)));
        v.gain = (v.gain ?? 1) * acc * Math.pow(10, Math.min(Hm.max ?? 0, (Hm.center ?? 0) + z * Hm.db) / 20);
      } else v.gain = (v.gain ?? 1) * acc * (1 - (Hm.gain ?? 0.15) * rnd(Math.round(r * 3e5)));
      // humanize.time: each note lands up to this many seconds early or late (Strudel's nudge)
      if (Hm.time) v.nudge = (rnd(Math.round(r * 9e5) + 11) - 0.5) * 2 * Hm.time;

      // grace / slide: insert a short note before the main note; monophonic instruments (winds, bowed) replace the previous note's tail
      const leadIn = (semi, lenBeats, gain) => {
        const gb = h.whole.begin.sub(Fraction(lenBeats / B));
        const g = gb.valueOf();
        const gv = { ...v, note: m + semi, gain: v.gain * gain };
        delete gv.art; delete gv.begin; delete gv.attack;
        if (mono) {
          if (before.some((b) => b.hasOnset() && b.whole.end.valueOf() > g + 1e-9)) return;
          for (let k = 0; k < out.length; k++) {
            const o = out[k];
            if (o.whole.begin.valueOf() < g - 1e-9 && o.whole.end.valueOf() > g + 1e-9) out[k] = new Hap(span(o.whole.begin, gb), span(o.whole.begin, gb), o.value, o.context);
          }
          if (tongue) { gv.attack = 0.005; gv.release = p.connect.release ?? 0.025; }
          if (!tongue && (isConnected(g) || p.connect.vary)) { gv.begin = pickSkip(p.connect.skip ?? 0.05, Math.round(r * 4e5) + 7); gv.attack = 0.005; }
        }
        out.push(new Hap(span(gb, h.whole.begin), span(gb, h.whole.begin), gv, h.context));
      };

      // 4. technique: switch to a dedicated sample when there is one, otherwise simulate with parameters
      const special = snd.techniques?.[art];
      if (special && (v.s === snd.sample || v.s === undefined)) {
        v.s = special;
        delete v.n;
        const tv = snd.techniqueVariants?.[art] ?? 1;   // technique samples with several takes per pitch: pick one
        if (tv > 1) v.n = Math.floor(rnd(Math.round(r * 5e5) + 11) * tv);
        if (art === 'hammer') v.gain *= tech(p, 'hammer').gain;
        if (art === 'legato') v.gain *= tech(p, 'legato').gain;
        art = null;
      }
      // velocity layers: only for normal plucks (technique samples have no layers)
      if (snd.layers && v.s === snd.sample) {
        const L = snd.layers.find((l) => hasSample(l.sample) && ((l.below != null && v.gain < l.below) || (l.above != null && v.gain > l.above)));
        if (L) { v.s = L.sample; v.n = (L.variants ?? 1) > 1 ? Math.floor(rnd(Math.round(r * 6e5)) * L.variants) : 0; }
      }
      let roll = null;
      switch (art) {
        case 'hammer': case 'legato': { const t = tech(p, art); v.begin = t.skip; v.gain *= t.gain; break; }
        case 'slide': { const t = tech(p, 'slide'); leadIn(t.from, t.beats, t.gain); break; }
        case 'grace': { const t = tech(p, 'grace'); leadIn(t.from, t.beats, t.gain); break; }
        case 'bend': { const t = tech(p, 'bend'); v.vib = v.vib ?? t.vib; v.vibmod = v.vibmod ?? t.depth; break; }
        case 'vibrato': { const t = tech(p, 'vibrato'); v.vib = v.vib ?? t.vib; v.vibmod = v.vibmod ?? t.depth; break; }
        case 'roll': roll = tech(p, 'roll'); break;
      }
      // 5. how notes connect
      const C = p.connect ?? {};
      if (tongue) {
        // tonguing: every note starts from the beginning (keeps the attack), the tail ends early, leaving a gap before the next note
        v.attack = v.attack ?? C.attack ?? 0.015; v.release = v.release ?? C.release ?? 0.025;
        if (C.clip != null) v.clip = C.clip;
      } else if (mono && (C.tongue || opts.tongue != null) && art !== 'grace' && art !== 'slide' && rnd(Math.round(r * 8e5) + 3) < (opts.tongue ?? C.tongue?.chance ?? 0)) {
        // this note is tongued: from the beginning, short release, a small gap
        const T = C.tongue ?? { attack: 0.01, release: 0.03, clip: 0.88 };
        v.attack = v.attack ?? pickSkip(T.attack ?? 0.01, Math.round(r * 7e5) + 5); v.release = v.release ?? T.release ?? 0.03;
        if (T.clip != null) v.clip = T.clip;
      } else if (mono) {
        const joined = art === 'grace' || art === 'slide' || ctx.connected;
        const dynAtk = p.dynamics?.attack && (opts.dynamics ?? 1) > 0 ? pickSkip(p.dynamics.attack, Math.round(r * 6e5) + 9) : null;
        if (joined || C.vary) { v.begin = v.begin ?? pickSkip(C.skip ?? 0.05, Math.round(r * 4e5)); v.attack = v.attack ?? dynAtk ?? (joined ? C.attack ?? 0.015 : C.startAttack ?? C.attack ?? 0.03); }
        if (C.release != null) v.release = v.release ?? C.release;
      } else if (C.release != null && C.mode === 'strike') v.release = v.release ?? C.release;
      // dynamics: random per note × slow phrase swell (multiplied into velocity; overall volume is still .gain())
      const DY = p.dynamics, dAmt = opts.dynamics ?? 1;
      if (DY && dAmt > 0) {
        const [lo, hi] = DY.note ?? [1, 1];
        const per = lo + (hi - lo) * Math.pow(rnd(Math.round(r * 9e5) + 11), DY.skew ?? 1);
        let ph = 1;
        if (DY.phrase) {
          const t = begin / (DY.phrase.cycles ?? 3), i0 = Math.floor(t), f = t - i0, sm = f * f * (3 - 2 * f);
          const a = rnd(i0 * 7717 + 3), b = rnd((i0 + 1) * 7717 + 3);
          const [plo, phi] = DY.phrase.range ?? [0.6, 1];
          ph = plo + (phi - plo) * (a + (b - a) * sm);
        }
        const dyn = 1 - Math.min(1, dAmt) * (1 - per * ph);
        v.velocity = +(((v.velocity ?? 1) * dyn)).toFixed(4);
      }
      delete v.art;

      // 6. output the main note (roll = split into fast repeated strikes)
      const emit = (val, b, e) => out.push(new Hap(span(b, e), span(b, e), val, h.context));
      if (roll && beats > roll.every * 1.5) {
        const n = Math.max(2, Math.round(beats / roll.every));
        const step = h.whole.end.sub(h.whole.begin).div(n);
        for (let k = 0; k < n; k++) {
          const b = h.whole.begin.add(step.mul(k));
          // the first strike is strongest, then each is about 0.72–0.82 (alternating hands), fading overall by fade
          let rg = k ? (0.72 + 0.1 * rnd(Math.round(r * 1e5) + k)) * (1 - roll.fade * k / n) : 1;
          // roll.vary (dB): each strike gets its own random level, as in a real fast re-plucked note (haisong)
          if (roll.vary && k) rg = Math.pow(10, -roll.vary * rnd(Math.round(r * 1e5) + 31 * k) / 20) * (1 - roll.fade * k / n);
          const rv = { ...v, gain: v.gain * rg };
          if (k && Hm.time) rv.nudge = (rnd(Math.round(r * 9e5) + 13 * k) - 0.5) * 2 * Hm.time;
          if (k && (snd.variants ?? 1) > 1 && rv.s === snd.sample) rv.n = Math.floor(rnd(Math.round(r * 7e5) + 17 * k) * snd.variants); // a different pluck each time
          emit(rv, b, b.add(step));
        }
      } else out.push(h.withValue(() => v));

      // 7. parallel notes (octaves etc.)
      const P = opts.parallel === false ? null : opts.parallel && typeof opts.parallel === 'object' ? { ...(p.parallel ?? {}), when: undefined, chance: undefined, ...opts.parallel } : p.parallel;
      // if a parallel note is outside the samples (covers), use the other side (e.g. octave below too low → octave above); skip if both are outside
      const cov = p.tone?.covers;
      const inCov = (n) => !cov || (n >= cov[0] && n <= cov[1]);
      const pInt = P && m !== null ? (inCov(m + P.interval) ? P.interval : inCov(m - P.interval) ? -P.interval : null) : null;
      if (P && m !== null && pInt !== null && matches(P.when, ctx) && (P.chance == null || rnd(Math.round(r * 2e5)) < P.chance * Math.max(amount, 0.5))) {
        const pv = { ...v, note: m + pInt, gain: v.gain * (P.gain ?? 0.5) };
        if (roll && beats > roll.every * 1.5) {
          const n = Math.max(2, Math.round(beats / roll.every));
          const step = h.whole.end.sub(h.whole.begin).div(n);
          for (let k = 0; k < n; k++) { const b = h.whole.begin.add(step.mul(k)).add(step.div(2)); emit({ ...pv, gain: pv.gain * (0.8 + 0.1 * rnd(Math.round(r * 1e5) + 50 + k)) * (1 - roll.fade * k / n) }, b, b.add(step.div(2))); }
        } else out.push(h.withValue(() => pv));
      }

      // 8. drone in the gaps (e.g. phin open strings)
      const D = opts.drone === false ? null : p.drone;
      if (D && D.in === 'gaps' && D.notes && next) {
        const gap = next.whole.begin.sub(h.whole.end).valueOf() * B;
        if (gap >= (D.minGapBeats ?? 0.5) - 1e-9 && rnd(Math.round(r * 5e5)) < amount * (D.chance ?? 1)) {
          const t0 = h.whole.end.add(next.whole.begin.sub(h.whole.end).div(2));
          const pick = D.pick ?? D.notes.map(() => 1 / D.notes.length);
          let x = rnd(Math.round(r * 9e5)), idx = 0;
          while (idx < pick.length - 1 && x >= pick[idx]) { x -= pick[idx]; idx++; }
          const dv = { s: snd.sample, note: D.notes[idx], gain: (D.gain ?? 0.3) * (v.gain ?? 1) };
          if ((snd.variants ?? 1) > 1) dv.n = Math.floor(rnd(Math.round(r * 8e5)) * snd.variants);
          if (D.cut) dv.cut = D.cut;
          out.push(new Hap(span(t0, t0.add(Fraction(1, 8))), span(t0, t0.add(Fraction(1, 8))), dv, bare(h.context))); // a drone note is not the written note: no place in the code
        }
      }
    });
    return out;
  }

  // the drone value: the sample matching the key if there is one, otherwise droneNotes (MIDI) on the tone sample
  const KEY_PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  // a context without hap.context.locations (the code outline): for notes the player adds that nobody wrote
  const bare = (c) => { const { locations, ...r } = c ?? {}; return r; };
  function droneValues(p, D, opts, c, haps) {
    const seed = c * 7919 + 13;
    const base = { attack: D.attack ?? 0.25, release: D.release ?? 0.5, clip: 1, begin: pickSkip(D.skip ?? 0.1, seed) };
    const gain = D.gain ?? 0.5;
    const key = String(opts.key ?? 'a').toLowerCase();
    if (D.sample && D.keys && D.keys[key] != null && !opts.droneNotes) return [{ ...base, s: D.sample, n: D.keys[key], gain }];
    const notes = opts.droneNotes ?? [KEY_PC[key[0]] != null ? 64 + ((KEY_PC[key[0]] - 4 + 12) % 12) : 64, 69];
    const s = haps[0]?.value?.s; // in synth mode, s comes from the synth applied later
    return notes.map((n) => ({ ...base, ...(s ? { s } : {}), note: n, gain: gain * 0.7 }));
  }

  const playStyle = (name, amount, pat, opts) => {
    const p = profiles[name];
    if (!p) throw new Error(`No playing profile called "${name}"`);
    const amt = typeof amount === 'number' ? amount : 0.7;
    return new Pattern((state) => {
      const res = [];
      const c0 = Math.floor(state.span.begin.valueOf());
      // a grace note or slide starts just before its note: for a note on beat 1 of the next cycle it falls at the end of
      // this one, so when the asked span ends just before a cycle's start, that cycle is played too (Strudel asks in short
      // windows; the longest lead-in is 1/8 beat). Not past the end of a section (song() tells it, __morlamBars): there the
      // next bar has other parts, so a lead-in would point at a note that is not there
      const end = state.span.end.valueOf(), c1 = Math.ceil(end), bars = state.controls?.__morlamBars;
      const secEnd = bars ? bars * (Math.floor(state.span.begin.valueOf() / bars + 1e-9) + 1) : Infinity;
      // without that (plain Strudel, arrange()): a span that ends on the bar line itself may be a section's end, so not there
      const cEnd = c1 - end < 0.125 && (bars ? c1 < secEnd : c1 > end) ? c1 + 1 : c1;
      for (let c = c0 - 1; c < cEnd; c++) {
        const haps = pat.query(state.setSpan(span(Fraction(c), Fraction(c + 1))));
        const before = pat.query(state.setSpan(span(Fraction(c - 1), Fraction(c))));
        for (const h of playCycle(haps, p, amt, c, before, opts ?? {})) {
          const b = h.whole.begin.valueOf();
          if (b >= state.span.begin.valueOf() && b < state.span.end.valueOf()) res.push(h);
        }
        // the always-on drone: one breath for every cycle with melody
        const D = (opts ?? {}).drone === false ? null : p.drone;
        if (D && D.in === 'always' && haps.length && c >= state.span.begin.valueOf() && c < state.span.end.valueOf()) {
          for (const v of droneValues(p, D, opts ?? {}, c, haps)) res.push(new Hap(span(Fraction(c), Fraction(c + 1)), span(Fraction(c), Fraction(c + 1)), v, bare(haps[0].context))); // generated, so it points at nothing in the code
        }
      }
      return res;
    });
  };

  return { playStyle, PLAYING: profiles };
}

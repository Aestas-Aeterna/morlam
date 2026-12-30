// synths.mjs — synth sounds for the techno side (no samples)
// The Isan instrument synths live in sounds/morlam-synths.js; this only adds a few common techno sounds.
// Names start with m to avoid clashing with Strudel's built-in names.

export function installSynths(S) {
  const { register, stack } = S;
  const has = (name) => typeof S.Pattern.prototype[name] === 'function';
  const reg = (name, fn) => { if (!has(name)) register(name, fn); };
  const freqOf = (v) => (typeof v.note === 'number' ? 440 * 2 ** ((v.note - 69) / 12) : 0);   // pitch in Hz, for filters that follow the note

  // closed hi-hat: high-passed white noise, very short
  reg('mhat', (pat) =>
    pat.s('white').attack(0.001).decay(0.04).sustain(0).release(0.03).hpf(8000).gain(0.35));
  // open hi-hat
  reg('mhatopen', (pat) =>
    pat.s('white').attack(0.001).decay(0.22).sustain(0).release(0.2).hpf(6500).gain(0.3));
  // clap: three quick noise bursts + band-pass
  reg('mclap', (pat) =>
    stack(
      pat.s('white').attack(0.001).decay(0.012).sustain(0).release(0.01).bpf(1400).bpq(1.5).gain(0.5),
      pat.s('white').attack(0.001).decay(0.012).sustain(0).release(0.01).bpf(1400).bpq(1.5).gain(0.45).late(0.003),
      pat.s('white').attack(0.001).decay(0.16).sustain(0).release(0.12).bpf(1200).bpq(1.2).gain(0.4).late(0.007),
    ));
  // techno bass: sine + a little square, short
  reg('mbass', (pat) =>
    stack(pat.s('sine').gain(0.8), pat.s('square').lpf(400).gain(0.12))
      .attack(0.003).decay(0.25).sustain(0.4).release(0.1));
  // acid: sawtooth + resonant low-pass + filter envelope
  reg('macid', (pat) =>
    pat.s('sawtooth').attack(0.002).decay(0.2).sustain(0.3).release(0.05)
      .lpf(400).lpq(14).lpenv(4).lpdecay(0.15).lpattack(0.002).distort(0.3).gain(0.45));
  // pad: two slightly detuned sawtooth layers, slow attack, dark
  reg('mpad', (pat) =>
    stack(pat.s('sawtooth').gain(0.25), pat.add(S.note(0.1)).s('sawtooth').gain(0.2))
      .attack(0.4).sustain(0.9).release(1.2).lpf(1400));

  // ── haze: the trembling of a sound, for any part, section or whole song. No reverb in it: add .room() yourself ──
  // .haze() = .4. .haze(.6) = how far up and down, in semitones. .haze('.6:3') = how far : trembles per second. .haze(0) = off
  // Five copies of the same note, each trembling in its own time (a sine .lfo on the pitch; a triangle sounds about 20 % smaller): together they swell and fade unevenly
  const HAZE_VOICES = 5;
  if (!has('haze')) {
    register('haze', (amount, pat) => {
      const [far, rate = 5.5] = (Array.isArray(amount) ? amount : String(amount).split(':')).map(Number);
      if (!(far > 0 && rate > 0)) return pat;
      const pitched = (v) => v && typeof v === 'object' && (v.note != null || v.freq != null);
      const voice = (i) => (v) => {
        const side = (2 * i) / (HAZE_VOICES - 1) - 1, off = ((2 * ((2 * i) % HAZE_VOICES)) / (HAZE_VOICES - 1) - 1) * 0.08;   // speed 20 % apart, pitch 8 cents apart
        const swing = 2 ** (far / 12) - 1, old = v.lfo ?? { __ids: new Set() };
        const depth = /^(sine|triangle|square|sawtooth|supersaw|pulse|tri|saw|sqr)$/.test(v.s ?? 'triangle') ? 2 * swing : 200 * far;   // oscillators: part of the pitch. Samples: cents
        return { ...v, ...(v.freq != null ? { freq: v.freq * 2 ** (off / 12) } : { note: (typeof v.note === 'string' ? S.noteToMidi(v.note) : v.note) + off }),
          ...(v.cut != null ? { cut: `${v.cut}-haze${i}` } : {}), vib: 0, gain: (v.gain ?? 0.8) / HAZE_VOICES ** 0.6, nudge: (v.nudge ?? 0) + 0.004 * i,   // a few milliseconds apart, so a pluck does not hit five times as hard
          lfo: { ...old, __ids: new Set([...old.__ids, 'haze']), haze: { control: 'note', rate: rate * (1 + 0.2 * side), depth, phaseoffset: i / HAZE_VOICES, shape: 1 } } };
      };
      const voices = Array.from({ length: HAZE_VOICES }, (_, i) => voice(i));
      return new S.Pattern((state) => {   // the part is asked for its notes once, not once per copy: a whole song stays quick
        const haps = pat.query(state), notes = haps.filter((h) => pitched(h.value));
        return [...haps.filter((h) => !pitched(h.value)), ...voices.flatMap((f) => notes.map((h) => h.withValue(f)))];
      }, pat._steps);
    });
    const { haze } = S.Pattern.prototype;
    S.Pattern.prototype.haze = function (amount = 0.4) { return haze.call(this, amount); };   // .haze() alone = .4
  }

  // ── flicker: the part and a bright, buzzing copy of it take turns very fast: dark bright dark bright. No reverb in it ──
  // .flicker() = the bright copy opens within a bar and closes over the next three. .flicker(1) = always bright, .flicker(.4) = duller, .flicker(0) = off
  // .flicker('<1 .5 .2>') = moved by hand. .flicker('1:4') = brightness : times per second. The copy plays the lowest note that is sounding
  const FLICKER = { rate: 7.12, open: 0.42, dark: 900, bright: 3300, gain: 0.3, swell: '<[0 0 .2 .9] [1 1 .7 .65] [.6 .45 .35 .2] [.1 0 .5 1]>' };
  if (!has('flicker')) {
    const KEEP = ['orbit', 'pan', 'velocity', 'postgain', 'room', 'roomsize', 'delay', 'delaytime', 'delayfeedback', 'inst', 'base', 'viz', 'analyze'];
    S.Pattern.prototype.flicker = function (amount = FLICKER.swell) {
      const pat = this, how = typeof amount === 'string' ? S.mini(amount) : S.reify(amount);
      const pitch = (v) => (v && typeof v === 'object' ? (v.freq ?? (v.note != null ? 440 * 2 ** (((typeof v.note === 'string' ? S.noteToMidi(v.note) : v.note) - 69) / 12) : 0)) : 0);
      const copy = new S.Pattern((state) => {
        const cps = state.controls._cps || 0.5, out = [];
        let notes;   // read from one bar back: the playing styles only report a note where it starts. Lowest first, times as plain numbers: fractions are slow
        const lowest = (t) => (notes ??= pat.query(state.setSpan(new S.TimeSpan(state.span.begin.sam().sub(1), state.span.end))).filter((h) => h.whole && pitch(h.value) > 0)
          .map((h) => ({ h, f: pitch(h.value), from: h.whole.begin.valueOf(), to: h.whole.end.valueOf() })).sort((a, b) => a.f - b.f)).find((n) => n.from <= t && n.to > t)?.h;
        for (const now of how.query(state)) {   // one brightness and speed at a time
          const [level, rate = FLICKER.rate] = [].concat(now.value).map(Number);
          if (!(rate > 0)) continue;
          for (const slot of S.pure(1)._fast(Math.round((rate / cps) * 1000) / 1000).query(state.setSpan(now.part)).filter((h) => h.hasOnset())) {
            const time = slot.whole.begin, bright = Math.min(1, now.whole ? level : Number(how.query(state.setSpan(new S.TimeSpan(time, time.add(1 / 4096))))[0]?.value ?? 0));   // a signal such as sine is read again for every turn
            const low = bright > 0 && lowest(time.valueOf());
            if (!low) continue;
            const v = low.value, f = pitch(v), kept = Object.fromEntries(KEEP.filter((k) => v[k] != null).map((k) => [k, v[k]]));
            if (v.fade) kept.fade = v.fade.map((x) => ({ ...x, at: x.at + time.sub(low.whole.begin).valueOf() }));   // the copy fades with the part
            out.push(slot.withValue(() => ({ ...kept, ...(v.freq != null ? { freq: v.freq } : { note: v.note }), s: 'sawtooth', clip: FLICKER.open, attack: 0.004, decay: 0.01, sustain: 1, release: 0.05,
              ftype: '24db', cutoff: Math.min(12000, Math.max(3 * f, FLICKER.dark * (FLICKER.bright / FLICKER.dark) ** bright)), resonance: 8, hcutoff: 2 * f,
              gain: FLICKER.gain * Math.min(1, (155 / f) ** 0.58) * (v.base ? (v.gain ?? 0.8) / v.base : 1) })));   // high notes of a saw sound louder, so they get less; and it follows a .gain() written before it
          }
        }
        return out;
      });
      return stack(pat, copy);
    };
  }

  // ── glide: every note that joins the one before it slides over from that pitch. After a rest a note starts clean ──
  // .glide() = 70 ms. .glide(.2) = slower, in seconds. .glide('<0 .07>') = switched per bar. .glide(0) = off
  if (!has('glide')) {
    const EDGE = 1 / 4096;   // look just before the asked time, to see the note that ends there
    register('glide', (seconds, pat) => {
      if (!(seconds > 0)) return pat;
      return new S.Pattern((state) => {
        const from = state.span.begin, haps = pat.query(state), before = pat.query(state.setSpan(new S.TimeSpan(from.sub(EDGE), from)));
        const ends = new Map(), starts = new Map(), put = (map, time, h) => { const k = time.toFraction(); if (!map.has(k)) map.set(k, []); if (!map.get(k).some((o) => o === h)) map.get(k).push(h); };
        const midi = (h) => (typeof h.value.note === 'string' ? S.noteToMidi(h.value.note) : h.value.note);   // Strudel's note('a3') and .scale() give names
        const pitched = (h) => h.whole && h.value && (typeof h.value.note === 'number' || (typeof h.value.note === 'string' && S.isNote(h.value.note)));
        for (const h of [...before, ...haps]) if (pitched(h)) { if (h.whole.end.equals(h.part.end)) put(ends, h.whole.end, h); }
        for (const h of haps) if (pitched(h) && h.hasOnset()) put(starts, h.whole.begin, h);
        return haps.map((h) => {
          if (!pitched(h) || !h.hasOnset() || h.value.penv != null) return h;
          const old = ends.get(h.whole.begin.toFraction()), now = starts.get(h.whole.begin.toFraction());
          if (!old) return h;
          const to = midi(h);   // layers and chords: the same place in the row, otherwise the nearest pitch
          const last = old.length === now.length ? old[now.indexOf(h)] : old.reduce((a, b) => (Math.abs(midi(b) - to) < Math.abs(midi(a) - to) ? b : a));
          const step = midi(last) - to;
          return step ? h.withValue((v) => ({ ...v, penv: step, pattack: 0, pdecay: seconds, psustain: 0 })) : h;
        });
      });
    });
    const { glide } = S.Pattern.prototype;
    S.Pattern.prototype.glide = function (seconds = 0.07) { return glide.call(this, seconds); };
  }
  // real time inside a pattern: how long a note lasts in seconds, and moving a layer a few milliseconds
  const timed = (pat, fn) => new S.Pattern((state) => { const cps = state.controls._cps || 0.5; return pat.query(state).map((h) => h.withValue((v) => fn(v, (h.whole ?? h.part).duration.valueOf() / cps))); });
  const wait = (pat, seconds) => new S.Pattern((state) => pat.late(seconds * (state.controls._cps || 0.5)).query(state));
  const shape = (n, amp) => Array.from({ length: n }, (_, i) => amp(i + 1));   // the strength of each overtone, for .partials()
  const phases = (n) => Array.from({ length: n }, (_, i) => ((i + 1) ** 2 / (2 * n)) % 1);   // spread out, so the overtones do not all peak together

  // ── electronic palette: Strudel's own oscillators, so .detune() .unison() .lpf() .lpenv() .distort() all change the sound ──
  // supersaw: seven detuned saws, wide and bright
  reg('msupersaw', (pat) =>
    pat.s('supersaw').unison(7).detune(0.22).spread(0.8).attack(0.005).decay(0.3).sustain(0.75).release(0.15).lpf(6500).hpf(140));
  // pluck: short filtered saw, for arpeggios
  reg('mpluck', (pat) =>
    pat.s('supersaw').unison(2).detune(0.1).spread(0.5).attack(0.002).decay(0.22).sustain(0.08).release(0.12)
      .lpf(700).lpenv(3.2).lpattack(0.002).lpdecay(0.14).lpsustain(0.1).lpq(3));
  // bell: glassy FM
  reg('mbell', (pat) =>
    pat.s('sine').attack(0.001).decay(1.1).sustain(0).release(0.7).fm(2.2).fmh(3.5).fmattack(0.001).fmdecay(0.35).fmsustain(0.1));
  // chip: narrow pulse, 8-bit console colour
  reg('mchip', (pat) =>
    pat.s('pulse').pw(0.25).attack(0.002).decay(0.12).sustain(0.5).release(0.04).crush(6).lpf(9000));
  // hollow: square wave with only its odd overtones, kept dark. The filter follows high notes up so they keep their level
  reg('mhollow', (pat) =>
    pat.s('pulse').pw(0.5).attack(0.004).decay(0.35).sustain(0.55).release(0.12)
      .withValue((v) => ({ ...v, cutoff: Math.max(900, typeof v.note === 'number' ? 660 * 2 ** ((v.note - 69) / 12) : 0) })));
  // cosmos: one steady saw. Every note starts at once, its filter flares open for a moment, then it settles and trembles slowly
  reg('mcosmos', (pat) =>
    pat.s('sawtooth').attack(0.004).decay(0.1).sustain(1).release(0.09).ftype('24db').lpq(1.5).lpenv(0.9).lpattack(0.05).lpdecay(0.16).lpsustain(0).vib(4.6).vibmod(0.1)
      .withValue((v) => ({ ...v, cutoff: v.cutoff ?? Math.max(2800, 1.6 * freqOf(v)) })));
  // droplet: soft round pluck with an instant start, quick to fade
  reg('mdroplet', (pat) =>
    pat.s('pulse').pw(0.16).attack(0.001).decay(0.7).sustain(0).release(0.3).ftype('12db').lpq(0.5)
      .withValue((v) => ({ ...v, cutoff: v.cutoff ?? Math.max(4000, 1.8 * freqOf(v)), hcutoff: v.hcutoff ?? 0.6 * freqOf(v) })));
  // stars: one tiny sine that jumps to a new random pitch about 57 times a second, up to 9 semitones around the written note
  reg('mstars', (pat) =>
    S.rand.range(-5.5, 5.5).add(S.sine.fast(7).range(-4, 4)).segment(100).withValue((step) => (v) => ({ ...v, note: v.note + step })).appLeft(pat)
      .s('sine').attack(0.001).decay(0.01).sustain(1).release(0.002));
  // beam: a steady lead that carries a tune. Strong second overtone, then an even, bright top; the brightest part goes to the sides
  // .spread() is its width: .spread(0) = all in the middle. .lpf() makes it darker
  const BEAM = shape(90, (n) => [0, 0.55, 1, 0.42][n] ?? 0.4 * (4 / n) ** 0.95), BEAM_PHASE = phases(90);
  reg('mbeam', (pat) =>
    stack(pat.withValue((v) => ({ ...v, s: 'user', partials: BEAM, phases: BEAM_PHASE })).gain(0.8),
      pat.s('supersaw').unison(2).detune(0.1).spread(0.9).hpf(2600).gain(0.6))
      .attack(0.007).decay(0.25).sustain(0.88).release(0.06));
  // anthem: the same note in three octaves of wide saws, for the tune of a drop
  reg('manthem', (pat) =>
    stack(pat.gain(0.8), pat.add(S.note(12)).gain(1), pat.add(S.note(24)).gain(0.5))
      .s('supersaw').unison(5).detune(0.2).spread(0.85).attack(0.004).decay(0.3).sustain(0.8).release(0.1).hpf(180).lpf(16000));
  // whistle: almost a sine, soft start, a little to both sides
  const WHISTLE = [1, 0.2, 0.112, 0.089, 0.04, 0.04];
  reg('mwhistle', (pat) => {
    const voice = (d, p, g) => pat.add(S.note(d)).withValue((v) => ({ ...v, pan: v.pan ?? p })).gain(g);
    return stack(voice(0, 0.5, 0.8), voice(-0.04, 0, 0.42), voice(0.04, 1, 0.42))
      .withValue((v) => ({ ...v, s: 'user', partials: WHISTLE })).attack(0.035).decay(0.1).sustain(0.95).release(0.03);
  });
  // a tail that fades like a real one: quickly at first, then slowly. fade = seconds until it is gone
  const ring = (pat, level, fade) => stack(...[[0.66, 0.22], [0.34, 0.6]].map(([part, time]) => pat.gain(level * part).decay(fade * time).release(fade * time)));
  // toll: a struck bell. Each overtone has its own strength and its own time to fade; the pair near the double octave beats
  const TOLL = [[0.3346, 0.2, 9], [1, 0.34, 7.7], [1.3037, 0.3, 7], [1.632, 0.08, 5], [1.9923, 1, 3.2], [2.0028, 1, 3], [2.189, 0.5, 4.1], [2.3834, 0.25, 5.7], [4.006, 0.3, 2]];
  reg('mtoll', (pat) =>
    stack(...TOLL.map(([ratio, strength, fade]) => ring(pat.add(S.note(12 * Math.log2(ratio))).s('sine').attack(0.002).sustain(0), 0.5 * strength, fade)),
      ring(pat.s('white').attack(0.001).sustain(0).hpf(700), 0.5, 0.25)));
  // quake: a boom that shakes the speakers. A fall of two octaves and a half onto the written low note, a fifth under it, and a long rumble
  reg('mquake', (pat) =>
    stack(
      ring(pat.s('sine').penv(28).pdecay(0.13).attack(0.001).sustain(0), 0.8, 5.5),
      ring(pat.add(S.note(-7)).s('sine').attack(0.03).sustain(0), 0.6, 5.5),
      ring(pat.s('pink').attack(0.004).sustain(0).hpf(50).lpf(330).ftype('12db'), 3, 6),
      ring(pat.s('white').attack(0.001).sustain(0).lpf(9000), 0.55, 0.25)));
  // zap: a torn square wave falls nearly three octaves onto the written note, fast at first and then slower, and stays loud until the note ends.
  // Two sharp filters let only 500 to 750 Hz through: its overtones pass that window one after the other, which makes the scream
  reg('mzap', (pat) => {
    const fall = timed(pat, (v, long) => ({ ...v, note: v.note - 1.6, pdecay: Math.min(0.8, 0.92 * long), clip: 0.97 }))
      .penv(33).pcurve(1).panchor(-0.05).attack(0.001).decay(0.01).sustain(1).release(0.01);
    return stack(
      fall.s('square').withValue((v) => ({ ...v, hcutoff: Math.max(530, freqOf(v)), cutoff: Math.max(690, 1.3 * freqOf(v)) })).hpq(4).lpq(4).ftype('24db').distort('5:.3:hard'),
      fall.s('sine').distort('2:.07:soft'),
      pat.s('white').attack(0.001).decay(0.05).sustain(0).release(0.01).bpf(600).bpq(0.6).distort('6:.2:hard'));
  });
  // hardkick: a torn knock, then the written low note until the next hit
  reg('mhardkick', (pat) => {
    const knock = (at) => pat.withValue(({ note, ...v }) => ({ ...v, note: at }));
    return stack(
      knock(35).s('sine').penv(26).pdecay(0.06).attack(0.001).decay(0.16).sustain(0).release(0.01).gain(0.85),
      knock(74).s('sine').penv(7).pdecay(0.015).attack(0.001).decay(0.09).sustain(0).release(0.01).distort('5:.065:hard'),
      pat.s('white').attack(0.001).decay(0.11).sustain(0).release(0.01).bpf(520).bpq(1.1).distort('9:.15:hard'),
      wait(pat.s('pink'), 0.015).attack(0.012).decay(0.1).sustain(0).release(0.01).hpf(70).lpf(300).gain(2),
      pat.s('white').attack(0.001).decay(0.19).sustain(0).release(0.01).hpf(1900).lpf(9000).gain(0.55),
      wait(timed(pat, (v, long) => ({ ...v, clip: Math.max(0.1, 1 - 0.105 / long) })), 0.1)
        .s('sawtooth').attack(0.012).release(0.012).lpf(130).ftype('24db').distort('1.6:.62:soft'));
  });
  // faller: noise that closes and sinks until the note ends
  reg('mfaller', (pat) =>
    timed(pat, (v, long) => ({ ...v, lpdecay: 0.95 * long, decay: long }))
      .s('white').attack(0.005).sustain(0.08).release(0.05).lpf(500).lpenv(4.8).lpattack(0.001).lpsustain(0).lpq(1));
  // fizz: bright noise for the top of a drop, a different noise on each side. x = short, o = long
  const fizz = (pat, long) => {
    const side = (ms, p, g) => wait(pat, ms / 1000).withValue((v) => ({ ...v, pan: v.pan ?? p })).gain(g);
    return stack(side(0, 0.5, 0.5), side(4, 0.05, 0.42), side(9, 0.95, 0.42)).s('white').attack(0.001).decay(long).sustain(0).release(0.01).hpf(6000).lpf(15000);
  };
  reg('mfizz', (pat) => fizz(pat, 0.05));
  reg('mfizzopen', (pat) => fizz(pat, 0.22));
  // buzz: two very narrow pulses (pw near 1), one towards each ear: as many low as high overtones. A long note closes slowly
  reg('mbuzz', (pat) => {
    const side = (d, p) => pat.add(S.note(d)).withValue((v) => ({ ...v, pan: Math.min(1, Math.max(0, (v.pan ?? 0.5) + p)), cutoff: v.cutoff ?? Math.max(500, 2 * freqOf(v)) }));
    return stack(side(-0.05, -0.4), side(0.05, 0.4)).s('pulse').pw(0.95).attack(0.03).decay(0.1).sustain(1).release(0.4)
      .ftype('24db').lpq(1).lpenv(3.4).lpattack(0.01).lpdecay(5).lpsustain(0.1);
  });
  // stab: short hard chord hit
  reg('mstab', (pat) =>
    pat.s('supersaw').unison(5).detune(0.3).spread(0.7).attack(0.001).decay(0.18).sustain(0).release(0.1)
      .lpf(900).lpenv(3).lpdecay(0.12).lpattack(0.001).lpq(4).distort('1.2:.6:soft'));
  // strings: slow 80s string machine
  reg('mstrings', (pat) =>
    pat.s('supersaw').unison(5).detune(0.16).spread(1).attack(0.35).decay(0.3).sustain(0.85).release(0.9).lpf(3200).hpf(220).phaser(0.4).phaserdepth(0.4));
  // sawbass: round analog bass for running eighth notes
  reg('msawbass', (pat) =>
    pat.s('supersaw').unison(2).detune(0.06).spread(0).attack(0.002).decay(0.18).sustain(0.5).release(0.05)
      .lpf(260).lpenv(2.6).lpattack(0.002).lpdecay(0.13).lpsustain(0.25).lpq(4));
  // reese: slow-beating detuned bass, held notes
  reg('mreese', (pat) =>
    pat.s('supersaw').unison(3).detune(0.35).spread(0.3).attack(0.01).decay(0.1).sustain(0.95).release(0.08).lpf(650).lpq(2).distort('1.5:.6:soft'));
  // riser: noise that opens up until the note ends (write a long note: '1 _ _ _  _ _ _ _')
  reg('mriser', (pat) =>
    timed(pat, (v, long) => ({ ...v, attack: Math.min(4, long), bpattack: Math.min(4, long) }))
      .s('white').decay(0.1).sustain(1).release(0.05).clip(1).bpf(700).bpenv(3.5).bpq(1.5));
  // fallbacks used only when the sound pack is not loaded
  reg('mlead', (pat) =>
    pat.s('supersaw').unison(5).detune(0.15).spread(0.8).attack(0.008).decay(0.5).sustain(0.65).release(0.04).lpf(4600).hpf(150).distort('1.5:.6:soft'));
  reg('mfuzz', (pat) =>
    pat.s('sawtooth').attack(0.003).decay(0.15).sustain(0.7).release(0.03).distort('2.5:.5:hard'));
  reg('mlofi', (pat) =>
    pat.s('supersaw').unison(2).detune(0.12).attack(0.004).decay(0.3).sustain(0.5).release(0.1).lpf(2200).coarse(3).crush(7).distort('1:.7:soft'));
  reg('msub808', (pat) =>
    pat.s('sine').penv(14).pdecay(0.03).attack(0.002).decay(1.4).sustain(0).release(0.05).distort('2:.6:soft'));
  reg('msnare', (pat) =>
    stack(pat.note(54).s('triangle').attack(0.001).decay(0.09).sustain(0).release(0.03).penv(8).pdecay(0.02).gain(0.6),
      pat.s('white').attack(0.001).decay(0.13).sustain(0).release(0.08).hpf(1500).gain(0.35)));
  reg('mrim', (pat) => pat.note(83).s('triangle').attack(0.001).decay(0.02).sustain(0).release(0.01).gain(0.7));
  reg('mtomlow', (pat) => pat.note(41).s('sine').penv(8).pdecay(0.05).attack(0.001).decay(0.3).sustain(0).release(0.1));
  reg('mtommid', (pat) => pat.note(48).s('sine').penv(8).pdecay(0.05).attack(0.001).decay(0.25).sustain(0).release(0.1));
  reg('mtomhigh', (pat) => pat.note(53).s('sine').penv(8).pdecay(0.05).attack(0.001).decay(0.2).sustain(0).release(0.1));
  reg('mcrash', (pat) => pat.s('white').attack(0.001).decay(0.9).sustain(0).release(0.6).hpf(5000).gain(0.4));
  reg('mimpact', (pat) => pat.note(28).s('sine').penv(20).pdecay(0.12).attack(0.001).decay(1.2).sustain(0).release(0.8).distort('1.5:.6:soft'));

  // glitch: cut every note into slices, then shorten, reverse, jump an octave or drop some of them.
  // Each slice decides by its position in time, so a bar always sounds the same when you return to it.
  const hash = (t, k) => { const x = Math.sin(t * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  if (!has('mglitch')) S.Pattern.prototype.mglitch = function (amount = 0.5, slices = 2) {
    return this.chop(slices).withHaps((haps) => haps.flatMap((h) => {
      if (!h.whole) return [h];
      const t = h.whole.begin.valueOf(), a = Math.min(1, Math.max(0, amount));
      if (hash(t, 1) < 0.18 * a) return [];
      return [h.withValue((v0) => {
        const v = { ...v0 };
        if (hash(t, 2) < 0.6 * a) v.clip = 0.45 * (typeof v.clip === 'number' ? v.clip : 1);
        if (hash(t, 3) < 0.3 * a) v.speed = -Math.abs(v.speed ?? 1);
        if (typeof v.note === 'number' && hash(t, 4) < 0.25 * a) v.note += 12;
        return v;
      })];
    }));
  };
  if (!has('glitch')) S.Pattern.prototype.glitch = function (amount = 0.5, slices = 2) { return this.mglitch(amount, slices); };   // so it also works inside a change: .lastOf(4, x => x.glitch(.8))
}

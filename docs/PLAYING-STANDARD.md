# Morlam playing standard v1 (one shared standard for sound + technique)

Every pitched instrument is described by **one profile**: its sound (tone) and how a real player plays it (how notes connect, ornaments, open strings, parallel notes, how it reacts to tempo and note length).
**One engine** handles every profile, so users only write the melody and each instrument plays like itself; experienced users can still choose for themselves.

- Profiles and engine: [`src/playing.mjs`](src/playing.mjs) (the `PLAYING` object; every field is explained at the top of the file)
- An instrument's samples, volume and hold all come from the profile's `tone`; `src/instruments.mjs` does not repeat them
- Works in plain Strudel too: paste `dist/morlam-playing.js` at the top of strudel.cc and you get `.phinstyle()` `.phinelecstyle()` `.sostyle()` `.khaenstyle()` `.wotstyle()` `.ponglangstyle()` `.ranatstyle()`

## What a profile looks like

```js
khaen: {
  tone: { rebuilt: 'khaen', synth: 'khaen', covers: [55, 87], gain: 0.9, hold: 'clip', room: 0.3, roomsize: 1 },
  shake: 'vibrato',                        // the * mark in the notes = this instrument's long-note technique
  family: 'breath',
  connect: { mode: 'breath', skip: [0.05, 0.45], vary: true, attack: 0.035, startAttack: 0.05, release: 0.09 },  // one breath, notes overlap
  drone: { in: 'always', sample: 'khaen_drone', keys: { a: 0, d: 1, e: 2, g: 3, c: 4 }, gain: 0.55, attack: 0.25, release: 0.5, skip: [0.05, 0.4] },
  ornaments: [                             // top to bottom, the first match wins
    { technique: 'grace', when: { leap: 3, minBeats: 1 } },
    { technique: 'grace', when: { onBeat: true, minBeats: 1, minSec: 0.4 } },   // conditions in seconds follow the tempo
  ],
  techniques: { grace: { from: 2 } },      // grace note 2 semitones above
  accent: { onBeat: 1, offBeat: 0.93, other: 0.88 },
  humanize: { gain: 0.08 },
},
```

| Field | Purpose |
|---|---|
| `tone` | rebuilt sample name, synth fallback, notes the samples cover (MIDI), base volume, `hold` (`clip` for winds and bowed, `ring` for plucked and struck), base room |
| `connect.mode` | `pluck` re-plucks every note (`cut` lets a new note stop the old one), `breath` / `bow` one breath or one bow (connected notes skip the attack, grace notes replace the previous note's tail), `tongue` tongues every note (each starts from the beginning, `clip` + a short release leave a gap); `breath` can add `tongue: { chance }` to tongue some notes (wot defaults to .25, users change it with `.tongue(0–1)`), `strike` decays naturally |
| `ornaments` | automatic technique rules: `step` `leap` `up` `down` `minBeats` `maxBeats` `minSec` `maxSec` `onBeat` `afterNote` `phraseStart`, plus `chance` and `maxRun` |
| `techniques` | technique parameters: `hammer` `legato` `slide` `grace` `bend` `vibrato` `roll` |
| `sound.techniques` | techniques with their own sample (e.g. `phin_hammer`, `so_legato`) switch to it; the rest are simulated with parameters |
| `sound.layers` | velocity layers: harder is brighter. The sample is chosen from the computed velocity, e.g. phin `[{ sample: 'phin_rs_p', below: .65, variants: 2 }, { sample: 'phin_rs_f', above: .95, variants: 2 }]`; technique samples have no layers |
| `connect.skip` / `vary` | where in the sample to start (a 0–1 fraction or a random `[min, max]`); `vary: true` randomizes every note so repeats are never identical |
| `drone` | `in: 'gaps'` open strings in the gaps (phin); `in: 'always'` a drone that never stops (khaen: one breath of `khaen_drone` per bar, in the key of the lai; `.style({ drone: false })` turns it off; skipped automatically when the same band already has `khaen.drone()`) |
| `parallel` | parallel notes: `{ interval: -12, gain, when, chance }` (ranat octaves, pong lang two mallets); outside `tone.covers` they move to the other side, and are dropped if both sides are outside |
| `dynamics` | random velocity per note × a slow swell over the phrase (multiplied into velocity), random connected attacks (wot: `{ note: [.28, 1], phrase: { cycles: 3, range: [.6, 1] }, attack: [.02, .09] }`); `.style({ dynamics: 0–1 })` scales or turns it off |
| `accent`, `humanize` | velocity by beat position and randomness (`{ gain: .15 }` up to 15% lower, or `{ db: 4, center: -3, max: 0 }` normally distributed in dB, only lower, never louder) |

## Choosing for yourself

| Write | Effect |
|---|---|
| `3:slide` | slide into this note |
| `3:grace` | touch a neighbouring note first (grace note) |
| `3:shake` | this instrument's long-note technique (phin bend, so / khaen / wot vibrato, xylophone roll) |
| `3:plain` | no ornament on this note |
| `(34)` | hammer-on / legato bow |
| `.style(.8)` | how much automatic technique, 0–1 |
| `.only('hammer slide')` / `.avoid('roll')` | only / never these techniques |
| `.style(.6, { drone: false, parallel: { interval: 7 } })` | no open strings, parallel fifths |
| `.tongue(0–1)` | tonguing for winds: 0 all legato, 1 every note tongued |
| `.plain()` | nothing automatic (marks you wrote still work) |
| `.timbre('synth')` / `.timbre('rebuilt')` | switch the sound source |

Thai solfege works with the same marks (`/ม`, `^ม`, `ม*`, `ม!`).

## Adding or changing an instrument

1. Add or change an entry in `PLAYING` (the sample name must already be in the `strudel.json` of `samples-rebuilt` or `samples-public`).
2. `node test/verify.mjs`: `checkProfile()` checks every profile's fields, technique names and condition names for typos.
3. `npm run build` to regenerate `dist/`.

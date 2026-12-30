# Singing in Morlam: `sing()`

## How it reads

```js
setcpm(134/4)
lai('yai')

const hook = sing(`
  we move after dark
  city lights alive
`, `
  1 1 3 5  6 _ ~ ~
  5 5 3 2  (12) _ ~ ~
`)

vocal: hook.room(.3).delay(.25)                       // sung as written, on the beat
chops: hook.syllable('0 0 ~ 2  3 3 ~ 4').room(.4)     // techno: pick syllables by number, like Strudel's slice()
```

- **Words**: plain English, one text line = one sung phrase. Words are split into syllables for you (after → af·ter,
  beautiful → beau·ti·ful) from the CMU Pronouncing Dictionary (134,000 words; the shortest pronunciation, as singers
  use it) and spelling rules for anything else, so made-up words work too. To choose the split yourself, write it with
  `-`: `fi-re` is two syllables, `fire` is one.
- **Melody**: the same notation as every instrument: one group = one beat, numbers are degrees of the lai, `_` holds the
  syllable, `~` is a breath. **One note per syllable.** A slur `(12)` sings one syllable over several notes (a melisma or
  a slide between pitches, e.g. "hours" from C up to D). Write the melody **one line per lyric line** (as above): then
  a mismatch error names the line and shows how the words were split, e.g.
  `line 2 "city lights alive" has 5 syllables (ci·ty lights a·live) but its melody has 4 notes`.
- **No melody**: `sing('remember the beautiful morning')` makes a draft from the word stress (stressed syllables on a
  beat, others in pairs, the last syllable held, each line filled to whole bars) and prints it so you can copy it into
  `sing()` and change it.
- **Pickups**: start a line before the bar with rests: `'~ ~ ~ [~ 1]  2 _ ~ ~'` sings "I" on the last half beat.
- `setcpm()` and `lai()` decide the real time and pitch, so the singing always fits the song. Change the tempo, a note or
  a word and only the lines that changed are sung again. Moving a section, copying it, muting it or adding effects
  needs no new singing.
- The result is a normal Strudel pattern of sample events, so `.room()`, `.delay()`, `.lpf()`, `.gain()`, `.ply()`,
  `.lastOf(4, 'ply')`, `.chop()`, `.slice()` … all work.
- `.syllables()` plays every syllable as its own event (cut out of the sung line, in the original timing), so any change
  works per syllable without cutting a word in half. `.syllable('0 0 2 3')` picks syllables by number (from 0, across
  the whole lyric) on a new rhythm, like Strudel's `slice(n, '0 0 2 3')`; each cut starts with its consonant on the beat.

### You are in control

Singing has too many variables to guess, so Morlam makes a plain first take and every choice stays in your code:

| what | how |
|---|---|
| when a syllable starts and how long it lasts | the melody notation: one group = one beat, `[ ]` splits a beat, `_` holds, `~` rests |
| pitch, slides | the note numbers; `(12)` one syllable over two notes; `'` octave up, `-` octave down |
| where the voice breathes | `~` (a rest under 0.15 s inside a line is held through, longer ones are breaths) |
| loudness | `.gain()` on the whole pattern, or per syllable with `.syllables().gain('1 .7 1 1 .8')` (Strudel) |
| move a line earlier or later | write each line as its own `sing()` and use Strudel's `.early(1/16)` / `.late(1/16)` |
| hear the rhythm without waiting | `.guide()`: a plain tone per syllable, right away, in the exact timing and pitch |
| work on one line | `.line(1)` (from 0) loops just that line in its place |
| see it | `explain(hook)` prints every syllable on a beat grid: the syllable where it starts, `=` while it lasts |
| breaths before phrases | automatic: a line after a rest of a beat or more (and 0.6 s) starts with an audible breath in; `sing(…, …, { breaths: false })` turns it off; a comma in the lyric makes the rest after it a breath |
| vibrato | on for notes over 0.45 s, starting after 0.22 s, as a singer does; Strudel's names set it: `.vibmod(.2)` depth in semitones (`.vibmod(0)` off), `.vib(5)` speed in Hz |
| harmony | `.harmony(2)`: a second voice with every number 2 lai steps up (1 becomes 3), quieter; `.harmony(-2)` below. `.double()`: the same line an octave lower, very quiet. Each is its own render, so it takes as long again to be ready |
| tap it | in the studio, tap one key per syllable while the song loops; `tapRhythm(taps)` turns the taps into notation that is written into your code, ready to edit |

```
bar  |1   .   .   .   |2   .   .   .   |
  0  |we==moveaf==ter=|dark====        |
```

### Messages instead of surprises

| when | what happens |
|---|---|
| syllables ≠ notes | error naming the line, with the syllables as split (`ci·ty lights a·live`) and how to fix it |
| lyrics not in English letters, or digits | error: write English words; write numbers as words |
| melody outside the singer's clear range (D3–E5) | the whole lyric moves by octaves to fit, with a note saying so; a melody with octave marks (`'` `-`) or note names with octaves (`d3`) is kept as written |
| a fast line (at least 30% of its syllables start less than 0.13 s apart) with notes above D5 or below G3 | nothing moves; a warning names the line, because LEONA's fast words blur there (round range-1) |
| a comma (or . ! ?) after a word | the rest after it is an audible breath; other rests are silent |
| syllables shorter than 90 ms (fast tempo, dense words) | a note per line: give them longer notes or sing fewer words |
| a note held over 6 s | a note: add a breath `~` if it wavers |
| a line over 16 s | a note: split it, so each line is ready sooner |
| no melody | a draft from the stress, printed to copy |
| a rest shorter than 0.15 s inside a line | the note before it is held through (short breaths sound choppy); longer rests are breaths |

## What the core gives the app (contract)

Every event of a `sing()` pattern has:

```
value.s      'sung_<key>'          the sample name; the app registers the rendered audio under this name
value.begin  (LEAD - PRE) / total  where to start in the audio: PRE = 0.25 s before the first vowel, so consonant
                                   clusters ("str") are kept
event start  PRE before the beat   (0.6 s for a line with breath: 'in') the event itself starts PRE earlier in the pattern (no nudge: Strudel's scheduler
                                   cannot start that far ahead), so the vowel lands on the beat
value.end    (syllables only)      where to stop; a syllable inside a line starts min(0.2 s, half the time since the
                                   previous syllable) before its vowel
value.sing   { key, voice: 'chiaki' (a fixed id, kept so the keys of sung lines stay the same), lead: 0.4 (0.8 with breath), tail: 0.6, total, bpm, line, text,
               breath?: 'in'  the line starts with an audible breath: put it from lead - 0.6 to lead - 0.25 s
               vib?: Hz, vibmod?: semitones   vibrato speed / depth (missing = the singer's default; vibmod 0 = off)
               notes: [{ text, word, wi, midi, dur }, { text: '-', midi, dur }, { text: null, dur } …] }
```

`notes` are in **seconds** (from the tempo). `word` is the whole word and `wi` its number in the line, so the renderer
splits one word's phonemes over its syllables (and never joins two separate words that are spelled the same, "la la").
`{ text: '-' }` continues the previous syllable's vowel on a new pitch (a slur). `{ text: null }` is a breath.

The rendered audio **must be exactly `total` seconds**: `lead` seconds before the first vowel, the line, then `tail`
seconds (pad with silence or cut). The vowel of syllable k must start at `lead + (sum of the durations before it)`.
That is what makes `begin`/`end` and the syllable cuts land on the beat.

## What the app does

1. After each evaluation, collect the `value.sing` objects (query the pattern over its length, as for preloading samples).
2. For each `key` not in the cache: queue a render of the whole line (the installed voice, LEONA, about 15 s a line, one at a time, in the
   background). Cache by `key` (on disk in the desktop app, so a song opens ready).
3. When a render is ready, register it as the sample `sung_<key>` (superdough `registerSound` or a blob URL through
   `samples()`), so the next trigger plays it. Music never stops while rendering.
4. Until a line is ready, play the previous take of the same line (same `line` number and section) if there is one,
   otherwise nothing; show "singing line 2/4…" in the status bar.
5. Lines are always rendered whole, never syllable by syllable; gaps inside a phrase are written as `~` and rendered as breaths.

## Tests (rerun after every change to the voice)

- `node test/voice/suite.mjs --core` (part of `npm test`): for 14 kinds of original lyric (slow, fast, dense, long notes,
  clusters, pickups, melisma, unknown words, repeated words, drafted melody, out of range) checks that every line's and
  every syllable's vowel lands exactly on its note.
- `node test/voice/suite.mjs && python3 test/voice/check.py <renderer dir> test/voice/out` renders the 22 lines and
  checks the audio: exact length, vowel onsets within 20 ms, no dropout inside a phrase (over 160 ms), nothing cut
  before the first consonant, level. Needs a voice installed on the computer (the App installs LEONA).

Lessons from a private test song that became checks: lines that start on a pickup must stay pickups
(melisma-pickup case); quick passing words next to held ones (dense case); slides between pitches on one syllable (slur);
low notes are unclear, so the range rule; hours / fire sung as one syllable (one-syllable case; the renderer picks the pronunciation with that many vowels); breaths under 0.15 s inside a line sound choppy (short-rests case); timing comes from the notation, never from rounding to a grid. From The Days (0.6.7): a word's final consonants before a rest are sung into the rest (at least 0.1 s, taking at most half the rest; the vowel does not move), in both renderers; before, a t / k / d / r squeezed into a short note sounded cut off (final-consonants case, coda check).

# What Morlam adds to Strudel, and what is still different

Rule: Morlam is based on Strudel. Wherever Strudel has a name or a mark, Morlam uses it with the same meaning.
Morlam only adds what Strudel does not have. This file lists those additions, and the places where Morlam still
differs from Strudel, as the starting point for a later pass that unifies and optimizes the whole language.

## Changed in 0.4 to match Strudel

| Before | Now (same as Strudel) | Old code |
|---|---|---|
| `-` hold | `_` hold | error that names `_`; `node tools/convert.mjs` rewrites it |
| `.` rest | `~` rest | error that names `~`; converted |
| `\|` bar line | no bar-line mark: two spaces or a new line between bars (`\|` is a random choice in Strudel) | error; converted to two spaces |
| `tum-pa` two syllables in one beat | `[tum pa]` | error that names `[tum pa]`; converted |
| `knob('name', .8)` | `slider(.8, 0, 1)` | error that names `slider()` |
| one long list of `const` sections | functions (modules), `name:` parts, `_name:` mutes | still runs |
| `` `backtick strings` `` read as mini-notation | plain JavaScript template strings | — |
| `.gain()` on a `stack()`, `section()` or `song()` replaced the mix levels | multiplies them, also after other methods: `stack(…).outdoor(20).gain(.5)` = `stack(…).gain(.5).outdoor(20)` | — |
| `stack(…).bank()` used Strudel's bank (silent) | passes the kit to every drum member | — |
| `tempo(132)` | `setcpm(132/4)`, as in Strudel; `setcpm(132/3)` is 3 beats in a bar | error that names `setcpm(132/4)`; the App's `convert` command (or `node tools/convert.mjs --names`) rewrites it |
| `band(a, b)` | `stack(a, b)`, as in Strudel | error that names `stack()`; converted |
| `.soft()` | `.gain(.5)` | error that names `.gain(.5)`; converted |
| change names `'soft'`, `'echo'` (`.lastOf(4, 'soft')`) | `'quiet'`, `'trail'`: the old words were Strudel's `.soft()` and `.echo()` with another meaning | error that names the new one; converted |
| `.bright(.4)` (0 to 1) | `.lpf(1029)` (Hz), as in Strudel | error that names the `.lpf()` it was; converted |
| `.room(.3)` added a room size of .6 | `.room(.3)` is Strudel's alone; write `.room(.3).size(.6)` for the same sound | converted, so old songs sound the same |

## Our own additions (Strudel has nothing for these)

- **One group = one beat** in `play()` / `hit()`: `'1 23 4_ ~'`; the number of symbols in a group splits the beat.
- **Degree numbers 1–7** of the current lai (cipher notation), and optional Thai solfege `ด ร ม ฟ ซ ล ท`.
- **`lai()`**: the Isan modes, with drone, ranges and khaen keys. `scale()` is Strudel's, for electronic music.
- **Instruments as names** (`phin`, `khaen`, …) with natural ranges, rebuilt samples and mix levels; Thai names as aliases.
- **Electronic sounds as instruments** (`lead`, `fuzz`, `lofi`, `supersaw`, `pluck`, `bell`, `chip`, `hollow`, `cosmos`, `droplet`, `buzz`, `stars`, `beam`, `anthem`, `whistle`, `toll`, `quake`, `zap`, `hardkick`, `faller`, `fizz`, `stab`, `strings`, `sawbass`, `sub808`, `reese`, `riser`, `impact`), and four drum kits for `.bank()`. `.duck()` is Strudel's `duckorbit()` with ready settings, `.glitch()` is Strudel's `chop()` with random changes per slice.
- **`.haze(depth)`**, or `.haze('depth:speed')`: the uneven trembling of old synths. Five copies of the same note, each with its own Strudel `.lfo()` on the pitch. Depth is in semitones (default .4), speed in trembles per second (default 5.5). Strudel's `.vib()` moves one voice evenly, which sounds different. There is no reverb in it: add `.room()`.
- **`.flicker(brightness)`**, or `.flicker('brightness:speed')`: the part and a bright, buzzing copy of it take turns very fast (dark, bright, dark, bright). The copy is Strudel's `sawtooth` through a resonant `.lpf()`, plays the lowest note that is sounding, and is cut into `.segment()` steps that do not follow the beat (default 7.12 a second). Brightness goes from 0 (off) to 1 and takes a pattern, `sine` or `slider()`. Without a number it opens within a bar and closes over the next three. In plain Strudel (`code()`), put `.gain()` after it. There is no reverb in it: add `.room()`.
- **`.fade(bars)`**, **`.fadeIn(bars)`**, **`.fadeOut(bars)`**: a sound comes out of nothing and goes back into it. `.fade(2)` swells for 2 bars and fades away for 2, again and again; `.fade('1:3')` = 1 bar in, 3 out; `.fade(.25)` = one beat each way. `.fadeIn(4)` is the first 4 bars of the section, `.fadeOut(4)` its last 4; on a `song()` they are the first and last bars of the song. The bars are counted in the finished sound, so `.fade(2).fast(2)` still takes 2 bars; `code()` output needs `dist/morlam-playing.js`, which holds these three. In no section or song nothing says where the end is: `.fadeOut(4)` then starts again every 4 bars, and the studio warns about it; say how often with `.fadeOut(4, 8)`, or put it in a section. The length takes a number, a `slider()` or a pattern: each value lasts for one whole fade, so `.fade('<1 2>')` is 1 bar in and out, then 2 in and out (a bar without a value has no fade). Works on instruments, `sing()`, `stack()`, `section()` and `song()`. A held note, a drone or a sung line fades while it sounds, its echo and reverb with it. Strudel shapes single notes (`.attack()`, `.release()`), reads `.gain()` once per note, and has `xfade()` between two patterns, but nothing that fades one part over bars. Each note gets one gain node (`src/fade.mjs`), no worklet.
- **`.indoor(metres, place)`** and **`.outdoor(metres, place)`**: where a sound stands and how far away it is. Indoors: `'warehouse'` (default, .3 to 16 m) or `'room'` (to 4 m). Outdoors: `'open'` (default, to 200 m) or `'field'` (to 50 m, milder); nothing comes back from the open, so there is no echo at all: far away the attack gets softer, the body thinner, the air moves, and a wide sound becomes one point. Distance never makes a sound quieter or duller; `.gain()` and `.lpf()` do that. The distance takes a number, a pattern or `slider(30, 1, 100)`. Works on an instrument, `sing()`, `stack()`, `section()` and `song()`; the last one written counts. A sound is never delayed. A slider moves what is already sounding, also a drone or a sung line; a pattern (`'<5 40>'`) is read on each note's beat. Strudel has the parts (`dry`, `room`, `roomsize`, `ir`, `orbit`) but no distance. They replace `.room()`; a `.room()` after them adds Strudel's reverb on top. In the studio every distance is one small chain on an orbit from 1000 up, so notes cost nothing extra; each indoor place has its own orbits (tens digit 1 and 3), which `.duck()` follows.
- **`.glide(seconds)`**: a note that joins the one before it slides over from that pitch (default .07 s). After a rest it starts clean. It sets Strudel's `.penv()` and `.pdecay()` for each note; Strudel has no control that looks at the note before.
- **`follow(part, density)`** for heterophony, **`answer()`**, **`drone()`**, **`tune()`** (the tune library), **`groove()`** (named rhythms), **`fill()`**.
- **The playing standard** (`.style()`, `.only()`, `.avoid()`, `.tongue()`, `.plain()`, `.timbre()`): hammer-ons, slides, rolls, tonguing, decided per instrument.
- **`section()` / `song()`** (Strudel has `arrange()`), **`stack()`** keeps Strudel's name and adds the balance between parts (`.gain()` multiplies, `.bank()` reaches every drum, no second khaen drone), **`explain()`**, **`code()`**, **`help()`**.
- **Stroke syllables** for drums (`tum`, `pa`, `ching`, `chap`, …) besides letters.
- **`sing(lyrics, melody)`**, `.syllables()`, `.syllable(indexes)`: words sung on the beat (see VOICE.md). `.syllable()` is modelled on Strudel's `slice(n, indexes)`. Words are split into syllables by the CMU dictionary (`src/data/syllable-fixes.mjs`, 430 KB, also in the strudel.cc bundle; consider loading it lazily); `-` inside a word sets the split. In `sing()` a slur `(12)` means one syllable over several notes, which is how the slur reads for a voice. `sing(lyrics)` without a melody drafts one. Controls: `.guide()` (a plain tone per syllable, no rendering), `.line(n)`, a text beat grid in `explain()`, `tapRhythm(taps, { notes, bpm })` (taps → notation). There is one voice, so `sing()` has no voice option. Expression: automatic breath before a phrase after a rest (`{ breaths: false }`), `.vib()` / `.vibmod()` (Strudel's names; for the voice they go to the singer, not to the sample), `.harmony(n)` (n lai steps), `.double()` (octave down). To review in the unification pass: the `-` in lyrics is the one place `-` means something (it is an error in melodies).
- **The playing token is outlined, as in Strudel**: every note from `play()`, `hit()`, `groove()` and `sing()` carries `hap.context.locations` (Strudel's own field, same offsets as its mini strings: positions in `preprocess(editor text)`). A note points at its token (`[3,5]` for a chord, `2_` with its hold), a drum syllable at its word, a groove hit at the groove's name, a sung line at its lyric line and its notes; each sung line also has `context.marks` (each syllable's time and its places). `preprocess()` marks every string in the code as `__s(text, place)`; a text built from them (returned from a function, added with `+`, `.repeat()`, `map(…).join('')`, a variable, `follow()`) is matched back piece by piece, so the notes of modular songs are outlined too; only computed pieces have no place. Strings Strudel reads as mini-notation (`.lpf('<200 800>')`) point at where they were written, as in Strudel. `preprocessMap(code).toEditor(offset)` maps back to the editor.
- **Change names on any pattern**: Strudel's `.lastOf(4, 'ply')`, `.sometimesBy(.3, 'trail')` also take a Morlam change name.

## Note marks: the same as Strudel since 1.0

Since Morlam 1.0 the note marks below mean the same thing as in Strudel's mini-notation (the few that still differ are
listed under "Still different from Strudel"). The 0.6 marks that meant
something else were moved (`node tools/convert.mjs` updates files, `--back` turns them back; the 0.6 spellings stop
with an error that names the new one):

| 0.6 | 1.0 | why |
|---|---|---|
| `1+3+5` | `[1,3,5]` | in Strudel `,` plays things at the same time, inside `[ ]` a chord |
| `5,` | `5-` | `,` is Strudel's "at the same time"; right after a note, `-` has no meaning in Strudel (on its own, `-` is a rest, like `~`; Morlam stops on a lone `-` so `5 - 3` is never mistaken for `5- 3`) |
| `/3` `^3` | `3:slide` `3:grace` | `/` is Strudel's "slower"; `:` is Strudel's way to add a value to a step (`bd:3`) |
| `3*` `3!` | `3:shake` `3:plain` | `*` is Strudel's "faster", `!` its "repeat" |

The converter cannot read a 0.6 `[5,1]` (low 5, then 1): in 1.0 it is Strudel's chord, so it is left as it is. No file used it.

`[1 2, 5 _]` plays two lines in one beat, as in Strudel. A `,` outside `[ ]` stops with an error: in Strudel it would
stack whole lines, which in Morlam is `stack()`.

## Still different from Strudel

| Morlam mark | Morlam meaning | Strudel meaning |
|---|---|---|
| one group = one beat | `'1 2 3 5  6 5 3 2'` is two bars | the whole string is one cycle |
| `1'` | octave up | (not a mark; Strudel numbers count scale steps from 0) |
| `( )` | slur | Euclidean rhythm `x(3,8)`; Strudel has no slur, and Morlam stops at `( , )` inside notes |
| `:` after a note | how it is played: `3:slide` `3:grace` `3:shake` `3:plain` | adds a value to a step (`bd:3` picks sample 3) |
| `.` in a melody | stops with an error (write `~` for a rest) | groups steps: `a b . c` |
| a lone `-` | stops with an error (`~` rest, `_` hold; `5-` is low 5) | a rest |
| `* / ! < > @ ? \|` in `play()` / `hit()` | not used: stops and lists the marks that work (`xxxx` is four hits in a beat, `<…>` goes in `.lpf('<200 800>')` and other actions) | faster, slower, repeat, one per cycle, weight, random, random choice |
| note names without an octave (`a c e`) | placed in the instrument's own range, so `'a c e'` can go up or down by instrument | fixed: `c` is c3 |
| `x o t g` | drum strokes | letters are sample names (`bd sd hh`) |
| `.gain()` on an instrument | velocity: keeps accents and dynamics, multiplies the mix level (a second `.gain()` scales the first) | sets gain, the last one wins |
| `.delay(x)` | the echo comes back in time with the beat (a dotted eighth) | a fixed time in seconds |
| `.up()` / `.down()` | one octave | — (`.add(note(12))`) |
| `setcpm(132/3)` | the same speed as in Strudel; Morlam also reads the 3 as the beats in a bar | Strudel only sees the speed |
| `.answer(part)` | answers one bar later (4 beats in 4, 3 beats in 3); `.answer(part, 2)` is 2 beats | Morlam only |

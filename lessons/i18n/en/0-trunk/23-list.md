# 23 · Sound cheat sheet

This page covers every instrument and the common effects. There's no need to read it in order. When you're looking for the right sound, play the examples here one by one.

Each example plays the sounds in the order listed, one bar each.

## Thai and Isan instruments

[[code 1]]

| Name | What it is | Good for |
|---|---|---|
| `phin` | plucked lute | tunes; fast notes stay clear |
| `phinelec` | electric phin | tunes, with a rougher sound |
| `khaen` | bamboo mouth organ | tunes, drone |
| `so` | bowed fiddle | long phrases |
| `wot` | round panpipe | high tunes |
| `ponglang` | hanging xylophone | rhythmic tunes |
| `ranat` | Thai xylophone | fast tunes |
| `khong` | gong | a single hit to start or end a section |

## Electronic sounds for tunes

[[code 2]]

| Name | Sounds like | Good for |
|---|---|---|
| `beam` | a bright, steady long note | the lead, with `.glide()` |
| `whistle` | whistling | high phrases |
| `anthem` | three octaves sounding together | the tune at the high point |
| `lead` | thick, with the pitch drifting slightly | the lead, with `.glitch()` |
| `fuzz` | hard and narrow | chopped-up short phrases |
| `hollow` | round and dark | simple hooks |
| `lofi` | like an old cassette tape | quiet sections |
| `chip` | an old video game | fast, jumping tunes |

## Short electronic sounds

[[code 3]]

| Name | Sounds like | Good for |
|---|---|---|
| `pluck` | a synthesized plucked string | running patterns, with `.delay()` |
| `droplet` | water drops | slow rhythms, with `.clip(2)` |
| `bell` | tapping on glass | high decorations |
| `stab` | one very short, forceful hit | chords on the offbeat, for example `[1,2,4]` |

## Long notes and chords

[[code 4]]

| Name | Sounds like | Good for |
|---|---|---|
| `cosmos` | a steady long note with a slight tremble | backgrounds, with `.haze()` |
| `strings` | similar to a string section, growing gradually louder | chords |
| `pad` | a dark long note | quiet backgrounds |
| `organ` | the electric organ of modern mor lam bands | chords, short phrases |
| `supersaw` | seven layers at slightly different pitches, very bright | loud chords |

## Bass

[[code 5]]

| Name | Sounds like | Good for |
|---|---|---|
| `haisong` | rubber bands on clay jars | temple fair songs |
| `bass` | simple and clean | any style |
| `sawbass` | round and short | continuous bass lines |
| `acid` | each note goes from bright to dark | short repeating phrases, with `.lpenv()` |
| `sub808` | very low and long | slow songs |
| `reese` | three layers at slightly different pitches, slowly wavering | dark long notes |
| `buzz` | wide and rough | a single note held for a long time |
| `hardkick` | a kick drum and a bass in one | fast, intense songs |

## Drums

[[code 6]]

`x` is the basic hit. `klong` also has `t` (slap) and `g` (light touch). `ramana` has `o` (ringing) and `t` (slap). On the `ching`, `o` rings and `x` is muted. On `hat` and `fizz`, `o` is a longer sound. `tom` has three pitches: `x` `o` `t`.

`chapyai` is a pair of large cymbals, `snare` is a snare drum, `hat` is a very short "tss", `tom` is a drum with several pitches, and `fizz` hisses like a soda being opened.

`kick`, `snare`, `clap`, `hat`, `tom` and `crash` each come in four sets of sounds. Switch between them with `.bank( )`: `tr909`, `tr808`, `kit80`, `hard`.

[[code 7]]

## Sounds between sections

[[code 8]]

`quake` is a deep rumble, `toll` is a bell, `impact` is a heavy blow, `crash` is a large cymbal, `zap` is a laser sound that drops in pitch, `riser` is a rising wind, `faller` is a falling wind, and `stars` is a high twinkling. They're usually used only once, at the start or end of a section.

## Effects, one at a time

All the bars use the same phrase. The first has no effect, and each bar after it adds just one:

[[code 9]]

| Written | What it does | Lesson |
|---|---|---|
| `.gain(.5)` | loudness | [Lesson 17](#17-front) |
| `.lpf(800)` | bright and dark | [Techno lesson 8](course-2-techno.html#08-light) |
| `.unison(7)`, `.detune(.25)` | how many layers are stacked, and how far apart they are in pitch (electronic sounds) | [Techno lesson 23](course-2-techno.html#23-crowd) |
| `.attack(1)`, `.release(1)` | how long the sound takes to grow, and how long to fade | [Techno lesson 5](course-2-techno.html#05-shape) |
| `.clip(2)` | the length of a note; `2` is twice as long | [Morlam × Techno lesson 9](course-3-fusion.html#09-stars) |
| `.lpenv(5)`, `.lpdecay(.2)`, `.lpq(10)` | `.lpenv` makes each note go from bright to dark; `.lpdecay` is how many seconds that takes; the higher the number in `.lpq`, the sharper the sound | [Techno lesson 12](course-2-techno.html#12-mouth) |
| `.lpq('<22 6 6>*16')` | the bar is divided into sixteen steps that take 22, 6 and 6 in turn, so one step in every three is especially sharp | [Techno lesson 17](course-2-techno.html#17-acperience) |
| `.duckdepth(.85)`, `.duckattack(.36)` | added after the kick drum's `.duck()`: how far the synthesizers drop in loudness when the kick drum hits, and how many seconds they take to recover | [Techno lesson 25](course-2-techno.html#25-clarity) |
| `.haze()`, `.haze('.6:3')` | the pitch drifts slightly | [Morlam × Techno lesson 6](course-3-fusion.html#06-haze) |
| `.flicker()`, `.flicker(1)` | flickers rapidly between bright and dark | [Morlam × Techno lesson 8](course-3-fusion.html#08-flicker) |
| `.glide(.15)` | slide from one note to the next | [Techno lesson 13](course-2-techno.html#13-glide) |
| `.glitch(.5)`, `.chop(4)` | cut the sound into small pieces | [Techno lesson 22](course-2-techno.html#22-cut) |
| `.pan(.2)` | left or right | [Temple Fair lesson 7](course-1-morlam.html#07-sides) |
| `.delay(.5)`, `.delay(.5, .7)` | echo | [Techno lesson 7](course-2-techno.html#07-echo) |
| `.indoor(8)`, `.indoor(2, 'room')` | distance indoors, in meters | [Techno lesson 16](course-2-techno.html#16-inside) |
| `.outdoor(80)`, `.outdoor(20, 'field')` | distance outdoors, in meters | [Temple Fair lesson 9](course-1-morlam.html#09-outside) |
| `.duck()` | written after the kick drum; the synthesizers get quieter automatically when it hits | [Techno lesson 3](course-2-techno.html#03-bounce) |
| `.distort('2:.5')`, `.crush(5)` | roughen the sound; lower its quality | [Techno lesson 21](course-2-techno.html#21-rough) |
| `.room(.4).size(.6)` | reverb only, without distance. `.size( )` sets the size of the room | [Temple Fair lesson 10](course-1-morlam.html#10-parade) |

Most numbers can be replaced with `slider(current, smallest, largest)`, so you can adjust them while you listen. Sliders don't work in `.style( )`, `.glitch( )`, `.harmony( )`, `.tongue( )`, `.answer( )`, `.sometimesBy( )` and `setcpm( )`.

The voice has some settings of its own. `.vibmod(.6)` and `.vib(5)` set the depth and speed of the vibrato, `.harmony(2)` adds a second voice in harmony, and `.double()` thickens the sound by adding the same tune very quietly an octave lower ([Temple Fair lesson 15](course-1-morlam.html#15-singer)). `.syllable('0 0 ~ 2')` splits words into syllables ([Morlam × Techno lesson 13](course-3-fusion.html#13-syllable)).

## Effects that work well together

You can play the first six combinations, two bars each. The last two rows of the table are described in words only:

[[code 10]]

| Combination | Good for | Why |
|---|---|---|
| `.lpenv( )` with `.glide( )` | acid bass | each note goes from bright to dark, and connected notes slide into each other |
| `~` with `.delay( )` | short tunes | you can only hear the echo when the tune pauses |
| chords with `.attack( )`, kick drum with `.duck()` | long chords | the chord grows gradually and drops when the kick drum hits, so the rise and fall is very clear |
| a thick sound (such as `fuzz`) with `.glitch( )` | short tunes | a thick sound has no gaps, so every cut is easy to hear |
| `.haze()` with `.outdoor( )` | long notes in the background | the pitch drifts slightly and the sound is far away, so it doesn't compete with the tune |
| `riser` with a beat or more of silence | just before a drop | the wind rises and then stops, so the kick drum's entrance stands out more |
| `.pan( )` with `.outdoor( )` | a temple fair band | one sets left and right, the other sets distance |
| `.harmony(2)` | the last chorus | one voice sings alone until then, so the harmony brings contrast |

These combinations are best avoided:

| Combination | Why |
|---|---|
| `.delay( )`, `.indoor( )` or `.unison(7)` on the bass | the low sounds overlap and blur |
| `.distort( )` with `.unison(7)` | it turns into noise, with no clear pitch |
| `.flicker( )` and `stars` in the same section | both of them flicker, so they're hard to tell apart |
| `.delay( )` and `.indoor( )` on the same sound | echo and reverb mix, and neither is clear |
| `.haze()` on every instrument | no pitch is exact anymore, and the music sounds out of tune |

## Changing a tune now and then

A tune that repeats for too long becomes monotonous. In each pair of bars below, the first plays as written and the second has one change:

[[code 11]]

| Change | Effect |
|---|---|
| `'up'`, `'down'` | an octave higher, an octave lower |
| `'ply'` | every note played twice |
| `'rev'` | played backwards |
| `'fast'`, `'slow'` | twice as fast, half as fast |
| `'clip'` | shorten every note |
| `'trail'`, `'quiet'`, `'rest'` | a light echo, half as loud, silent |

| When it changes | Meaning |
|---|---|
| `.lastOf(4, 'up')`, `.firstOf(4, 'up')` | on the last or the first of every four bars |
| `.sometimesBy(.3, 'up')` | a three in ten chance each time |
| `.rarely('up')`, `.sometimes('up')`, `.often('up')` | rarely, half the time, often |

[Lesson 18](#18-change) introduced `.lastOf( )` and `.sometimesBy( )`, and the others work the same way. To silence an instrument for a while but keep its code, add `.mute()` at the end.

## Marks for playing techniques

`3:slide` slides into the note, `3:grace` adds a very short note before it, `(34)` connects two notes, `3:shake` brings a long note to life (string bends on the phin, vibrato on the so, a roll on the xylophones), and `3:plain` turns off the automatic ornaments for that note. [Temple Fair lesson 4](course-1-morlam.html#04-hands) covers them in detail.

Wind instruments also have `.tongue(1)`, which starts every note with the tongue. With `0`, the notes run together in one breath.

## Built-in drums and tunes

If you'd rather not start from an empty page, begin with Morlam's built-in material and replace it with your own little by little:

[[code 12]]

`.groove( )` is a named drum pattern. `'seung'`, for example, is a lively one for the long drum. `.fill(4)` turns the last of every four bars into a fill. `.tune( )` is a traditional tune, such as `'noksai'`. `tunes()` and `grooves()`, described below, list all the names. `.answer(melody, 4)` plays the tune again four beats later.

## Ask Morlam for help

In the Morlam desktop app, write one of these on a line by itself, and the answer appears below:

| Written | What it tells you |
|---|---|
| `help('khaen')` | how to use this instrument |
| `tunes()`, `grooves()` | the built-in tunes and drum patterns |
| `explain(khaen.play('1 3 5 _'))` | what this line does, in words |
| `code(khaen.play('1 3 5 _'))` | the same line in plain Strudel |

To see the sound as a picture, add one of these at the end of a line: `.pianoroll()` shows pitch, `.punchcard()` shows rhythm, `.scope()` shows the waveform, and `.spectrum()` shows how the sound is spread between high and low.

## When the sound isn't right

| Problem | Suggestion |
|---|---|
| It's blurred | Move two instruments to the left and right, or take out one of the basses |
| Everything seems equally near | Add `.outdoor(80)` to the background and leave the lead as it is |
| It's too harsh | Keep only one bright sound, and darken the others with `.lpf(1500)` |
| It's too neat, like a machine | Add `.haze()` to a long note and `.glide()` to the tune |
| It lacks power | Don't add anything yet. Leave the beat before it empty |
| You can't hear the effect | The music is too full at that point. Leave a beat empty first, or take out another instrument |

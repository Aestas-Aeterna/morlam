# 22 · Cheat sheet

This page gathers the main points of Start from Zero. Come back to it whenever you need to look something up.

## Symbols

| Symbol | Meaning | Example |
|---|---|---|
| space | next beat | `x x x x` is four beats |
| written together | split one beat equally | `xx` two parts, `xxx` three parts, `xxxx` four parts |
| `~` | silence | `x ~ x ~` |
| `_` | hold | `5 _` is two beats |
| `X` | accent | `X x x x` |
| `g` | a light touch on the drumhead (long drum only) | `X g g g` |
| `o` | let it ring (small cymbals) | `~o ~o ~o ~o` |
| `1 2 3 4 5` | five notes from low to high | `1` is home |
| `[ , ]` | sound together | `[1,4]` is very stable. In `yai`, `[1,2,4]` is darker and `[2,4,5]` is brighter |
| `1'` and `1-` | an octave higher, an octave lower | `"1 1' 1-"` |
| `(35)` | one syllable sung on two notes (inside `sing( )`) | `(35) 3 1 ~` |

## The parts of a line

```text
drum:   kick   .hit('X x x x')   .gain(.8)
name    sound  pattern           loudness
```

- Drums, cymbals, claps and clappers use `.hit( )`. Instruments that play tunes, chords or bass use `.play( )`, and so does the `ponglang`, a xylophone.
- Put `_` in front of a name to mute that line.

## Common instruments

| Use | Instruments |
|---|---|
| A drum on every beat | `kick`, `ramana` (big frame drum), `klong` (long drum) |
| Second and fourth beats | `clap`, `snare`, `krap` (wooden clappers) |
| Offbeat | `ching` (small cymbals), `hat` |
| Bass | `haisong` (clay jars), `sawbass` (synthesizer) |
| Tune | `phin` (plucked), `khaen` (blown), `ponglang` (struck), `so` (bowed), `wot` (round panpipe) |
| Drone | `khaen.drone()` |
| Long notes, chords | `strings` |
| Voice | `sing('English words', 'tune')`: one note per syllable, with stressed syllables on the beat |

## Code that changes the sound

The next three parts of the course cover these. You can play every instrument one by one in the [Sound cheat sheet](#23-list), which also lists the common effects.

| Written | What it does | Lesson |
|---|---|---|
| `3:slide` `3:grace` `3:shake` | slide into 3; add a very short note before 3; bring a long 3 to life (string bends on the phin, vibrato on the so, rapid strikes on the xylophones) | [Temple Fair lesson 4](course-1-morlam.html#04-hands) |
| `.pan(.2)` | place the sound left or right | [Temple Fair lesson 7](course-1-morlam.html#07-sides) |
| `.outdoor(30)` | outdoors, 30 meters away | [Temple Fair lesson 9](course-1-morlam.html#09-outside) |
| `.harmony(2)` | add a second voice in harmony | [Temple Fair lesson 15](course-1-morlam.html#15-singer) |
| `.attack(1)`, `.release(1)` | how long the sound takes to grow, and how long to fade | [Techno lesson 5](course-2-techno.html#05-shape) |
| `.delay(.5)` | echo | [Techno lesson 7](course-2-techno.html#07-echo) |
| `.lpf(800)` | darken the sound; the smaller the number, the darker | [Techno lesson 8](course-2-techno.html#08-light) |
| `.lpenv(5)` | each note goes from bright to dark | [Techno lesson 12](course-2-techno.html#12-mouth) |
| `.glide()` | slide from one note to the next | [Techno lesson 13](course-2-techno.html#13-glide) |
| `.indoor(8)` | indoors, 8 meters away | [Techno lesson 16](course-2-techno.html#16-inside) |
| `.glitch(.5)` | cut each note in two; some pieces are shortened, reversed or raised an octave, and some are removed | [Techno lesson 22](course-2-techno.html#22-cut) |
| `.haze()` | the pitch drifts slightly | [Morlam × Techno lesson 6](course-3-fusion.html#06-haze) |
| `.flicker()` | flickers rapidly between bright and dark | [Morlam × Techno lesson 8](course-3-fusion.html#08-flicker) |

## The whole song

| Written | What it does |
|---|---|
| `setcpm(110/4)` | tempo: 110 beats a minute, four beats to a bar |
| `lai('yai')` | choose the set of notes and where home is. `yai` is darker, `sutsanaen` is brighter |
| `function name() { return … }` | name a piece of music |
| `stack(a, b, c)` | play several instruments together |
| `so.follow(tune(), 'beat')` | follow the same tune, one note per beat |
| `.lastOf(4, 'fast')` | play the last of every four bars twice as fast |
| `.sometimesBy(.3, 'rest')` | a three in ten chance of resting |
| `section('name', 4, a, b)` | one section, four bars long |
| `song(section(…), section(…))` | put the sections in order |

## Listening review

There are six questions. The sounds are new, but you've learned all the ideas. Listen, think, and then open the answer. If you get one wrong, go back to that lesson and review it.

[[quiz 1]] 1. In which one do the two instruments **take turns**?
= B. When one instrument plays, the other rests, so you can hear both clearly. ([Lesson 4](#04-together))
[[end]]

[[quiz 2]] 2. Which one splits the beat into **three parts**, with a swaying feel?
= A. With three steps to a beat, "PINE-ap-ple" fits, though the middle step is silent. B has four steps to a beat and fits "BOOM-ta-BOOM-ta". ([Lesson 7](#07-split))
[[end]]

[[quiz 3]] 3. Which line sounds finished and **comes home**?
= B. It ends on `1`. A stops on `2` and sounds unfinished. ([Lesson 9](#09-home), [Lesson 11](#11-phrase))
[[end]]

[[quiz 4]] 4. The numbers are the same, but the lai is different. Which one is **brighter**?
= A, `sutsanaen`. B is `yai`, which is darker. ([Lesson 14](#14-homes))
[[end]]

[[quiz 5]] 5. In which one does the so **follow the same tune**, only with fewer notes?
= B. Every note the so plays comes from the phin's tune. In A, the so plays a different tune. ([Lesson 16](#16-follow))
[[end]]

[[quiz 6]] 6. Listen to this one a little longer. Which one **thins out, then fills up again**?
= B. In the third bar only the ching is left, so the kick drum is especially powerful when it returns. ([Lesson 19](#19-form))
[[end]]

With four or more right, you're ready to write your own song. With fewer, review the lessons for the ones you missed first.

## Index of terms

These words come up often when people talk about music. To review one, follow its link back to the lesson and listen again.

**Rhythm**

| Term | In music books | Meaning | Lesson |
|---|---|---|---|
| Beat | beat | the steady pulse that makes you want to nod along | [Lesson 1](#01-beat) |
| Bar | bar | one round of counting to four | [Lesson 2](#02-bar) |
| Accent | accent | a hit that's stronger than the others | [Lesson 3](#03-accent) |
| Offbeat | offbeat | halfway between two beats | [Lesson 5](#05-offbeat) |
| Tempo | tempo | the number of beats in a minute | [Lesson 6](#06-tempo) |
| Three parts | triplet | a beat split into three parts | [Lesson 7](#07-split) |
| Fill | fill | a change in the last beat or bar, signaling the end of a group | [Lesson 7](#07-split) |
| Pickup | pickup | notes that come in before the first beat | [Lesson 20](#20-voice) |
| Syncopation | syncopation | removing or moving an accent that would normally fall on the beat | [Temple Fair lesson 11](course-1-morlam.html#11-hips) |
| Half-time | half-time | half as many claps, so the music feels half as fast | [Morlam × Techno lesson 2](course-3-fusion.html#02-floors) |

**Tune**

| Term | In music books | Meaning | Lesson |
|---|---|---|---|
| Pitch | pitch | how high or low a sound is | [Lesson 8](#08-pitch) |
| Home | tonic | the note that sounds like the end | [Lesson 9](#09-home) |
| Scale | scale | the set of notes a song uses | [Lesson 9](#09-home) |
| Phrase | phrase | a sentence in music | [Lesson 11](#11-phrase) |
| Mode | mode | the same set of notes with a different home | [Lesson 14](#14-homes) |
| Melisma | melisma | several notes sung on one syllable | [Lesson 20](#20-voice) |
| Ornament | embellishing tone | a short note added next to a main note | [Temple Fair lesson 3](course-1-morlam.html#03-bones) |
| Hook | hook | a short, memorable phrase that keeps coming back | [Techno lesson 6](course-2-techno.html#06-hook) |

**Sounds together**

| Term | In music books | Meaning | Lesson |
|---|---|---|---|
| Octave | octave | the same note, one level higher or lower | [Lesson 12](#12-bass) |
| Chord | chord | three or more notes sounding together | [Lesson 13](#13-together) |
| Drone | drone | a long, unmoving sound | [Lesson 9](#09-home) |
| Heterophony | heterophony | several versions of the same tune at the same time | [Lesson 16](#16-follow) |
| Call and response | call and response | one sings first, and the others answer | [Temple Fair lesson 5](course-1-morlam.html#05-caller) |

**Sound and shape**

| Term | In music books | Meaning | Lesson |
|---|---|---|---|
| Timbre | timbre | the sound that makes each instrument recognizable | [Lesson 17](#17-front) |
| Filter | filter | reduces the high or low part, making the sound darker or thinner | [Techno lesson 8](course-2-techno.html#08-light) |
| Overtones | overtone | the higher sounds inside a note | [Techno lesson 9](course-2-techno.html#09-layers) |
| Vibrato | vibrato | a gentle wavering that develops on a long note | [Temple Fair lesson 15](course-1-morlam.html#15-singer) |
| Noise | noise | sound with no pitch | [Techno lesson 14](course-2-techno.html#14-noise) |
| Reverb | reverb | the tail left when sound bounces off the walls and blends together | [Techno lesson 16](course-2-techno.html#16-inside) |
| Distortion | distortion | roughens the sound and adds new overtones | [Techno lesson 21](course-2-techno.html#21-rough) |
| Sidechain | sidechain | other sounds get quieter automatically when the kick drum hits | [Techno lesson 3](course-2-techno.html#03-bounce) |
| Variation | variation | repeat, plus a small change | [Lesson 18](#18-change) |
| Contrast | contrast | pull back first, and what follows feels bigger | [Lesson 19](#19-form) |
| Build-up | build | the section before the high point that gradually gets busier and brighter | [Morlam × Techno lesson 7](course-3-fusion.html#07-build) |

## When your piece doesn't sound right

| Problem | Suggestion |
|---|---|
| It doesn't make you want to move | Check for a sound on the offbeat, and add `~o` if there isn't one |
| It's too busy | Turn off half the instruments, then bring them back one at a time |
| It's monotonous | Take one instrument out for four bars, then bring it back |
| The tune is hard to remember | Repeat the first line and change only the ending |
| It doesn't sound finished | End the last note on `1` |
| It ends too soon | End the last note on **anything but** `1` |
| The words are hard to understand | Say them aloud, move the stresses onto the beat, then use fewer words |
| The lead doesn't stand out | Turn the other instruments down |
| You can't hear the bass | Try headphones first, because phone speakers can't play very low sounds. If that doesn't help, move the bass off the kick drum, for example `~1 ~1 ~1 ~1` |
| It sounds thin | Add a slower instrument that follows the tune (`.follow( )`) |
| Red text appears | Check the line it names. Usually a quote or a parenthesis is missing |

If it still isn't right, take a break and listen again with fresh ears.

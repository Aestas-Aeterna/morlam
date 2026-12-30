# 15 · A more natural singing voice

Toei is meant to be sung, so this lesson adds a voice.

[Start from Zero lesson 20](course-0-trunk.html#20-voice) showed how to put English words to a tune. This lesson covers four things you can control: breathing, vibrato, a second voice and distance.

First, listen with everything turned off. There are no breaths, and the long notes don't move:

[[code 1]]

(`3_ _2` is two beats: 3 lasts a beat and a half, and 2 lasts half a beat. The stressed word gets the longer 3 and the light word the shorter 2, so you hear **MEET** me.)

Now remove the settings at the end and hear how Morlam sings by default:

[[code 2]]

The words and notes are the same. In the second version, the long notes waver gently, as they do when a person sings.

## 1. Breathing

Play the second example again and listen between the two lines. There's a soft breath in before `bring`, which the first example doesn't have. It's very quiet, so headphones help.

The gap between the lines is one beat of `~`, which at a tempo of 100 is exactly 0.6 seconds. A breath is added automatically only when the gap is 0.6 seconds or longer. The next boxes have a tempo of 112, where a beat is only about half a second, too short for a breath.

| You write | When there's a breath |
|---|---|
| nothing extra | automatically, when the `~` before a line is at least one beat and at least 0.6 seconds (one beat is enough at a tempo of 100 or slower; 112 needs two) |
| `'meet me, by the river'` | after the word with the comma, where the rest becomes a breath |
| `{ breaths: false }` | never, in the whole part |

A `~` in the tune is therefore also time for the singer to breathe. It's a good place for another instrument too, as in the call and response of lesson 5.

## 2. Vibrato

On a long note, a singer's pitch is steady at first and after a moment begins to move quickly up and down. This is called **vibrato**.

Both `river` and `song` have vibrato, and you can adjust its depth and speed:

[[code 3]]

`.vibmod(.6)` sets the depth, which is deeper here than the default. `.vib(5)` means five waves per second. `.vibmod(0)` turns the vibrato off completely.

## 3. A second voice

`.harmony(2)` adds a second voice with the same words. It's quieter, and each of its notes is **two steps higher**. When the first voice sings `3`, for example, the second sings `5`:

[[code 4]]

Why two steps? Notes only one step apart can be so close that they sound slightly harsh, like `[2,3]` in [Start from Zero lesson 13](course-0-trunk.html#13-together). Notes two steps apart blend better. The second voice also uses only the five notes of the song, so it never sounds out of tune.

| You write | What it adds |
|---|---|
| `.harmony(2)` | a second voice two steps higher |
| `.harmony(-2)` | a second voice two steps lower |
| `.double()` | the same tune an octave lower and very quiet, for a fuller sound |

Save the second voice for the most important section. If it's there from start to finish, the song has nowhere left to grow.

## 4. Distance

`.outdoor( )` from [lesson 9](#09-outside) works on a voice too:

[[code 5]]

The first line is 2 meters away, and the second is 40.

Each number inside `< >` lasts one bar, but a voice waits for the end of the line before it changes, so it never jumps away in the middle of a phrase. For a gradual change, use a slider: `.outdoor(slider(2, 1, 60))`. Drag it, and even the note being sung changes.

## The voice and the other instruments

| Instrument | Suggestion |
|---|---|
| phin, khaen | play more quietly, or only where the singer breathes |
| drums | leave them as they are, with the small cymbals slightly quieter to keep the words clear |
| drone | it can continue, so the listener hears where home is |
| an instrument that shares the voice's tune | use `.follow( )`, where one note per beat is enough |

## Now try it

1. Put the first line at 2 meters, and add `.harmony(2)` to the second. This takes two lines of code, named `one` and `two`. They start at the same time, so add `~ ~ ~ ~  ~ ~ ~ ~` after the tune of `one` and `~ ~ ~ ~  ~ ~ ~ ~` before the tune of `two`. The second line then waits for the first to finish.
2. Write a third and a fourth line. Let the last words of lines two and four rhyme, like `song` and `long`.
3. Add a comma after `me`, and change the tune of the first line to `3_ _2 ~ 34  5 4 _ ~`. Beat three is now a rest and `by the` fits into beat four, so the line still has eight beats. You'll hear a breath at the rest.

(This page can play only the lines that were sung in advance for the lesson. If you change the words, tune, tempo, vibrato or second voice, short tones take the place of the singing, and that includes number 1. To hear your own version sung, press **Save** and open the file in the Morlam desktop app.)

## Listening quiz

[[quiz 1]] Which one has **two voices**?
= B. The second voice is quieter and higher, and it follows the main tune all the way through.
[[end]]

## Key points

- A `~` of at least one beat and at least 0.6 seconds adds a breath automatically.
- `.vibmod( )` sets the depth of the vibrato, and `.vib( )` sets its speed.
- `.harmony(2)` adds a second voice, and `.double()` makes the sound fuller.

You can also cut a word into syllables and use them as rhythm, which is the subject of [Morlam × Techno lesson 13](course-3-fusion.html#13-syllable).

:::more Where the voice comes from
The voice is LEONA, made by Lotte V. (The license terms and installation steps are in [Start from Zero lesson 20](course-0-trunk.html#20-voice).) It's the only voice Morlam uses, so LEONA sings the second part as well. The lyrics are original.

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.
:::

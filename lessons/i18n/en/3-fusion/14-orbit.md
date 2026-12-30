# 14 · Song 5: Fon Sai Jai synthwave

This song keeps the **tune and the bass** of the one from [lesson 12](#12-song) and changes the other sounds to turn it into synthwave. Synthwave is electronic music that brings back the synthesizer sounds of the 1980s, with a bass that always drives forward and very full chords. First, listen to the result:

[[listen 1]] Fon Sai Jai synthwave

Can you still recognize the song? This is called an **arrangement**: some elements stay, and the rest is replaced.

## What stays and what changes

| Element | Lesson 12 | Synthwave |
|---|---|---|
| Tune | `call()` | **almost the same**, with a different last bar before a change of section |
| Order of the bass notes | a round of ten bars | **the same** |
| Slow drums | yes | **the same**, used only once |
| Tempo | 130 | 122, slightly slower |
| Chords | two notes | four notes, fuller |
| Rhythm of the bass | sparse in the slow sections, off the beat in the fast ones | four notes to a beat, always driving forward |
| New | | a signal sound, stars, and a main tune on a synthesizer |
| Home | only `E` | moves to `G` in the middle, then returns to `E` |

The first three are what people recognize most, so they stay as they are. **An arrangement begins with deciding what to keep.**

## Step 1: a constant note over changing chords

The song opens with a high note that repeats like a signal:

[[code 1]]

There are four chords, and the signal is always `b`. It fits all of them, but it feels slightly different each time the chord changes. In [Start from Zero lesson 9](course-0-trunk.html#09-home), the drone did the opposite. There the low note stayed and the tune moved. Here the high note stays and the chords move.

## Step 2: groups of three notes

[[code 2]]

The notes are in groups of three, but a beat has four steps. The first four groups therefore begin on the first, fourth, third and second step of a beat, always in a different place. The bass in [Acperience](course-2-techno.html#17-acperience) also repeats every three steps and needs three bars to get back to beat one. Here the last group of each bar has one extra note. `3+3+3+3+4` makes exactly sixteen steps, so **every bar returns to beat one**.

## Step 3: the same tune on a new instrument

[[code 3]]

The tune is unchanged, with `lead` in place of the phin. `lead` normally sounds an octave higher, and `.down()` brings it to the pitch of the phin. The start of every note then gets a brief flash of brightness ([Techno 12](course-2-techno.html#12-mouth)), along with a little distortion ([Techno 21](course-2-techno.html#21-rough)).

## Step 4: stretch four notes into a new tune

Near its start, the tune walks from `2` to `5` through the notes `2 3 4 5`. Stretch those four notes and change the chords below them:

[[code 4]]

Home moves to `G` in this section. `E` and `G` share the same five notes, so the tune can keep its notes. Only the bass and the chords need to change ([Start from Zero lesson 14](course-0-trunk.html#14-homes)). `G` sounds brighter, which makes this the most open part of the song. (The `lai` hasn't changed, so the number `1` is still E. The home of this section, G, is the number `2`. It feels like home because the bass starts from `g`.)

## The whole song

| Section | Bars | What happens |
|---|---|---|
| `signal` | 10 | the signal and the chords, while the khaen plays the main notes of the tune |
| `engines` | 10 | the bass comes in and gradually gets brighter |
| `dance` | 10 | the phin plays the tune over the original slow drums |
| `dance 2` | 10 | the complete tune, fast drums, more instruments |
| `countdown` | 10 | the snare gets denser and leaves an empty beat at the end |
| `liftoff` | 10 | the tune moves to `lead` |
| `orbit` | 16 | home moves to `G`, the tune is stretched, and the phin answers during the long notes |
| `weightless` | 10 | no kick. The so plays the tune, and near the end the snare gets denser again |
| `everyone` | 20 | all the instruments |
| `signal lost` | 8 | one stroke of the gong, and the signal fades away |

[[code 5]]

The code is long, but you can read it as in lesson 12: start with `song( )` at the bottom, then go up to find the functions you need.

`chord( )` is a lookup table. Give it the name of a chord, and it returns the notes for the bass, the chords and the stars, so these three always change chords together. `Bm` and `Bsus` are names of chords. The first letter is the bass note, and the letters after it say what kind of chord it is. `.map(chord)` looks up every name in a list, `...lap()` inserts a whole list, and `1!10` means `1` ten times in a row. It's fine if this isn't clear yet. You can still change the tunes and `song( )`.

## Why it's arranged this way

1. **Every section has a temple fair instrument.** Each one includes at least the `ching`, the `klong`, the phin or the khaen. Even when `lead` takes over the tune, the temple fair can still be heard.
2. **The background keeps changing, and the phin stays steady.** The chords gradually get brighter or darker, and the signal moves from side to side. The main tune is easier to follow because it holds still.
3. **`5#` appears only just before a change of section.** `#` raises a note by a half step, so `5#-` is the low `5` raised by a half step. That puts it a half step below home, outside the five notes of `yai`. It appears only in the last two bars of `countdown`, `orbit` and `everyone`. The ear expects it to go back to `1`, so it leads well into the next section.

## What goes well together

| Element | Combine with | Why |
|---|---|---|
| A constant note | chords that keep changing | the note doesn't change, but it feels different over each chord |
| Stars in groups of three | a kick on every beat | the kick is clear, so the shifting stars don't cause confusion |
| Full chords | a phin with few ornaments | the background already has many notes, so the main tune should be simple |
| A stretched tune | a tune heard earlier | the main notes are the same, so it feels familiar the first time |

## Now try it

1. Take the song from lesson 12 and change one thing at a time. First change `phinelec` to `lead` in `lute` and listen. Then change `strings` to `cosmos` in `haze`. Finally, change `setcpm(130/4)` to `setcpm(110/4)`. Leave the tune, the order of the bass notes and the drums as they are.
2. Change the signal in step 1 to `d5~`, then to `f#5~`. Over which chords does it clash? (`f#5` clashes with the first and fourth chords. Both contain `g`, only a half step away.)
3. In `orbit`, change all three `wide()` to `lap()` and the number of bars to 10. The chords go back to the original set. Does the section still sound as open?
4. Choose another theme: under the sea, a city in the rain, an old radio. Write down **three things you'll keep** before you start arranging.

## Key points

- To arrange a song, decide first what to keep. Everything else can change.
- A constant note over changing chords can create a lot of variety.
- Stretch the main notes of a tune, and you have a new one.

:::more What comes from the original and what is new
Two things were measured from the public 30-second preview: the ten-bar round of chords and the slow drums. The tune, the synthwave elements and the order of the sections were written for this course. The original song is ฟ้อนใส่ใจ (Fon Sai Jai) by มนต์แคน แก่นคูน (Monkhaen Kaenkhoon) and เบิ้ล ปทุมราช (Ble Patumrach).
:::

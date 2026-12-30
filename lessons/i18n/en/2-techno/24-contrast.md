# 24 · poster boy cover: contrast between sections

"Vanished" takes sounds away and then brings them back. "poster boy" uses another method: **it makes two neighboring sections complete opposites in one respect.** This lesson combines what you learned in lessons 18 to 23.

## The opening: a note on every step

[[code 1]]

Every step has a note, all at a similar volume, and there are no drums or bass. That makes it **hard to tell which step is the beat**.

## The drop: the first step of each beat is empty

[[code 2]]

The instrument and the tempo are the same, but the tune has **fewer** notes. The empty step is left to the kick.

| Feature | Opening | Drop |
|---|---|---|
| Notes per beat | Four | Three |
| First step of each beat | Has a note | Left to the kick |
| Drums and bass | None | Yes |
| The beat | Unclear | Very clear |

The **drop** is the moment when the drums and bass come back together. People often think of a drop as adding more sounds. Here the tune is reduced instead, so the kick is clearer.

## One half step, from bright to dark

{{bright}}

Compare them yourself. Change the tune in either box above to `fuzz.play('f#4 a#4 c#5 a#4')`, then to `fuzz.play('f#4 a4 c#5 a4')`. The only difference is a half step, yet the first is bright and the second is dark.

A half step is the distance between two neighboring piano keys. Even if you can't say what changed, you can feel that the mood is different.

## Control the intensity with the hat

The first drop has no hat, which enters only later. The song uses three hat patterns, each denser than the last:

[[code 3]]

[[code 4]]

[[code 5]]

Lesson 2 explained that a denser hat makes the music more intense. `drop 2` uses the first pattern, `wall` the second and `low drop` the third. `last drop` returns to the first, because the tune is back in its higher octave and no longer needs help from the hat.

## The whole song

| Section | Bars | Content | Difference from the section before |
|---|---|---|---|
| riff | 8 | Only the tune, a note on every step | |
| drop | 8 | Tune, bass, drums | The drums and bass enter, and the tune leaves the first step empty |
| verse | 8 | Another, slower tune over the same bass and drums | The tune slows down |
| wall | 8 | Adds distorted chords and a hat | Thicker |
| drop 2 | 8 | The chords go, and the drop tune returns | Has a hat, unlike the first drop |
| low drop | 8 | The drop tune an octave lower, with the slow tune playing quietly | Lower |
| last drop | 8 | The tune returns to its original octave | Higher |

`low drop` and `last drop` play the same tune. After eight bars an octave lower, it returns to its original height, and the final section sounds especially bright.

[[code 6]]

`lead` is another synthesizer with less distortion than `fuzz`. It plays the slow tune in the verse.

As in lesson 11, `.juxBy( )` and `late( )` widen the sound, and you can skip them for now. Two other settings deserve attention. `.duckdepth(1)` silences the other synthesizers completely when the kick hits, and `.duckattack(.13)` brings them back in 0.13 seconds, which makes the kick especially powerful. In `hats(steps, level)`, even the **rhythm** is something you fill in, so one function can play all three densities.

## Now try it

1. Add a kick to the riff section. Can you hear the beat now? Is the `drop` that follows still as powerful?
2. Remove `low drop`, then listen to `last drop`.
3. Replace the notes in `fuzz.play( )` inside `dropNotes()` with the bar you wrote for the exercise in lesson 18. It repeats automatically. Use the same notes in `intro`, but put a note in place of the `~` at the start of each beat.

## Key points

- To create contrast between two sections, make them opposite in one respect: many notes or few, high or low, clean or distorted.
- With the same tune, a denser or sparser hat changes the intensity.
:::more What research says about the drop
Brad Osborn, a scholar of popular electronic dance music, points out that the section before a drop usually has no kick, and that the drop is the moment the kick finally returns. Most drops are the loudest and thickest part of the song.

The same is true here: once the drums and bass enter, everything sounds thicker. What's unusual is that **the tune has fewer notes** and gives up the first step. This is our own observation from the notes, not a conclusion of the paper.

Source: [Osborn 2023, Formal Functions and Rotations in Top-40 EDM](https://theory.esm.rochester.edu/integral/36-2023/osborn/)
:::

# 4 · Change the bass, change the tune

So far the bass has stayed on `g`, which becomes a little monotonous. In this lesson it moves to a new note every bar. First, an experiment.

The tune has only **one note**, `d5` from start to finish. The bass is all that changes:

[[code 1]]

(A half step is the distance between two neighboring piano keys, black keys included. The second b in `bb1` lowers the note by a half step, so `bb` is b lowered by a half step, and `eb` is e lowered by a half step.)

`hollow` is a synthesizer with a round tone, and it plays the tune.

`d5` never changes, yet each bar has its own feeling. Over `bb` it's brighter. Over `g` it's more open, neither bright nor dark. Over `eb` it sounds unfinished, as if waiting for the next note.

## Why the feeling changes

You hear two notes at once: the bass and `d`. When the bass changes, the distance between the two notes changes, and the feeling changes with it. This is the same principle as "two notes at once" in lesson 13 of Start from Zero, except that here one note is very low and the other high.

A techno track therefore doesn't need new tunes all the time. Let the tune repeat and **change only the bass**, and every bar will sound different.

## The order of the four notes

Four bars, three different notes:

> bb → g → eb → g

`g` appears twice, and the line also ends on `g` instead of returning to the `bb` it started on. It never sounds finished, so it can go on repeating, which is exactly what dance music needs.

For a sense of ending, change the order to `g → eb → f → bb`:

[[code 2]]

The home note here is `bb`, and stopping at home gives the strongest sense of an ending ([Start from Zero lesson 9](course-0-trunk.html#09-home)). Every four bars, when the bass reaches `bb`, it sounds as if a verse has finished. This order suits the end of a song. On a loop, it would seem to end again and again.

## Add soft long notes

The bass plays only one pitch per bar. Add long notes at a very low volume, and the change from bar to bar becomes clearer:

[[code 3]]

Two notes inside `[ ]`, separated by a comma, sound together. Three-note chords can be bright or dark (Start from Zero lesson 13). Here we **use only two notes** on purpose, such as `[bb3,f4]`, which are neither, so the tune decides.

Long notes in the background like these are called a **pad**. `.gain(.3)` is loud enough: often you notice a pad only once it's gone. The [next lesson](#05-shape) shows how to make it fade in and out.

## Now try it

1. Change the order of the bass notes to `g eb bb f` and leave the tune as it is.
2. Keep one note for the first three bars and change it only in the last.
3. Change `d5` in the tune to `g5` and listen again.

There's a simple way to choose bass notes: **use notes that already appear in the tune**. If the tune has `d`, `g` and `bb`, try those three first. For a little surprise, add one that isn't in the tune, like the `eb` in this lesson.

## Other uses

Anything that repeats can be varied by changing the bass under it, such as a vocal line or a four-note tune. If the bass rhythm is already busy, change notes more slowly, once every two bars.

## Listening quiz

[[quiz 1]] Both tunes have only one note. In which one does the bass **change note every bar**?
= A. The bass plays `bb`, `g`, `eb`, `g`. In B it stays on `g` throughout.
[[end]]

## Key points

- When the bass changes, the same tune feels different.
- The tune can repeat while only the bass changes.
- A **pad** is a long background sound. Two notes at a low volume are enough.

:::more The names in music theory
The same `d` is four half steps from `bb`, seven from `g` and eleven from `eb`. Music theory calls these distances a major third, a perfect fifth and a major seventh. Each distance has its own feeling. "Bright", "open" and "unfinished" are subjective descriptions, and you may hear them differently.

Chord loops with no clear home are common in pop music. A scholar who studied such loops found that the same set of chords can be heard as having two different homes, and that the tune usually decides which.

Source: [Music Theory Online, Axis progressions](https://mtosmt.org/ojs/index.php/mto/article/view/308/110)
:::

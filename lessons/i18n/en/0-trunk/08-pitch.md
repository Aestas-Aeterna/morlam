# 8 · High and low

With a rhythm in place, you can add a tune.

[[code 1]]

`phin` is a plucked lute from Isan, shaped like a small guitar. Drums and other percussion use `.hit( )`, and instruments that play high and low notes use `.play( )`.

## The bigger the number, the higher

`1` is the lowest. The bigger the number, the higher the sound, and the higher its block sits in the picture. This highness or lowness is called **pitch**.

The notes can also go from high to low:

[[code 2]]

The two lines use the same notes in opposite directions. Compare them several times. The rising line stops on its highest note and sounds unfinished, while the falling line stops on its lowest note and sounds more like an ending.

## Walk or jump

`1` and `2` are neighbors, and moving from one to the other is called a **step**. In this course we also say "walk". Going straight from `1` to `5` passes over three notes. That's called a **leap**, or "jump" for short:

[[code 3]]

The first three notes, `1 2 1`, all walk. Then the tune jumps to `5`, so the last note stands out. **Walk most of the time, and jump only where you want emphasis.** The tune will be easier to remember and easier to sing.

From `3` to `5` you skip only one note, a small jump that hardly stands out. Skipping two or more, as from `1` to `5`, is what catches the ear.

## Now try it

Write four notes using `1 2 3 4 5`, in any order, with the drums back in:

[[code 4]]

These five notes usually sound good together in any order. The next lesson explains why.

## Listening quiz

[[quiz 1]] Which one ends with a **jump**?
= B. The first three notes walk down, then the last one jumps up to the highest note.
[[end]]

## Key points

- **Pitch**: how high or low a sound is, written as a number.
- `.hit( )` is for drums, `.play( )` is for tunes.
- Walk: move to a neighboring note. Jump: skip the notes in between, which stands out.

:::more Further reading: why walking sounds smoother
Studies have found that listeners expect the next note of a tune to be close to the current one. Walking meets that expectation and jumping doesn't, so a jump gets noticed.

Source: [Graves et al. 2014, an experiment on how tunes continue](https://pmc.ncbi.nlm.nih.gov/articles/PMC4605576)
:::
:::more Why the phin sometimes slides
Phin players rarely pluck every note plainly. They often add slides and pull-offs. Morlam adds a little of this automatically, so the playing sounds more natural. To turn it off, add `.plain()` at the end.
:::

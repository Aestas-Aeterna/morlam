# 9 · High notes that twinkle like stars

The last lesson showed that a rhythm too fast to follow becomes a different kind of sound. **What does a tune become when it's too fast to follow?**

Listen to this example:

[[code 1]]

It sounds like many high notes twinkling at the same time. In fact there's **only one**, without any overtones. It changes pitch more than thirty times a second, and each new pitch is chosen at random.

## Build the effect yourself

When the pitch changes only a few times a second, you still hear a tune. At more than thirty times a second, the separate notes disappear and only the twinkling is left.

Here a `bell` changes notes at random in the same way, at double the speed in every new bar:

[[code 2]]

`.segment(8)` cuts a bar into eight notes. `rand.range(-9, 9)` picks a random number between -9 and 9, and `.add(note( ))` adds it to the pitch. So every note that is cut out gets a new random pitch.

Bar one has four notes, each of them clear. Bar four has thirty-two, about eleven a second, and they're already hard to tell apart. `stars` is three times faster again. The snare in a build-up gets denser in the same way. The difference is that here the pitch changes.

## Why the notes are so high

`g8` is higher than the highest note of a piano. There are three advantages to placing it there:

1. The tune, chords and bass are all much lower, so nothing is covered.
2. The ear can hardly judge pitch at that height, so random changes don't sound out of tune.
3. It can be heard even when it's very quiet.

The `g8` you write is the **center**. The actual pitch jumps at random up to nine half steps above or below it. (A half step is the distance between two neighboring keys on a piano. An octave has twelve.)

## Two or three times in a section is enough

A sound that never stops loses your attention after a few seconds. Three rules help:

- Put it where the tune **pauses**.
- Use it only two or three times in a section.
- Vary its length.

[[code 3]]

## Four space sounds

`stars` and `cosmos` are often combined with two other instruments:

| Instrument | Pitch | What it sounds like |
|---|---|---|
| `stars` | highest | twinkling, now and then |
| `cosmos` | middle | long notes in the background |
| `droplet` | middle | short, like drops of water, with a little rhythm |
| `buzz` | lowest | a thick buzz that gradually gets darker |

Here are all four together:

[[code 4]]

`stars` is the highest and `buzz` the lowest. `cosmos` and `droplet` are both in the middle, but one has long notes and the other very short ones. So each stays clear when all four sound at once. The three drums in [Temple Fair lesson 2](course-1-morlam.html#02-three) work on the same principle.

The `droplet` sound is very short. `.clip(2)` makes it twice as long.

## Combining it with other parts

| Use with | How |
|---|---|
| Tune | place it where the tune pauses |
| `.flicker( )` | not in the same section, because both draw attention |
| Ching, hat | these are high too, so leave out `stars` in sections where they're busy |
| `buzz` and bass | both are very low, so use one at a time |

## Now try it

1. Lower the note of `stars` to `g7`, then to `g6`. At which note does it stop sounding like stars?
2. Write `g8 _ _ _` in every bar, so the sound never stops. How long does it take before you've had enough of it?
3. Take out `buzz`. How does the whole change without its lowest sound?

## Listening quiz

[[quiz 1]] Which one changes notes **more slowly**, so that you can hear each note?
= A, with six notes in a bar. B has forty-eight, so fast that they run together.
[[end]]

## Key points

- `stars` is a very high note whose pitch changes so quickly that it seems to twinkle.
- Put it where the tune pauses, two or three times in a section.
- When high, middle and low each have their place, even many instruments stay clear.

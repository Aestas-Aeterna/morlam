# 18 · Let the music change itself

Lesson 11 introduced **repeating, plus a small change**. Until now you've typed out every change by hand. In this lesson you write a rule, and the changes happen by themselves.

[[code 1]]

In the last bar of the picture, the ching gets busier. That bar isn't written out anywhere. It comes from a rule:

> On the **last** of every `4` bars, apply `'fast'` (twice as fast).

## Why the last bar

A change every four bars tells listeners that four bars belong together and that the next group is about to begin. The fill you wrote by hand in lesson 7 (`x~xx x~xx x~xx xxxx`) has the same effect. Here, the rule does it for you.

Tunes can use it too:

[[code 2]]

This tune is only one bar long. It plays three times unchanged, and the fourth time it's an octave higher.

## Changes you can use

| Name | Effect |
|---|---|
| `'fast'` | twice as fast |
| `'ply'` | every note sounds twice |
| `'rev'` | played backwards |
| `'up'`, `'down'` | an octave higher, an octave lower |
| `'quiet'` | half as loud |
| `'rest'` | silent |
| `'trail'` | a light echo follows |

## Changing by chance

Another kind of change has no fixed time and is different on every pass:

[[code 3]]

Every hit has a three in ten chance of being left out, so the four bars all differ slightly.

`.3` means three in ten. At `.1` almost every hit stays, and at `.8` only a few are left.

## Which one to choose

- **Fixed rules** suit tunes and fills. Listeners can predict that the fourth time will be different.
- **Chance** suits quieter instruments, such as the clappers and the hat. Few people remember where each of their hits falls, but small differences from bar to bar keep the music from sounding mechanical.
- **Keep the kick drum steady for now.** While other instruments change, a steady kick drum shows where the beat is. If you want it to disappear, take it out for a whole section, as the next lesson explains.

One or two changing instruments are enough for a song.

## Now try it

1. Replace `'fast'` with `'rest'`. The last bar has no ching, and you can still hear that a group of four bars is ending.
2. Replace the `4` with `2`, then with `8`. A change every two bars soon becomes tiring. A change every eight bars is a long time coming, and it won't appear in the picture, which shows only four bars.
3. Use chance on a tune: `.sometimesBy(.3, 'up')`. After several rounds, can you still sing the original?

:::more One possible answer
Of the three instruments, only two change. The drum stays the same, the ching rests for one bar in every four, and each hit of the clappers has a two in ten chance of being left out.

[[code 4]]
:::

## Listening quiz

[[quiz 1]] Listen for at least four full bars, counting "one, two, three, four" four times. Which one changes **every four bars**?
= A. In the fourth bar, the ching gets busier. B always stays the same.
[[end]]

## Key points

- `.lastOf(4, '…')` makes a change on the last of every four times. It's the simplest kind of **variation**.
- `.sometimesBy(.3, '…')` gives a three in ten chance of a change.
- When some instruments change, others need to stay the same.

:::more How to write this in Strudel
`.lastOf( )` and `.sometimesBy( )` have the same names and meanings as in Strudel. The difference is that Strudel asks for a small function, such as `.lastOf(4, x => x.fast(2))`. That works in Morlam too, but the names are easier to remember.

Sources: [Strudel: Conditional Modifiers](https://strudel.cc/learn/conditional-modifiers/), [Random Modifiers](https://strudel.cc/learn/random-modifiers/)
:::

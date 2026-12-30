# 22 · Chop the sound into small pieces

The last lesson changed the tone of a sound. This one changes its **timing**: each note is cut into small pieces, some of which are shortened and some played backwards.

[[code 1]]

(`lead` is another synthesizer. It has less distortion than `fuzz` and suits tunes.)

[[code 2]]

You can still recognize the tune, but here and there it breaks off, plays backwards or suddenly jumps higher, much like a video on an unstable connection.

## How `.glitch( )` works

It first cuts each note into two pieces. Chance then decides whether each piece is changed. A piece may be:

- Shortened
- Played backwards
- Raised by an octave
- Removed

The number is the probability, from `0` to `1`. `.2` changes only a few pieces, and `.7` changes most of them.

When you stop and play from the beginning, every bar **changes in the same places as before**. After a few listens the changes become familiar and no longer sound like a playback error.

## Choose the cuts yourself

For precise control, use `.chop( )`. `.chop(4)` cuts each note into four pieces, and the larger the number, the shorter the pieces. Cutting alone makes almost no audible difference, so the next example cuts the notes and then plays one bar backwards:

[[code 3]]

`.lastOf(4, 'backward')` plays every piece backwards in the last of every four bars. The first three bars are normal, so the change in the fourth is very clear.

(`.chop( )` only works on instruments played from sound files, such as `phin`, `lead` and `fuzz`. The last two are synthesizers whose sounds have been calculated in advance and saved. `beam` is calculated during playback, so `.chop( )` can't be used on it. `.glitch( )` works on both kinds, although its backwards pieces still need a sound file.)

## Use it in a song

[[code 4]]

(An action with a name, like `'fast'`, can be written as just that name. `.glitch(.9)` includes a number, so it's written `x => x.glitch(.9)`: when its turn comes, take `x`, which is this tune, and add `.glitch(.9)`.)

(`.lastOf(2, …)` means that only the second of every two bars is chopped.)

This tune avoids the beat (lesson 18), and chopping makes it even harder to follow. The kick, however, **doesn't change at all**, so the beat remains clear.

## Combining it with other parts

| Used with | How |
|---|---|
| The tune | Play it normally two or three times before chopping. Listeners need to know the original to hear what has changed |
| Kick | Don't chop it, so the beat stays clear |
| Distortion | Breaks are most striking in distorted sounds |
| Fill | Chop the last bar of a section, and it serves as a fill |
| Echo | Avoid combining them. Echo fills in the breaks |

## Now try it

1. Add `.glitch(.7)` to `khaen.play(…)`.
2. Change `.chop(4)` to `.chop(8)`, then to `.chop(16)`. The pitch stays the same. What is different about the sound?
3. Change `.lastOf(2, …)` to `.lastOf(4, …)`, so the tune is chopped only once every four bars. Which sounds better?

## Listening quiz

[[quiz 1]] Which tune has been **chopped**?
= A. Some pieces are shortened, missing, or an octave higher.
[[end]]

## Key points

- `.glitch( )` chops by chance. With `.chop( )` you decide how to cut.
- Play the original tune in full before chopping it.

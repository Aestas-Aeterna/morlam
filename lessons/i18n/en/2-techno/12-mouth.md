# 12 · Each note goes from bright to dark

Lesson 8 took eight bars to brighten the bass gradually. What happens when **every single note** quickly brightens and then darkens?

Listen first without this effect, then with it:

[[code 1]]

`acid` is a bass synthesizer rich in overtones, made especially for this kind of sound.

[[code 2]]

The notes in the two versions are identical. The first stays dark throughout. In the second, every note is bright at the start and darkens right away. Try saying "ah-oo" slowly: your mouth goes from wide to narrow, the pitch stays the same, and the sound goes from bright to dark. Each note here goes through the same change very quickly.

## What `.lpenv( )` does

`.lpf( )` sets the normal brightness. `.lpenv( )` sets **how much brightness is added** at the start of each note before it returns to normal.

| Code | What it does | With a larger number |
|---|---|---|
| `.lpenv(5)` | Brightness at the start | The "ah-oo" is more obvious |
| `.lpdecay(.15)` | Seconds to return to normal | The "ah-oo" is longer |
| `.lpq(14)` | Boosts the sound near the `.lpf( )` number | Sharper and harsher |

All three come from Strudel and work on every synthesizer. The Vanished bass in the last lesson uses `.lpenv(.4)`, a small number, so its notes are only slightly brighter at the start.

Compare this with `.attack( )` from lesson 5: `.attack( )` controls **loudness**, and `.lpenv( )` controls **brightness**.

## Keep the notes, change the brightness

This kind of bass usually repeats one set of notes from start to finish and gets its variety from brightness. Over the next eight bars, the "ah-oo" in every note becomes more and more obvious:

[[code 3]]

(`range(0, 6)` rises from 0 to 6 at a steady speed. The `rangex` from lesson 8 suits large values such as those in `.lpf( )`, and it can't start from 0.)

You now have three ways to vary the same set of notes: change the bass notes (lesson 4), brighten gradually (lesson 8), and make each note go from bright to dark (this lesson). If you alternate them, one bass line can hold attention for several minutes.

## Combining it with other parts

| Used with | How |
|---|---|
| Changing bass notes | While the "ah-oo" is very obvious, keep the notes the same. Change only one thing at a time |
| The tune | This kind of bass attracts a lot of attention. Use it as the lead and let the tune rest |
| `.duck()` | An excellent match. The bass drops when the kick hits, then recovers |
| Choice of sound | Use one rich in overtones, such as `acid` or `sawbass`. `sub808` has very few, so the effect is weak |
| `pluck` | Its sound is already made this way: bright at the start, then dark at once. Real strings behave the same way |

## Now try it

1. In the box that uses `.lpenv(5)`, add `.lpdecay(.4)` at the end, then try `.lpdecay(.05)`.
2. Add `.lpq(slider(14, 0, 25))` and adjust it by hand. Take care, because larger numbers sound harsher.
3. Use your own notes, four per beat, with most of them the same.

## Listening quiz

[[quiz 1]] In which one does every note **go from bright to dark**?
= B. In A, every note stays equally dark from start to finish.
[[end]]

## Key points

- `.lpenv( )` makes each note go from bright to dark.
- Changing only the brightness, without changing the notes, can give plenty of variety.

:::more Where acid comes from
In the 1980s Roland made a small bass machine called the TB-303. It was meant to replace a bass player, but it sounded very unlike a bass, sold poorly and was discontinued in 1984. Later, several musicians in Chicago bought cheap secondhand machines and turned the knobs while they played, which created a new kind of dance music called acid. Phuture's "Acid Tracks" from 1987 uses this machine.

The `acid` instrument works on the same principle: a sound rich in overtones goes through `.lpf( )`, and each note goes from bright to dark.

Source: [Roland TB-303](https://en.wikipedia.org/wiki/Roland_TB-303)
:::

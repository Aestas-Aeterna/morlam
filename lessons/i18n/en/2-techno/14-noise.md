# 14 · Noise: sound without pitch

Wind, waves and rain can be loud or soft, bright or dark, yet you can't sing the note they make.

Lesson 9 explained that the overtones of a note are neatly arranged at two, three and four times its frequency. Sounds like wind contain **a little of every frequency**, and none stands out, so you don't hear a pitch. This is called **noise**.

[[code 1]]

`fizz` is a small amount of high-frequency noise, like the sound of opening a can of soda. `x` is a short hit and `o` a long one.

Snares, hats and claps contain noise too. Because noise has no pitch, it doesn't clash with any tune. **When a tune already has many notes and you want more energy, add noise.**

## Noise that gradually brightens

Apply the gradual brightening of lesson 8 to noise, and it sounds like a rising wind:

[[code 2]]

`riser` brightens for up to 4 seconds and then stays at its brightest. `faller` does the opposite. It gradually darkens over the full length you write:

[[code 3]]

In the first four bars, `riser` brightens and then holds at its brightest, which gives the feeling that something is coming. The kick stops in the fourth bar. In the fifth, the kick and bass enter together while `faller` gradually darkens, which gives a feeling of arrival.

(`.mask( )` decides which bars sound: `0` is silent and `1` plays.)

## The advantage of noise

The gradually brightening bass in lesson 8 also builds expectation, but the bass itself has to keep changing. `riser` is an extra sound, so **the instruments already in place can play as usual**.

## Combining it with other parts

| Used with | How |
|---|---|
| Kick | Remove the kick in the last bar of `riser`, and it returns with more force (lesson 11) |
| Gradually brightening bass | Start and end it together with `riser` for a stronger effect |
| First beat of the next section | Bring in the new section as soon as `riser` stops. If nothing follows, the result is a letdown |
| Silence | Another approach: leave one beat empty after `riser`, then begin the next section |

Save this sound for the biggest change in a song. If it comes every four bars, listeners stop expecting anything.

## Now try it

1. Let `riser` sound only in the last eight beats: `'~ ~ ~ ~  ~ ~ ~ ~  1 _ _ _  _ _ _ _'`. Then try only the last two beats, with `~` everywhere before them. Which version has more tension?
2. In the first box that uses `riser`, let the kick play on through the fourth bar. How much of the effect is lost?
3. Make the sound of waves with `riser.play('1 _ _ _  ~ ~ ~ ~')` and `faller.play('~ ~ ~ ~  1 _ _ _')` at a tempo of 60.

## Listening quiz

[[quiz 1]] Which one feels as if **something is coming**?
= B, where `riser` gradually brightens. A gradually darkens.
[[end]]

## Key points

- **Noise** has no pitch and fits any tune.
- `fizz` is high-frequency noise that can mark the beat like a hat. `riser` gradually brightens, and `faller` gradually darkens.
- When `riser` stops, start the new section at once or after a single empty beat.

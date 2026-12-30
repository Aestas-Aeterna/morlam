# 2 · Add sounds between the beats

A kick drum on its own becomes monotonous within thirty seconds. The easiest place to add a sound is where the kick is silent. The kick falls on the beat, so **the new sound goes between two beats**.

[[code 1]]

A `hat` is a pair of small cymbals clamped together. Its sound is short and bright, and here it falls exactly halfway between two beats.

The kick is low, the hat is high, and they alternate: boom, tss, boom, tss. The ching in lesson 5 of Start from Zero played in the same place. **Thailand's small cymbals and techno's hat fall at exactly the same moment.**

## Add a snare on beats two and four

[[code 2]]

`snare` is the snare drum. It plays on beats two and four, which is also where concert audiences usually clap.

The four kicks are identical. With the snare added you hear "boom, **BAP**, boom, **BAP**", so beats one and three can be told from beats two and four.

The snare sounds together with the second and fourth kicks, yet it isn't covered up, because the kick is very low and the snare is much higher. Sounds only cover each other when they're **close in pitch**.

## Make the hat busier

At the moment the hat plays once per beat. Divide each beat into four steps and add more hits:

[[code 3]]

Four characters make one beat. The first group, `x~XX`, reads: quiet, empty, **loud, loud**.

The `x` on the first step of each beat does sound together with the kick, but it's quieter than `X`. The louder hits all come in the second half of the beat, so the hat still seems to alternate with the kick. The empty `~` matters too. With every step filled, you get this:

[[code 4]]

All four steps now sound, equally loud. The result is noisier and has less movement. It suits a passage that needs to grow more intense. The rest of the time, leave some steps empty so there's something left to add later.

## What each of the three instruments does

| Instrument | What it does |
|---|---|
| kick | Marks the beat |
| snare | Marks beats two and four |
| hat | Sets the intensity: the denser the hits, the more intense |

When you want more intensity, **change the hat first** and leave the kick as it is if you can.

## Now try it

1. Write a four-step hat group and repeat it four times. Each group needs at least one `~`, and the louder hits go in the second half of the beat.
2. Change only the last beat so the bar ends differently: `x~XX x~Xx x~XX xxXX`.
3. Change `hat` to `ching`, change `X` and `x` to `o`, and delete `.bank('tr909')`. This pairs a drum machine with the small cymbals of Isan.

:::more One possible answer
Each group is `~xX~`: the first step is left to the kick, the third is the loudest, and the fourth is empty. The first three beats are the same, and only the last one changes.

[[code 5]]
:::

## Other uses

When the tune is simple, with one note per beat, the hat can be busier. When the tune has many notes, `~x ~x ~x ~x` is enough for the hat.

At a tempo of 80, the same hat pattern sounds close to hip-hop.

## Listening quiz

[[quiz 1]] The two hats are equally dense. Which one has its louder hits in the **second half of the beat**?
= B. Its louder hits fall exactly halfway between two kicks. In A, the louder hits sound together with the kick.
[[end]]

## Key points

- Put a new sound where the other instruments are silent.
- The kick marks the beat, the snare plays on beats two and four, and the hat sets the intensity.

:::more If you know Strudel
`hat.hit('x~XX x~Xx')` is roughly `s("[hh ~ hh hh]*4")` with `gain` added. In Morlam a group is always one beat, not an equal share of the bar. `.bank('tr909')` works the same way as in Strudel.
:::
:::more What research says about kick and hat
Hans T. Zeiner-Henriksen of the University of Oslo in Norway has studied this "boom, tss" alternation. He points out that a kick on the beat and a hat between beats, taking turns, keep the body moving up and down: the head nods or the upper body bounces. The kick goes with the downward movement and the hat with the upward one.

Sources: [An analysis of a dance music groove](https://futurelearn.com/info/courses/music-moves/0/steps/12708), [chapter 6 of his thesis](https://uio.no/studier/emner/hf/imv/MUS2006/v14/litteratur/htzh-ch6.pdf), pages 161 to 163
:::

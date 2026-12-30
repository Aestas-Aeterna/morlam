# 15 · Sounds that open a new section

The last lesson said that something new has to enter when `riser` stops. This lesson introduces the sounds for that moment.

Some sounds belong neither to the tune nor to the drums. They appear once, at the start of a new section, to signal that the music is changing.

[[code 1]]

`quake` is a very low rumble. `toll` is a high bell that rings for a long time.

## Why the two are used together

`quake` is so low that at high volume you can feel it in your body. With a sound that low, however, it's hard to tell exactly when it starts.

`toll` is high, and the moment it's struck is very clear, so you know at once which beat the new section starts on.

Together they have both weight and precision. A kick drum sound works on the same principle, combining a low "boom" with a high "click". Without either one it loses its punch.

## Placing it on the first beat of a new section

[[code 2]]

`riser` gradually brightens and pauses for one beat. Then `quake` and `toll` sound together as the kick enters. Turn off the `door` line and listen again: the kick still enters, but the effect is weaker.

The beat before the hit should be **as empty as possible**, which is why `riser` ends with a `~`.

## Three other sounds

| Instrument | How it sounds | Where to put it |
|---|---|---|
| `zap` | Like a laser, falling quickly from a high pitch | The last beat before a new section |
| `impact` | One heavy hit | The first beat of a new section |
| `crash` | A large cymbal, very bright | The first beat of a new section |

[[code 3]]

On the last beat of the second bar, the kick and bass both stop, and only `zap` falls. On the first beat of the third bar, `crash` enters together with the kick.

Inside `section( )`, add `.once()` at the end so the sound plays only once in the whole section instead of repeating every bar.

An example is `section('drop', 8, drums(), toll.play('g5 _ _ _').once())`. The line is only one bar long, so without `.once()` it would start again in every bar.

## Planning a section change

| When | Sound | Effect |
|---|---|---|
| The four bars before | `riser` | Something is coming |
| The beat before | Silence, or `zap` | A brief empty space |
| The first beat | `quake` with `toll`, or `impact` with `crash` | Arrival |
| The two bars after | `faller` | The tension gradually eases |

You don't need all four steps every time. **One is enough for an ordinary change. Save all four for the most important one.**

## Now try it

1. In the box that uses `riser`, move `quake` and `toll` to the third bar. How does it feel when they sound before the tune has finished?
2. Keep only `toll`, then only `quake`. What is missing in each case?
3. In the first box, shorten both `quake` and `toll` to one bar so they sound in every bar: `quake.play('g1 _ _ _')`, `toll.play('g5 _ _ _')`. After several repeats, do you still notice them?

## Listening quiz

[[quiz 1]] Which one **adds `quake` and `toll`** on the first beat?
= B. The first beat has a low rumble and a bell.
[[end]]

## Key points

- `quake` is low and heavy, `toll` is high and precise, and the two work together.
- Use them only at the start of a new section, with one empty beat before them.

:::more What makes bells different
Lesson 9 explained that the overtones of an ordinary note are neatly arranged at two, three and four times its frequency. **A bell is different.** Its overtones are irregular, so you can roughly hear a pitch, but it isn't as definite as that of a string or a flute.

For the same reason, a bell clashes slightly with most tunes. Strike it once and let the sound die away naturally.
:::

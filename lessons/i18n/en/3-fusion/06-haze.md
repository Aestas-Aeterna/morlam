# 6 · Let a long note drift in pitch

The khaen's drone and techno's pad are both long notes in the background. If nothing about them ever changes, you soon stop hearing them. This lesson gives long notes a small, constant movement.

From here on, you'll build a new song step by step, "Fields at Night", at a slow tempo of 84. It begins with the long notes in the background:

[[code 1]]

`cosmos` is modeled on a synthesizer from a film score of 1979 and suits long notes. For now its pitch barely moves, which sounds a little stiff. Add `.haze()`:

[[code 2]]

The pitch now drifts gently up and down, without a regular pattern.

## How drift differs from vibrato

`1:shake` on the `so` ([Temple Fair lesson 4](course-1-morlam.html#04-hands)) and `.vib( )` on the voice ([Temple Fair lesson 15](course-1-morlam.html#15-singer)) also move the pitch up and down, but at a steady speed, and every wave is much like the last.

`.haze()` is **the sum of five wavers**, each at a slightly different speed. The pitch therefore moves sometimes more and sometimes less, and you can't hear a pattern in it.

`.detune( )` in [Techno lesson 23](course-2-techno.html#23-crowd) uses several voices at slightly different pitches, and the difference between them **stays the same**. With `.haze()`, the difference **keeps changing**.

For comparison, here is vibrato at a steady speed:

[[code 3]]

This vibrato is very regular, and you can hear its five or six waves per second. `.haze()` has no clear pattern and sounds more like an old cassette tape.

## How far and how fast

| You write | What it does |
|---|---|
| `.haze()` | the default, less than a half step up or down |
| `.haze(.2)` | a very small drift that only makes the sound softer |
| `.haze(.8)` | a large drift, like an old tape |
| `.haze('.6:3')` | how far, then after the colon how many times per second. The default is `.4` and about five or six times, so `3` is slower |

If the drift is too large, you can't tell which chord is playing.

## Use it on one instrument at a time

The other instruments need to hold their pitch. If all of them drift, the music sounds out of tune.

[[code 4]]

The phin is exactly in tune, and each of its notes has a clear start. The cosmos is a continuous sound whose pitch drifts. That makes them easy to tell apart even when they play together.

## Combining it with other parts

| Use with | How |
|---|---|
| Khaen drone | both are long background notes, so choose one |
| `.lpf( )` | a slightly darker sound makes a better background for the drift |
| Chord changes | leave the drift on. The pitch is already moving, so the moment of change is less noticeable |
| Main tune | avoid it here, or the right pitch becomes hard to hear |
| Drums | no effect, because most drums have no pitch |

## Now try it

1. Add `.haze()` to the tune as well. Does it still sound in tune?
2. Try `.haze('.6:2')` and then `.haze('.6:9')`, one slow and one fast. What's the difference?
3. Put it on `khaen.play(…)` and listen to the effect.

## Listening quiz

[[quiz 1]] Which one has a **drifting pitch**?
= A. The pitch keeps changing, without a regular pattern.
[[end]]

## Key points

- `.haze( )` makes the pitch drift gently up and down, without a regular pattern.
- Use it on one instrument at a time.

:::more Why five wavers are added together
The design comes from measuring a chord with a drifting pitch in an old film score. A single waver at a steady speed would repeat almost exactly. In the recording it didn't, and the loudness moved along with the pitch. Five wavers at different speeds, added together, come close to the measurement.
:::
:::more Where cosmos comes from
The sound is modeled on the synthesizer in a Soviet film score of 1979 (Artemyev, "Siberiade"). It's very simple: briefly bright at the start, then steady, with a pitch that wavers slightly four to five times a second. That was the year Artemyev began using a large synthesizer, the Synthi 100. Morlam doesn't use the original recording. It calculates the sound from the measurements.

Source: [Eduard Artemyev's Compositional Strategies](https://eefb.org/retrospectives/eduard-artemyevs-compositional-strategies/)
:::

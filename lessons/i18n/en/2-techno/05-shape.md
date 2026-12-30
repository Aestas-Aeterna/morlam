# 5 · How a sound starts and fades

The pad in the last lesson used `strings`, which sounds for as long as the note is written. Compare it with a plucked sound. Both play the same note at the same length:

[[code 1]]

[[code 2]]

`pluck` starts to get quieter as soon as it sounds. `strings` grows louder gradually, then holds for the written length.

Both are **synthesizers**, which make sound electronically. A real string gradually stops vibrating after it's plucked. Electronic sound has no such limit, so you can **freely set** how long it takes to grow and to fade.

`pluck` gets quieter because it's designed to imitate a real string.

## `.attack( )`: time to reach full volume

Here's the pad from the last lesson, played twice:

[[code 3]]

[[code 4]]

The first pad is there at once. The second takes 0.8 seconds to grow. `.attack( )` is **the number of seconds from silence to full volume**.

- **Very short**, like `.005`: you can clearly hear which beat it starts on. This suits drums, bass and tunes.
- **Very long**, like `.8`: you can't tell exactly when it starts. This suits long background sounds.

At a tempo of 120, one beat lasts 0.5 seconds. By the time a sound with `.attack(.8)` reaches full volume, its beat is long over, so it **can't mark the beat**.

## `.release( )`: time to fade away

`.release( )` sets **how many seconds a sound takes to disappear** after the note ends. Each number inside `< >` covers one bar, and the whole thing goes in quotes. The four bars below use 0.05, 0.3, 0.8 and 1.6 seconds, each longer than the last:

[[code 5]]

No notes are written on the last two beats of each bar. The first bar falls silent at once, while in the fourth you can still hear the sound fading.

| | Short | Long |
|---|---|---|
| `.attack( )` | Like a strike | Appears gradually |
| `.release( )` | Stops at once, clean | Fades gradually into the next note |

If the release is too long, the next chord starts before the last one has faded, and the overlap sounds blurred. In that case, shorten `.release( )`.

Instruments that get quieter by themselves, like `pluck`, are almost inaudible before the written length is over, so changing `.release( )` has little effect. To make them last longer, use `.decay(.8)`, which lets the sound take 0.8 seconds to get quieter.

## Putting it together: short bass, long pad

[[code 6]]

The bass has a clear start and a clean stop, so it marks the beat. The pad appears and fades gradually, so it doesn't draw attention to itself. The two sound at the same time and still remain distinct.

## Settings for different instruments

| Instrument | `.attack( )` | `.release( )` |
|---|---|---|
| Bass | Short | Short, to leave time for the kick |
| Pad, long chords | Long | Start with 0.5 seconds: the sound doesn't break off when the chord changes, and it doesn't overlap the next chord for too long. Shorten it if it sounds blurred |
| Lead tune (next lesson) | Short | Depends on whether it should run into the next note |
| Long sounds with `.duck()` | Either | Longer, so the rise and fall in volume is easy to hear |

## Now try it

1. In the box above, add `.attack(.2)` at the end of the `bass` line. Can you still hear the beat?
2. Use the same setting on a drum: `kick.hit('X X X X').attack(.2)`.
3. Choose an instrument you like and change only these two numbers until you can't recognize the original sound.

## Listening quiz

[[quiz 1]] In which one does the sound **grow gradually**?
= A, which takes one second to grow. B is at full volume from the start.
[[end]]

## Key points

- **Synthesizer**: an instrument that makes sound electronically. You can set how long it takes to grow and to fade.
- `.attack( )`: seconds to reach full volume. `.release( )`: seconds to disappear.
- Sounds that mark the beat should be short. Background sounds can be long.

:::more Why the start of a sound matters
A 2019 experiment removed different parts of instrument sounds and asked listeners to identify the instrument. With only the middle and no start, correct answers fell by about a quarter. The author points out that what matters is not only the "click" at the very front, but also the way the sound takes shape after it. There's also a well-known demonstration in which every note of a piano recording is played backwards. The pitches don't change at all, yet it sounds more like an organ.

Together the four numbers are called an envelope: attack (the start), decay (the drop), sustain (the volume that is held) and release (the fade). Strudel has all four, written the same way.

Sources: [Siedenburg 2019](https://zenodo.org/records/3860853), [the backwards piano (ASA demonstration)](https://ccrma.stanford.edu/%7Emalcolm/correlograms/text/54%20Effect%20Of%20Tone%20Envelope%20On%20Timbre.html)
:::

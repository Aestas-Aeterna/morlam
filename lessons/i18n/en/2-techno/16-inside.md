# 16 · Distance indoors

Close your eyes and clap once, and you can roughly tell whether you're in a bathroom or a sports hall. Sound bounces off the walls, and the larger the space, the longer the reflections last. This is called **reverb**.

Here's the same clap, first one meter away, then fourteen meters away in a large warehouse:

[[code 1]]

[[code 2]]

Both are **equally loud**. The difference is the amount of reverb.

`.indoor(14)` means indoors, at a distance of fourteen meters.

## Why more reverb sounds farther away

Sound reaches your ears along two paths:

1. **Directly.** This sound is very clear: you can tell what it is and exactly when it happened.
2. **After bouncing off the walls.** This sound is reflected many times, arrives from every direction and blends into one long tail.

When the person clapping is close, most of what you hear is the first kind. As the distance grows, so does the share of the second. Indoors, this is an important clue for judging distance.

When a sound really moves away, it also gets quieter. In a song, however, turning a sound down doesn't change its share of reverb, so it seems to be "played softly" rather than "far away".

| Code | What it controls |
|---|---|
| `.gain( )` | Loudness |
| `.lpf( )` | Brightness |
| `.indoor( )` | Distance |

Each of the three can be adjusted separately.

## Change the distance with a slider

Drag the slider to move the tune from right in front of you to the far end of the warehouse:

[[code 3]]

(Press "Edit" and then "Play", and the slider appears. `slider(4, 1, 16)` means 4 meters now, 1 at the nearest and 16 at the farthest. If you drag it during playback, even a note that is already sounding changes.)

## Two indoor spaces

| Code | Space | Farthest distance |
|---|---|---|
| `.indoor(8)` | A large warehouse with longer reverb | 16 meters |
| `.indoor(2, 'room')` | A small room with very short reverb | 4 meters |

Here's the same snare, first in the warehouse and then in the room:

[[code 4]]

[[code 5]]

The snare in the warehouse sounds wide and powerful. In the room it sounds very close, as if played beside you. Early techno parties were often held in empty warehouses, so warehouse reverb suits this music well.

## Which instruments to add it to

Reverb continues for a second or two after a sound stops. When an instrument plays quickly, each new note arrives before the tail of the last one has faded, and the result easily becomes blurred. So not every instrument should have it:

[[code 6]]

- **Kick and bass: no reverb**, so they stay clear.
- **Clap: 6 meters.** There are only two claps per bar, far enough apart that the reverb of one is already faint when the next arrives.
- **The chord every two bars: 14 meters.** It plays so rarely that the reverb can be long.

## Walking in from outside

Outside the door, the wall blocks the high frequencies, so the music is muffled, and it's also farther away. Group the instruments with `stack( )`, and you can add both settings once at the end:

[[code 7]]

The outside section has an extra `.lpf(500)`. The sound is muffled because **the wall blocks it**, which has nothing to do with distance. That's why brightness and distance are set separately.

## Combining it with other parts

| Used with | How |
|---|---|
| Echo (lesson 7) | Echo is heard as **separate repeats**, while reverb is **one continuous tail**. Choose one of the two for each sound to avoid blurring |
| `.release( )` | Shorten the notes that have reverb |
| `toll`, `impact` | Add `.indoor(14)` to the hit that marks a section change, and it immediately suggests a large space |
| Section changes | Place everything far away in one section and close in the next, as if walking inside |
| Outdoors | With no walls there's no reverb, so the effect is different: [Temple Fair lesson 9](course-1-morlam.html#09-outside) |

## Now try it

1. Add `.indoor(12)` to the kick, as if you were standing at the back of the dance floor. Remove it, and you're back at the front.
2. Use `.indoor('<1 4 8 16>')` to move farther away with each bar.
3. Place the fast acid bass 16 meters away. Can you still make out every note?

## Listening quiz

[[quiz 1]] Which one is **farther away**?
= A. It has more reverb.
[[end]]

## Key points

- **Reverb** is the blended tail of sound reflected from the walls.
- `.indoor(meters)` sets the distance indoors. Farther means more reverb at the same loudness.
- Leave the kick and bass without reverb. Instruments with few notes can be far away.

:::more How the distance is calculated
In a real space, the direct sound gets quieter with distance while the reflections stay roughly the same, so the overall volume drops too. Morlam uses only **the ratio between the two** and restores the overall volume. Distance is set with `.indoor( )` and loudness with `.gain( )`, so an instrument placed far away doesn't vanish. This is a choice made for musical reasons, not the result of a measurement.

The low-frequency reverb of the warehouse is also deliberately short, because rhythm easily becomes blurred in places where low sounds linger.

Strudel already has `.room( )` and `.size( )`, for the amount of reverb and the size of the room. `.indoor( )` uses the same functions, but you set a distance and the other values are calculated for you.

Source: [A review of auditory distance perception (Kolarik and others)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4744263)
:::

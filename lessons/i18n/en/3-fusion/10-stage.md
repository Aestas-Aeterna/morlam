# 10 · Left and right, near and far

[Start from Zero lesson 17](course-0-trunk.html#17-front) used loudness to decide which instrument is the lead. Since then, three more ways have come up:

| You write | What it controls | Lesson |
|---|---|---|
| `.lpf( )` | bright sounds stand out, darker ones become background | [Techno 8](course-2-techno.html#08-light) |
| `.pan( )` | left or right | [Temple Fair 7](course-1-morlam.html#07-sides) |
| `.outdoor( )`, `.indoor( )` | near or far | [Temple Fair 9](course-1-morlam.html#09-outside), [Techno 16](course-2-techno.html#16-inside) |

This lesson combines them. First, listen to "Fields at Night" with every instrument in the middle and at the same distance:

[[code 1]]

Every instrument can be heard, but they're all crowded together. Now spread them out:

[[code 2]]

The phin and the drum haven't been touched, yet they sound closer. **The others are now farther away and slightly quieter, and by comparison these two seem near.** To compare distance alone, set `.gain( )` back to the values in the first box.

## The order of decisions

Decide four things, in this order:

1. **Which instrument is the lead?** Choose only one, place it nearest, and leave it without any settings.
2. **Which instruments carry the beat?** They should be near as well. A drum placed far away loses the sharp start of each hit, and the beat becomes unclear.
3. **Which are background?** Place them far away, for example pads, drones and chords.
4. **The rest** go in between, at about 20 to 30 meters, spread to the left and right with `.pan( )`.

Distance doesn't lower the loudness by itself, so turn the background down with `.gain( )` as well.

## One kind of space for each section

With the phin in a small room, the drum in a large warehouse and the khaen in a field, the sounds get confusing when they play together. The listener can't tell where the music is.

So **choose one kind of space for each section**, all indoors or all outdoors, and vary only the distance. To change the space, wait for the next section and change everything at once:

[[code 3]]

In bar five the reverb disappears and the background is suddenly far away. The tune is exactly the same, but it feels like stepping out of a house into the open.

## Move a whole section away

To end like a parade walking off, wrap the instruments of a section in `stack( )`, then lower the loudness and increase the distance of the whole group. In the box above, replace the `outside` section with this line:

```text
section('leaving', 4, stack(tune(), drum()).gain('<1 .7 .4 .2>').outdoor('<8 25 60 120>')),
```

Over four bars, each one is quieter and farther away than the last.

## Now try it

1. Change the lead. Remove `.outdoor(30)` and `.pan(.75)` from `drops`, add `.outdoor(100)` to the phin, and turn the phin down.
2. Place every instrument at 100 meters. With no near sound to compare with, can you still hear the distance?
3. Take [Road After Rain](#05-road) and add only distance, leaving everything else as it is. Does `rest stop` belong indoors or outdoors?

## Listening quiz

[[quiz 1]] Which one has **both near and far**? (Headphones recommended.)
= B. The background is 200 meters away, and the phin is right in front of you.
[[end]]

## Key points

- A sound seems near only when there's a far one to compare it with.
- Use one kind of space per section and vary only the distance. If the space changes, change it for everything when the next section begins.
- Keep the lead and the beat near. The background can be far away.

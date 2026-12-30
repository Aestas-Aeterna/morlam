# 9 · Distance outdoors

The last song walked to the river, but the sound didn't feel as if it were **outdoors**. This lesson adds a sense of distance.

Here is the same khaen, first one meter away, then in the fields a hundred and twenty meters away:

[[code 1]]

[[code 2]]

(The difference is clearer with headphones.) `.outdoor(120)` places the sound outdoors, a hundred and twenty meters from you.

## Distance isn't the same as loudness

The two examples are **almost equally loud**. The far one isn't muffled, and neither has **any echo**, because open ground has no walls to send the sound back.

The sense of distance comes from other changes:

- The start of each note gets **softer**. Up close you can hear the moment when the breath begins. From far away you can't.
- The sound gets **thinner**, with less in the middle and low range.
- The high part **wavers** slightly, as if you were listening through wind.
- A sound that was spread wide from left to right shrinks to **a single point**.

Heard one after the other, the two examples don't differ much. Put a near sound and a far sound together, and the difference is easy to hear:

[[code 3]]

The ponglang is right beside you, and the khaen answers from far away. **You need a near sound to compare with before another one can seem far.**

In real fields, a far sound is also quieter. In a song, you control the two separately:

| What you want | Use |
|---|---|
| a sound that's outdoors and far away | `.outdoor( )` |
| a quieter sound that lets other instruments stand out | `.gain( )` |

Because the two are separate, a far instrument can still be the lead. Even a hundred meters away, you hear it clearly.

## Two kinds of outdoors

| You write | Suits | Farthest |
|---|---|---|
| `.outdoor(80)` | wide open fields | 200 meters |
| `.outdoor(20, 'field')` | the open ground beside a temple; at the same distance it sounds close to the open field | 50 meters |

The number can also be a slider: `.outdoor(slider(30, 1, 200))`. Drag it while the music plays, and even the notes that are sounding change with it.

## From far to near

Now a parade approaches from a distance. This time two things change together: it gets nearer, and it gets louder.

[[code 4]]

Each number inside `< >` lasts one bar. `.outdoor( )` and `.gain( )` both come after `stack( )`, so **the whole group** changes together.

If you remove `.gain( )` and keep only `.outdoor( )`, the start of each note gradually becomes clearer, but the loudness never changes. That's less convincing, because when a parade really comes closer, both change.

## Combining it with other parts

| Use with | How |
|---|---|
| `.pan( )` (lesson 7) | it sets the direction, and `.outdoor( )` sets the distance. The farther the sound, the smaller the difference between left and right. At 150 meters it's almost in the middle |
| Several instruments | keep one near and place the others far away |
| Drums | keep the drums that drive the rhythm near, and put background sounds far away |
| Rests | pause the near instrument while the far one plays. If both play all the time, you can't tell near from far |
| Indoors | walls send the sound back, and the effect is different: [Techno lesson 16](course-2-techno.html#16-inside) |

## Now try it

1. Take the example of the approaching parade and write both rows of numbers in reverse. The parade now walks away, which makes a good ending.
2. Go back to the last song and add `.outdoor(40)` to the so in the final `river` section.
3. Take the call and response from lesson 5. Put the leader at 2 meters and the answer at 60, as if they were calling across a field.

## Listening quiz

[[quiz 1]] Which one is **far away**? (Wear headphones.)
= B. The start of each hit is softer, and the sound is thinner. A is right in front of you, and every hit is clear.
[[end]]

## Key points

- `.outdoor(meters)` sets the distance outdoors.
- Distance and loudness are controlled separately, by `.outdoor( )` and `.gain( )`.
- After `stack( )`, they change the whole group together.

:::more How this differs from real air
Real air absorbs high frequencies, and far sounds also get quieter and arrive late (about 0.3 seconds late at a hundred meters, which is why you see fireworks before you hear them). In a song, these effects cause trouble: the lead is hard to hear, the sound is muffled, and it falls out of time with the other instruments. So Morlam keeps only four changes: a softer start, a thinner sound, a wide sound that shrinks to a point, and a slight waver in the high part. The sound is always on time.

These choices serve the music. They aren't a calculation of how real air behaves.

Source: [Intensity and Distance (Sound textbook)](https://pressbooks.pub/sound/chapter/intensity-and-distance-april-2019-version)
:::

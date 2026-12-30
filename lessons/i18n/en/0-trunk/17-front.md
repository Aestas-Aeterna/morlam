# 17 · Loudness and the lead

As you add instruments, the tune gets covered up if they're all equally loud:

[[code 1]]

Add `.gain( )` to set the loudness of each instrument separately:

[[code 2]]

`1` is the original loudness, `.5` (that is, 0.5) is quieter, and `1.4` is louder.

## Choose the lead first

In this example:

- The **lead** is the phin's tune, `1.4`.
- The **kick drum and bass** stay at `1`. You rarely pay attention to them, but you'd notice at once if they were gone.
- The **drone and the so that follows the tune** are only `.5`, just loud enough to be heard in the background.

To bring out the lead, **first turn the other instruments down**, and raise the lead only if that isn't enough. If you only ever turn things up, everything ends up equally loud again, as in the first example.

## Now try it

Try a different lead. Make the so louder and the phin quieter, without changing any notes:

[[code 3]]

The tune and rhythm are the same, but your attention moves to another instrument. The sound that makes each instrument recognizable is called its **timbre**. The phin is plucked, so every note is loudest at the start, which suits fast notes. The so is bowed, so its sound grows gradually, which suits long phrases.

To adjust the loudness while you listen, replace the number with a slider: change `.gain(.5)` to `.gain(slider(.5, 0, 2))`. The three numbers are the current value, the smallest and the largest, and a slider you can drag appears on the page.

Finally, work on your own music. Put in your tune and choose one instrument as the lead. Only the lead may go above `1`. The kick drum and bass stay at `1`, and everything else goes below `1`.

## Listening quiz

[[quiz 1]] Two instruments play the same tune. In which one is the lead the so, the **bowed** fiddle?
= B. Both instruments play in A and in B, with the same notes. Only their loudness is swapped.
[[end]]

## Key points

- `.gain( )` sets the loudness.
- Have one lead at a time, and turn the other instruments down first.
- **Timbre**: the sound that makes each instrument recognizable.

Loudness is one way to keep instruments apart. You can also use left and right ([Temple Fair lesson 7](course-1-morlam.html#07-sides)), bright and dark ([Techno lesson 8](course-2-techno.html#08-light)), and distance ([outdoors](course-1-morlam.html#09-outside) and [indoors](course-2-techno.html#16-inside)), and finally [combine them all](course-3-fusion.html#10-stage).

:::more Four roles in a band
Music scholars divide the sounds of pop music into several roles: the **beat** (drums), the **bass**, the **sounds that fill the middle**, and the **tune**. Your song now has all four: kick drum and ching, haisong, khaen, and phin and so (the so follows the same tune). When a piece doesn't sound right, start by checking whether a role is missing and whether two instruments are competing for the same one.

Source: [Open Music Theory: Texture in Pop Music](https://viva.pressbooks.pub/openmusictheory/chapter/texture-in-pop-music/) (citing Moore 2012; the book also has a fifth role, novelty, for sounds that appear now and then in answer to the tune)
:::

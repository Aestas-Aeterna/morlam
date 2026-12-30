# 13 · Slides

The "ah-oo" bass from the last lesson originally came from a small machine called the TB-303. That machine has another switch, which decides **whether one note slides into the next**. Listen first without slides, then with them:

[[code 1]]

[[code 2]]

In the first version the pitch jumps from step to step, as on a piano. In the second it moves gradually from one note to the next, like a singer connecting two notes.

`.glide(.09)` means the slide into a note takes 0.09 seconds. With just `.glide()`, the default is 0.07 seconds.

## Only connected notes slide

Look at `f1~g1~` on the fourth beat. The two notes differ in pitch, but there's a `~` between them. The first note has already stopped, so the second doesn't slide.

**To get a slide, write two notes next to each other. To avoid one, put a `~` between them.** In the example above, the `g2` on beats one and three slides, as do the first `g1` on beat two and the `f1` on beat four, because each directly follows another note. The second `g1` on beat two and the `g1` on beat four come after a `~`, so they don't slide.

## Tunes can slide too

[[code 3]]

The farther apart two notes are, the more noticeable the slide. `d5` and `c5` are neighbors, so the slide between them is subtle. `g5` and `d5` are farther apart, and the same 0.15 seconds is easy to hear. The largest leaps in a tune are therefore the best places for a slide.

## Slide time

| Seconds | How it sounds |
|---|---|
| `.03` | Barely audible, but the line is less stiff |
| `.07` | An audible slide, still quick |
| `.15` | A very noticeable slide |
| `.4` | Like a siren |

The faster the song, the shorter the slide should be. At the tempo used here, 126, one beat lasts 0.48 seconds and a quarter of a beat only 0.12 seconds. A slide of 0.4 seconds is still on its way when the next note arrives, so it sounds out of tune.

## Combining it with other parts

| Used with | How |
|---|---|
| `.lpenv( )` | One controls brightness and the other pitch. Together they make the acid sound |
| Octaves | The slide in `g1_g2_` is easy to hear, yet both ends are the same note, so it sounds natural |
| Echo | Use a little. Too much sounds blurred |
| `5:slide` on `phin` | Adding `:slide` after a number makes only **that note** slide. `.glide( )` slides all connected notes in the **whole line** ([Temple Fair lesson 4](course-1-morlam.html#04-hands)) |

## Putting it together

Here are eight bars. The bass has both the "ah-oo" and slides. The tune has only a few notes and leaves the rest of the time empty:

[[code 4]]

## Now try it

1. Replace the `hook` above with a tune of your own that has at least one big leap and at least one `~`.
2. In the bass, change `.glide(.09)` to `.glide('<0 .2>')`: one bar without slides, then one bar with slow slides.
3. Change the bass to `sawbass`, then to `sub808`. Which one has the clearest slides?

## Listening quiz

[[quiz 1]] Which one has **slides**?
= B. In A, the pitch jumps straight to the next note.
[[end]]

## Key points

- `.glide( )`: connected notes slide, and notes separated by `~` don't.
- The farther apart the notes, the more noticeable the slide.

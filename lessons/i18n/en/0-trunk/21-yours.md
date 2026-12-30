# 21 · Your song

Over the last twenty lessons, we've made a song together. Now make one that's **yours**.

You built a set of drums in lesson 7 and wrote a tune in lesson 14, and you can use both here. A button on the blank page below puts them in for you.

Answer these six questions in order. Earlier lessons have covered every one of them:

| Question | What you decide | Lessons |
|---|---|---|
| 1. How fast is it, and what do the drums play? | tempo, drums | 1 to 7 |
| 2. Which set of notes does it use? | `lai( )`, drone | 9, 14 |
| 3. What's the question? | a two-bar tune | 8, 10 |
| 4. What's the answer? | an ending that stops on `1` | 11 |
| 5. Which other instruments does it need? | bass, chords, instruments that follow the tune, voice, the lead | 12, 13, 16, 17, 20 |
| 6. Which sections pull back, and which are full? | sections, rules that change the music | 18, 19 |

## An example, step by step

This example starts from a single note and grows, step by step, into a song of forty-one bars. Listen to the result first:

[[listen 1]] Your song, forty-one bars

**Step 1: tempo and drums.** This song should move a little slower than walking pace, so the tempo is 96.

[[code 1]]

The long drum uses four kinds of hit: `X` is a strong hit, `x` is an ordinary one, `t` is a slap on the drumhead, and `g` is a light touch with the fingers. There's a sound at the start of every beat, and lighter hits fill in between.

**Step 2: choose a set of notes.** We use the brighter one, `sutsanaen`.

[[code 2]]

(The `home` before the colon is the name of this line, and the `home()` after it is the function you wrote. The two can have the same name.)

**Step 3: write the tune from its last note.** The tune will end on `1`, so write `1` first. Then, each time around, add one more note in front of it:

[[code 3]]

First `2` leads to `1`, then comes `3 2 1`, then `4 3 2 1`, and finally `5 4 3 2 1`. Every phrase arrives at the same note, but the way there gets longer and longer.

This method helps when you don't know how to begin: **the ending is already decided, so you only have to find a way to reach it.**

**Step 4: grow it into a full tune.** With the ending in place, add a middle and an opening in front of it:

[[code 4]]

- `tail()` is the ending and `middle()` is the middle, two bars each. Here `return` hands back a piece of text. It makes no sound until you put it inside `phin.play( )`.
- `tune()` joins a four-bar opening, `middle()` and `tail()`. **A function can use other functions.**
- The first four bars stop on `2`, which makes them the question. The last four stop on `1`, which makes them the answer ([lesson 11](#11-phrase)).
- `_4` holds the previous note until halfway through the beat, then changes to `4`.

You write the ending only once. When another section needs the same ending, use `tail()` again.

**Step 5: other instruments and sections.** Add a bass, then a wot that follows the tune with one note every two beats. The section `grow` uses the tune from step 3, `stop` leaves only the wot and the drone, and `together` has every instrument.

[[code 5]]

`stop` lasts only two bars, in which the wot plays the ending, `tail()`, over the drone. `grow` also ends by walking from `5` down to `1`, so the ending still sounds familiar when the wot takes it over.

## The full version

The complete song is made in the same way, with more variety:

| Section | Bars | Tune | Other instruments |
|---|---|---|---|
| `grow` | 8 | starts from one note and adds another each time | the drone, small cymbals and long drum come in one after another |
| `walk` | 8 | grows to eight bars | the bass comes in |
| `stop` | 2 | the wot plays the ending | only the drone |
| `together` | 8 | the full tune | the wot answers when the tune pauses |
| `everyone` | 8 | the same tune with many short notes added | the khaen plays a slow tune of long notes, and the bass starts to move |
| `shrink` | 7 | gets shorter each time, until one note is left | the instruments leave one by one |

The tune grows at the start and shrinks at the end, and it stops on the very note it began with. The song seems to return to where it set out.

The code is longer this time, and **you don't need to understand all of it**. Look at `song( )` at the bottom first, where the sections come in the same order as in the table. Then look further up for `grow()`, `tail()`, `middle()` and `tune()`.

[[code 6]]

A few things in it haven't come up yet:

| Written | What it does | Explained in |
|---|---|---|
| `1:shake`, `5:slide` | bring a long note to life; slide into the note | [Temple Fair lesson 4](course-1-morlam.html#04-hands) |
| `.style(.4, { drone: false })` | add only 40% of the ornaments, and turn off the phin's own drone | [Temple Fair lesson 4](course-1-morlam.html#04-hands) |
| `.avoid('grace')`, `.avoid('roll')` | leave out one kind of ornament | [Temple Fair lesson 4](course-1-morlam.html#04-hands) |
| `.gain('<0 0 .4 .4>')` | use one loudness per bar; `0` is silent | [Techno lesson 8](course-2-techno.html#08-light) |
| `.pan(.7)` | place the sound to the right; `0` is far left and `1` is far right | [Temple Fair lesson 7](course-1-morlam.html#07-sides) |
| `.swingBy(.08, 8)` | play the second and fourth steps of each beat slightly late, for a more natural rhythm | [Temple Fair lesson 8](course-1-morlam.html#08-river) |

## The blank page

This is the space for your own song. It holds a very small one for now, and you can replace its parts with yours one at a time. The browser on this computer remembers what you write. To keep it as a file, press **Save**.

[[code 7]]

## When you're stuck

You don't have to invent something new. Start by changing a tune you already have:

| Method | What to do | Example |
|---|---|---|
| Repeat | play it again | `1 23 5 _  1 23 5 _` |
| Write from the ending | choose the last note first, then add one more in front each time | `2 1` becomes `32 1` becomes `4 32 1` |
| Move up or down | add one to every number (above `5` comes `1'`, and then you need double quotes around the tune) | `1 2 3` becomes `2 3 4` |
| Go backwards | play it from the end | `1 2 3` becomes `3 2 1` |
| Take a piece | keep only the short part you like best and repeat it | `23 23 23 _` |
| Fill in | add a few steps between two notes | `1 5` becomes `12 35` |
| Swap one note | change only the last one | `3 21 1` becomes `3 21 5` |
| Take one out | replace a note with silence | `1 23 5` becomes `1 ~3 5` |

## How to check your work

- With the computer off, can you still hum the tune?
- Take one instrument out. Is the song worse without it? If not, you may not need it.
- Does it make you want to move?

## Seven small challenges

Give each one twenty minutes. When the time is up, press **Save** and leave it as it is. The rules are strict so that you have fewer decisions to make and can start sooner.

| | Challenge | What you practice |
|---|---|---|
| 1 | Only drums, with three instruments. Once in the eight bars, the rhythm suddenly thins out | taking turns, contrast |
| 2 | Write a question and an answer using only the three notes `1 2 3` | repeating with a small change |
| 3 | Give one tune three different basses | how the bass makes a tune brighter or darker |
| 4 | Only one instrument changes, and all the others hold long notes | bringing out the lead |
| 5 | Write a passage at tempo 80, then change it to 130, and adjust it until it sounds good at both | tempo, splitting the beat |
| 6 | Choose an English sentence you heard today and set it to a tune | stress, breathing |
| 7 | A one-minute song (at tempo 110 a bar lasts about 2.2 seconds, so about 28 bars): one instrument, all of them, fewer, then all of them again | sections |

When you've done all seven, pick the one you most want to hear again and make it into a full song.

:::more One possible answer to challenge 2
It uses only three notes. Both phrases open the same way, but the question stops on `2` and the answer stops on `1`. The rhythm is always two short notes followed by a long one.

[[code 8]]
:::

## Where to go next

You've now learned the basics. Three more parts follow, and you can choose by what interests you:

- **[Temple Fair Dances](course-1-morlam.html)**: the drums of Isan temple fairs, playing techniques, left and right, and outdoor sound. You'll make four songs.
- **[Techno](course-2-techno.html)**: bass, bright and dark, echo, slides, indoor sound, and how to make a long track with just a few instruments. You'll make five songs.
- **[Morlam × Techno](course-3-fusion.html)**: the two kinds of music combined. It's best to finish the other two parts first. You'll make six songs, and the last one is your own.

To check what you've learned first, try the six review questions in the [Cheat sheet](#22-sheet).

:::more Where the "When you're stuck" table comes from
It's adapted from a list that the composer Laurie Spiegel put together in 1981. She listed the ways composers often change a tune, hoping that future music software would offer them all. This course uses the ones a beginner can try right away, with its own examples.

Source: [Spiegel, Manipulations of Musical Patterns](https://continuum-hypothesis.com/music/spiegel_manipulations_of_musical_patterns.pdf)
:::

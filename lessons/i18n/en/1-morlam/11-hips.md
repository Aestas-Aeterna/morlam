# 11 · Drums for a duet dance

(Advanced) The music so far was for walking. Now the parade stops, and two people dance face to face. This kind of dance song is called **เต้ย** (toei), a duet in which a man and a woman tease each other.

First, listen to where this is heading, a set of three toei:

[[listen 1]] The finished song from lesson 17: Toei Sam Jangwa, three toei in a row

The walking drum is very regular, with a sound at the start of every beat. Toei has more sway in its steps, so its drum pattern is different.

## Compare the two patterns

This is the walking drum from lesson 1:

[[code 1]]

And this is the toei drum:

[[code 2]]

Only two things are different:

1. The `t` in the third beat is now `x`, so the slap has become a low sound.
2. **The start of beat four is silent.** Only the hit at the half beat remains.

## Why fewer hits make you move more

The first three beats all start with a drum hit, so you expect a fourth. When it's due, the long drum is silent and comes in half a beat later. Your foot comes down anyway and fills in the missing hit.

Taking an accent off the beat, or moving it between two beats, is called **syncopation**.

The number of gaps matters. With none, the pattern is as regular as the walking drum. With too many, you lose the beat. This one has a gap on one beat only, after three clear ones, and the balance is right.

## Other instruments hold the beat

Add the ramana and the small cymbals:

[[code 3]]

While the long drum leaves out beat four, the ramana and the ching both play right on it, so the beat stays clear. Whenever you use syncopation, **make sure another instrument is on the beat**.

## Add a fill every eight bars

A rhythm that repeats without change stops catching the ear after a while. Drummers usually vary their pattern every few bars, and that variation is called a **fill**:

[[code 4]]

`.fill(8)` replaces the last of every 8 bars with a busier fill. If a section is exactly eight bars long, the fill tells you that the next one is about to begin. The next lesson uses it to change songs.

## Now try it

1. Move the gap to beat two: `x~~~ ~~x~ t~x~ t~x~`. Step along with it. What feels different?
2. Try leaving two beats empty: `x~~~ ~~x~ x~x~ ~~x~`. Can you still find beat one?
3. Put `_` in front of `big` and `bell` to silence them, and listen to that last pattern again. Is the beat harder to hold without them?

## Listening quiz

[[quiz 1]] In which one does the drum leave the **start of beat four empty**?
= A. Count one, two, three, four with the small cymbals. On four, the long drum is silent, and it comes in half a beat later.
[[end]]

## Key points

- **Syncopation**: leave a gap on the beat, and the listener fills it in.
- When one instrument is syncopated, another has to play on the beat.
- `.fill(8)` adds a fill every eight bars.

:::more What the research says
In one study, 66 people listened to 50 drum patterns with different amounts of syncopation. A **medium** amount made people want to move most and gave them the most pleasure. Very regular and very complex patterns both scored lower. This is an average, and individual tastes differ.

Source: [Witek et al. 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC3989225)
:::
:::more Where this pattern comes from
The long drum teaching material calls this the ลำเพลิน (lam phloen) pattern, but its notation has no `t` on the second beat. The ensemble's rhythm notation also gives this group of songs the ลำเพลิน rhythm, with the long drum hitting in different places. The description of a man and a woman teasing each other in song comes from sources about toei.

Sources: [Teaching material from a long drum class](https://www.slideshare.net/slideshow/ss-79015324/79015324), [Traditional Isan tunes (PDF in Thai)](https://media.bpi.ac.th/admin/attach/w2/f20180927192142_WbUG9EYvDA.pdf), [Percussion instruments (PDF in Thai)](https://media.bpi.ac.th/admin/attach/w2/f20180927174205_YV5j3ZiXgV.pdf)
:::

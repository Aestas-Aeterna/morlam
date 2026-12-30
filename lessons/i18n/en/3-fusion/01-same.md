# 1 · Start with what they share

Temple fair drums come from Isan, and techno comes from Detroit, a very long way away. Yet when you lay the two kinds of music on top of each other, they turn out to have things in common.

This part continues from **Temple Fair Dances** and **Techno** and uses what both of them taught. If you haven't done them yet, start with the first song in each: [Walking to the River](course-1-morlam.html#08-river) and [Last Train](course-2-techno.html#10-train).

First, listen to where this part leads:

[[listen 1]] The finished song from lesson 12: Fon Sai Jai cover

## The ching and the hat

Here is a techno rhythm:

[[code 1]]

And here is what the small cymbals play in an Isan long drum band, performed on the ching over the same kick drum:

[[code 2]]

In the picture, the ching's open hit (the hollow square) comes at **exactly the same moment** as the hat, right in the middle between two beats.

You can therefore swap the hat for the ching without touching the kick, and there's still a high sound between the beats.

## Common ground first, differences second

A usual way to mix two kinds of music is to take the most distinctive sounds of each and put them together. Often the result sounds like two songs playing at once.

It's easier to begin with what they share. List the instruments on each side that **do the same job**:

| Job | Temple fair | Techno |
|---|---|---|
| High sound between beats | ching | hat |
| Walking rhythm | klong | |
| A kick drum on every beat | | kick |
| Long note that keeps sounding | khaen drone | pad |
| Short phrase that keeps repeating | phin | hook |
| How the music gets livelier | instruments keep joining | take some away, then bring them back |

Two boxes are empty. Techno has no walking rhythm, and the temple fair has no kick on every beat. **Each side can supply what the other is missing.**

## Add the long drum to techno

[[code 3]]

This sounds a little crowded. The low hit of the long drum, `x`, is as low as the kick. On beat one they sound together, and on the other three beats the `x` fills the space between two kicks, so the low range is never empty. Techno lesson 3 dealt with the same problem, and one of its solutions works here: **separate them by pitch**.

[[code 4]]

`.hpf(260)` removes the lowest part of the long drum and leaves that range to the kick. The walking rhythm can still be heard.

**When two sounds do the same job, keep one.** Both the kick and the long drum had a low sound, so only the kick keeps its own. The long drum is still there, and its job is now the walking rhythm.

## Now try it

1. Try it the other way around. Take the low range out of the kick (`kick.hit('X X X X').hpf(200)`) and delete `.hpf(260)` from the long drum. Is the result closer to a temple fair or to techno?
2. Change the tempo to 100, then to 150. Which one feels less natural?
3. Choose two kinds of music you like and make the same table for them. Which boxes are empty?

## Key points

- To combine two kinds of music, look for what they share first.
- When two instruments do the same job, keep one.

:::more Why 130
Modern lam sing (fast mor lam with electronic drums and electric guitar) measures about 133 to 136, and techno is mostly between 120 and 150. A tempo of 130 feels natural in both.

Isan long drum bands use a type of small cymbal called ฉาบเล็ก (chap lek), whose open hit falls between the beats in the rhythm notation. Giving that pattern to the ching is an arrangement made for this course. The idea that the ching and the hat do the same job is also this course's own reading, not a research finding.

The distance between the two refers to the traditional small cymbals and early techno. No source found so far shows that either influenced the other. Today's mor lam bands, of course, all know electronic music.

Sources: [Percussion instruments of Isan bands (PDF in Thai)](https://media.bpi.ac.th/admin/attach/w2/f20180927174205_YV5j3ZiXgV.pdf), pages 6 and 9; [Carnegie Hall, Timeline of African American Music: Detroit Techno](https://timeline.carnegiehall.org/genres/detroit-techno)
:::

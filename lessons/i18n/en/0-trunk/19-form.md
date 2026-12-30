# 19 · The shape of a song

So far, your music has repeated without end. A complete song needs to **begin, grow, pull back and end**.

This doesn't take any new material. You only decide **which bars each instrument plays in**.

[[code 1]]

`section('name', how many bars, instrument, instrument, …)` is one **section** of the song, and `song( )` joins the sections in order.

## What each section contains

| Section | Bars | drone | tune | so following the tune | drums | bass |
|---|---|---|---|---|---|---|
| hello | 4 | ● | ● | | | |
| dance | 4 | ● | ● | | ● | ● |
| breath | 4 | ● | | ● | | |
| everyone | 8 | ● | ● | ● | ● | ● |

The tune is the same from start to finish, and so is the drum pattern in `beat()`. The sections differ only in which instruments play.

## What breath does

`breath` takes out the drums, the bass and the phin for four bars. Compared with `dance`, `everyone` adds only the so, and its drums and bass are identical. It sounds bigger mainly because it follows a quiet section.

**To make a section feel big, pull back in the one before it.** This is called **contrast**. In dance music, the moment when the kick drum and bass return together is called the drop, and it works in exactly this way.

## Now try it

1. Delete the `breath` line and listen to `everyone` again. Does it still feel as big?
2. Change the opening: on the line after `song(`, above `hello`, add `section('drums', 4, beat()),`. Keep the comma at the end.
3. Put in your own tune and drums, and arrange four sections with `section( )`. Describe them in a sentence first, for example "It starts with only drums, then the bass comes in", and then write the code.
4. Change the number of bars. Dance music mostly uses 4, 8 and 16, because that's how dancers are used to counting.
5. Add an ending: on the line after `everyone`, write `section('end', 4, khaen.drone()),`. With only the drone left, does it sound like an ending?

:::more One possible answer
The drums open the song, and then the bass joins. Before `everyone`, the drums and bass rest for two bars.

[[code 2]]
:::

## Key points

- `section( )` and `song( )` arrange sections into a song.
- **Contrast**: pull back first, and what follows feels bigger.

:::more Research on the drop
In one experiment, 24 people sat and listened to four dance tracks with a drop while researchers measured their skin response. The response was stronger during the drop than in the quiet section and the build-up before it. In all the tracks, the bass and kick drum are suddenly taken out and then gradually brought back.

Source: [Solberg and Dibben 2019](https://eprints.whiterose.ac.uk/145911/1/Solberg%26Dibben2019.pdf), pages 379 and 381
:::

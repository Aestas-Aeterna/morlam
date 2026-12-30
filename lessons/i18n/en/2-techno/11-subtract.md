# 11 · Vanished cover: start full, then take away

A temple fair procession keeps **adding** instruments and gets livelier as it goes. Techno often does the opposite: everything is there from the start, and then the sounds are **taken away one by one**.

Listen once. Everything plays for the first eight bars. Then the tune, kick and snare disappear together, leaving bass and hat. Two bars later only the bass is left, and finally everything returns:

[[code 1]]

The last four bars contain exactly the same sounds as the opening, yet they seem to carry more weight. The four thinner bars before them create the contrast.

## What happens when each sound is taken away

| Take away | Effect |
|---|---|
| The tune | Attention returns to the drums |
| The kick | Creates a sense of waiting |
| Kick and bass | Emptier still, with more anticipation of what comes next |
| All but one instrument | That instrument becomes the lead |
| Everything | Silence, waiting for the next beat |

**The sound that returns last seems the heaviest.** To make the kick stand out, bring it back last.

## How the whole song is arranged

Vanished has only four kinds of sound: tune, pad, bass and drums. The bass plays in two ways, either a new note every bar or `g` throughout. The pad appears only together with the tune. Arranging the song means deciding when each sound plays:

| Section | Bars | Tune | Bass | Kick | Snare | Hat |
|---|---|---|---|---|---|---|
| hook | 8 | ● | New note every bar | ● | ● | ● |
| beat | 8 | | Stays on `g` | ● | ● | ● |
| thin | 6 | | Stays on `g` | | ● | ● |
| stop | 2 | | Stays on `g` | | | |
| hook 2 | 16 | ● | New note every bar | ● | ● | ● |
| beat 2 | 8 | | Stays on `g` | ● | ● | ● |
| thin 2 | 6 | | Stays on `g` | | ● | ● |
| stop 2 | 2 | | Stays on `g` | | | |
| hook 3 | 8 | ● | New note every bar | ● | ● | ● |
| kick only | 8 | | | ● | | |
| beat 3 | 8 | | Stays on `g` | ● | | ● |
| hook 4 | 40 | ● | New note every bar | ● | ● | ● |

Three techniques here are worth learning:

1. **It opens with its most appealing tune.** Listeners remember it first, and then it's taken away.
2. **When there's no tune, the bass stays on `g` as well.** It starts changing notes again only when the tune returns, which makes the contrast very clear.
3. **The third time is different.** The first two times go beat, thin, stop. The third time only the kick is left, which breaks the pattern listeners have come to expect.

## The whole song

[[code 2]]

The code looks long, but it's mostly what you've already learned, put in order. The remaining pieces polish the sound:

| Code | What it does |
|---|---|
| `.clip(2.4)` | Lengthens each note so it overlaps the next, which sounds softer |
| `.juxBy(.9, …)` | Makes the left and right ears hear slightly different sounds, so the sound becomes wider |
| `.lpenv(.4)` | Makes each note a little brighter at its start (next lesson) |
| `.room(.25).size(.6)` | Adds a little reverb (lesson 16) |

Even with all of these deleted, the song would still be recognizable. So **finish the tune, bass, drums and order first, and add these effects last.**

:::more What the rest of the code does
| Code | What it does |
|---|---|
| `x => x.add(note(.1)).late(.008)` | The version for the right ear: slightly higher and slightly later, which creates the width |
| `.ftype('24db')` | Reduces the high frequencies more thoroughly |
| `.lpq(1)` | Slightly boosts the sound near the `.lpf( )` number |
| `.release(.3)` | Seconds the sound takes to disappear after a note ends |
| `.hpf(300)` | Reduces the low frequencies so the snare doesn't mix with the kick |
| `.orbit(3)` | Sends the tune to a separate channel, unaffected by the kick's `.duck()` |
| `.postgain(.5)` | Lowers the volume of the whole song so it doesn't distort |
:::

## Now try it

1. Replace the tune inside `tune` with the one you wrote in lesson 6.
2. Edit only `song( )` so that the first eight bars of `hook 2` have no kick. Replace that line with these two: `section('hook 2a', 8, tune(1.08), pads(.1), walking(), snares(1.5), hats(1)),` and `section('hook 2b', 8, hook()),`
3. Change the 40 bars of `hook 4` to 24 (exactly three rounds of the tune), then add an ending with only the tune and pad: `section('end', 8, tune(1.08), pads(.1)),`

## Key points

- Start with everything, take sounds away one by one, then bring them back.
- The same few sounds in a different order can become a different song.

You now know how a complete techno song is arranged. Later lessons explain the parts of the code that haven't been covered yet.

:::more What research says about taking away and bringing back
In one experiment, 24 people sat and listened to four dance tracks while their skin response was measured. Their response to the drop, the moment the bass and kick return, was stronger than to anything before it. What the tracks had in common was that they first took away the bass and kick and then brought them back.

Source: [Solberg and Dibben 2019](https://eprints.whiterose.ac.uk/145911/1/Solberg%26Dibben2019.pdf), pages 379 and 381
:::

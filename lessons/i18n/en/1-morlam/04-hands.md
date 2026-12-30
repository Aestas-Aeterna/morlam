# 4 · Playing techniques

The last lesson decorated a tune by **adding notes**. Players also have another way: they keep the same notes and change how they play them, for example by sliding up from below or joining two notes together.

First, here is a tune with no decoration at all:

[[code 1]]

`.plain()` plays exactly the notes you wrote and adds no decoration automatically.

The next version has almost the same notes, plus a few marks. A mark goes after the number, with a colon in between, for example `4:slide`:

[[code 2]]

The main notes haven't changed, but the second box has slides, joined notes and shakes, so it sounds closer to a real player.

## Four marks

| Mark | Effect |
|---|---|
| `4:slide` | slides up to 4 from a little below |
| `3:grace` | adds a very short neighboring note before the 3 |
| `(43)` | one pluck of the string for two notes, 4 and then 3, with no break between them |
| `1:shake` | makes a long note move instead of staying flat |

**Most marks belong on a long note or just before one.** That's where they are in the four bars above. The one exception is `3:grace` in the third bar: there's no long note there, so it gets the shortest kind of decoration. If every note has a mark, it's hard to tell which ones matter.

## What instruments add automatically

Without `.plain()`, Morlam's instruments add some decoration automatically, as real players do. You can set how much:

[[code 3]]

| You write | What it means |
|---|---|
| `.style(0)` to `.style(1)` | automatic decoration, from least to most |
| `.only('slide')` | only slides |
| `.avoid('roll')` | no rolls (the same note hit many times, very fast), but other decoration stays |
| `.plain()` | no automatic decoration, only the marks you wrote |

Words inside `( )` need quotes. Each instrument has its own automatic decoration: the phin has `'slide'`, `'grace'` (a short note in front) and `'bend'` (a string bend), the so has `'slide'`, the khaen and wot have only `'grace'`, and the ponglang has only `'roll'`. Inside `.only( )`, name something that the instrument supports. Otherwise nearly all of its decoration is turned off.

## Each instrument has its own technique

`1:shake` makes a long note move in whatever way suits the instrument. The phin bends the string, so the pitch curves for a moment. The so, a fiddle, uses vibrato: a finger rocks on the string, and the pitch wavers. A note on the ponglang, a xylophone, dies away soon after the hit, so a roll makes it last longer.

[[code 4]]

So there's no need to remember a different mark for each instrument. `:shake` works for all of them.

## Add notes or use marks

| | Adding notes (last lesson) | Using marks (this lesson) |
|---|---|---|
| Good for | fast tunes | slow tunes |
| Where | the second half of a beat | long notes and the ends of phrases |
| Too many, and | you can't hear the main notes | you can't tell which notes matter |

When a beat already has three or four notes, there's no time for a slide or a shake. So **leave busy beats unmarked and save the marks for long notes**. In this example, the first three bars have added notes, and the long notes in bars two and four have marks:

[[code 5]]

## Now try it

[[code 6]]

1. All four bars have a long note. Add marks to **only two of them**. Which two will you choose?
2. Change `phin` to `ponglang`, then to `wot` (the round panpipe). Which instrument's long notes sound best?
3. Change `.plain()` to `.style(.5)` and listen to what the instrument adds.

## How much decoration to use

- **One instrument plays the tune**: there's room for more.
- **Several instruments play the same tune**: use less. Each one slides at a slightly different time, and the sound blurs. [Lesson 6](#06-village) uses `.plain()` and `.avoid( )` for this.
- **Voice**: `( )` works here too, for one syllable sung on two notes.
- **Electronic sounds**: these techniques don't apply. Slides are written differently, as shown in [Techno lesson 13](course-2-techno.html#13-glide).

## Listening quiz

[[quiz 1]] Which line has **slides**?
= B. Every long note slides up from a little below. In A, every note starts right on pitch.
[[end]]

## Key points

- `3:slide` slides in, `3:grace` adds a short note in front, `( )` joins two notes, and `3:shake` makes a long note move.
- `.style( )` sets the amount of automatic decoration, and `.plain()` turns it all off.
- Put the marks on long notes.

:::more Where these techniques come from
Slides, string bends and touches of a neighboring note are all common techniques on the phin, so and khaen. Morlam keeps the techniques of each instrument in a table called the playing standard, and every mark refers to that table. That's why `3:shake` is a string bend on the phin, a tremble of the breath on the khaen, and a roll on the xylophone.
:::

# 25 · Full song: Clarity cover

This is the fastest song in the Techno part, with the heaviest kick. It's based on a hardstyle remix found online, and Morlam's instruments play "Clarity" by Zedd and Foxes. Hardstyle is a fast, forceful kind of dance music in which the kick itself has a pitch, like `hardkick` in lesson 20. Listen to the result first:

[[listen 1]] Clarity cover

This lesson combines what you learned in lessons 18 to 24. The song poses one problem: **with a heavy kick and a loud tune, how can both be clear?**

## Step 1: write the tune first

The original is sung. Here `beam` plays the tune, eight bars without drums for now. (The tempo of 141.834 was measured from the recording. 142 works too.)

[[code 1]]

Listen to bars three and four, then bars seven and eight. Both phrases end on `g4`. The first beat of the first bar is **empty**, so once the kick is added in the next step, you'll hear it first each time the tune starts again. Elsewhere the tune and the kick sound together, but the kick is very low and the tune very high, so they don't cover each other.

## Step 2: use the kick as the bass

This step uses `hardkick` from [lesson 20](#20-kick). The bass over four bars is `c a e e`, moving to `b` for the last half bar:

[[code 2]]

When the tune stops on `g`, the bass is on `e` or `b`, not `g`. So even though the tune is loud and bright, there's a touch of sadness in it. This is our own reading, and you can change the bass to compare (see number 2 under "Now try it").

## Step 3: make `zap` audible

In the bar before the drop, a falling `zap` sounds on every beat ([lesson 15](#15-door)). To make it easier to hear, this example combines it with the drop tune. The tune would normally cover it up, so on every beat the tune is briefly turned down:

[[code 3]]

`.duck()` usually goes on the kick, but it **works on any instrument**: when that instrument sounds, the others are turned down. `.orbit(3)` puts `zap` on its own channel. Without it, `zap` would turn itself down as well.

| Code | What it does | Why this number |
|---|---|---|
| `.duckdepth(.85)` | How much the volume drops | The tune is almost silent, so `zap` is clear |
| `.duckattack(.36)` | Seconds to recover | A beat lasts 0.42 seconds, so the tune is back just before the next one |

Remove `.duck()` and listen again. The notes haven't changed, but `zap` is almost inaudible. So **when a sound isn't clear, you can turn it up, or you can turn the others down**.

## Step 4: a dark opening that gradually brightens

[[code 4]]

The number that controls brightness starts at 700. It changes slowly at first and faster later, reaches its brightest in the seventh bar and drops slightly in the last ([lesson 8](#08-light)). The bass is silent for the first three bars and enters in the fourth. It's removed again in the last bar, so the kick that follows is more powerful ([lesson 11](#11-subtract), [lesson 24](#24-contrast)).

The first chord is written with six notes, but only four of them are different: `c e g b`. The others repeat them in another octave, which makes the chord sound wider.

## The whole song

| Section | Bars | Bass | What happens |
|---|---|---|---|
| `opening` | 8 | Long notes | Gradually brightens. In the last bar the bass stops and `zap` takes over |
| `drop` | 16 | The kick as bass | Switches to another tune, with every sound playing |
| `rest` | 8 | Long notes | No tune or kick. The notes of the chords are played one after another (an arpeggio), with quiet long chords in the background |
| `opening` | 8 | Long notes | Returns, this time brighter from the start |
| `drop` | 16 | The kick as bass | Everything comes back |

The code below is long and mostly detail, and **you don't need to understand all of it**. Start with `song( )` at the very bottom, which follows the same order as the table. Then find `dropTune()` (the tune from step 1) and `chords()` (the chords from step 4). The rest shapes the sound to bring it closer to the remix.

[[code 5]]

## How this kick is made

The full song doesn't use `hardkick`. Its kick is made of several parts that can be adjusted separately:

| Function | Its part of the sound |
|---|---|
| `hardKnock` | The hit at the start, with heavy distortion ([lesson 21](#21-rough)) |
| `kickBody` | The muffled middle |
| `hardTail` | The long pitched tail, which is the bass |
| `makeRoom` | Silent itself; it only turns the other sounds down |

`hardkick` is the first three parts combined into one instrument. It's enough for most purposes. Split it up only when you need to adjust the details.

## Why it's arranged this way

1. **`opening` and `drop` use two different tunes.** The first is lower and has fewer notes. The second is higher, has more notes and is louder.
2. **`rest` removes the tune and the kick at the same time.** The sixteen bars before it are very full. After eight bars with fewer sounds and an eight-bar `opening` that gradually brightens, the second `drop` feels powerful again.
3. **In the last two bars of each `drop`, the kick gets quieter with every beat.** This makes the move to the quiet section less abrupt.

| Used with | How |
|---|---|
| `hardkick` and the tune | The kick is heavy, so long notes suit the tune |
| `zap` and the tune | Choose the sound you want to bring out, and add `.duck()` to it |
| Wide chords (`.juxBy( )`, [lesson 11](#11-subtract)) | Place them at the left and right, and leave the center to the kick and the tune |
| `toll`, `quake` ([lesson 15](#15-door)) | They sound once, on the first beat of `drop`. `toll` also sounds once, quietly, at the start of the second `opening` |

## Now try it

1. Change `.duckattack(.36)` to `.05`, then to `.8`. What goes wrong when the recovery is too fast, and when it's too slow?
2. Change the four bars of `hardkick` to `g1 g1 g1 g1  a1 a1 a1 a1  c2 c2 c2 c2  d2 d2 d2 d2`. The tune hasn't changed at all. Does it still sound the same?
3. Remove `rest()` from `song( )`. Is the second `drop` still as powerful?
4. Use a tune of your own. Two rules: leave the first beat empty, and let the highest note appear only once every four bars.

## Listening quiz

[[quiz 1]] In which one is the tune **turned down** when `zap` sounds?
= B. The tune is briefly turned down on every beat, so `zap` is clear.
[[end]]

## Key points

- The kick can serve as the bass, and it can be split into parts that are adjusted separately.
- `.duck()` works on any instrument.
- When the bass changes, the same tune takes on a different feeling.

:::more What comes from the original and what is new
The measurements come from a hardstyle remix found online, not from Zedd's original. The tempo of 141.834, the sections, the notes and rhythm of both tunes, the chords, the bass, and the positions of the kick and the laser sounds were all measured from that recording. All the sounds are Morlam instruments, and `beam` plays the part that was sung.

Original: Zedd feat. Foxes, Clarity, 2012. This page contains only our cover, without the original recording or lyrics.
:::

# 10 · Song 1: Last Train

This lesson uses the first nine lessons to build an original song. Here's the finished version:

[[listen 1]] Last Train, forty-eight bars

The song is called "Last Train". You wait on the platform, the train leaves and goes through a tunnel, the whole city appears on the other side, and at the end you arrive.

It has no lyrics. **Brightness** and **which instruments are playing** tell the whole story:

| Section | Bars | Scene | How it's done |
|---|---|---|---|
| `platform` | 8 | Waiting on the platform | Very dark tune with plenty of echo, no drums ([6](#06-hook), [7](#07-echo)) |
| `doors` | 4 | The doors close, ready to leave | Only kick and hat ([1](#01-floor), [2](#02-between)) |
| `moving` | 8 | The train sets off | The bass comes in, with a new note every bar ([3](#03-bounce), [4](#04-walk)) |
| `tunnel` | 8 | Into the tunnel | The bass and tune go dark together, then gradually brighten ([8](#08-light)) |
| `city` | 16 | Out of the tunnel, the whole city in view | Everything plays, and the lead is still `beam`, now bright ([9](#09-layers)) |
| `last stop` | 4 | Arrival | The drums stop, leaving only the pad and two notes ([5](#05-shape)) |

## Step 1: the tune and the pad

First decide the note that each bar is built on: `d bb f c`. The pad (`wall`) follows this order now, and the bass joins it in the next step. The note that keeps returning in the tune is `a4`:

[[code 1]]

`a4` was chosen because it sounds open over `d`, unfinished over `bb`, as if waiting for the next note, and brighter over `f`. **The same note feels different when the bass changes** (lesson 4). In the fourth bar, over `c`, the tune uses `e4` or `g4` instead, since both blend well with `c`.

## Step 2: the bass

The bass plays four notes per beat, three low and one high, without stopping, like the wheels of a train. Write a function first:

[[code 2]]

`${low}` means that `low` is filled in at this spot. Text written this way goes inside backticks `` ` `` instead of ordinary quotes. `light` controls the brightness, and it's the number that changes in the tunnel.

## Step 3: the tunnel

The kick, bass and tune all stay. (In the full song, the section before this, `moving`, also has claps and hats, which rest here.) The main change is that **the bass and tune go dark together, then gradually brighten**:

[[code 3]]

The lead changes from `hollow` to `beam`. `beam` is rich in overtones, so the change from dark to bright is easy to hear.

## The whole song

[[code 4]]

(`.postgain(.7)` at the end lowers the volume of the whole song so it doesn't distort when many instruments play.)

## Why it's arranged this way

1. **`tunnel` keeps the kick.** The bass and tune are both changing, so the kick has to stay steady for listeners to follow the beat.
2. **Only `platform` and `last stop` use a lot of echo.** These sections have the fewest sounds, so the echo doesn't mix with anything else. In `moving`, only the last note of every four bars has echo.
3. **The tune in `city` is the same as in `platform`.** The notes don't change at all. The sound goes from the darker `hollow` to the bright `beam`, the drums and bass join in, and the music opens up as if you had stepped outside.

## Now try it

1. Replace `hook()` with the tune you wrote in lesson 6, and choose bass notes from that tune. When the bass changes, the pad in `wall()` has to change too. In each bar it uses the bass note plus a partner: `c` with `g`, `d` with `a`, `f` with `c`, `g` with `d`, `a` with `e`, `bb` with `f`. For a bass on `g`, for example, write `[g3,d4]`.
2. Make `tunnel` go from bright to dark instead. Two places change: `saw.rangex(2400, 160).slow(8)` for the bass and `saw.rangex(6000, 300).slow(8)` for the tune. Does the arrival in `city` still feel the same?
3. Before `last stop`, add two bars with only hats that thin out, like a train slowing down: `section('brake', 2, hats('~x ~x ~x ~x  ~x ~ ~x ~')),`
4. Give your own song a name first, then decide which sections should be bright and which dark.

## Key points

- Brightness and the number of instruments alone can set sections apart.
- When brightness is a parameter of your function, as in `rolling(420)`, each section can use its own value.

The next lesson uses Vanished to show how a complete song is arranged. Its greatest strength is its timing: it knows when to take sounds away.

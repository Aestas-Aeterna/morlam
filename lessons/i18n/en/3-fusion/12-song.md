# 12 · Song 3: Fon Sai Jai cover, temple fair to techno

This is a longer song that draws on the last lessons: slow and fast drums, question and answer, a changing bass, and the build-up. First, look at the overall plan:

| Section | Bars | Drums | Tune | Mood |
|---|---|---|---|---|
| `call` | 10 | none | khaen and drone | a quiet opening |
| `dance` | 10 | slow | the phin plays, the khaen answers | the temple fair begins |
| `dance 2` | 10 | slow | three more instruments join | livelier |
| `build` | 10 | denser and denser | the phin changes to a short phrase, from dark to bright | the high point is coming |
| `floor` | 10 | fast | only the short phrase | the music turns to techno |
| `floor 2` | 10 | fast | the long tune and the khaen return | temple fair and techno together |
| `breath` | 10 | only the ching | the so plays the long tune from `call()` | quiet again |
| `everyone` | 20 | fast | everything | the liveliest section |
| `last hit` | 2 | none | one stroke of the gong, a long note on the khaen | the end |

## Why it's arranged this way

**First, the fast drums enter with as little tune as possible.** `floor` has only the short phrase. The drums have just changed, and listeners should notice them first. Once they're used to the beat, `floor 2` brings back the long tune. **Avoid changing the drums and the tune at the same moment.**

**Second, the long tune returns many times, each time with different instruments or drums.** It begins on the khaen, then moves to the phin, first over slow drums and later over fast ones. When everything plays together at the end, listeners can already sing along. [Temple Fair lesson 10](course-1-morlam.html#10-parade) works the same way.

**Third, `breath` goes ten bars without a kick.** It keeps only the tune on the so, the long notes and the ching. After that quiet, `everyone` sounds powerful.

## The whole song

The first time through, there's no need to read the code. Press Play and follow the table above as you listen. To hear one section only, put `//` at the start of the lines of the other `section( )` entries in `song( )`, and those lines won't play. Keep only `dance`, then only `floor`, to compare the slow and fast drums. The whole song starts with slow drums, changes to fast ones, and then adds more instruments.

[[code 1]]

The code is long, but it falls into five parts:

- **Tunes**: `call`, `calm`, `reply`, `riff`
- **Bass and chords**: `loop`, `halfBar`, `pumpBar`, `fifth`, `haze` (a function named for this song, unrelated to the `.haze( )` of lesson 6)
- **Drums**: `halfTime`, `fourFloor`, `village`, `build`
- **Instruments**: `lute`, `reeds`, `crowd`
- **Order**: `song( )`

You can read other people's songs the same way. Start with `song( )` at the bottom to see which sections there are, then go up to find the functions you need. There's no need to begin at line one.

`calm()` is a simplified version of `call()`, used in `dance`. Most bars leave out some short notes. In bar three, for example, `4_ 54 3_ 23` becomes `4 _ 3 2`: the `54` on beat two is gone, and the `4` before it is held. (As in [Temple Fair lesson 3](course-1-morlam.html#03-bones), the aim is to find the simple line in the tune, but here not every beat keeps its first note.) A few bars were changed further to make them easier to sing.

## Code to remember

| You write | What it does |
|---|---|
| `[a, b]` | the same as `stack(a, b)`, several instruments at once |
| `.groove('half')` | a rhythm pattern with a name. This one hits only on beat three |
| `.style(.7, { drone: false })` | keeps 70% of the ornaments and turns off the string that keeps sounding |
| `.juxBy( )` | gives the left and right ears slightly different sounds, for a wider effect. You can skip it for now |
| `.once()` | plays once in the whole section |
| `.fill(5)` | adds a fill every five bars |
| `.delay(.2)` | echo ([Techno 7](course-2-techno.html#07-echo)) |
| `crash`, `impact` | sounds that mark a new section ([Techno 15](course-2-techno.html#15-door)) |
| `.duckdepth(.9)`, `.duckattack(.14)` | how much quieter the other sounds get when the kick hits, and how many seconds they take to come back |

## Now try it

1. Swap `floor` and `floor 2`. Is the entrance of the fast drums still as noticeable?
2. Replace the `so` in `breath` with another instrument you like.
3. Write a new tune for `call()`. Change `calm` and `reply` to match, using the same main notes.

:::more What comes from the original and what is new
Three things were measured from the public 30-second preview: the tempo of 130, the ten-bar round of chords, and the slow drums. The tune, the fast drums, the build-up and the order of the sections were written for this course. The original song is ฟ้อนใส่ใจ (Fon Sai Jai) by มนต์แคน แก่นคูน (Monkhaen Kaenkhoon) and เบิ้ล ปทุมราช (Ble Patumrach).
:::

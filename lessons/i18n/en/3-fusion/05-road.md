# 5 · Song 1: Road After Rain

After four lessons, it's time to finish the first song. It uses instruments from both kinds of music, with only one for each job.

[[listen 1]] Road After Rain, sixty-two bars

The song is about driving through the rain. The wipers swing back and forth, the road opens up once the rain stops, and at daybreak you're home.

| Section | Bars | Drums | What happens | Lesson |
|---|---|---|---|---|
| `radio` | 8 | none | the khaen plays a solo, and the wipers join halfway through | [Temple Fair 4](course-1-morlam.html#04-hands) |
| `driving` | 8 | slow | the phin plays the tune, and the khaen answers in the pauses | [2](#02-floors), [3](#03-talk) |
| `heavy rain` | 8 | fast | the tune climbs, and the bass stays out of the kick's way | [Techno 19](course-2-techno.html#19-dodge) |
| `rest stop` | 8 | long drum in the last bar only | only the so, the drone and the wipers are left, and the wipers gradually stop | [Techno 11](course-2-techno.html#11-subtract) |
| `open road` | 12 | fast | the tune changes to three-beat phrases, and home moves to `D` | [Temple Fair 8](course-1-morlam.html#08-river) |
| `morning` | 8 | fast | the first tune returns, with home still on `D` | [4](#04-rooms) |
| `home` | 8 | fast | home returns to `E`, and the wipers are back | |
| `last` | 2 | none | one gong, one drum hit, and a long note on the khaen | |

## Step 1: choose the instruments

Make a table as in lesson 1, and choose one instrument for each job:

| Job | Instrument |
|---|---|
| Tune | phinelec |
| Answer | khaen |
| Drum on every beat | kick |
| Walking rhythm | klong |
| High sound between beats | ching |
| Bass | sub808 and sawbass, two layers of one bass line |
| Wipers | ponglang |

The ching already covers the high sound, so this song doesn't need a hat.

## Step 2: tune and answer

Write the main notes of the tune first, eight bars in all. The tune pauses in bars four and eight, and the khaen answers there:

[[code 1]]

The khaen's last notes, `23`, lead up to `4`. When the tune repeats, the phin's first note is that very `4`.

Next, fill in short notes between the main ones. The skeleton of the tune stays the same:

[[code 2]]

Both versions begin on `4`, stop on `3` in bar four, and stop on `1` in bar eight. The pauses are in the same places too, so the khaen's answers need no changes at all. If you write the simple version first and add short notes afterwards, it's easier to keep track of where the tune is going ([Temple Fair lesson 3](course-1-morlam.html#03-bones)).

## Step 3: wipers in cycles of three beats

The kick has four beats to the bar, but the wipers repeat every three beats: two with sound, then one of silence.

[[code 3]]

`.repeat(10)` repeats the pattern ten times, which makes thirty beats. Two silent beats at the end bring it to exactly eight bars.

In the picture, the wiper pattern starts on beat one only in bars 1, 4 and 7. In the other bars it starts somewhere else. The same few notes keep repeating, but their position against the kick keeps changing, so the pattern takes a long time to become tiring. The bass in [Techno lesson 17](course-2-techno.html#17-acperience) works the same way, except that its cycle is three steps long and this one is three beats.

## Step 4: keep the bass still and move home

In [lesson 4](#04-rooms) the bass changed its note every bar. This song does something else: the bass uses only two notes, `e` and `b`, and **when the music needs a change, home moves for a whole section**.

[[code 4]]

Both sections have exactly the same tune. In the first four bars home is `E`, and the music sounds dark. In the last four, the drone changes to `sutsanaen` and the bass starts from `d`. That makes `D` home, and the music sounds much brighter. The two lai share the same five notes, so the tune needs no changes ([Start from Zero lesson 14](course-0-trunk.html#14-homes)).

In `bass( )`, `steps` is a template for the rhythm. `1` stands for the home note, and `5` for the fifth note name counting up from it (`e f g a b`), a distance that music books call a **fifth**. `.replaceAll('1', low)` replaces every `1` in the template with a real note name, so one template can produce the bass at different pitches.

## Step 5: slow drums and fast drums

[[code 5]]

The long drum in `longDrum( )` plays **exactly the same** pattern with both sets of drums. What changes is that the kick now hits on every beat, a clap replaces the snare, and the ching plays mostly between beats. Because something stays the same, the new section doesn't sound like a different song.

`.lastOf(8, x => x.mask('1 0'))` silences the kick for half a bar at the end of every eight bars. You can't hear it in this box, because each section has only four bars. In the whole song, that half bar makes room for the long drum's fill.

## Step 6: a tune in three-beat phrases

`open road` is the widest, most open section of the song. The phin plays sixteen phrases, each three beats long, while the so plays a second, slower tune in long notes:

[[code 6]]

`threes( )` keeps the sixteen phrases in separate quotes and joins them into one tune with `.join(' ')`. Every phrase has three beats, so the length is easy to check: 3 × 16 = 48 beats, exactly twelve bars.

The three-beat phrases come from the wipers. In this section the wipers are silent and the tune takes over their rhythm, so it sounds new and familiar at the same time.

## The whole song

The code is very long, and **you don't need to understand all of it**. Look at `song( )` at the bottom first, where the sections come in the same order as in the table at the top of this lesson. Then look further up for the functions you wrote in the six steps.

[[code 7]]

These functions haven't been explained yet:

| Function | What it does |
|---|---|
| `higher( )` | another version of the tune that climbs to `1'` and comes down again, with the same ending |
| `home( )`, `bright( )` | two endings for the tune, one stopping on `E` and the other on `D` |
| `stars( )` | the so's solo in `rest stop`, which stops on `2`, away from home |
| `rolling( )` | the bass of the fast sections, which leaves the first step of every beat to the kick ([Techno lesson 19](course-2-techno.html#19-dodge)) |
| `lute( )` | the phin's tune, plus an open string plucked underneath it |

## Why it's arranged this way

1. **The wipers tie the song together.** They fade in during `radio`, gradually stop in `rest stop`, and return in `home`. The tune and the drums change along the way, but you can tell it's one song.
2. **`rest stop` has no kick drum for eight bars.** After that quiet, `open road` feels wide open.
3. **Home changes only twice.** It stays on `E` for the first half, moves to `D` at `open road`, and returns to `E` in `home`. With so few changes, each one is easy to hear.

## Now try it

1. Write a new `tune()` for step 2. Leave a pause in bars four and eight for the khaen.
2. Change the wipers to a cycle of five beats: `'1_4_ 5_4_ 1_4_ 5_4_ ~~~~ '.repeat(6) + '~~~~ ~~~~ '`. In which bar does the pattern start on beat one again? (5 × 4 = 20 beats, which is five bars, so in bar 6.)
3. In the box for step 5, delete `longDrum(1.1)` from `heavy rain`. When the section changes, does it still sound like the same song?
4. In the `open road` section of the whole song, change `drone('sutsanaen', .35)` to `drone('yai', .35)` and `bass('d', 'a', 1.1)` to `bass('e', 'b', 1.1)`. The tune stays exactly the same, and only the drone and the bass remain on `E`. Does the section still feel as open?

## Key points

- Choose an instrument for each job before you write any code.
- A three-beat pattern over a four-beat kick keeps changing, even after many repeats.
- The bass can change its note every bar, or it can stay still while home moves for a whole section.
- When the drums change, keep one or two instruments the same.

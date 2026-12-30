# 4 · Changing the bass under an Isan tune

In traditional mor lam the bass doesn't change. The khaen holds one drone from start to finish. In Techno lesson 4, the bass changed every bar. Can the two be combined?

Here is a tune, first over a drone:

[[code 1]]

And now with a bass that changes note every bar:

[[code 2]]

The tune is exactly the same. The first version is calm, while the second has something new in every bar.

In bar four the bass is on `e`, and the tune stops on `1`, which is also `e`. **Both reach home together**, and that makes a complete ending. The other bars don't need to agree so closely.

(The two quick notes at the end of each bass bar, such as `c2c2`, lead into the next bar, like beat four in Temple Fair lesson 2.)

(The `#` in `f#3` raises the note by a half step, the opposite of the b in `bb`.)

## Stay away from home on purpose

If the bass comes home every four bars, the music feels finished again and again. The song in lesson 12 has this bass line, with ten bars in each round:

> c → d → b → **e (home)** → c → c → b → b → b → b

It comes home once, in bar four. Then it sets out again, reaches `b`, and **stays on `b` for four bars without going back to `e`**.

[[code 3]]

`loop` has four places to fill in. Give it four kinds of bar, and it arranges them into ten. `${n}` means "put `n` here" and works only inside backticks `` ` ``.

When you write your own, watch the spaces at the end inside the backticks. They separate one bar from the next, so don't delete them. Inside the quotes, `[ , ]` means two notes at the same time. The `+` in `c + d` joins two pieces end to end.

Listen to bars seven to ten. The bass waits on `b` and seems about to return to `e`, but then it starts over from `c`. It doesn't reach home until bar four of the next round, and that makes you want to keep listening.

## A round of ten bars

Most dance music repeats every eight bars. This round has two more, so when you expect it to repeat, it's still going. The length alone sets it apart from most songs.

The fills have to match. A fill every eight bars would drift away from a ten-bar tune. That's why the song in lesson 12 uses `.fill(5)`, a fill every five bars, exactly two in each round.

## A drone or a changing bass

| Section | What works |
|---|---|
| Only one instrument, an opening, a quiet section | a drone |
| Slow drums | a bass that changes once a bar |
| Fast drums | the same changes, but with the bass off the beat ([Techno lesson 19](course-2-techno.html#19-dodge)) |
| Several instruments on one tune | fewer changes, so it doesn't get too complicated |

## Now try it

1. Remove the last two `b` from `loop` to make it eight bars. (The tune is still ten bars long, so silence it with `_lute:` and listen to the bass alone.) Which is more distinctive, eight bars or ten?
2. Change the last `b` to `e`, so the bass comes home.
3. Use only the drone all the way through, with no changes in the bass. Which part of a song would this suit?

## Listening quiz

[[quiz 1]] Which one **comes home** at the end? (Home is `e`.)
= B. A stops on `b` and sounds unfinished.
[[end]]

## Key points

- The same tune works over a drone that never changes or a bass that changes every bar.
- Stopping away from the home note makes people want to keep listening.

:::more Why the bass can use c
The five notes of this scale are E, G, A, B and D, without C. But a C chord consists of C, E and G, and both E and G are notes of the tune, so the chord fits well. The simplest method, from Techno lesson 4, is to "pick from the notes the tune already uses". This goes one step further: **choose a chord that contains notes of the tune.** The code plays only C and G, and the tune supplies the E. `[b2,f#3]` works the same way. `b` is one of the five notes and `f#` isn't, but the `f#` appears only in the long notes in the background, never in the tune.

This bass line was measured from the public preview. The notes above it (such as `g` over `c`) are hard to make out there and are an informed guess. The tune is original.
:::

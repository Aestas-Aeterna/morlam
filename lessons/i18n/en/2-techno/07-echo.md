# 7 · Echo

The tune in the last lesson had many rests. In this lesson, echo fills them without any new notes.

Listen to the original first, then to the version with echo:

[[code 1]]

[[code 2]]

No notes have been added, yet there's now sound in the rests.

## What `.delay( )` does

This effect records each note and plays it again a little later at a lower volume, then again and again, each time quieter. It's like shouting once across a valley and hearing your voice return several times.

| | Meaning |
|---|---|
| `.delay(.5)` | The first number is the loudness of the echo |
| `.delay(.5, .7)` | The second number is how much each repeat keeps. With `.7`, each repeat is 70 percent as loud as the one before, so there are many repeats before the echo disappears. The default is `.35` |

You don't need to set the **time between echoes**. Morlam calculates it from the tempo, and it's always three quarters of a beat.

## Why three quarters of a beat

If the echoes were exactly one beat apart, each would land on the next beat, together with the next note of the tune, and neither would be clear.

At three quarters of a beat apart, the first three echoes fall at 0.75, 1.5 and 2.25 beats. All of them are **off the beat**, away from the notes of the tune. Only the fourth, exactly three beats later, lands on a beat, and by then it's very quiet.

This is easiest to hear with a single note. (`stab` is a short, forceful synthesizer sound.)

[[code 3]]

Only one note is written in each bar, and the echoes turn it into a rhythm.

## Echo on the last note only

Echo on a whole phrase can sound a little crowded. When it's only on **the last note**, everything before it stays clear:

[[code 4]]

Each number inside `< >` covers one bar. The first seven bars are `0`, so they have no echo. The eighth is `.8`, so the final `d5` repeats several times and gradually disappears.

## Combining it with other parts

| Used with | How |
|---|---|
| The tune | The more rests, the clearer the echo. A tune that's too full becomes blurred, so first **remove half the notes** |
| Kick, bass | Avoid echo, which easily blurs them |
| Hat | Echo itself sounds like a busy hat. When there's a lot of it, keep the hat at `~x ~x ~x ~x` so the pattern doesn't get too dense |
| `.release( )` (lesson 5) | Keep notes with echo fairly short, so each repeat is distinct |
| The last beat of a section | More echo on the final note can serve as a fill |

## Now try it

1. In the box where the whole phrase has echo, change `.delay(.5)` to `.delay(.5, .8)`. You'll hear more repeats.
2. Add echo to your own tune, then remove half the notes. Which version sounds better?
3. Add `.delay(.5)` to `kick`, and you'll hear why echo doesn't suit it.

## Listening quiz

[[quiz 1]] Which one has an **echo**?
= B. No notes are written in the second bar, but you still hear sound there.
[[end]]

## Key points

- `.delay(loudness, share kept each time)` adds an echo that falls between the beats.
- When you use echo, write fewer notes in the tune.

:::more When an echo is too fast to notice
If an echo is only a few milliseconds late, your ear treats it and the original as one sound. The sound seems thicker and louder, but you don't hear it twice. Only with a longer delay do you notice a repeat. For short, sharp sounds, about five milliseconds is enough. Longer sounds such as speech and music need more.

That's why you hear no separate echo when you talk in a room. The walls are close and the sound returns quickly, so you only sense that you're in a room. [Lesson 16](#16-inside) makes use of this.

`.delay( )` is a Strudel name. In Strudel you also set `.delaytime( )` and `.delayfeedback( )`. Morlam fills them in from the tempo, and you can still write them yourself.

Source: [Precedence effect (Sensation & Perception)](https://learninglink.oup.com/public/files/cdn/wolfe4e/essay10.01.html)
:::

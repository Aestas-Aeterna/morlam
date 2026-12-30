# 20 · A kick with a pitch

The bass and the kick are both low, so they cover each other when they sound together. So far you've learned three ways to arrange them:

- Turn the bass down when the kick hits: `.duck()` ([lesson 3](#03-bounce))
- Put the kick on the beat and the bass between beats ([lesson 3](#03-bounce))
- Keep the bass off the beat completely ([last lesson](#19-dodge))

There's a fourth way: **use no separate bass, and give the kick itself a pitch.**

[[code 1]]

Each `hardkick` hit begins with a heavy "boom" and continues as a long note, and **that long note has a pitch**. That's why it's written with note names in `.play( )` instead of `.hit( )`.

## Advantages and limits

The advantage is that the kick and the bass can't cover each other, because they're one sound.

The limit is that the bass has to follow the kick, one hit per beat, and can't move to other positions as in the last lesson. The bass in this kind of music is therefore simple, one note per bar, and most of the variety comes from the tune.

| Method | Freedom of the bass | Suits |
|---|---|---|
| `.duck()` | Any position, but quieter when the kick hits | Softer music, such as Vanished |
| Off the beat | Very free rhythm | Heavier, slower music, such as poster boy |
| `hardkick` | One hit per beat, but the note can change | Fast, forceful music |

## Add a simple tune

[[code 2]]

Each of the three sounds has its own range: `hardkick` is the lowest, `anthem` sits in the middle and `fizz` is the highest. `anthem` has few notes, and they're long, so the tune stays clear even with such a forceful kick.

## Combining it with other parts

| Used with | How |
|---|---|
| Changing the bass (lesson 4) | Change the notes of `hardkick` directly, one per bar |
| `sub808`, `sawbass` | Avoid adding them, because the kick already provides the bass |
| The tune | Use long notes. A dense tune like the one in lesson 18 suits other songs better |
| `fizz`, hat | Place them between the beats |

## Now try it

1. Change the tempo to 128, then to 170. At which tempo can you still keep up comfortably?
2. Change the four bass notes, in any order. Start with these six, listed from low to high: `e1 f1 g1 a1 c2 d2`. The tune can stay as it is and will still feel different.
3. Replace `anthem` with `whistle` and use fewer notes in the tune.

## Listening quiz

[[quiz 1]] In which one does the kick **change pitch**?
= B. The notes in the second bar are lower. In A, all eight hits have the same pitch.
[[end]]

## Key points

- `hardkick`: the kick and the bass are one sound.
- When the kick is forceful, keep the tune simple and its notes long.

:::more What this music is called
This fast, forceful music with a pitched kick is called hardstyle. Its tempo was about 140 in the early years and is now mostly around 150. Producers distort the tail of the kick and then tune it note by note, so the kick can serve as the bass. `hardkick` follows the same idea, with a hit at the front and a long pitched note behind it. The next lesson introduces distortion.

Source: [Hardstyle](https://en.wikipedia.org/wiki/Hardstyle)
:::

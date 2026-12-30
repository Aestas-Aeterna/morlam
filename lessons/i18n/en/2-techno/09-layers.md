# 9 · Why some sounds won't get brighter

The `.lpf( )` from the last lesson has **almost no effect** on some sounds. Here's the same tune twice, going from dark to bright in the same way:

[[code 1]]

[[code 2]]

`whistle` hardly changes from start to finish, while `beam` gets brighter every bar. The `.lpf( )` numbers are the same, so the difference lies in the sounds themselves.

## One note contains many sounds

When you play a `d`, you seem to hear a single note, but many higher and quieter sounds are present at the same time. Sound is vibrating air, and the faster the vibration, the higher the pitch. `d5` vibrates about 587 times per second, and it also contains quieter vibrations at 1174 (twice as fast), 1761 (three times as fast) and so on. These are called **overtones**. Your ear merges them into one sound. The more overtones there are, and the louder they are, the brighter the sound.

- `whistle` is like a person whistling and has almost no overtones.
- `beam` has dozens of overtones, so it's very bright.

`.lpf( )` can reduce high overtones but can't add any. `whistle` has none there to begin with, so you hear no change.

> A bright sound can be made dark. **A dark sound can't be made bright with `.lpf( )`**.

To go from dark to bright, choose a sound rich in overtones: `sawbass`, `supersaw`, `acid` or `beam`. This is why techno uses them so often.

## Choosing a number for `.lpf( )`

The unit is Hz, vibrations per second, the same measure used for `d5` above. `.lpf(800)` gradually reduces the overtones above 800, and the higher they are, the more they're reduced. With bright sounds such as `beam` or `sawbass`, the results are roughly these:

| Number | How it sounds |
|---|---|
| 200 to 400 | Very dark, suits bass |
| 800 to 1500 | Slightly dark, suits background |
| 3000 to 5000 | Bright, suits the lead |
| 10000 and up | Almost no change |

## Keep only one sound brightest at a time

When several bright sounds play together, their high overtones overlap and none of them is clear. So:

- The lead can be bright.
- The pad and bass should be darker.
- If there are two bright tunes, put one in the first four bars and the other in the last four.

[[code 3]]

All three sounds are rich in overtones, so you can set their brightness freely. The bass uses `.lpf(260)` and the pad `.lpf(838)`. Only the lead uses `.lpf(3513)`, so it catches your attention first.

## Combining it with other parts

| Used with | How |
|---|---|
| Gradual brightening (last lesson) | Choose a sound rich in overtones, or you won't hear a change |
| Echo | A bright sound has bright echoes, which easily become noisy. Make the sound slightly darker |
| Hat | The hat is also a high sound. When the lead is very bright, turn the hat down |
| [Distortion](#21-rough) | It **creates** new overtones, so it can make a dark sound brighter |

## Now try it

1. Reverse the settings: `.lpf(12000)` on `pads` and `.lpf(700)` on `hook`. Which do you notice first now?
2. Change the lead to `whistle`. Is it as clear as `beam`?
3. Go back to the second box at the top and change `beam` to `khaen`. The khaen is also rich in overtones, so it gets brighter in the same way.

## Listening quiz

[[quiz 1]] Which one has **more** overtones?
= A, `beam`. It sounds brighter.
[[end]]

## Key points

- The higher sounds contained in one note are called **overtones**. The more there are, the brighter the note.
- `.lpf( )` can only reduce overtones, not add them.
- Let only one sound be the brightest at a time: set the lead above 3000 and keep the background below 1500.

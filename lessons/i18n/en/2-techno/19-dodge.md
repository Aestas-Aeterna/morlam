# 19 · Bass off the beat

In lesson 3 the bass had one note on the beat and one between beats, and `.duck()` turned it down when the kick hit. This lesson takes another approach: **the bass avoids the beat completely**, so it never collides with the kick.

Start with a single pitch and look at where it falls:

[[code 1]]

`sub808` is a deep, long bass. Use headphones or larger speakers, because a phone may not be able to play it ([lesson 21](#21-rough) offers a solution).

## Three rhythmic positions

A beat has four steps, and the first belongs to the kick. For the other three, here are three patterns to learn first:

| Code | Where the bass falls | How it sounds |
|---|---|---|
| `~x~~` | Right after the kick | Urgent |
| `~~x_` | On the half beat, held | A slow sway |
| `~x~x` | On the second and fourth steps, two hits | Busier |

The four beats of the bar above are: two hits, held, held, one hit. **Mixing the three patterns** keeps the beats from all being the same. You can also use one pattern for all four beats, but it sounds more mechanical.

## Long and short notes

`_` holds a note. Compare the same positions with short notes:

[[code 2]]

Short notes sound cleaner and more urgent. Long notes sound more relaxed and fuller. So when you write a bass line, decide when each note **stops** as well as when it **starts**.

## Change the pitch and leave the last beat empty

[[code 3]]

(`.down()` lowers all the notes by one octave. They're written an octave higher and then lowered because lesson 21 plays the same notes in a high layer and a low layer, so they only need to be written once. The kick still has `.duck()`, because its sound continues into the next step.)

These four bars change note roughly once per bar, as in lesson 4. Look at the last beat in the picture: **the bass is silent**.

When a constant bass suddenly pauses for a beat, listeners expect it to start again. So **one beat of silence can serve as a fill**.

## Add the tune

[[code 4]]

The tune and the bass both avoid the beat, but one is very high and the other very low, so they don't cover each other. The kick and clap fall on the beat, which keeps the beat clear.

## Now try it

1. Arrange four beats of your own from the three patterns above, using only `f#1`.
2. Move the empty beat from the end to the second beat.
3. Remove the tune and keep only the drums and bass. Does it still make you want to move? If not, adjust the bass before adding anything else.

:::more One possible answer
One hit, held, two hits, empty. The pause is clearest when the beat with the most notes comes right before it.

[[code 5]]
:::

## Listening quiz

[[quiz 1]] Which bass line **avoids the beat**?
= A. The bass is silent on every step where the kick hits. In B, the bass sounds together with the kick on every beat.
[[end]]

## Key points

- Leave the first step of each beat to the kick and place the bass in the other three.
- You can mix the three patterns.
- A one-beat pause in the bass can serve as a fill.
:::more Why the low frequencies matter
In one experiment, 102 university students listened to electronic dance music at 128 BPM. The drums were identical, and only the brightness of the bass changed. When the low frequencies were kept, listeners felt more groove and liked the music more. When they were removed, both ratings fell.

So the bass can be very dark, as long as its lowest part stays.

Source: [Lustig and Tan 2019, All about that bass](https://doi.org/10.1177/0305735619836275)
:::

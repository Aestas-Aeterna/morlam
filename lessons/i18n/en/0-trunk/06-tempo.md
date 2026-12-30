# 6 · Fast and slow

One extra line sets how fast a rhythm goes:

[[code 1]]

`setcpm(110/4)` contains two numbers:

| Number | What it means |
|---|---|
| `110` | 110 beats in a minute, so each beat lasts 60 ÷ 110, about 0.55 seconds |
| `4` | four beats in a bar, the count of four from lesson 2 |

The `/` means "divided by". You need it because this line sets **how many bars play in a minute**. At 100 beats a minute, with four beats to a bar, 100 ÷ 4 = 25, so 25 bars play each minute. Write `100/4`, and Morlam does the math.

So to go faster or slower, change the first number and leave the `/4` as it is.

The number of beats in a minute is called the **tempo**. It's measured in BPM, which stands for beats per minute.

## Comparing three tempos

The rhythm stays the same, and only the first number changes:

[[code 2]]

[[code 3]]

At 70, a beat lasts 0.86 seconds, and at 135 it lasts 0.44. The rhythm is identical, but your body responds differently. 70 is good for slow swaying and 110 for walking. At 135 you'd have to walk very fast to keep up, so many people switch to small hops.

| Tempo | Good for | Example in this course |
|---|---|---|
| 100 to 112 | walking with a bounce | temple fair dances |
| 120 | the walking pace most people find natural | Vanished (an electronic song; Techno lesson 11 looks at its arrangement) |
| 130 to 135 | fast hopping | Isan techno |

## Now try it

To find a tempo that suits you, clap at a comfortable pace, count your claps for fifteen seconds, and multiply by 4. If you clapped 25 times, for example, write `setcpm(100/4)`.

If you don't set a tempo, Morlam uses 135.

## Listening quiz

[[quiz 1]] Which one has the faster tempo? Be careful: one of them only has **more hits**.
= A. Nod along with the kick drum, and you can tell. The ching in B is very busy, but its beat is slower. Tempo depends on the beat, however many sounds are packed into it.
[[end]]

## Key points

- **Tempo**: the number of beats in a minute. `setcpm(110/4)` means 110 beats a minute, four beats to a bar.
- Fast or slow depends on how many beats there are in a minute. The number of hits inside a beat makes no difference.

:::more Three beats to a bar
Lesson 2 mentioned that a waltz is counted in three. Change the last `4` to `3`, and a bar has three beats, while the beat keeps the same speed:

```text
setcpm(110/3)
drum: kick.hit('X x x')
```

Paste this into any box above to play it. All the songs in this course have four beats to a bar, so from here on you'll always see `/4`.
:::
:::more Where the name setcpm comes from
"cpm" is short for cycles per minute, and one cycle is one bar, so setcpm means "set the number of bars per minute". The name comes from Strudel, the system Morlam is built on.
:::
:::more Why 120 is so common
Several studies have found that people walking to music stay in time best at about 120 beats per minute, which is also close to the pace most people find easiest to walk at.

Source: [Peckel et al. 2014, Frontiers in Psychology](https://pmc.ncbi.nlm.nih.gov/articles/PMC4165317), which summarizes earlier findings
:::

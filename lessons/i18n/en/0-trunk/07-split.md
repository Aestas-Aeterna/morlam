# 7 · Splitting the beat

In lesson 5, symbols written together divided one beat equally. How many parts can a beat have?

Slow the tempo down to 80 first, so the details are easy to hear. Each bar splits the beat differently, while the kick drum stays the same. (The extra space between bars only makes the line easier to read. It doesn't add a beat.)

[[code 1]]

The clappers hit once per beat in the first bar, then two, three and four times per beat. The kick drum's speed never changes. Only the number of clapper hits inside each beat does.

## Three ways to split

| Written | Parts per beat | Say it |
|---|---|---|
| `xx` | 2 | walk, walk |
| `xxx` | 3 | PINE-ap-ple |
| `xxxx` | 4 | BOOM-ta-BOOM-ta |

Every group takes the same amount of time. "PINE-ap-ple" has to fit into the same space as "walk, walk", so you say it a little faster.

Four parts are two parts each cut in half, so `xx` and `xxxx` line up in the same song. With three parts, the second and third hits fall in different places and don't line up with four. That's why **a song usually settles on one of them**: four parts, or three.

Temple fair dances and techno mostly use four parts.

## Leaving out the middle

Each part of a beat is called a step. When every step has a hit, all the hits are equally long. Leave out steps in the middle, and you get long and short:

[[code 2]]

This beat has three steps, with hits on the first and third. The first hit lasts two steps and the second lasts one, so you hear "long, short" in a ratio of two to one. This rhythm is called a **shuffle**, and it's common in blues and jazz.

[[code 3]]

This beat has four steps, with hits on the first and fourth, so the ratio is now three to one. The second hit is closer to the next beat and sounds more urgent.

Both examples hit twice per beat. The difference is how close the second hit comes to the next beat.

## Now try it

1. Split a beat into four steps and choose which ones sound, the same way on all four beats. Try `x~xx` first, then `xx~x`.
2. Change only the last beat: `x~xx x~xx x~xx xxxx`. This is called a **fill**, and it signals that the bar is about to end.
3. Split just one of the four beats into three: `xx xx xxx xx`. Listen to how the third beat differs from the ones around it.
4. Raise the 80 in `setcpm(80/4)` step by step to 130. The faster it goes, the smaller the difference between three parts and four. At 80, one part of three is about 0.06 seconds longer than one part of four. At 130 the gap is less than 0.04 seconds, so you have to listen more closely.

:::more One possible answer
The first step of every beat is left to the kick drum, and the clappers take the two middle steps (the second and third). On the last beat they fill all four steps, as a fill.

[[code 4]]
:::

## Listening quiz

[[quiz 1]] Which one is split into **three parts**, with a swaying feel?
= A. "PINE-ap-ple, PINE-ap-ple" fits it exactly. B fits "BOOM-ta-BOOM-ta".
[[end]]

## Key points

- A beat can be split into two, three or four parts.
- Two parts and four parts mix well. Three parts are usually used on their own.
- Leave out steps in the middle to get long and short.

## Mini project one: drums only

This is the end of the section on rhythm. Use what you've learned to make **a piece of your own**, with only three rules:

1. **One instrument stays the same from start to finish.** While the others change, the beat is still easy to hear.
2. **One instrument plays in the gaps.** It rests for at least one beat while the others sound.
3. **The last beat changes.** Listeners can tell that the bar is about to end.

Here are three basic instruments to begin with. You can change the tempo, the instruments and the patterns:

[[code 5]]

When it's finished, stand up and listen. If you don't feel much like moving, **take out** one instrument and listen again before adding anything.

:::more A sample piece
`floor` never changes. It uses `ramana`, a big flat frame drum, in place of the kick drum. `walk` leaves out beats one and three, because that's where `floor` hits. In `top`, only the last beat is split into four. On that beat `walk` has three parts and `top` has four, so the hits in the middle don't line up, and the beat sounds slightly crowded. For a cleaner sound, change the `x~x` in `walk` to `x~~x`.

[[code 6]]
:::
:::more What these are called in music theory
In a song with four beats to a bar, half a beat is an **eighth note** (each hit of `xx`), and a quarter of a beat is a **sixteenth note** (each hit of `xxxx`). A beat split into three is a **triplet** (`xxx`).

When musicians play a shuffle, the ratio is rarely exactly two to one, and every drummer plays it slightly differently.

Source: [Swing](https://en.wikipedia.org/wiki/Swing_(jazz_performance_style))
:::

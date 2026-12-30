# 8 · Fast flicker between bright and dark

The snare in the last lesson went up to sixteen hits a bar. What happens if it goes faster still?

Here is a very low, steady note. A brighter sound on top of it comes and goes, faster in each bar:

[[code 1]]

In bar one it comes twice a second, and you can count it. In bar four it comes fourteen times a second. That's too fast to count, and it turns into a rough buzz.

(In `1:2`, the first number is the amount of the bright sound, from `0` for none to `1` for the most. The second is the number of times per second. `1--` has two `-`, so it's two octaves lower.)

The same change is heard in two ways: slowly it's a **rhythm**, and very fast it's a **rougher sound**.

## What `.flicker( )` does

The original note keeps sounding, and `.flicker( )` adds a brighter, rougher sound that quickly comes and goes. With nothing in the parentheses, it flickers about seven times a second, and the bright sound gradually grows stronger, fades, and grows again:

[[code 2]]

| You write | What it does |
|---|---|
| `.flicker()` | grows stronger, fades, and grows again, over four bars |
| `.flicker(1)` | stays at its strongest |
| `.flicker('<1 .5 .2 0>')` | one number per bar, with `0` for none |
| `.flicker('1:4')` | after the colon comes the speed, four times a second |

The effect is clearest on low notes. That's why the examples use `1-` and `1--`, one and two octaves lower.

## It doesn't follow the tempo

In a build-up, the snare gets denser in time with the beat. `.flicker( )` counts in seconds, so **the tempo of the song doesn't affect it**. (Only the gradual growing and fading follows the bars.) For that reason it sounds more like a running machine than like an instrument.

The effect draws attention easily, so it shouldn't be there all the time. In this song, the first two bars have none, and it appears when the tune is about to pause:

[[code 3]]

The flicker in the background is clearest while the tune holds its `1`. The idea is the same as in lesson 3: **other sounds come forward when the tune pauses**.

## Combining it with other parts

| Use with | How |
|---|---|
| `.haze( )` | a good match. One controls pitch, the other brightness |
| Build-up ([last lesson](#07-build)) | let `.flicker( )` grow stronger as the snare gets denser |
| Dense drums | avoid this. The flicker is hard to hear and only adds noise |
| Bass | both are very low, so use one at a time |

## Now try it

1. Reverse `<0 0 .3 1>` to `<1 .3 0 0>`. What sounds different?
2. Try `.flicker(sine.range(0, 1).slow(4))`. `saw` rises steadily and starts over. `sine` starts in the middle, rises, falls, and comes back to the middle. The flicker therefore grows during bar one, fades away over bars two and three, and returns in bar four.
3. Put it on `strings`, and then on `khaen`.

## Listening quiz

[[quiz 1]] Which one has a **fast flicker**?
= B. A bright sound comes about seven times a second.
[[end]]

## Key points

- `.flicker( )` adds a fast change between bright and dark.
- When a sound repeats very fast, you no longer hear a rhythm, only a rougher sound.

# 8 · Bright and dark

So far the music has changed through different notes, rhythms and instruments. There's another way that leaves all three alone: **changing how bright or dark the sound is.**

Here's one bass line at four levels of brightness, one per bar:

[[code 1]]

The first bar is muffled, as if heard through a wall. Each bar after it is brighter, and the fourth is the clearest and also the harshest.

## What `.lpf( )` does

Every sound contains both low and high frequencies. `.lpf( )` **keeps the low ones and reduces the high ones**. The number in the parentheses is the frequency where the reduction begins. A smaller number removes more, so the sound is darker. A larger number keeps more, so the sound is brighter.

| Number | How it sounds |
|---|---|
| `150` | Very muffled, like music in the next room |
| `400` | Round, not harsh |
| `1200` | Clear |
| `5000` | Bright, slightly harsh |

This is called **filtering**, and the tool is a filter. Each number inside `< >` covers one bar, which is why the example above gets brighter bar by bar.

## Bright sounds stand out, dark sounds step back

Bright sounds attract attention more easily. So brightness, like loudness, can decide which sound is the lead.

Compare these two tunes. The notes are identical, but the first is brighter and the second darker:

[[code 2]]

[[code 3]]

"Vanished" uses the darker version. The tune has only a few notes, and when it's too bright it sounds a little like a toy. Made darker, it's softer and closer to an old recording.

## Brighten gradually to build expectation

This time the brightness rises slowly over eight bars instead of changing bar by bar:

[[code 4]]

`saw.rangex(150, 5000).slow(8)` means: rise gradually from 150 to 5000 over 8 bars, then start again.

Taken one part at a time, `saw` is a pattern of change that rises gradually and starts again when it reaches the top. It has nothing to do with the instrument `sawbass`. `.rangex(150, 5000)` sets the range, from 150 to 5000. `.slow(8)` sets the length to 8 bars. For a faster rise, change 8 to 4.

The bass notes stay the same. Only the brightness keeps rising, and listeners start to expect that something is about to happen. Techno often uses this just before the high point.

## Now try it

1. Reverse it, from bright to dark, by replacing the contents of the `.lpf( )` parentheses with `saw.rangex(5000, 150).slow(8)`. Does it sound more like a beginning or an ending?
2. Control it by hand: write `.lpf(slider(400, 100, 5000))` and drag the slider on the screen. When DJs turn a knob on their equipment, this is often the value they're adjusting.
3. Add a tune that gradually gets brighter while the bass stays dark.

## Other uses

`.lpf( )` works on every instrument. With `.lpf(500)` on the drums, for example, it sounds as if you're standing outside a club.

It also helps to connect sections: let one section gradually get darker, then begin the next with a bright sound. There's no need to write a separate fill.

## Listening quiz

[[quiz 1]] Which one **gradually gets brighter**?
= B, which goes from muffled to bright. A does the opposite.
[[end]]

## Key points

- `.lpf( )`: the smaller the number, the darker the sound; the larger, the brighter.
- Gradual brightening makes listeners look forward to the next section.

Some sounds don't get brighter however large the number is. The [next lesson](#09-layers) explains why. [Lesson 12](#12-mouth) shows how to make each note go from bright to dark.

:::more Where the name lpf comes from
lpf is short for low-pass filter, a filter that lets low frequencies pass. Strudel uses the same name. Its opposite is `.hpf( )`, which lets high frequencies pass and reduces the low ones, so the sound becomes thinner.
:::
:::more What research says about filter sweeps
A paper on tension in dance music describes how a slow filter sweep makes listeners expect something to happen next.

Source: [Music Theory Online 27.2](https://mtosmt.org/ojs/index.php/mto/article/view/466/154)
:::

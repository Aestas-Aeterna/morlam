# 23 · Several voices on the same note

Lesson 21 used distortion to thicken a sound. Another way is to let **several voices play the same note, each at a slightly different pitch**.

Listen first to a single voice:

[[code 1]]

Now listen to seven voices, each **slightly different** in pitch:

[[code 2]]

`.unison(7)` means seven voices, and `.detune(.25)` sets the distance between their pitches.

## Why slight differences sound good

When two notes of almost the same pitch sound together, they sometimes reinforce and sometimes cancel each other, so the sound keeps gently rising and falling. A choir works the same way. Each singer is at a slightly different pitch, and that's how you can hear many people singing.

If all seven voices were identical, the sound would only get louder, not thicker.

How large should the difference be? Each bar below uses a different value:

[[code 3]]

The first bar has no difference. The second and third sound thicker. In the fourth the difference is too large, and it sounds out of tune.

## Three thick instruments

| Instrument | Sound | Good for |
|---|---|---|
| `supersaw` | Seven voices at slightly different pitches, sounding together | Powerful chords |
| `strings` | Several voices that gradually grow louder | Pads, background |
| `anthem` | The same note in three octaves at once: high, middle and low | The tune at the high point |

These three are already thick, so use them as they are, without `.unison( )`. It was added to `supersaw` above only to compare one voice with seven. The tune in [lesson 20](#20-kick) uses `anthem`.

## From thin to thick

[[code 4]]

The tune is the same throughout. The first four bars have only `whistle`, and the last four switch to `anthem` and add chords. **The thick sound stands out because the sound before it was thin.**

## Combining it with other parts

| Used with | How |
|---|---|
| `.attack( )` (lesson 5) | Sounds that grow gradually suit the background, and sounds that are loud from the start suit the main tune |
| `.lpf( )` (lesson 8) | Thick instruments also have many overtones. In the background, use `.lpf(1500)` so they don't cover the main tune |
| `.duck()` | With powerful chords, add it to the **kick** so the chords drop when the kick hits |
| Distortion | Choose one or the other. With both, the pitch is hard to hear |
| Bass | **Avoid it.** When very low notes differ slightly, the volume swings up and down and the bass loses its power |

## Now try it

1. Change `anthem` to `whistle`, then change it back. Which one suits the opening, and which suits the high point?
2. Add `.detune(slider(.2, 0, 1))` to `wall` and drag the slider to find the position that sounds best.
3. Try it on a bass: `sawbass.play('f#1 f#1 f#1 f#1').unison(7).detune(.4)`. Does it still sound powerful?

## Listening quiz

[[quiz 1]] Which one has **several voices**?
= B. Its seven voices differ slightly in pitch, so the sound keeps gently rising and falling.
[[end]]

## Key points

- `.unison( )`: the number of voices. `.detune( )`: the distance between their pitches.
- A slight difference thickens the sound. Too large a difference sounds out of tune.
- Start thin, then go thick.

:::more Related terms
When two notes of nearly the same pitch sound together, the volume slowly rises and falls, which is called **beating**. The larger the difference, the faster the beating. A synthesizer that stacks several slightly different waveforms is imitating a group of players. An article in Sound on Sound explains how to make a string section on a synthesizer: take two slightly different waveforms and add irregular movement, and the sound becomes thick and a little unsteady, like many people playing together.

At a temple fair, phin, so and khaen playing the same tune also sound thick, but for another reason. Each instrument has its own tone, and some play more notes than others ([Temple Fair lesson 6](course-1-morlam.html#06-village)). The effect doesn't come from slight differences in pitch.

Source: [Synthesizing Strings: String Machines](https://soundonsound.com/techniques/synthesizing-strings-string-machines)
:::

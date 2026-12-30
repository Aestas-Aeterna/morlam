# 6 · Several instruments, one tune

Start from Zero lesson 16 introduced this idea: **instruments can share one tune, with some playing more notes and some fewer.** This lesson uses it in a complete song and deals with a common problem: the more instruments you add, the more the sound tends to blur.

Start with the tune and the drums:

[[code 1]]

`refrain` is the chorus, the part of a song that keeps coming back. This time, `refrain()` holds **only a row of numbers** and doesn't name an instrument, so any instrument can play it.

## Add three more instruments

[[code 2]]

| Instrument | What it plays |
|---|---|
| khaen | all the notes, blown, each joined to the next |
| phin | all the notes, plucked, each one separate |
| so | one note per beat, the last note of that beat |
| haisong | only the home note, `1` |
| klong, ramana, ching | the same drums as before |

The so plays fewer notes, and the notes of the haisong are very low. The khaen and phin play exactly the same notes, but one is blown and the other is plucked, so their sounds differ. That's why you can still tell them all apart when they play together.

(`.follow( )` has to follow a tune that already has an instrument. Numbers alone aren't enough, so the code says `phin.play(refrain())` inside it. This phin is only a guide for the so and makes no sound of its own.)

## More instruments, simpler playing

The code above uses two things from [lesson 4](#04-hands):

- `.avoid('grace')` turns off the short notes in front of other notes.
- `.plain()` turns off all automatic decoration.

Decoration makes a solo more interesting. But when the khaen and phin play the same tune and each adds short notes of its own, a single beat ends up with many different notes, and the tune blurs.

So **the more instruments, the less decoration**. When the sound is blurred, first check whether two instruments are decorating the same beat.

Here are the three melody instruments without drums. In this version nothing is limited, so the phin and so add decoration automatically (the khaen happens to add none in this tune):

[[code 3]]

Now the same three instruments with all automatic decoration turned off, and a little quieter:

[[code 4]]

Both versions have about the same number of notes. In the first, the phin and so add slides and joined notes. In the second they don't, so each beat is tidier. Either can be right, depending on the effect you want.

## Now try it

1. Change the so's `'beat'` to `'twobeats'`, so it plays one note every two beats.
2. Raise the phin by an octave: add `.up()` after `.plain()`. It then no longer shares a range with the khaen.
3. Replace the numbers in `refrain()` with the tune you wrote in lesson 3. The khaen, phin and so all change together.

## Key points

- You can write a tune as numbers, give it a name, and hand it to different instruments.
- With many instruments, let some play more notes and some fewer, and keep the decoration light.

If the sound is still too crowded, [the next lesson](#07-sides) shows how to spread the instruments between left and right.

:::more Why the haisong plays only the home note
Traditional Isan music is built on the khaen's drone and the tune, with no need for changing chords. The bass can therefore stay on `1` and doesn't have to move as often as in a pop song. This also makes the music easy to combine with techno, which comes later. The haisong part is this course's own addition.

Source: [Adler, Khaen for Composers](https://www.christopheradler.com/wp-content/uploads/2024/08/khaen-for-composers.pdf), pages 4 to 9
:::

# 17 · Three songs in one set

This is the last lesson of this part. It joins the three toei into one set of sixty-three bars, more than two minutes of music without a pause.

Isan bands really do play them this way. Three in a row are called **เต้ยสามจังหวะ** (toei sam jangwa), "toei in three rhythms", and they are the three songs from lessons 12 and 13. Here all three share the same drum pattern, so the music stays connected when the song changes.

## Plan the order

The three songs are arranged like this:

1. **Open** with the one that's easiest to recognize, the ordinary toei.
2. **Change twice in the middle.** The khong (lesson 12) has lower notes, and the phama (the "Burmese toei" from lesson 13) has an extra `b`.
3. **End** with the first song again. When a familiar tune comes back, the listener knows the end is near.

Each time a new song begins, reduce the instruments first: one lead and at most one quiet companion, so the new tune is easy to hear. The tune in the final `home` is already familiar, so the full band can play it from the start.

| Section | Bars | What plays the tune | What happens |
|---|---|---|---|
| call | 2 | none | long drum and small cymbals only |
| plain | 8 | phin | the first song |
| plain, all | 8 | full band | more instruments |
| khong | 8 | khaen | new song, fewer instruments, lower notes |
| khong, two voices | 8 | phin and ponglang in turn, with a quiet khaen | they change over every two bars |
| phama | 10 | ponglang and a quiet khaen | new song, with the added `b` |
| phama, all | 10 | full band | more instruments |
| home | 8 | full band | back to the first song, with the most instruments |
| last step | 1 | phin and khaen | the end |

## The whole set

[[code 1]]

Look at `lute(notes, level)`. It has two places to fill in, the **tune** and the **loudness**. All three songs can use the same `lute`, so there's no need to write it three times.

`{ drone: false }` stops the phin from plucking a low string automatically when the tune rests. In `around( )`, the so and the wot follow the same tune, with one note per beat on the so and one every two beats on the wot.

The two phama sections have no `jar`, so the bass rests for twenty bars. When it returns in `home`, the sound is fuller.

## Now try it: make your own set

There's no need to rewrite the drums or the instruments. All you need is **three tunes**:

1. The first is easy to remember. You can use the one you finished in Start from Zero lesson 21. Copy only the numbers inside the quotes, without `phin.play`.
2. The second differs from the first **in one way**: it steps instead of jumping, or it goes lower. You can also change the instrument.
3. The third has a note from outside the five.

Replace the tunes in the three functions above, adjust the number of bars in each section, and you have a set of your own.

When it's finished, check three things:

- Do the drums keep going at the moment the song changes?
- Does each new tune begin with fewer instruments?
- Does the first tune come back at the end?

## A blank page for your own set

The drums, instruments and order are ready. For now, the three tunes are as simple as possible, four bars each, and waiting to be replaced. Start with `first()`, make sure you can sing it, then go on to the next. (**Use my tune and drums** puts your tune from Start from Zero lesson 14 into `first()`.)

[[code 2]]

Your work is kept in the browser on this computer. Press **Save** to download a copy.

## What this part covered

| Topic | Method |
|---|---|
| Beats and half beats | one sound on the beat, another at the half beat |
| High and low | low instruments hit rarely, high ones often |
| Ornaments | write one main note per beat, then add short notes |
| Playing techniques | put marks on long notes, and use less decoration when there are many instruments |
| Call and response | one side goes first, the other answers, and they don't overlap |
| Rhyme | change the start of each line and keep the ending |
| Syncopation | leave a gap on the beat while another instrument holds it |
| Changing songs | keep the drums going and change only the tune |
| Notes outside the five | keep them short and step straight back to a neighbor |
| Left and right, near and far | separate the instruments with `.pan( )` and `.outdoor( )` |
| Voice | leave time to breathe, and keep the tune simple when there are many words |

These methods work in other kinds of music as well. Several of them come back in the next part, on techno.

:::more How traditional bands order the three
These three songs are the three kinds of toei: ธรรมดา (ordinary), โขง (Mekong) and พม่า (Burmese). According to scholars writing in the 1970s, singers usually strung them together **in no fixed order**, with a man and a woman taking turns. Another source, in Thai, says it's common to open with ธรรมดา and close with it again, and this lesson follows that order. Which of the middle two comes first was decided for this course, and you can swap them.

Young singers added toei to the very end of the sung duet after the Second World War, as a section with a clear rhythm and a light mood. It arrives only after a whole night of singing back and forth and saying goodbye. The night has a shape of its own: long and slow at first, then moving, and joyful at the end.

Source: [Miller and Chonpairot, The Musical Traditions of Northeast Thailand](https://thesiamsociety.org/knowledge-hub/uploads/research/275/664b0064a47de.pdf), pages 8 to 9
:::
:::more Sources
The tempo of 112 is based on measurements of recordings, which fall between about 108 and 127. The three tunes follow published notation, and every note has been checked. The choice of melody instruments, the points where they come in, and the bars where the bass rests were written for this course.

Sources: [e-shann: หมอลำ และวาดลำ (in Thai)](https://e-shann.com/หมอลำ-และวาดลำ/), [Traditional Isan tunes (PDF in Thai)](https://media.bpi.ac.th/admin/attach/w2/f20180927192142_WbUG9EYvDA.pdf)
:::

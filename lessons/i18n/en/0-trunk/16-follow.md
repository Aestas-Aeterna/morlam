# 16 · One tune, several instruments

A band of five doesn't need five different tunes. In traditional Thai ensembles, **everyone often plays the same tune, some with more notes and some with fewer.** This lesson does the same with Isan instruments.

[[code 1]]

`so` is a fiddle played with a bow. `.follow( )` makes it follow the tune, and `'beat'` limits it to one note per beat.

The phin plays `1 23 5 _`, and the so takes only the **last** note of each beat. So on the `23` beat, the phin plays two notes and the so plays just `3`.

## Read the picture

Find the `23` beat: the phin has two blocks there, and the so has one that fills the whole beat. The overall shape is the same, rising and then falling.

Now and then the two instruments briefly play different notes, such as the phin's `2` against the so's `3`. They're soon back on the same note, so you still hear one tune. This is called **heterophony**: several versions of the same tune at the same time.

## Now try it

`'beat'` has several alternatives:

| Written | The note changes |
|---|---|
| `'same'` | exactly as in the original tune |
| `'eighth'` | every half beat (long notes are bowed again every half beat too, so there may be more notes than in the original) |
| `'beat'` | every beat |
| `'twobeats'` | every two beats |
| `'bar'` | every bar |

Now add an even slower instrument, up high:

[[code 2]]

`wot` is the round panpipe, and `.up()` raises it by an octave. The phin now has the most notes, the so has one per beat, and the wot, the highest of the three, has one every two beats. Each one is easy to pick out.

**You wrote one tune, and three instruments play it.** Change one note in `tune()`, and the other two change along with it.

Put in your own tune and let the phin play it as written. Then choose a different setting for the so and for the wot, avoiding `'same'`.

## Listening quiz

[[quiz 1]] In which one does the so play **fewer notes**?
= B. There the so changes notes only every two beats.
[[end]]

## Key points

- `.follow(melody, how often)` makes an instrument follow the same tune.
- When there are many instruments, vary **how fast and how high** they play, so they're easy to tell apart.

:::more Where this way of playing comes from
Scholars of Thai music call it polyphonic stratification: the main tune and its variations sound at the same time, all drawn from the same material. Western pop usually adds chords to make the sound fuller. Here, different versions of one tune are layered instead.

Source: [Morton, Thai Traditional Music](https://thesiamsociety.org/wp-content/uploads/1970/03/JSS_058_2b_Morton_ThaiTraditionalMusic.pdf), page 3. The text discusses the classical music of central Thailand. Applying it to Isan bands is this course's own inference
:::

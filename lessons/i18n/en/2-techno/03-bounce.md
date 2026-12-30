# 3 · Let the bass be heard

The drums are done, and the bass comes next. Start with the most obvious approach and let the bass play together with the kick:

[[code 1]]

`g1` is the name of a note. Techno is often written with note names: the letter says which note it is, and the smaller the number after it, the lower the note. From low to high they run `c d e f g a b`, and the number goes up by one only at the next `c`, so the note just above `b1` is `c2`. `sawbass` is the bass sound of a synthesizer (an instrument that makes sound electronically). `.lpf(260)` sets how bright or dark the sound is. Lesson 8 explains it, so for now copy it as it is.

Can you hear the bass? Perhaps you notice only that the kick sounds thicker. The two sounds start together and both are very low, so **the louder kick covers up the bass**.

Many kinds of music run into this problem. There are three ways to solve it.

## Method one: separate them in time

The kick is on the beat, so the bass goes between the beats:

[[code 2]]

The bass is no louder than before, but now you hear it clearly, because it sounds while the kick is silent.

## Method two: separate them in pitch

If you want bass on the beat as well, use two notes, one low and one high:

[[code 3]]

`g2` is one octave above `g1` and still counts as the same note. The bass now moves between low and high without changing to another chord.

The kick still partly covers the `g1` on the beat, but the `g2` in between is very clear.

## Method three: turn the bass down when the kick hits

This is the method techno uses most often:

[[code 4]]

`.duck()` goes on the kick. Each time the kick hits, the synthesizers drop in volume automatically and quickly recover. (Acoustic instruments such as phin and khaen aren't affected.)

Besides making the kick clearer, this has a second effect. The `g1` on the beat becomes quieter, so the `g2` in between stands out. **The accent moves from the beat to the space between beats.** This alternation of quiet and loud gives dance music its characteristic groove.

The technique is called **sidechaining** and is used throughout electronic dance music.

## Now try it

1. Turn it around, high first and then low: `g2g1 g2g1 g2g1 g2g1`. Which version sounds heavier?
2. Fill all four steps by changing each group to `g1g1g2g1`. Does it sound too crowded together with the kick?
3. Keep the bass on one beat only: `g1g2 ~ ~ ~`. The bass doesn't have to sound all the time.

## Write it as a function

All four beats are the same, so there's no need to type them four times. Write a function and let the program repeat them:

[[code 5]]

`octaves(low, high)` has two places to fill in, one for the lower note and one for the higher. `.repeat(4)` repeats the text four times. `' '` is a space. A space means "next beat", and without it all eight notes would squeeze into one beat. Another space at the end leaves two spaces between bars, which makes the line easier to read and doesn't affect the sound. So `octaves('g1', 'g2')` equals `g1g2 g1g2 g1g2 g1g2`. When the notes change in the next lesson, you'll only need to edit the names inside the parentheses.

## Other uses

Whenever two sounds cover each other, these three methods apply: **separate them in time, separate them in pitch, or turn one of them down**.

## Listening quiz

[[quiz 1]] In which one does the bass **get quieter** when the kick hits?
= B. The bass alternates between quiet and loud. In A, it stays equally loud throughout.
[[end]]

## Key points

- When the bass and the kick sound together, the bass is covered up. Separate them in time or in pitch, or turn the bass down.
- `.duck()`: when the kick hits, the synthesizers drop in volume automatically.

:::more Numbers we measured
We measured the code in this lesson. Below 80 Hz, the kick on the beat is about 6 decibels louder than the bass, which is why the bass is hard to hear. With `.duck()`, the bass on the beat drops by about 7 decibels, so the high note in between ends up about 7 decibels louder than it. With the high note first and the low note second, there's about 9 decibels more low sound between the beats, so that version sounds heavier.

(Hz is the number of vibrations per second: the smaller the number, the lower the sound. A decibel is a unit of loudness. A difference of 10 decibels sounds roughly twice as loud.)

When a louder sound covers up a quieter one close to it, that's called masking.
:::
:::more What research says about sidechain
A paper on this technique points out that notes falling between two kicks become clear accents. If the volume recovers more slowly, the sound can also seem to arrive slightly late, which gives the rhythm a push and pull. `.duck()` recovers in 0.18 seconds by default. For a slower recovery, add `.duckattack(.3)` after `.duck()`. The number is the recovery time in seconds.

Source: [Music Theory Online 26.2](https://mtosmt.org/ojs/index.php/mto/article/view/622/67)
:::

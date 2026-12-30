# 15 · Finish a song with your own tune

Start from Zero lesson 11 has a four-bar tune built as a question and an answer:

[[code 1]]

So far it's only a phin and a drone. This lesson leaves the tune as it is and uses the methods you've learned to turn it into a complete song.

## 1. Take a short phrase and add fast drums

Fast drums go well with short tunes (lesson 7). So take only the opening, `1 23 5`, and give it a new rhythm that leaves the first step of every beat empty:

[[code 2]]

The notes are still `1 2 3 5`, but now they avoid the kick and sound more urgent.

## 2. Add a bass that changes notes

The bass uses four notes from the tune: `1`, `3`, `2` and `5`. The last one is an octave lower, written `5-`. A bass line can be written in numbers too:

[[code 3]]

The bass deliberately avoids `1` in the last bar. The tune has come home and the bass hasn't, so you want to hear the round again.

## 3. Add lyrics

First, look at the rhythm of the tune. Each bar has four notes. The first is on beat one and the last on beat three, followed by a held note or a rest. That calls for a line with **a stress at both the beginning and the end**:

> **FOL**low the **DRUM**

`fol` and `drum` are stressed, `low` and `the` are light. Write one line for each bar in this rhythm, four in all:

[[code 4]]

The tune hasn't changed at all. Look at the last word of each line. Lines one and three both end with `me`, and lines two and four end with `drum` and `come`, which sound alike and rhyme. This combines the rhyme from Temple Fair lesson 5 with the question and answer from Start from Zero lesson 11.

Lyrics don't have to be profound. These simply describe what the song is doing: come and dance, follow the drum, sing along.

## 4. Put the sections in order

| Section | Bars | What's in it |
|---|---|---|
| `alone` | 4 | only the phin and the drone of the khaen |
| `slow floor` | 8 | voice and slow drums |
| `build` | 4 | the short phrase gets brighter, the snare gets denser |
| `fast floor` | 8 | the short phrase, fast drums and bass |
| `breath` | 4 | only the so and the drone of the khaen |
| `everyone` | 16 | all the instruments |

`answer()` is the khaen's reply in the second half of each bar, while the tune holds or rests ([lesson 3](#03-talk)). `rise()` is the build-up from [lesson 7](#07-build).

[[code 5]]

The main tune is **the same from beginning to end** (`riff` is taken from its opening notes as well). Only `answer()` on the khaen is new. What changes between sections is the drums, the bass, the instruments and the order.

The words appear in only two sections, `slow floor` and the final `everyone`. The fast section in the middle has none, so listeners can concentrate on dancing. While the voice sings, the phin is slightly quieter, because there should be only one lead at a time.

The lyrics were written for this course. If you change them, this page plays short tones instead. To hear them sung, use the Morlam desktop app (the installation steps are in [Start from Zero lesson 20](course-0-trunk.html#20-voice)).

:::more Where the voice comes from
The voice is LEONA, made by Lotte V.

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.
:::

## Where to begin a song

You don't have to begin with the drums. Start from whatever you already have:

| What you have | First step | Next step |
|---|---|---|
| a tune you can hum | write it as numbers and find the home note | add a bass that changes once a bar |
| a rhythm that's good to dance to | write only the drums, until they make you want to move | add a bass that avoids the kick |
| something you want to say | say it aloud, find the stresses, and put them on the beat (Start from Zero lesson 20) | add a second line that ends on the home note |
| a sound you like | play one long note with it | add a simple tune |
| a place or a picture | list the sounds you'd hear there and which comes first | arrange them with `section( )` |
| a song you like | study its tempo, its bass, the notes that keep returning and the places left empty | use the same methods with notes of your own |

The last row matters. Learning from someone else's work means understanding **how it's made**, not taking its tune.

## Choose a method by its effect

There are many methods, and you don't need them all. Decide what effect you want, then look for it here:

| Effect | Methods |
|---|---|
| a tune that sounds more like a real player | [playing techniques](course-1-morlam.html#04-hands), [glide](course-2-techno.html#13-glide), [breaths](course-1-morlam.html#15-singer) in the voice |
| a repeated phrase that stays fresh | [change the bass](course-2-techno.html#04-walk), [brighten gradually](course-2-techno.html#08-light), [brighten each note](course-2-techno.html#12-mouth), [cut into pieces](course-2-techno.html#22-cut), [cut into syllables](#13-syllable) |
| a fuller sound | [several instruments on one tune](course-0-trunk.html#16-follow), [several voices on one note](course-2-techno.html#23-crowd), [distortion](course-2-techno.html#21-rough) |
| clearer instruments | [left and right](course-1-morlam.html#07-sides), [`.duck()`](course-2-techno.html#03-bounce), take one instrument out |
| a sense of space | [outdoors](course-1-morlam.html#09-outside), [indoors](course-2-techno.html#16-inside), [placing left, right, near and far](#10-stage) |
| long notes that aren't stiff | [drifting pitch](#06-haze), [echo](course-2-techno.html#07-echo) |
| a sign that the section is about to change | [`riser`](course-2-techno.html#14-noise), [`toll` and `quake`](course-2-techno.html#15-door), [build-up](#07-build), an empty beat |

Three or four of them are enough for one song.

## When you get stuck

- **Too crowded**: take out one instrument, or move one to the side.
- **Too empty**: don't add notes yet. Try an echo on the last note first.
- **Too little change**: keep the tune and switch one instrument, or let a long note in the background drift.
- **Like several songs at once**: check whether some instruments are indoors and others outdoors, and put them all in the same kind of space.
- **Many effects, and it still doesn't sound good**: remove every effect, keep only the tune, and hum it. Once you like the tune, bring the effects back one at a time.

## A blank page for your own song

This box has only slow drums, fast drums, a bass, the drone of the khaen and a very simple tune. Change the tune first, then the drums, and the order last. If you wrote a tune in Start from Zero lesson 14, press **Use my tune and drums** to put it into `tune()`. This page has two sets of drums, slow and fast, so yours aren't filled in automatically. Edit `slowFloor()` and `fastFloor()` yourself. For other instruments, copy the functions you need from the whole song above.

[[code 6]]

Your work is kept on this page, on this computer. Press **Save** to keep a separate copy.

## When it's finished, check these points

1. Which instrument is the lead in each section?
2. Do any two instruments do the same job? If so, keep one of them.
3. Which section is the loudest? Does the sound thin out before it?
4. Is there one element that runs from start to finish? It holds the song together.
5. Is there a sound that appears only once? That will be the most special moment.

Finally, play it for a friend. **Don't explain anything at first, and see whether they start to nod along.**

## The whole course at a glance

| Topic | Main point |
|---|---|
| Beat, accent | show when to nod and where beat one is |
| Offbeat, syncopation | sounds between the beats make people want to dance |
| Home | stopping on `1` sounds finished, stopping on another note doesn't |
| Question and answer | the same start, a different ending |
| Lyrics | say them aloud first, and put the stressed syllables on the beat |
| Ornaments | write the main notes first, then add short notes |
| Several instruments | different pitches and different densities keep them clear |
| The lead | only one at a time, with the others slightly quieter |
| Bass | keep the tune and change the bass, and the feeling changes |
| Bright and dark | bright sounds stand out, darker ones become background |
| Indoors, outdoors | set the space and the distance |
| Playing techniques | glides, vibrato and breaths bring movement into a single note |
| Contrast | use less first, and what follows sounds richer |
| Rest | pause for a beat, and the next one stands out |

These are methods, not rules. Once you know what each one does, you're free to use them in your own way.

Now it's time to begin a song of your own.

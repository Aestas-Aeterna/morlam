# 26 · Create your own techno

You've now seen how four songs are made, and you've completed an original one ([Last Train](#10-train)). Use the steps below to create another, making one decision at a time.

| Step | Question | Lessons |
|---|---|---|
| 1 | What's the tempo? | [1](#01-floor) |
| 2 | What goes between the beats? | [2](#02-between) |
| 3 | How are the bass and the kick kept apart? | [3](#03-bounce), [19](#19-dodge), [20](#20-kick) |
| 4 | Which four notes does the bass use? | [4](#04-walk) |
| 5 | Does the tune fall on the beat? Do the rests get echo? | [6](#06-hook), [18](#18-off), [7](#07-echo) |
| 6 | What does the tune sound like: bright or dark, clean or distorted, with or without a bright start on each note, with or without slides, thin or thick? | [8](#08-light), [21](#21-rough), [12](#12-mouth), [13](#13-glide), [23](#23-crowd) |
| 7 | What is taken away first, and when does it come back? Is there a `riser` before that? | [11](#11-subtract), [24](#24-contrast), [14](#14-noise), [15](#15-door) |
| 8 | How large is the indoor space? Which instruments are near and which are far? (For outdoors, see [Temple Fair lesson 9](course-1-morlam.html#09-outside)) | [16](#16-inside) |

The first question in step 5 has the greatest effect: does the tune fall on the beat? If it does, as in Vanished, it's easy to sing along. If it avoids the beat, as in poster boy, it keeps driving forward.

## A complete example

**Steps 1 and 2: the drums.** The tempo is fairly fast, at 126. The hat plays only between the beats, which leaves room to add more later.

[[code 1]]

**Step 3: the bass.** This uses the patterns from lesson 19: held, held, two hits, one hit. Start with a single pitch:

[[code 2]]

**Step 4: changing notes.** Write a function that produces one bar and takes a note name. `${n}` means "fill in `n` here", and the text around it goes inside backticks `` ` ``:

[[code 3]]

**Steps 5 and 6: the tune.** The returning note is `e5`, and most bars start on it. The tune falls on the beat and has a dark tone.

[[code 4]]

`light` is the number that controls the brightness. It's left as a setting to fill in, so each section can use a different value.

**Step 7: take away, then bring back.**

[[code 5]]

The song has forty bars and uses one tune, drums, a hat and a bass. The four bars of `opening` remove the drums and bass while the tune gradually brightens, and then `everything` brings them all back. (To make the brightening more obvious, choose an instrument with more overtones, as in lesson 9, by changing `hollow` to `beam`.)

## Blank page: your techno

This page starts with simple drums, bass and a tune. Work through the questions above and replace each part with your own. Leave step 8 until last: finish the song, then add distance.

You can also use a tune you've already written. Press "Use my tune and drums", and your tune from lesson 14 of Start from Zero goes into `hook`. If it has too many notes, remove a few (lesson 6). If you used `sutsanaen` in lesson 14, the home note is G, so change the first `bar('a1')` to `bar('g1')` to start the bass at home.

[[code 6]]

Your work is kept on this page on this computer. Press "Save" to keep a separate copy.

## Check your song

1. **Turn off the tune**, leaving only the drums and bass. Does it make you want to move?
2. **Turn off the drums.** Can you still sing the tune?
3. Play it at low volume on a phone. Can you still hear the bass? If not, add a distorted bass layer (lesson 21).
4. Are there fewer sounds just before the loudest section?
5. Take a break, then listen again. If a sound is annoying, turn that one off first.

## What this part covered

| Topic | How to do it |
|---|---|
| Kick | Keep it steady on every beat, so the other instruments have room to vary |
| Bass and kick | Separate them in time, separate them in pitch, or use `.duck()` |
| Changing the bass | The tune repeats while the bass changes note, and the music sounds different |
| A tune that's easy to remember | A simple rhythm, one returning note, rests, and an occasional big leap |
| Bright and dark | Bright sounds stand out, dark ones stay in the background, and gradual brightening builds expectation |
| Starting and fading | Sounds that mark the beat are short, and background sounds can be long |
| Echo | The tune needs rests first |
| Brightness and slides within notes | Keep the pitches the same and create variety with `.lpenv( )` and `.glide( )` |
| Sounds that mark a section | Use them only at the start of a new section, after one empty beat |
| Distance indoors | Farther means more reverb at the same loudness |
| Taking away and bringing back | The fewer sounds before, the more powerful the return |
| The first step | Leave the first step of each beat to the kick |
| Distortion | Makes the bass audible on small speakers. Use it on one or two instruments at a time |
| Chopping | Play the original tune in full before chopping it |
| Thick sounds | Start thin, then go thick |

The last part combines temple fair tunes with techno drums.

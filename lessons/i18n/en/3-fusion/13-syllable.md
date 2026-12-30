# 13 · Syllables as rhythm

Isan singers sing a poem from beginning to end. Techno often takes **a single word** and repeats it like a drum.

First, listen to a complete line:

[[code 1]]

Now the same line, cut into syllables:

[[code 2]]

## How `.syllable( )` works

It chooses syllables by number, **counting from 0**:

| Number | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Syllable | stay | un | til | the | mor | ning |

`'0 0 ~ 2'` means stay, stay, rest, til. The items **share one bar equally**: four items get one beat each, and eight items get half a beat each. The example above has eight. Always leave a space between the numbers, because a number can have two digits.

`.syllable( )` cuts at the syllables, so every piece is a whole one. `.chop( )` from [Techno lesson 22](course-2-techno.html#22-cut) cuts by time into equal lengths and ignores the words, so it may cut a syllable in half.

## Repeat a single word

Make `stay` the word that keeps coming back, like the hook in [Techno lesson 6](course-2-techno.html#06-hook), and place it between beats:

[[code 3]]

Every syllable falls between two beats, away from the kick, so both stay clear.

To write more than one bar, use `< >`, where each group in `[ ]` is a bar. Here bar one has `stay`, bar two has `mor` and `ning`, and then the pattern repeats.

## First whole, then in pieces

If the line is cut up from the start, listeners can't understand the words. **Sing it whole once**, and later a single `stay` is enough to bring back the full line.

## Song 4: Before Dawn

The line `stay until the morning` now grows into a whole song, and in the last section the morning arrives.

[[listen 1]] Before Dawn, sixty bars

| Section | Bars | What happens |
|---|---|---|
| `song` | 8 | the voice sings both lines complete, without drums |
| `one word` | 16 | only the separate syllables remain, with drums and bass |
| `answer` | 8 | the phin plays the tune that the voice sang |
| `build` | 4 | `stay` repeats two, four, then eight times a bar, with an empty beat at the end |
| `dance` | 16 | the syllables and the phin take turns, one bar each |
| `morning` | 8 | both lines complete again, with a second voice |

[[code 4]]

In the `dance` section, the odd bars have `stay` and the even bars have the phin. The two never sound at the same time.

## Combining it with other parts

| Use with | How |
|---|---|
| Kick drum | place the syllables between beats |
| Echo | use only a little, or the words blur |
| Build-up | let a word get denser instead of a snare |
| Phin | take turns, one bar each. The phin stops while the voice sounds |
| The complete line | include it at least once |

## Now try it

1. Change every `0` to `4`, so that `mor` repeats. Which sounds better, `stay` or `mor`?
2. Write a pattern of your own, such as `'0 ~ 2 4'`, and then a denser one, such as `'0 0 ~ ~ 4 5 ~ ~'`.
3. In `dance`, replace `.delay(.3)` after `word( )` with `.indoor(10)` to move the voice a little farther away. (Avoid using both at once, because the words would blur.)

(When you change the numbers in `.syllable( )`, you hear the result on this page, because the complete line was sung in advance. To change the lyrics, you need the Morlam desktop app.)

## Listening quiz

[[quiz 1]] Which one is **cut into syllables**?
= A. Only `stay` and one `mor` are left, repeating again and again. B sings the complete line.
[[end]]

## Key points

- `.syllable('0 0 ~ 4')` chooses syllables by number, so you can arrange them like drum hits.
- Sing the line whole, then cut it up, and sing it whole once more at the end.

:::more Where the voice comes from
The voice is LEONA, made by Lotte V. The lyrics were written for this course. The license terms and installation steps are in [Start from Zero lesson 20](course-0-trunk.html#20-voice).

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.
:::

# 17 · Full song: Acperience 1 cover

In 1992, the German act Hardfloor used a few machines to make a nine-minute track called "Acperience 1". Its two main bass lines use only **one note** from start to finish: `g`. More than thirty years later it's still being played. This lesson builds the whole song by adding one sound at a time.

[[listen 1]] Acperience 1 cover

The main tools are `.lpenv( )` from [lesson 12](#12-mouth), which makes each note go from bright to dark, and the slides from [lesson 13](#13-glide). There's only one new idea: **the bass repeats every three steps while the kick hits every four, so their cycles have different lengths.**

## Step 1: kick every four steps, bass every three

[[code 1]]

The bass has only three steps: a high `g2`, a low `g1`, and one more step that holds the low note. After three steps it repeats immediately, without waiting for the kick:

| Step | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Kick | **boom** | | | | boom | | | | boom | | | | **boom** |
| Bass | **high** | low | – | high | low | – | high | low | – | high | low | – | **high** |

On step 1 the kick and the high note sound together. After that they drift apart, and they meet again only on step 13. This is why such a short bass line takes a long time to become tiring: **four high notes in a row each fall at a different distance from the kick.**

When two sounds repeat at different lengths, it's called **polymeter**.

How many beats should you write? One beat has four steps and the bass cycle has three, and 3 × 4 = 12. Twelve steps, or three beats, complete the cycle exactly, so it repeats without a break.

## Step 2: accents on a three-step cycle too

So far every note is equally sharp. If the first of every three steps is especially sharp, the three-step pattern becomes clearer. Raise `.lpq( )` to 22 on that step and leave the other two at 6.

[[code 2]]

`'<22 6 6>*16'` uses a new number on each step: 22, 6, 6, then from the beginning again. `*16` means sixteen changes per bar, exactly one per step. The high note and the sharp accent both come every three steps, so the accent always falls on the high note.

`.sustain(.9)` holds the note at nine tenths of its volume while it lasts.

## Step 3: a second bass line with five empty steps in the middle

The second bass line repeats only once **per bar**. It starts with a long note, leaves five steps empty, ends with a run of quick notes, and slides back to the start of the next bar:

[[code 3]]

`.delaytime(60 / 125)` is exactly one beat (at 125 beats per minute, a beat is 60 divided by 125 seconds). Each note's echo comes one beat later. The echo of the long opening note falls exactly in the five empty steps. For the two notes on the last beat, the first echo falls on beat one of the next bar and the second on beat two, which is also empty. This is the method from [lesson 7](#07-echo): **leave empty steps first, and the echo is easy to hear.**

## Step 4: give the short notes a burst

In the original, the short notes of the second bass line have a bursting quality that this version doesn't have yet. The key is how quickly each note darkens:

- Long notes darken gradually.
- Short notes are brightest at the very start and darken within a tenth of a second.

The two kinds of note need different settings, so they're split into two sounds that together still form one bass line:

[[code 4]]

`hold` plays the long notes and `burst` plays the short, bursting ones. `echo( )` turns the one-beat echo into a function that both sounds share. `burst` uses these settings:

| Code | What it does | Without it |
|---|---|---|
| `.lpattack(.001)` | Reaches full brightness within a thousandth of a second | Deleting it makes almost no difference, because `acid` needs only two thousandths of a second anyway. At `.1` the start brightens slowly and the burst is lost |
| `.lpdecay(.09)` | Darkens in less than a tenth of a second | It takes too long and turns into an "ah-oo" |
| `.hpf(750)` | Reduces the low frequencies | As the note darkens, its low frequencies grow, so it gets louder and its loudest point comes later |
| `.clip(.8)` | Each note lasts only 80 percent of its length | The notes run together |
| `.distort('2:.4:asym')` | Makes the sound rough and adds high overtones | Too clean and not sharp enough. [Lesson 21](#21-rough) explains it in detail |

## Step 5: add a darker bass line

[[code 5]]

- `low()` has a cycle of two beats. Its first two steps are empty, so the kick sounds first. It's dark and has few notes, so it doesn't attract attention.
- `first( )` is written with `g1`, but `.hpf(150)` has reduced its low frequencies. The lowest range is reserved for the kick and `low()`, so the bass lines don't blur together.
- The kick has a cycle of two bars. It has one extra hit on the last step of the first bar, right before beat one of the second.
- `open` sets the brightness of this bass line. Over these six bars it goes from dark to bright **without changing a single note**.

Together with the bass line from step 4, there are now four different cycle lengths:

| Sound | Steps per cycle |
|---|---|
| `first` | 3 |
| `low` | 8 |
| `hold` plus `burst` | 16 |
| Kick | 32 |

## The whole song

| Section | Bars | What's new |
|---|---|---|
| `kick` | 6 | Only the kick |
| `low` | 6 | Adds `low()` and a hat with four hits per beat |
| `hats` | 6 | Adds another short hat (`tss()`) in the middle of each beat |
| `first acid` | 18 | The three-step bass, gradually getting brighter |
| `second acid` | 18 | `hold()` and `burst()`, a "splash" pattern with a two-bar cycle (`splash()`), very light noise (`air()`) and a sustained high note (`wire()`) |
| `no floor` | 12 | Removes all the drums and `low()`, and keeps the two acid lines and the high note. In the last five bars the noise (`air()`) gradually grows |
| `everything` | 18 | The kick, hats, `low()` and the splash all return |
| `closing` | 12 | Only the two acid lines and the high note. In the last six bars the acid lines gradually get quieter while the high note stays the same |

Each of the first four sections adds only one or two sounds and lasts long enough before the next one enters. [Lesson 11](#11-subtract) began with every sound and took them away one by one. This song does the exact opposite.

The code below is long and mostly detail, and **you don't need to understand all of it**. Start with `song( )` at the very bottom, which follows the same order as the table. Then find `first()` (the bass from step 2, written as a function in step 5), and `hold()` and `burst()` (step 4). Some numbers differ slightly from the earlier ones because they've been adjusted to match the recording of the original. For example, `.lpq( )` in `first()` was 22, 6, 6 and is now 16, 12, 12. The accent in the original isn't that strong, and it was exaggerated earlier to make it easier to hear.

[[code 6]]

In `'<450!9 600!3 800!6>'`, each number covers one bar, and `450!9` means 450 for nine bars in a row. This gives the same bass line a different brightness in each section.

All section lengths are deliberately multiples of 6. The three-step bass lines up with the start of a bar once every three bars, and the kick has a cycle of two bars. Since 6 can be divided by both 3 and 2, **all the sounds return to their starting point together** every six bars, and that's the most natural place to change sections.

## Three choices in the arrangement

1. **The two acid lines use only one note.** When the note doesn't change, attention goes to the brightness and the accents. If the bass changed note every bar, listeners would notice that first and miss the brightness.
2. **`no floor` removes the drums and `low()`.** Without the kick, the beat is hard to follow. In the last bars the acid gradually brightens and the noise grows, and when the kick returns, the beat is instantly clear again.
3. **There's no separate main tune and little warning before a section change.** Only at the end of `no floor` does the noise gradually grow, doing the job of a `riser`. Elsewhere the song relies on time: each section is long, and something new enters only once listeners have settled into it.

## Combining it with other parts

| Used with | How |
|---|---|
| The three-step bass | The kick has to hit every beat. If it often leaves the beat too, there's no way to tell where the beat is |
| The two acid lines | One has more notes and the other leaves rests. If both are full, they're hard to tell apart |
| A hook | Leave it out at first. If you do need one, place it in the five steps where both `hold` and `burst` are empty |
| `.indoor( )` ([16](#16-inside)) | It works on `splash()` or `burst( )`. Avoid it on the kick and `low()` so the low end stays clear |
| Section-change sounds ([14](#14-noise), [15](#15-door)) | The original hardly uses them. Try adding `quake` on the first beat of `everything` and hear whether it feels more like a drop, the moment the drums and bass come back together |

## Now try it

1. In the step 5 box, change `first` to a five-step cycle and write out five beats: `'g2g1_g2 g1g2g1_ g2g1g2g1 _g2g1g2 g1_g2g1'`. How many bars pass before it returns to the start together with the kick? (The bass cycle is five steps and the kick cycle thirty-two. 5 × 32 = 160 steps, or ten bars.)
2. In the step 2 box, change only the numbers for `lpq`, to `'<22 6 6 6>*16'`. The bass has a cycle of three steps, and 22 now comes every four. Does the sharp accent still always fall on the high note? (No. The first time it falls on the high note, the second time on the low note. The third time it meets a `_`, where no new note starts, so you don't hear an accent. Then the pattern starts again.)
3. In the step 4 box, change `.lpdecay(.09)` in `burst` to `.3`, then to `.04`. Which one bursts, and which one sounds like "ah-oo"?
4. Next, add `.indoor(10)` at the end of the `burst` line to place the bursting notes in a warehouse.
5. Change the pitch. In the step 5 box, change every `g` inside `' '` to `a`, `b2` to `c#3`, and `e2` to `f#2` (`#` raises a note by a half step). Every note has to rise by the same distance for the bass line to keep its character.

## Listening quiz

[[quiz 1]] Which bass line has a **three-step cycle**?
= B. In A, every high note falls together with a kick. In B, the high note keeps changing position.
[[end]]

## Key points

- Combine a three-step bass cycle with a kick every four steps, and even a very short phrase stays fresh for a long time.
- Notes and accents can share the same cycle length or use different ones.
- To make a note burst, let it be brightest at the very start and darken at once.
- Even a bass with one note can carry a whole song if its brightness keeps changing and other sounds join one by one.

:::more What comes from the original and what is new
These things were measured from the recording: the tempo of 125, the kick positions (including the extra hit every two bars), the three notes of `low`, every step of the two acid lines, the one-beat echo on the second line, and the order in which the sounds enter. The original has 282 bars and lasts nine minutes. This version is shortened to 96 bars, with section lengths chosen for this course.

The brightness of the two acid lines in each section, and how fast `burst` darkens, were also measured from the recording.

The sounds come from Morlam's `acid` and `hollow`, drum samples, basic waveforms and noise, not from the machines used in the original. The loudness and brightness of each section were compared with the original, and they differ by about 4 decibels on average. The position of the splash was inferred from the moments when the high frequencies get louder, and it's the least certain part of the song.

Original: Hardfloor (Oliver Bondzio and Ramon Zenker), Acperience 1, 1992. They used the TB-303 described in lesson 12, sometimes six at once. This page contains only our cover, not the original recording.

Source: [Hardfloor](https://en.wikipedia.org/wiki/Hardfloor)
:::

# 20 · Putting words to a tune

Until now, instruments have played all the tunes. In this lesson, a **voice** sings.

Leave the tune aside for a moment, and **say** this line three times:

> walking home tonight

As you speak, some syllables naturally come out stronger: **WALK**ing **HOME** to**NIGHT**. This is called **stress**, and every English sentence has it. (For now the voice can only sing in English. Lyrics in another language may bring up red text.)

Three stresses fit neatly on three beats:

[[code 1]]

In `sing('words', 'tune')`, the words come first and the tune second. **Each syllable gets one note.** You don't have to split the words yourself: `walking` automatically becomes `wal` and `king`.

In the picture, the stressed syllables `wal`, `home` and `night` fall on beats one, two and three, and the light syllables `king` and `to` fall between beats.

## Put the stress on the beat

The kick drum hits on every beat, so a syllable on the beat sounds together with it and seems stronger. When the syllables you stress in speech fall on the beat, the line sounds natural and is easier to understand.

What happens when they don't line up? These two lines have the same words and notes, half a beat apart:

[[quiz 1]] Which one sounds more like normal speech?
= B. In A the stresses fall between beats, while KING and TO land on the beat. You can still use A, and many songs bring words in early or late on purpose. Once you know where the stress is, you can control the effect of moving it.
[[end]]

## A breath between lines

Singers need to breathe, so leave some silence in the tune, usually between two lines.

[[code 2]]

- Wrap the text in `` ` `` (the key at the top left of the keyboard, next to the number 1), and you can write it on several lines. Each line of words goes with one line of the tune.
- The first line stops on `3`, unfinished. The second stops on `1`, back home. It's the question and answer from lesson 11.
- The `~` at the end of each line is the place to breathe. If you leave at least one beat and at least 0.6 seconds, the voice takes a breath before the next line. (At a tempo of 100 or slower, one beat is enough.) The breath is quiet, and the kick drum here almost hides it. [Temple Fair lesson 15](course-1-morlam.html#15-singer) has an example without drums, where it's easier to hear.

(With one line of lyrics and a place to breathe, you can start writing songs. This is a good place for a break before the next two sections.)

## Long notes and melisma

Words can have different lengths. **Give the most time to the most important word.**

[[code 3]]

- `3 _`: `home` is stretched to two beats. The part you stretch is the vowel, so words with long vowels, such as `home`, `night` and `rain`, are easier to hold.
- `(35)`: the two notes in parentheses belong to **one syllable**, which slides from `3` to `5`. Singing several notes on one syllable is called **melisma**. Once per line is enough. Any more, and the words become hard to follow.

## Voice and instruments take turns

[[code 4]]

Two things to notice:

1. **The fourth line comes in early.** `and I` is two light syllables, so it goes on the last beat of the bar before, and **KNOW** lands on beat one. Notes that come in early like this are called a **pickup**.
2. **The `wot` plays the same tune.** You've just heard the words, so they may come to mind when the panpipe enters.

When the voice sings, it's the lead, so the other instruments should be quieter and play fewer notes. In the first section, only the drone accompanies it. The drums and bass don't join the voice until it returns in the third section.

## Now try it

One thing to know first: when you change the words, this page plays short tones in place of the voice, because a web page can only play lines that were recorded in advance. To hear LEONA, the singing voice, sing your words, press **Save** and open the file in the Morlam desktop app. The voice has to be installed there once, and the steps are at the bottom of this lesson.

1. Think of something small that happened today and **say** it as one English sentence. Clap along to find the stressed syllables. If you're not sure, check a dictionary: the syllable after ˈ is stressed. For example, "tonight" is /təˈnaɪt/, so the stress is on "night".
2. Give each stressed syllable a beat, and fit the light ones in between (one note per syllable, so the numbers must match). Use only `1` until the rhythm is right, then change the pitches.
3. Then write a second line whose tune returns to `1`.

If you don't have a tune in mind yet, write only the words:

```text
voice: sing('walking home tonight')
```

Morlam makes a first draft that follows the stresses, and shows the tune in small text below the Play button. Copy it into your code and change it from there.

:::more One possible answer
"rain" is the most important word, so it's the longest, and it has a melisma. The light word "in" also falls on a beat, because this line has only two stresses and the beat between them needs a word.

[[code 5]]
:::

:::more How Isan singers do it: words decide the pitch
English words have stressed and light syllables, so lyrics decide the **beat**. In Lao and the Isan language, as in Chinese, the **tone** of a word decides its meaning, and the wrong pitch turns it into another word. So mor lam singers don't fit words to a fixed tune. They know a number of melodic patterns, and shape the tune on the spot from the tone of each word.

Songs in Chinese face the same problem. Both syllables of guóqí (national flag), for example, rise in pitch. If the tune goes down there, listeners may hear a different word.

Sources: Terry E. Miller, [Lao lam](https://seasite.niu.edu/lao/LaoStudies/tmill.htm); [Mor lam](https://en.wikipedia.org/wiki/Mor_lam)
:::

## Key points

- Say the line first, find the **stresses**, and put the stressed syllables on the beat.
- One note per syllable, `_` to hold, `( )` for a melisma, `~` for a breath.
- **Pickup**: light syllables go on the beat before, so the stressed one lands on beat one.

For breaths, deeper vibrato and singing in harmony, see [Temple Fair lesson 15](course-1-morlam.html#15-singer). For splitting a word into syllables and using them as a rhythm, see [Morlam × Techno lesson 13](course-3-fusion.html#13-syllable).

:::more Installing the singing voice in the desktop app
The singing voice in this course is LEONA, made by Lotte V. The author asks people to download it from the official page, so it isn't included with Morlam. You only need to install it once:

1. Open the Morlam desktop app (if you haven't installed it yet, you can skip this and still follow the course). In the command line at the very bottom, type `voice page` and press Enter to open [the LEONA download page](https://github.com/lottev1991/LotteV-Voicebank-Update-Repo/releases/tag/v0.0.1b-leona). Read the terms of use there first.
2. Download `LEONA.-Ubasti-.AI.for.DiffSinger.BETA.zip`, about 536 MB. There's no need to unzip it.
3. Return to Morlam, type `voice import` and press Enter. Morlam looks for the file in your Downloads folder. If it's somewhere else, add the path, for example `voice import D:\music\LEONA.zip`.

Singing works only in the desktop app, not when Morlam is open in a browser.
:::
:::more The voice, its license and sources
LEONA is a synthetic singing voice made by Lotte V. The computer sings with it from the words and pitches you write. All the lyrics in this course are original.

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.

The voice is released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), which requires you to credit the author. The program that produces the sound (the vocoder) is released under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), where NC means NonCommercial. As we understand it, songs made with this voice may not be used to make money.

Sources: Keppie Coutts of Berklee on [keeping the natural stress of the language](https://www.berklee.edu/news/berklee-riffs-natural-music-language); [Lyric setting](https://en.wikipedia.org/wiki/Lyric_setting)
:::

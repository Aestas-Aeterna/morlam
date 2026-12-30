# 1 · The beat

You don't need to play an instrument or know how to program. This lesson takes a single line of typing.

**Morlam** is a programming language for making music by typing, and whatever you write in it can be played right here on the page.

Press the play button below and listen:

[[code 1]]

The sound you heard comes from this one line of text, which does the same job as sheet music.

Next, change it yourself. Press **Edit** at the top right to edit the text, **Play** to hear the result, and **Stop** to end it. The first time, the instruments need a moment to load.

Start with the smallest possible change: turn `kick` into `snare` (a snare drum) and press Play again. (Typing `x x x x` would sound the same for now. Lesson 2 explains why.)

(Keyboard shortcuts: `Ctrl` + `Enter` plays and `Ctrl` + `C` stops, as in the Morlam app.)

## What the line says

Read from left to right, it says: **kick drum, hit, once.**

| Written | Meaning |
|---|---|
| `kick` | which instrument plays: the kick drum |
| `.hit( )` | what it does: hit |
| `'x'` | the pattern: each `x` is one hit |

You wrote only one hit, but the drum keeps going, because Morlam repeats the pattern until you press Stop.

## Move to the beat

Play it again, and nod along or tap your leg.

The steady pulse that makes you want to nod is called the **beat**. Here the kick drum hits once on every beat, so you nod in time with the drum.

## Now try it

To change the instrument, replace the first word. You can edit the box above, or start from this example:

[[code 2]]

`klong` is a long drum, carried on the body while it's played. It comes from northeastern Thailand, a region called **Isan**, which is home to many of the instruments in this course. Try `ching` (small cymbals) and `krap` (wooden clappers) too.

The sound is completely different, but you nod at the same speed. **The instrument changes, and the beat stays the same.**

## If red text appears

Everyone makes typing mistakes, and they can't break anything. If you type `kik` instead of `kick`, for example, the page tells you which line to look at and what to change:

> Line 1: change kik to kick.

Below that is "Original message", the technical version of the error, which you rarely need to open.

Find the line and the word it names, correct the mistake, and press Play again. Sometimes Morlam can't tell what you meant and points only to the line, so check that whole line.

The characters people most often leave out are the single quotes `' '` around the `x` and the closing parenthesis at the end.

## Key points

- **Beat**: the steady pulse that makes you want to nod along.
- Each instrument gets one line, which names the instrument, what it does and how. Every instrument you add later is written the same way.

:::more Further reading: why people move to a beat
In one experiment, sleeping newborns heard a steady rhythm in which the most important hit was occasionally left out. Their brain waves reacted, as if they had noticed that something was missing. The researchers think people very likely expect a beat from birth. Only 14 babies took part, so this is strong evidence but not the final word.

Source: [Winkler et al. 2009, Newborn infants detect the beat in music](https://pmc.ncbi.nlm.nih.gov/articles/PMC2631079)
:::
:::more Using the Morlam app
The desktop version opens like any other app. If you're used to the terminal, install Morlam by following its README, then type `morlam`, and it opens in your browser. The sound is made on your own computer, so you don't need the internet once it's open.
:::
:::more If you know Strudel
`kick.hit('x')` is roughly `s("bd*4")`. The difference is that in Morlam, every group separated by a space is always one beat. A longer pattern takes longer to play, and isn't squeezed into a single cycle.
:::

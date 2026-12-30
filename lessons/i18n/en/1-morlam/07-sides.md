# 7 · Left and right

(Headphones are best for this lesson. Left and right are hard to tell apart on a phone speaker.)

The last lesson used less decoration to keep a larger group from blurring. Another way is to **spread the instruments between left and right**.

First, hear everything in the middle:

[[code 1]]

Now the small cymbals are on the left and the wooden clappers on the right:

[[code 2]]

The notes and the loudness haven't changed, but the cymbals and clappers are now easy to tell apart, because one is in your left ear and the other in your right.

## The numbers in `.pan( )`

| Number | Position |
|---|---|
| `0` | far left |
| `.5` | in the middle, where every sound is unless you move it |
| `1` | far right |

## Where to put each instrument

- **Middle**: low drums, bass, the lead. In the middle, both speakers play the sound, so it has more power.
- **Sides**: small cymbals, clappers, the instrument that answers.
- **Balance**: for each instrument on the left, put one of about the same loudness on the right. Sound that stays on one side becomes uncomfortable after a while.

The bass doesn't belong at the side. Your ears can hardly tell where very low sounds come from, and only one speaker would be playing it.

## Call and response, left and right

In the call and response of lesson 5, the leader and the people answering would be standing in different places. Now you can separate them:

[[code 3]]

The tune is the same, but you can now clearly hear the question on the left and the answer on the right.

## Move from left to right

`.pan( )` also accepts a value that changes over time. `saw.range(0, 1).slow(8)` rises gradually from 0 to 1 over eight bars:

[[code 4]]

The whole parade walks from left to right. `saw` keeps rising and then drops straight back to the bottom, so after eight bars the parade is suddenly on the left again and walks across once more.

Placed after `stack( … )`, `.pan( )` moves the whole group together. Move one group at a time. Several moving at once can make a listener dizzy.

## Combining it with other parts

| Use with | How |
|---|---|
| `.gain( )` | set left and right first, then the loudness. Once the instruments are apart, there's often no need to turn any of them down |
| Call and response, taking turns | one on the left and one on the right, so you hear at once when the turn changes |
| `.follow( )` | the main tune in the middle, the instruments that follow it at the sides |
| Distance ([lesson 9](#09-outside)) | `.pan( )` sets the direction, `.outdoor( )` sets the distance |

## Now try it

1. In the second example, move `big` (the ramana) to the far left by adding `.pan(0)` at the end of its line. The right speaker loses the low sound, and the music has less power.
2. Put the khaen, phin and so from the last lesson at `.2`, `.5` and `.8`. Which one belongs in the middle?
3. `.pan('<.2 .8>')` changes sides every bar. Which instrument does it suit best?

## Listening quiz

[[quiz 1]] In which one are the clappers and small cymbals **on opposite sides**? (Wear headphones.)
= A. The clappers are on the left and the small cymbals on the right. In B, both are in the middle.
[[end]]

## Key points

- `.pan( )`: 0 is left, 1 is right.
- Low and loud instruments go in the middle. High and quiet ones go to the sides, balanced left and right.
- When the sound is blurred, spread the instruments out before you think about removing one.

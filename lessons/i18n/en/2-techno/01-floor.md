# 1 · The same kick on every beat

Techno is music for long stretches of dancing. DJs run one track into the next without a break, sometimes for hours. The drums therefore have to be simple enough that dancers know when to step without thinking.

Here is a piece you'll make later in this part. Lesson 11 explains how the whole song is arranged:

[[listen 1]] Finished song from lesson 11: Vanished cover

"Vanished" is another artist's song. This is an instrumental cover, used here to study the arrangement.

## Four beats, all equally loud

[[code 1]]

`.bank( )` chooses the set of drum sounds. `tr909` imitates a drum machine that was common in early techno. Morlam uses this set by default, so leaving it out makes no difference. Change it to `tr808` and you'll hear another set.

Lesson 3 of Start from Zero explained that an accent marks beat one. This pattern has no accent: all four hits are identical. Why?

When every beat has the same kick drum, dancers can join in at any moment without waiting for beat one. Even after hours of dancing, they won't lose their place.

| | The walking drum (Temple Fair lesson 1) | The techno drum |
|---|---|---|
| Each beat | High and low alternate | Exactly the same |
| What you hear | Where the first step falls | A kick on every step |
| Good for | Moving forward in a line | Dancing on the spot for a long time |

A rhythm with a kick drum on all four beats is called **four on the floor**.

## Choose a tempo

Change `120` to another number and step along to feel the difference:

| Tempo | How it feels |
|---|---|
| 100 | A slow sway |
| 120 | A brisk walk |
| 135 | Constant bouncing |
| 150 | Intense |

Most techno falls between 120 and 150, with some exceptions: the song that opens lesson 18 is only 111. We'll use 120 for now.

## Take away two kicks

A kick that never stops soon goes unnoticed. That's why its absence stands out when you **take it away**:

[[code 2]]

The last two beats have no kick. On beat one of the next loop the kick sounds heavier, although it's exactly as loud as before.

Taking a sound away and then bringing it back is something techno does all the time.

## Now try it

1. Change the two empty beats to one, then to four. Which gap makes you look forward to the kick most?
2. Move the gap to the second bar. How does it compare with a gap at the end?
3. Change the last beat to `xx`, two quicker hits: `X X X xx`. They signal that the loop is about to start again.

## Listening quiz

[[quiz 1]] Which one is **four on the floor**?
= A. Every beat has a kick. In B, the second and third beats are empty.
[[end]]

## Key points

- A kick on every beat, always equally loud, is called four on the floor.
- When the kick drops out for a moment and comes back, it sounds heavier.

:::more What research says about the kick
Mark Butler, a scholar of techno rhythm, points out that the kick is the steady element in this music, while the other sounds create ambiguity and change on top of it. So the simpler the kick, the more complex the other instruments can be.

Source: [Butler, Turning the Beat Around](https://mtosmt.org/issues/mto.01.7.6/mto.01.7.6.butler.html)
:::
:::more Where techno comes from
Techno is electronic dance music created by African Americans in Detroit with drum machines, synthesizers and samplers. Accounts differ on when it began. Carnegie Hall's timeline of African American music starts in the mid-1970s, when it was called progressive music, while many other sources start in the early 1980s. Both give a tempo of mostly 120 to 150.

The drum machines used most in the early years were Roland's TR-808 and TR-909. We found the claim that "the 909 is the signature sound of techno" only in general introductions, with no research behind it, so treat it with some caution.

Sources: [Carnegie Hall, Timeline of African American Music: Detroit Techno](https://timeline.carnegiehall.org/genres/detroit-techno), [Wikipedia: Techno](https://en.wikipedia.org/wiki/Techno)
:::

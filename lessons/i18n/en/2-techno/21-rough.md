# 21 · Distortion: adding overtones

On a phone, you may not hear the bass from lesson 19. Turning up the volume doesn't help, because a phone speaker is too small to play such low sounds.

The solution is to give the bass **some higher overtones**, which a phone can play:

[[code 1]]

[[code 2]]

On a phone, the second version is much clearer. The notes are the same, and the lowest part is no louder. Only higher frequencies have been added.

## What distortion is

When a sound is louder than the maximum a machine can handle, the part above the limit is cut flat. This creates **new overtones** and a rougher sound, and it's called **distortion**. The rough tone of an electric guitar is made this way.

A small speaker can't play the lowest part, but it can play the new overtones. When your ear hears them, you sense that the bass is there.

`.distort('5:.12:hard')` contains three settings: the amount of distortion, the volume afterward, and the way the sound is cut. More distortion also makes the sound louder, so the second number has to come down. Otherwise, when you compare, you may prefer a version for its loudness and not for its tone.

## A clean layer and a distorted layer

With a single instrument, the low part and the distorted part can't be set to different volumes. So two instruments play the same bass line:

[[code 3]]

- `deep` has no distortion. It's very low and powerful on large speakers.
- `dirt` is distorted and higher, so it can be heard on small speakers. `.hpf(150)` reduces its low frequencies so it doesn't mix with `deep`.

This uses the octave shift from lesson 3 to **split one bass line into two layers**.

## Limit the number of distorted instruments

The tune played by `fuzz` is distorted as well. Distorted sounds have many overtones and take up a wide range of frequencies, so too many of them sound crowded:

[[code 4]]

This adds `wall`, a series of three-note chords that are also distorted and make the sound thicker. There's no tune in this box, and if you added one, it would be harder to hear. That's why `wall` plays for only eight bars in the full song in lesson 24. `.crush(4)` is another way to roughen a sound, and it resembles an early video game.

**One or two distorted instruments at a time are enough.** The character of distortion only stands out next to clean sounds.

## Now try it

1. Change `'5:.12:hard'` in the second example to `'2:.17:hard'` and to `'15:.1:hard'`. The notes stay the same. Which is the roughest, and which sounds best?
2. Add distortion to other instruments. Try `klong.hit('X ~ x x').distort('3:.3:hard')` first, then replace `klong.hit(…)` with `phin.play('1 2 3 5')`. If you change the final `hard` to `soft`, the sound is gentler. There really are Thai bands that distort the electric phin (see below).
3. Add distortion to every instrument, then remove all of it. Which sounds better?

## Listening quiz

[[quiz 1]] Both play the same bass line. Which one has **distortion**?
= A. It sounds rougher and sharper because of the added overtones.
[[end]]

## Key points

- **Distortion** creates new overtones, so the bass can be heard even on small speakers.
- A bass can be split into two layers, a very low clean one and a higher distorted one.
- One or two distorted instruments at a time are enough.

[Lesson 9](#09-layers) explained that `.lpf( )` can't make a dark sound bright because it doesn't add overtones. Distortion can add them.

:::more Numbers we measured
Below 80 Hz, the two examples are almost equally loud. With distortion, the range from 200 to 600 Hz gains about 7 decibels and the range from 600 to 2000 Hz about 20 decibels. These are the frequencies a small speaker can play.
:::
:::more Why you can hear a bass that isn't there
The pitch of a low note depends not only on its lowest part but also on the spacing of the overtones above it. Even when the lowest part is missing, you still sense the same pitch. This is called the missing fundamental.

Source: [Oxenham 2012, Pitch Perception](https://pmc.ncbi.nlm.nih.gov/articles/PMC3481156) (Journal of Neuroscience)
:::
:::more Distorted phin in rural Thailand
Khun Narin is a band from Phetchabun province. They plug in a three-string phin, run it through distortion and echo effects, and play it through mobile speakers they built themselves at weddings, temple fairs and ordination ceremonies. Distortion doesn't belong to techno alone.

Source: [MusicRadar: Khun Narin](https://www.musicradar.com/artists/its-a-transcendental-collision-between-american-prog-rock-and-thai-folk-charm-straight-from-rural-phetchabun-how-khun-narin-pioneered-thai-sound-system-rock-using-former-us-military-loudspeakers)
:::

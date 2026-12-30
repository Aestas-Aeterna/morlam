# 2 · A drum part for three instruments

A single drum becomes monotonous after a while. A richer rhythm doesn't call for a harder part. Instead, **add two more instruments, each with one simple rhythm**.

The second instrument is the `ramana`, a large, flat frame drum. It hits only twice in a bar:

[[code 1]]

The first hit is on beat one and marks the start of the bar. Why put the second on **beat four**?

## Beat four leads to beat one

Right after beat four comes beat one of the next bar, so the two hits are heard as a pair:

> four → **one**, four → **one**

Move the second hit to beat three and compare:

[[code 2]]

Now the two hits are evenly spaced. The result is tidy, but it doesn't lead anywhere. With the hit on beat four, the end of every bar pulls you toward the next beat one.

A sound that comes just **before** an important hit is called a **pickup**. In "Happy Birthday to You", "Happy" is the pickup, and "birth" lands on beat one. Start from Zero lesson 20 used one too.

## The third instrument: small, high cymbals

The last instrument is the `ching`, a pair of small cymbals with two sounds: `o` is open (ting, left to ring) and `x` is closed (chap, stopped at once):

[[code 3]]

`x` is on the beat, and `o` is between beats. This is the long drum's method again, one sound on the beat and another in between, only at a much higher pitch.

## How the three share the work

The picture shows that none of the three has much to do:

| Instrument | Pitch | Hits per bar | What it does |
|---|---|---|---|
| ramana | low | 2 | marks the start of each bar |
| klong | `x` is low, `t` is higher | 7 | plays the walking rhythm |
| ching | highest | 8 | marks every half beat |

The low drum hits rarely and the high cymbals hit often. A lot of dance music is arranged this way. Low sounds blur together when they come close to each other, while high, sharp cymbals stay clear even when they're busy.

**A rich drum part is often several simple rhythms added together.** When a rhythm sounds monotonous, check whether the low, middle or high range is still empty, and add an instrument there.

## Now try it

1. Put an underscore in front of a name to silence that line: `_big:`. Turn off the three instruments one at a time to hear what each one contributes.
2. Keep only the open sounds of the ching: `~o ~o ~o ~o`. With the beat left empty, it sounds closer to a techno hat.
3. Add a fourth instrument, with a name in front like the others: `wood: krap.hit('~x ~x ~x ~x').gain(.5)`. It hits at the same times as the ching's `o`. Does the drum part sound better with it?

## Name the drum group

These three instruments will come back many times, so turn them into a function and give it a name:

[[code 4]]

`level` holds a place for the loudness of the whole group. `level * .6` is 60% of that, so the ching always stays quieter than the drums, however loud the group is.

## Listening quiz

[[quiz 1]] In which one does the ramana hit on **beat four**?
= B. The two hits come as a pair: four, **one**, four, **one**. In A they're on beats one and three, evenly spaced.
[[end]]

## Key points

- Low instruments play few hits. High instruments can play many.
- **Pickup**: a sound that comes just before an important hit.

:::more What's traditional and what's arranged here
The long drum pattern comes from the teaching texts. The low ramana hits on beats four and one are documented for the ลำเพลิน (lam phloen) rhythm and are borrowed here for เซิ้ง. The idea that beat four leads to beat one is this course's own wording.

The two sounds of the ching, open and light or closed and heavy, are a well-documented rule of Thai music. Researchers of Isan music also mention that it accompanies dancing there.

**However, the pattern in this lesson originally belongs to another pair of small cymbals**, called ฉาบเล็ก (chap lek). In the เซิ้ง rhythm notation, their closed hit is on the beat and their open hit is between beats, and the text describes this as "played against the main beats of the drum". Morlam doesn't have that instrument, so this course gives the pattern to the ching.

Sources: [Percussion instruments of the Isan ensemble (PDF in Thai)](https://media.bpi.ac.th/admin/attach/w2/f20180927174205_YV5j3ZiXgV.pdf), pages 5, 6, 9 and 15; [Morton, Thai Traditional Music](https://thesiamsociety.org/wp-content/uploads/1970/03/JSS_058_2b_Morton_ThaiTraditionalMusic.pdf), pages 11 to 12; [Phonron 2025, PhD thesis, Goldsmiths, University of London](https://research.gold.ac.uk/id/eprint/40079/1/MUS_thesis_PhonronA_2025.pdf); [Miller and Chonpairot, The Musical Traditions of Northeast Thailand](https://thesiamsociety.org/knowledge-hub/uploads/research/275/664b0064a47de.pdf)
:::

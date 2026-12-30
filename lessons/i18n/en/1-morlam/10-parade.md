# 10 · Song 2: the Rocket Festival parade

Imagine standing at your front door. First you hear drums, then a khaen. More instruments join one by one, and at the end they all stop together.

Start from Zero lesson 19 arranged a song by taking away first and adding later. This one works differently: it **builds up step by step**.

## Three parts of the tune

The tunes in lessons 3 and 5 are in fact two parts of the same song. The whole song has three:

| Part | Length | What it does |
|---|---|---|
| refrain (chorus) | 4 bars | keeps coming back, avoids ending on `1`, and is easy for everyone to sing along with |
| verse | 10 bars | the lead singer sings poetry here, and many lines of the tune end the same way |
| ending | 2 bars | climbs, then leads back into the refrain |

4 + 10 + 2 = 16. Dancers are used to counting in groups of four bars. The middle part is 10 bars long, but the total of 16 still comes out even.

Despite its name, the `ending` doesn't finish the song. Its job is to lead back into the refrain. Here are the two bars of the ending (called `bridge` in this box), followed by the four-bar refrain:

[[code 1]]

The first bar rises and falls, then climbs with `3 4 5`. The second bar reaches the highest note, `1'`, and already uses the refrain's figure `1_5-4-`. By the time the refrain itself begins, the join sounds natural. **Before you change sections, let in a little of what comes next, and the change won't be abrupt.**

## The whole song

[[code 2]]

The code is long, but you've met most of it before, and the new parts are explained below. From top to bottom it has three blocks: **tune, instruments, order**. The same layout works for your own songs.

Some details:

- `ching.groove('chingchap')` is the `xo xo xo xo` from lesson 2. The pattern has a name of its own.
- `.room(.2)` adds a little reverb, the tail that's left when sound bounces off the walls of a room, and `.size(.6)` sets how big the room is. A real street has no such tail. A small amount helps to fill the gaps between short notes. `.postgain(.55)` turns the whole song down, so that it doesn't distort when many instruments play.
- `.style(.2)` keeps 20% of the automatic decoration, and `.plain()` turns it all off. Without either, you get the default amount.
- `krap.groove('offbeat')`, the clappers that join last, is `~x ~x ~x ~x`, between the beats. `chapyai` is a pair of large cymbals that crash at the start of every four bars.
- When the khaen plays the tune alone, its loudness is `1.1`. When the phin joins, the khaen drops to `.6` so that the phin can take the lead. The drums go the other way, from `1.2` up to `1.5`, because the beat has to stay clear as more melody instruments come in.

## Why the tune stays the same

The tune plays three times from start to finish, each time with more instruments. **Because the tune doesn't change, the new instruments stand out.** If both changed at once, the listener wouldn't know where to listen.

## Another arrangement: from far to near

Here the instruments joined one at a time. You can also bring the whole band closer from a distance, with `.outdoor( )` and `.gain( )` from the last lesson:

[[code 3]]

Over the first eight bars, the khaen and drums walk from 150 meters away to 3 meters. In bar nine the phin, so and bass join in, and the band is right in front of you.

## Now try it

1. Make the parade **fade into the distance**. In the box with the whole song, replace the `last step` line with `section('leaving', 4, longDrum('<.6 .45 .3 .15>').outdoor('<20 50 90 150>'))`, which gets quieter and farther away at the same time. Keep the closing parenthesis and `.postgain(.55)` at the end.
2. Reverse the order: begin with the full band, then take the instruments away one by one.
3. Replace the numbers inside the quotes of `refrain()` with four bars of your own, and leave the rest alone. Keep the two spaces before the closing quote. Without them, the last beat runs into the first beat of the next part.
4. Put the eight bars of the approaching parade at the very start of the whole song. Copy the `function parade()` lines first, then make `section('down the road', …),` the first line inside `song( )`.

## Key points

- A song has three blocks: tune, instruments, order.
- Even if the tune stays the same, the music gets livelier as instruments are added.

You've now finished a real temple fair dance. The lessons that follow are more advanced: a different dance rhythm, a voice, and finally three dances joined into one set.

:::more The original tune and this arrangement
The tune follows published notation, and every note has been checked. The order in which the instruments come in, the bass, the krap and the large cymbals were written for this course. The tempo of 100 is based on a recording from 1994, which measures about 101.
:::

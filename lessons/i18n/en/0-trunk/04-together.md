# 4 · Two instruments

This lesson adds a second instrument.

[[code 1]]

`clap` is a hand clap. The first hit of the `kick` is written `X`, but on the kick drum `X` is only slightly stronger than `x`. It's hard to hear, so don't worry about it.

Each instrument gets its own line. The `drum:` and `hand:` at the start are **names** that you choose, followed by a colon. Any name in English letters will do, as long as no two are the same.

## Read the picture

Time runs from left to right. Blocks that line up vertically sound at the same moment.

The kick drum hits on every beat, and the clap only on the second and fourth. Together they go: boom, **CLAP**, boom, **CLAP**.

## Listen to one, then both

Put an underscore `_` in front of a name to mute that line:

[[code 2]]

Remove the underscore, and the sound returns. In live performance, this is a common way to bring instruments in and take them out one at a time.

## Now try it

These two instruments **never hit at the same time**. When one plays, the other is silent:

[[code 3]]

Now change both lines to `x x x x`. Two sounds land together on every beat. The clappers become harder to hear, and the back-and-forth of "boom, CLAP" is gone.

(From this lesson on, when you change something and play it, a sentence sometimes appears under the box, for example about whether the two instruments ever hit together. It describes your rhythm and doesn't grade it.)

Next, write a rhythm for two instruments of your own. Give the first line four beats, with at least one `~`. The second line has one rule: on at least one beat, it plays while the first line is silent.

**When instruments take turns, you can hear each one clearly.** The same principle will help you later, when you add a tune and a bass.

## Key points

- Write `name: instrument.hit('…')`, with one instrument per line.
- Put `_` in front of a name to mute that line.
- When instruments take turns, you can hear each one clearly.

:::more If you know Strudel
These are Strudel's `$:` and `_$:`, with names you choose yourself. Named lines work in Strudel too.
:::

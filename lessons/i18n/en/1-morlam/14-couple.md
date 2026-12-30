# 14 · Two instruments take turns

Toei is sung by two people in turn. Lesson 5 used `~ ~ ~ ~` to make one instrument wait for the other, but that means splitting the tune into two halves, which is more work to write.

This time there's another way: **give both instruments the whole tune, then decide in which bars each one sounds.**

[[code 1]]

In `.mask('<1 1 0 0>')`, `1` means sound and `0` means silence. **Each number inside `< >` lasts one bar**, and after the last one the row starts over.

The first instrument plays for two bars and then rests for two. The second does the opposite. In the picture, wherever one is empty, the other has blocks.

## Make the change clear

If the two instruments sound too much alike, you can't hear them change over. There are several ways to set them apart:

- **Different instruments**: the phin is plucked, the ponglang is struck.
- **Different octaves**: both lines above have `.up()`. Remove one of them, and the other instrument is an octave higher.
- **Different positions**: give one `.pan(.3)` and the other `.pan(.7)`.

Any two of these are enough to make the change clear.

## How often to switch

[[code 2]]

At a tempo of 112, a bar lasts about 2 seconds. Switching every bar takes the tune away from an instrument when it has barely begun, so it sounds hurried. Switching every two bars gives each one about 4 seconds, which sounds relaxed. You can also start with slow changes and make them faster later on, so that the music gets livelier.

## Keep one instrument in the background

The music can suddenly feel empty at the moment two instruments change over. To prevent that, let the khaen play the whole tune quietly in the background:

[[code 3]]

`couple(first, second)` has two places to fill in. Whichever two instruments you put there will change over every two bars.

You can also add `.pan( )` from [lesson 7](#07-sides) to place one on the left and one on the right. Change the line inside `couple` to `return stack(first.pan(.3).mask('<1 1 0 0>'), second.pan(.7).mask('<0 0 1 1>'))`.

## Now try it

1. Try another pair, `khaen` and `so`. Can you hear them change over?
2. Give the two instruments different things to play. Write a tune for the second that **answers** the first.
3. Drums can use `.mask( )` too. Let a clap play only in every fourth bar: `clap.hit('~ x ~ x').mask('<0 0 0 1>')`.

:::more One possible answer
This is an answer to number 2. The phin asks for two bars and stops on `5`, away from home. The ponglang answers with a different tune and stops on `1`.

[[code 4]]
:::

## Other uses

Many songs have a sound that comes only once every four bars, which is `<0 0 0 1>`. The next part, on techno, uses `.mask( )` as well, for example to keep the bass silent for four bars and bring it in on the fifth.

## Key points

- `.mask('<1 1 0 0>')` decides in which bars an instrument sounds.
- Two instruments that take turns should sound clearly different.

:::more What's traditional and what's arranged here
The sources describe toei as a duet between a man and a woman. Switching every two bars and pairing the phin with the ponglang are choices made for this course. Morlam has only one singing voice, so here the instruments take turns. The voice comes in [the next lesson](#15-singer).
:::
:::more How a traditional duet goes
Researchers of Isan music describe how male and female singers take turns, asking questions, teasing each other and trying to impress each other. They learn the poems by heart beforehand and choose which one to sing as the performance unfolds. Toei is sung in turns as well, with words that are often light and even a little mischievous.

(So taking turns is more than an arranging technique. It's how these songs are sung in the first place.)

Source: [Miller and Chonpairot, The Musical Traditions of Northeast Thailand](https://thesiamsociety.org/knowledge-hub/uploads/research/275/664b0064a47de.pdf), pages 8 to 9
:::

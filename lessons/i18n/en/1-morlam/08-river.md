# 8 · Song 1: Walking to the River

After seven lessons, it's time to finish a complete song. **You've already learned most of what it uses**, and anything new is explained when it comes up. Listen to the result first, and don't worry about the code yet:

[[listen 1]] Walking to the River, fifty-two bars

"Walking to the River" tells a small story: someone sets out alone, voices call out along the road, and in the end everyone walks to the river together. The last column of the table shows which lessons each section uses:

| Section | Bars | What happens | Lessons |
|---|---|---|---|
| `groen` | 8 | the khaen opens alone, and the drums fade in over the last two bars | [3](#03-bones) |
| `alone` | 8 | the phin plays the tune, with drums and bass | [1](#01-walk), [2](#02-three) |
| `call` | 8 | the khaen asks, and the phin and ponglang answer together | [5](#05-caller), [7](#07-sides) |
| `together` | 8 | three instruments play the same tune | [6](#06-village) |
| `bright` | 8 | the same tune, with home moved to the brighter `G` | [Start from Zero 14](course-0-trunk.html#14-homes) |
| `home` | 8 | back to the original home, with the most instruments | [6](#06-village) |
| `river` | 4 | the drums stop, leaving only the so and the drone | [4](#04-hands) |

## Step 1: the main notes

Start with the skeleton of the tune. It's eight bars long. Most beats have a single note, and the last beat, `25-`, uses two to lead back to the beginning:

[[code 1]]

Look at how each phrase ends. The `2 3` in bar two leads to the `4` in bar three, and the `25-` in the last bar leads back to the `1` at the start. **The tune crosses the bar line and lands on beat one of the next bar**, so it always moves forward. This is the pickup from [lesson 2](#02-three) at work again.

## Step 2: add ornaments

Add notes where the tune moves quickly, and put marks on the long notes. `tune( )` holds only numbers, so any instrument can play it later. The ending is a separate function, `home()`, which makes it easy to swap:

[[code 2]]

The skeleton and the ornaments work together as in [lesson 3](#03-bones): the short notes lead to the next main note. After `5_43 32`, for example, comes `1`.

## Step 3: drums and bass

Four instruments share the village drum part: the long drum, the big frame drum, the small cymbals and the clappers. The bass is the haisong, a set of clay jars, and it follows the rhythm of the long drum:

[[code 3]]

The long drum pattern is four bars long. The first three bars are nearly the same, and `g` is a light touch on the drumhead that adds fine detail. The fourth bar starts with a gap and then gets busy, which makes it a fill. The bass plays `1` twice and then low `4` three times. In the fourth bar it moves to `5-`, which leads to the `1` of the next group.

## Step 4: call and response

By now, `tune( )` has been playing for eight bars, so the middle of the song needs a change. With the same five notes, the khaen asks and the phin and ponglang answer:

[[code 4]]

The khaen starts on beat two, crosses the bar line, and stops on a long note in the next bar. The phin and ponglang come in on beat three of that bar and land on beat one of the bar after it. **One side rests on a long note before the other begins**, so the turns follow closely without covering each other. With two instruments answering at once, it sounds like a group of people.

(`const line = …` gives a line of the tune a name, so both instruments can use it. `{ drone: false }` turns off the low notes that the instruments add automatically, which keeps the question and the answer clear.)

## Step 5: the same tune, a different home

[Start from Zero lesson 14](course-0-trunk.html#14-homes) showed that the same five notes sound brighter or darker when home moves. The `bright` section of this song uses that idea. The tune is still written in the numbers of `yai`. Only the drone and the bass change to `sutsanaen`, which moves home from `A` to `G`:

[[code 5]]

When `.lai( )` is added to one instrument, only that instrument changes its lai. The others stay as they were. The tune also gets a new ending on `5-`, the low `G`, so it stops exactly on the new home. That's why `tune( )` leaves its ending to be filled in between the parentheses.

## Step 6: put the sections in order

A few more functions need names first: `thick( )` is a busier version of the same tune, `sun()` is a slow khaen melody of long notes, and `call()` is the solo at the start. Then `song( )` lines everything up:

[[code 6]]

Four things here are new:

- `gain('<0 0 0 0 0 0 .5 .8>')`: each number inside `< >` lasts one bar, so the drums are silent for six bars and fade in over the last two.
- The second line of `lute( )` plucks an open low string of the phin in the gaps of the tune. `open = 'a3'` in the parentheses is a default value: if you don't give another note, it uses `a3`.
- `.tongue(.4)`: the khaen starts 40% of its notes afresh with the tongue, which makes the phrases clearer. `0` plays everything in one breath, and `1` tongues every note.
- `.swingBy(.08, 8)`: in each beat, the second and fourth of the four parts come slightly late, so the rhythm doesn't sound mechanical.

`.once()` plays something only once in the whole section. Here it's used for the gong at the end. `.postgain(.5)` turns the whole song down, so that it doesn't distort when many instruments play.

## Why it's arranged this way

1. **The song opens with a single instrument.** `groen` (เกริ่น) is the slow opening before a mor lam song properly begins. Here the khaen plays alone and borrows phrases from the tune, and the beat isn't clear yet. The tune itself begins once the drums have faded in.
2. **`call` leaves the main tune for a while.** After eight bars without `tune( )`, its return in `together` feels familiar.
3. **`bright` changes the home and keeps the tune.** The listener has already heard the tune twice, so the change in brightness is easy to notice. When `home` goes back to the original home, it feels like a return.
4. **The drums drop out at the end.** They stand for the walking. When they stop, you've reached the river.

## Now try it

1. Write a new tune for `tune( )`. Start with the main notes, then add ornaments. It needs seven bars, because `home()` supplies the ending.
2. Change the ending of the song. Add `drums(1.2)` to the `river` section, and the quiet river turns into a lively temple fair.
3. Change every `sutsanaen` in the `bright` section to `yai`. Now that home doesn't move, does the section still sound brighter?
4. Add a new section. First describe it in one sentence, such as "the drums stop and only the wot is left". If you can't say what happens in it, leave it out for now.

## Key points

- One order for making a song: main notes first, then ornaments, drums and bass, call and response, and finally the arrangement of the sections.
- When short notes cross the bar line and lead to beat one of the next bar, the tune keeps moving forward.
- One tune can become several different sections if you change its home or how busy it is.

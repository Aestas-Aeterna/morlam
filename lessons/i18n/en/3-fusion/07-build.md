# 7 · Getting denser before the high point

The slow drums are about to give way to the fast ones. The bars that connect them are called a **build-up**, and they announce that **the high point is coming**.

A single snare drum is enough:

[[code 1]]

The bars have two, four, eight and sixteen hits, **each bar twice as many as the one before**. The tempo stays the same while the hits come closer together.

By the third bar, you can guess that the next one will be denser still. You also know that it can't go on forever, so you start waiting for the moment when it stops.

## End with an empty beat

[[code 2]]

Look at the last bar, `xxxx xxxx xxxx ~`. At the densest point, **one beat is suddenly empty**, with no sound at all. Coming right after it, the kick sounds especially powerful.

`riser` is the noise from [Techno lesson 14](course-2-techno.html#14-noise) that gradually brightens. While the snare gets denser, the `riser` gets brighter (this takes at most 4 seconds, so from bar three on it stays at its brightest). The effect is stronger when you use both.

## Brighten the tune as well

The tune can go gradually from dark to bright, as in Techno lesson 8:

[[code 3]]

The tune here is short: **a few notes over two bars, repeated**. It still uses the five notes of Isan music, played on the phin, but it's written the way techno writes a hook.

On the last beat, the snare and the `riser` both stop, and two notes of the tune lead into the next section. For complete silence, add `.mask('<1 1 1 [1 1 1 0]>')` after `riff()` in the `build` section. The first three bars sound throughout. In bar four, `[ ]` divides the bar into four beats, and only the last one is silent.

The notes of the tune are spaced like this: `1~~2 ~~3~ ~2~~`, one every three steps. The kick hits every four steps. The tune therefore sometimes falls on the kick and sometimes between beats.

The fast drums already have many hits, so a short tune is clearer when they first come in. Bring back a longer tune once listeners have settled into the beat.

## Slow then fast in Isan music

Many mor lam songs begin with a slow introduction and then turn suddenly into a fast dance. Thai classical music also has a form in which one piece is played from its longest, slowest version to its shortest, fastest one.

## Now try it

1. Fill in the empty beat: `xxxx xxxx xxxx xxxx`. Is the kick still as powerful when it comes in?
2. Use the long drum instead of the snare. Replace all of `snare.hit(…).bank('hard')` with `klong.hit('t ~ t ~  t t t t  tt tt tt tt  tttt tttt tttt ~')`. Leave out `.bank('hard')`, a setting that the long drum doesn't have.
3. Make a **false build-up**: go to the densest point, leave a beat empty, and then let only the khaen come in.

:::more One possible answer
This is an answer to number 3. At the densest point, the snare leaves a beat empty (the tune still has two notes there). Then only the khaen comes in, and the real drums arrive two bars later.

[[code 4]]
:::

## Listening quiz

[[quiz 1]] Which one is a **build-up** that gets denser?
= B. Each bar has twice as many hits as the one before, with an empty beat at the end. A has the same density all the way through.
[[end]]

## Key points

- **Build-up**: each bar is twice as dense as the one before.
- An empty beat at the end makes the next section more powerful.

Can it get denser than sixteen hits in a bar? The [next lesson](#08-flicker) finds out.

:::more What the sources say
The slow introduction followed by fast music is well documented in Isan. An article from Mahasarakham University describes ลำเพลิน (lam phloen) as fast and tight, except for a slow introduction, เกริ่น (groen), which is called "opening the curtain". The older ลำกลอน (lam klon) also starts with the khaen alone. The singer then sings a long "โอละนอ" (o la no) to match the pitch of the khaen, and the piece begins after that. The comparison with a techno build-up is this course's own.

The form in Thai classical music is called เถา (thao): one piece in three densities, from sparse to dense, as explained in detail in Morton's article. In electronic dance music, the usual build-up is a snare that gets denser, a sound that rises, and a short pause before the bass returns.

The rhythm with one note every three steps is heard in many kinds of dance music. The scholar Cohn has written a study of it.

Sources: [ลำเพลิน, Institute of Isan Art and Culture, Mahasarakham University (PDF in Thai)](https://isancenter.msu.ac.th/wp-content/uploads/fulltext2/2025/ARS/Lam_Ploen.pdf), [The teaching methods of หมอลำละมุล ปากไฟ, 2024 (PDF in Thai)](https://so02.tci-thaijo.org/index.php/soc-rmu/article/download/264034/179139/1094477), [Cohn 2016](https://mtosmt.org/issues/mto.16.22.2/mto.16.22.2.cohn.php), [Morton](https://thesiamsociety.org/wp-content/uploads/1970/03/JSS_058_2b_Morton_ThaiTraditionalMusic.pdf), [Osborn, Intégral 36](https://theory.esm.rochester.edu/integral/36-2023/osborn/)
:::

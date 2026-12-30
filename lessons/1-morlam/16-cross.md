# 16 · 第三首：河的對面

第一首歌停在[河邊](#08-river)，這一首延續下去：河的對面有人，最後渡過了河。這次加入歌詞。

```listen from=16-cross-full
河的對面，四十四小節
```

| 段落 | 小節 | 內容 | 相關課程 |
|---|---|---|---|
| `far shore` | 4 | 笛聲位於 60 公尺外 | [9](#09-outside) |
| `asking` | 8 | 人聲首次出現，使用 toei 的鼓 | [11](#11-hips)、[15](#15-singer) |
| `answer` | 4 | phin 和 ponglang 輪流演奏 | [14](#14-couple) |
| `crossing` | 8 | 更換旋律，多了一個 `b` | [12](#12-swap)、[13](#13-colour) |
| `together` | 16 | 人聲再次出現，加入第二聲部 | [15](#15-singer) |
| `last` | 4 | 鼓聲停止，笛聲位於 3 公尺處 | [9](#09-outside) |

## 第一步：先寫歌詞

歌詞要短，並且說出來也很自然。以下四句是對河對面的人說的：

> **ARE** you **ON** the **WA**ter
> **I** can **HEAR** you **SING**
> **LEAVE** the **LIGHT** be**HIND** you
> **CROSS** and **BRING** a **RING**

每句有三個重音，唱完休息一拍。（速度為 108 時，一拍不到 0.6 秒，所以沒有吸氣聲。）第二句的 `sing` 和第四句的 `ring` 押韻。

`sing` 和 `ring` 延長為三拍。它們是押韻的字，延長之後才聽得清楚。

## 第二步：為歌詞寫旋律

重音節放在拍子上，輕音節大多放在兩拍之間。第一句停在 `3`，第二句停在 `2`，都還沒結束。第三句的音最高，第四句停在 `1`，回到家：

```morlam name=a bars=8
setcpm(108/4)
lai('yai')
home: khaen.drone().gain(.4)
+ voice: sing(`
+   are you on the water
+   I can hear you sing
+   leave the light behind you
+   cross and bring a ring
+ `, `
+   1_ _2 3_ _2  4 3 _ ~
+   3_ _2 3_ _1  2 _ _ ~
+   4_ _3 4_ _4  5 4 _ ~
+   4_ _3 2_ _2  1 _ _ ~
+ `)
```

這條旋律的音很少，幾乎都用走的。有歌詞的旋律要**簡單**，因為聽的人還需要理解歌詞。

## 第三步：加入鼓

使用 toei 的鼓，長鼓在第四拍的開頭留空。小鈸音量較小並放在左側，避免蓋過歌詞：

```morlam name=b bars=8
setcpm(108/4)
lai('yai')
+ function drums(level) {
+   return stack(
+     klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level),
+     ramana.hit('x ~ ~ x').gain(level),
+     ching.hit('xo xo xo xo').gain(level * .5).pan(.25),
+   )
+ }
+ drums: drums(.9)
voice: sing(`
  are you on the water
  I can hear you sing
  leave the light behind you
  cross and bring a ring
`, `
  1_ _2 3_ _2  4 3 _ ~
  3_ _2 3_ _1  2 _ _ ~
  4_ _3 4_ _4  5 4 _ ~
  4_ _3 2_ _2  1 _ _ ~
`)
+ reply: wot.play('~ ~ ~ ~  ~ ~ ~ 34  ~ ~ ~ ~  ~ ~ 3_ 21  ~ ~ ~ ~  ~ ~ ~ 45  ~ ~ ~ ~  ~ ~ 3_ 21').gain(2.5).pan(.75)
```

`wot` 在**人聲休息時**吹奏。第二句和第四句的結尾是長音，笛聲會提早一拍進來，因為長音期間沒有新的字，不會蓋過歌詞。

## 第四步：中段更換旋律

`crossing` 沒有歌詞，由木琴 ponglang 演奏，並加入一個五個音以外的 `b`：

```morlam name=c bars=8
setcpm(108/4)
lai('yai')
function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .5).pan(.25),
  )
}
drums: drums(1)
+ bars: ponglang.play('a4c5 d5 e5d5 c5  d5e5 d5c5 a4 ~  a4c5 d5 e5d5 c5  b4a4 g4a4 a4 ~  e5g5 e5 d5e5 d5  c5d5 c5a4 g4 ~  a4c5 d5 e5d5 c5  b4a4 g4a4 a4 ~').plain()
+ jar: haisong.play('1 ~ ~ 1').avoid('roll')
```

`b4` 在第四小節和第八小節各出現一次，都很短，並且立刻回到相鄰的音。

## 整首歌

前面的歌詞、旋律和低音，在這裡都寫成函式並命名。另有兩個新的函式：`whistling()` 以笛子吹奏歌詞前兩句的旋律，用於開頭和結尾。`couple()` 是第 14 課的輪流演奏，加上左右位置，這次每小節輪替一次。

```morlam name=full bars=44 grid=off
setcpm(108/4)
lai('yai')

function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .5).pan(.25),
  )
}
function words() {
  return sing(`
    are you on the water
    I can hear you sing
    leave the light behind you
    cross and bring a ring
  `, `
    1_ _2 3_ _2  4 3 _ ~
    3_ _2 3_ _1  2 _ _ ~
    4_ _3 4_ _4  5 4 _ ~
    4_ _3 2_ _2  1 _ _ ~
  `)
}
function reply() {
  return wot.play('~ ~ ~ ~  ~ ~ ~ 34  ~ ~ ~ ~  ~ ~ 3_ 21  ~ ~ ~ ~  ~ ~ ~ 45  ~ ~ ~ ~  ~ ~ 3_ 21').gain(2.5).pan(.75)
}
function whistling() {
  return wot.play('1_ _2 3_ _2  4 3:shake _ ~  3_ _2 3_ _1  2:shake _ _ ~')
}
function couple(first, second) {
  return stack(first.pan(.3).mask('<1 0>'), second.pan(.7).mask('<0 1>'))
}
function crossing() {
  return 'a4c5 d5 e5d5 c5  d5e5 d5c5 a4 ~  a4c5 d5 e5d5 c5  b4a4 g4a4 a4 ~  e5g5 e5 d5e5 d5  c5d5 c5a4 g4 ~  a4c5 d5 e5d5 c5  b4a4 g4a4 a4 ~  '
}
function jar() {
  return haisong.play('1 ~ ~ 1').avoid('roll')
}
function home() {
  return khaen.drone().gain(.4)
}

+ song(
+   section('far shore', 4, whistling().outdoor(60)),
+   section('asking', 8, words(), home(), drums(.8), reply()),
+   section('answer', 4, couple(phin.play('1 23 4 3  1 23 4 3  5 43 2 _  5 43 1 _').plain(), ponglang.play('1 23 4 3  5 43 2 _  1 23 4 3  5 43 1 _').plain()), drums(1), jar()),
+   section('crossing', 8, ponglang.play(crossing()).plain(), khaen.play(crossing()).avoid('grace').gain(.5).pan(.3), so.follow(phin.play(crossing()), 'beat').plain().gain(.6).pan(.7), drums(1.1), jar()),
+   section('together', 16, words().harmony(2), reply(), so.follow(phin.play('1_ _2 3_ _2  4 3 _ ~  3_ _2 3_ _1  2 _ _ ~  4_ _3 4_ _4  5 4 _ ~  4_ _3 2_ _2  1 _ _ ~'), 'beat').gain(.8), drums(1), jar(), home()),
+   section('last', 4, whistling().outdoor(3), home()),
+ ).postgain(.7)
```

## 為什麼這樣編排

1. **笛子的旋律出現兩次，距離不同。** 開頭在 60 公尺外，最後在 3 公尺處，音完全相同，聽的人就知道已經抵達對岸。
2. **第二聲部到 `together` 才加入。** `asking` 只有一個聲部，之後變成兩個，差別才明顯。
3. **沒有歌詞的段落，樂器的音才增加。** `crossing` 的音最多，因為這時沒有人聲。

## 換你試試

1. 修改第二句和第四句，換成另一組押韻的字。先說一遍，再唱出來。
2. 把 `last` 的 `outdoor(3)` 改成 `60`。聽起來還像抵達對岸嗎？
3. 把 `crossing` 的旋律換成第 13 課寫的旋律。
4. 加入一段 `quiet`：四小節，只有 drone 和歌詞的第三句。放在哪個位置最合適？

## 本課重點

- 有歌詞的歌可以依照這個順序製作：先說出來，找出重音，再寫旋律，最後加入樂器。
- 有歌詞的段落，旋律要簡單；沒有歌詞的段落，音可以多一些。
- 同一條旋律更換距離或樂器，就能再次使用。

下一課把三首 toei 串在一起，依善的樂團也會這樣演奏。

:::more 歌聲來源
歌聲是 LEONA，由 Lotte V 製作。歌詞為原創。授權條款和安裝步驟請參考[從 0 開始第 20 課](course-0-trunk.html#20-voice)。

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.
:::

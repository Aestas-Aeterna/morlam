# 11 · 第二首歌：夜裡的田

從[第 6 課](#06-haze)開始，逐步介紹了浮動的長音、明暗變化、星星般的音效和遠近。現在把這些內容組成一首完整的歌。

```listen from=11-field-full
夜裡的田，共四十四小節
```

兩分鐘的歌曲只有兩條旋律，都只使用五個音。各段落的差別在於**使用的樂器和距離**。

## 六個段落的內容

| 段落 | 小節 | 內容 | 對應課程 |
|---|---|---|---|
| `far` | 8 | khaen 從 150 公尺走到 4 公尺，並加入星星 | [9](#09-stars)、[廟會 9](course-1-morlam.html#09-outside) |
| `near` | 8 | 換成 phin，就在身旁，背景有浮動的長音 | [6](#06-haze)、[10](#10-stage) |
| `village` | 8 | 鐘聲響一次，鼓和低音進場，so 跟隨旋律 | [Techno 15](course-2-techno.html#15-door)、[廟會 6](course-1-morlam.html#06-village) |
| `space` | 8 | 拿掉鼓，由 `beam` 演奏第二條旋律，背景有明暗變化 | [8](#08-flicker)、[Techno 13](course-2-techno.html#13-glide) |
| `everyone` | 8 | 兩條旋律同時出現 | |
| `leaving` | 4 | 只剩 phin 和鼓，一起走遠 | [10](#10-stage) |

## 第一步：第一條旋律

共八小節，分成兩句。每一句都先停在 `5`，再回到 `1`：

```morlam name=near bars=8
setcpm(84/4)
lai('yai')
+ function ask() {
+   return '1 _ 3 4  5 _ _ ~  4 _ 3 2  1 _ _ ~  1 _ 3 4  5 _ _ 4  3 _ 2 3  1 _ _ ~  '
+ }
+ function sky(level) {
+   return cosmos.play('[1,4] _ _ _  [5-,3] _ _ _  [2,5] _ _ _  [1,4] _ _ _').haze().lpf(1262).gain(level)
+ }
+ function drops(level) {
+   return droplet.play('14 54  35 25  25 45  14 21').clip(2).pan(.7).delay(.3).gain(level)
+ }
lute: phin.play(ask()).gain(1.3)
sky: sky(.3).outdoor(100)
drops: drops(.4).outdoor(20)
```

phin 在身旁，長音在 100 公尺外，水滴聲在右側 20 公尺處。只有 phin 是主旋律，另外兩個是背景。

## 第二步：第二條旋律

音高提升一個八度，使用 `beam` 和滑音，與 phin 有明顯的區別。背景仍是相同的四小節：

```morlam name=sky bars=8
setcpm(84/4)
lai('yai')
+ function reply() {
+   return "4' _ 5' _  3' _ _ ~  5' _ 4' 2'  1' _ _ ~  4' _ 5' _  3' _ 2' 3'  4' _ 3' 2'  1' _ _ ~  "
+ }
+ function light() {
+   return beam.play(reply()).lpf(1901).glide(.12).delay(.25).gain(1.1)
+ }
function sky(level) {
  return cosmos.play('[1,4] _ _ _  [5-,3] _ _ _  [2,5] _ _ _  [1,4] _ _ _').haze().lpf(1262).gain(level)
}
+ sky: sky(.55).flicker('<.2 .4 .7 1>')
+ light: light()
```

## 第三步：為什麼兩條旋律可以同時出現

第一小節的 phin 是 `1 _ 3 4`，beam 是 `4' _ 5' _`。

- 使用相同的五個音，所以非常協調。
- 相差一個八度，所以容易分辨。
- 節奏幾乎相同，經常一起換音、一起停頓，像兩個人合唱，因此不會混亂。

```morlam name=both bars=8
setcpm(84/4)
lai('yai')
function ask() {
  return '1 _ 3 4  5 _ _ ~  4 _ 3 2  1 _ _ ~  1 _ 3 4  5 _ _ 4  3 _ 2 3  1 _ _ ~  '
}
function reply() {
  return "4' _ 5' _  3' _ _ ~  5' _ 4' 2'  1' _ _ ~  4' _ 5' _  3' _ 2' 3'  4' _ 3' 2'  1' _ _ ~  "
}
+ ground: phin.play(ask()).gain(1.3)
+ above: beam.play(reply()).lpf(1901).glide(.12).delay(.25).gain(.7)
```

兩條旋律先分別出現，最後才同時演奏。聽眾已經熟悉各自的旋律，所以同時響起時仍然能夠分辨。

## 整首歌

```morlam name=full bars=44 grid=off
setcpm(84/4)
lai('yai')

function ask() {
  return '1 _ 3 4  5 _ _ ~  4 _ 3 2  1 _ _ ~  1 _ 3 4  5 _ _ 4  3 _ 2 3  1 _ _ ~  '
}
function reply() {
  return "4' _ 5' _  3' _ _ ~  5' _ 4' 2'  1' _ _ ~  4' _ 5' _  3' _ 2' 3'  4' _ 3' 2'  1' _ _ ~  "
}
function sky(level) {
  return cosmos.play('[1,4] _ _ _  [5-,3] _ _ _  [2,5] _ _ _  [1,4] _ _ _').haze().lpf(1262).gain(level)
}
function drops(level) {
  return droplet.play('14 54  35 25  25 45  14 21').clip(2).pan(.7).delay(.3).gain(level)
}
function deep() {
  return sub808.play('a1 _ ~ a1  g1 _ ~ g1  c2 _ ~ c2  a1 _ ~ ~').gain(.8)
}
function drums(level) {
  return stack(
    klong.hit('X ~ x~x ~  X ~ x~x ~  X ~ x~x ~  X ~ x~x tt~t'),
    ramana.hit('~ x ~ x').gain(.6).pan(.35),
    ching.hit('~o ~o ~o ~o').gain(.5).pan(.7),
  ).gain(level)
}
function glitter() {
  return stars.play('~ ~ ~ ~  ~ ~ ~ g8  _ ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ ~ g8 _  ~ ~ ~ ~  ~ g8 _ _').gain(.5)
}
function door() {
  return stack(quake.play('a1 _ _ _').once().gain(.7), toll.play('a5 _ _ _').once().gain(.6))
}
function lute() {
  return phin.play(ask()).gain(1.3)
}
function light() {
  return beam.play(reply()).lpf(1901).glide(.12).delay(.25).gain(1.1)
}

+ song(
+   section('far', 8, khaen.play(ask()).gain('<.65 .75 .85 1 1.15 1.3 1.45 1.6>').outdoor('<150 120 90 65 45 25 12 4>'), glitter()),
+   section('near', 8, lute(), sky(.3).outdoor(100), drops(.4).outdoor(20)),
+   section('village', 8, door(), lute(), so.follow(lute(), 'beat').gain(.7).pan(.3), sky(.3).outdoor(100), deep(), drums(1)),
+   section('space', 8, door(), light(), sky(.55).flicker('<.2 .4 .7 1>').outdoor(40), buzz.play('1 _ _ _  _ _ _ _  2 _ _ _  1 _ _ _').gain(.8), glitter()),
+   section('everyone', 8, door(), lute(), light().gain(.64), sky(.3).outdoor(100), deep(), drums(1)),
+   section('leaving', 4, stack(lute(), drums(1)).gain('<1 .75 .5 .3>').outdoor('<8 40 100 200>')),
+ )
```

## 為什麼這樣編排

1. **`everyone` 的第一拍聽起來最有力。** 原因不在音量，而是前面八小節**沒有鼓**。
2. **`far` 和 `leaving` 同時改變兩個設定。** 距離和音量一起變化，聽起來才像在行走：`far` 走近並變大聲，`leaving` 走遠並變小聲。詳見[廟會第 9 課](course-1-morlam.html#09-outside)。
3. **星星只出現在沒有鼓的段落。** 有鼓的段落裡，小鈸的音也很高，會和星星混在一起。`space` 同時使用明暗變化和星星，雖然前面建議避免，這裡卻是刻意的安排：星星很少，又沒有鼓，所以仍能分辨。

## 換你試試

1. **旋律**：修改 `ask()` 和 `reply()`。每小節保持四拍，總長同樣是八小節。
2. **音色**：把 `cosmos` 換成 `strings`，`beam` 換成 `whistle`，`phin` 換成 `wot`。一次只更換一種，聽過之後再換下一種。
3. **空間**：把所有的 `.outdoor( )` 換成 `.indoor( )`。數字需要調小，倉庫最遠是 16。聽起來像在什麼地方？
4. **減少**一種樂器。整首歌是否受到影響？

## 本課重點

- 即使旋律很少，更換樂器和遠近，也能完成一首歌。
- 兩條旋律先分別出現，最後才同時演奏。

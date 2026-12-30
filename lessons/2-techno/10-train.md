# 10 · 第一首：末班車

運用前面九課的內容，完成一首原創歌曲。先聽成果：

```listen from=10-train-full
末班車，四十八小節
```

歌名是「末班車」：在月台等車，列車開動，經過隧道，駛出後看到整座城市，最後到站。

這首歌沒有歌詞，只用**亮暗**和**樂器的增減**來表現：

| 段落 | 小節 | 場景 | 做法 |
|---|---|---|---|
| `platform` | 8 | 在月台等車 | 旋律很暗，回聲較多，沒有鼓（[6](#06-hook)、[7](#07-echo)） |
| `doors` | 4 | 車門關閉，準備出發 | 只有大鼓和 hat（[1](#01-floor)、[2](#02-between)） |
| `moving` | 8 | 列車開動 | 加入低音，每小節換一個音（[3](#03-bounce)、[4](#04-walk)） |
| `tunnel` | 8 | 進入隧道 | 低音和旋律一起變暗，再逐漸變亮（[8](#08-light)） |
| `city` | 16 | 駛出隧道，看到整座城市 | 全體演奏，主角仍是 `beam`，聲音明亮（[9](#09-layers)） |
| `last stop` | 4 | 到站 | 鼓聲停止，只剩 pad 和兩個音（[5](#05-shape)） |

## 第一步：旋律和 pad

先決定每小節的根基音：`d bb f c`。Pad（`wall`）先依序更換，低音在下一步加入。旋律中反覆出現的音是 `a4`：

```morlam name=a bars=8
setcpm(124/4)
+ function hook() {
+   return 'a4 ~ f4 d4  a4 ~ f4 c5  a4 ~ g4 f4  e4 ~ ~ ~  a4 ~ f4 d4  a4 ~ c5 d5  c5 ~ a4 f4  g4 ~ ~ ~  '
+ }
+ tune: hollow.play(hook()).lpf(1200)
+ wall: strings.play('[d3,a3] _ _ _  [bb2,f3] _ _ _  [f3,c4] _ _ _  [c3,g3] _ _ _').attack(.8).release(.6).lpf(1200).gain(.4)
```

選擇 `a4`，是因為搭配 `d` 時比較空曠，搭配 `bb` 時像還沒結束，在等待下一個音，搭配 `f` 時則比較亮。**同一個音，低音一換，感覺就不同**（第 4 課）。到了第四小節的 `c`，旋律改用 `e4` 或 `g4`，這兩個音和 `c` 很和諧。

## 第二步：低音

每拍四下，三個低音、一個高音，連續不斷，就像列車的車輪。先寫一個函式：

```morlam name=b bars=8
setcpm(124/4)
+ function wheels(low, high) {
+   return `${low}${low}${high}${low} `.repeat(4) + ' '
+ }
+ function rolling(light) {
+   return sawbass.play(wheels('d1', 'd2') + wheels('bb1', 'bb2') + wheels('f1', 'f2') + wheels('c1', 'c2')).lpf(light).release(.04)
+ }
function hook() {
  return 'a4 ~ f4 d4  a4 ~ f4 c5  a4 ~ g4 f4  e4 ~ ~ ~  a4 ~ f4 d4  a4 ~ c5 d5  c5 ~ a4 f4  g4 ~ ~ ~  '
}
+ drum: kick.hit('X X X X').bank('tr909').gain(1.2).duck()
+ bass: rolling(420)
tune: hollow.play(hook()).lpf(1200)
```

`${low}` 表示在這個位置填入 `low`，使用這種寫法時，外側要用反引號 `` ` ``，不能用一般的引號。`light` 控制亮暗，進入隧道時就調整這個數字。

## 第三步：隧道

大鼓、低音和旋律都保留。（在完整的歌裡，前一段 `moving` 還有拍手和 hat，到這裡暫時休息。）主要的變化是**低音和旋律一起變暗，再逐漸變亮**：

```morlam name=c bars=8
setcpm(124/4)
function wheels(low, high) {
  return `${low}${low}${high}${low} `.repeat(4) + ' '
}
function rolling(light) {
  return sawbass.play(wheels('d1', 'd2') + wheels('bb1', 'bb2') + wheels('f1', 'f2') + wheels('c1', 'c2')).lpf(light).release(.04)
}
function hook() {
  return 'a4 ~ f4 d4  a4 ~ f4 c5  a4 ~ g4 f4  e4 ~ ~ ~  a4 ~ f4 d4  a4 ~ c5 d5  c5 ~ a4 f4  g4 ~ ~ ~  '
}
drum: kick.hit('X X X X').bank('tr909').gain(1.2).duck()
+ bass: rolling(saw.rangex(160, 2400).slow(8))
+ tune: beam.play(hook()).lpf(saw.rangex(300, 6000).slow(8)).gain(.7)
```

主角從 `hollow` 換成 `beam`，因為 `beam` 的泛音豐富，由暗到亮的變化才明顯。

## 整首歌

```morlam name=full bars=48 grid=off
setcpm(124/4)

function hook() {
  return 'a4 ~ f4 d4  a4 ~ f4 c5  a4 ~ g4 f4  e4 ~ ~ ~  a4 ~ f4 d4  a4 ~ c5 d5  c5 ~ a4 f4  g4 ~ ~ ~  '
}
function wheels(low, high) {
  return `${low}${low}${high}${low} `.repeat(4) + ' '
}
function rolling(light) {
  return sawbass.play(wheels('d1', 'd2') + wheels('bb1', 'bb2') + wheels('f1', 'f2') + wheels('c1', 'c2')).lpf(light).release(.04)
}
function wall(level) {
  return strings.play('[d3,a3] _ _ _  [bb2,f3] _ _ _  [f3,c4] _ _ _  [c3,g3] _ _ _').attack(.8).release(.6).lpf(1200).gain(level)
}
function floor() {
  return kick.hit('X X X X').bank('tr909').gain(1.3).duck()
}
function claps() {
  return clap.hit('~ X ~ X').bank('tr909').gain(.7)
}
function hats(steps) {
  return hat.hit(steps).bank('tr909').gain(.6)
}

+ song(
+   section('platform', 8, hollow.play(hook()).lpf(700).delay(.6, .6), wall(.3)),
+   section('doors', 4, floor(), hats('~x ~x ~x ~x')),
+   section('moving', 8, floor(), claps(), hats('~x ~x ~x ~x'), rolling(420), hollow.play(hook()).lpf(1200).delay('<0 0 0 .6 0 0 0 .6>', .5)),
+   section('tunnel', 8, floor(), rolling(saw.rangex(160, 2400).slow(8)), beam.play(hook()).lpf(saw.rangex(300, 6000).slow(8)).gain(.7)),
+   section('city', 16, floor(), claps(), hats('x~XX x~Xx x~XX x~Xx'), rolling(700), beam.play(hook()).lpf(4312).delay(.25).gain(.8), wall(.45)),
+   section('last stop', 4, wall(.5), hollow.play('a4 ~ ~ ~  ~ ~ ~ ~  d4 ~ ~ ~  ~ ~ ~ ~').lpf(700).delay(.7, .6)),
+ ).postgain(.7)
```

（最後的 `.postgain(.7)` 降低整首歌的音量，避免樂器過多時破音。）

## 為什麼這樣編排

1. **`tunnel` 保留大鼓。** 低音和旋律都在變化，大鼓維持不變，才能跟上拍子。
2. **只有 `platform` 和 `last stop` 使用較多回聲。** 這兩段的聲音最少，回聲不會和其他聲音混在一起。`moving` 只在每四小節的最後一個音使用。
3. **`city` 的旋律和 `platform` 相同。** 音完全沒變，只是從較暗的 `hollow` 換成明亮的 `beam`，再加上鼓和低音，就有走到戶外的開闊感。

## 換你試試

1. 把 `hook()` 換成第 6 課寫的旋律，低音也從旋律中選音。更換低音後，`wall()` 的 pad 也要調整，每小節使用低音的音，再加上一個搭配的音：`c` 配 `g`、`d` 配 `a`、`f` 配 `c`、`g` 配 `d`、`a` 配 `e`、`bb` 配 `f`。例如低音是 `g`，就寫成 `[g3,d4]`。
2. 讓 `tunnel` 改為由亮變暗，需要修改兩處：低音使用 `saw.rangex(2400, 160).slow(8)`，旋律使用 `saw.rangex(6000, 300).slow(8)`。接著進入 `city` 時，感覺是否相同？
3. 在 `last stop` 之前加入兩小節，只有 hat，並且逐漸減少，像列車慢慢停下：`section('brake', 2, hats('~x ~x ~x ~x  ~x ~ ~x ~')),`
4. 先為自己的歌取名，再決定哪些段落要亮、哪些要暗。

## 本課重點

- 只靠亮暗和樂器的增減，就能區分段落。
- 把亮暗寫成函式的參數，例如 `rolling(420)`，每一段都能使用不同的數值。

下一課以 Vanished 為例，學習完整歌曲的編排。這首歌最精彩的地方，在於掌握拿掉聲音的時機。

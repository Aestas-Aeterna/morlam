# 26 · 創作自己的 techno

前面已經介紹四首歌的做法，也完成過一首原創歌曲（[末班車](#10-train)）。現在依照以下順序再創作一首，一次只決定一件事。

| 步驟 | 問題 | 對應課程 |
|---|---|---|
| 1 | 速度是多少？ | [1](#01-floor) |
| 2 | 兩拍之間放什麼？ | [2](#02-between) |
| 3 | 低音和大鼓如何錯開？ | [3](#03-bounce)、[19](#19-dodge)、[20](#20-kick) |
| 4 | 低音使用哪四個音？ | [4](#04-walk) |
| 5 | 旋律是否落在拍子上？空拍是否加入回聲？ | [6](#06-hook)、[18](#18-off)、[7](#07-echo) |
| 6 | 旋律的音色：明亮或偏暗、乾淨或失真、每個音的開頭是否變亮、是否滑音、單薄或厚實？ | [8](#08-light)、[21](#21-rough)、[12](#12-mouth)、[13](#13-glide)、[23](#23-crowd) |
| 7 | 先拿掉什麼，何時放回來？之前是否加入 `riser`？ | [11](#11-subtract)、[24](#24-contrast)、[14](#14-noise)、[15](#15-door) |
| 8 | 室內空間有多大？哪些樂器靠近，哪些較遠？（室外空間請見[廟會第 9 課](course-1-morlam.html#09-outside)） | [16](#16-inside) |

影響最大的是第 5 步的第一個問題：旋律是否落在拍子上。落在拍子上，像 Vanished，容易跟著唱；避開拍子，像 poster boy，則有不斷向前的動力。

## 示範一次完整流程

**步驟 1 和 2：鼓。** 速度稍快，設定為 126。hat 只放在兩拍之間，之後才有增加的空間。

```morlam name=a bars=2
setcpm(126/4)
+ function drums() {
+   return stack(
+     kick.hit('X X X X').bank('tr909').gain(1.3).duck(),
+     clap.hit('~ X ~ X').bank('tr909').gain(.8),
+     hat.hit('~x ~x ~x ~x').bank('tr909').gain(.7),
+   )
+ }
drums: drums()
```

**步驟 3：低音。** 使用第 19 課的放法：延長、延長、兩下、一下。先只用一個音：

```morlam name=b bars=2
setcpm(126/4)
function drums() {
  return stack(
    kick.hit('X X X X').bank('tr909').gain(1.3).duck(),
    clap.hit('~ X ~ X').bank('tr909').gain(.8),
    hat.hit('~x ~x ~x ~x').bank('tr909').gain(.7),
  )
}
drums: drums()
+ bass: sawbass.play('~~a1_ ~~a1_ ~a1~a1 ~a1~~').lpf(500)
```

**步驟 4：換音。** 寫一個函式，每次產生一小節，把音名填進去。`${n}` 表示「把 `n` 填在這裡」，外面要使用反引號 `` ` ``：

```morlam name=c bars=4
setcpm(126/4)
+ function bar(n) {
+   return `~~${n}_ ~~${n}_ ~${n}~${n} ~${n}~~  `
+ }
+ function low() {
+   return sawbass.play(bar('a1') + bar('f1') + bar('c2') + bar('g1')).lpf(500)
+ }
drum: kick.hit('X X X X').bank('tr909').gain(1.3).duck()
+ bass: low()
```

**步驟 5 和 6：旋律。** 反覆出現的音是 `e5`，大部分的小節都從它開始。旋律落在拍子上，音色偏暗。

```morlam name=d bars=8
setcpm(126/4)
function bar(n) {
  return `~~${n}_ ~~${n}_ ~${n}~${n} ~${n}~~  `
}
function low() {
  return sawbass.play(bar('a1') + bar('f1') + bar('c2') + bar('g1')).lpf(500)
}
+ function hook(light) {
+   return hollow.play('e5 ~ c5 a4  e5 ~ c5 g5  e5 ~ d5 c5  d5 ~ b4 g4  e5 ~ c5 a4  e5 ~ c5 a5  g5 ~ e5 c5  d5 ~ ~ ~').lpf(light)
+ }
drum: kick.hit('X X X X').bank('tr909').gain(1.3).duck()
bass: low()
+ tune: hook(900)
```

`light` 是控制亮暗的數字，保留為可填入的設定，讓每個段落都能不同。

**步驟 7：先拿掉，再放回來。**

```morlam name=e bars=40 grid=off
setcpm(126/4)

function drums() {
  return stack(
    kick.hit('X X X X').bank('tr909').gain(1.3).duck(),
    clap.hit('~ X ~ X').bank('tr909').gain(.8),
  )
}
function hats(steps) {
  return hat.hit(steps).bank('tr909').gain(.7)
}
function bar(n) {
  return `~~${n}_ ~~${n}_ ~${n}~${n} ~${n}~~  `
}
function low() {
  return sawbass.play(bar('a1') + bar('f1') + bar('c2') + bar('g1')).lpf(500)
}
function hook(light) {
  return hollow.play('e5 ~ c5 a4  e5 ~ c5 g5  e5 ~ d5 c5  d5 ~ b4 g4  e5 ~ c5 a4  e5 ~ c5 a5  g5 ~ e5 c5  d5 ~ ~ ~').lpf(light)
}

song(
  section('far away', 8, hook(500)),
  section('floor', 8, hook(900), drums(), low(), hats('~x ~x ~x ~x')),
  section('body', 4, drums(), low(), hats('~x ~x ~x ~x')),
  section('opening', 4, hook(saw.rangex(400, 6000).slow(4))),
  section('everything', 16, hook(2500), drums(), low(), hats('x~Xx x~XX x~Xx x~XX')),
)
```

全曲四十小節，使用一條旋律、鼓、hat 和低音。`opening` 的四小節拿掉鼓和低音，旋律逐漸變亮，接著 `everything` 全部回來。（想讓變亮更明顯，可以依照第 9 課，換成泛音較多的樂器：把 `hollow` 改成 `beam`。）

## 空白頁：自己的 techno

這裡已經放好最簡單的鼓、低音和旋律。依照上面的問題，逐一換成自己的內容。第 8 題留到最後：先完成歌曲，再加入遠近。

旋律也可以使用之前的作品：按「放進我寫的旋律和鼓」，「從 0 開始」第 14 課的旋律就會放進 `hook`。如果音太多，可以拿掉幾個（第 6 課）。如果第 14 課使用 `sutsanaen`，主音是 G，請把第一個 `bar('a1')` 改成 `bar('g1')`，讓低音從主音開始。

```morlam name=pad bars=32 open
setcpm(126/4)

function drums() {
  return stack(
    kick.hit('X X X X').bank('tr909').gain(1.3).duck(),
    clap.hit('~ X ~ X').bank('tr909').gain(.8),
  )
}
function hats(steps) {
  return hat.hit(steps).bank('tr909').gain(.7)
}
function bar(n) {
  return `~${n} ~${n} ~${n} ~${n}  `
}
function low() {
  return sawbass.play(bar('a1') + bar('a1') + bar('a1') + bar('a1')).lpf(500)
}
function hook(light) {
  return hollow.play('a4 ~ a4 ~  a4 ~ c5 ~  a4 ~ a4 ~  a4 ~ ~ ~').lpf(light)
}

song(
  section('floor', 8, drums(), low(), hats('~x ~x ~x ~x')),
  section('hook', 8, hook(1200), drums(), low(), hats('~x ~x ~x ~x')),
  section('away', 4, hook(500)),
  section('back', 12, hook(2500), drums(), low(), hats('x~Xx x~XX x~Xx x~XX')),
).postgain(.7)
```

內容會保存在這台電腦的這個網頁裡，按「存檔」可以另外保存一份。

## 完成後檢查

1. **關閉旋律**，只保留鼓和低音，是否想跟著動？
2. **關閉鼓**，旋律是否能唱出來？
3. 用手機以小音量播放，是否還聽得到低音？如果聽不到，加入一層帶有失真的低音（第 21 課）。
4. 音量最大的段落之前，是否先減少了聲音？
5. 休息一下再聽。如果有聲音令人厭煩，先把它關閉。

## 這個部分的重點

| 主題 | 做法 |
|---|---|
| 大鼓 | 每一拍保持固定，其他樂器才有變化的空間 |
| 低音和大鼓 | 錯開時間、錯開音高，或使用 `.duck()` |
| 更換低音 | 旋律重複，低音換音，聽起來就有變化 |
| 容易記住的旋律 | 節奏簡單、有一個反覆出現的音、保留空拍、偶爾大跳 |
| 亮暗 | 明亮的聲音突出，偏暗的聲音像背景，逐漸變亮能營造期待 |
| 開始和消失 | 標示拍子的聲音要短，背景可以長 |
| 回聲 | 旋律需要先有空拍 |
| 每個音的亮暗與滑音 | 音高不變，使用 `.lpenv( )` 和 `.glide( )` 製造變化 |
| 標示段落的聲音 | 只用在新段落的開頭，前面空一拍 |
| 室內的距離 | 距離越遠，殘響越多，音量保持不變 |
| 拿掉再放回來 | 前面減少，後面就更有力 |
| 第一格 | 每拍的第一格留給大鼓 |
| 失真 | 讓小型喇叭也聽得到低音，同時使用一到兩個 |
| 切割 | 先完整播放原本的旋律，再切割 |
| 厚實的音色 | 先單薄，再厚實 |

最後一個部分，會把廟會的旋律與 techno 的鼓結合。

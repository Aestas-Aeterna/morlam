# 17 · 三首歌串成一組

這是本部分的最後一課。把三首 toei 串成一組，共六十三小節，長度超過兩分鐘，中間不停頓。

依善的樂團確實會這樣演奏。三首相連稱為 **เต้ยสามจังหวะ**，意思是三種節奏的 toei，指的就是第 12、13 課的三首歌。這裡三首都使用同一種鼓，讓換歌時保持連貫。

## 先安排順序

三首歌的排列方式：

1. **開頭**使用最容易認出的一首，普通的 toei。
2. **中段**更換兩次。khong（第 12 課）的音比較低，phama（第 13 課的「緬甸的 toei」）多了一個 `b`。
3. **結尾**回到第一首。聽過的旋律再次出現，就知道即將結束。

換到新歌時，先減少樂器：一個主角，最多再加一個音量較小的樂器，新的旋律才聽得清楚。最後的 `home` 是聽過的旋律，所以可以直接全體演奏。

| 段落 | 小節 | 旋律樂器 | 內容 |
|---|---|---|---|
| call | 2 | 沒有 | 只有長鼓和小鈸 |
| plain | 8 | phin | 第一首歌 |
| plain, all | 8 | 全體 | 增加樂器 |
| khong | 8 | khaen | 換歌，樂器減少，音變低 |
| khong, two voices | 8 | phin 和 ponglang 輪流，搭配小聲的 khaen | 每兩小節輪替 |
| phama | 10 | ponglang 和小聲的 khaen | 換歌，多了 `b` |
| phama, all | 10 | 全體 | 增加樂器 |
| home | 8 | 全體 | 回到第一首，樂器最多 |
| last step | 1 | phin 和 khaen | 結束 |

## 完整組曲

```morlam name=a bars=63 grid=off
setcpm(112/4)
lai('yai')

function plainToei() {
  return "1 12 34 2  14 55 23 4  _1 41 54 5  34 2 34 55  23 45 34 21'  54 3 21 51'  54 32 34 5  2 12 34 2  "
}
function khongToei() {
  return '1 5-2 1 5-4-  1 _ 1 5-4-  1 5-2 1 5-4-  1 _5- 4- 3-2-  4- 3-5- 4- 3-2-  1- 2-3- 4-3- 2-5--  1- 2-3- 4-3- 2-5--  1- _ 1 5-4-  '
}
function phamaToei() {
  return 'g4a4 g4b4 a4g4 c4d4  e4 _a4 b4a4 b4a4  g4a4 g4b4 a4g4 c4d4  e4 g4e4 e4a4 g4e4  d4c4 d4a3 c4d4 e4d4  '
    + 'c4 _a3 c4 _d4  e4g4 a4g4 e4g4 d4d4  d4 _a4 d5 _a4  b4a4 g4a4 b4d5 c5b4  a4 _a4 b4a4 b4a4  '
}

function longDrum(level) {
  return klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level)
}
function drums(level) {
  return stack(longDrum(level), ramana.hit('x ~ ~ x').gain(level), ching.groove('chingchap').gain(level * .7))
}
function jar(level) {
  return haisong.play('1 ~ ~ 1').avoid('roll').gain(level)
}
function lute(notes, level) {
  return phin.play(notes).style(.15, { drone: false }).room(.2).size(.6).gain(level)
}
function reed(notes, level) {
  return khaen.play(notes).avoid('grace').gain(level)
}
function bars(notes, level) {
  return ponglang.play(notes).plain().gain(level)
}
function around(notes, level) {
  return stack(so.follow(phin.play(notes), 'beat').style(.2).gain(.8), wot.follow(phin.play(notes), 'twobeats').up().gain(.5)).gain(level)
}
function couple(first, second) {
  return stack(first.mask('<1 1 0 0>'), second.mask('<0 0 1 1>'))
}

song(
  section('call', 2, longDrum(1.2), ching.groove('chingchap').gain(.6)),
  section('plain', 8, lute(plainToei(), .95), drums(1.2), jar(.8)),
  section('plain, all', 8, lute(plainToei(), .85), reed(plainToei(), .7), around(plainToei(), .7), drums(1.3), jar(.8)),
  section('khong', 8, reed(khongToei(), 1.2), drums(1.1), jar(.8)),
  section('khong, two voices', 8, couple(lute(khongToei(), 1).up(), bars(khongToei(), 1.2).up()), reed(khongToei(), .5), drums(1.3), jar(.8)),
  section('phama', 10, bars(phamaToei(), 1.2), reed(phamaToei(), .6), drums(1.2), krap.groove('offbeat').gain(.6)),
  section('phama, all', 10, lute(phamaToei(), .9), reed(phamaToei(), .6), around(phamaToei(), .7), drums(1.4), krap.groove('offbeat').gain(.6)),
  section('home', 8, lute(plainToei(), .9), reed(plainToei(), .7), bars(plainToei(), .7), around(plainToei(), .7), drums(1.4), jar(.9), chapyai.groove('phrase').gain(.7)),
  section('last step', 1, lute('1 _ _ ~', 1.3), reed('1 _ _ ~', 1), klong.hit('X ~ ~ ~'), ramana.hit('X ~ ~ ~')),
).postgain(.47)
```

請看 `lute(notes, level)`：括號裡預留兩個位置，分別是**旋律**和**音量**。因此三首歌共用同一個 `lute`，不必重複寫三次。

`{ drone: false }` 讓 phin 在旋律休息時，不會自動撥奏低音弦。`around( )` 讓 so 一拍一個音、wot 兩拍一個音，跟隨同一條旋律。

phama 的兩個段落沒有 `jar`，低音休息二十小節。到了 `home`，低音一起回來，聲音就更加飽滿。

## 換你試試：完成自己的組曲

不需要重寫鼓或樂器，只要準備**三條旋律**：

1. 第一條容易記住。可以使用從 0 開始第 21 課完成的旋律，只複製引號裡的數字，不要包含 `phin.play`。
2. 第二條與第一條**有一項不同**：以走代替跳，或使用更低的音。也可以再更換樂器。
3. 第三條加入一個五個音以外的音。

換掉上面三個函式裡的旋律，再調整各段的小節數，就是自己的組曲。

完成後檢查三個重點：

- 換歌的那一刻，鼓聲是否保持不斷？
- 換到新的旋律時，樂器是否先減少？
- 最後是否回到第一條旋律？

## 空白頁：自己的組曲

鼓、樂器和順序已經準備好，三條旋律目前都是最精簡的四小節，等待更換。先修改 `first()`，確認唱得出來，再修改下一條。（「放進我寫的旋律和鼓」會把從 0 開始第 14 課的旋律放進 `first()`。）

```morlam name=pad bars=23 open
setcpm(112/4)
lai('yai')

function first() {
  return '1 2 3 _  3 2 2 ~  1 2 3 _  3 2 1 ~  '
}
function second() {
  return '3 2 1 _  2 1 2 ~  3 2 1 _  2 2 1 ~  '
}
function third() {
  return 'a4 c5 d5 _  c5 b4 a4 ~  a4 c5 d5 _  c5 b4 a4 ~  '
}

function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(4).gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .6),
  )
}
function home() {
  return khaen.drone().gain(.4)
}

song(
  section('call', 2, drums(1)),
  section('first', 4, phin.play(first()).plain().gain(1.1), drums(1)),
  section('second', 4, khaen.play(second()).avoid('grace').gain(1.1), drums(1)),
  section('third', 4, ponglang.play(third()).plain().gain(1.1), drums(1)),
  section('home', 8, phin.play(first()).plain(), so.follow(phin.play(first()), 'beat').gain(.5), home(), drums(1.1)),
  section('last step', 1, phin.play('1 _ _ ~').plain(), klong.hit('X ~ ~ ~')),
).postgain(.7)
```

寫好的內容會保留在這台電腦的瀏覽器裡，按「存檔」可以下載保存。

## 這個部分的重點

| 主題 | 做法 |
|---|---|
| 拍子和半拍 | 拍子上使用一種聲音，半拍處使用另一種 |
| 音高分工 | 低音樂器打得少，高音樂器打得多 |
| 裝飾音 | 先寫一拍一個主要音，再加入短音 |
| 演奏手法 | 記號放在長音上，樂器多時減少裝飾 |
| 呼應 | 一方先唱，另一方回應，彼此不重疊 |
| 押韻 | 每句開頭不同，結尾相同 |
| 切分 | 在拍子上留空，由其他樂器穩住拍子 |
| 換歌 | 鼓聲不停，只更換旋律 |
| 五個音以外的音 | 要短，立刻走回相鄰的音 |
| 左右、遠近 | 使用 `.pan( )` 和 `.outdoor( )` 區分樂器 |
| 人聲 | 預留換氣的時間，歌詞較多時旋律要簡單 |

這些方法同樣適用於其他音樂，接下來的 techno 會再用到其中幾種。

:::more 傳統樂團如何安排這三首
這三首正是 toei 的三種類型：ธรรมดา（普通的）、โขง（湄公河的）、พม่า（緬甸的）。根據學者在 1970 年代的記錄，歌手通常把三首串在一起，**沒有固定的順序**，由男女輪流演唱。另一份泰文資料提到，常見的安排是以 ธรรมดา 開頭，最後也以 ธรรมดา 結尾，本課採用這種順序。中間兩首的先後由本課程決定，可以自由調換。

Toei 是第二次世界大戰之後，由年輕歌手加在對唱最後的一段，節奏鮮明，心情輕鬆。整晚的對唱和告別之後，才輪到 toei 登場。整晚的演出也有自己的結構：先綿長，再動人，最後歡樂。

來源：[Miller 與 Chonpairot，The Musical Traditions of Northeast Thailand](https://thesiamsociety.org/knowledge-hub/uploads/research/275/664b0064a47de.pdf)，第 8 到 9 頁
:::
:::more 來源
速度 112 參考錄音的測量結果，大約在 108 到 127 之間。三首旋律依照公開的樂譜，每個音都經過核對。旋律樂器的安排、進場位置以及低音休息的時機，由本課程編寫。

來源：[e-shann：หมอลำ และวาดลำ（泰文）](https://e-shann.com/หมอลำ-และวาดลำ/)、[依善傳統曲調（泰文 PDF）](https://media.bpi.ac.th/admin/attach/w2/f20180927192142_WbUG9EYvDA.pdf)
:::

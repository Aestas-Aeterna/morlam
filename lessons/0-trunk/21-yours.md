# 21 · 完成自己的歌

前面二十課一起完成了一首歌，現在換你做一首**自己的**。

第 7 課完成了一組鼓，第 14 課寫了一段旋律，兩者都能直接使用。下方的空白頁有一個按鈕，可以自動放入。

依序回答六個問題，每一個都在前面的課程學過：

| 問題 | 要決定的內容 | 相關課程 |
|---|---|---|
| 1. 速度多快？鼓怎麼打？ | 速度、鼓 | 1 到 7 |
| 2. 使用哪一組音？ | `lai( )`、drone | 9、14 |
| 3. 問句怎麼寫？ | 兩小節的旋律 | 8、10 |
| 4. 答句怎麼寫？ | 結尾停在 `1` | 11 |
| 5. 還需要哪些樂器？ | 低音、和弦、跟隨旋律的樂器、人聲、主角 | 12、13、16、17、20 |
| 6. 哪一段收斂，哪一段飽滿？ | 段落、自動變化的規則 | 18、19 |

## 跟著做一次

這裡示範如何從一個音開始，逐步寫成一首四十一小節的歌。先聽成果：

```listen from=21-yours-full
你的歌，共四十一小節
```

**第一步，速度和鼓。** 希望比走路稍慢，所以選擇 96。

```morlam name=a bars=4
+ setcpm(96/4)
+ function beat() {
+   return stack(klong.hit('X~g~ t~x~ t~xg t~x~'), ching.hit('~o ~o ~o ~o').gain(.6))
+ }
+ drum: beat()
```

長鼓使用四種打法：`X` 是重擊，`x` 是一般的打法，`t` 是拍擊鼓面，`g` 是手指輕觸。每拍的第一格都有聲音，其他格用較輕的打法填滿。

**第二步，選擇一組音。** 使用較亮的 `sutsanaen`。

```morlam name=b bars=4
setcpm(96/4)
+ lai('sutsanaen')
function beat() {
  return stack(klong.hit('X~g~ t~x~ t~xg t~x~'), ching.hit('~o ~o ~o ~o').gain(.6))
}
+ function home() {
+   return khaen.drone().gain(.5)
+ }
drum: beat()
+ home: home()
```

（冒號前的 `home` 是這一行的名字，後面的 `home()` 是寫好的函式，兩者可以同名。）

**第三步，從最後一個音開始寫旋律。** 旋律最後要停在 `1`，所以先寫 `1`，再逐次往前多加一個音：

```morlam name=c bars=8
setcpm(96/4)
lai('sutsanaen')
home: khaen.drone().gain(.5)
+ lead: phin.play('1 _ _ ~  ~ ~ ~ 2  1 _ _ ~  ~ ~ ~ 32  1 _ _ ~  ~ ~ 4 32  1 _ _ ~  ~ 5 4 32')
```

先是 `2` 走到 `1`，接著 `3 2 1`，然後 `4 3 2 1`，最後 `5 4 3 2 1`。每次都停在相同的音，前面的路程則越來越長。

不知道如何開始時，這個方法很實用：**結尾已經決定，只需要思考如何走到結尾。**

**第四步，發展成完整的旋律。** 結尾有了，再往前加入中段和開頭：

```morlam name=d bars=8
setcpm(96/4)
lai('sutsanaen')
+ function tail() {
+   return '3 5 4 32  1 _ _ ~  '
+ }
+ function middle() {
+   return '5 _4 5 43  4 _ ~ ~  '
+ }
+ function tune() {
+   return "1' _5 4 5  32 3 2 _3  5 _4 32 21  2 _ _ ~  " + middle() + tail()
+ }
home: khaen.drone().gain(.5)
+ lead: phin.play(tune())
```

- `tail()` 是結尾，`middle()` 是中段，各兩小節。這裡的 `return` 交出的是一段文字，尚未成為聲音，直到放進 `phin.play( )` 才會演奏。
- `tune()` 把開頭的四小節、`middle()` 和 `tail()` 接在一起。**函式裡面可以使用其他函式。**
- 開頭的四小節停在 `2`，是問句；後面的四小節停在 `1`，是答句（[第 11 課](#11-phrase)）。
- `_4` 表示前一個音延長到這一拍的中間，再換成 `4`。

結尾只寫一次。其他段落需要相同的結尾時，再使用 `tail()` 即可。

**第五步，其他樂器和段落。** 加入低音，再加入一支跟隨旋律、兩拍一個音的笛子。`grow` 是第三步的旋律，`stop` 只留下笛子和 drone，`together` 則是全體演奏。

```morlam name=e bars=18 grid=off
setcpm(96/4)
lai('sutsanaen')

function beat() {
  return stack(klong.hit('X~g~ t~x~ t~xg t~x~'), ching.hit('~o ~o ~o ~o').gain(.6))
}
function home() {
  return khaen.drone().gain(.5)
}
function grow() {
  return '1 _ _ ~  ~ ~ ~ 2  1 _ _ ~  ~ ~ ~ 32  1 _ _ ~  ~ ~ 4 32  1 _ _ ~  ~ 5 4 32  '
}
function tail() {
  return '3 5 4 32  1 _ _ ~  '
}
function middle() {
  return '5 _4 5 43  4 _ ~ ~  '
}
function tune() {
  return "1' _5 4 5  32 3 2 _3  5 _4 32 21  2 _ _ ~  " + middle() + tail()
}
+ function deep() {
+   return haisong.play('1~ ~ 1~ 5-~')
+ }

+ song(
+   section('grow', 8, phin.play(grow()), home(), beat()),
+   section('stop', 2, home(), wot.play(tail()).gain(1.5)),
+   section('together', 8, phin.play(tune()).gain(1.2), home(), beat(), deep(), wot.follow(phin.play(tune()), 'twobeats').gain(.8)),
+ )
```

`stop` 只有兩小節，由笛子演奏結尾的 `tail()`，背景只有 drone。`grow` 最後也是從 `5` 走到 `1`，所以換成笛子之後，聽起來仍然熟悉。

## 完整的版本

完整的歌使用相同的方法，並加入更多變化：

| 段落 | 小節 | 旋律 | 其他樂器 |
|---|---|---|---|
| `grow` | 8 | 從一個音開始，每次多一個音 | drone、小鈸、鼓依序進場 |
| `walk` | 8 | 發展成八小節 | 低音進場 |
| `stop` | 2 | 笛子演奏結尾 | 只有 drone |
| `together` | 8 | 完整的旋律 | 笛子在旋律停頓時回應 |
| `everyone` | 8 | 相同的旋律，加入許多短音 | khaen 演奏緩慢的長音旋律，低音開始移動 |
| `shrink` | 7 | 逐次縮短，回到一個音 | 樂器逐一離開 |

開頭由短變長，結尾再由長變短，最後停在一開始的那個音，所以聽起來像回到了起點。

這段程式比較長，**不需要全部理解**。先看最下方的 `song( )`，順序和上表相同，再往上找到 `grow()`、`tail()`、`middle()` 和 `tune()`。

```morlam name=full bars=41 grid=off
setcpm(96/4)
lai('sutsanaen')

function grow() {
  return '1:shake _ _ ~  ~ ~ ~ 2  1:shake _ _ ~  ~ ~ ~ 32  1:shake _ _ ~  ~ ~ 4 32  1:shake _ _ ~  ~ 5 4 32  '
}
function tail() { return '3 5 4 32  1:shake _ _ ' }
function middle() { return '5:slide _4 5 43  4:shake _ ~ ~  ' }
function walk() {
  return '1 _4 5 43  4:shake _ ~ ~  ' + tail() + '4  ' + middle() + tail() + '~  '
}
function tune() {
  return '1\':slide _5 4 5  32 3 2 _3  5 _4 32 21  2:shake _ _ ~  ' + middle() + tail() + '~  '
}
function running() {
  return '1\'_1\'5 4_54 3_34 5_5_  32 3_23 2_12 2_23  5_45 4_34 32 2_12  2___ ~~~~ ~~23 4_34  5_45 4_34 5_45 43  4___ ~~~~ ~~45 4_32  3_34 5_5_ 4_54 32  1___ ~~~~ ~~~~ ~~~~  '
}
function shrink() {
  return tail() + '~  ~ ~ 4 32  1:shake _ _ ~  ~ ~ ~ 2  1:shake _ _ ~  ~ ~ ~ ~  '
}
function high() {
  return '~ ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ 34 5_43 23  5 ~ ~ ~  ~ 45 1\'_54 32  3 ~ ~ ~  ~ 32 1_23 21  '
}
function long() {
  return '1\':shake _ _ _  5 _ 4 _  5 _ 3 _  2:shake _ _ 3  5 _ _ 1\'  2\':shake _ _ _  1\' _ 4 _  1:shake _ _ ~  '
}
function drum(level) {
  return klong.hit('X~g~ t~x~ t~xg t~x~  X~gg t~x~ t~xg t~xx  X~g~ t~x~ t~xg t~x~  ~~x~ x~x~ txtx xxX~').gain(level)
}
function cymbal(level) {
  return ching.hit('~o ~o ~o ~o').gain(level).pan(.7)
}
function deep(level) {
  return haisong.play('1~ ~ 1~ 5-~  1~ ~ 1~ 5-~  1~ ~ 1~ 5-~  1~ ~ 1~ ~').avoid('roll').gain(level)
}
function walking(level) {
  return haisong.play('1~ ~ 1~ 1~  1~ ~ 1~ 3-~  4-~ ~ 4-~ 4-~  4-~ ~ 4-~ 3-~  1~ ~ 1~ 1~  4-~ ~ 4-~ 4-~  5-~ ~ 4-~ 5-~  1 _ _ ~').avoid('roll').gain(level)
}
function lute(notes, level) {
  return phin.play(notes).style(.4, { drone: false }).gain(level)
}
function reed(notes, level) {
  return khaen.play(notes).style({ drone: false }).avoid('grace').pan(.35).gain(level)
}
function home(level) {
  return khaen.drone().gain(level)
}

song(
  section('grow', 8, lute(grow(), 1.4), home('<0 0 .4 .4 .4 .4 .4 .4>'), cymbal('<0 0 0 0 .5 .5 .5 .5>'), drum('<0 0 0 0 0 0 .8 .9>')),
  section('walk', 8, lute(walk(), 1.4), home(.4), drum(.9), cymbal(.6), deep(1)),
  section('stop', 2, home(.5), wot.play(tail() + '~  ').avoid('grace').gain(1.8)),
  section('together', 8, lute(tune(), 1.4), wot.play(high()).avoid('grace').gain(1.8).pan(.65), home(.35), drum(1.1), cymbal(.7), deep(1.2)),
  section('everyone', 8, lute(running(), 1.4), reed(long(), 1.5), home(.3), drum(1.4), cymbal(.9), walking(1.5)),
  section('shrink', 7, lute(shrink(), 1.4), home('<.4 .4 .4 .4 .4 0 0>'), cymbal('<.6 .6 0 0 0 0 0>'), drum('<.9 .9 0 0 0 0 0>'), haisong.play('1 _ _ ~  1 _ _ ~  ~ ~ ~ ~  1 _ _ ~  ~ ~ ~ ~  1 _ _ ~  ~ ~ ~ ~').avoid('roll').gain(1)),
).swingBy(.08, 8).postgain(.5)
```

其中有幾種尚未介紹的寫法：

| 寫法 | 作用 | 詳細介紹 |
|---|---|---|
| `1:shake`、`5:slide` | 為長音加上變化、滑入該音 | [廟會第 4 課](course-1-morlam.html#04-hands) |
| `.style(.4, { drone: false })` | 只加入四成的裝飾音，並關閉 phin 自己的持續音 | [廟會第 4 課](course-1-morlam.html#04-hands) |
| `.avoid('grace')`、`.avoid('roll')` | 不使用某一種裝飾音 | [廟會第 4 課](course-1-morlam.html#04-hands) |
| `.gain('<0 0 .4 .4>')` | 每小節使用一個音量，`0` 表示靜音 | [Techno 第 8 課](course-2-techno.html#08-light) |
| `.pan(.7)` | 放在右側，`0` 是最左，`1` 是最右 | [廟會第 7 課](course-1-morlam.html#07-sides) |
| `.swingBy(.08, 8)` | 每拍的第二和第四格稍微延後，節奏更自然 | [廟會第 8 課](course-1-morlam.html#08-river) |

## 空白頁

這裡是創作的空間。目前放了一首最精簡的歌，可以逐一換成自己的內容。寫好的程式會保留在這台電腦的瀏覽器裡，按「存檔」可以儲存成檔案。

```morlam name=pad bars=16 open
setcpm(110/4)
lai('yai')

function beat() {
  return stack(kick.hit('X x x x'), ching.hit('~o ~o ~o ~o').gain(.6))
}
function home() {
  return khaen.drone().gain(.5)
}
function tune() {
  return phin.play('1 2 3 _  3 2 1 ~').gain(1.3)
}
function deep() {
  return haisong.play('1~ ~ 1~ 1~')
}

song(
  section('hello', 4, home(), tune()),
  section('dance', 4, home(), tune(), beat(), deep()),
  section('breath', 4, home()),
  section('everyone', 4, home(), tune(), beat(), deep()),
)
```

## 沒有靈感的時候

不必從頭想新的內容，先從現有的旋律變化：

| 方法 | 做法 | 例子 |
|---|---|---|
| 重複 | 再演奏一次 | `1 23 5 _  1 23 5 _` |
| 從結尾往前寫 | 先決定最後一個音，每次往前多加一個 | `2 1` 變 `32 1` 變 `4 32 1` |
| 移高或移低 | 每個數字加一（`5` 再往上是 `1'`，外側改用雙引號） | `1 2 3` 變 `2 3 4` |
| 倒著走 | 由後往前 | `1 2 3` 變 `3 2 1` |
| 截取片段 | 只留下最喜歡的一小段，不斷重複 | `23 23 23 _` |
| 填滿 | 在兩個音之間多走幾步 | `1 5` 變 `12 35` |
| 替換一個音 | 其他不變，只換最後一個 | `3 21 1` 變 `3 21 5` |
| 拿掉一個音 | 換成安靜 | `1 23 5` 變 `1 ~3 5` |

## 如何檢查作品

- 關掉電腦之後，還哼得出旋律嗎？
- 拿掉一個樂器，歌曲是否變差？如果沒有，也許不需要那個樂器。
- 聽的時候會想跟著動嗎？

## 七個小練習

每個練習限時二十分鐘，時間到就按「存檔」，不再修改。題目設下許多限制，是為了減少需要做的決定，更快開始動手。

| | 題目 | 練習重點 |
|---|---|---|
| 1 | 只用鼓，三個樂器，八小節裡有一次突然減少 | 錯開、對比 |
| 2 | 只用 `1 2 3` 三個音，寫一問一答 | 重複，再加上一點改變 |
| 3 | 同一條旋律，搭配三種不同的低音 | 低音改變明暗 |
| 4 | 只有一個樂器在變化，其他都是長音 | 突顯主角 |
| 5 | 寫一段速度 80 的音樂，再改成 130，調整到兩種速度都好聽 | 速度、一拍的分法 |
| 6 | 選一句今天聽到的話，翻成英文，配上旋律 | 重音、換氣 |
| 7 | 一分鐘的歌（速度 110 時，一小節大約 2.2 秒，所以大約 28 小節）：一個樂器、全部、減少、全部回來 | 段落 |

完成七個練習之後，挑一個最想再聽的，發展成完整的歌。

:::more 第 2 題的參考作品
只使用三個音。開頭相同，問句停在 `2`，答句停在 `1`。節奏都是兩個短音接一個長音。

```morlam name=ans bars=4
setcpm(104/4)
drum: klong.hit('X ~ x~x ~')
bell: ching.hit('~o ~o ~o ~o').gain(.6)
home: khaen.drone().gain(.5)
tune: phin.play('12 3 _ 21  2 _ _ ~  12 3 _ 21  1 _ _ ~').gain(1.3)
```
:::

## 接下來的方向

基礎的部分已經完成。接下來有三個部分，可以依照興趣選擇：

- **[廟會舞曲](course-1-morlam.html)**：依善廟會的鼓、演奏手法、左右位置和室外空間，會完成四首歌。
- **[Techno](course-2-techno.html)**：低音、亮暗、回聲、滑音、室內空間，以及如何用少數幾個樂器做出一首長曲，會完成五首歌。
- **[Morlam × Techno](course-3-fusion.html)**：結合兩種音樂，建議先學完前兩個部分。會完成六首歌，最後一首由自己創作。

想先確認學習成果，可以做[速查表](#22-sheet)裡的六題聽力總複習。

:::more 靈感表的來源
改寫自作曲家 Laurie Spiegel 在 1981 年整理的清單。她列出作曲家常用的手法，希望未來的音樂軟體都能提供。本課程挑選了初學者能立即使用的項目，例子則另外編寫。

來源：[Spiegel，Manipulations of Musical Patterns](https://continuum-hypothesis.com/music/spiegel_manipulations_of_musical_patterns.pdf)
:::

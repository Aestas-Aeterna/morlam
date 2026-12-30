# 10 · 第二首：火箭節的隊伍

想像站在自家門口，先聽到鼓聲，接著是 khaen，之後樂器逐一加入，最後同時停止。

從 0 開始的第 19 課採用「先減少，再增加」。這首歌使用另一種編排：**逐步增加**。

## 三段旋律

第 3 課和第 5 課的旋律，其實來自同一首歌的不同段落。全曲有三段：

| 段落 | 長度 | 作用 |
|---|---|---|
| refrain 副歌 | 4 小節 | 反覆出現，結尾避開 `1`，人人都能跟唱 |
| verse 主歌 | 10 小節 | 由領唱者唱詩，旋律的結尾經常相同 |
| ending 尾奏 | 2 小節 | 往上行進，銜接回副歌 |

4 + 10 + 2 = 16。跳舞的人習慣以四小節為單位計算，因此中間雖然有 10 小節，總數是 16 仍然對得上。

`ending` 雖然稱為尾奏，作用卻是銜接回副歌，並非結束。先聽兩小節的尾奏（在這一格命名為 `bridge`），再接四小節的副歌：

```morlam name=a bars=6 
setcpm(100/4)
+ bridge: khaen.play("21 45 32 345_  1' 1_5-4- 1_5-2 1_5-4-  1 1_5-4- 1_5-2 1_5-4-  1 3_21 3_24 3_21  3 3_21 3_24 3215-  1 4__3 4__3 4342").avoid('grace')
```

第一小節上下起伏，最後以 `3 4 5` 上行，第二小節到達最高的 `1'`，並提前使用副歌的音型 `1_5-4-`。因此副歌正式開始時，銜接得非常自然。**換段之前，先放入一點下一段的內容，轉換就不會突兀。**

## 整首歌

```morlam name=b bars=53 grid=off
setcpm(100/4)
lai('yai')

function refrain() {
  return '1 1_5-4- 1_5-2 1_5-4-  1 3_21 3_24 3_21  3 3_21 3_24 3215-  1 4__3 4__3 4342  '
}
function verse() {
  return '3 4__3 4__3 4342  3 4__3 4__1 2343  4 4__3 4__1 2343  4 4__3 4_24 321_  2 4__3 4_24 321_  '
    + "2 1'4 3_24 321_  2 1'4 3_24 321_  2 4__3 4_24 3215-  1 4__3 4_24 3215-  1__3 4__3 5__3 41  "
}
function ending() {
  return "21 45 32 345_  1' 1_5-4- 1_5-2 1_5-4-  "
}
function tune() {
  return refrain() + verse() + ending()
}

function longDrum(level) {
  return klong.hit('x~~~ t~x~ t~x~ t~x~').gain(level)
}
function drums(level) {
  return stack(longDrum(level), ramana.hit('x ~ ~ x').gain(level), ching.groove('chingchap').gain(level * .7))
}
function reed(level) {
  return khaen.play(tune()).avoid('grace').gain(level)
}
function lute(level) {
  return phin.play(tune()).plain().room(.2).size(.6).gain(level)
}
function fiddle(level) {
  return so.follow(phin.play(tune()), 'beat').style(.2).gain(level)
}
function jar(level) {
  return haisong.play('1 _ ~ 1').avoid('roll').gain(level)
}

song(
  section('drum alone', 2, longDrum(1.3)),
  section('drums', 2, drums(1.3)),
  section('khaen', 16, reed(1.1), drums(1.2)),
  section('phin joins', 16, lute(.75), reed(.6), drums(1.4), jar(.8)),
  section('everyone', 16, lute(.7), reed(.65), fiddle(.6), drums(1.5), jar(.9), krap.groove('offbeat').gain(.6), chapyai.groove('phrase').gain(.7)),
  section('last step', 1, khaen.play('1 _ _ ~').gain(1), phin.play('1 _ _ ~').plain().gain(1.2), klong.hit('X ~ ~ ~'), ramana.hit('X ~ ~ ~')),
).postgain(.55)
```

程式雖然長，大部分的寫法都已經學過，新的寫法在下方說明。由上到下分為三個區塊：**旋律、樂器、順序**。日後創作時也可以採用同樣的結構。

幾個細節：

- `ching.groove('chingchap')` 就是第 2 課的 `xo xo xo xo`，這是該打法的名稱。
- `.room(.2)` 加入少許殘響，也就是聲音碰到牆壁後反射回來的尾音。`.size(.6)` 設定房間的大小。街道上其實沒有這種尾音，加入一點是為了填補短音之間的空隙。`.postgain(.55)` 降低整首歌的音量，避免樂器過多時破音。
- `.style(.2)` 保留兩成的自動裝飾，`.plain()` 全部關閉，沒有設定時則使用預設的分量。
- 最後加入的木板 `krap.groove('offbeat')` 就是 `~x ~x ~x ~x`，打在兩拍之間。`chapyai` 是大鈸，在每四小節的開頭敲一下。
- khaen 獨奏時的音量是 `1.1`，phin 加入後降為 `.6`，讓 phin 擔任主角。鼓則從 `1.2` 提高到 `1.5`，因為旋律樂器增加後，拍子仍要保持清楚。

## 為什麼旋律保持不變

同一條旋律從頭到尾演奏三次，每次增加幾個樂器。**旋律不變，才能凸顯新加入的樂器。** 如果旋律和樂器同時更換，聽的人就不知道該注意哪裡。

## 另一種編排：由遠到近

前面的做法是逐一加入樂器。也可以讓整組樂團由遠到近，使用上一課的 `.outdoor( )` 和 `.gain( )`：

```morlam name=c bars=16 grid=off
setcpm(100/4)
lai('yai')
function refrain() {
  return '1 1_5-4- 1_5-2 1_5-4-  1 3_21 3_24 3_21  3 3_21 3_24 3215-  1 4__3 4__3 4342  '
}
function drums(level) {
  return stack(klong.hit('x~~~ t~x~ t~x~ t~x~'), ramana.hit('x ~ ~ x'), ching.groove('chingchap').gain(.7).pan(.3), krap.groove('offbeat').gain(.6).pan(.7)).gain(level)
}
function parade() {
  return stack(khaen.play(refrain()).avoid('grace'), drums(1))
}
+ song(
+   section('down the road', 8, parade().gain('<.25 .35 .45 .55 .65 .75 .85 1>').outdoor('<150 110 80 55 35 20 10 3>')),
+   section('at your door', 8, parade(), phin.play(refrain()).plain().gain(.7), so.follow(phin.play(refrain()), 'beat').gain(.6), haisong.play('1 _ ~ 1').avoid('roll')),
+ ).postgain(.7)
```

前八小節，khaen 和鼓從 150 公尺處走到 3 公尺處。到了第九小節，phin、so 和低音才加入，聲音近在眼前。

## 換你試試

1. 讓隊伍**漸行漸遠**：在完整歌曲的那一格，把 `last step` 那一行換成 `section('leaving', 4, longDrum('<.6 .45 .3 .15>').outdoor('<20 50 90 150>'))`，音量逐漸降低，距離逐漸拉遠。最後的括號和 `.postgain(.55)` 要保留。
2. 反轉順序，先全體演奏，再逐一拿掉樂器。
3. 把 `refrain()` 引號裡的數字換成自己寫的四小節，其他部分不變。引號最後的兩個空格要保留，否則最後一拍會和下一段的第一拍連在一起。
4. 把上面由遠到近的八小節接到完整歌曲的最前面：先複製 `function parade()` 那幾行，再把 `section('down the road', …),` 放到 `song( )` 的第一行。

## 本課重點

- 一首歌分成三個區塊：旋律、樂器、順序。
- 旋律保持不變，只增加樂器，同樣能越來越熱鬧。

到這裡，已經完成一首真正的廟會舞曲。後面的課程比較進階：換一種舞蹈節奏、加入人聲，最後把三首舞曲串成一組。

:::more 原曲與改編
旋律依照公開的樂譜，每個音都經過核對。樂器進場的順序、低音、krap 和大鈸由本課程編寫。速度 100 參考一份 1994 年的錄音，實際測量約為 101。
:::

# 12 · 換歌時鼓不停

音樂一停，跳舞的人也會跟著停下。所以樂團換歌時會保持鼓聲：**旋律換了，鼓繼續打。** 跳舞的人不必改變腳步，只會察覺旋律已經換新。

先寫鼓和第一首歌的旋律：

```morlam name=a bars=8
setcpm(112/4)
+ function drums(level) {
+   return stack(
+     klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level),
+     ramana.hit('x ~ ~ x').gain(level),
+     ching.hit('xo xo xo xo').gain(level * .6),
+   )
+ }
+ function plainToei() {
+   return "1 12 34 2  14 55 23 4  _1 41 54 5  34 2 34 55  23 45 34 21'  54 3 21 51'  54 32 34 5  2 12 34 2"
+ }
drums: drums(1)
+ lute: phin.play(plainToei()).plain().gain(1.1)
```

第一首是 **เต้ยธรรมดา**（toei thammada），意思是「普通的 toei」。對照節奏圖，方塊忽高忽低，**跳動的幅度很大**。

第二首是 **เต้ยโขง**（toei khong），名稱與湄公河有關。這首歌會走到很低的音：`5-` 是低一個八度，`5--` 是低兩個八度。

```morlam name=b bars=8
setcpm(112/4)
+ function khongToei() {
+   return '1 5-2 1 5-4-  1 _ 1 5-4-  1 5-2 1 5-4-  1 _5- 4- 3-2-  4- 3-5- 4- 3-2-  1- 2-3- 4-3- 2-5--  1- 2-3- 4-3- 2-5--  1- _ 1 5-4-'
+ }
function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .6),
  )
}
drums: drums(1)
+ reed: khaen.play(khongToei()).avoid('grace')
```

## 兩首歌的差異

兩首歌的音階、鼓和速度都相同，不同之處如下：

| | 普通的 toei | khong |
|---|---|---|
| 旋律走向 | 經常大幅跳動 | 在 `1` 和低音 `5-` `4-` 之間來回，再逐步下行 |
| 音高範圍 | 中間到高 | 中間到很低 |
| 重複 | 每小節都不同 | 同一小節經常出現兩次 |

使用的樂器也不同：第一首是撥弦的 phin，每個音短促分明；第二首是吹奏的 khaen，音與音相連。

想寫出有區別的旋律，不必更換音階或速度。**只要改變其中一項就足夠：走或跳，高或低。** 再換一個樂器，兩首歌就更容易分辨。

## 把兩首歌接起來

```morlam name=c bars=16 grid=off
setcpm(112/4)
function plainToei() {
  return "1 12 34 2  14 55 23 4  _1 41 54 5  34 2 34 55  23 45 34 21'  54 3 21 51'  54 32 34 5  2 12 34 2  "
}
function khongToei() {
  return '1 5-2 1 5-4-  1 _ 1 5-4-  1 5-2 1 5-4-  1 _5- 4- 3-2-  4- 3-5- 4- 3-2-  1- 2-3- 4-3- 2-5--  1- 2-3- 4-3- 2-5--  1- _ 1 5-4-  '
}
function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .6),
  )
}
+ song(
+   section('plain', 8, phin.play(plainToei()).plain().gain(1.1), drums(1)),
+   section('khong', 8, khaen.play(khongToei()).avoid('grace').gain(1.2), drums(1)),
+ )
```

第 8 小節，長鼓整小節都打過門，下一小節就換成新的旋律。

## 換你試試

1. 讓兩首歌使用同一種樂器，是否仍然分得出來？
2. 寫出第三首，長度八小節，只用走的，不使用跳，音域在 `4 5 1'` 附近。（五個音排完後從頭開始，`5` 的上一個音就是 `1'`，同樣屬於走。）
3. 放入從 0 開始的旋律（`1 23 5 _ …`）作為第三首，速度和鼓都不需要修改。

:::more 參考寫法
前六小節只使用 `4 5 1'` 和相鄰的 `3`，每次走一步，並且都避開 `1`。最後兩小節才往下走，經過 `2`，停在 `1`。

```morlam name=ans bars=8
setcpm(112/4)
drums: stack(klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8), ramana.hit('x ~ ~ x'), ching.hit('xo xo xo xo').gain(.6))
third: phin.play("4 45 4 34  5 _ 4 5  4 45 1' 54  5 _ _ ~  4 45 4 34  5 1' 5 4  34 5 4 3  2 21 1 ~")
```
:::

## 其他用途

DJ 也用同樣的方式換歌：讓兩首歌的鼓對齊，中間就不必停頓。

## 聽力小測驗

```quiz
兩段使用相同的樂器，並拿掉了鼓。哪一個是**跳動幅度很大**的普通 toei？
A: setcpm(112/4)\nlai('yai')\nphin.play('1 5-2 1 5-4-  1 _ 1 5-4-').plain()
B: setcpm(112/4)\nlai('yai')\nphin.play('1 12 34 2  14 55 23 4').plain()
= B。第二小節從 `1` 跳到 `4`，再到 `5`。A 是 khong，在 `1` 和低音之間來回。
```

## 本課重點

- 換歌時保持鼓聲，只更換旋律。
- 區分旋律的方法：走或跳、高或低。再更換樂器，就更容易分辨。

:::more 兩首歌的來歷
學者在 1970 年代已經記錄過這兩首歌，性質略有不同：เต้ยโขง 有固定的旋律；เต้ยธรรมดา 的旋律由歌手依照 lam 的唱法唱出，並非固定的曲子，這裡使用的是其中一種版本。根據依善一所藝術學院的教材，เต้ยธรรมดา 原本稱為「ลายเต้ย」，後來為了讓 khaen 樂手知道指的是哪一首，才加上 ธรรมดา（普通的）。เต้ยโขง 起源於一男一女對唱的 molam（หมอลำกลอน），後來在多人的 molam 劇團中流行。兩首都可以用 `yai` 或 `noi` 吹奏。

更早的來歷只有一個網站提到，可以當作傳說參考：เต้ยโขง 的旋律取自古曲 ลาวแพน 的一段，結尾由 molam 加入，名稱來自後來填寫的歌詞「โขงไหลเย็น」（湄公河清涼地流過）。課程沒有使用那份歌詞。表格中的差異是根據樂譜整理的。

來源：[Miller 與 Chonpairot，The Musical Traditions of Northeast Thailand](https://thesiamsociety.org/knowledge-hub/uploads/research/275/664b0064a47de.pdf)，第 9 頁；[โยธิน พลเขต，ความรู้เกี่ยวกับลายพื้นบ้านอีสาน（泰文，Roi Et 戲劇藝術學院）](https://media.bpi.ac.th/admin/attach/w2/f20180927192142_WbUG9EYvDA.pdf)，第 6、7 頁；[e-shann：หมอลำ และวาดลำ（泰文）](https://e-shann.com/หมอลำ-และวาดลำ/)
:::

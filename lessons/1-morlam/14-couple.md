# 14 · 兩個樂器輪流演奏

Toei 是兩人對唱的歌。第 5 課用 `~ ~ ~ ~` 讓一個樂器暫停，等待另一個樂器，但是這樣必須把旋律拆成兩半，寫起來比較麻煩。

這次使用另一種方法：**讓兩個樂器都拿到完整的旋律，再決定各自在哪幾小節發聲。**

```morlam name=a bars=8
setcpm(112/4)
function khongToei() {
  return '1 5-2 1 5-4-  1 _ 1 5-4-  1 5-2 1 5-4-  1 _5- 4- 3-2-  4- 3-5- 4- 3-2-  1- 2-3- 4-3- 2-5--  1- 2-3- 4-3- 2-5--  1- _ 1 5-4-'
}
+ first: phin.play(khongToei()).plain().up().mask('<1 1 0 0>')
+ second: ponglang.play(khongToei()).plain().up().gain(1.2).mask('<0 0 1 1>')
```

`.mask('<1 1 0 0>')`：`1` 代表發聲，`0` 代表靜音。`< >` 裡**每個數字對應一小節**，用完後從頭開始。

第一個樂器發聲兩小節，再靜音兩小節，第二個則正好相反。對照節奏圖，一個留空的位置，另一個就有方塊。

## 讓輪替更清楚

如果兩個樂器的聲音太相似，就聽不出輪替。可以用以下方法區分：

- **使用不同樂器**：phin 是撥弦，ponglang 是敲擊。
- **使用不同音高**：上面兩個樂器都有 `.up()`，拿掉其中一個，另一個就會高一個八度。
- **使用不同位置**：一個設為 `.pan(.3)`，一個設為 `.pan(.7)`。

只要有兩項不同，就足以清楚分辨。

## 輪替的間隔

```morlam name=b bars=8
setcpm(112/4)
function khongToei() {
  return '1 5-2 1 5-4-  1 _ 1 5-4-  1 5-2 1 5-4-  1 _5- 4- 3-2-  4- 3-5- 4- 3-2-  1- 2-3- 4-3- 2-5--  1- 2-3- 4-3- 2-5--  1- _ 1 5-4-'
}
+ first: phin.play(khongToei()).plain().up().mask('<1 0>')
+ second: ponglang.play(khongToei()).plain().up().gain(1.2).mask('<0 1>')
```

速度為 112 時，一小節大約 2 秒。每小節輪替一次，才剛開始就換另一個樂器，聽起來比較急促。每兩小節輪替一次，每個樂器約有 4 秒，聽起來比較從容。也可以前面換得慢，後面換得快，營造越來越熱鬧的氣氛。

## 保留一個背景樂器

兩個樂器輪流時，交接處容易突然變空。可以讓 khaen 在背景以較小的音量吹奏完整的旋律：

```morlam name=c bars=8
setcpm(112/4)
function khongToei() {
  return '1 5-2 1 5-4-  1 _ 1 5-4-  1 5-2 1 5-4-  1 _5- 4- 3-2-  4- 3-5- 4- 3-2-  1- 2-3- 4-3- 2-5--  1- 2-3- 4-3- 2-5--  1- _ 1 5-4-'
}
function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .6),
  )
}
+ function couple(first, second) {
+   return stack(first.mask('<1 1 0 0>'), second.mask('<0 0 1 1>'))
+ }
drums: drums(1.1)
+ talk: couple(phin.play(khongToei()).plain().up(), ponglang.play(khongToei()).plain().up().gain(1.2))
+ under: khaen.play(khongToei()).avoid('grace').gain(.5)
```

`couple(first, second)` 預留了兩個位置，填入兩個樂器後，就會每兩小節輪替一次。之後任何兩個樂器都能使用。

還可以加上[第 7 課](#07-sides)的 `.pan( )`，把 `couple` 裡的那一行改成 `return stack(first.pan(.3).mask('<1 1 0 0>'), second.pan(.7).mask('<0 0 1 1>'))`，形成一左一右的效果。

## 換你試試

1. 換成另一組樂器：`khaen` 和 `so`。是否聽得出輪替？
2. 讓兩個樂器演奏不同的內容。為第二個樂器寫一條旋律，**回應**第一個樂器。
3. 鼓也可以使用 `.mask( )`。讓拍手只在第四小節出現：`clap.hit('~ x ~ x').mask('<0 0 0 1>')`。

:::more 參考寫法
第 2 題的例子。phin 先提問兩小節，停在 `5`，還沒有回到主音；ponglang 用另一條旋律回應，停在 `1`。

```morlam name=ans bars=8
setcpm(112/4)
function couple(first, second) {
  return stack(first.mask('<1 1 0 0>'), second.mask('<0 0 1 1>'))
}
function drums() {
  return stack(
    klong.hit('x~~~ t~x~ x~x~ ~~x~'),
    ramana.hit('x ~ ~ x'),
    ching.hit('xo xo xo xo').gain(.6),
  )
}
function ask() {
  return phin.play('1 23 5 _  3 23 5 ~  ~ ~ ~ ~  ~ ~ ~ ~').plain()
}
function answer() {
  return ponglang.play("~ ~ ~ ~  ~ ~ ~ ~  1' 54 5 _  3 21 1 ~").plain()
}
drums: drums()
pair: couple(ask(), answer())
```
:::

## 其他用途

許多歌曲都有「每四小節出現一次」的聲音，寫法就是 `<0 0 0 1>`。下一個部分的 techno 也會用到 `.mask( )`，例如讓低音在前四小節靜音，第五小節才進場。

## 本課重點

- `.mask('<1 1 0 0>')`：決定哪幾小節發聲。
- 輪流演奏時，兩個樂器的聲音要有足夠的區別。

:::more 傳統與改編
資料記載 toei 用於男女對唱。「每兩小節輪替一次、phin 搭配 ponglang」則是本課程的編排。Morlam 只有一種人聲，所以這裡以樂器輪流演奏。人聲在[下一課](#15-singer)介紹。
:::
:::more 傳統對唱的進行方式
研究依善音樂的學者記錄，男女歌手會輪流演唱，互相提問、逗趣，並設法讓對方佩服。詩詞事先背熟，要選用哪一首則視現場情況決定。演唱 toei 時同樣由男女輪流，歌詞往往輕鬆，甚至帶點調皮。

（因此輪流原本就是這種歌的演唱方式，不只是編曲的技巧。）

來源：[Miller 與 Chonpairot，The Musical Traditions of Northeast Thailand](https://thesiamsociety.org/knowledge-hub/uploads/research/275/664b0064a47de.pdf)，第 8 到 9 頁
:::

# 3 · 在旋律停頓處回應

phin 和 khaen 都演奏主旋律時，同時出現會不清楚。廟會第 5 課的呼應，是等待對方演奏完一整句。這一課的回應更緊密：**在對方延長音或休息時就回應。**

這四小節的 phin，有兩處停留較久：

```morlam name=a bars=4
setcpm(130/4)
lai('yai', 'E')
+ lute: phinelec.play('4 _ _ ~  ~4 54 3_ 5_  4 _ _ ~  ~4 32 1 _').plain()
```

對照節奏圖，第一小節和第三小節的 phin 只彈一個音，並且延長。khaen 就放在這兩處：

```morlam name=b bars=4
setcpm(130/4)
lai('yai', 'E')
lute: phinelec.play('4 _ _ ~  ~4 54 3_ 5_  4 _ _ ~  ~4 32 1 _').plain()
+ reeds: khaen.play('~ ~4 5_ 4_  3_ ~ ~ ~  ~ ~4 32 34  5_ 4_ _ ~').style({ drone: false }).gain(1.2)
```

（`{ drone: false }` 會關閉 khaen 自動加入的持續音，讓旋律更清楚。）

兩個樂器幾乎不會同時換音：**一個延長時，另一個在移動。** 因此聽起來像一問一答。

## 回應的寫法

1. **稍晚開始。** khaen 都等待一拍半才進場，先讓聽眾聽到 phin 停下來。
2. **從對方最後的音開始。** phin 停在 `4`，khaen 也從 `4` 開始，聽起來就像在回應。
3. **對方即將開始時就結束，或只保留一個長音。** 第二小節的 khaen 只剩一個短的 `3`；第四小節的 khaen 維持 `4`，由 phin 走回 `1`。

## 多種樂器演奏同一條旋律

想要更熱鬧，可以使用「從 0 開始」第 16 課的方法：演奏同一條旋律，有的樂器音多，有的樂器音少。

```morlam name=c bars=4
setcpm(130/4)
lai('yai', 'E')
function call() {
  return phinelec.play('2_ 21 2_ 34  5_ 43 3 _  4_ 54 3_ 23  1 _ _ ~').plain()
}
lute: call().gain(.6)
+ sticks: ponglang.follow(call(), 'eighth').gain(.9)
+ bow: so.follow(call(), 'beat').gain(1.7)
+ pipe: wot.follow(call(), 'twobeats').up().gain(1.7)
```

電子音樂通常藉由加入和弦增加厚度。這裡**沒有加入新的旋律或和弦**，只是四種樂器以不同的疏密演奏同一條旋律，聲音就變得厚實。

## 換你試試

1. 把 khaen 的第一個音從 `4` 改成 `1`。聽起來還像回應嗎？
2. 讓 khaen 晚一拍開始：前兩小節改成 `~ ~ ~4 5_  4_ 3_ ~ ~`。第二小節的 phin 再次開始時，khaen 還沒停止，聽起來如何？
3. 自行編寫：phin 演奏一小節，停一小節，再用另一種樂器填入空白的小節。

:::more 參考寫法
對應第 3 題。phin 演奏一小節後停止，khaen 從最後的 `5` 開始。第一次停在 `2`，感覺尚未結束；第二次才走回主音 `1`。

```morlam name=ans bars=4
setcpm(130/4)
lai('yai', 'E')
drum: kick.hit('X X X X').bank('tr909')
lute: phinelec.play('1 23 5 _  ~ ~ ~ ~  2 34 5 _  ~ ~ ~ ~').plain().gain(1.3)
reed: khaen.play('~ ~ ~ ~  5 43 2 ~  ~ ~ ~ ~  5 32 1 ~').style({ drone: false })
```
:::

## 其他用途

不只適用於另一條旋律。**旋律停頓的地方，也可以放低音、增加幾下鼓，或加入回聲。** 不確定要加入什麼時，先找出旋律停頓的位置。

## 聽力小測驗

```quiz
哪一段是**一問一答**？
A: setcpm(130/4)\nlai('yai', 'E')\nlute: phinelec.play('1 23 5 _  ~ ~ ~ ~').plain()\nreed: khaen.play('~ ~ ~ ~  5 43 2 ~').style({ drone: false })
B: setcpm(130/4)\nlai('yai', 'E')\nlute: phinelec.play('1 23 5 _  2 34 5 _').plain()\nreed: khaen.play('5 43 2 _  5 32 1 _').style({ drone: false })
= A。phin 停止後，khaen 從它最後的 `5` 繼續。B 的兩個樂器同時演奏。
```

## 本課重點

- 回應的方法：稍晚開始，從對方最後的音開始，在對方開始前停止，或只保留一個長音。
- 不加入和弦，也能讓聲音更厚實。
:::more 依善傳統的做法
一篇介紹寮國音樂的文章提到，兩位歌手會用詩句對唱，**每次回應之間，會隨著 khaen 的音樂跳舞**。演唱時由 khaen 伴奏，停頓時則以 khaen 為主角。這一課只採用後半部分：phin 停下來，khaen 才出現。

來源：[Catlin，Talking Reeds and Singing Voices](https://folklife-media.si.edu/docs/festival/program-book-articles/FESTBK1980_09.pdf)（Smithsonian，1980）
:::

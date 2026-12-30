# 2 · 在兩拍之間加入聲音

只有大鼓，聽三十秒就會覺得單調。加入新聲音最簡單的方法，是放在大鼓沒有響的位置。大鼓落在拍子上，所以**新的聲音放在兩拍之間**。

```morlam name=a bars=4
setcpm(120/4)
drum: kick.hit('X X X X').bank('tr909')
+ hat: hat.hit('~x ~x ~x ~x').bank('tr909')
```

`hat` 是一對夾在一起的小鈸，聲音短促明亮，正好位於兩拍的正中間。

大鼓低，hat 高，兩者交替：咚、嚓、咚、嚓。從 0 開始第 5 課的 ching 也打在這個位置，**泰國的小鈸和 techno 的 hat，正好落在相同的時間。**

## 第二、四拍加入小鼓

```morlam name=b bars=4
setcpm(120/4)
drum: kick.hit('X X X X').bank('tr909')
hat: hat.hit('~x ~x ~x ~x').bank('tr909')
+ snap: snare.hit('~ X ~ X').bank('tr909')
```

`snare` 是小鼓，打在第二拍和第四拍。演唱會上觀眾拍手，通常也落在這兩拍。

四下大鼓完全相同，加入小鼓之後，就形成「咚、**啪**、咚、**啪**」，能夠分辨第一、三拍和第二、四拍。

snare 和第二、第四下大鼓同時響起，卻沒有被蓋住，因為大鼓很低，snare 高得多。只有**音高相近**的聲音才會互相遮蓋。

## 讓 hat 更密集

目前 hat 一拍打一下。把一拍分成四格，增加次數：

```morlam name=c bars=4
setcpm(120/4)
drum: kick.hit('X X X X').bank('tr909')
+ hat: hat.hit('x~XX x~Xx x~XX x~Xx').bank('tr909')
snap: snare.hit('~ X ~ X').bank('tr909')
```

四個字元代表一拍。以第一組 `x~XX` 為例：小聲、空、**大聲、大聲**。

每拍第一格的 `x` 其實和大鼓同時響，但是比 `X` 小聲。較大的聲音都在後半拍，所以聽起來仍與大鼓錯開。留空的 `~` 也很重要，如果全部填滿，就會變成這樣：

```morlam name=d bars=4
setcpm(120/4)
drum: kick.hit('X X X X').bank('tr909')
+ hat: hat.hit('xxxx xxxx xxxx xxxx').bank('tr909')
snap: snare.hit('~ X ~ X').bank('tr909')
```

四格都有聲音，音量也相同，聽起來比較吵，也缺少起伏。適合用在需要逐漸激烈的段落。平時先保留空格，之後才有增加的餘地。

## 三個樂器的分工

| 樂器 | 作用 |
|---|---|
| kick | 標示拍子的位置 |
| snare | 標示第二拍和第四拍 |
| hat | 決定激烈程度：越密集，越激烈 |

想提高激烈程度，**優先調整 hat**，大鼓盡量保持不變。

## 換你試試

1. 寫一組四格的 hat，重複四次。條件是每組至少有一個 `~`，較大的聲音放在後半拍。
2. 只改變最後一拍，讓小節的結尾有所不同：`x~XX x~Xx x~XX xxXX`。
3. 把 `hat` 換成 `ching`，`X` 和 `x` 換成 `o`，並刪除 `.bank('tr909')`，就成為鼓機與依善小鈸的組合。

:::more 參考寫法
每組是 `~xX~`：第一格留給大鼓，第三格最大聲，第四格留空。前三拍相同，只有最後一拍變化。

```morlam name=ans bars=4
setcpm(120/4)
drum: kick.hit('X X X X').bank('tr909')
hat: hat.hit('~xX~ ~xX~ ~xX~ ~xXX').bank('tr909')
snap: snare.hit('~ X ~ X').bank('tr909')
```
:::

## 其他用途

旋律簡單、一拍一個音時，hat 可以密集一些。旋律的音較多時，hat 使用 `~x ~x ~x ~x` 即可。

把速度改成 80，同一組 hat 聽起來會接近 hip-hop。

## 聽力小測驗

```quiz
兩組 hat 的密度相同。哪一組較大的聲音在**後半拍**？
A: setcpm(120/4)\ndrum: kick.hit('X X X X').bank('tr909')\nhat: hat.hit('X~~x X~~x X~~x X~~x').bank('tr909')
B: setcpm(120/4)\ndrum: kick.hit('X X X X').bank('tr909')\nhat: hat.hit('x~X~ x~X~ x~X~ x~X~').bank('tr909')
= B。較大的 hat 落在兩下大鼓的正中間。A 較大的 hat 則和大鼓同時響。
```

## 本課重點

- 新的聲音，優先放在其他樂器沒有響的位置。
- kick 標示拍子，snare 打第二、四拍，hat 決定激烈程度。

:::more 給熟悉 Strudel 的人
`hat.hit('x~XX x~Xx')` 大約等於 `s("[hh ~ hh hh]*4")` 再加上 `gain`。Morlam 的一組代表一拍，不會把整小節平分。`.bank('tr909')` 的用法與 Strudel 相同。
:::
:::more 關於大鼓與 hat 的研究
挪威奧斯陸大學的 Hans T. Zeiner-Henriksen 研究了「咚、嚓」的交替節奏。他指出，大鼓在拍子上、hat 在兩拍之間，兩者輪流會帶動身體持續上下移動，例如點頭或上半身彈起。大鼓對應往下，hat 對應往上。

來源：[An analysis of a dance music groove](https://futurelearn.com/info/courses/music-moves/0/steps/12708)、[他的論文第 6 章](https://uio.no/studier/emner/hf/imv/MUS2006/v14/litteratur/htzh-ch6.pdf)，第 161 到 163 頁
:::

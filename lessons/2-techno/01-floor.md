# 1 · 每一拍都一樣的大鼓

Techno 是適合長時間跳舞的音樂。DJ 會把歌曲一首接一首地銜接，中間不停頓，可以持續好幾個小時。因此鼓必須簡單，讓人不必思考就知道何時踏步。

先聽這個部分會完成的一段作品，第 11 課會詳細介紹整首歌的編排：

```listen from=11-subtract-b
第 11 課的成果：Vanished cover
```

《Vanished》是其他音樂人的作品。這裡播放的是只有樂器的 cover，用來學習編排。

## 四拍都打，音量相同

```morlam name=a bars=4
setcpm(120/4)
drum: kick.hit('X X X X').bank('tr909')
```

`.bank( )` 用來選擇鼓組的音色。`tr909` 模擬早期 techno 常用的一款鼓機。Morlam 預設也使用這一套，所以省略時聽不出差別；改成 `tr808` 就能聽出不同。

從 0 開始的第 3 課提到，重音能標示第一拍。這裡卻沒有重音，四下完全相同。為什麼？

因為每一拍都有相同的大鼓，隨時都能加入跳舞，不必等待第一拍。即使跳上幾個小時，也不會跟丟。

| | 行進的鼓（廟會第 1 課） | Techno 的鼓 |
|---|---|---|
| 每一拍 | 高低交替 | 完全相同 |
| 能聽出 | 第一步的位置 | 每一步都有大鼓 |
| 適合 | 列隊前進 | 在原地長時間跳舞 |

四拍都有大鼓的節奏，英文稱為 **four on the floor**。

## 選擇速度

把 `120` 改成其他數字，跟著踏步感受差別：

| 速度 | 感受 |
|---|---|
| 100 | 緩慢搖擺 |
| 120 | 快步行走 |
| 135 | 持續跳動 |
| 150 | 相當激烈 |

Techno 的速度大多在 120 到 150 之間，也有例外，第 18 課開頭的歌只有 111。這裡先使用 120。

## 拿掉兩拍大鼓

大鼓持續出現，很快就不再引人注意。因此**拿掉**的時候特別明顯：

```morlam name=b bars=4
setcpm(120/4)
drum: kick.hit('X X X X  X X X X  X X X X  X X ~ ~').bank('tr909')
```

最後兩拍沒有大鼓。到了下一輪的第一拍，大鼓聽起來更重，實際上音量和之前完全相同。

先拿掉，再放回來，是 techno 經常使用的手法。

## 換你試試

1. 把空兩拍改成空一拍或空四拍。哪一種最讓人期待大鼓回來？
2. 把留空的位置移到第二小節。和放在最後相比，有什麼不同？
3. 把最後一拍改成 `xx`，變成兩下較快的鼓聲：`X X X xx`。聽起來像在提示即將重新開始。

## 聽力小測驗

```quiz
哪一個是 **four on the floor**？
A: setcpm(120/4)\ndrum: kick.hit('X X X X').bank('tr909')\nhat: hat.hit('~x ~x ~x ~x').bank('tr909')
B: setcpm(120/4)\ndrum: kick.hit('X ~ ~ X').bank('tr909')\nhat: hat.hit('~x ~x ~x ~x').bank('tr909')
= A。每一拍都有大鼓。B 的第二、三拍是空的。
```

## 本課重點

- 每一拍都打大鼓，音量相同，稱為 four on the floor。
- 大鼓短暫消失再回來，聽起來會更重。

:::more 關於大鼓的研究
研究 techno 節奏的學者 Mark Butler 指出，大鼓在這種音樂中扮演穩定的角色，其他聲音則在上面製造模糊和變化。因此大鼓越簡單，其他樂器就能越複雜。

來源：[Butler，Turning the Beat Around](https://mtosmt.org/issues/mto.01.7.6/mto.01.7.6.butler.html)
:::
:::more Techno 的起源
Techno 是由底特律的非裔美國人創造的電子舞曲，使用鼓機、合成器和取樣機。起始時間有不同的說法：卡內基音樂廳的非裔美國音樂年表從 1970 年代中期談起，當時稱為 progressive music；許多資料則從 1980 年代前半談起。兩種說法都認為速度大多在 120 到 150 之間。

早期常用的鼓機是 Roland 的 TR-808 和 TR-909。「909 是 techno 的代表音色」這個說法，目前只在一般介紹文章中找到，沒有研究佐證，僅供參考。

來源：[Carnegie Hall，Timeline of African American Music：Detroit Techno](https://timeline.carnegiehall.org/genres/detroit-techno)、[Wikipedia：Techno](https://en.wikipedia.org/wiki/Techno)
:::

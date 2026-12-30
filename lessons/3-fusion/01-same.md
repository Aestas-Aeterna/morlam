# 1 · 從共同點開始

廟會的鼓來自依善，techno 來自底特律，兩地相距很遠。不過把兩種音樂疊在一起，就能發現一些共同點。

這個部分延續**廟會舞曲**和 **Techno**，會直接使用前面教過的內容。尚未學過的話，建議先完成兩邊的第一首歌：[走到河邊](course-1-morlam.html#08-river)、[末班車](course-2-techno.html#10-train)。

先聽這個部分的成果：

```listen from=12-song-a
第 12 課的成果：Fon Sai Jai cover
```

## 小鈸和 hat

這是 techno 的節奏：

```morlam name=a bars=2
setcpm(130/4)
drum: kick.hit('X X X X').bank('tr909')
hat: hat.hit('~x ~x ~x ~x').bank('tr909')
```

這是依善長鼓隊小鈸的打法，這裡用 ching 演奏，並搭配相同的大鼓：

```morlam name=b bars=2
setcpm(130/4)
drum: kick.hit('X X X X').bank('tr909')
+ bell: ching.hit('xo xo xo xo')
```

對照節奏圖，ching 放開的那一下（空心的方塊），與 hat **落在完全相同的位置**，也就是兩拍的正中間。

因此把 hat 換成 ching，不必修改大鼓的節奏，兩拍之間仍然有一個高音。

## 先找共同點，再加入差異

融合兩種音樂時，常見的做法是直接結合兩邊最有特色的聲音，結果往往像兩首歌同時播放。

從共同點開始比較容易。先列出兩邊**功能相同**的樂器：

| 功能 | 廟會 | Techno |
|---|---|---|
| 兩拍之間的高音 | ching | hat |
| 行走的節奏 | klong | |
| 每一拍都打的大鼓 | | kick |
| 持續的長音 | khaen 的 drone | pad |
| 反覆出現的短句 | phin | hook |
| 營造熱鬧的方式 | 持續加入樂器 | 先拿掉，再放回來 |

其中兩格是空的。Techno 沒有行走的節奏，廟會沒有每拍都打的大鼓，因此可以**用一邊的特色補足另一邊**。

## 為 techno 加入長鼓

```morlam name=c bars=4
setcpm(130/4)
drum: kick.hit('X X X X').bank('tr909')
bell: ching.hit('xo xo xo xo').gain(.7)
+ walk: klong.hit('x~~~ t~x~ t~x~ t~x~')
```

聽起來有點擁擠。長鼓低音的 `x` 和大鼓的頻率一樣低：第一拍兩者同時響起，後面三拍又填滿兩下大鼓的中間，低頻完全沒有空隙。這是 Techno 第 3 課介紹過的問題，可以用相同的方法解決：**錯開音高**。

```morlam name=d bars=4
setcpm(130/4)
drum: kick.hit('X X X X').bank('tr909')
bell: ching.hit('xo xo xo xo').gain(.7)
+ walk: klong.hit('x~~~ t~x~ t~x~ t~x~').hpf(260)
```

`.hpf(260)` 減少長鼓的低頻，把低頻留給大鼓。長鼓行走的節奏仍然聽得到。

**功能相同的聲音，保留一個即可。** 這裡的大鼓和長鼓都有低音，所以只保留大鼓的低音。長鼓並沒有刪除，而是負責行走的節奏。

## 換你試試

1. 反過來嘗試：減少大鼓的低頻（`kick.hit('X X X X').hpf(200)`），並刪除長鼓的 `.hpf(260)`。聽起來更像廟會，還是更像 techno？
2. 速度改成 100，再改成 150。哪一個比較不自然？
3. 選擇兩種喜歡的音樂，製作相同的表格。哪一格是空的？

## 本課重點

- 融合兩種音樂時，先找共同點。
- 功能相同的樂器，保留一個即可。

:::more 為什麼選擇 130
根據測量，現代 lam sing（使用電子鼓和電吉他伴奏的快速 morlam）的速度約為 133 到 136，techno 大多是 120 到 150。130 對兩種音樂都很自然。

依善長鼓隊使用一種小鈸（ฉาบเล็ก）。在節奏譜裡，它放開的那一下落在兩拍之間。改用 ching 演奏這個打法，是本課程的編排。「小鈸和 hat 的功能相同」是本課程的解讀，並非研究結論。

「兩地相距很遠」指的是傳統小鈸和早期的 techno，目前沒有找到兩者互相影響的資料；今日的 morlam 樂團當然都接觸過電子音樂。

來源：[依善樂團的打擊樂器（泰文 PDF）](https://media.bpi.ac.th/admin/attach/w2/f20180927174205_YV5j3ZiXgV.pdf)，第 6、9 頁；[Carnegie Hall，Timeline of African American Music：Detroit Techno](https://timeline.carnegiehall.org/genres/detroit-techno)
:::

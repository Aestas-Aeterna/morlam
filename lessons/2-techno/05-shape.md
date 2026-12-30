# 5 · 聲音的開始與消失

上一課的 pad 使用 `strings`，寫多長就響多長。和撥弦的音色比較看看，兩者的音和長度都相同：

```morlam name=a bars=2
setcpm(120/4)
one: pluck.play('d5 _ _ _')
```

```morlam name=b bars=2
setcpm(120/4)
+ one: strings.play('d5 _ _ _')
```

`pluck` 響起後立刻開始變小。`strings` 則逐漸變大，並持續到寫好的長度。

兩者都是**合成器**（synthesizer），以電子方式發聲。真正的琴弦撥動後會逐漸停止振動；電子聲音沒有這項限制，所以變大和消失的時間**都能自由設定**。

`pluck` 會逐漸變小，是刻意模仿真正的琴弦。

## `.attack( )`：變大所需的時間

把上一課的 pad 播放兩次：

```morlam name=c bars=4
setcpm(120/4)
+ pads: strings.play('[bb3,f4] _ _ _  [g3,d4] _ _ _  [eb3,bb3] _ _ _  [g3,d4] _ _ _').lpf(1200).attack(.005)
```

```morlam name=d bars=4
setcpm(120/4)
+ pads: strings.play('[bb3,f4] _ _ _  [g3,d4] _ _ _  [eb3,bb3] _ _ _  [g3,d4] _ _ _').lpf(1200).attack(.8)
```

第一次立刻出現，第二次用了 0.8 秒逐漸變大。`.attack( )` 就是**從安靜到最大聲所需的秒數**。

- **很短**，例如 `.005`：能清楚聽出從哪一拍開始。適合鼓、低音和旋律。
- **很長**，例如 `.8`：聽不出確切的開始時間。適合背景長音。

速度為 120 時，一拍是 0.5 秒。所以 `.attack(.8)` 的聲音到達最大音量時，那一拍早已結束，**不適合用來標示拍子**。

## `.release( )`：消失所需的時間

`.release( )` 設定音結束之後，**需要幾秒才會消失**。`< >` 裡的每個數字對應一小節，外側要加引號。下面四小節依序是 0.05、0.3、0.8、1.6 秒，逐漸變長：

```morlam name=e bars=4
setcpm(120/4)
+ pads: strings.play('[bb3,f4] _ ~ ~  [g3,d4] _ ~ ~  [eb3,bb3] _ ~ ~  [g3,d4] _ ~ ~').lpf(1200).attack(.1).release('<.05 .3 .8 1.6>')
```

每一小節的後兩拍都沒有寫音。第一小節立刻安靜，第四小節仍能聽到聲音逐漸變小。

| | 短 | 長 |
|---|---|---|
| `.attack( )` | 像敲擊 | 逐漸出現 |
| `.release( )` | 立刻停止，俐落 | 逐漸消失，銜接到下一個音 |

設定太長時，前一個和弦還沒消失，下一個和弦就已出現，兩者重疊會變得模糊。這時請縮短 `.release( )`。

`pluck` 這類會自動變小的樂器，還沒到寫好的長度就幾乎聽不見，所以調整 `.release( )` 的效果不明顯。想延長聲音，可以使用 `.decay(.8)`，讓聲音用 0.8 秒變小。

## 綜合運用：低音短，pad 長

```morlam name=f bars=8
setcpm(120/4)
function octaves(low, high) {
  return (low + high + ' ').repeat(4) + ' '
}
drum: kick.hit('X X X X').bank('tr909').duck()
+ bass: sawbass.play(octaves('bb1', 'bb2') + octaves('g1', 'g2') + octaves('eb1', 'eb2') + octaves('g1', 'g2')).lpf(260).release(.05)
+ pads: strings.play('[bb3,f4] _ _ _  [g3,d4] _ _ _  [eb3,bb3] _ _ _  [g3,d4] _ _ _').lpf(1200).attack(.8).release(.6).gain(.5)
```

低音的開頭清楚，結束也很俐落，所以能標示拍子。Pad 逐漸出現、逐漸消失，不會搶走注意力。兩者同時響起，仍然各自分明。

## 不同樂器的設定

| 樂器 | `.attack( )` | `.release( )` |
|---|---|---|
| 低音 | 短 | 短，把時間留給大鼓 |
| pad、長和弦 | 長 | 先試 0.5 秒，換和弦時不會中斷，也不會和下一個和弦重疊太久。覺得模糊時再縮短 |
| 主旋律（下一課） | 短 | 取決於是否要銜接到下一個音 |
| 搭配 `.duck()` 的長音 | 皆可 | 較長，音量起伏才明顯 |

## 換你試試

1. 在上面那一格的 `bass` 後面加上 `.attack(.2)`。還聽得出拍子嗎？
2. 對鼓使用同樣的設定：`kick.hit('X X X X').attack(.2)`。
3. 選一個喜歡的樂器，只調整這兩個數字，直到完全認不出原來的音色。

## 聽力小測驗

```quiz
哪一個的聲音**逐漸變大**？
A: setcpm(120/4)\npads: strings.play('[g3,d4] _ _ _  [eb3,bb3] _ _ _').attack(1)
B: setcpm(120/4)\npads: strings.play('[g3,d4] _ _ _  [eb3,bb3] _ _ _').attack(.005)
= A，用了一秒才變大。B 一開始就是最大聲。
```

## 本課重點

- **合成器**：以電子方式發聲的樂器，變大和消失的時間都能自由設定。
- `.attack( )`：變大所需的秒數。`.release( )`：消失所需的秒數。
- 標示拍子的聲音要短，背景的聲音可以長。

:::more 聲音開頭的重要性
2019 年的一項實驗拿掉樂器聲音的不同部分，請受試者辨認樂器。只聽中段、沒有開頭時，答對率下降約四分之一。作者指出，重要的不只是最前面的「喀」一聲，還包括聲音逐漸成形的過程。另有一個著名的示範：把鋼琴錄音中的每個音倒著播放，音高完全不變，聽起來卻更像風琴。

四個數值合稱 envelope（包絡）：attack（開始）、decay（下降）、sustain（維持的音量）、release（消失）。Strudel 四項都有，寫法相同。

來源：[Siedenburg 2019](https://zenodo.org/records/3860853)、[倒著放的鋼琴（ASA 示範）](https://ccrma.stanford.edu/%7Emalcolm/correlograms/text/54%20Effect%20Of%20Tone%20Envelope%20On%20Timbre.html)
:::

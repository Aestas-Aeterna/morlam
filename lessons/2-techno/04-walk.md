# 4 · 更換低音，改變旋律的感覺

低音一直停在 `g`，聽久了略顯單調。這一課讓低音每小節換一個音。先做一個實驗。

旋律只有**一個音**，從頭到尾都是 `d5`，只有低音在變化：

```morlam name=a bars=8
setcpm(120/4)
function octaves(low, high) {
  return (low + high + ' ').repeat(4) + ' '
}
+ bass: sawbass.play(octaves('bb1', 'bb2') + octaves('g1', 'g2') + octaves('eb1', 'eb2') + octaves('g1', 'g2')).lpf(260)
+ tune: hollow.play('d5 _ d5 _').lpf(1200).gain(.8)
```

（半音是鋼琴上相鄰兩個鍵的距離，包括黑鍵。`bb1` 的第二個 b 代表降低半音，所以 `bb` 是 b 降低半音，`eb` 是 e 降低半音。）

`hollow` 是音色圓潤的合成器，負責演奏旋律。

`d5` 始終不變，每一小節的感覺卻不同。低音是 `bb` 時比較亮；是 `g` 時比較空曠，明暗中性；是 `eb` 時像還沒結束，在等待下一個音。

## 變化的原因

因為同時聽到低音和 `d` 兩個音。低音改變之後，兩個音的距離隨之改變，聽感也就不同。這和從 0 開始第 13 課的「兩個音同時響」是相同的原理，只是現在一個很低，一個很高。

因此製作 techno 時，不必不斷寫新的旋律。讓旋律重複，**只更換低音**，每一小節就會有變化。

## 四個音的排列

四小節，三個不同的音：

> bb → g → eb → g

`g` 出現兩次，最後也停在 `g`，沒有回到開頭的 `bb`。所以聽起來始終沒有結束，適合不斷重複，正好符合舞曲的需要。

想要有結束的感覺，可以改成 `g → eb → f → bb`：

```morlam name=b bars=8
setcpm(120/4)
function octaves(low, high) {
  return (low + high + ' ').repeat(4) + ' '
}
+ bass: sawbass.play(octaves('g1', 'g2') + octaves('eb1', 'eb2') + octaves('f1', 'f2') + octaves('bb1', 'bb2')).lpf(260)
tune: hollow.play('d5 _ d5 _').lpf(1200).gain(.8)
```

這幾個音的主音是 `bb`，停在主音最有結束感（[從 0 開始第 9 課](course-0-trunk.html#09-home)）。所以每四小節走到 `bb` 時，都像唱完一段。這種排列適合放在歌曲的最後，如果反覆播放，就會不斷出現結束的感覺。

## 加入輕柔的長音

低音只有一個音。再加入音量很小的長音，每一小節的變化會更清楚：

```morlam name=c bars=8
setcpm(120/4)
function octaves(low, high) {
  return (low + high + ' ').repeat(4) + ' '
}
drum: kick.hit('X X X X').bank('tr909').duck()
bass: sawbass.play(octaves('bb1', 'bb2') + octaves('g1', 'g2') + octaves('eb1', 'eb2') + octaves('g1', 'g2')).lpf(260)
+ pads: strings.play('[bb3,f4] _ _ _  [g3,d4] _ _ _  [eb3,bb3] _ _ _  [g3,d4] _ _ _').lpf(1200).gain(.3)
```

`[ ]` 裡以逗號分隔的兩個音會同時響起。三個音的和弦有明暗之分（從 0 開始第 13 課），這裡刻意**只使用兩個音**，例如 `[bb3,f4]`，明暗保持中性，交由旋律決定。

這種作為背景的長音稱為 **pad**。`.gain(.3)` 的音量就已足夠，往往在拿掉之後才會察覺它的存在。如何讓 pad 逐漸出現和消失，請看[下一課](#05-shape)。

## 換你試試

1. 把低音的順序換成 `g eb bb f`，旋律保持不變。
2. 前三小節使用同一個音，最後一小節才更換。
3. 把旋律的 `d5` 換成 `g5`，再聽一次。

選擇低音有一個簡單的方法：**使用旋律中出現過的音**。例如旋律裡有 `d`、`g`、`bb`，就先試這三個音。想增加一點意外感，再加入一個旋律沒有的音，例如本課的 `eb`。

## 其他用途

任何反覆出現的素材，都能透過更換低音產生變化，例如一句人聲或四個音的旋律。如果低音的節奏已經很密集，更換的速度就放慢，改為每兩小節換一次。

## 聽力小測驗

```quiz
兩段旋律都只有一個音。哪一個的低音**每小節換一個音**？
A: setcpm(120/4)\nbass: sawbass.play('bb1bb2 bb1bb2 bb1bb2 bb1bb2  g1g2 g1g2 g1g2 g1g2  eb1eb2 eb1eb2 eb1eb2 eb1eb2  g1g2 g1g2 g1g2 g1g2').lpf(600)\ntune: hollow.play('d5 _ _ _').lpf(1200)
B: setcpm(120/4)\nbass: sawbass.play('g1g2 g1g2  g1g2 g1g2').lpf(600)\ntune: hollow.play('d5 _ _ _').lpf(1200)
= A。低音是 `bb`、`g`、`eb`、`g`。B 始終都是 `g`。
```

## 本課重點

- 更換低音，同一段旋律的感覺就會改變。
- 旋律可以重複，只更換低音。
- **pad** 是背景長音，使用兩個音和很小的音量即可。

:::more 樂理中的說法
同樣是 `d`，和 `bb` 相距四個半音，和 `g` 相距七個，和 `eb` 相距十一個（樂理上稱為大三度、純五度、大七度）。距離不同，聽感就不同。文中的「亮、空曠、還沒結束」屬於主觀形容，每個人的感受可能不同。

流行音樂中常見不斷循環、家不明確的和弦。有學者研究過這類循環，發現同一組和弦可以聽成兩個不同的家，通常由旋律決定。

來源：[Music Theory Online，Axis progressions](https://mtosmt.org/ojs/index.php/mto/article/view/308/110)
:::

# 10 · 樂器的左右與遠近

[「從 0 開始」第 17 課](course-0-trunk.html#17-front)用音量決定主角。之後又介紹了三種方法：

| 寫法 | 控制的項目 | 對應課程 |
|---|---|---|
| `.lpf( )` | 明亮的突出，偏暗的像背景 | [Techno 8](course-2-techno.html#08-light) |
| `.pan( )` | 左邊或右邊 | [廟會 7](course-1-morlam.html#07-sides) |
| `.outdoor( )`、`.indoor( )` | 距離的遠近 | [廟會 9](course-1-morlam.html#09-outside)、[Techno 16](course-2-techno.html#16-inside) |

這一課結合使用這些方法。先聽《夜裡的田》，所有樂器都在正中間，距離也相同：

```morlam name=a bars=4
setcpm(84/4)
lai('yai')
sky: cosmos.play('[1,4] _ _ _  [5-,3] _ _ _  [2,5] _ _ _  [1,4] _ _ _').haze().gain(.6)
drops: droplet.play('14 54  35 25  25 45  14 21').clip(2).gain(.6)
tune: phin.play('1 _ 3 4  5 _ _ ~  4 _ 3 2  1 _ _ ~').gain(1.3)
drum: klong.hit('X ~ x~x ~').gain(.8)
bell: ching.hit('~o ~o ~o ~o').gain(.7)
```

每個樂器都聽得到，卻全部擠在一起。接著把它們分開：

```morlam name=b bars=4
setcpm(84/4)
lai('yai')
+ sky: cosmos.play('[1,4] _ _ _  [5-,3] _ _ _  [2,5] _ _ _  [1,4] _ _ _').haze().gain(.5).outdoor(150)
+ drops: droplet.play('14 54  35 25  25 45  14 21').clip(2).gain(.5).pan(.75).outdoor(30)
tune: phin.play('1 _ 3 4  5 _ _ ~  4 _ 3 2  1 _ _ ~').gain(1.3)
drum: klong.hit('X ~ x~x ~').gain(.8)
+ bell: ching.hit('~o ~o ~o ~o').gain(.6).pan(.25).outdoor(30)
```

phin 和鼓沒有修改，聽起來卻比較近。**因為其他樂器變遠，音量也稍微降低，相比之下就顯得靠近。** 只想比較遠近的差別，可以把 `.gain( )` 改回與上面相同。

## 安排的順序

依序決定四件事：

1. **哪一個是主角？** 放在最近的位置，不加任何設定，只選一個。
2. **哪些樂器負責打拍子？** 同樣要靠近。鼓放遠之後，每一下的開頭會變得柔和，拍子就不清楚。
3. **哪些是背景？** 放在遠處，例如 pad、drone、和弦。
4. **其餘的樂器**放在中等距離，大約 20 到 30 公尺，再用 `.pan( )` 分配到左右兩側。

放遠並不會自動降低音量，所以背景還需要用 `.gain( )` 調小。

## 同一段落使用同一種空間

如果 phin 在小房間、鼓在大倉庫、khaen 在田野，同時響起會很混亂，無法判斷身處何處。

因此**一個段落只選擇一種空間**：全部室內，或全部室外，只調整距離。需要改變時，在段落轉換時一起更換：

```morlam name=c bars=8
setcpm(84/4)
lai('yai')
function tune() {
  return phin.play('1 _ 3 4  5 _ _ ~  4 _ 3 2  1 _ _ ~').gain(1.3)
}
function drum() {
  return klong.hit('X ~ x~x ~').gain(.8)
}
function sky() {
  return cosmos.play('[1,4] _ _ _  [5-,3] _ _ _  [2,5] _ _ _  [1,4] _ _ _').haze().gain(.5)
}
song(
+   section('inside', 4, stack(tune(), drum()).indoor(3), sky().indoor(14)),
+   section('outside', 4, stack(tune(), drum()).outdoor(3), sky().outdoor(150)),
)
```

第五小節的殘響消失，背景變得很遠。旋律完全沒有改變，聽起來卻像從屋內走到戶外。

## 整個段落一起走遠

想讓結尾像隊伍逐漸走遠，可以用 `stack( )` 包住這個段落的樂器，再一起降低音量、增加距離。把上面那一格的 `outside` 換成這一行即可：

```text
section('leaving', 4, stack(tune(), drum()).gain('<1 .7 .4 .2>').outdoor('<8 25 60 120>')),
```

共四小節，每一小節都比前一小節更小聲，也更遠。

## 換你試試

1. 更換主角。拿掉 `drops` 的 `.outdoor(30)` 和 `.pan(.75)`，為 phin 加上 `.outdoor(100)`，並降低音量。
2. 把所有樂器都放到 100 公尺處。沒有近處的聲音可以比較，還聽得出距離嗎？
3. 使用[雨後的公路](#05-road)，只加入遠近，其他都不修改。`rest stop` 適合室內還是室外？

## 聽力小測驗

```quiz
哪一段**有近有遠**？（建議使用耳機）
A: setcpm(84/4)\nlai('yai')\nsky: cosmos.play('[1,4] _ _ _  [2,5] _ _ _').haze().gain(.5)\ntune: phin.play('1 _ 3 4  5 _ 4 _')
B: setcpm(84/4)\nlai('yai')\nsky: cosmos.play('[1,4] _ _ _  [2,5] _ _ _').haze().gain(.5).outdoor(200)\ntune: phin.play('1 _ 3 4  5 _ 4 _')
= B。背景在 200 公尺外，phin 就在面前。
```

## 本課重點

- 有遠處的聲音作為對照，才能感受到靠近。
- 一個段落只使用一種空間，只調整距離；需要更換時，在段落轉換時一起更換。
- 主角和打拍子的樂器要近，背景可以遠。

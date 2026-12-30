# 2 · 相同的旋律，不同的鼓

先寫一條具有依善風格的旋律，共四小節：

```morlam name=a bars=4
setcpm(130/4)
+ lai('yai', 'E')
+ home: khaen.drone().gain(.6)
+ tune: phinelec.play('2_ 21 2_ 34  5_ 43 3 _  4_ 54 3_ 23  1 _ _ ~').plain()
```

`phinelec` 是電 phin，許多現代 morlam 樂團都使用這種樂器。

`lai('yai')` 的主音是 A，五個音是 A C D E G。`lai('yai', 'E')` 會移動全部五個音，**主音從 A 換成 E**，變成 E G A B D。數字不必修改，整條旋律一起升高或降低。（原理與「從 0 開始」第 14 課的 `yai` 換成 `noi` 相同：全部一起移動，明暗不變。換成 `sutsanaen` 才會變得明亮。）需要配合歌手的音域時，更換 `'E'` 這個字母即可。

`2_ 21` 的 `2_`，表示一個音占滿一拍的兩格，長度和 `2` 相同，只是排列比較整齊。

## 緩慢的鼓

```morlam name=b bars=4
setcpm(130/4)
lai('yai', 'E')
+ function slowDrums() {
+   return stack(
+     kick.hit('X x ~ x~x~').bank('tr909'),
+     snare.hit('~ ~ X ~').bank('tr909').gain(.7),
+   )
+ }
+ drums: slowDrums()
tune: phinelec.play('2_ 21 2_ 34  5_ 43 3 _  4_ 54 3_ 23  1 _ _ ~').plain()
```

snare 每小節只有一下，落在第三拍。聽起來適合緩慢搖擺，彷彿速度只有 65。

## 快速的鼓

```morlam name=c bars=4
setcpm(130/4)
lai('yai', 'E')
+ function fastDrums() {
+   return stack(
+     kick.hit('X X X X').bank('hard').gain(1.4),
+     clap.hit('~ X ~ X').bank('hard').gain(.8),
+     hat.hit('~x ~x ~x ~x').bank('hard').gain(.5),
+   )
+ }
+ drums: fastDrums()
tune: phinelec.play('2_ 21 2_ 34  5_ 43 3 _  4_ 54 3_ 23  1 _ _ ~').plain()
```

速度仍然是 130，旋律也完全沒有改變，聽起來卻快了一倍。

## 為什麼聽起來快了一倍

對快慢的感受，主要取決於**拍手或 snare 出現的頻率**。每小節一次，感覺較慢；每小節兩次，感覺就快一倍。

第一種鼓稱為 **half-time**（半速），在融合兩種音樂時非常實用：

- 緩慢的鼓下數較少，空隙較多，旋律裡的細節更清楚。
- 快速的鼓適合跳舞。
- 兩種鼓可以隨時切換，**旋律不必停止，速度也不必修改**。

```morlam name=d bars=8
setcpm(130/4)
lai('yai', 'E')
function slowDrums() {
  return stack(kick.hit('X x ~ x~x~').bank('tr909'), snare.hit('~ ~ X ~').bank('tr909').gain(.7))
}
function fastDrums() {
  return stack(kick.hit('X X X X').bank('hard').gain(1.4), clap.hit('~ X ~ X').bank('hard').gain(.8), hat.hit('~x ~x ~x ~x').bank('hard').gain(.5))
}
function tune() {
  return phinelec.play('2_ 21 2_ 34  5_ 43 3 _  4_ 54 3_ 23  1 _ _ ~').plain()
}
+ song(
+   section('slow floor', 4, tune(), slowDrums()),
+   section('fast floor', 4, tune(), fastDrums()),
+ )
```

第五小節換了鼓，旋律照常繼續，卻立刻變得適合跳舞。

## 換你試試

1. 順序對調，先快再慢。這種安排適合放在歌曲的哪個位置？
2. 在兩種鼓之間加入第三種：大鼓四下，snare 仍然只在第三拍。
3. 使用「從 0 開始」的旋律 `1 23 5 _  3 23 2 ~`，分別搭配兩種鼓。哪一種比較適合？

## 聽力小測驗

```quiz
兩段的速度都是 130。哪一段聽起來**比較慢**？
A: setcpm(130/4)\nlow: kick.hit('X x ~ x~x~').bank('tr909')\nback: snare.hit('~ ~ X ~').bank('tr909')
B: setcpm(130/4)\nlow: kick.hit('X X X X').bank('tr909')\nback: snare.hit('~ X ~ X').bank('tr909')
= A。snare 每小節只有一下。
```

## 本課重點

- 拍手或 snare 出現的頻率，決定聽起來的快慢。
- `lai('yai', 'E')`：更換主音的高度，數字不必修改。

:::more 兩種鼓的來源
緩慢的鼓來自 Fon Sai Jai 公開的 30 秒試聽片段：速度 130，大鼓在第 1、2、4 拍和第 4 拍的後半，snare 在第三拍。快速的鼓由本課程加入，原曲的 30 秒試聽中並未出現。
:::
:::more 樂理教材對 half-time 的說明
教材指出，half-time 就是拍手的頻率減半：通常落在第二和第四拍，half-time 每小節只有一下，落在第三拍。例子是 Phil Collins 的 Take Me Home：歌曲速度是 119，但是拍手的間隔很長，只聽拍手會以為速度是 60。

研究流行音樂節奏的學者 Trevor de Clercq 也指出，half-time 是每小節的大鼓和小鼓都減少一半，**聽起來變慢，小節的長度卻沒有改變**。因此旋律可以持續演唱，不必停止。

來源：[Open Music Theory：Drumbeats](https://viva.pressbooks.pub/openmusictheory/chapter/drumbeats/)、[de Clercq 2016，Measuring a Measure](https://mtosmt.org/issues/mto.16.22.3/mto.16.22.3.declercq.php)
:::

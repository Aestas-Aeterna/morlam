# 19 · 一首歌的結構

目前的音樂會不斷重複。完整的歌需要**開始、推進、收斂和結束**。

不必寫新的內容，只要決定**每個樂器在哪幾小節出現**。

```morlam name=a bars=20 grid=off
setcpm(110/4)
lai('yai')

function tune() {
  return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~').gain(1.3)
}
function beat() {
  return stack(kick.hit('X x x x'), clap.hit('~ x ~ x'), ching.hit('~o ~o ~o ~o').gain(.6))
}
function home() {
  return khaen.drone().gain(.5)
}
function deep() {
  return haisong.play('1~ ~ 1~ 1~')
}
function slow() {
  return so.follow(tune(), 'beat').gain(.5)
}

+ song(
+   section('hello', 4, home(), tune()),
+   section('dance', 4, home(), tune(), beat(), deep()),
+   section('breath', 4, home(), slow()),
+   section('everyone', 8, home(), tune(), slow(), beat(), deep()),
+ )
```

`section('名字', 幾小節, 樂器, 樂器, …)` 代表一個**段落**，`song( )` 則把各個段落依序接起來。

## 四個段落的組成

| 段落 | 小節 | drone | 旋律 | 跟隨旋律的 so | 鼓 | 低音 |
|---|---|---|---|---|---|---|
| hello | 4 | ● | ● | | | |
| dance | 4 | ● | ● | | ● | ● |
| breath | 4 | ● | | ● | | |
| everyone | 8 | ● | ● | ● | ● | ● |

旋律從頭到尾都是同一條，`beat()` 也是同一組鼓。段落之間的差別，只在於哪些樂器出現。

## breath 的作用

`breath` 把鼓、低音和 phin 都拿掉四小節。`everyone` 只多了一個 so，鼓和低音與 `dance` 完全相同。這一段聽起來更有份量，主要是因為前面剛安靜過。

**想讓一段有份量，就讓前一段收斂。** 這稱為**對比**（contrast）。舞曲中大鼓和低音一起回來的那一刻稱為 drop，使用的正是這個方法。

## 換你試試

1. 刪除 `breath` 那一行，再聽 `everyone`。份量是否仍然相同？
2. 更換開場：在 `song(` 的下一行、`hello` 的上方，加入 `section('drums', 4, beat()),`。請保留最後的逗號。
3. 放入自己的旋律和鼓，用 `section( )` 排出四段。先用一句話描述，例如「開頭只有鼓，接著低音加入」，再寫成程式。
4. 調整小節數。舞曲大多採用 4、8、16，因為跳舞的人習慣這樣計算。
5. 加入結尾：在 `everyone` 的下一行寫上 `section('end', 4, khaen.drone()),`。只留下 drone 之後，聽起來像結束嗎？

:::more 參考寫法
先以鼓開場，再加入低音。`everyone` 之前，讓鼓和低音休息兩小節。

```morlam name=ans bars=18 grid=off
setcpm(110/4)
lai('yai')
function tune() {
  return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~').gain(1.3)
}
function beat() {
  return stack(kick.hit('X x x x'), clap.hit('~ x ~ x'), ching.hit('~o ~o ~o ~o').gain(.6))
}
function home() {
  return khaen.drone().gain(.5)
}
function deep() {
  return haisong.play('1~ ~ 1~ 1~')
}
song(
  section('drums', 4, beat()),
  section('low', 4, beat(), deep()),
  section('breath', 2, home()),
  section('everyone', 8, home(), tune(), beat(), deep()),
)
```
:::

## 本課重點

- `section( )` 和 `song( )`：把各個段落排成一首歌。
- **對比**：前面收斂，後面才有份量。

:::more 關於 drop 的研究
有一項實驗請 24 個人坐著聽四首包含 drop 的舞曲，同時測量皮膚的反應。drop 那一段的反應，比前面安靜和逐漸堆疊的段落都強。這些歌的共同做法，是突然拿掉低音和大鼓，之後再逐步放回來。

來源：[Solberg 與 Dibben 2019](https://eprints.whiterose.ac.uk/145911/1/Solberg%26Dibben2019.pdf)，第 379、381 頁
:::

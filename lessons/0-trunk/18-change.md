# 18 · 讓音樂自動變化

第 11 課介紹過**重複，再加上一點改變**。之前每一處改變都要逐字寫出來，這一課改為寫下一條規則，讓變化自動發生。

```morlam name=a bars=4
setcpm(110/4)
drum: kick.hit('X x x x')
+ bell: ching.hit('~o ~o ~o ~o').lastOf(4, 'fast')
```

圖中的最後一小節，小鈸變密了。這一小節並沒有另外寫，而是來自一條規則：

> 每 `4` 小節的**最後一次**，套用 `'fast'`（快一倍）。

## 為什麼放在最後一次

每四小節變化一次，聽的人就會察覺四小節為一組，也能預期下一組即將開始。第 7 課手動寫的過門（`x~xx x~xx x~xx xxxx`）有相同的作用，這次則由規則自動完成。

旋律也可以使用：

```morlam name=b bars=4
setcpm(110/4)
drum: kick.hit('X x x x')
home: khaen.drone().gain(.6)
+ tune: phin.play('1 23 5 _').lastOf(4, 'up')
```

這條旋律只有一小節。前三次相同，第四次升高一個八度。

## 可以使用的變化

| 名稱 | 效果 |
|---|---|
| `'fast'` | 快一倍 |
| `'ply'` | 每個音打兩下 |
| `'rev'` | 倒著演奏 |
| `'up'`、`'down'` | 升高、降低八度 |
| `'quiet'` | 音量減半 |
| `'rest'` | 休息 |
| `'trail'` | 後面加上輕微的回聲 |

## 用機率產生變化

另一種做法沒有固定的時間，每次都不一樣：

```morlam name=c bars=4
setcpm(110/4)
drum: kick.hit('X x x x')
+ wood: krap.hit('x~xx x~xx x~xx x~xx').sometimesBy(.3, 'rest')
```

每一下都有三成的機率不打，所以四小節各有細微的差異。

`.3` 代表三成。設為 `.1` 時幾乎每一下都會打，設為 `.8` 則只剩少數幾下。

## 如何選擇

- **固定的規則**適合旋律和過門，聽的人能預期第四次會有變化。
- **機率**適合音量較小的樂器，例如木板和 hat。很少有人會記住它們每一下的位置，但是每小節略有不同，就能避免機械式的重複感。
- **大鼓先保持固定。** 其他樂器變化時，需要穩定的大鼓指出拍子的位置。想讓大鼓消失，建議整段拿掉，下一課會介紹。

一首歌有一兩個樂器會變化就足夠了。

## 換你試試

1. 把 `'fast'` 換成 `'rest'`。最後一小節沒有小鈸，同樣能聽出四小節結束。
2. 把 `4` 換成 `2`，再換成 `8`。每兩小節變化一次，很快就會聽膩；每八小節才變化一次，則要等很久，圖上的四小節也看不到。
3. 對旋律使用機率：`.sometimesBy(.3, 'up')`。多聽幾遍，是否還唱得出原來的旋律？

:::more 參考寫法
三個樂器之中，只有兩個會變化。鼓保持不變，小鈸每四小節休息一小節，木板的每一下都有兩成的機率不打。

```morlam name=ans bars=4
setcpm(104/4)
drum: klong.hit('X ~ x~x ~')
bell: ching.hit('~o ~o ~o ~o').lastOf(4, 'rest')
wood: krap.hit('~x ~x ~x xx').sometimesBy(.2, 'rest')
```
:::

## 聽力小測驗

```quiz
至少聽滿四小節，也就是數四次「一二三四」。哪一個**每四小節**會變化一次？
A: setcpm(135/4)\ndrum: kick.hit('X x x x')\nbell: ching.hit('~o ~o ~o ~o').lastOf(4, 'fast')
B: setcpm(135/4)\ndrum: kick.hit('X x x x')\nbell: ching.hit('~o ~o ~o ~o')
= A。數到第四小節，小鈸會變密。B 始終相同。
```

## 本課重點

- `.lastOf(4, '…')`：每四次的最後一次產生變化，是最簡單的**變奏**（variation）。
- `.sometimesBy(.3, '…')`：有三成的機率產生變化。
- 有樂器變化，也要有樂器保持不變。

:::more 在 Strudel 中的寫法
`.lastOf( )` 和 `.sometimesBy( )` 的名稱和意義都與 Strudel 相同。差別在於 Strudel 需要寫一個小函式，例如 `.lastOf(4, x => x.fast(2))`，這種寫法在 Morlam 同樣適用。使用名稱只是比較好記。

來源：[Strudel：Conditional Modifiers](https://strudel.cc/learn/conditional-modifiers/)、[Random Modifiers](https://strudel.cc/learn/random-modifiers/)
:::

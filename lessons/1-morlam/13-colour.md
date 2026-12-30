# 13 · 五個音以外的音

前面的旋律都只使用五個音，第三首 toei 則多了**一個音**。先聽沒有這個音的版本：

```morlam name=a bars=2
setcpm(112/4)
bars: ponglang.play('g4a4 g4a4 a4g4 c4d4  e4 _a4 a4a4 a4a4').plain()
```

再聽加入之後的版本：

```morlam name=b bars=2
setcpm(112/4)
+ bars: ponglang.play('g4a4 g4b4 a4g4 c4d4  e4 _a4 b4a4 b4a4').plain()
```

`ponglang` 是把木條懸掛成一排、用槌子敲奏的樂器。兩個版本只差幾個音：第二個版本在部分位置把 `a` 換成 `b`。`b` 不屬於 lai yai 的五個音，所以一出現就能察覺。（傳統的 ponglang 只有五個音，後來有些多了 `f`。在本課程參考的[教材](https://media.bpi.ac.th/admin/attach/w2/f20190824222823_KZifFVn2uz.pdf)中，第 5 頁的樂器圖沒有 `b`，第 19 頁這首歌的樂譜則有 `b`。）

## 如何寫五個音以外的音

數字 `1` 到 `5` 只能表示這一組的五個音。其他音沒有編號，需要使用**音名**：英文字母加上八度的編號。

| 數字 | 1 | （沒有編號） | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| lai yai | a4 | **b4** | c5 | d5 | e5 | g5 |

`a4` 比 `a3` 高一個八度。順序是 c d e f g a b，接著是下一個八度的 c，所以 `b4` 的上一個音就是 `c5`。

## 為什麼不會像彈錯

觀察它出現的位置：`b4a4 b4a4`。每次都很短，並且立刻回到相鄰的 `a`。

`a` 是這首歌的家，也是持續聽到的音。`b` 只短暫出現就回到 `a`，所以聽起來像裝飾，不像彈錯。

**使用五個音以外的音時，要短，並且立刻走回相鄰的音。** 如果停留在上面會怎樣？

```morlam name=c bars=2
setcpm(112/4)
home: khaen.drone()
bars: ponglang.play('g4a4 c5a4 g4 a4  b4 _ _ _').plain()
```

旋律停在 `b4`，沒有走回 `a`，聽起來還沒結束，像在等待下一個音。這種寫法並沒有錯，想營造不安的感覺時就可以使用。

## 完整旋律

第三首是 **เต้ยพม่า**（toei phama），意思是「緬甸的 toei」，共十小節：

```morlam name=d bars=10 grid=off
setcpm(112/4)
+ function phamaToei() {
+   return 'g4a4 g4b4 a4g4 c4d4  e4 _a4 b4a4 b4a4  g4a4 g4b4 a4g4 c4d4  e4 g4e4 e4a4 g4e4  d4c4 d4a3 c4d4 e4d4  '
+     + 'c4 _a3 c4 _d4  e4g4 a4g4 e4g4 d4d4  d4 _a4 d5 _a4  b4a4 g4a4 b4d5 c5b4  a4 _a4 b4a4 b4a4  '
+ }
function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ x~x~ ~~x~').fill(8).gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .6),
  )
}
drums: drums(1)
+ bars: ponglang.play(phamaToei()).plain().gain(1.2)
+ reed: khaen.play(phamaToei()).avoid('grace').gain(.6)
```

第九小節的 `b4d5` 是例外：`b` 跳到 `d5`，接著 `c5b4` 連到 `a4`，逐步走回主音。它的時間仍然很短，所以不像彈錯。

前兩首都沒有 `b`。因此到了這一首，不必更大聲或更快，只要多一個音，就能聽出換了歌。**把新的元素留到後面使用，效果更明顯。**

## 換你試試

從 0 開始的旋律改用音名後如下，`1` 就是 `a4`：

```morlam name=e bars=4
setcpm(112/4)
home: khaen.drone().gain(.6)
tune: phin.play('a4 c5d5 g5 _  d5 c5d5 c5 ~  a4 c5d5 g5 _  d5 c5a4 a4 ~')
```

1. 選一個位置加入短暫的 `b4`，並立刻走回 `a4` 或 `c5`。例如把最後一小節改成 `d5 c5b4 a4 ~`。
2. 再試另一個不屬於這五個音的音，例如 `f5`。和 `b4` 相比，聽起來有什麼不同？
3. 先在整首歌裡只加入一次，再試著加入三次。使用太多，就會失去特色。

:::more 參考寫法
只有最後一小節包含一個 `b4`。前三小節都是一般的五個音，所以這個音特別明顯。

```morlam name=ans bars=4
setcpm(112/4)
home: khaen.drone().gain(.6)
tune: phin.play('a4 c5d5 g5 _  d5 c5d5 c5 ~  a4 c5d5 g5 _  d5 c5b4 a4 ~')
```
:::

## 聽力小測驗

```quiz
哪一個使用了五個音以外的音？
A: setcpm(112/4)\nponglang.play('a4 g4a4 c5a4 a4')
B: setcpm(112/4)\nponglang.play('a4 g4a4 b4a4 a4')
= B 有一個 `b4`，並立刻回到 `a4`。A 的 `c5` 屬於這五個音。
```

## 本課重點

- 音名可以表示任何音：`b4`、`f5`。
- 使用五個音以外的音時，要短，立刻走回相鄰的音，並且避免太頻繁。

:::more 這首歌的由來
歌名雖然提到緬甸，來源卻有不同的說法：一份資料認為它改編自小學常見的歌舞「พม่ารำขวาน」，另一份則認為來自泰北的 ซอพม่า，兩者都是古曲。研究 lam 的學者也整理過哪些旋律會使用五聲以外的音。這裡只陳述從樂譜能確認的部分：這首歌有 B，前兩首沒有。

來源：[e-shann：หมอลำ และวาดลำ（泰文）](https://e-shann.com/หมอลำ-และวาดลำ/)、[依善傳統曲調（泰文 PDF）](https://media.bpi.ac.th/admin/attach/w2/f20180927192142_WbUG9EYvDA.pdf)
:::

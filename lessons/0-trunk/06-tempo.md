# 6 · 快和慢

同一組節奏，加上一行就能決定速度：

```morlam name=a bars=4
+ setcpm(110/4)
drum: kick.hit('X x x x')
hand: clap.hit('~ x ~ x')
bell: ching.hit('~o ~o ~o ~o')
```

`setcpm(110/4)` 包含兩個數字：

| 數字 | 意思 |
|---|---|
| `110` | 一分鐘有 110 拍，每一拍是 60 ÷ 110，大約 0.55 秒 |
| `4` | 一小節有四拍，也就是第 2 課從一數到四的一輪 |

中間的 `/` 是除號。需要相除，是因為這一行設定的是**每分鐘播放幾個小節**。例如一分鐘 100 拍，每四拍為一小節，100 ÷ 4 = 25，也就是每分鐘 25 個小節。寫成 `100/4` 即可，Morlam 會自動計算。

所以調整快慢時，只要改前面的數字，`/4` 保持不變。

一分鐘的拍數稱為**速度**（tempo），單位是 BPM，也就是 beats per minute。

## 比較三種速度

節奏不變，只改前面的數字：

```morlam name=b bars=4
setcpm(70/4)
drum: kick.hit('X x x x')
hand: clap.hit('~ x ~ x')
bell: ching.hit('~o ~o ~o ~o')
```

```morlam name=c bars=8 show=4
setcpm(135/4)
drum: kick.hit('X x x x')
hand: clap.hit('~ x ~ x')
bell: ching.hit('~o ~o ~o ~o')
```

速度為 70 時，一拍是 0.86 秒；速度為 135 時，一拍是 0.44 秒。節奏完全相同，身體的反應卻不一樣：70 適合慢慢搖擺，110 適合走路，135 需要走得很快才跟得上，許多人會改成小跳。

| 速度 | 適合的動作 | 課程中的例子 |
|---|---|---|
| 100 到 112 | 邊走邊跳 | 廟會舞曲 |
| 120 | 多數人最自然的步伐 | Vanished（一首電子歌曲，Techno 第 11 課介紹它的編排） |
| 130 到 135 | 快跳 | 依善 techno |

## 換你試試

找出適合自己的速度：先用舒服的速度拍手，數十五秒內拍了幾下，再乘以 4。例如拍了 25 下，就寫成 `setcpm(100/4)`。

沒有設定速度時，Morlam 會使用 135。

## 聽力小測驗

```quiz
哪一個速度比較快？請留意，其中一個只是**打得比較密**。
A: setcpm(120/4)\ndrum: kick.hit('x x x x')\nbell: ching.hit('~o ~o ~o ~o')
B: setcpm(90/4)\ndrum: kick.hit('x x x x')\nbell: ching.hit('oooo oooo oooo oooo')
= A。跟著大鼓點頭就能分辨。B 的小鈸很密，拍子卻比較慢。速度取決於拍子，和聲音的疏密無關。
```

## 本課重點

- **速度**：一分鐘的拍數。`setcpm(110/4)` 表示一分鐘 110 拍，一小節四拍。
- 快慢取決於一分鐘有幾拍，和一拍裡打幾下無關。

:::more 改成三拍
第 2 課提過華爾滋數三。把後面的 `4` 改成 `3`，一小節就變成三拍，拍子的速度維持不變：

```text
setcpm(110/3)
drum: kick.hit('X x x')
```

貼到上面任何一格即可播放。課程中的歌曲都是四拍，所以之後都會寫成 `/4`。
:::
:::more setcpm 的由來
set 是「設定」，cpm 是 cycles per minute，即每分鐘的循環數，一個循環就是一小節。這個名稱沿用自 Strudel，Morlam 以它為基礎開發。
:::
:::more 為什麼常用 120
多項研究發現，人跟著音樂走路時，大約在每分鐘 120 拍時跟得最準，這也接近一般人最順暢的步行速度。

來源：[Peckel 等 2014，Frontiers in Psychology](https://pmc.ncbi.nlm.nih.gov/articles/PMC4165317)，文中整理了前人的結果
:::

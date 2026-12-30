# 14 · 五個音不變，換一個家

第 9 課提到，五個音裡有一個聽起來像結束，稱為家。這一課**旋律完全不改，只換家**。

這條旋律以音名書寫，不使用數字，所以更換 lai 時不會跟著改變。先使用熟悉的 lai yai，主音是 A：

```morlam name=a bars=4
setcpm(110/4)
lai('yai')
home: khaen.drone()
tune: phin.play('a4 c5d5 e5 _  d5 c5d5 c5 ~  a4 c5d5 e5 _  d5 c5a4 g4 ~')
```

（`a4` 的 `a` 是音名，`4` 表示高低，`a5` 比它高一個八度。這裡的 4 和旋律數字的 `4` 無關。編號從 C 開始進位，所以 `a4` 往上走是 `c5`。）

旋律停在 `g4`，而 drone 持續吹奏 A，所以停在 G 時聽起來還沒結束。

接著只換一個字：

```morlam name=b bars=4
setcpm(110/4)
+ lai('sutsanaen')
home: khaen.drone()
tune: phin.play('a4 c5d5 e5 _  d5 c5d5 c5 ~  a4 c5d5 e5 _  d5 c5a4 g4 ~')
```

旋律沒有改變，drone 換成了 G。同一個 `g4`，現在聽起來就是**結束**。

## 音相同，家不同

這兩組 lai 使用完全相同的五個音：

| 名稱 | 1（家） | 2 | 3 | 4 | 5 | 聽感 |
|---|---|---|---|---|---|---|
| `yai` | A | C | D | E | G | 比較暗 |
| `sutsanaen` | G | A | C | D | E | 比較亮 |

五個音都是 A C D E G，差別在於從哪一個開始算 `1`。以 A 為家，聽起來像小調；以 G 為家，聽起來比較亮。

這種變化在樂理上稱為**調式**（mode）。在依善音樂中，就是**換一個 lai**。

## 使用數字，旋律會跟著改變

數字表示「從家算起的第幾個音」，所以更換 lai 之後，數字代表的音也會改變：

```morlam name=c bars=4
setcpm(110/4)
lai('yai')
home: khaen.drone()
tune: phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
```

```morlam name=d bars=4
setcpm(110/4)
+ lai('sutsanaen')
home: khaen.drone()
tune: phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
```

`1 23 5` 在 `yai` 是 A C D G，在 `sutsanaen` 是 G A C E。走向相同，音不同。

因此，**想讓旋律跟著 lai 改變，就寫數字；想固定音高，就寫音名。** 一般情況使用數字即可。

## 換你試試

1. 放入第 11 課寫的旋律，先用 `yai` 聽一次，再用 `sutsanaen` 聽一次。比較喜歡哪一種？
2. 再試 `noi`、`posai`、`soi`。`noi` 和 `posai` 使用 C D F G A，`soi` 使用 D E G A B。`noi` 和 `yai` 一樣偏暗，只是整體升高。`posai` 和 `soi` 則和 `sutsanaen` 一樣偏亮，只有高低不同。
3. 在 `lai( )` 裡更換名稱，會產生兩種結果：`yai` 換成 `noi` 只會**變高**，`yai` 換成 `sutsanaen` 會**變亮**。兩種都聽一次。

## 聽力小測驗

```quiz
旋律完全相同，哪一個最後**回到家**了？
A: setcpm(110/4)\nlai('yai')\nhome: khaen.drone()\ntune: phin.play('a4 c5d5 e5 _  d5 c5a4 g4 _')
B: setcpm(110/4)\nlai('sutsanaen')\nhome: khaen.drone()\ntune: phin.play('a4 c5d5 e5 _  d5 c5a4 g4 _')
= B。兩個都停在 `g4`，只有 B 的 drone 也以這個音為家。
```

## 本課重點

- 同樣五個音，換一個家，明暗就不同，這稱為**調式**。
- `lai( )`：選擇使用哪一組音，以及家的位置。
- 數字會跟著 lai 改變，音名不會。

## 小作品二：一段可以唱的旋律

旋律的部分到這裡告一段落。寫一段自己的旋律，規則有四條：

1. **長度為四小節。** 第三小節和第一小節相同。
2. **第二小節避免停在 `1`，第四小節停在 `1`。**
3. **大部分用走的，只安排一次大跳**（略過兩個以上的音）。把大跳放在最想讓人記住的地方。
4. **每小節的最後一拍寫 `~`**，留給歌者換氣。

先選定一個家，再開始寫。下面的旋律目前只有一個音，等著被寫成完整的句子：

```morlam name=pad bars=4 open
setcpm(100/4)
lai('yai')
home: khaen.drone()
tune: phin.play('1 1 1 ~  1 1 1 ~  1 1 1 ~  1 1 1 ~')
deep: haisong.play('1~ ~ 1~ 1~')
```

完成後關掉聲音，試著唱一遍。哪個音唱不順，就從那裡修改。

**這條旋律會一路用到後面的課程。** 從下一課開始，部分可編輯的格子會多一個按鈕「放進我寫的旋律和鼓」。按下之後，這裡的旋律和第 7 課的鼓就會自動放入，整首歌就有了自己的特色。

:::more 參考作品
使用 `sutsanaen`。第一、三小節從 `3` 走到 `1`，第二小節停在 `2`。最後一小節從前面的 `1` 大跳到 `5`，再走回 `1`。

```morlam name=ans2 bars=4
setcpm(100/4)
lai('sutsanaen')
home: khaen.drone()
tune: phin.play("3 32 1 ~  2 23 2 ~  3 32 1 ~  5 32 1 ~")
deep: haisong.play('1~ ~ 1~ 1~')
```
:::

:::more khaen 樂手如何分類 lai
傳統的 lai 分成兩類。**ทางยาว**（thaang yao）接近小調，包括 yai、noi 和較少使用的 se。**ทางสั้น**（thaang san）接近大調，包括 sutsanaen、posai、soi。

兩類的 lai 兩兩成對，使用相同的音、不同的家：yai 對應 sutsanaen，noi 對應 posai，se 對應 soi。在同一類之內更換，只會整體升高或降低，通常是為了配合歌手的音域。

有一點和西方音樂不同。sutsanaen 的五個音和 C 大調五聲音階相同，家卻在 G，不在 C。因此習慣西方音樂的人，可能會覺得停在 G 還差一點才算結束。

來源：[Adler，Khaen for Composers](https://www.christopheradler.com/wp-content/uploads/2024/08/khaen-for-composers.pdf)，第 8 頁
:::
:::more 整晚只換一次家的對唱
依善有一種對唱稱為 ลำกลอน（lam klon），由一男一女從晚上九點唱到天亮。整晚幾乎都使用較亮的一組音，G A C D E。

接近天亮時，故事中的兩人已經相愛，卻必須分離。這時改用 A C D E G，**同樣的五個音，換一個家**，唱起告別的歌。這一段只有十五到二十分鐘，卻是整晚最動人的部分。

聽眾已經聽了一整晚同樣的五個音，因此家一換，立刻就能察覺。

來源：[Miller 與 Chonpairot，The Musical Traditions of Northeast Thailand](https://thesiamsociety.org/knowledge-hub/uploads/research/275/664b0064a47de.pdf)，第 8 到 9 頁
:::
:::more 在 Strudel 中的寫法
Strudel 使用 `scale('A:minor:pentatonic')` 和 `scale('G:ritusen')` 達到同樣的效果。Morlam 採用 lai 的名稱，不需要先具備樂理知識也能選擇。
:::

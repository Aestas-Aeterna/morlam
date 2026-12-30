# 2 · 三種鼓樂器的配合

只有一顆鼓，聽久了會略顯單調。想豐富節奏，不需要更難的打法，**再加入兩個樂器，各自負責一種簡單的節奏**即可。

第二個樂器是 `ramana`，一面很大的扁鼓。它在一小節裡只打兩下：

```morlam name=a bars=4
setcpm(100/4)
drum: klong.hit('x~~~ t~x~ t~x~ t~x~')
+ big: ramana.hit('x ~ ~ x')
```

第一下在第一拍，標示小節的開始。第二下為什麼放在**第四拍**？

## 第四拍引向第一拍

第四拍之後，就是下一小節的第一拍，所以這兩下會連在一起：

> 四 → **一**，四 → **一**

換成第三拍，比較看看：

```morlam name=b bars=4
setcpm(100/4)
drum: klong.hit('x~~~ t~x~ t~x~ t~x~')
+ big: ramana.hit('x ~ x ~')
```

這時兩下的間隔相同，聽起來整齊，卻缺少方向感。放在第四拍，每一小節的結尾都會引向下一個第一拍。

在重要的一下**之前**先出現的聲音，稱為**弱起**（pickup）。生日快樂歌的「祝你」就是弱起，「生」才落在第一拍。從 0 開始的第 20 課也使用過。

## 第三個樂器：高音的小鈸

最後加入小鈸 `ching`。它有兩種聲音，`o` 是放開（叮，聲音會延續），`x` 是按住（切，立刻停止）：

```morlam name=c bars=4
setcpm(100/4)
drum: klong.hit('x~~~ t~x~ t~x~ t~x~')
big: ramana.hit('x ~ ~ x')
+ bell: ching.hit('xo xo xo xo').gain(.6)
```

`x` 在拍子上，`o` 在兩拍之間。做法和長鼓一樣，拍子上使用一種聲音，中間使用另一種，只是音高很高。

## 三個樂器的分工

對照節奏圖，每個樂器的工作都不繁重：

| 樂器 | 音高 | 一小節幾下 | 作用 |
|---|---|---|---|
| ramana | 低 | 2 | 標示小節的開始 |
| klong | `x` 低，`t` 較高 | 7 | 行進的節奏 |
| ching | 最高 | 8 | 標示每一個半拍 |

低音打得少，高音打得多，許多舞曲都採用這種安排。低音太密集容易模糊，小鈸的聲音又高又尖，密集時依然清楚。

**豐富的鼓組節奏，往往由多個簡單的節奏組成。** 覺得節奏單調時，先檢查高、中、低音哪裡還空著，再加入一個樂器。

## 換你試試

1. 在名字前面加上底線，那一行就會靜音：`_big:`。三個樂器輪流關閉一次，就能分辨各自的作用。
2. 讓 ching 只保留放開的聲音：`~o ~o ~o ~o`。拍子上留空之後，更接近 techno 的 hat。
3. 加入第四個樂器，前面同樣要有名字：`wood: krap.hit('~x ~x ~x ~x').gain(.5)`。它的位置和 ching 的 `o` 相同。加入之後，整體是否更好聽？

## 為鼓組命名

這三個樂器之後會多次使用，先寫成函式並取好名字：

```morlam name=d bars=4
setcpm(100/4)
+ function drums(level) {
+   return stack(
+     klong.hit('x~~~ t~x~ t~x~ t~x~').gain(level),
+     ramana.hit('x ~ ~ x').gain(level),
+     ching.hit('xo xo xo xo').gain(level * .6),
+   )
+ }
+ drums: drums(1)
```

`level` 是預留的位置，用來設定整組鼓的音量。`level * .6` 是其中的六成，所以無論整組音量多大，ching 都會比鼓小一些。

## 聽力小測驗

```quiz
哪一個的 ramana 打在**第四拍**？
A: setcpm(100/4)\nbig: ramana.hit('x ~ x ~')\nbell: ching.hit('x x x x').gain(.5)
B: setcpm(100/4)\nbig: ramana.hit('x ~ ~ x')\nbell: ching.hit('x x x x').gain(.5)
= B。兩下連在一起，四、**一**，四、**一**。A 的兩下在第一拍和第三拍，間隔相同。
```

## 本課重點

- 低音樂器打得少，高音樂器可以打得密。
- **弱起**：在重要的一下之前，先出現一個聲音。

:::more 傳統打法與本課程的安排
長鼓的打法來自教材。ramana 在第四拍和第一拍打低音，是 ลำเพลิน 節奏的記錄，這裡借用到 เซิ้ง。「第四拍引向第一拍」則是本課程的說法。

ching 有兩種聲音，放開較輕、按住較重，這是泰國音樂明確記錄的規則。研究依善音樂的學者也提到，當地用它來為舞蹈伴奏。

**不過，這一課的打法原本屬於另一種小鈸**，名為 ฉาบเล็ก。在 เซิ้ง 的節奏譜中，它按住的聲音在拍子上，放開的聲音在兩拍之間，教材形容這是「與鼓的主要拍子相對」。Morlam 目前沒有這個樂器，所以改由 ching 演奏，這是本課程的安排。

來源：[依善樂團的打擊樂器（泰文 PDF）](https://media.bpi.ac.th/admin/attach/w2/f20180927174205_YV5j3ZiXgV.pdf)，第 5、6、9、15 頁；[Morton，Thai Traditional Music](https://thesiamsociety.org/wp-content/uploads/1970/03/JSS_058_2b_Morton_ThaiTraditionalMusic.pdf)，第 11 到 12 頁；[Phonron 2025，倫敦大學金匠學院博士論文](https://research.gold.ac.uk/id/eprint/40079/1/MUS_thesis_PhonronA_2025.pdf)；[Miller 與 Chonpairot，The Musical Traditions of Northeast Thailand](https://thesiamsociety.org/knowledge-hub/uploads/research/275/664b0064a47de.pdf)
:::

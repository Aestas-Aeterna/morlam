# 6 · 多個樂器，一條旋律

從 0 開始的第 16 課介紹過：**同一條旋律，每個樂器的音可以有多有少。** 這一課把它用在完整的歌曲中，並處理一個常見的問題：樂器增加後，聲音容易變得模糊。

先寫好旋律和鼓：

```morlam name=a bars=4
setcpm(100/4)
+ function refrain() {
+   return '1 1_5-4- 1_5-2 1_5-4-  1 3_21 3_24 3_21  3 3_21 3_24 3215-  1 4__3 4__3 4342'
+ }
function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ t~x~ t~x~').gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .6),
  )
}
drums: drums(1.2)
+ reed: khaen.play(refrain())
```

`refrain` 是副歌，也就是一首歌裡反覆出現的段落。這次 `refrain()` 裡只有**一串數字**，還沒有指定演奏的樂器，所以能交給任何樂器使用。

## 再加入三個樂器

```morlam name=b bars=4
setcpm(100/4)
function refrain() {
  return '1 1_5-4- 1_5-2 1_5-4-  1 3_21 3_24 3_21  3 3_21 3_24 3215-  1 4__3 4__3 4342'
}
function drums(level) {
  return stack(
    klong.hit('x~~~ t~x~ t~x~ t~x~').gain(level),
    ramana.hit('x ~ ~ x').gain(level),
    ching.hit('xo xo xo xo').gain(level * .6),
  )
}
drums: drums(1)
+ reed: khaen.play(refrain()).avoid('grace').gain(.5)
+ lute: phin.play(refrain()).plain().gain(.55)
+ fiddle: so.follow(phin.play(refrain()), 'beat').gain(1.2)
+ jar: haisong.play('1 _ ~ 1').avoid('roll').gain(1)
```

| 樂器 | 演奏內容 |
|---|---|
| khaen | 全部的音，吹奏，音與音相連 |
| phin | 全部的音，撥弦，每個音分明 |
| so | 一拍一個音，取該拍最後的音 |
| haisong | 只有家，也就是 `1` |
| klong、ramana、ching | 與前面相同的鼓 |

so 的音比較少，haisong 的音很低。khaen 和 phin 的音完全相同，但是一個吹奏，一個撥弦，音色不同。因此全部一起演奏時，仍然能夠分辨。

（`.follow( )` 需要跟隨已經指定樂器的旋律，不能只提供數字，所以裡面寫成 `phin.play(refrain())`。這個 phin 只作為 so 的參考，不會另外發出聲音。）

## 樂器越多，演奏越要簡潔

上面使用了[第 4 課](#04-hands)的兩種寫法：

- `.avoid('grace')`：關閉音前面的短音。
- `.plain()`：關閉所有自動裝飾。

獨奏時，裝飾能增添趣味。不過 khaen 和 phin 演奏同一條旋律時，如果各自加入短音，同一拍就會出現許多不同的音，變得模糊。

所以**樂器越多，裝飾越少**。覺得聲音模糊時，先檢查是否有兩個樂器在同一拍都加了裝飾。

拿掉鼓，只聽三個旋律樂器。這是沒有限制的版本，phin 和 so 會自動加入裝飾（khaen 在這條旋律中正好沒有）：

```morlam name=c bars=4
setcpm(100/4)
function refrain() {
  return '1 1_5-4- 1_5-2 1_5-4-  1 3_21 3_24 3_21  3 3_21 3_24 3215-  1 4__3 4__3 4342'
}
+ reed: khaen.play(refrain()).gain(.9)
+ lute: phin.play(refrain()).gain(1)
+ fiddle: so.follow(phin.play(refrain()), 'beat').gain(1.2)
```

同樣的三個樂器，全部關閉自動裝飾，音量也略為降低：

```morlam name=d bars=4
setcpm(100/4)
function refrain() {
  return '1 1_5-4- 1_5-2 1_5-4-  1 3_21 3_24 3_21  3 3_21 3_24 3215-  1 4__3 4__3 4342'
}
+ reed: khaen.play(refrain()).avoid('grace').gain(.5)
+ lute: phin.play(refrain()).plain().gain(.6)
+ fiddle: so.follow(phin.play(refrain()), 'beat').plain().gain(.8)
```

兩者的音數差不多。第一個版本的 phin 和 so 多了滑音和連音，第二個沒有，所以每一拍比較整齊。兩種都可以使用，取決於想要的效果。

## 換你試試

1. 把 so 的 `'beat'` 改成 `'twobeats'`，變成兩拍一個音。
2. 讓 phin 升高一個八度：在 `.plain()` 後面加上 `.up()`，就能與 khaen 的音高錯開。
3. 把 `refrain()` 裡的數字換成第 3 課寫的旋律。khaen、phin 和 so 會同步更換。

## 本課重點

- 旋律可以只寫成數字並命名，再交給不同的樂器演奏。
- 樂器較多時，音數要有多有少，裝飾要精簡。

如果聲音仍然太擁擠，[下一課](#07-sides)會介紹如何分配到左右兩側。

:::more 為什麼 haisong 只彈家
依善音樂傳統上不依賴和弦變化，而以 khaen 的持續音和旋律為主。因此低音可以一直停在 `1`，不必像流行歌曲那樣經常更換。這項特色也讓它容易與 techno 結合，後面會用到。haisong 的演奏內容由本課程安排。

來源：[Adler，Khaen for Composers](https://www.christopheradler.com/wp-content/uploads/2024/08/khaen-for-composers.pdf)，第 4 到 9 頁
:::

# 16 · 多個樂器，同一條旋律

樂團有五個人，不一定需要五條旋律。泰國的傳統合奏經常**由全體演奏同一條旋律，有人音多，有人音少。**這一課用依善的樂器實際做一次。

```morlam name=a bars=4
setcpm(110/4)
function tune() {
  return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
}
home: khaen.drone()
lead: tune()
+ slow: so.follow(tune(), 'beat')
```

`so` 是用弓拉奏的胡琴。`.follow( )` 表示跟隨這條旋律，`'beat'` 表示每一拍只拉一個音。

phin 彈 `1 23 5 _`，so 在每一拍只取**最後**一個音。所以在 `23` 那一拍，phin 彈兩個音，so 只拉 `3`。

## 對照節奏圖

觀察 `23` 那一拍：phin 有兩個方塊，so 只有一個，而且佔滿一拍。兩者的整體走向相同，都是先上行再下行。

兩個樂器偶爾會短暫地彈到不同的音，例如 phin 的 `2` 遇上 so 的 `3`，但隨即回到同一個音，所以聽起來仍是同一條旋律。這種做法稱為 **heterophony**（支聲複音）：同一條旋律，同時存在多種版本。

## 換你試試

`'beat'` 可以換成其他選項：

| 寫法 | 換音的間隔 |
|---|---|
| `'same'` | 與原旋律相同 |
| `'eighth'` | 半拍一個（長音也會每半拍重拉一次，音可能比原旋律多） |
| `'beat'` | 一拍一個 |
| `'twobeats'` | 兩拍一個 |
| `'bar'` | 一小節一個 |

再加入一個節奏更慢的樂器，放在高音的位置：

```morlam name=b bars=4
setcpm(110/4)
function tune() {
  return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
}
lead: tune()
slow: so.follow(tune(), 'beat')
+ high: wot.follow(tune(), 'twobeats').up()
```

`wot` 是圓形排笛，`.up()` 會升高一個八度。現在 phin 的音最多，so 一拍一個音，wot 兩拍一個音並且位置最高，三者都能清楚分辨。

**只寫一條旋律，就有三個樂器演奏。** 修改 `tune()` 裡的一個音，另外兩個樂器會同步改變。

放入自己的旋律，phin 照原樣演奏。再替 so 和 wot 各選一種不同的寫法，避免使用 `'same'`。

## 聽力小測驗

```quiz
哪一個的 so **音比較少**？
A: setcpm(110/4)\nlead: phin.play('1 23 5 _  3 21 1 ~')\nslow: so.follow(phin.play('1 23 5 _  3 21 1 ~'), 'eighth')
B: setcpm(110/4)\nlead: phin.play('1 23 5 _  3 21 1 ~')\nslow: so.follow(phin.play('1 23 5 _  3 21 1 ~'), 'twobeats')
= B。每兩拍才換一個音。
```

## 本課重點

- `.follow(旋律, 多久一個音)`：跟隨同一條旋律。
- 樂器較多時，讓它們在**快慢和高低**上有所區別，才容易分辨。

:::more 這種合奏方式的由來
泰國音樂的研究稱之為 polyphonic stratification：主旋律和各種變化同時進行，全部來自同一個素材。西方流行音樂常以和弦增加厚度，這裡則是疊加同一條旋律的不同版本。

來源：[Morton，Thai Traditional Music](https://thesiamsociety.org/wp-content/uploads/1970/03/JSS_058_2b_Morton_ThaiTraditionalMusic.pdf)，第 3 頁。文中討論的是泰國中部的古典音樂，套用到依善樂團是本課程的推論
:::

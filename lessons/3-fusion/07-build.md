# 7 · 高潮之前逐漸變密

緩慢的鼓即將換成快速的鼓。中間銜接的幾小節稱為 **build**，用來預告**高潮即將到來**。

只需要一個小鼓就能完成：

```morlam name=a bars=4
setcpm(130/4)
roll: snare.hit('x ~ x ~  x x x x  xx xx xx xx  xxxx xxxx xxxx xxxx').bank('hard').gain(.6)
```

每小節依序是兩下、四下、八下、十六下，**每一小節都是前一小節的兩倍**。速度沒有改變，只是越來越密。

聽到第三小節，就能預測下一小節會更密，也知道不可能無限增加，因此會期待它停止的時刻。

## 最後留一拍空白

```morlam name=b bars=6
setcpm(130/4)
+ song(
+   section('build', 4,
+     snare.hit('x ~ x ~  x x x x  xx xx xx xx  xxxx xxxx xxxx ~').bank('hard').gain(.6),
+     riser.play('1 _ _ _  _ _ _ _  _ _ _ _  _ _ _ ~').gain(.35)),
+   section('floor', 2,
+     kick.hit('X X X X').bank('hard').gain(1.5),
+     clap.hit('~ X ~ X').bank('hard').gain(.8),
+     hat.hit('~x ~x ~x ~x').bank('hard').gain(.5)),
+ )
```

觀察最後一小節 `xxxx xxxx xxxx ~`。最密集的時候**突然空一拍**，完全沒有聲音，接著大鼓進場，聽起來就特別有力。

`riser` 是 [Techno 第 14 課](course-2-techno.html#14-noise)逐漸變亮的雜訊。小鼓越來越密，`riser` 也越來越亮（最多用 4 秒，所以從第三小節開始維持在最亮的狀態），兩者一起使用，效果更明顯。

## 旋律也逐漸變亮

旋律由暗逐漸變亮，做法與 Techno 第 8 課相同：

```morlam name=c bars=6
setcpm(130/4)
lai('yai', 'E')
+ function riff() {
+   return phinelec.play('1~~2 ~~3~ ~2~~ 1~5-~  1~~2 ~~3~ ~4~~ 3~2~').plain()
+ }
+ song(
+   section('build', 4,
+     riff().lpf(saw.rangex(400, 7000).slow(4)),
+     snare.hit('x ~ x ~  x x x x  xx xx xx xx  xxxx xxxx xxxx ~').bank('hard').gain(.4),
+     riser.play('1 _ _ _  _ _ _ _  _ _ _ _  _ _ _ ~').gain(.35)),
+   section('floor', 2,
+     riff().gain(1.3),
+     kick.hit('X X X X').bank('hard').gain(1.5).duck(),
+     clap.hit('~ X ~ X').bank('hard').gain(.8),
+     hat.hit('~x ~x ~x ~x').bank('hard').gain(.5)),
+ )
```

這次的旋律很短：**只有兩小節、幾個音，不斷重複**。音階仍是依善的五個音，樂器仍是 phin，寫法則採用 techno 的 hook。

小鼓和 `riser` 在最後一拍都停止，只剩旋律的兩個音，銜接到下一段。如果希望完全沒有聲音，就在 `build` 段落的 `riff()` 後面加上 `.mask('<1 1 1 [1 1 1 0]>')`：前三小節都發聲，第四小節用 `[ ]` 分成四拍，前三拍發聲，最後一拍靜音。

觀察旋律的位置：`1~~2 ~~3~ ~2~~`，每三格一個音。大鼓則是每四格一下。因此旋律有時和大鼓重合，有時落在兩拍之間。

快速的鼓下數已經很多，剛進場時搭配短旋律比較清楚。等聽眾習慣之後，再放回較長的旋律。

## 依善音樂中先慢後快的結構

許多 morlam 歌曲會先有一段緩慢的開場，再突然轉為快速的舞曲。泰國古典音樂也有一種曲式，同一首曲子從最長、最慢的版本，演奏到最短、最快的版本。

## 換你試試

1. 填滿留空的那一拍：`xxxx xxxx xxxx xxxx`。大鼓進場時，還同樣有力嗎？
2. 把小鼓換成長鼓：將 `snare.hit(…).bank('hard')` 整段換成 `klong.hit('t ~ t ~  t t t t  tt tt tt tt  tttt tttt tttt ~')`。不需要保留 `.bank('hard')`，因為長鼓沒有這個設定。
3. 製作一個**假的 build**：打到最密，空一拍，進場的卻只有 khaen。

:::more 參考寫法
對應第 3 題。打到最密之後，小鼓空一拍（旋律仍有兩個音），進場的只有 khaen，真正的鼓晚兩小節才出現。

```morlam name=ans bars=12 grid=off
setcpm(130/4)
lai('yai', 'E')
function riff() {
  return phinelec.play('1~~2 ~~3~ ~2~~ 1~5-~  1~~2 ~~3~ ~4~~ 3~2~').plain()
}
song(
  section('build', 4,
    riff().lpf(saw.rangex(400, 7000).slow(4)),
    snare.hit('x ~ x ~  x x x x  xx xx xx xx  xxxx xxxx xxxx ~').bank('hard').gain(.4)),
  section('only khaen', 2, khaen.play('5 _ 43 2  1 _ _ ~').style({ drone: false }).gain(1.2)),
  section('floor', 6,
    riff().gain(1.3),
    stack(kick.hit('X X X X').bank('hard').gain(1.5), clap.hit('~ X ~ X').bank('hard').gain(.8), hat.hit('~x ~x ~x ~x').bank('hard').gain(.5))),
)
```
:::

## 聽力小測驗

```quiz
哪一段是逐漸變密的 **build**？
A: setcpm(130/4)\nsnare.hit('x x x x').bank('hard').gain(.6)
B: setcpm(130/4)\nsnare.hit('x ~ x ~  x x x x  xx xx xx xx  xxxx xxxx xxxx ~').bank('hard').gain(.6)
= B。每一小節都是前一小節的兩倍，最後空一拍。A 的密度從頭到尾相同。
```

## 本課重點

- **build**：每一小節的密度都是前一小節的兩倍。
- 最後空一拍，下一段聽起來更有力。

一小節十六下之後，還能更密嗎？[下一課](#08-flicker)會繼續探討。

:::more 相關資料
先慢後快的開場，在依善有清楚的記錄。馬哈沙拉堪大學研究 ลำเพลิน（lam phloen）的文章指出，這種歌節奏快速緊湊，只有最前面有一段緩慢的開場 เกริ่น，稱為「打開布幕」。更早的 ลำกลอน 也是由 khaen 先演奏開場，歌手再唱出綿長的「โอละนอ」，讓音高與 khaen 一致，然後才正式開始。將這種開場與 techno 的 build 互相比較，是本課程的觀點。

泰國古典音樂的這種曲式稱為 เถา，同一首曲子以三種密度演奏，由疏到密，Morton 的文章有詳細介紹。電子舞曲把這個段落稱為 build，常見的做法是小鼓越來越密，加上逐漸升高的聲音，並在低音回來之前短暫停頓。

上述每三格一個音的節奏，在許多舞曲中都能聽到，學者 Cohn 曾專門研究。

來源：[ลำเพลิน，馬哈沙拉堪大學依善藝術文化研究所（泰文 PDF）](https://isancenter.msu.ac.th/wp-content/uploads/fulltext2/2025/ARS/Lam_Ploen.pdf)、[หมอลำละมุล ปากไฟ 的教法，2024（泰文 PDF）](https://so02.tci-thaijo.org/index.php/soc-rmu/article/download/264034/179139/1094477)、[Cohn 2016](https://mtosmt.org/issues/mto.16.22.2/mto.16.22.2.cohn.php)、[Morton](https://thesiamsociety.org/wp-content/uploads/1970/03/JSS_058_2b_Morton_ThaiTraditionalMusic.pdf)、[Osborn，Intégral 36](https://theory.esm.rochester.edu/integral/36-2023/osborn/)
:::

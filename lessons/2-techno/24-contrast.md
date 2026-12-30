# 24 · poster boy cover：段落之間的對比

「Vanished」的方法是先拿掉聲音，再放回來。「poster boy」則使用另一種方法：**讓前後兩段在同一個項目上完全相反。** 這一課會綜合運用第 18 到 23 課的內容。

## 開頭：每一格都有音

```morlam name=a bars=2
setcpm(111/4)
+ riff: fuzz.play('{{intro_a}}  {{intro_a}}')
```

每一格都有音，音量也相近，而且沒有鼓和低音，因此**很難判斷哪一格才是拍子**。

## Drop：每拍的第一格留空

```morlam name=b bars=2
setcpm(111/4)
drum: kick.hit('X X X X').bank('hard').gain(1.6).duck()
+ riff: fuzz.play('{{drop_a}}')
```

樂器和速度都相同，旋律的音反而變**少**。空出來的那一格留給大鼓。

| 項目 | 開頭 | drop |
|---|---|---|
| 每拍的音數 | 四個 | 三個 |
| 每拍的第一格 | 有音 | 留給大鼓 |
| 鼓和低音 | 沒有 | 有 |
| 拍子 | 不明顯 | 很清楚 |

**drop** 是鼓和低音一起回來的時刻。drop 常被理解為加入更多聲音，這裡的旋律卻減少了，目的是讓大鼓更清楚。

## 相差半音，由亮變暗

{{bright}}

實際比較一次：把上面任何一格的旋律換成 `fuzz.play('f#4 a#4 c#5 a#4')`，再換成 `fuzz.play('f#4 a4 c#5 a4')`。兩者只差半音，第一個明亮，第二個偏暗。

半音就是鋼琴上相鄰的兩個鍵。即使說不出哪裡改變，也能感受到氣氛不同。

## 用 hat 控制激烈程度

第一次 drop 沒有 hat，之後才加入。這首歌使用三種 hat，一種比一種密集：

```morlam name=c bars=2
setcpm(111/4)
drum: kick.hit('X X X X').bank('hard').gain(1.6)
+ hat: hat.hit('x~x~ x~x~ x~x~ x~x~').bank('hard')
```

```morlam name=d bars=2
setcpm(111/4)
drum: kick.hit('X X X X').bank('hard').gain(1.6)
+ hat: hat.hit('xxxx x~xx xxxx x~xx').bank('hard').gain(.8)
```

```morlam name=e bars=2
setcpm(111/4)
drum: kick.hit('X X X X').bank('hard').gain(1.6)
+ hat: hat.hit('xxxx xxxx xxxx xxxx').bank('hard').gain(.6)
```

第 2 課提到，hat 越密，音樂越激烈。`drop 2` 使用第一種，`wall` 使用第二種，`low drop` 使用第三種。`last drop` 又回到第一種，因為旋律已經回到高音，不需要再依靠 hat。

## 整首歌

| 段落 | 小節 | 內容 | 與前一段的差異 |
|---|---|---|---|
| riff | 8 | 只有旋律，每一格都有音 | |
| drop | 8 | 旋律、低音、鼓 | 鼓和低音進場，旋律空出第一格 |
| verse | 8 | 換成另一條緩慢的旋律，低音和鼓相同 | 旋律變慢 |
| wall | 8 | 加入帶有失真的和弦和 hat | 更厚實 |
| drop 2 | 8 | 拿掉和弦，drop 的旋律回來 | 與第一次 drop 相比，多了 hat |
| low drop | 8 | drop 的旋律降低八度，加入小聲的慢旋律 | 變低 |
| last drop | 8 | 旋律回到原本的高度 | 變高 |

`low drop` 和 `last drop` 使用相同的旋律。先降低八度演奏八小節，再回到原本的高度，最後一段就特別明亮。

```morlam name=f bars=56 grid=off
setcpm(111/4)

function wide(part, amount) {
  return part.juxBy(amount, x => x.late(.008))
}
function intro() {
  return fuzz.play('{{intro}}').gain(1.2).juxBy(.2, x => x.late(.002))
}
function dropNotes() {
  return fuzz.play('{{drop}}')
}
function drop() {
  return dropNotes().gain(1.25).juxBy(.5, x => x.late(.002))
}
function lowDrop() {
  return dropNotes().down().gain(.8)
}
function low() {
  return stack(
    sub808.play('{{bass808}}').down(),
    wide(sawbass.play('{{bass808}}').distort('2:.6:hard').lpf(650).hpf(150).gain(.9), .35),
  )
}
function kit() {
  return stack(
    kick.hit('X X X X').bank('hard').gain(3.2).duck().duckdepth(1).duckattack(.13),
    clap.hit('~ X ~ X').bank('hard').gain(1.5),
  )
}
function hats(steps, level) {
  return hat.hit(steps).bank('hard').gain(level).juxBy(.3, x => x.late(.005))
}
function wall() {
  return wide(fuzz.play('[c#3,a3,c#4] _ _ _  [d3,a3,d4] _ _ _  [b2,f#3,c#4] _ _ _  [c#3,a3,d4] _ _ _').crush(4).hpf(250).lpf(9000), .9).gain(.55)
}
function verse(level) {
  return lead.play('{{verse}}').attack(.01).lpf(3000).gain(level)
}

song(
  section('riff', 8, intro()),
  section('drop', 8, drop(), low(), kit()),
  section('verse', 8, verse(.9), low(), kit()),
  section('wall', 8, verse(.9), wall(), low(), kit(), hats('xxxx x~xx xxxx x~xx', .8)),
  section('drop 2', 8, drop(), low(), kit(), hats('x~x~ x~x~ x~x~ x~x~', 1.2)),
  section('low drop', 8, lowDrop(), verse(.5), low(), kit(), hats('xxxx xxxx xxxx xxxx', .6)),
  section('last drop', 8, drop(), low(), kit(), hats('x~x~ x~x~ x~x~ x~x~', 1.2)),
).postgain(.27)
```

`lead` 是另一種合成器，失真比 `fuzz` 少，負責 verse 的緩慢旋律。

與第 11 課相同，`.juxBy( )` 和 `late( )` 用來加寬聲音，可以暫時略過。請留意另外兩個設定：`.duckdepth(1)` 表示大鼓響起時，其他合成器完全靜音；`.duckattack(.13)` 表示 0.13 秒後恢復，所以大鼓特別有力。`hats(steps, level)` 連**節奏**都是可以填入的設定，因此同一個函式能打出三種密度。

## 換你試試

1. 在 riff 段落加入大鼓。現在聽得出拍子了嗎？接下來的 `drop` 還同樣有力嗎？
2. 拿掉 `low drop`，再聽 `last drop`。
3. 把 `dropNotes()` 裡 `fuzz.play( )` 的音，換成第 18 課練習寫的那一小節，它會自動重複。`intro` 使用相同的音，並在每拍開頭的 `~` 填入一個音。

## 本課重點

- 要讓兩段形成對比，就在同一個項目上相反：音多與音少、高與低、乾淨與失真。
- 旋律相同時，改變 hat 的密度，就能改變激烈程度。
:::more 關於 drop 的研究
研究流行電子舞曲的學者 Brad Osborn 指出，drop 之前的段落通常沒有大鼓，drop 就是大鼓終於回來的時刻。大部分的 drop 是整首歌音量最大、最厚實的地方。

這首歌也是如此，鼓和低音進場後，整體變得厚實。特別之處在於**旋律反而減少**，讓出第一格。這是本課程依照樂譜的觀察，並非論文的結論。

來源：[Osborn 2023，Formal Functions and Rotations in Top-40 EDM](https://theory.esm.rochester.edu/integral/36-2023/osborn/)
:::

# 17 · 成果：Acperience 1 cover

1992 年，德國的 Hardfloor 用幾台機器完成了一首九分鐘的歌《Acperience 1》。兩條主要的低音從頭到尾只使用**一個音**：`g`。三十多年後，這首歌仍然有人播放。本課一次加入一個聲音，逐步完成整首歌。

```listen from=17-acperience-full
Acperience 1 cover
```

主角是[第 12 課](#12-mouth)的 `.lpenv( )`（讓每個音由亮變暗）和[第 13 課](#13-glide)的滑音。新的觀念只有一個：**低音每三格重複一次，大鼓每四格打一下，兩者的長度不同。**

## 第一步：大鼓四格，低音三格

```morlam name=a bars=3
setcpm(125/4)
+ drum: kick.hit('X X X X').bank('tr909')
+ acid1: acid.play('g2g1_g2 g1_g2g1 _g2g1_').glide(.06).lpf(500).lpenv(1).lpq(14)
```

低音只有三格：高音 `g2`、低音 `g1`，再延長一格。三格結束立刻重複，不等待大鼓：

| 格子 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 大鼓 | **咚** | | | | 咚 | | | | 咚 | | | | **咚** |
| 低音 | **高** | 低 | – | 高 | 低 | – | 高 | 低 | – | 高 | 低 | – | **高** |

第 1 格時大鼓和高音同時響起，之後逐漸錯開，到第 13 格才再次重合。因此低音雖然只有三格，卻不容易聽膩：**連續四個高音，與大鼓的距離都不同。**

兩個聲音以不同的長度重複，稱為**複節拍**。

應該寫幾拍？一拍有四格，低音每三格一輪，3 × 4 = 12，所以寫滿十二格（三拍）正好完成循環，再次重複時不會中斷。

## 第二步：重音也以三格為一輪

目前每個音的尖銳程度都相同。讓每三格的第一格特別尖銳，三格一輪的規律就更清楚：把那一格的 `.lpq( )` 提高到 22，另外兩格只有 6。

```morlam name=b bars=3
setcpm(125/4)
drum: kick.hit('X X X X').bank('tr909')
+ acid1: acid.play('g2g1_g2 g1_g2g1 _g2g1_').glide(.06).lpf(500).lpenv(1).lpq('<22 6 6>*16').lpdecay(.15).sustain(.9)
```

`'<22 6 6>*16'` 表示每格換一個數字，依序是 22、6、6，再從頭開始。`*16` 代表一小節更換十六次，正好每格一次。高音每三格出現一次，尖銳的重音也是每三格一次，所以重音總是落在高音。

`.sustain(.9)` 讓音在持續期間保留九成的音量。

## 第三步：加入第二條低音，中間留空五格

第二條低音**每一小節**才重複一次。開頭是一個長音，中間留空五格，最後連續快速彈奏，再滑回下一小節的開頭：

```morlam name=c bars=4
setcpm(125/4)
drum: kick.hit('X X X X').bank('tr909')
+ acid2: acid.play('g1___ ~~~~ ~g3g3g3 _g3~g3  ').glide(.06).lpf(450).lpenv(3).lpq(20).lpdecay(.5).sustain(.9).delay(.5, .5).delaytime(60 / 125)
```

`.delaytime(60 / 125)` 正好是一拍（一分鐘 125 拍，一拍就是 60 除以 125 秒）。每個音的回聲都延遲一拍。開頭長音的回聲，正好落在後面留空的五格裡。最後一拍的兩個音，第一次回聲落在下一小節的第一拍，第二次落在第二拍，那裡也是空的。這正是[第 7 課](#07-echo)的方法：**先留出空格，回聲才聽得清楚。**

## 第四步：讓短音產生爆發感

在原曲中，第二條低音的短音帶有爆發感，目前的寫法還不夠接近。關鍵在於每個音變暗的速度：

- 長音逐漸變暗。
- 短音一開始就最亮，十分之一秒內變暗。

兩種音需要不同的設定，所以拆成兩個聲音，合起來仍是同一條低音：

```morlam name=d bars=4
setcpm(125/4)
drum: kick.hit('X X X X').bank('tr909')
+ function echo(part) {
+   return part.delay(.5, .45).delaytime(60 / 125)
+ }
+ hold: echo(acid.play('g1___ ~~~~ ~~~g3 _~~~  ').glide(.06).lpf(700).lpenv(2.3).lpq(22).lpdecay(.2))
+ burst: echo(acid.play('~~~~ ~~~~ ~g3g3~ ~g3~g3').lpf(700).lpenv(2.6).lpq(16).lpattack(.001).lpdecay(.09).hpf(750).clip(.8).distort('2:.4:asym'))
```

`hold` 是長音，`burst` 是具有爆發感的短音。`echo( )` 把一拍的回聲寫成函式，讓兩個聲音共用。`burst` 的設定如下：

| 寫法 | 作用 | 少了它的影響 |
|---|---|---|
| `.lpattack(.001)` | 千分之一秒內達到最亮 | 刪除後幾乎沒有差別，因為 `acid` 原本就只需要千分之二秒。改成 `.1` 時，開頭會緩慢變亮，失去爆發感 |
| `.lpdecay(.09)` | 不到十分之一秒就變暗 | 時間太長，變成「啊嗚」 |
| `.hpf(750)` | 減少低頻 | 變暗時低頻增加，音量反而變大，最大聲的位置會往後移 |
| `.clip(.8)` | 每個音只持續八成的長度 | 音與音連在一起 |
| `.distort('2:.4:asym')` | 讓聲音變粗，增加高頻泛音 | 太乾淨，不夠尖銳。[第 21 課](#21-rough)會詳細介紹 |

## 第五步：加入一條偏暗的低音

```morlam name=e bars=6
setcpm(125/4)
+ function low() {
+   return hollow.play('~~b2g2 _e2_b2  ').lpf(500)
+ }
+ function first(open) {
+   return acid.play('g2g1_g2 g1_g2g1 _g2g1_').glide(.06).lpf(open).lpenv(1).lpq('<22 6 6>*16').lpdecay(.15).sustain(.9).hpf(150).gain(.85)
+ }
+ drum: kick.hit('X X X X~~x  X X X X').bank('tr909')
+ low: low()
+ acid1: first(saw.rangex(200, 750).slow(6))
```

- `low()` 每兩拍一輪，前兩格留空，讓大鼓先發聲。這條低音偏暗，音也少，所以不會引人注意。
- `first( )` 雖然寫的是 `g1`，`.hpf(150)` 已經減少它的低頻。最低的頻率只留給大鼓和 `low()`，避免幾條低音混在一起。
- 大鼓每兩小節一輪。第一小節的最後一格多打一下，緊接第二小節的第一拍。
- `open` 決定這條低音的亮度。這六小節由暗變亮，**一個音都沒有更換**。

加上第四步的低音，目前共有四種不同的循環長度：

| 聲音 | 每輪幾格 |
|---|---|
| `first` | 3 |
| `low` | 8 |
| `hold` 加 `burst` | 16 |
| 大鼓 | 32 |

## 整首歌

| 段落 | 小節 | 新增的內容 |
|---|---|---|
| `kick` | 6 | 只有大鼓 |
| `low` | 6 | 加入 `low()` 和一拍四下的 hat |
| `hats` | 6 | 每拍中間再加入一個短 hat（`tss()`） |
| `first acid` | 18 | 三格一輪的低音，逐漸變亮 |
| `second acid` | 18 | `hold()` 和 `burst()`，兩小節一輪的「嚓」（`splash()`），很輕的雜訊（`air()`），以及持續的高音（`wire()`） |
| `no floor` | 12 | 拿掉所有的鼓和 `low()`，保留兩條 acid 和高音。最後五小節，雜訊（`air()`）逐漸增強 |
| `everything` | 18 | 大鼓、hat、`low()` 和「嚓」全部回來 |
| `closing` | 12 | 只剩兩條 acid 和高音。後六小節兩條 acid 逐漸變小，高音不變 |

前四個段落每次只加入一兩個聲音，停留足夠的時間才加入下一個。[第 11 課](#11-subtract)先讓聲音全部到齊，再逐一拿掉；這裡則正好相反。

下面這段程式很長，大部分屬於細節，**不需要全部理解**。先看最下方的 `song( )`，順序和上表相同。接著找到 `first()`（第二步的低音，在第五步寫成函式）、`hold()` 和 `burst()`（第四步）。部分數值和前面略有不同，因為這裡依照原曲錄音調整。例如 `first()` 的 `.lpq( )`，前面是 22、6、6，這裡是 16、12、12：原曲的重音沒有那麼明顯，前面刻意加強，是為了方便辨認。

```morlam name=full bars=96 grid=off
setcpm(125/4)

// ── 鼓 ──
function boom(hits, fall) {   // 一個大鼓分四層：往下掉的低音、高八度、敲的那一下、最前面的「喀」
  return stack(
    note('g1').struct(hits).s('sine').penv(30).pdecay(fall).attack(.001).decay(.32).sustain(0).distort('.8:.6').gain(2.7),
    note('g2').struct(hits).s('sine').attack(.02).decay(.25).sustain(0).gain(1.2),
    kick.hit('X').struct(hits).bank('tr909').speed(.7).distort('2:.3').decay(.04).gain(.7),
    kick.hit('X').struct(hits).bank('hard').hpf(2000).decay(.02).gain(1.58),
  )
}
function floor(fall) {   // 每拍一下，第一小節的最後一格多一下
  return boom('<[x@4 x@4 x@4 x@3 x] [x x x x]>', fall)
}
function ticks() {
  return s('white*16').hpf(1500).lpf(8000).gain('[.56 .34]*8').attack(.001).decay(.14).sustain(0)
}
function tss() {
  return s('[~ ~ white ~]*4').hpf(6000).attack(.001).decay(.05).sustain(0).gain(.5)
}
function splash() {   // 兩小節一圈
  return s('<[white white ~ ~ white white ~ ~ ~ ~ ~ ~ ~ ~ ~ white] [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ white white white ~ ~ white]>')
    .hpf(2500).lpf(9000).attack(.002).decay(.4).sustain(0).clip(3).gain(.8).juxBy(.4, x => x.late(.011))
}
function air(level) {   // 很輕的雜訊，把每一下連起來
  return s('pink').hpf(800).gain(level).juxBy(.4, x => x.late(.011))
}
function wire() {   // 一直響的高音 g
  return note('g6').s('sawtooth').hpf(1500).gain(.32)
}

// ── 低音 ──
function low() {
  return hollow.play('~~b2g2 _e2_b2  ').lpf(400).lpenv(2).lpdecay(.12).lpq(3).distort('2:.4')
}
function first(open) {   // 三格一圈
  return acid.play('g2g1_g2 g1_g2g1 _g2g1_').glide(.06).lpf(open).lpenv(.5).lpq('<16 12 12>*16').lpdecay(.08).lpsustain(.15)
    .decay(.4).sustain(.7).clip(.7).distort('1:.5:hard').hpf(120).room(.35).roomsize(4).postgain(1.6)
}
function echo(part) {   // 晚一拍的回聲，加一點殘響
  return part.delay(.5, .45).delaytime(60 / 125).room(.35).roomsize(4)
}
function hold(open) {   // 長的音，慢慢變暗
  return echo(acid.play('g1___ ~~~~ ~~~g3 _~~~  ').glide(.06).lpf(open).lpenv(2.3).lpq(22).lpattack(.01).lpdecay(.2)
    .decay(.12).sustain(.4).clip(.75).release(.02).distort('2:.4:asym').hpf(250).postgain(1.25))
}
function burst(open, sweep) {   // 炸開的音。sweep 是一開頭多亮多少
  return echo(acid.play('~~~~ ~~~~ ~g3g3~ ~g3~g3').lpf(open).lpenv(sweep).lpq(16).lpattack(.001).lpdecay(.09)
    .decay(.08).sustain(.2).clip(.82).release(.02).gain(1.5).hpf(750).distort('2:.4:asym').postgain(1.25))
}

+ song(
+   section('kick', 6, floor('<.03 .03 .03 .03 .09 .09>')),
+   section('low', 6, floor(.09), low(), ticks()),
+   section('hats', 6, floor(.09), low(), ticks(), tss()),
+   section('first acid', 18, floor(.09), low(), ticks(), tss(),
+     first('<450!9 600!3 800!6>').postgain(saw.range(1.3, 2.2).slow(18))),
+   section('second acid', 18, floor(.09), low(), ticks(), tss(), splash(), air(1.3), wire(),
+     first('<450!12 620!3 780!3>'),
+     hold(saw.rangex(380, 1100).slow(18)).postgain(.75),
+     burst('<900!6 1250!12>', '<1.2!6 1.5!6 1.9!6>').postgain('<.8!6 1!12>')),
+   section('no floor', 12, wire(), air('<0!7 .4 1.2 2.4 3.2 3.8>'),
+     first('<450!2 610 630 780 950 1000 1150 1400 1450 1450 1650>').postgain('<1.6!7 1.7 1.8 2 2.2 2.3>'),
+     hold('<700!6 930!6>').postgain('<1.25!6 1.1!6>'),
+     burst('<700!6 1050!6>', '<2.6!6 2.3!6>')),
+   section('everything', 18, floor(.09), low(), ticks(), tss(), splash(), air(1.3), wire(),
+     first('<2000 2100 2250 2350 2350 2300 1450 950 750 620 620 450!7>').postgain('<2.6!7 2.3 2 1.8!9>'),
+     hold('<1200!6 700!6 580!6>').postgain('<.55!6 .9!12>'),
+     burst('<1500!6 1250!6 550!6>', '<1.5!6 1.9!6 2.6!6>').postgain('<.9!12 1.2!6>')),
+   section('closing', 12, wire(),
+     stack(first(450), hold(480), burst(500, 2.6).postgain(1.1)).mul(postgain('<1!6 .5 .42 .35 .3 .25 .2>'))),
+ ).mul(postgain(.38))
```

`'<450!9 600!3 800!6>'` 裡的每個數字對應一小節，`450!9` 代表連續九小節都使用 450。因此同一條低音，在每個段落的亮暗都不同。

段落的長度都是 6 的倍數，這是刻意的安排。三格一輪的低音，每三小節才會正好從小節開頭重新開始；大鼓則是兩小節一輪。3 和 2 都能整除 6，所以每六小節，**所有聲音會同時回到開頭**，在這時轉換段落最自然。

## 三個編排上的決定

1. **兩條 acid 只使用一個音。** 音保持不變，注意力就會集中在亮暗和重音。如果低音每小節都換音，聽眾會先注意到音的變化，忽略亮暗。
2. **`no floor` 拿掉鼓和 `low()`。** 少了大鼓，就很難掌握拍子。最後幾小節 acid 逐漸變亮，雜訊逐漸增強，大鼓回來時，拍子立刻恢復清晰。
3. **沒有額外的主旋律，段落轉換前也很少提示。** 只有 `no floor` 的最後，雜訊逐漸增強，作用和 `riser` 相同。其他時候依靠時間：每個段落都很長，在聽眾習慣之後，才加入新的內容。

## 搭配其他樂器

| 對象 | 使用方式 |
|---|---|
| 三格一輪的低音 | 大鼓必須每一拍都打。如果大鼓也經常離開拍子，就無法掌握拍子的位置 |
| 兩條 acid | 一條的音較多，另一條保留空拍。兩條都很滿，就不容易分辨 |
| 容易記住的短旋律 | 暫時不要加入。確實需要時，放在 `hold` 和 `burst` 都留空的五格 |
| `.indoor( )`（[16](#16-inside)） | 可以用於 `splash()` 或 `burst( )`，避免用於大鼓和 `low()`，保持低音清楚 |
| 段落轉換的聲音（[14](#14-noise)、[15](#15-door)） | 原曲幾乎沒有使用。可以在 `everything` 的第一拍加入 `quake`，聽聽看是否更像 drop |

## 換你試試

1. 在第五步的格子裡，把 `first` 改成五格一輪，寫滿五拍：`'g2g1_g2 g1g2g1_ g2g1g2g1 _g2g1g2 g1_g2g1'`。經過幾小節，才會和大鼓同時回到開頭？（低音每五格一輪，大鼓每三十二格一輪，5 × 32 = 160 格，也就是十小節。）
2. 在第二步的格子裡，只更換 `lpq` 的數字，改成 `'<22 6 6 6>*16'`。低音每三格一輪，22 則每四格出現一次。尖銳的重音還會每次都落在高音嗎？（不會。第一次落在高音，第二次落在低音，第三次遇到 `_`，該格沒有新的音，所以聽不到重音，接著從頭開始。）
3. 在第四步的格子裡，把 `burst` 的 `.lpdecay(.09)` 改成 `.3`，再改成 `.04`。哪一個有爆發感，哪一個像「啊嗚」？
4. 接著在 `burst` 那一行的最後加上 `.indoor(10)`，讓爆發的短音置身倉庫。
5. 更換音高。在第五步的格子裡，把 `' '` 裡所有的 `g` 改成 `a`，`b2` 改成 `c#3`，`e2` 改成 `f#2`（`#` 代表升高半音）。每個音都升高相同的距離，才會保持同一條低音的感覺。

## 聽力小測驗

```quiz
哪一條低音是**三格一輪**？
A: setcpm(125/4)\nd: kick.hit('X X X X').bank('tr909')\nb: acid.play('g2g1_g1 g2g1_g1 g2g1_g1 g2g1_g1').lpenv(2)
B: setcpm(125/4)\nd: kick.hit('X X X X').bank('tr909')\nb: acid.play('g2g1_g2 g1_g2g1 _g2g1_').lpenv(2)
= B。A 的高音每次都和大鼓重合，B 的高音則不斷改變位置。
```

## 本課重點

- 三格一輪的低音，搭配四格一下的大鼓：即使句子很短，也能長時間保持新鮮感。
- 音和重音可以使用相同的循環長度，也可以使用不同的長度。
- 製造爆發感的方法：一開始就最亮，隨即變暗。
- 即使低音只有一個音，只要亮暗持續變化，聲音逐一加入，也能完成整首歌。

:::more 原曲與改編
從錄音測量的內容包括：速度 125、大鼓的位置（含每兩小節多踢的一下）、`low` 的三個音、兩條 acid 的每一格、第二條低音的回聲為一拍，以及各聲音進場的順序。原曲共 282 小節，長九分鐘，這裡縮短為 96 小節，段落的長度由本課程決定。

兩條 acid 在每個段落的亮度，以及 `burst` 變暗的速度，同樣依照錄音測量。

聲音使用 Morlam 的 `acid` 和 `hollow`、鼓的取樣，以及基本的波形和雜訊，並非原曲使用的機器。每個段落的音量和亮度都與原曲比較過，平均相差 4 分貝左右。「嚓」的位置是根據高頻音量增加的時間推測，也是整首歌最不確定的部分。

原曲：Hardfloor（Oliver Bondzio 和 Ramon Zenker），Acperience 1，1992。他們使用的正是第 12 課提到的 TB-303，有時一次使用六台。這裡只有我們的 cover，不包含原曲錄音。

來源：[Hardfloor](https://en.wikipedia.org/wiki/Hardfloor)
:::

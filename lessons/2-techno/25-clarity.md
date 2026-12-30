# 25 · 完整歌曲：Clarity cover

這是 Techno 部分速度最快、大鼓最沉重的一首歌。本課參考網路上的一個 hardstyle 改編版，以 Morlam 的樂器演奏 Zedd 和 Foxes 的《Clarity》。Hardstyle 是一種快速、強勁的舞曲，大鼓本身具有音高（第 20 課的 `hardkick` 就是這種大鼓）。先聽成果：

```listen from=25-clarity-full
Clarity cover
```

這裡會綜合運用第 18 到 24 課的內容。這首歌要解決的問題是：**大鼓很重，旋律也很大聲，如何讓兩者都清楚？**

## 第一步：先寫旋律

原曲由歌手演唱，這裡使用 `beam` 演奏。共八小節，暫時不加入鼓。（速度 141.834 來自錄音的測量，寫成 142 也可以。）

```morlam name=a bars=8
setcpm(141.834/4)
+ function tune() {
+   return '~~~~ g4__~ c5d5__ b4_c5b4  b4___ a4___ a4__~ ~a4_~  g4_a4_ a4___ a4_g4_ g4__~  a4___ b4_g4f#4 f#4___ g4__~  ' +
+     '~~~g4 g4__~ c5d5__ b4_c5b4  b4___ a4___ a4_a4~ ~a4_~  g4_a4_ a4___ a4_g4_ g4__~  a4__~ b4_a4~ f#4___ g4__~'
+ }
+ lead: beam.play(tune())
```

聽第三、四小節和第七、八小節：結尾都停在 `g4`。第一小節的第一拍**留空**，所以下一步加入大鼓之後，每次重新開始都會先聽到大鼓。其他位置的旋律和大鼓會同時響起，但是大鼓很低，旋律很高，因此不會互相遮蓋。

## 第二步：以大鼓當作低音

使用[第 20 課](#20-kick)的 `hardkick`。四小節的低音是 `c a e e`，最後半小節換到 `b`：

```morlam name=b bars=8
setcpm(141.834/4)
function tune() {
  return '~~~~ g4__~ c5d5__ b4_c5b4  b4___ a4___ a4__~ ~a4_~  g4_a4_ a4___ a4_g4_ g4__~  a4___ b4_g4f#4 f#4___ g4__~  ' +
    '~~~g4 g4__~ c5d5__ b4_c5b4  b4___ a4___ a4_a4~ ~a4_~  g4_a4_ a4___ a4_g4_ g4__~  a4__~ b4_a4~ f#4___ g4__~'
}
+ kick: hardkick.play('c2 c2 c2 c2  a1 a1 a1 a1  e1 e1 e1 e1  e1 e1 b1 b1')
lead: beam.play(tune())
+ top: fizz.hit('xxxx xxxx xxxx xxxx').gain(.4)
```

旋律停在 `g` 時，低音是 `e` 或 `b`，而不是 `g`。因此旋律雖然大聲而明亮，仍然帶有一點憂傷。這是本課程的解讀，可以更換低音自行比較（見下方「換你試試」第 2 題）。

## 第三步：讓 `zap` 清楚可聞

drop 之前的那一小節，每一拍都有一個往下墜的 `zap`（[第 15 課](#15-door)）。為了方便辨認，這裡先搭配 drop 的旋律。直接加入時，旋律會蓋過它，所以每一拍都讓旋律短暫降低音量：

```morlam name=c bars=8
setcpm(141.834/4)
function tune() {
  return '~~~~ g4__~ c5d5__ b4_c5b4  b4___ a4___ a4__~ ~a4_~  g4_a4_ a4___ a4_g4_ g4__~  a4___ b4_g4f#4 f#4___ g4__~  ' +
    '~~~g4 g4__~ c5d5__ b4_c5b4  b4___ a4___ a4_a4~ ~a4_~  g4_a4_ a4___ a4_g4_ g4__~  a4__~ b4_a4~ f#4___ g4__~'
}
+ laser: zap.play('d2 d2 d2 d2').orbit(3).duck().duckdepth(.85).duckattack(.36)
lead: beam.play(tune())
```

`.duck()` 通常加在大鼓後面，其實**可以用於任何樂器**：該樂器響起時，其他聲音就會降低音量。`.orbit(3)` 把 `zap` 放到獨立的聲道，否則 `zap` 也會降低自己的音量。

| 寫法 | 作用 | 選擇這個數字的原因 |
|---|---|---|
| `.duckdepth(.85)` | 降低多少音量 | 旋律幾乎靜音，`zap` 才聽得清楚 |
| `.duckattack(.36)` | 幾秒後恢復 | 一拍是 0.42 秒，正好在下一拍之前恢復 |

拿掉 `.duck()` 再聽。音完全沒有改變，`zap` 卻幾乎聽不到。所以**某個聲音聽不清楚時，除了調高它的音量，也可以降低其他聲音的音量**。

## 第四步：開頭偏暗，逐漸變亮

```morlam name=d bars=8
setcpm(141.834/4)
+ function chords(open) {
+   return strings.play('[c3,g3,c4,e4,g4,b4] _ _ _  [a2,e3,c4,e4,g4,a4] _ _ _  [e3,b3,e4,g4,b4] _ _ _  [e3,b3,e4,g4,b4] _ [d3,a3,d4,f#4,a4] _')
+     .attack(.03).release(.25).hpf(150).lpf(open)
+ }
+ pad: chords('<700 700 900 1200 2200 4500 12000 9000>').gain(.5)
+ low: sawbass.play('c2 _ _ _  a1 _ _ _  e1 _ _ _  e1 _ d2 _').gain(.6).mask('<0 0 0 1 1 1 1 0>')
```

控制亮暗的數字從 700 開始，前面變化較慢，後面較快，第七小節最亮，最後一小節稍微降低（[第 8 課](#08-light)）。前三小節沒有低音，第四小節才進場；最後一小節再次拿掉低音，接下來大鼓進場時就更有力（[第 11 課](#11-subtract)、[第 24 課](#24-contrast)）。

第一個和弦寫了六個音，實際上只有 `c e g b` 四個不同的音，其中有些在不同的八度重複，聽起來更寬廣。

## 整首歌

| 段落 | 小節 | 低音 | 內容 |
|---|---|---|---|
| `opening` | 8 | 長音 | 逐漸變亮，最後一小節低音停止，由 `zap` 接替 |
| `drop` | 16 | 以大鼓當作低音 | 換成另一條旋律，所有聲音都在 |
| `rest` | 8 | 長音 | 沒有旋律和大鼓。和弦的音逐一演奏（琶音），背景有小聲的長和弦 |
| `opening` | 8 | 長音 | 再次出現，這次從一開始就比較亮 |
| `drop` | 16 | 以大鼓當作低音 | 全部回來 |

下面這段程式很長，大部分屬於細節，**不需要全部理解**。先看最下方的 `song( )`，順序和上表相同。接著找到 `dropTune()`（第一步的旋律）和 `chords()`（第四步的和弦）。其餘部分用來調整音色，讓聲音更接近參考的改編版。

```morlam name=full bars=56 grid=off
setcpm(141.834/4)

// ── 大鼓拆開 ──
function hardKnock(hits, level = 1) {
  return stack(
    s('sine').struct(hits).note(35).penv(26).pdecay(.06).attack(.001).decay(.14).sustain(0).release(.01).gain(.6),
    s('sine').struct(hits).note(74).penv(7).pdecay(.015).attack(.001).decay(.09).sustain(0).release(.01).distort('5:.09:hard'),
    s('white').struct(hits).attack(.001).decay(.11).sustain(0).bpf(600).bpq(1.2).distort('9:.15:hard'),
    s('white').struct(hits).attack(.001).decay(.19).sustain(0).hpf(500).lpf(9000).gain(.55),
  ).orbit(1).postgain(level)
}
function hardTail(roots, hits = 'x x x x', level = 1) {
  return note(roots).struct(hits).s('sawtooth').attack(.012).release(.012).late(.055).clip(.8).lpf(130).ftype('24db').distort('1.6:.62:soft').orbit(1).postgain(level)
}
function heldBass(roots, level = 1) {
  return note(roots).s('sawtooth').attack(.01).release(.03).lpf(560).lpq(.7).ftype('12db').gain(1.5).orbit(2).postgain(level)
}
function makeRoom(hits, orbits = '2', depth = .75, back = .11) {
  return s('sine').struct(hits).note(24).decay(.001).sustain(0).gain(0).duckorbit(orbits).duckdepth(depth).duckattack(back).orbit(9)
}

// ── 旋律 ──
function verseTune() {
  return '~~~~ f#4_g4_ ___~ ~~d4~  g4__~ g4a4_a4 ____ ___~  ~~~~ f#4g4__ _g4_~ ~~d4_  d4e4__ g4___ b4c5__ b4___  ' +
    '~~~~ f#4_g4~ g4___ ~~d4_  g4___ _~a4~ a4___ a4__~  a4___ g4__~ g4___ d4___  d4e4__ g4___ b4c5__ b4___'
}
function verseSlides() {
  return '<[0 [-5 -1] 0 -2] [-3 [0 -2 0 1] 0 0] [0 [1 -1 0 0] 0 -1] [[-2 -2] -3 [-4 -1 0 0] 1] [0 [-3 -1] -2 -4] [-5 0 -2 0] [0 -2 -2 5] [[-4 -2] -3 [-4 -1 0 0] 1]>'
}
function dropTune() {
  return '~~~~ g4__~ c5d5__ b4_c5b4  b4___ a4___ a4__~ ~a4_~  g4_a4_ a4___ a4_g4_ g4__~  a4___ b4_g4f#4 f#4___ g4__~  ' +
    '~~~g4 g4__~ c5d5__ b4_c5b4  b4___ a4___ a4_a4~ ~a4_~  g4_a4_ a4___ a4_g4_ g4__~  a4__~ b4_a4~ f#4___ g4__~'
}
function dropSlides() {
  return '<[0 0 [-6 -2 0 0] [3 0 1 1]] [0 2 0 0] [[-2 0 2 0] 0 [0 2] 0] [1 [0 0 4 1] 0 -1] [0 0 [-6 -2 0 0] [3 0 1 1]] [0 2 0 0] [[-2 0 -2 0] 0 [0 2] 0] [1 [0 0 2 0] -3 -1]>'
}
function singer(notes, slides, level, bright, bottom) {
  return beam.play(notes).penv(slides).pdecay(.09).hpf(bottom).lpf(bright).ftype('24db').room(.18).roomsize(2).orbit(5).gain(level)
}

// ── 和弦 ──
function wide(part, amount = .9) {
  return part.juxBy(amount, x => x.add(note(.09)).late(.004))
}
function chords(level, bright) {
  return wide(strings.play('[c3,g3,c4,e4,g4,b4] _ _ _  [a2,e3,c4,e4,g4,a4] _ _ _  [e3,b3,e4,g4,b4] _ _ _  [e3,b3,e4,g4,b4] _ [d3,a3,d4,f#4,a4] _')
    .attack(.03).release(.25).phaserdepth(0).hpf(150).lpf(bright)).orbit(6).gain(level)
}
function air(level, bright) {
  return wide(supersaw.play('[e4,g4,b4,e5] _ _ _  [e4,g4,a4,c5] _ _ _  [e4,g4,b4,e5] _ _ _  [e4,g4,b4,e5] _ [d4,f#4,a4,d5] _').attack(.01).release(.05).hpf(750).ftype('24db').lpf(bright)).orbit(6).gain(level)
}
function arpeggio(level) {
  return wide(stack(arpNotes(pluck), arpNotes(pluck).down().gain(.8)).lpf(5000).delay(.25).delaytime(.3173).delayfeedback(.35).room(.3)).orbit(7).gain(level)
}
function arpNotes(synth) {
  return synth.play('b5g5 e5b5 g5e5 b5g5  c6a5 e5c6 a5e5 c6a5  b5g5 e5b5 g5e5 b5g5  e5b5 g5e5 a5f#5 d5a5')
}
function lowNotes(level) {
  return wide(heldBass('<c2 a1 e1 [e1 d2]>', level))
}

// ── 鼓和標點 ──
function floor(knock, tail) {
  return stack(
    hardKnock('x x x x', "<1!14 [.9 .8 .7 .62] [.55 .5 .44 .4]>".mul(knock)),
    kickBody("<1!14 [.8 .7 .62 .55] [.45 .36 .3 .22]>".mul(knock)),
    hardTail('<c2 a1 e1 [e1 b1]>', 'x x x x', "<1!14 [.8 .7 .62 .55] [.45 .36 .3 .22]>".mul(tail)),
    makeRoom('x x x x', '5', .75, .12), makeRoom('x x x x', '6', .75, .18),
  )
}
function kickBody(level) {
  return s('pink*4').late(.009).attack(.008).decay(.1).sustain(0).release(.01).hpf(70).lpf(330).gain(4.5).orbit(1).postgain(level)
}
function shine(level) {
  return fizz.hit('xxxx xxxx xxxx xxxx').orbit(8).gain(level)
}
function pews(level, room = .85) {
  return stack(zap.play('d2 d2 d2 d2').orbit(3).postgain(level), makeRoom('x x x x', '5', room, .36))
}
function doors(level) {
  return stack(toll.play('b5 _ _ _').once().orbit(4).gain(level), quake.play('e1 _ _ _').once().orbit(10).gain(level))
}

// ── 段落 ──
function opening(leadBright, padBright, body, bassIn, bell) {
  return section('opening', 8,
    singer(verseTune(), verseSlides(), "<.7!4 .65 .95 1.25 .95>", leadBright, 100),
    chords(.17 * body, padBright).mask("<1!7 0>"),
    air(.22 * body, padBright).mask("<1!7 0>"),
    lowNotes(.16).mask(bassIn),
    pews(.5).mask("<0!7 1>"),
    toll.play('b5 _ _ _').once().orbit(4).gain(bell),
  )
}
function drop() {
  return section('drop', 16, singer(dropTune(), dropSlides(), 1.05, 18000, 650), chords(.2, 2500), air(.52, 18000), shine(.75), floor(.5, .75), doors(.5))
}
function rest() {
  return section('rest', 8, arpeggio(.26), chords(.17, 1500), lowNotes(.27))
}

+ song(
+   opening("<700 700 1000 1200 1700 3800 9000 12000>", "<700 700 900 1200 2200 4500 12000 9000>", 1, "<0 0 0 1 1 1 1 0>", 0),
+   drop(),
+   rest(),
+   opening("<3000 1800 2200 2600 2300 5000 9000 14000>", "<3000 2000 2600 3000 3600 8000 14000 9000>", 1.4, "<1!7 0>", .3),
+   drop(),
+ ).mul(postgain(.85))
```

## 大鼓的製作方式

整首歌裡沒有使用 `hardkick`，因為這個大鼓由幾個部分組成，可以分別調整：

| 函式 | 負責的部分 |
|---|---|
| `hardKnock` | 開頭的敲擊聲，加入大量失真（[第 21 課](#21-rough)） |
| `kickBody` | 中段較悶的聲音 |
| `hardTail` | 具有音高的長尾音，也就是低音 |
| `makeRoom` | 本身沒有聲音，只負責讓其他聲音降低音量 |

`hardkick` 就是把前三個部分合成一個樂器。一般情況使用 `hardkick` 即可，需要調整細節時才拆開。

## 為什麼這樣編排

1. **`opening` 和 `drop` 使用兩條不同的旋律。** 第一條比較低，音較少；第二條比較高，音較多，音量也較大。
2. **`rest` 同時拿掉旋律和大鼓。** 前面十六小節都很飽滿，先減少聲音八小節，再用八小節的 `opening` 逐漸變亮，第二次 `drop` 才會再次顯得有力。
3. **每一段 `drop` 的最後兩小節，大鼓每拍逐漸變小。** 這樣銜接到安靜的段落時，不會太突然。

| 搭配對象 | 使用方式 |
|---|---|
| `hardkick` 和旋律 | 大鼓很沉重，旋律適合使用長音 |
| `zap` 和旋律 | 需要突顯哪個聲音，就把 `.duck()` 加在它後面 |
| 寬廣的和弦（`.juxBy( )`，[第 11 課](#11-subtract)） | 放在左右兩側，中間留給大鼓和旋律 |
| `toll`、`quake`（[第 15 課](#15-door)） | 只在 `drop` 的第一拍響一次。`toll` 也會在第二次 `opening` 的開頭小聲響一次 |

## 換你試試

1. 把 `.duckattack(.36)` 改成 `.05`，再改成 `.8`。太快和太慢，分別會產生什麼問題？
2. 把 `hardkick` 的四小節換成 `g1 g1 g1 g1  a1 a1 a1 a1  c2 c2 c2 c2  d2 d2 d2 d2`。旋律完全沒有改變，聽起來還一樣嗎？
3. 拿掉 `song( )` 裡的 `rest()`。第二次 `drop` 是否還同樣有力？
4. 換成自己的旋律。規則：第一拍留空，最高音每四小節只出現一次。

## 聽力小測驗

```quiz
哪一段的旋律，在 `zap` 響起時**降低了音量**？
A: setcpm(142/4)\nlaser: zap.play('d2 d2 d2 d2').orbit(3)\nlead: beam.play('g4 _ _ _  a4 _ _ _')
B: setcpm(142/4)\nlaser: zap.play('d2 d2 d2 d2').orbit(3).duck().duckdepth(.85).duckattack(.36)\nlead: beam.play('g4 _ _ _  a4 _ _ _')
= B。旋律每一拍都短暫降低音量，所以 `zap` 很清楚。
```

## 本課重點

- 大鼓可以當作低音，也可以拆成幾個部分分別調整。
- `.duck()` 可以用於任何樂器。
- 旋律相同時，更換低音就會帶來不同的感覺。

:::more 參考的版本與改編的部分
測量的對象是網路上的一個 hardstyle 改編版，並非 Zedd 的原版：速度 141.834、段落、兩條旋律的音和節奏、和弦、低音，以及大鼓和雷射聲的位置，都來自錄音的測量。所有聲音都使用 Morlam 的樂器，原本演唱的部分由 `beam` 演奏。

原曲：Zedd feat. Foxes，Clarity，2012。這裡只有我們的 cover，不包含原曲錄音和歌詞。
:::

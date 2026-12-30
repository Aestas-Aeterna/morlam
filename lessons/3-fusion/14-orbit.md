# 14 · 第五首歌：Fon Sai Jai synthwave

保留[第 12 課](#12-song)那首歌的**旋律和低音**，更換其他聲音，改編成 synthwave。Synthwave 是重現一九八〇年代合成器音色的電子音樂：低音持續向前推進，和弦非常飽滿。先聽成果：

```listen from=14-orbit-full
Fon Sai Jai synthwave
```

是否聽得出是同一首歌？這種做法稱為**改編**：保留某些元素，更換其餘的部分。

## 保留與更換的部分

| 項目 | 第 12 課 | synthwave |
|---|---|---|
| 旋律 | `call()` | **幾乎相同**，只有段落轉換前的最後一小節不同 |
| 低音的順序 | 十小節一輪 | **相同** |
| 緩慢的鼓 | 有 | **相同**，只出現一次 |
| 速度 | 130 | 122，稍慢 |
| 和弦 | 兩個音 | 四個音，更飽滿 |
| 低音的節奏 | 緩慢的段落很少，快速的段落避開拍子 | 每拍四下，持續推進 |
| 新增的內容 | | 訊號聲、星星、以合成器演奏的主旋律 |
| 主音 | 只有 `E` | 中間換到 `G`，再回到 `E` |

前三項最能讓人認出這首歌，因此保持不變。**改編的第一步，是決定保留什麼。**

## 第一步：音不變，和弦持續更換

開頭先出現一個不斷重複的高音，像訊號一樣：

```morlam name=a bars=4
setcpm(122/4)
+ signal: chip.play('b5~ b5~ b5~ b5~').lpf(2600).room(.5).size(.6).delay(.25).pan(sine.slow(8)).gain(.5)
+ sky: strings.play('[c3,g3,b3,e4] _ _ _  [d3,a3,d4,f#4] _ _ _  [b2,f#3,a3,d4] _ _ _  [e3,b3,e4,g4] _ _ _').attack(.6).release(1.2).lpf(1500).room(.4).size(.6).gain(.6)
```

這裡共有四個和弦，訊號始終是 `b`。`b` 與四個和弦都協調，但是每次更換和弦，聽起來的感覺都略有不同。這與[「從 0 開始」第 9 課](course-0-trunk.html#09-home)的 drone 相反：該課的低音不動，旋律移動；這裡則是高音不動，和弦移動。

## 第二步：三個音為一組

```morlam name=b bars=4
setcpm(122/4)
+ function threes(a, b, c) {
+   return `${a}${b}${c}${a} ${b}${c}${a}${b} ${c}${a}${b}${c} ${a}${b}${c}${b}  `
+ }
+ beat: kick.hit('X X X X').bank('tr909')
+ stars: pluck.play(threes('e5', 'g5', 'b5') + threes('d5', 'f#5', 'a5') + threes('d5', 'f#5', 'b5') + threes('e5', 'g5', 'b5')).hpf(500).lpf(3800).delay(.3).gain(.6)
sky: strings.play('[c3,g3,b3,e4] _ _ _  [d3,a3,d4,f#4] _ _ _  [b2,f#3,a3,d4] _ _ _  [e3,b3,e4,g4] _ _ _').attack(.6).release(1.2).lpf(1500).room(.4).size(.6).gain(.6)
```

三個音為一組，但是一拍有四格，所以前四組分別從一拍的第一、第四、第三、第二格開始，位置都不同。[Acperience](course-2-techno.html#17-acperience) 也使用三格一輪的低音，需要三小節才會回到第一拍。這裡每小節的最後一組多一個音，`3+3+3+3+4` 正好是十六格，**每小節都會回到第一拍**。

## 第三步：旋律相同，更換樂器

```morlam name=c bars=4
setcpm(122/4)
lai('yai', 'E')
+ function start() {
+   return '2_ 21 2_ 34  5_ 43 3 _  4_ 54 3_ 23  1 _ _ ~5-  '
+ }
+ beat: kick.hit('X X X X').bank('tr909').duck()
+ pilot: lead.play(start()).down().lpf(900).lpenv(2.2).lpdecay(.3).lpq(8).distort('1.4:.5').room(.35).size(.6).delay(.2).gain(.8)
+ bass: sawbass.play('c2c2c3c2 c2c2c3c2 c2c2c3c2 c2c2c3c2  d2d2d3d2 d2d2d3d2 d2d2d3d2 d2d2d3d2  b1b1b2b1 b1b1b2b1 b1b1b2b1 b1b1b2b1  e2e2e3e2 e2e2e3e2 e2e2e3e2 e2e2e3e2').lpf(420).lpenv(1.5).lpdecay(.09).decay(.11).sustain(.25).gain(1.2)
```

旋律沒有改變，只是把 phin 換成 `lead`。`lead` 通常高一個八度，加上 `.down()` 就會與 phin 相同。接著讓每個音的開頭短暫變亮（[Techno 12](course-2-techno.html#12-mouth)），再加入少許失真（[Techno 21](course-2-techno.html#21-rough)）。

## 第四步：延長四個音，形成新的旋律

旋律開頭有一段從 `2` 走到 `5`，經過 `2 3 4 5` 四個音。把這四個音延長，並更換下方的和弦：

```morlam name=d bars=8
setcpm(122/4)
lai('yai', 'E')
+ function anthem() {
+   return "2 _ 3 4  5 _ _ _  4 _ 3 2  1 _ _ _  2 _ 3 4  5 _ 1' _  4 _ _ 3  3 _ _ ~  "
+ }
+ pilot: lead.play(anthem()).down().lpf(900).lpenv(2.2).lpdecay(.3).lpq(8).room(.35).size(.6).delay(.2).gain(.8)
+ sky: strings.play('[g2,d3,b3,g4] _ _ _  [d3,a3,d4,f#4] _ _ _  [e3,b3,e4,g4] _ _ _  [c3,g3,b3,e4] _ _ _  [g2,d3,b3,g4] _ _ _  [d3,a3,d4,f#4] _ _ _  [c3,g3,b3,e4] _ _ _  [c3,g3,b3,e4] _ _ _').attack(.6).release(1.2).lpf(2200).room(.4).size(.6).gain(.6)
```

這一段的主音換成 `G`。`E` 和 `G` 使用相同的五個音，所以旋律不必更換，只需要更換低音和和弦（[「從 0 開始」第 14 課](course-0-trunk.html#14-homes)）。`G` 聽起來比較明亮，因此這一段最開闊。（`lai` 沒有修改，所以數字 `1` 仍是 E。這一段的主音 G 是數字 `2`，低音從 `g` 開始，聽起來才像更換了主音。）

## 整首歌

| 段落 | 小節 | 內容 |
|---|---|---|
| `signal` | 10 | 訊號、和弦，khaen 演奏旋律的主要音 |
| `engines` | 10 | 低音進場，逐漸變亮 |
| `dance` | 10 | phin 演奏旋律，搭配原本緩慢的鼓 |
| `dance 2` | 10 | 完整的旋律、快速的鼓、更多樂器 |
| `countdown` | 10 | 小鼓越來越密，最後空一拍 |
| `liftoff` | 10 | 旋律換成 `lead` |
| `orbit` | 16 | 主音換到 `G`，旋律延長，phin 在長音時回應 |
| `weightless` | 10 | 沒有大鼓，so 演奏旋律，最後小鼓再次越來越密 |
| `everyone` | 20 | 全部樂器 |
| `signal lost` | 8 | 一聲鑼，訊號逐漸變小 |

```morlam name=full bars=114 grid=off
setcpm(122/4)
lai('yai', 'E')

// ── 旋律 ──
function call(ending = '~4 32 1_ 5-_') {
  return '2_ 21 2_ 34  5_ 43 3 _  4_ 54 3_ 23  1 _ _ ~5-  2_ 21 2_ 34  2 1 5- 2  4 _ _ ~  ~4 54 3_ 5_  4 _ _ ~  ' + ending + '  '
}
function turning() {
  return '~4 3_ 4_ 5#-_'
}
function calm() {
  return '2 _ 1 2  5 _ 3 _  4 _ 3 2  1 _ _ _  2 _ 1 2  2 1 5- _  4 _ _ _  ~ 4 3 5  4 _ _ _  ~ 3 1 5-  '
}
function reply() {
  return '~ ~ ~ ~  '.repeat(6) + '~ ~4 5_ 4_  3_ _~ ~ ~  ~ ~4 32 34  3_ 4_ _ ~  '
}
function riff() {
  return '1~~2 ~~3~ ~2~~ 1~5-~  1~~2 ~~3~ ~4~~ 3~2~  '.repeat(4) + '4~~3 ~~4~ ~3~~ 4~5#-~  4~~3 ~~4~ ~3~~ ~~~~  '
}
function anthem() {
  return "2 _ 3 4  5 _ _ _  4 _ 3 2  1 _ _ _  2 _ 3 4  5 _ 1' _  4 _ _ 3  3 _ _ ~  " +
    "2 _ 3 4  5 _ _ 1'  2' _ 1' 5  1' _ _ _  5 _ 4 3  3 _ _ _  4 _ _ _  4 _ 5#- _  "
}
function answers() {
  return '~ ~ ~ ~  ~ ~5 43 45  ~ ~ ~ ~  ~ ~1 23 21  ~ ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ 32 12 34  ' +
    '~ ~ ~ ~  ~ 43 45 ~  ~ ~ ~ ~  ~ ~1 23 45  ~ ~ ~ ~  ~ 32 34 ~  ~ 43 23 4_  ~ ~ ~ ~  '
}

// ── 和弦 ──
function chord(name) {
  return {
    C: ['c2', '[c3,g3,b3,e4]', ['e5', 'g5', 'b5']],
    D: ['d2', '[d3,a3,d4,f#4]', ['d5', 'f#5', 'a5']],
    Bm: ['b1', '[b2,f#3,a3,d4]', ['d5', 'f#5', 'b5']],
    Em: ['e2', '[e3,b3,e4,g4]', ['e5', 'g5', 'b5']],
    G: ['g1', '[g2,d3,b3,g4]', ['d5', 'g5', 'b5']],
    Bsus: ['b1', '[b2,f#3,a3,e4]', ['e5', 'f#5', 'b5']],
    B7: ['b1', '[b2,f#3,a3,d#4]', ['d#5', 'f#5', 'b5']],
  }[name]
}
function lap(ending = 'Bsus') {
  return ['C', 'D', 'Bm', 'Em', 'C', 'C', 'Bsus', 'Bsus', ending, ending].map(chord)
}
function wide() {
  return ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'C', 'G', 'D', 'Em', 'C', 'C', 'D', 'Bsus', 'B7'].map(chord)
}

// ── 機器 ──
function sky(chords, level, from = 500, to = 2200) {
  return strings.play(chords.map(c => `${c[1]} _ _ _  `).join('')).attack(.6).release(1.2)
    .lpf(sine.range(from, to).slow(chords.length)).hpf(140).add(note(sine.range(-.06, .06).slow(5)))
    .juxBy(.9, x => x.add(note(.09)).late(.006)).room(.4).size(.6).gain(level)
}
function threes([a, b, c]) {
  return `${a}${b}${c}${a} ${b}${c}${a}${b} ${c}${a}${b}${c} ${a}${b}${c}${b}  `
}
function stars(chords, level, open = 3800) {
  return pluck.play(chords.map(c => threes(c[2])).join('')).hpf(500).lpf(open).delay(.3).delaytime(.75 * 60 / 122).delayfeedback(.4)
    .juxBy(.7, x => x.add(note(.06)).late(.002)).gain(level)
}
function engine(chords, level, open = 320) {
  return sawbass.play(chords.map(([b]) => `${b}${b}${up(b)}${b} `.repeat(4) + ' ').join(''))
    .lpf(open).lpenv(1.5).lpdecay(.09).lpq(3).decay(.11).sustain(.25).release(.03).gain(level)
}
function up(name) {
  return name.slice(0, -1) + (Number(name.slice(-1)) + 1)
}
function signal(level, beat = 'b5~') {
  return chip.play(`${beat} ${beat} ${beat} ${beat}`).lpf(2600).room(.5).size(.6).delay(.25).pan(sine.slow(8)).gain(level)
}
function pilot(notes, level) {
  return lead.play(notes).lpf(900).lpenv(2.2).lpdecay(.3).lpq(8).distort('1.4:.5').room(.35).size(.6).delay(.2).delaytime(.75 * 60 / 122).gain(level)
}

// ── 鼓 ──
function heartbeat(level) {
  return kick.hit('x ~ x ~').bank('tr909').lpf(140).gain(level).duck().duckdepth(.5)
}
function halfTime(level) {
  return stack(
    kick.hit('X x ~ x~x~').bank('tr909').gain(level * 1.3).duck().duckdepth(.6).duckattack(.16),
    snare.groove('half').bank('kit80').gain(level * 2).room(.35).roomsize(1.5),
    hat.groove('eighth').bank('tr909').gain(level * .4),
  )
}
function rocket(level) {
  return stack(
    kick.groove('four').bank('tr909').gain(level * 1.4).duck().duckdepth(.85).duckattack(.16),
    snare.hit('~ X ~ X').bank('kit80').gain(level * 2.1).room(.35).roomsize(1.5),
    hat.hit('xxXx xxXx xxXx xXxx').bank('tr909').gain(level * .35).juxBy(.3, x => x.late(.005)),
  )
}
function toms(level) {
  return tom.hit('~ ~ ~ ~  '.repeat(4) + '~ ~ tt~o ooxx  ').bank('kit80').room(.35).roomsize(1.5).gain(level)
}
function village(level) {
  return stack(ching.hit('~o ~o ~o ~o').gain(.8), klong.groove('seung').fill(5).hpf(260).gain(.5)).gain(level)
}
function hitOne() {
  return [crash.hit('X ~ ~ ~').bank('hard').gain(.45).once(), impact.hit('X ~ ~ ~').gain(.45).once()]
}
function countdown(quiet) {
  return [
    snare.hit('~ ~ ~ ~  '.repeat(quiet) + 'x x x x  xx xx xx xx  xxxx xxxx xxxx xxxx  xxxx xxxx xxxx ~').bank('kit80').gain(.9),
    riser.play('~ ~ ~ ~  '.repeat(quiet) + '1 _ _ _  _ _ _ _  _ _ _ _  _ _ _ ~').gain(.4),
  ]
}

// ── 樂手 ──
function lute(notes, amount, level) {
  return phinelec.play(notes).style(amount, { drone: false }).room(.25).size(.6).gain(level)
}
function reeds(notes, level) {
  return khaen.play(notes).style({ drone: false }).room(.5).size(.6).gain(level)
}
function crowd(level) {
  return stack(
    ponglang.follow(phin.play(call()), 'eighth').gain(.6),
    so.follow(phin.play(call()), 'beat').gain(.8),
  ).gain(level)
}

// ── 飛行 ──
+ song(
+   section('signal', 10, signal(.6), reeds(calm(), 1.2), khaen.drone().gain(.4), sky(lap(), .5, 300, 1200)),
+   section('engines', 10, signal(.4), heartbeat(1.2), engine(lap(), 1.1, saw.rangex(120, 320).slow(10)), sky(lap(), .5), reeds(reply(), 1.2), stars(lap(), .2, saw.rangex(700, 3000).slow(10))),
+   section('dance', 10, lute(calm(), 0, 1.4), reeds(reply(), 1.5), halfTime(1), village(.7), engine(lap(), 1.4), sky(lap(), .45)),
+   section('dance 2', 10, lute(call(), .2, 1.7), reeds(reply(), 1.6), crowd(.5), rocket(1), village(.8), toms(1.6), engine(lap(), 1.7), sky(lap(), .45), stars(lap(), .2)),
+   section('countdown', 10, pluck.play(riff()).lpf(saw.rangex(400, 5000).slow(10)).room(.3).size(.6).gain(.7), signal(.5), countdown(6), heartbeat(1.1), sky(lap('B7'), .55), village(.6)),
+   section('liftoff', 10, pilot(call(), .8).down(), reeds(reply(), 1.7), rocket(1.3), toms(1.8), village(.6), engine(lap(), 2.2, 420), sky(lap(), .5), stars(lap(), .27), hitOne()),
+   section('orbit', 16, pilot(anthem(), .75).down(), lute(answers(), .3, 1.6), rocket(1.2), village(.7), engine(wide(), 2, 420), sky(wide(), .6, 900, 2600), stars(wide(), .27), hitOne()),
+   section('weightless', 10, so.play(call()).room(.6).size(.6).gain(.9), signal(.6), khaen.drone().gain(.4), sky(lap(), .6, 400, 1500), stars(lap(), .15, 1500), countdown(6)),
+   section('everyone', 20, lute(call() + call(turning()), .3, 1.8), reeds(reply(), 1.7), crowd(.6), rocket(1.3), toms(1.8), village(.8), engine([...lap(), ...lap('B7')], 2.2, 420), sky([...lap(), ...lap('B7')], .5), stars(lap(), .27).mask('<1!10 0!10>'), pilot(call(turning()), .55).mask('<0!10 1!10>'), hitOne()),
+   section('signal lost', 8, signal(saw.range(.6, .03).slow(8)), reeds('[1,4] _ _ _  _ _ _ _  2 _ 1 2  5- _ _ _  1 _ _ _  _ _ _ _  _ _ ~ ~  ~ ~ ~ ~', 1), sky(['Em', 'Em', 'C', 'D', 'Em', 'Em', 'Em', 'Em'].map(chord), .5, 1500, 400), khong.play('1 _ _ _').once().gain(.7)),
+ ).postgain(.35)
```

程式很長，閱讀的方法與第 12 課相同：先看最下方的 `song( )`，再往上尋找需要的函式。

`chord( )` 是一張對照表：提供和弦的名稱，就會得到低音、和弦、星星各自要演奏的音。因此三種樂器一定會同時更換和弦。`Bm`、`Bsus` 是和弦的名稱：第一個字母是低音，後面的字母代表和弦的種類。`.map(chord)` 會把清單裡的每個名稱都對照一次，`...lap()` 會放入整個清單，`1!10` 表示連續十次 `1`。暫時不理解這些寫法也沒關係，仍然可以修改旋律和 `song( )`。

## 為什麼這樣編排

1. **每個段落都有廟會的樂器。** 每一段至少包含 `ching`、`klong`、phin、khaen 其中之一。旋律換成 `lead` 時，仍然聽得到廟會的聲音。
2. **背景持續變化，phin 保持穩定。** 和弦逐漸變亮或變暗，訊號左右移動。主旋律保持穩定，才容易聽清楚。
3. **`5#` 只在段落轉換之前出現。** `#` 表示升高半音，`5#-` 就是低音的 `5` 再升高半音，也就是比主音低半音，不屬於 `yai` 的五個音。它只出現在 `countdown`、`orbit`、`everyone` 這三段的最後兩小節。聽到這個音，就會期待回到 `1`，因此很適合銜接到下一段。

## 搭配的原則

| 元素 | 搭配 | 原因 |
|---|---|---|
| 固定不變的音 | 持續更換的和弦 | 音沒有改變，但是每次更換和弦，感覺都不同 |
| 三個音一組的星星 | 每拍一下的大鼓 | 大鼓很清楚，星星錯開位置也不會混亂 |
| 飽滿的和弦 | 裝飾音很少的 phin | 背景已經有很多音，主旋律要簡單 |
| 延長的旋律 | 前面出現過的旋律 | 主要音相同，所以第一次聽也覺得熟悉 |

## 換你試試

1. 使用第 12 課的歌，一次只更換一項：先把 `lute` 裡的 `phinelec` 改成 `lead`，聽一次；再把 `haze` 裡的 `strings` 改成 `cosmos`；最後把 `setcpm(130/4)` 改成 `setcpm(110/4)`。旋律、低音的順序和鼓都保持不變。
2. 把第一步的訊號改成 `d5~`，再改成 `f#5~`。在哪一個和弦會變得不協調？（`f#5` 在第一個和第四個和弦不協調，因為這兩個和弦都包含 `g`，兩個音只相差半音。）
3. 把 `orbit` 裡的三個 `wide()` 都改成 `lap()`，小節數改成 10，和弦就會回到原本的一組。聽起來還同樣開闊嗎？
4. 更換主題：海底、下雨的城市、老舊的收音機。先寫下**保留哪三項**，再開始改編。

## 本課重點

- 改編：先決定保留什麼，其餘都可以更換。
- 音保持不變，和弦持續更換，也能產生豐富的變化。
- 延長旋律的主要音，就能形成新的旋律。

:::more 原曲與改編的部分
以下內容來自公開的 30 秒試聽片段的測量：十小節一輪的和弦、緩慢的鼓。旋律、synthwave 的部分和段落順序都是本課程的創作。原曲是 มนต์แคน แก่นคูน 和 เบิ้ล ปทุมราช 的 ฟ้อนใส่ใจ。
:::

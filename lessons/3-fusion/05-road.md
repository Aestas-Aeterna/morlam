# 5 · 第一首歌：雨後的公路

學完四課之後，現在完成第一首歌。兩邊的樂器都會用到，功能相同的只保留一個。

```listen from=05-road-full
雨後的公路，共六十二小節
```

這首歌描寫雨中開車：雨刷來回擺動，雨停之後道路變得開闊，天亮時回到家。

| 段落 | 小節 | 鼓 | 內容 | 對應課程 |
|---|---|---|---|---|
| `radio` | 8 | 無 | khaen 獨奏，後半加入雨刷 | [廟會 4](course-1-morlam.html#04-hands) |
| `driving` | 8 | 緩慢 | phin 演奏旋律，khaen 在停頓處回應 | [2](#02-floors)、[3](#03-talk) |
| `heavy rain` | 8 | 快速 | 旋律升高，低音避開大鼓 | [Techno 19](course-2-techno.html#19-dodge) |
| `rest stop` | 8 | 最後一小節才有長鼓 | 只剩 so、drone 和雨刷，雨刷逐漸停止 | [Techno 11](course-2-techno.html#11-subtract) |
| `open road` | 12 | 快速 | 旋律改為三拍一句，主音換到 `D` | [廟會 8](course-1-morlam.html#08-river) |
| `morning` | 8 | 快速 | 原本的旋律回來，主音仍是 `D` | [4](#04-rooms) |
| `home` | 8 | 快速 | 主音回到 `E`，雨刷再次出現 | |
| `last` | 2 | 無 | 一聲鑼、一下鼓，khaen 長音 | |

## 第一步：選擇樂器

依照第 1 課的方法列出表格，每個功能選擇一種樂器：

| 功能 | 樂器 |
|---|---|
| 旋律 | phinelec |
| 回應 | khaen |
| 每拍的大鼓 | kick |
| 行走的節奏 | klong |
| 兩拍之間的高音 | ching |
| 低音 | sub808 和 sawbass，同一條低音分成兩層 |
| 雨刷 | ponglang |

已經有 ching，所以這首歌不使用 hat。

## 第二步：旋律與回應

先寫旋律的主要音，共八小節。第四小節和第八小節停頓，由 khaen 回應：

```morlam name=a bars=8
setcpm(126/4)
lai('yai', 'E')
+ function tune() {
+   return '4 _4 5 4  3 _2 1 _  23 4 _ 5  3 _ _ ~  4 _4 5 4  3 _2 1 _  3 _4 3 25-  1 _ _ ~  '
+ }
+ function answer() {
+   return '~ ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ 3454 3_23 1_23  4 ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ 1232 1_25- 1_23  '
+ }
+ lute: phinelec.play(tune()).plain()
+ reed: khaen.play(answer()).style({ drone: false }).avoid('grace').gain(1.2)
```

khaen 最後的 `23` 會走向 `4`，旋律重複時，phin 的第一個音正好是 `4`。

接著在主要音之間填入短音，旋律的骨架保持不變：

```morlam name=b bars=8
setcpm(126/4)
lai('yai', 'E')
+ function tune() {
+   return '4_34 _45_ 5_45 4_34  3_23 _2_1 ~12_ 1_12  2_3_ 4_5_ 4_34 5_45  3___ ~~~~ ~~~~ ~~~3  4_34 _45_ 5_45 4_34  3_23 _2_1 ~12_ 1_12  3_34 _5_4 3_23 215-_  1___ ~~~~ ~~~~ ~~23  '
+ }
function answer() {
  return '~ ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ 3454 3_23 1_23  4 ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ 1232 1_25- 1_23  '
}
+ lute: phinelec.play(tune()).plain()
reed: khaen.play(answer()).style({ drone: false }).avoid('grace').gain(1.2)
```

兩個版本都從 `4` 開始，第四小節停在 `3`，第八小節停在 `1`。停頓的位置也相同，因此 khaen 的回應完全不必修改。先寫簡單的版本，再加入短音，就不容易失去方向（[廟會第 3 課](course-1-morlam.html#03-bones)）。

## 第三步：三拍一輪的雨刷

大鼓每小節四拍，雨刷則以三拍為一輪：兩拍有聲音，一拍安靜。

```morlam name=c bars=8
setcpm(126/4)
lai('yai', 'E')
+ function wipers() {
+   return '1_4_ 5_4_ ~~~~ '.repeat(10) + '~~~~ ~~~~ '
+ }
+ drum: kick.hit('X X X X').bank('hard')
+ hand: clap.hit('~ X ~ X').bank('hard').gain(.5)
+ wood: ponglang.play(wipers()).plain().up()
```

`.repeat(10)` 重複十次，共三十拍，最後再補兩拍安靜，正好是八小節。

對照節奏圖，雨刷只有在第 1、4、7 小節從第一拍開始，其他小節的起點都不同。同一組音不斷重複，與大鼓的關係卻持續改變，所以不容易聽膩。[Techno 第 17 課](course-2-techno.html#17-acperience)的低音使用相同的方法，只是以三格為一輪，這裡則是三拍。

## 第四步：低音不動，更換主音

[第 4 課](#04-rooms)讓低音每小節換音。這首歌採用另一種做法：低音只使用 `e` 和 `b` 兩個音，**需要變化時，再更換整段的主音**。

```morlam name=d bars=8 grid=off
setcpm(126/4)
lai('yai', 'E')
function tune() {
  return '4 _4 5 4  3 _2 1 _  23 4 _ 5  3 _ _ ~  4 _4 5 4  3 _2 1 _  3 _4 3 25-  1 _ _ ~  '
}
+ function bass(home, fifth, level) {
+   const steps = '1___ ~~1_ 5_5_ ~~5_'
+   const line = (low, high) => steps.replaceAll('1', low).replaceAll('5', high)
+   return stack(sub808.play(line(home + '1', fifth + '1')).gain(.8), sawbass.play(line(home + '2', fifth + '2')).lpf(700).hpf(120).gain(.8)).gain(level)
+ }
+ song(
+   section('dark', 4, phinelec.play(tune()).plain(), khaen.drone().lai('yai', 'E').gain(.4), bass('e', 'b', .9)),
+   section('bright', 4, phinelec.play(tune()).plain(), khaen.drone().lai('sutsanaen', 'E').gain(.4), bass('d', 'a', .9)),
+ )
```

兩個段落的旋律完全相同。前四小節的主音是 `E`，聽起來偏暗；後四小節的 drone 改用 `sutsanaen`，低音從 `d` 開始，主音變成 `D`，聽起來就明亮許多。兩種 lai 使用相同的五個音，所以旋律不必修改（[「從 0 開始」第 14 課](course-0-trunk.html#14-homes)）。

`bass( )` 裡的 `steps` 是節奏的樣板，`1` 代表主音，`5` 代表從主音往上數的第五個音名（`e f g a b`，樂理上稱為**五度**）。`.replaceAll('1', low)` 會把樣板裡的每個 `1` 換成實際的音名，因此一個樣板可以產生不同高度的低音。

## 第五步：緩慢與快速的鼓

```morlam name=e bars=8 grid=off
setcpm(126/4)
lai('yai', 'E')
function tune() {
  return '4 _4 5 4  3 _2 1 _  23 4 _ 5  3 _ _ ~  4 _4 5 4  3 _2 1 _  3 _4 3 25-  1 _ _ ~  '
}
+ function longDrum(level) {
+   return klong.hit('X~gx t~x~ t~xg t~x~').gain(level).pan(.35)
+ }
+ function slowFloor() {
+   return stack(
+     kick.hit('X ~ ~ x~x~').bank('tr909').gain(1.2),
+     snare.hit('~ ~ X ~').bank('tr909').gain(.7),
+     ching.hit('xo xo xo xo').gain(.6).pan(.7),
+     krap.hit('xx xx xx xx').gain(.35).pan(.25),
+   )
+ }
+ function fastFloor() {
+   return stack(
+     kick.hit('X X X X').bank('hard').gain(1.5).duck().duckdepth(.7).lastOf(8, x => x.mask('1 0')),
+     clap.hit('~ X ~ X').bank('hard').gain(.5),
+     ching.hit('~o ~o ~o xo').gain(.5).pan(.7),
+   )
+ }
+ song(
+   section('driving', 4, phinelec.play(tune()).plain(), slowFloor(), longDrum(1)),
+   section('heavy rain', 4, phinelec.play(tune()).plain(), fastFloor(), longDrum(1.1)),
+ )
```

長鼓 `longDrum( )` 的節奏在兩種鼓裡**完全相同**。改變的部分是：大鼓變成每拍一下，snare 換成拍手，ching 主要落在兩拍之間。保留相同的元素，轉換段落時才不會像換了一首歌。

`.lastOf(8, x => x.mask('1 0'))` 讓大鼓在每八小節的最後休息半小節。這一格的每段只有四小節，所以聽不到；在整首歌裡，這半小節會留給長鼓的過門。

## 第六步：旋律也以三拍為一句

`open road` 是整首歌最開闊的段落。phin 的每一句都是三拍，共十六句；so 則以長音演奏另一條緩慢的旋律：

```morlam name=f bars=12
setcpm(126/4)
lai('yai', 'E')
+ function threes() {
+   return ['4_5_ 4_3_ 2_~~', '3_4_ 3_2_ 1_~~', '2_3_ 4_5_ 4_~~', '3_4_ 3_2_ 5-_~~', '4_5_ 1\'_5_ 4_~~', '5_4_ 3_2_ 3_~~', '2_3_ 2_1_ 2_~~', '3_2_ 1_2_ 5-_~~', '1_2_ 3_4_ 3_~~', '4_3_ 2_1_ 2_~~', '4_5_ 4_3_ 2_~~', '3_4_ 3_2_ 1_~~', '2_3_ 4_5_ 1\'_~~', '5_4_ 3_2_ 3_~~', '4_3_ 2_1_ 2_~~', '3_2_ 1_2_ 5-_~~'].join(' ') + '  '
+ }
+ function horizon() {
+   return '4 _ _ 5  1\':shake _ _ _  _ _ 5 4  5:shake _ _ _  1\' _ _ 2\'  3\':shake _ _ _  2\' _ 1\' 5  4:shake _ _ _  5 _ _ 1\'  4 _ 3 2  3:shake _ _ 2  5-:shake _ _ _  '
+ }
+ drum: kick.hit('X X X X').bank('hard')
+ lute: phinelec.play(threes()).plain()
+ line: so.play(horizon()).room(.4).size(.6).gain(1.2)
+ home: khaen.drone().lai('sutsanaen', 'E').gain(.35)
```

`threes( )` 把十六句分別寫在引號裡，再用 `.join(' ')` 接成一條旋律。每一句都是三拍，容易檢查長度：3 × 16 = 48 拍，正好是十二小節。

三拍一句的概念來自前面的雨刷。雨刷在這個段落停止，節奏由旋律接手，所以聽起來是新的內容，卻又不陌生。

## 整首歌

這段程式很長，**不需要全部理解**。先看最下方的 `song( )`，順序和開頭的表格相同，再往上尋找前面六個步驟寫過的函式。

```morlam name=full bars=62 grid=off
setcpm(126/4)
lai('yai', 'E')

function thick(end) {
  return '4_34 _45_ 5_45 4_34  3_23 _2_1 ~12_ 1_12  2_3_ 4_5_ 4_34 5_45  3___ ~~~~ ~~~~ ~~~3  '
    + '4_34 _45_ 5_45 4_34  3_23 _2_1 ~12_ 1_12  3_34 _5_4 3_23 ' + end
}
function higher(end) {
  return '4_32 1_12 3_23 4_45  1\'_1\'5 4_54 3_43 2_34  4_43 2_34 5_43 2_12  3___ ~~~~ ~~~~ ~~~4  '
    + '5_45 _51\'_ 1\'_51\' 5_45  4_34 _3_2 ~23_ 2_34  3_34 _5_4 3_23 ' + end
}
function home(pickup = '~~23') { return '215-_  1___ ~~~~ ~~~~ ' + pickup + '  ' }
function bright(pickup = '~~23') { return '215-1  5-___ ~~~~ ~~~~ ' + pickup + '  ' }
function thin(end = '25-  5-:shake _ _ ~  ') {
  return '4:slide _4 5 4  3 _2 1 _  23 4 _ 5  3:shake _ _ ~  4:slide _4 5 4  3 _2 1 _  3 _4 3 ' + end
}
function wipers() {
  return '1_4_ 5_4_ ~~~~ '.repeat(10) + '~~~~ ~~~~ '
}
function threes() {
  return ['4_5_ 4_3_ 2_~~', '3_4_ 3_2_ 1_~~', '2_3_ 4_5_ 4_~~', '3_4_ 3_2_ 5-_~~', '4_5_ 1\'_5_ 4_~~', '5_4_ 3_2_ 3_~~', '2_3_ 2_1_ 2_~~', '3_2_ 1_2_ 5-_~~', '1_2_ 3_4_ 3_~~', '4_3_ 2_1_ 2_~~', '4_5_ 4_3_ 2_~~', '3_4_ 3_2_ 1_~~', '2_3_ 4_5_ 1\'_~~', '5_4_ 3_2_ 3_~~', '4_3_ 2_1_ 2_~~', '3_2_ 1_2_ 5-_~~'].join(' ') + '  '
}
function answer(end, land = 4) {
  return '~ ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ 3454 3_23 1_23  ' + land + ' ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ' + end
}
function call() {
  return '~ 34 5:shake _  _ _4 5_43 4  _ _ ~3 2321  3:shake _ _ ~  ~ 23 4_54 32  1 _2 3_21 25-  1:shake _ _ _  _ _ ~ 23  '
}

function stars() {
  return '~ 1\'5 4:shake _  _ _5 4_32 3  _ _ ~2 34  4:shake _ _ ~  ~ 23 4_54 32  1 _2 3_21 25-  2:shake _ _ _  _ _ ~ 23  '
}

function longDrum(level) {
  return klong.hit('X~gx t~x~ t~xg t~x~  X~gx t~x~ t~xg t~xx  X~gx t~x~ t~xg t~x~  X~gx t~x~ t~xx t~xx  X~gx t~x~ t~xg t~x~  X~gx t~x~ t~xg t~xx  X~gx t~x~ t~xg t~x~  X~x~ x~x~ txtx xxX~').gain(level).pan(.35)
}
function lute(notes, level, open = '1-') {
  return stack(
    phinelec.play(notes).style(.4, { drone: false }).delay(.12),
    phinelec.play('~o~~ o~~o ~o~~ o~o~'.replaceAll('o', open)).plain().cut(2).gain(.4).pan(.35),
  ).gain(level)
}
function reed(level, end = '~ 1232 1_25- 1_23  ', land) {
  return khaen.play(answer(end, land)).style({ drone: false }).avoid('grace').pan(.62).gain(level)
}
function fiddle(notes, level) {
  return so.play(notes).room(.4).size(.6).gain(level)
}
function drone(name, level) {
  return khaen.drone().lai(name, 'E').orbit(2).gain(level)
}

function bass(home, fifth, level) {
  const steps = '1___ ~~1_ 5_5_ ~~5_'
  const line = (low, high) => steps.replaceAll('1', low).replaceAll('5', high)
  return stack(sub808.play(line(home + '1', fifth + '1')).gain(.8), sawbass.play(line(home + '2', fifth + '2')).lpf(700).hpf(120).gain(.8)).gain(level)
}
function rolling(home, fifth, below, level) {
  const steps = '~~1_ ~~11 ~~5_ ~5~1  ~~1_ ~~11 ~~5_ ~5~1  ~~1_ ~~11 ~~5_ ~5~1  ~~1_ ~~11 ~~7_ ~7~1  '
  const line = (o) => steps.replace(/[157]/g, n => ({ 1: home, 5: fifth, 7: below })[n] + (n === '7' && below === 'b' ? o - 1 : o))
  return stack(sub808.play(line(1).replaceAll('b0', home + '1')).gain(.8), sawbass.play(line(2)).lpf(800).hpf(120).distort('1.5:.6').gain(.8)).gain(level)
}
function slowFloor() {
  return stack(
    kick.hit('X ~ ~ x~x~').bank('tr909').gain(1.2),
    snare.hit('~ ~ X ~').bank('tr909').gain(.7),
    ching.hit('xo xo xo xo').gain(.6).pan(.7),
    krap.hit('xx xx xx xx').gain(.35).pan(.25),
  )
}
function fastFloor() {
  return stack(
    kick.hit('X X X X').bank('hard').gain(1.5).duck().duckdepth(.7).lastOf(8, x => x.mask('1 0')),
    clap.hit('~ X ~ X').bank('hard').gain(.5),
    ching.hit('~o ~o ~o xo').gain(.5).pan(.7),
  )
}
function horizon() {
  return '4 _ _ 5  1\':shake _ _ _  _ _ 5 4  5:shake _ _ _  1\' _ _ 2\'  3\':shake _ _ _  2\' _ 1\' 5  4:shake _ _ _  5 _ _ 1\'  4 _ 3 2  3:shake _ _ 2  5-:shake _ _ _  '
}
function wood(level) {
  return ponglang.play(wipers()).plain().up().pan(.75).gain(level)
}
function hitOne() {
  return crash.hit('X ~ ~ ~').bank('hard').gain(.5).once()
}

song(
  section('radio', 8, khaen.play(call()).style({ drone: false }).avoid('grace').gain(1.5), drone('yai', .4), wood('<0 0 0 0 .6 .8 1 1.2>')),
  section('driving', 8, lute(thick(home()), 1.3), reed('<0 0 0 1.2 1.2 0 0 1.2>'), wood(1.3), bass('e', 'b', .9), slowFloor(), longDrum(1), drone('yai', .3)),
  section('heavy rain', 8, lute(higher(home('~~~~')), 1.4), reed(1.4, '~ 1232 1_25- 1  ', 5), wood(1.4), rolling('e', 'b', 'd', .9), fastFloor(), longDrum(1.1), drone('yai', .3), hitOne()),
  section('rest stop', 8, so.play(stars()).room(.5).size(.8).gain(1.6), drone('yai', .5), wood('<1 .8 .6 .4 0 0 0 0>'), longDrum('<0 0 0 0 0 0 0 1>')),
  section('open road', 12, lute(threes(), 1.6, '~'), fiddle(horizon(), 1.4), khaen.play(horizon()).style({ drone: false }).avoid('grace').orbit(3).room(.4).size(.7).pan(.3).gain(1.1), bass('d', 'a', 1.1), fastFloor(), krap.hit('xx xx xx xx').gain(.5).pan(.2), longDrum(1.2), drone('sutsanaen', .35), hitOne()),
  section('morning', 8, lute(thick(bright()), 1.5, '3-'), fiddle(thin(), 1.2), reed(1.4, '~ 1232 3_21 5-_23  '), rolling('d', 'a', 'b', 1), fastFloor(), longDrum(1.3), drone('sutsanaen', .35)),
  section('home', 8, lute(thick(home('~~~~')), 1.8), fiddle(thin('25-  1:shake _ _ ~  '), .9), reed('<0 0 0 1.3 1.3 0 0 0>'), wood(1.6), krap.hit('xx xx xx xx').gain(.5).pan(.25), rolling('e', 'b', 'd', 1.2), fastFloor(), longDrum(1.4), drone('yai', .4), hitOne()),
  section('last', 2, khong.play('1 _ _ _').once(), khaen.play('1:shake _ _ _').style({ drone: false }).once(), klong.hit('X ~ ~ ~').once()),
).swingBy(.06, 8).postgain(.45)
```

前面沒有介紹的函式如下：

| 函式 | 作用 |
|---|---|
| `higher( )` | 旋律的另一種開頭，升高到 `1'` 再下降，最後使用相同的結尾 |
| `home( )`、`bright( )` | 旋律的結尾，分別停在 `E` 和 `D` |
| `stars( )` | so 在 `rest stop` 獨奏的旋律，停在 `2`，尚未回到主音 |
| `rolling( )` | 快速段落的低音，每拍的第一格留給大鼓（[Techno 第 19 課](course-2-techno.html#19-dodge)） |
| `lute( )` | phin 的旋律，加上一條持續撥奏的空弦 |

## 為什麼這樣編排

1. **雨刷貫穿整首歌。** 它在 `radio` 逐漸出現，在 `rest stop` 逐漸停止，最後在 `home` 回來。即使旋律和鼓改變，仍然聽得出是同一首歌。
2. **`rest stop` 有八小節沒有大鼓。** 前面安靜，`open road` 的開闊感才會明顯。
3. **主音只更換兩次。** 前半一直停在 `E`，到了 `open road` 換成 `D`，`home` 再回到 `E`。更換的次數很少，每一次都更清楚。

## 換你試試

1. 更換第二步的 `tune()`。第四小節和第八小節需要停頓，留給 khaen。
2. 把雨刷改成五拍一輪：`'1_4_ 5_4_ 1_4_ 5_4_ ~~~~ '.repeat(6) + '~~~~ ~~~~ '`。第幾小節會再次從第一拍開始？（5 × 4 = 20 拍，也就是五小節之後，從第 6 小節開始。）
3. 在第五步的格子裡，從 `heavy rain` 拿掉 `longDrum(1.1)`。轉換段落時，聽起來還像同一首歌嗎？
4. 在整首歌的 `open road` 段落裡，把 `drone('sutsanaen', .35)` 改成 `drone('yai', .35)`，`bass('d', 'a', 1.1)` 改成 `bass('e', 'b', 1.1)`。旋律完全相同，只有 drone 和低音留在 `E`，這一段還同樣開闊嗎？

## 本課重點

- 先為每個功能選擇樂器，再開始寫程式。
- 三拍一輪的句子搭配四拍的大鼓，重複很多次仍有變化。
- 低音可以每小節換音，也可以固定不動，改為更換整段的主音。
- 更換鼓的時候，保留一兩種樂器不變。

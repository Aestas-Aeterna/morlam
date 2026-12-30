# 8 · 第一首：走到河邊

學完前七課，現在完成一首完整的歌。**大部分的寫法都已經學過**，新的寫法會在使用時說明。先聽成果，暫時不必看程式：

```listen from=08-river-full
走到河邊，五十二小節
```

歌名是「走到河邊」：一個人出門，路上有人呼喚，最後大家一起走到河邊。各段落用到的課程列在表格的最後一欄：

| 段落 | 小節 | 內容 | 相關課程 |
|---|---|---|---|
| `groen` | 8 | khaen 獨奏開場，最後兩小節鼓聲漸入 | [3](#03-bones) |
| `alone` | 8 | phin 彈奏旋律，加入鼓和低音 | [1](#01-walk)、[2](#02-three) |
| `call` | 8 | khaen 提問，phin 和 ponglang 一起回應 | [5](#05-caller)、[7](#07-sides) |
| `together` | 8 | 三個樂器演奏同一條旋律 | [6](#06-village) |
| `bright` | 8 | 旋律不變，家換到較亮的 `G` | [從 0 開始 14](course-0-trunk.html#14-homes) |
| `home` | 8 | 回到原來的家，樂器最多 | [6](#06-village) |
| `river` | 4 | 鼓聲停止，只剩 so 和 drone | [4](#04-hands) |

## 第一步：主要音

先寫出旋律的骨架，共八小節，大部分的拍子只有一個音，最後一拍 `25-` 用兩個音銜接回開頭：

```morlam name=a bars=8
setcpm(96/4)
lai('yai')
+ function bones() {
+   return "1 _4 5 3  1 _ 2 3  4 _ _ 5  1' 5 4 3  3 4 5 1'  5 4 2 3  4 _3 2 1  ~3 2 1 25-  "
+ }
home: khaen.drone().gain(.4)
+ lute: phin.play(bones()).plain()
```

留意每一句的結尾。第二小節的 `2 3` 引向第三小節的 `4`，最後一小節的 `25-` 引向開頭的 `1`。**旋律越過小節線，停在下一小節的第一拍**，所以會一直往前走。這和[第 2 課](#02-three)的弱起是同樣的道理。

## 第二步：加入裝飾音

節奏較快的地方增加音，長音加上記號。`tune( )` 只放數字，之後可以交給不同的樂器。結尾寫成 `home()`，方便更換：

```morlam name=b bars=8
setcpm(96/4)
lai('yai')
+ function tune(end) {
+   return "1 ~4 5_43 32  1 _1 2_12 34  4:shake _ ~4 5_45  1'_ 5_43 4 32  3:shake ~4 5_45 1'_  5_43 4_32 2_12 34  4 _3 2_32 1_  " + end
+ }
+ function home() {
+   return '~3 2_32 1_21 25-  '
+ }
home: khaen.drone().gain(.4)
+ lute: phin.play(tune(home())).plain()
```

骨架和裝飾音的關係與[第 3 課](#03-bones)相同：短音引向下一個主要音。例如 `5_43 32` 之後就是 `1`。

## 第三步：鼓和低音

村子裡的鼓由四個樂器分工：長鼓、大扁鼓、小鈸和木板。低音的陶甕跟隨長鼓的節奏：

```morlam name=c bars=8
setcpm(96/4)
lai('yai')
function tune(end) {
  return "1 ~4 5_43 32  1 _1 2_12 34  4:shake _ ~4 5_45  1'_ 5_43 4 32  3:shake ~4 5_45 1'_  5_43 4_32 2_12 34  4 _3 2_32 1_  " + end
}
function home() {
  return '~3 2_32 1_21 25-  '
}
+ function drums(level) {
+   return stack(
+     klong.hit('X~g~ t~x~ t~xg t~x~  X~gg t~x~ t~xg t~xx  X~g~ t~x~ t~xg t~x~  ~~x~ x~x~ txtx xxX~').gain(level),
+     ramana.hit('X ~x xx ~x').gain(level * .9),
+     ching.hit('xo xo xo xo').gain(level * .5).pan(.25),
+     krap.hit('xx xx xx xx').gain(level * .5).pan(.75),
+   )
+ }
+ function jar() {
+   return haisong.play('1 ~1 4-4- ~4-  1 ~1 4-4- ~4-  1 ~1 4-4- ~4-  1 ~1 4-5- ~5-').avoid('roll').gain(1.4)
+ }
+ drums: drums(1)
+ bass: jar()
lute: phin.play(tune(home())).plain()
```

長鼓的打法以四小節為一組。前三小節大致相同，`g` 是輕觸鼓面，讓節奏更細緻。第四小節的開頭留空，後面變得密集，作為過門。低音彈兩次 `1`，再彈三次低音的 `4`；到了第四小節改用 `5-`，引向下一組的 `1`。

## 第四步：一問一答

`tune( )` 已經出現八小節，中段需要一點變化。同樣使用五個音，由 khaen 提問，phin 和 ponglang 回應：

```morlam name=d bars=8
setcpm(96/4)
lai('yai')
+ function caller() {
+   return khaen.play("~ 45 1'_54 32  4:shake _ ~ ~  ~ 45 4_32 12  3:shake _ ~ ~  ~ 1'5 4_54 32  3:shake _ ~ ~  ~ 34 3_21 25-  1:shake _ ~ ~  ").style({ drone: false }).avoid('grace').pan(.25)
+ }
+ function crowd() {
+   const line = "1 ~ ~ ~  ~ ~ 3454 34  4 ~ ~ ~  ~ ~ 1_23 34  4 ~ ~ ~  ~ ~ 1'543 23  3 ~ ~ ~  ~ ~ 2321 25-  "
+   return stack(phin.play(line).style(.4, { drone: false }), ponglang.play(line).plain()).pan(.72)
+ }
beat: klong.hit('X~g~ t~x~ t~xg t~x~')
+ caller: caller()
+ crowd: crowd()
```

khaen 從第二拍開始，越過小節線，在下一小節的長音停下。這時 phin 和 ponglang 從第三拍接上，落在再下一小節的第一拍。**一方停在長音，另一方才開始**，所以交接緊密，又不會互相遮蓋。兩個樂器一起回應，聽起來就像一群人。

（`const line = …` 替一行旋律取名，讓兩個樂器共用。`{ drone: false }` 關閉樂器自動加入的低音，讓提問和回應更清楚。）

## 第五步：旋律不變，換一個家

[從 0 開始第 14 課](course-0-trunk.html#14-homes)介紹過，同樣的五個音，換一個家就會改變明暗。這首歌在 `bright` 段落使用這個方法。旋律仍然以 `yai` 的數字書寫，只有 drone 和低音改用 `sutsanaen`，家從 `A` 換到 `G`：

```morlam name=e bars=8
setcpm(96/4)
lai('yai')
function tune(end) {
  return "1 ~4 5_43 32  1 _1 2_12 34  4:shake _ ~4 5_45  1'_ 5_43 4 32  3:shake ~4 5_45 1'_  5_43 4_32 2_12 34  4 _3 2_32 1_  " + end
}
+ function jar(home) {
+   return haisong.lai(home).play('1 ~1 4-4- ~4-  1 ~1 4-4- ~4-  1 ~1 4-4- ~4-  1 ~1 4-5- ~5-').avoid('roll').gain(1.4)
+ }
+ drone: khaen.drone().lai('sutsanaen').gain(.4)
+ bass: jar('sutsanaen')
+ lute: phin.play(tune('5- _ ~ 25-  ')).plain()
```

`.lai( )` 加在一個樂器上，只會改變該樂器使用的 lai，其他樂器維持原樣。旋律的結尾也換成 `5-`，也就是低音的 `G`，正好停在新的家。這就是 `tune( )` 把結尾留給括號決定的原因。

## 第六步：安排順序

還有幾個函式需要先命名：`thick( )` 是同一條旋律的加密版本，`sun()` 是 khaen 的長旋律，`call()` 是開場的獨奏。接著用 `song( )` 排列：

```morlam name=full bars=52 grid=off
setcpm(96/4)
lai('yai')

function tune(end) {
  return '1 ~4 5_43 32  1 _1 2_12 34  4:shake _ ~4 5_45  1\'_ 5_43 4 32  '
    + '3:shake ~4 5_45 1\'_  5_43 4_32 2_12 34  4 _3 2_32 1_  ' + end
}
function home() { return '~3 2_32 1_21 25-  ' }
function thick(end) {
  return '1_12 3454 5_43 3432  1_1_ 1_12 2_12 3234  4_34 5_54 ~_34 5345  1\'_1\'5 5_43 4_54 3432  '
    + '3_23 4_54 5_45 1\'_1\'5  5_43 4_32 2_12 3234  4_54 4_3_ 2_32 1_12  ' + end
}
function bones(end) {
  return '1 _4 5 3  1 _ 2 3  4:shake _ _ 5  1\' 5 4 3  3 4 5 1\'  5 4 2 3  4 _3 2 1  ' + end
}
function sun() {
  return '4:shake _ _ ~3  4 _ 2 1  2:shake _ _ ~3  4 _ 5 _  1\':shake _ 5 4  5 _ 2 23  4 _3 2 3  5-:shake _ _ ~  '
}
function call() {
  return '1:shake _ _ 23  4 _ _ 32  1 _ 2_12 34  4:shake _ _ ~  ~ 45 5_43 32  1 _ _ 12  3 _2 1_21 25-  1:shake _ _ ~  '
}

function longDrum(level) {
  return klong.hit('X~g~ t~x~ t~xg t~x~  X~gg t~x~ t~xg t~xx  X~g~ t~x~ t~xg t~x~  ~~x~ x~x~ txtx xxX~').gain(level)
}
function drums(level) {
  return stack(
    longDrum(level),
    ramana.hit('X ~x xx ~x').gain(level * .9),
    ching.hit('xo xo xo xo').gain(level * .5).pan(.25),
    krap.hit('xx xx xx xx').gain(level * .5).pan(.75),
  )
}
function jar(home) {
  return haisong.lai(home).play('1 ~1 4-4- ~4-  1 ~1 4-4- ~4-  1 ~1 4-4- ~4-  1 ~1 4-5- ~5-').avoid('roll').gain(1.4)
}

function lute(notes, level, open = 'a3') {
  return stack(
    phin.play(notes).style(.5, { drone: false }),
    phin.play('~~o~ ~~o~ ~~o~ ~~oo'.replaceAll('o', open)).plain().cut(2).gain(.32),
  ).gain(level)
}
function reed(level) {
  return khaen.play('1_ ~4 54 32  1_ 21 2_12 34  4 _3 45 45  1\'_ 54 43 32  3_ ~4 54 1\'5  5_ 43 21 34  4 _3 23 21  ~3 23 21 25-  ')
    .style({ drone: false }).avoid('grace').tongue(.4).pan(.35).gain(level)
}
function fiddle(end, level) {
  return so.play(bones(end)).down().pan(.65).gain(level)
}
function caller() {
  return khaen.play('~ 45 1\'_54 32  4:shake _ ~ ~  ~ 45 4_32 12  3:shake _ ~ ~  ~ 1\'5 4_54 32  3:shake _ ~ ~  ~ 34 3_21 25-  1:shake _ ~ ~  ').style({ drone: false }).avoid('grace').pan(.25)
}
function crowd() {
  const line = '1 ~ ~ ~  ~ ~ 3454 34  4 ~ ~ ~  ~ ~ 1_23 34  4 ~ ~ ~  ~ ~ 1\'543 23  3 ~ ~ ~  ~ ~ 2321 25-  '
  return stack(phin.play(line).style(.4, { drone: false }), ponglang.play(line).plain()).pan(.72)
}

+ song(
+   section('groen', 8, khaen.play(call()).avoid('grace').gain(1.5), khaen.drone().gain(.45), longDrum('<0 0 0 0 0 0 .5 .8>')),
+   section('alone', 8, lute(tune(home()), 1.3), khaen.drone().gain(.4), drums(.7), jar('yai')),
+   section('call', 8, caller().gain(1.3), crowd().gain(1.2), khaen.drone().gain(.3), drums(.8), jar('yai')),
+   section('together', 8, lute(tune(home()), 1.3), reed(.7), fiddle('~3 2 1 25-  ', .9), khaen.drone().gain(.3), drums(1.05), jar('yai')),
+   section('bright', 8, lute(thick('5- _ ~ 25-  '), 1.3, 'g3'), khaen.play(sun()).style({ drone: false }).avoid('grace').pan(.35).gain(1.2), fiddle('5- _ _ ~  ', .7), khaen.drone().lai('sutsanaen').gain(.35), drums(1.15), jar('sutsanaen')),
+   section('home', 8, lute(thick(home()), 1.4), ponglang.play(tune(home())).plain().gain(.6).pan(.72), reed(.8), fiddle('~3 2 1 25-  ', .9), khaen.drone().gain(.35), drums(1.2), jar('yai')),
+   section('river', 4, so.play('1 34 5:shake _  _ 4 3 23  1 _2 3_21 25-  1:shake _ _ _  ').gain(1.5), khaen.drone().gain(.45), khong.play('1 _ _ _').once().gain(.6)),
+ ).swingBy(.08, 8).postgain(.5)
```

新的寫法有四種：

- `gain('<0 0 0 0 0 0 .5 .8>')`：`< >` 裡的每個數字對應一小節，所以鼓在前六小節靜音，最後兩小節漸入。
- `lute( )` 的第二行是 phin 的空弦，在旋律的間隙撥奏低音弦。括號裡的 `open = 'a3'` 是預設值，沒有指定時就使用 `a3`。
- `.tongue(.4)`：khaen 有四成的音用舌頭重新點起，句子更分明。`0` 是一口氣連續吹奏，`1` 是每個音都點。
- `.swingBy(.08, 8)`：把每拍四格中的第二格和第四格稍微延後，節奏就不會過於機械。

`.once()` 表示整個段落只播放一次，用在最後的鑼聲。`.postgain(.5)` 降低整首歌的音量，避免樂器過多時破音。

## 為什麼這樣編排

1. **開場只有一個樂器。** `groen`（เกริ่น）是 morlam 歌曲正式開始之前的緩慢開場。這裡由 khaen 獨奏，借用旋律中的樂句，拍子還不明顯。鼓聲漸入之後，旋律才正式開始。
2. **`call` 暫時離開主旋律。** 八小節沒有聽到 `tune( )`，到了 `together` 再次出現，就會覺得熟悉。
3. **`bright` 只換家，不換旋律。** 旋律已經聽過兩次，明暗的變化因此特別清楚。`home` 回到原來的家，自然有歸來的感覺。
4. **最後拿掉鼓。** 鼓代表行走的節奏，鼓聲停止，就是抵達河邊。

## 換你試試

1. 更換 `tune( )` 的旋律。先寫主要音，再加入裝飾音，共七小節，結尾交給 `home()`。
2. 更換結尾。在 `river` 段落加入 `drums(1.2)`，就不再是安靜的河邊，而是走進熱鬧的廟會。
3. 把 `bright` 段落中的 `sutsanaen` 都改成 `yai`。家沒有移動之後，這一段還有變亮的感覺嗎？
4. 加入一個新的段落。先用一句話說明內容，例如「鼓聲停止，只剩笛子」。如果說不清楚，就暫時不要加入。

## 本課重點

- 一首歌可以依照這個順序完成：先寫主要音，再加入裝飾音、鼓和低音、一問一答，最後安排段落。
- 讓短音越過小節線，引向下一小節的第一拍，旋律就會一直往前。
- 同一條旋律更換家、更換疏密，就能發展成不同的段落。

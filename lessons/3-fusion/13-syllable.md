# 13 · 以音節當作節奏

依善的歌手會唱完整首詩，techno 則經常只使用**一個字**，像鼓一樣不斷重複。

先聽完整的一句：

```morlam name=a bars=2
setcpm(126/4)
lai('yai', 'E')
drum: kick.hit('X X X X').bank('tr909')
+ voice: sing('stay until the morning', '1_ _2 3_ _2  5 4 _ ~')
```

再聽拆成音節的版本：

```morlam name=b bars=2
setcpm(126/4)
lai('yai', 'E')
drum: kick.hit('X X X X').bank('tr909')
+ voice: sing('stay until the morning', '1_ _2 3_ _2  5 4 _ ~').syllable('0 0 ~ 2 4 ~ 5 ~')
```

## `.syllable( )` 的用法

使用編號選擇音節，**從 0 開始計算**：

| 編號 | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 音節 | stay | un | til | the | mor | ning |

`'0 0 ~ 2'` 就是 stay、stay、空拍、til。這裡的內容會**平均分配在一小節裡**：寫四個，每個占一拍；寫八個，每個占半拍。上面的例子寫了八個。編號之間一定要有空格，因為編號可能是兩位數。

`.syllable( )` 依照音節切割，因此每一段都是完整的音節。[Techno 第 22 課](course-2-techno.html#22-cut)的 `.chop( )` 則依照時間平均切割，不考慮文字，可能會把一個音節切成兩半。

## 不斷重複一個字

以 `stay` 當作反覆出現的字（概念與 [Techno 第 6 課](course-2-techno.html#06-hook)相同），放在兩拍之間：

```morlam name=c bars=4
setcpm(126/4)
lai('yai', 'E')
drum: kick.hit('X X X X').bank('tr909').gain(1.2).duck()
hand: clap.hit('~ X ~ X').bank('tr909').gain(.8)
+ bell: ching.hit('~o ~o ~o ~o').gain(.6).pan(.7)
+ voice: sing('stay until the morning', '1_ _2 3_ _2  5 4 _ ~').syllable('<[~ 0 ~ 0 ~ ~ ~ 0] [~ 4 ~ 5 ~ ~ ~ ~]>').delay(.3)
```

每一個音節都落在兩拍之間，與大鼓錯開，因此兩者都很清楚。

需要寫多個小節時使用 `< >`，每一組 `[ ]` 是一小節。這裡第一小節是 `stay`，第二小節換成 `mor`、`ning`，然後重複。

## 先完整演唱，再拆開

如果一開始就拆開，聽眾無法理解歌詞。**先完整唱一次**，之後只聽到 `stay`，也能聯想到整句。

## 第四首歌：天亮以前

用這一句完成一首歌。`stay until the morning` 的意思是待到早上。

```listen from=13-syllable-full
天亮以前，共六十小節
```

| 段落 | 小節 | 內容 |
|---|---|---|
| `song` | 8 | 人聲演唱完整的兩句，沒有鼓 |
| `one word` | 16 | 只剩拆開的音節，加上鼓和低音 |
| `answer` | 8 | phin 演奏前面人聲的旋律 |
| `build` | 4 | 重複 `stay`，每小節兩下、四下、八下，最後空一拍 |
| `dance` | 16 | 音節與 phin 每小節輪流出現 |
| `morning` | 8 | 再次演唱完整的兩句，並加入第二個聲部 |

```morlam name=full bars=60 grid=off
setcpm(126/4)
lai('yai', 'E')

function line() {
  return sing(`
    stay until the morning
    let the river sing
  `, `
    1_ _2 3_ _2  5 4 _ ~
    4_ _3 2_ _3  1 _ _ ~
  `)
}
function word(steps) {
  return sing('stay until the morning', '1_ _2 3_ _2  5 4 _ ~').syllable(steps)
}
function tune() {
  return '1_ _2 3_ _2  5 4 _ ~  4_ _3 2_ _3  1 _ _ ~  '
}
function rooms(step) {
  return step('e2') + step('c2') + step('d2') + step('b1')
}
function jump(n) {
  return `~~${n}_ ~~${n}_ ~${n}~${n} ~${n}~~  `
}
function low() {
  return sawbass.play(rooms(jump)).lpf(600)
}
function sky(level) {
  return cosmos.play('[e3,b3] _ _ _  [c3,g3] _ _ _  [d3,a3] _ _ _  [b2,f#3] _ _ _').haze().lpf(2333).gain(level)
}
function floor() {
  return stack(
    kick.hit('X X X X').bank('tr909').gain(1.3).duck(),
    clap.hit('~ X ~ X').bank('tr909').gain(.8),
    ching.hit('~o ~o ~o ~o').gain(.6).pan(.7),
  )
}
function drums() {
  return klong.hit('x~~~ t~x~ t~x~ t~x~').hpf(260).gain(.7).pan(.3)
}

+ song(
+   section('song', 8, line(), khaen.drone().gain(.5), sky(.3)),
+   section('one word', 16, word('<[~ 0 ~ 0 ~ ~ ~ 0] [~ 4 ~ 5 ~ ~ ~ ~]>').delay(.3), floor(), low()),
+   section('answer', 8, phinelec.play(tune()).plain().gain(1.2), so.follow(phin.play(tune()), 'beat').gain(1.1), floor(), drums(), low()),
+   section('build', 4, word('<[0 ~ 0 ~] [0 0 0 0] [0 0 0 0 0 0 0 0] [0 0 0 0 0 0 ~ ~]>'), sky(.6).lpf(saw.rangex(400, 6000).slow(4)), riser.play('1 _ _ _  _ _ _ _  _ _ _ _  _ _ _ ~').gain(.35)),
+   section('dance', 16, crash.hit('X ~ ~ ~').bank('tr909').gain(.5).once(), word('<[~ 0 ~ 0 ~ ~ ~ 0] ~>').delay(.3), phinelec.play('~ ~ ~ ~  5 4_3 2 ~  ~ ~ ~ ~  2_ 3_ 1 ~').plain().gain(1.2), floor(), drums(), low(), sky(.4)),
+   section('morning', 8, line().harmony(2), khaen.play(tune()).style({ drone: false }).gain(.5), sky(.4)),
+ ).postgain(.65)
```

觀察 `dance` 段落：單數小節是 `stay`，雙數小節是 phin，兩者從不同時出現。

## 搭配使用

| 搭配對象 | 使用方式 |
|---|---|
| 大鼓 | 音節放在兩拍之間 |
| 回聲 | 少量即可，否則歌詞會變得模糊 |
| build | 不使用小鼓，改用一個字逐漸變密 |
| phin | 每小節輪流出現，人聲出現時 phin 停止 |
| 完整的句子 | 至少出現一次 |

## 換你試試

1. 把 `0` 都換成 `4`，變成不斷重複 `mor`。`stay` 和 `mor`，哪一個比較好聽？
2. 自行編寫：`'0 ~ 2 4'`，再寫得密集一些：`'0 0 ~ ~ 4 5 ~ ~'`。
3. 把 `dance` 裡 `word( )` 後面的 `.delay(.3)` 換成 `.indoor(10)`，讓聲音稍遠。（避免兩者同時使用，以免模糊。）

（修改 `.syllable( )` 的編號，可以直接在這一頁聽到結果，因為整句已經預先演唱。修改歌詞則需要使用 Morlam 桌面版。）

## 聽力小測驗

```quiz
哪一段是**拆成音節**的版本？
A: setcpm(120/4)\nlai('yai', 'E')\ndrum: kick.hit('X X X X')\nvoice: sing('stay until the morning', '1_ _2 3_ _2  5 4 _ ~').syllable('0 0 ~ 0 4 ~ 0 ~')
B: setcpm(120/4)\nlai('yai', 'E')\ndrum: kick.hit('X X X X')\nvoice: sing('stay until the morning', '1_ _2 3_ _2  5 4 _ ~')
= A。只剩 `stay` 和一個 `mor`，不斷重複。B 演唱完整的一句。
```

## 本課重點

- `.syllable('0 0 ~ 4')`：使用編號選擇音節，像鼓一樣排列。
- 先完整演唱，再拆開，最後再完整演唱一次。

:::more 歌聲來源
歌聲是 LEONA，由 Lotte V 製作。歌詞為本課程原創。使用條款和安裝步驟請見[「從 0 開始」第 20 課](course-0-trunk.html#20-voice)。

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.
:::

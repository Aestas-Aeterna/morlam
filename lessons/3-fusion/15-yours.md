# 15 · 用自己的旋律完成一首歌

「從 0 開始」第 11 課有一條旋律，採用一問一答的結構，共四小節：

```morlam name=a bars=4
setcpm(110/4)
home: khaen.drone()
tune: phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
```

這裡只有 phin 和 drone。這一課不更換旋律，只運用學過的方法，把它發展成一首完整的歌。

## 一、選取短句，搭配快速的鼓

快速的鼓適合短旋律（第 7 課）。因此只選取開頭的 `1 23 5`，重新安排節奏，每拍的第一格都留空：

```morlam name=b bars=2
setcpm(130/4)
drum: kick.hit('X X X X').bank('hard').gain(1.4)
+ riff: phinelec.play('~1~2 ~3~5 ~~5~ ~3~2').plain()
```

仍然是 `1 2 3 5` 這幾個音，但是與大鼓錯開，聽起來比較急促。

## 二、加入會換音的低音

低音從旋律用過的音裡選擇四個：`1`、`3`、`2`、`5`。最後的 `5` 降低一個八度，寫成 `5-`。低音也可以用數字編寫：

```morlam name=c bars=4
setcpm(130/4)
+ function bar(n) {
+   return `~~${n}_ ~~${n}_ ~${n}~${n} ~${n}~~  `
+ }
drum: kick.hit('X X X X').bank('hard').gain(1.4).duck()
+ bass: sawbass.play(bar('1') + bar('3') + bar('2') + bar('5-')).lpf(600)
tune: phinelec.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~').plain()
```

最後一小節的低音刻意不使用 `1`。旋律已經回到主音，低音尚未回去，所以會想再聽一次。

## 三、加入歌詞

先觀察旋律的節奏。每小節四個音，第一個音在第一拍，最後一個音在第三拍，之後延長或休息。因此需要尋找**開頭和結尾都是重音**的句子：

> **FOL**low the **DRUM**

`fol` 和 `drum` 是重音，`low` 和 `the` 是輕音。依照這個節奏，每小節寫一句，共四句：

```morlam name=v bars=4
setcpm(130/4)
lai('yai')
drum: kick.hit('X ~ ~ x~x~').bank('tr909')
home: khaen.drone().gain(.4)
+ voice: sing(`
+   come dance with me
+   follow the drum
+   sing it with me
+   here we all come
+ `, `
+   1 23 5 _
+   3 23 2 ~
+   1 23 5 _
+   3 21 1 ~
+ `)
```

旋律完全沒有修改。觀察每句的最後一個字：第一、三句都以 `me` 結尾，第二、四句是 `drum` 和 `come`，發音相近，形成押韻。這裡結合了廟會第 5 課的押韻，以及「從 0 開始」第 11 課的一問一答。

歌詞不需要深奧，描寫這首歌正在做的事即可：來跳舞、跟著鼓、一起唱。

## 四、安排段落順序

| 段落 | 小節 | 內容 |
|---|---|---|
| `alone` | 4 | 只有 phin 和 khaen 的 drone |
| `slow floor` | 8 | 人聲、緩慢的鼓 |
| `build` | 4 | 短句逐漸變亮，小鼓逐漸變密 |
| `fast floor` | 8 | 短句、快速的鼓和低音 |
| `breath` | 4 | 只有 so 和 khaen 的 drone |
| `everyone` | 16 | 全部樂器 |

`answer()` 是 khaen 在每小節的後半，趁旋律延長或休息時的回應（[第 3 課](#03-talk)），`rise()` 是[第 7 課](#07-build)的 build。

```morlam name=d bars=44 grid=off
setcpm(130/4)
lai('yai')

function tune() {
  return '1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~  '
}
function words(level) {
  return sing(`
    come dance with me
    follow the drum
    sing it with me
    here we all come
  `, `
    1 23 5 _
    3 23 2 ~
    1 23 5 _
    3 21 1 ~
  `).gain(level)
}
function riff() {
  return '~1~2 ~3~5 ~~5~ ~3~2  ~1~2 ~3~5 ~~3~ ~2~1  '
}
function answer() {
  return '~ ~ ~5 43  ~ ~ ~3 5  ~ ~ ~5 43  ~ ~ ~3 1  '
}

function slowFloor() {
  return stack(
    kick.hit('X ~ ~ x~x~').bank('tr909'),
    snare.hit('~ ~ X ~').bank('tr909').gain(.6),
    klong.hit('x~~~ t~x~ t~x~ t~x~').hpf(260).gain(.8),
    ching.hit('xo xo xo xo').gain(.6),
  )
}
function fastFloor(hats) {
  return stack(
    kick.hit('X X X X').bank('hard').gain(1.5).duck(),
    clap.hit('~ X ~ X').bank('hard').gain(.8),
    hat.hit(hats).bank('hard').gain(.4),
    ching.hit('~o ~o ~o ~o').gain(.6),
  )
}
function rise() {
  return stack(
    snare.hit('x ~ x ~  x x x x  xx xx xx xx  xxxx xxxx xxxx ~').bank('hard').gain(.4),
    riser.play('1 _ _ _  _ _ _ _  _ _ _ _  _ _ _ ~').gain(.35),
  )
}
function bar(n) {
  return `~~${n}_ ~~${n}_ ~${n}~${n} ~${n}~~  `
}
function low() {
  return sawbass.play(bar('1') + bar('3') + bar('2') + bar('5-')).lpf(600)
}
function lute(notes, level) {
  return phinelec.play(notes).plain().gain(level)
}
function reeds(notes, level) {
  return khaen.play(notes).style({ drone: false }).gain(level)
}

song(
  section('alone', 4, phin.play(tune()), khaen.drone().gain(.5)),
  section('slow floor', 8, words(.8), lute(tune(), .5), reeds(answer(), .8), khaen.drone().gain(.4), slowFloor()),
  section('build', 4, lute(riff(), 1).lpf(saw.rangex(400, 7000).slow(4)), rise()),
  section('fast floor', 8, lute(riff(), 1.2), low(), fastFloor('~x ~x ~x ~x')),
  section('breath', 4, so.play(tune()).gain(1.2), khaen.drone().gain(.5)),
  section('everyone', 16, words(.9), lute(tune(), .7), reeds(answer(), .7), so.follow(phin.play(tune()), 'beat').gain(.4), low(), fastFloor('xxXx xxXx xxXx xxXx')),
).postgain(.55)
```

主旋律從頭到尾**都是同一條**（`riff` 也取自它開頭的音），只有 khaen 的 `answer()` 是新寫的。每個段落更換的是鼓、低音、樂器和順序。

歌詞只出現在兩個段落：`slow floor` 和最後的 `everyone`。中間快速的段落沒有歌詞，讓聽眾專注於跳舞。人聲演唱時，phin 的音量稍微降低，因為同一時間只有一個主角。

歌詞為本課程原創。更換歌詞後，這一頁會先以短音代替；想聽到實際的歌聲，請使用 Morlam 桌面版（安裝步驟請見[「從 0 開始」第 20 課](course-0-trunk.html#20-voice)）。

:::more 歌聲來源
歌聲是 LEONA，由 Lotte V 製作。

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.
:::

## 創作從哪裡開始

不一定要從鼓開始，可以從現有的素材著手：

| 現有的素材 | 第一步 | 下一步 |
|---|---|---|
| 一段會哼的旋律 | 寫成數字，找出主音 | 加入低音，每小節換一個音 |
| 一種適合跳舞的節奏 | 只寫鼓，直到讓人想跟著動 | 加入低音，與大鼓錯開 |
| 一句想表達的話 | 先說出來，找出重音，放在拍子上（「從 0 開始」第 20 課） | 加入第二句，停在主音 |
| 一種喜歡的音色 | 演奏一個長音 | 加入一條簡單的旋律 |
| 一個地方或一個畫面 | 列出那裡有哪些聲音，哪一個先出現 | 用 `section( )` 安排順序 |
| 一首喜歡的歌 | 觀察它的速度、低音、反覆出現的音和留空的位置 | 使用相同的方法，寫自己的音 |

最後一行很重要。向其他作品學習，重點在於理解**它的做法**，並非取用它的旋律。

## 依照效果選擇方法

方法很多，不需要全部使用。先決定想要的效果，再從下表尋找：

| 想要的效果 | 可以使用的方法 |
|---|---|
| 旋律更像真人演奏 | [演奏手法](course-1-morlam.html#04-hands)、[滑音](course-2-techno.html#13-glide)、人聲的[換氣](course-1-morlam.html#15-singer) |
| 重複同一句，仍然保持新鮮感 | [更換低音](course-2-techno.html#04-walk)、[逐漸變亮](course-2-techno.html#08-light)、[每個音的亮暗變化](course-2-techno.html#12-mouth)、[切成小段](course-2-techno.html#22-cut)、[拆成音節](#13-syllable) |
| 聲音更厚實 | [多種樂器演奏同一條旋律](course-0-trunk.html#16-follow)、[多個聲音演奏同一個音](course-2-techno.html#23-crowd)、[失真](course-2-techno.html#21-rough) |
| 每種樂器更清楚 | 分配[左右](course-1-morlam.html#07-sides)、[`.duck()`](course-2-techno.html#03-bounce)、先拿掉一種樂器 |
| 呈現空間感 | [室外](course-1-morlam.html#09-outside)、[室內](course-2-techno.html#16-inside)、[左右與遠近的安排](#10-stage) |
| 避免長音過於呆板 | [音高浮動](#06-haze)、[回聲](course-2-techno.html#07-echo) |
| 預告段落即將轉換 | [`riser`](course-2-techno.html#14-noise)、[`toll` 和 `quake`](course-2-techno.html#15-door)、[build](#07-build)、空一拍 |

一首歌使用三到四種就足夠。

## 遇到困難時

- **過於擁擠**：先拿掉一種樂器，或把一種樂器移到側面。
- **過於空洞**：先不要增加音，試著為最後一個音加上回聲。
- **缺乏變化**：保留旋律，更換一種樂器，或讓背景的長音浮動。
- **像好幾首歌混在一起**：檢查是否有的在室內、有的在室外，並統一成同一種空間。
- **加入很多效果，仍然不好聽**：拿掉所有效果，只保留旋律並試著哼唱。旋律好聽之後，再逐一加回效果。

## 空白頁：自己的歌

這裡只有緩慢的鼓、快速的鼓、低音、khaen 的 drone 和一條最簡單的旋律。先更換旋律，再更換鼓，最後調整順序。如果在「從 0 開始」第 14 課寫過旋律，按「放進我寫的旋律和鼓」，旋律就會放進 `tune()`。這一頁有緩慢和快速兩種鼓，所以鼓不會自動更換，需要自行修改 `slowFloor()` 和 `fastFloor()`。想加入其他樂器時，可以從上面的整首歌複製需要的函式。

```morlam name=pad bars=28 open
setcpm(130/4)
lai('yai')

function tune() {
  return '1 2 3 _  3 2 2 ~  1 2 3 _  3 2 1 ~  '
}
function slowFloor() {
  return stack(
    kick.hit('X ~ ~ x~x~').bank('tr909'),
    snare.hit('~ ~ X ~').bank('tr909').gain(.6),
    ching.hit('xo xo xo xo').gain(.6),
  )
}
function fastFloor() {
  return stack(
    kick.hit('X X X X').bank('hard').gain(1.5).duck(),
    clap.hit('~ X ~ X').bank('hard').gain(.8),
    ching.hit('~o ~o ~o ~o').gain(.6),
  )
}
function low() {
  return sawbass.play('~1 ~1 ~1 ~1').lpf(600)
}
function home() {
  return khaen.drone().gain(.5)
}

song(
  section('alone', 4, khaen.play(tune()).style({ drone: false }), home()),
  section('slow floor', 8, phinelec.play(tune()).plain(), home(), slowFloor()),
  section('breath', 4, so.play(tune()), home()),
  section('fast floor', 12, phinelec.play(tune()).plain().gain(1.2), low(), fastFloor()),
).postgain(.6)
```

內容會保存在這台電腦的這個網頁裡，按「存檔」可以另外保存一份。

## 完成後檢查

1. 每個段落的主角是哪一種樂器？
2. 是否有兩種樂器的功能相同？如果有，保留一種。
3. 音量最大的是哪一段？之前是否先減少了聲音？
4. 是否有一個元素從頭到尾都存在？這個元素能讓整首歌保持一致。
5. 是否有一個聲音只出現一次？那會是最特別的地方。

最後播放給朋友聽，**先不要說明，觀察對方是否會跟著點頭。**

## 課程總整理

| 主題 | 重點 |
|---|---|
| 拍子、重音 | 標示點頭的時機和第一拍的位置 |
| 反拍、切分 | 聲音放在兩拍之間，更讓人想跳舞 |
| 主音 | 停在 `1` 感覺結束，停在其他音則尚未結束 |
| 問與答 | 相同的開頭，不同的結尾 |
| 歌詞 | 先說出來，重音的音節放在拍子上 |
| 裝飾音 | 先寫主要音，再加入短音 |
| 多種樂器 | 音高不同、疏密不同，就能清楚分辨 |
| 主角 | 同一時間只有一個，其他樂器的音量稍低 |
| 低音 | 旋律不變，更換低音，感覺就會不同 |
| 亮暗 | 明亮的突出，偏暗的像背景 |
| 室內、室外 | 決定身處的空間和距離 |
| 演奏手法 | 滑音、抖音、換氣，讓一個音產生變化 |
| 對比 | 前面減少，後面才會顯得豐富 |
| 休止 | 停頓一拍，下一拍會更明顯 |

這些是方法，並非必須遵守的規則。了解每一種方法的效果之後，就能依照自己的想法自由運用。

現在，開始創作自己的歌吧。

# 12 · 第三首歌：Fon Sai Jai cover，從廟會到 techno

這首歌比較長，會用到前面幾課的內容：緩慢與快速的鼓、一問一答、更換低音、build。先看整體的編排：

| 段落 | 小節 | 鼓 | 旋律 | 氣氛 |
|---|---|---|---|---|
| `call` | 10 | 無 | khaen 和 drone | 安靜的開頭 |
| `dance` | 10 | 緩慢 | phin 演奏，khaen 回應 | 廟會開始 |
| `dance 2` | 10 | 緩慢 | 再加入三種樂器 | 更熱鬧 |
| `build` | 10 | 越來越密 | phin 換成短句，由暗到亮 | 高潮即將到來 |
| `floor` | 10 | 快速 | 只有短句 | 轉為 techno |
| `floor 2` | 10 | 快速 | 長旋律和 khaen 都回來 | 廟會與 techno 結合 |
| `breath` | 10 | 只有小鈸 | so 演奏 `call()` 的長旋律 | 恢復安靜 |
| `everyone` | 20 | 快速 | 全部 | 最熱鬧 |
| `last hit` | 2 | 無 | 一聲鑼，khaen 長音 | 結束 |

## 為什麼這樣編排

**一、快速的鼓第一次出現時，旋律最少。** `floor` 只有短句，因為鼓剛剛更換，先讓聽眾注意鼓。習慣之後，`floor 2` 再放回長旋律。**鼓和旋律避免同時更換。**

**二、長旋律多次出現，每次的樂器或鼓都略有不同。** 開頭是 khaen，之後 phin 先搭配緩慢的鼓，再搭配快速的鼓。到最後全部樂器一起演奏時，聽眾已經能跟著唱。[廟會第 10 課](course-1-morlam.html#10-parade)也採用相同的做法。

**三、`breath` 有十小節沒有大鼓。** 只保留 so 的旋律、長音和小鈸。前面安靜，`everyone` 才會顯得有力。

## 整首歌

第一次不需要閱讀程式，按播放，對照上面的表格聆聽即可。只想聽某一段時，在 `song( )` 裡其他 `section( )` 的行首加上 `//`，那幾行就不會播放。先只保留 `dance`，再只保留 `floor`，就能比較緩慢和快速的鼓。整首歌從緩慢的鼓開始，之後換成快速的鼓，再加入其他樂器。

```morlam name=a bars=92 grid=off
setcpm(130/4)
lai('yai', 'E')
function call() {
  return '2_ 21 2_ 34  5_ 43 3 _  4_ 54 3_ 23  1 _ _ ~5-  2_ 21 2_ 34  2 1 5- 2  4 _ _ ~  ~4 54 3_ 5_  4 _ _ ~  ~4 32 1_ 5-_  '
}
function calm() {
  return '2 _ 1 2  5 _ 3 _  4 _ 3 2  1 _ _ _  2 _ 1 2  2 1 5- _  4 _ _ _  ~ 4 3 5  4 _ _ _  ~ 3 1 5-  '
}
function reply() {
  return '~ ~ ~ ~  '.repeat(6) + '~ ~4 5_ 4_  3_ _~ ~ ~  ~ ~4 32 34  5_ 4_ _ ~  '
}
function riff() {
  return '1~~2 ~~3~ ~2~~ 1~5-~  1~~2 ~~3~ ~4~~ 3~2~  '
}
function loop(c, d, b, e) {
  return c + d + b + e + c + c + b.repeat(4)
}
function halfBar(root) {
  return `${root} _ _ ${root}${root}  `
}
function pumpBar(root) {
  return `~~${root}_ ~~${root}${root} ~~${root}_ ~~${root}${root}  `
}
function fifth(low, high) {
  return `[${low},${high}] _ _ _  `
}
function slowBass(level) {
  return sawbass.play(loop(halfBar('c2'), halfBar('d2'), halfBar('b1'), halfBar('e2'))).lpf(500).gain(level)
}
function fastBass(level) {
  return stack(
    sub808.play(loop(pumpBar('c2'), pumpBar('d2'), pumpBar('b1'), pumpBar('e1'))),
    sawbass.play(loop(pumpBar('c3'), pumpBar('d3'), pumpBar('b2'), pumpBar('e2'))).distort('2:.5:hard').lpf(700).hpf(150).gain(.8),
  ).gain(level)
}
function haze(level) {
  return strings.play(loop(fifth('c3', 'g3'), fifth('d3', 'a3'), fifth('b2', 'f#3'), fifth('e3', 'b3'))).lpf(1400).gain(level)
}
function halfTime(level) {
  return stack(
    kick.hit('X x ~ x~x~').bank('tr909').gain(level),
    snare.groove('half').bank('tr909').gain(level * .7).room(.25).size(.6),
    hat.groove('eighth').bank('tr909').gain(level * .4),
  )
}
function fourFloor(level) {
  return stack(
    kick.groove('four').bank('hard').gain(level * 1.6).duck().duckdepth(.9).duckattack(.14),
    clap.groove('backbeat').bank('hard').gain(level * .8),
    hat.hit('xxXx xxXx xxXx xXxx').bank('hard').gain(level * .35).juxBy(.3, x => x.late(.005)),
  )
}
function village(level) {
  return stack(ching.groove('chingchap').gain(.7), klong.groove('seung').fill(5).hpf(260).gain(.55)).gain(level)
}
function build() {
  return [
    snare.hit('x ~ x ~  '.repeat(4) + 'x x x x  '.repeat(3) + 'xx xx xx xx  xxxx xxxx xxxx xxxx  xxxx xxxx xxxx ~').bank('hard').gain(.6),
    riser.play('1 _ _ _  ' + '_ _ _ _  '.repeat(8) + '_ _ _ ~').gain(.35),
  ]
}
function lute(notes, level) {
  return phinelec.play(notes).style(.7, { drone: false }).delay(.2).gain(level)
}
function calmLute(notes, amount, level) {
  return phinelec.play(notes).style(amount, { drone: false }).room(.25).size(.6).gain(level)
}
function reeds(notes, level) {
  return khaen.play(notes).style({ drone: false }).room(.3).size(.6).gain(level)
}
function crowd(level) {
  return stack(
    ponglang.follow(phin.play(call()), 'eighth').gain(.6),
    so.follow(phin.play(call()), 'beat').gain(.8),
    wot.follow(phin.play(call()), 'twobeats').up().gain(.5),
  ).gain(level)
}
function hitOne() {
  return [crash.hit('X ~ ~ ~').bank('hard').gain(.5).once(), impact.hit('X ~ ~ ~').gain(.45).once()]
}
song(
  section('call', 10, reeds(call(), 1.3), khaen.drone().gain(.5), haze(.35)),
  section('dance', 10, calmLute(calm(), 0, 1.7), reeds(reply(), 1.2), slowBass(1.8), haze(.4), halfTime(1.1), village(.8)),
  section('dance 2', 10, calmLute(call(), .25, 1.6), reeds(reply(), 1.2), crowd(.5), slowBass(1.8), haze(.4), halfTime(1.2), village(.9)),
  section('build', 10, lute(riff(), 1.3).lpf(saw.rangex(400, 7000).slow(10)), haze(.5), build(), village(.6)),
  section('floor', 10, lute(riff(), 1.6), fastBass(1.3), fourFloor(1.2), village(.7), hitOne()),
  section('floor 2', 10, lute(call(), 1.7), reeds(reply(), 1.2), fastBass(1.3), fourFloor(1.2), village(.7), haze(.5)),
  section('breath', 10, so.play(call()).room(.5).size(.6).gain(1.3), khaen.drone().gain(.5), haze(.5), ching.groove('songchan').gain(.6)),
  section('everyone', 20, lute(call(), 1.6), reeds(reply(), 1.2), crowd(.6), fastBass(1.3), fourFloor(1.3), village(.8), haze(.4), hitOne()),
  section('last hit', 2, khong.play('1 _ _ _  _ _ ~ ~').gain(.8), reeds('[1,4] _ _ _  _ _ ~ ~', 1)),
).postgain(.35)
```

程式很長，可以分成五個部分來看：

- **旋律**：`call`、`calm`、`reply`、`riff`
- **低音與和弦**：`loop`、`halfBar`、`pumpBar`、`fifth`、`haze`（這是本課程取的函式名稱，與第 6 課的 `.haze( )` 無關）
- **鼓**：`halfTime`、`fourFloor`、`village`、`build`
- **樂器**：`lute`、`reeds`、`crowd`
- **順序**：`song( )`

閱讀其他人的歌也可以採用相同的方法：先看最下方的 `song( )`，了解有哪些段落，再往上尋找需要的函式，不必從第一行開始。

`calm()` 是 `call()` 的簡化版，用於 `dance`。大部分的小節拿掉了一些短音，例如第三小節的 `4_ 54 3_ 23` 變成 `4 _ 3 2`：拿掉第二拍的 `54`，延長前面的 `4`。（與[廟會第 3 課](course-1-morlam.html#03-bones)同樣是找出簡單的旋律線，但是這裡並非每一拍都保留第一個音。）有幾小節另外調整過，更容易演唱。

## 寫法複習

| 寫法 | 作用 |
|---|---|
| `[a, b]` | 與 `stack(a, b)` 相同，讓多種樂器同時演奏 |
| `.groove('half')` | 有名稱的節奏型，這一種只打第三拍 |
| `.style(.7, { drone: false })` | 保留七成的裝飾音，關閉持續發聲的弦 |
| `.juxBy( )` | 讓左右耳聽到略有差異的聲音，聽起來更寬廣，可以暫時略過 |
| `.once()` | 整個段落只響一次 |
| `.fill(5)` | 每五小節自動加入一段過門 |
| `.delay(.2)` | 回聲（[Techno 7](course-2-techno.html#07-echo)） |
| `crash`、`impact` | 標示新段落的聲音（[Techno 15](course-2-techno.html#15-door)） |
| `.duckdepth(.9)`、`.duckattack(.14)` | 大鼓響起時，其他聲音降低多少音量、幾秒後恢復 |

## 換你試試

1. 對調 `floor` 和 `floor 2`。快速的鼓第一次進場時，還同樣明顯嗎？
2. 把 `breath` 裡的 `so` 換成其他喜歡的樂器。
3. 更換 `call()` 裡的旋律。`calm` 和 `reply` 也要一併修改，並使用相同的主要音。

:::more 原曲與改編的部分
以下內容來自公開的 30 秒試聽片段的測量：速度 130、十小節一輪的和弦、緩慢的鼓。旋律、快速的鼓、build 和段落順序都是本課程的創作。原曲是 มนต์แคน แก่นคูน 和 เบิ้ล ปทุมราช 的 ฟ้อนใส่ใจ。
:::

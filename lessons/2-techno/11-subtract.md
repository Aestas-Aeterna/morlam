# 11 · Vanished cover：從完整開始，逐一拿掉

廟會的隊伍不斷**增加**樂器，越來越熱鬧。Techno 往往相反：一開始就全部到齊，再**逐一拿掉**。

先聽一次。前八小節全部都有。接著旋律、大鼓和 snare 同時消失，只剩低音和 hat；再過兩小節，只剩低音；最後全部回來：

```morlam name=a bars=16 grid=off
setcpm(120/4)
function octaves(low, high) {
  return (low + high + ' ').repeat(4) + ' '
}
function walking() {
  return sawbass.play(octaves('bb1', 'bb2') + octaves('g1', 'g2') + octaves('eb1', 'eb2') + octaves('g1', 'g2')).lpf(260)
}
function drums() {
  return stack(
    kick.hit('X X X X').bank('tr909').duck(),
    snare.hit('~ X ~ X').bank('tr909'),
    hat.hit('x~XX x~Xx x~XX x~Xx').bank('tr909'),
  )
}
function hook() {
  return hollow.play('{{hook}}').lpf(820)
}
+ song(
+   section('all', 8, hook(), walking(), drums()),
+   section('no kick', 2, walking(), hat.hit('x~XX x~Xx x~XX x~Xx').bank('tr909')),
+   section('only bass', 2, walking()),
+   section('all again', 4, hook(), walking(), drums()),
+ )
```

最後四小節的內容和前面完全相同，聽起來卻更有份量。這是因為前面四小節的聲音減少，形成了對比。

## 拿掉不同樂器的效果

| 拿掉 | 效果 |
|---|---|
| 旋律 | 注意力回到鼓上 |
| 大鼓 | 產生等待的感覺 |
| 大鼓和低音 | 更加空曠，更讓人期待接下來的內容 |
| 只保留一個樂器 | 該樂器成為主角 |
| 全部 | 安靜，等待下一拍 |

**最後回來的聲音，聽起來最重。** 想突顯大鼓，就讓大鼓最後回來。

## 整首歌的編排

Vanished 只有四種聲音：旋律、pad、低音、鼓。低音有兩種奏法：每小節換音，或固定在 `g`。Pad 只和旋律一起出現。整首歌的編排，就是決定這些聲音何時出現：

| 段落 | 小節 | 旋律 | 低音 | 大鼓 | snare | hat |
|---|---|---|---|---|---|---|
| hook | 8 | ● | 每小節換音 | ● | ● | ● |
| beat | 8 | | 固定在 `g` | ● | ● | ● |
| thin | 6 | | 固定在 `g` | | ● | ● |
| stop | 2 | | 固定在 `g` | | | |
| hook 2 | 16 | ● | 每小節換音 | ● | ● | ● |
| beat 2 | 8 | | 固定在 `g` | ● | ● | ● |
| thin 2 | 6 | | 固定在 `g` | | ● | ● |
| stop 2 | 2 | | 固定在 `g` | | | |
| hook 3 | 8 | ● | 每小節換音 | ● | ● | ● |
| kick only | 8 | | | ● | | |
| beat 3 | 8 | | 固定在 `g` | ● | | ● |
| hook 4 | 40 | ● | 每小節換音 | ● | ● | ● |

有三個手法值得學習：

1. **一開始就使用最動聽的旋律。** 先讓人記住，再拿掉。
2. **沒有旋律時，低音也固定在 `g`。** 旋律回來時，低音才重新開始換音，對比就非常明顯。
3. **第三次與前兩次不同。** 前兩次都是 beat、thin、stop，第三次只剩大鼓，打破了聽眾的預期。

## 整首歌

```morlam name=b bars=120 grid=off
setcpm(120/4)

function tune(level) {
  return hollow.play('{{hook}}')
    .clip(2.4).release(.3).lpf(820).ftype('24db').juxBy(.9, x => x.add(note(.1)).late(.008)).orbit(3).gain(level)
}
function pads(level) {
  return strings.play('[bb3,f4] _ _ _  [g3,d4] _ _ _  [eb3,bb3] _ _ _  [g3,d4] _ _ _').lpf(1200).gain(level)
}
function octaves(low, high) {
  return (low + high + ' ').repeat(4) + ' '
}
function bassSound(notes, cutoff, env) {
  return sawbass.play(notes).lpf(cutoff).lpenv(env).lpq(1).ftype('24db').juxBy(.3, x => x.late(.005))
}
function walking() {
  return bassSound(octaves('bb1', 'bb2') + octaves('g1', 'g2') + octaves('eb1', 'eb2') + octaves('g1', 'g2'), 210, .4).gain(1.35)
}
function still(level) {
  return bassSound(octaves('g1', 'g2'), 260, .5).gain(level)
}
function kicks() {
  return kick.hit('X X X X').bank('tr909').lpf(200).gain(1.55).duck()
}
function snares(level) {
  return snare.hit('~ X ~ X').bank('tr909').gain(level).hpf(300).lpf(9000).room(.25).size(.6).juxBy(.4, x => x.late(.006))
}
function hats(level) {
  return hat.hit('x~XX x~Xx x~XX x~Xx').bank('tr909').gain(level).lpf(8000).juxBy(.5, x => x.late(.006))
}

function drums() {
  return stack(kicks(), snares(1.5), hats(1))
}
function hook() {
  return stack(tune(1.08), pads(.1), walking(), drums())
}

song(
  section('hook', 8, hook()),
  section('beat', 8, still(1), drums()),
  section('thin', 6, still(.75), snares(.5), hats(.8)),
  section('stop', 2, still(.75)),
  section('hook 2', 16, hook()),
  section('beat 2', 8, still(1), drums()),
  section('thin 2', 6, still(.75), snares(.6), hats(.9)),
  section('stop 2', 2, still(.75)),
  section('hook 3', 8, hook()),
  section('kick only', 8, kicks()),
  section('beat 3', 8, still(1), kicks(), hats(1)),
  section('hook 4', 40, hook()),
).postgain(.5)
```

程式看起來很長，其實是前面學過的內容加上順序。其餘的寫法用來美化聲音：

| 寫法 | 作用 |
|---|---|
| `.clip(2.4)` | 延長每個音，和下一個音重疊，聽起來比較柔和 |
| `.juxBy(.9, …)` | 讓左右兩耳略有差異，聲音就會變寬 |
| `.lpenv(.4)` | 每個音的開頭略為變亮，下一課介紹 |
| `.room(.25).size(.6)` | 加入少許殘響，第 16 課介紹 |

即使把這些全部刪除，仍然認得出這首歌。因此建議**先完成旋律、低音、鼓和順序，最後再加入這些效果。**

:::more 其他寫法的作用
| 寫法 | 作用 |
|---|---|
| `x => x.add(note(.1)).late(.008)` | 右耳的版本：音高略高，時間略晚，形成寬度 |
| `.ftype('24db')` | 更徹底地減少高頻 |
| `.lpq(1)` | 略微增強 `.lpf( )` 數值附近的聲音 |
| `.release(.3)` | 音結束後消失所需的秒數 |
| `.hpf(300)` | 減少低頻，避免 snare 和大鼓混在一起 |
| `.orbit(3)` | 把旋律送到另一個通道，不受大鼓的 `.duck()` 影響 |
| `.postgain(.5)` | 降低整首歌的音量，避免破音 |
:::

## 換你試試

1. 把 `tune` 裡的旋律換成第 6 課寫的旋律。
2. 只修改 `song( )`，讓 `hook 2` 的前八小節沒有大鼓。把那一行換成兩行：`section('hook 2a', 8, tune(1.08), pads(.1), walking(), snares(1.5), hats(1)),` 和 `section('hook 2b', 8, hook()),`
3. 把 `hook 4` 的 40 小節改成 24（旋律正好三輪），後面加入一段只有旋律和 pad 的結尾：`section('end', 8, tune(1.08), pads(.1)),`

## 本課重點

- 先全部到齊，逐一拿掉，再放回來。
- 同樣的幾種聲音，改變順序就能成為不同的歌。

到這裡，已經了解一整首 techno 的編排方式。尚未介紹的寫法，後面的課程會逐一說明。

:::more 關於「先拿掉，再放回」的研究
有一項實驗請 24 個人坐著聽四首舞曲，並測量皮膚的反應。drop 那一段的反應比前面都強，而這些歌的共同做法，就是先拿掉低音和大鼓，再放回來。

來源：[Solberg 與 Dibben 2019](https://eprints.whiterose.ac.uk/145911/1/Solberg%26Dibben2019.pdf)，第 379、381 頁
:::

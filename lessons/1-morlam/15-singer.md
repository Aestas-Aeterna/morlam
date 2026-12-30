# 15 · 讓人聲更自然

Toei 原本是用唱的，這一課加入人聲。

[從 0 開始的第 20 課](course-0-trunk.html#20-voice)介紹了如何把英文歌詞放進旋律。這一課學習控制四個項目：換氣、抖音、第二聲部和距離。

先聽全部關閉的版本，沒有換氣聲，長音也沒有變化：

```morlam name=a bars=4
setcpm(100/4)
lai('yai')
voice: sing(`
  meet me by the river
  bring a little song
`, `
  3_ _2 3_ _4  5 4 _ ~
  4_ _3 2_ _3  1 _ _ ~
`, { breaths: false }).vibmod(0)
```

（`3_ _2` 共兩拍：3 唱一拍半，2 唱半拍。重音節放在較長的 3，輕音節放在較短的 2，所以是 **MEET** me。）

再聽 Morlam 預設的唱法，只要拿掉最後的設定：

```morlam name=b bars=4
setcpm(100/4)
lai('yai')
voice: sing(`
  meet me by the river
  bring a little song
`, `
  3_ _2 3_ _4  5 4 _ ~
  4_ _3 2_ _3  1 _ _ ~
+ `)
```

歌詞和音都相同，第二個版本的長音會輕微起伏，接近真人的唱法。

## 一、換氣

再播放一次第二段，注意兩句之間：唱 `bring` 之前會有一聲輕微的吸氣，第一段則沒有。吸氣聲很小，建議戴上耳機。

兩句之間是一拍 `~`，速度 100 時正好 0.6 秒。達到 0.6 秒以上，才會自動加入吸氣聲。後面幾格的速度是 112，一拍大約只有半秒，時間太短，所以沒有吸氣聲。

| 寫法 | 吸氣的時機 |
|---|---|
| 預設 | 前面的 `~` 有一拍以上，並且至少 0.6 秒，就會自動吸氣（速度 100 以下一拍即可；112 需要兩拍） |
| `'meet me, by the river'` | 在字後面加上逗號，之後的休息就變成換氣 |
| `{ breaths: false }` | 整段都不加入吸氣聲 |

所以旋律裡的 `~` 也是留給歌者換氣的時間。這個空檔也適合讓其他樂器發聲，例如第 5 課的呼應。

## 二、抖音

演唱長音時，起初音高平穩，過一會兒會快速地上下起伏，這稱為**抖音**（vibrato）。

`river` 和 `song` 都有抖音，深度和速度可以調整：

```morlam name=c bars=4
setcpm(112/4)
lai('yai')
home: khaen.drone().gain(.4)
voice: sing(`
  meet me by the river
  bring a little song
`, `
  3_ _2 3_ _4  5 4 _ ~
  4_ _3 2_ _3  1 _ _ ~
+ `).vibmod(.6).vib(5)
```

`.vibmod(.6)` 設定深度，這裡比預設值更深。`.vib(5)` 表示每秒抖動五次。`.vibmod(0)` 則完全關閉抖音。

## 三、第二聲部

`.harmony(2)` 加入第二聲部，歌詞相同，每個音都**高兩級**，音量較小。例如第一聲部唱 `3`，第二聲部就唱 `5`：

```morlam name=d bars=4
setcpm(112/4)
lai('yai')
drums: stack(klong.hit('x~~~ t~x~ x~x~ ~~x~'), ramana.hit('x ~ ~ x'), ching.hit('xo xo xo xo').gain(.5).pan(.3)).gain(.8)
voice: sing(`
  meet me by the river
  bring a little song
`, `
  3_ _2 3_ _4  5 4 _ ~
  4_ _3 2_ _3  1 _ _ ~
+ `).harmony(2)
```

選擇兩級，是因為只差一級的兩個音有時距離太近，聽起來略微刺耳，例如 `[2,3]`（[從 0 開始第 13 課](course-0-trunk.html#13-together)），相差兩級則比較和諧。第二聲部也只會使用這首歌的五個音，所以不會走音。

| 寫法 | 加入的聲音 |
|---|---|
| `.harmony(2)` | 高兩級的第二聲部 |
| `.harmony(-2)` | 低兩級的第二聲部 |
| `.double()` | 低八度的同一條旋律，音量很小，讓聲音更厚 |

把第二聲部留給最重要的段落。如果從頭到尾都有，就聽不出層次的變化。

## 四、距離

人聲同樣可以使用[第 9 課](#09-outside)的 `.outdoor( )`：

```morlam name=e bars=4
setcpm(112/4)
lai('yai')
home: khaen.drone().gain(.4)
voice: sing(`
  meet me by the river
  bring a little song
`, `
  3_ _2 3_ _4  5 4 _ ~
  4_ _3 2_ _3  1 _ _ ~
+ `).outdoor('<2 2 40 40>')
```

第一句位於 2 公尺處，第二句位於 40 公尺處。

`< >` 裡的每個數字對應一小節，不過人聲會等一句唱完才切換，不會唱到一半突然變遠。想讓距離逐漸改變，可以使用滑桿：`.outdoor(slider(2, 1, 60))`，拖動時，正在演唱的音也會跟著改變。

## 人聲與其他樂器的配合

| 樂器 | 建議 |
|---|---|
| phin、khaen | 降低音量，或只在換氣時發聲 |
| 鼓 | 維持原樣，小鈸略為降低，讓歌詞更清楚 |
| drone | 可以持續，讓人聽出家在哪裡 |
| 與人聲演奏同一條旋律的樂器 | 使用 `.follow( )`，一拍一個音即可 |

## 換你試試

1. 第一句位於 2 公尺處，第二句加上 `.harmony(2)`。需要分成兩行，分別命名為 `one` 和 `two`。兩行會同時開始，所以 `one` 的旋律後面加上 `~ ~ ~ ~  ~ ~ ~ ~`，`two` 的旋律前面加上 `~ ~ ~ ~  ~ ~ ~ ~`，讓第二句等第一句唱完再開始。
2. 寫出第三句和第四句，讓第二句和第四句的最後一個字押韻，例如 `song` 和 `long`。
3. 在 `me` 後面加上逗號，並把第一句的旋律改成 `3_ _2 ~ 34  5 4 _ ~`：第三拍休息，`by the` 放進第四拍，總長同樣是八拍。這樣就會在該處換氣。

（這個頁面只能播放課文中事先唱好的句子。只要更改歌詞、旋律、速度、抖音或第二聲部，就會以短音代替歌聲，第 1 題也是如此。按「存檔」後以 Morlam 桌面版打開，就能聽到真正的演唱。）

## 聽力小測驗

```quiz
哪一個有**兩個聲部**？
A: setcpm(112/4)\nlai('yai')\nvoice: sing('meet me by the river', '3_ _2 3_ _4  5 4 _ ~')
B: setcpm(112/4)\nlai('yai')\nvoice: sing('meet me by the river', '3_ _2 3_ _4  5 4 _ ~').harmony(2)
= B。第二聲部的音量較小，音高較高，全程跟隨主旋律。
```

## 本課重點

- `~` 保留一拍以上，並且至少 0.6 秒，就會自動換氣。
- `.vibmod( )` 設定抖音的深度，`.vib( )` 設定速度。
- `.harmony(2)` 加入第二聲部，`.double()` 讓聲音更厚。

還可以把一個字拆成音節，當作節奏使用，請參考 [Morlam × Techno 第 13 課](course-3-fusion.html#13-syllable)。

:::more 歌聲來源
歌聲是 LEONA，由 Lotte V 製作（授權條款和安裝步驟請參考[從 0 開始第 20 課](course-0-trunk.html#20-voice)）。Morlam 只使用這一種歌聲，所以第二聲部同樣由 LEONA 演唱。歌詞為原創。

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.
:::

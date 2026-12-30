# 20 · 為旋律配上歌詞

前面的旋律都由樂器演奏。這一課讓**人聲**來演唱。

暫時不考慮旋律，先把這句話**說**三遍：

> walking home tonight

說話時，有些音節自然比較重：**WALK**ing **HOME** to**NIGHT**。這稱為**重音**（stress），每一句英文都有。（目前的人聲只支援英文，歌詞輸入中文會出現紅字。）

三個重音，正好放在三拍上：

```morlam name=a bars=2
setcpm(100/4)
drum: kick.hit('X x x x')
+ voice: sing('walking home tonight', '12 32 3 ~')
```

`sing('字', '旋律')`：前面寫歌詞，後面寫旋律。**一個音節對應一個音。** 不需要自行拆字，`walking` 會自動分成 `wal`、`king`。

對照節奏圖：重音節 `wal`、`home`、`night` 在第一、二、三拍上，輕音節 `king`、`to` 在兩拍之間。

## 重音對齊拍子

大鼓每一拍都打，落在拍子上的字會和大鼓同時出現，聽起來比較重。說話時的重音節放在拍子上，就會接近自然的語氣，也更容易聽懂。

如果沒有對齊會怎樣？下面兩句的歌詞和音都相同，只相差半拍：

```quiz
哪一個比較接近平常說話的語氣？
A: setcpm(100/4)\ndrum: kick.hit('X x x x')\nvoice: sing('walking home tonight', '~1 23 23 ~')
B: setcpm(100/4)\ndrum: kick.hit('X x x x')\nvoice: sing('walking home tonight', '12 32 3 ~')
= B。A 的重音落在兩拍之間，KING 和 TO 反而在拍子上。這並不代表 A 不能使用，許多歌會刻意讓字提早或延後。不過要先知道重音在哪裡，才能掌握移動的效果。
```

## 兩句之間要換氣

唱歌需要呼吸，所以旋律要留出安靜的地方，通常在兩句之間。

```morlam name=b bars=2
setcpm(100/4)
drum: kick.hit('X x x x')
voice: sing(`
  walking home tonight
+   music on the river
`, `
  12 32 3 ~
+   55 32 11 ~
`)
```

- 用 `` ` ``（位於鍵盤左上角、數字 1 旁邊）包住文字，就能分成多行書寫。一行歌詞對應一行旋律。
- 第一句停在 `3`，還沒結束。第二句停在 `1`，回到家，和第 11 課的一問一答相同。
- 每行最後的 `~` 是換氣的位置。只要留一拍以上，並且至少 0.6 秒，唱下一句之前就會先吸一口氣。（速度在 100 以下時，一拍就足夠。）吸氣聲很輕，這個例子有大鼓，幾乎聽不到；[廟會第 15 課](course-1-morlam.html#15-singer)沒有鼓，聽得比較清楚。

（學會寫一句歌詞和安排換氣，就可以開始寫歌了。接下來的兩段，可以稍作休息再讀。）

## 長音與轉音

每個字的長度可以不同。**把最多的時間，留給最重要的字。**

```morlam name=c bars=2
setcpm(100/4)
drum: kick.hit('X x x x')
home: khaen.drone().gain(.5)
+ voice: sing('walking home tonight', '12 3 _ ~2  (35) _ _ ~')
```

- `3 _`：把 `home` 延長為兩拍。延長的部分是母音，所以 `home`、`night`、`rain` 這類母音較長的字，拉長後比較順。
- `(35)`：括號裡的兩個音屬於**同一個音節**，從 `3` 滑到 `5`。一個音節唱多個音，稱為**轉音**（melisma）。一句使用一次即可，太多會聽不清楚歌詞。

## 人聲與樂器輪流

```morlam name=d bars=16 grid=off
setcpm(100/4)
lai('yai')

function words() {
  return sing(`
    walking home tonight
    music on the river
    someone plays a drum
    and I know the answer
  `, `
    12 32 3 ~
    55 32 11 ~
    55 43 2
    11 32 11 ~ ~
  `)
}
function answer() {
  return wot.play('12 32 3 ~  55 32 11 ~  55 43 2 11  32 11 ~ ~')
}
function home() {
  return khaen.drone().gain(.5)
}
function beat() {
  return stack(kick.hit('X ~ x~ x'), ching.hit('~o ~o ~o ~o').gain(.5))
}
function deep() {
  return haisong.play('1~ ~ 1~ 1~')
}

song(
  section('words', 4, words(), home()),
  section('answer', 4, answer(), home(), beat()),
  section('words again', 4, words(), home(), beat(), deep()),
  section('answer again', 4, answer(), home(), beat(), deep()),
)
```

請留意兩個地方：

1. **第四句提早進來。** `and I` 是兩個輕音節，所以放在前一小節的最後一拍，讓 **KNOW** 落在第一拍。這種提早進來的音稱為**弱起**（pickup）。
2. **`wot` 吹奏的是同一條旋律。** 因為剛聽過歌詞，笛聲出現時，可能會自然想起那些字。

人聲演唱時就是主角，其他樂器應該降低音量、減少音數。這個例子的第一段只有 drone 伴奏，到了第三段人聲再次出現，才加入鼓和低音。

## 換你試試

請先留意：修改歌詞之後，這個頁面會以短音代替歌聲，因為網頁只能播放事先唱好的句子。想聽 LEONA 唱自己的歌詞，請按「存檔」，再用 Morlam 桌面版打開。桌面版第一次使用前需要安裝歌聲，步驟在本課最下方。

1. 想一件今天發生的小事，用一句英文**說**出來。一邊拍手，一邊找出重音節。不確定時可以查字典：音標中 ˈ 後面的音節是重音，例如 tonight 是 /təˈnaɪt/，重音在 night。
2. 每個重音放一拍，輕音節填在中間（一個音節對應一個音，數量必須相同）。先全部使用 `1`，確認節奏之後再調整高低。
3. 接著寫第二句，讓旋律回到 `1`。

還沒有靈感時，可以只寫歌詞，省略旋律：

```text
voice: sing('walking home tonight')
```

系統會依照重音產生一份初稿，旋律顯示在播放鍵下方的小字中。把它抄進程式，再從那裡修改。

:::more 參考寫法
rain 是最重要的字，所以時間最長，並且帶有轉音。輕音節 in 也落在拍子上，因為這一句只有兩個重音，中間那一拍需要有字。

```morlam name=ans bars=2
setcpm(92/4)
drum: klong.hit('X ~ x~x ~')
home: khaen.drone().gain(.5)
voice: sing('walking in the rain', '55 43 (21) _  _ ~ ~ ~')
```
:::

:::more 依善歌手的做法：由字決定音高
英文的字有輕重，所以歌詞決定的是**拍子**。寮語和依善話以**聲調**分辨意思，和中文一樣，音高錯了就會變成另一個字。因此 mor lam 歌手並不是先有固定的旋律再填詞，而是掌握幾種熟悉的句型，再依照每個字的聲調，當場唱出旋律。

中文歌也會遇到同樣的問題。例如「國旗」兩個字的聲調都往上，如果旋律往下，就可能被聽成其他字。

來源：Terry E. Miller，[Lao lam](https://seasite.niu.edu/lao/LaoStudies/tmill.htm)；[Mor lam](https://en.wikipedia.org/wiki/Mor_lam)
:::

## 本課重點

- 先說一遍，找出**重音**，再把重音節放在拍子上。
- 一個音節對應一個音，`_` 延長，`( )` 轉音，`~` 換氣。
- **弱起**：輕音節放在前一拍，讓重音節落在第一拍。

想加入吸氣、加深抖音或安排合唱，請參考[廟會第 15 課](course-1-morlam.html#15-singer)。把一個字拆成音節當作節奏使用，請參考 [Morlam × Techno 第 13 課](course-3-fusion.html#13-syllable)。

:::more 在桌面版安裝歌聲
課程使用的歌聲名為 LEONA，由 Lotte V 製作。作者希望使用者從官方頁面下載，所以 Morlam 沒有附上檔案。只需要安裝一次：

1. 開啟 Morlam 桌面版（還沒有安裝的話可以先略過，不影響課程學習）。在最下方的指令列輸入 `voice page` 並按 Enter，就會開啟 [LEONA 的下載頁](https://github.com/lottev1991/LotteV-Voicebank-Update-Repo/releases/tag/v0.0.1b-leona)。請先閱讀頁面上的使用條款。
2. 下載 `LEONA.-Ubasti-.AI.for.DiffSinger.BETA.zip`，大約 536 MB，不需要解壓縮。
3. 回到 Morlam，輸入 `voice import` 並按 Enter，程式會在「下載」資料夾中尋找這個檔案。如果檔案放在其他位置，請在後面加上路徑，例如 `voice import D:\music\LEONA.zip`。

歌聲功能只支援桌面版，在瀏覽器中開啟的 Morlam 無法使用。
:::
:::more 歌聲、授權與參考資料
演唱者 LEONA 是由 Lotte V 製作的歌聲合成音源，電腦會依照輸入的歌詞和音高演唱。課程中的歌詞都是原創。

Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.

歌聲採用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授權，使用時須標示作者。負責產生聲音的程式（vocoder）採用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 授權，NC 代表「非商業使用」。依照本課程的理解，使用這個歌聲製作的歌曲不得用於營利。

來源：Berklee 的 Keppie Coutts 談[保留語言本身的重音](https://www.berklee.edu/news/berklee-riffs-natural-music-language)；[Lyric setting](https://en.wikipedia.org/wiki/Lyric_setting)
:::

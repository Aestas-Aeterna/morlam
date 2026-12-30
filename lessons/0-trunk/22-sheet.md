# 22 · 速查表

「從 0 開始」的重點都整理在這一頁，需要時可以隨時查閱。

## 記號

| 記號 | 意思 | 例子 |
|---|---|---|
| 空格 | 進入下一拍 | `x x x x` 是四拍 |
| 寫在一起 | 平分一拍 | `xx` 兩份，`xxx` 三份，`xxxx` 四份 |
| `~` | 安靜 | `x ~ x ~` |
| `_` | 延長 | `5 _` 是兩拍 |
| `X` | 重音 | `X x x x` |
| `g` | 輕觸鼓面（長鼓專用） | `X g g g` |
| `o` | 讓聲音延續（小鈸） | `~o ~o ~o ~o` |
| `1 2 3 4 5` | 由低到高的五個音 | `1` 是家 |
| `[ , ]` | 同時響起 | `[1,4]` 很安穩。使用 `yai` 時，`[1,2,4]` 較暗，`[2,4,5]` 較亮 |
| `1'` 和 `1-` | 高八度、低八度 | `"1 1' 1-"` |
| `(35)` | 一個音節唱兩個音（在 `sing( )` 裡） | `(35) 3 1 ~` |

## 一行程式的結構

```text
drum:   kick   .hit('X x x x')   .gain(.8)
名字     樂器    打法               音量
```

- 鼓、鈸、拍手、木板使用 `.hit( )`。演奏旋律、和弦、低音的樂器使用 `.play( )`，木琴 `ponglang` 也是。
- 名字前面加上 `_`，那一行就會靜音。

## 常用樂器

| 用途 | 樂器 |
|---|---|
| 每一拍的鼓 | `kick`、`ramana`（大扁鼓）、`klong`（長鼓） |
| 第二、四拍 | `clap`、`snare`、`krap`（木板） |
| 反拍 | `ching`（小鈸）、`hat` |
| 低音 | `haisong`（陶甕）、`sawbass`（合成器） |
| 旋律 | `phin`（撥弦）、`khaen`（吹管）、`ponglang`（敲擊）、`so`（拉弦）、`wot`（圓形排笛） |
| 持續音 | `khaen.drone()` |
| 長音、和弦 | `strings` |
| 人聲 | `sing('英文字', '旋律')`：一個音節對應一個音，重音節放在拍子上 |

## 改變聲音的寫法

這些寫法會在後面三個部分介紹。所有樂器都能在[聲音速查表](#23-list)逐一試聽，那裡也整理了常用的效果。

| 寫法 | 作用 | 課程 |
|---|---|---|
| `3:slide` `3:grace` `3:shake` | 滑入 3；在 3 前面加一個極短的音；讓長音 3 產生變化（phin 推弦、so 抖音、木琴連續快敲） | [廟會第 4 課](course-1-morlam.html#04-hands) |
| `.pan(.2)` | 調整左右位置 | [廟會第 7 課](course-1-morlam.html#07-sides) |
| `.outdoor(30)` | 位於室外，距離 30 公尺 | [廟會第 9 課](course-1-morlam.html#09-outside) |
| `.harmony(2)` | 加入第二聲部合唱 | [廟會第 15 課](course-1-morlam.html#15-singer) |
| `.attack(1)`、`.release(1)` | 聲音變大和消失所需的時間 | [Techno 第 5 課](course-2-techno.html#05-shape) |
| `.delay(.5)` | 回聲 | [Techno 第 7 課](course-2-techno.html#07-echo) |
| `.lpf(800)` | 讓聲音變暗，數字越小越暗 | [Techno 第 8 課](course-2-techno.html#08-light) |
| `.lpenv(5)` | 每個音由亮變暗 | [Techno 第 12 課](course-2-techno.html#12-mouth) |
| `.glide()` | 從前一個音滑到下一個音 | [Techno 第 13 課](course-2-techno.html#13-glide) |
| `.indoor(8)` | 位於室內，距離 8 公尺 | [Techno 第 16 課](course-2-techno.html#16-inside) |
| `.glitch(.5)` | 把每個音切成兩段，有的縮短、倒放或升高八度，有的拿掉 | [Techno 第 22 課](course-2-techno.html#22-cut) |
| `.haze()` | 音高輕微飄移 | [Morlam × Techno 第 6 課](course-3-fusion.html#06-haze) |
| `.flicker()` | 快速明暗閃爍 | [Morlam × Techno 第 8 課](course-3-fusion.html#08-flicker) |

## 整首歌

| 寫法 | 作用 |
|---|---|
| `setcpm(110/4)` | 速度：一分鐘 110 拍，一小節四拍 |
| `lai('yai')` | 選擇一組音和家的位置。`yai` 較暗，`sutsanaen` 較亮 |
| `function 名字() { return … }` | 為一段音樂命名 |
| `stack(a, b, c)` | 讓多個樂器一起播放 |
| `so.follow(tune(), 'beat')` | 跟隨同一條旋律，一拍一個音 |
| `.lastOf(4, 'fast')` | 每四小節的最後一次快一倍 |
| `.sometimesBy(.3, 'rest')` | 有三成的機率休息 |
| `section('名字', 4, a, b)` | 一個段落 |
| `song(section(…), section(…))` | 安排段落順序 |

## 聽力總複習

共六題，聲音都是新的，觀念都學過。先聽，再思考，最後打開答案。答錯時，可以回到對應的課程複習。

```quiz
1. 哪一個的兩個樂器互相**錯開**？
A: setcpm(104/4)\nlow: ramana.hit('X ~ x ~')\nhigh: krap.hit('x ~ x ~')
B: setcpm(104/4)\nlow: ramana.hit('X ~ x ~')\nhigh: krap.hit('~ x ~ x')
= B。一個樂器發聲時，另一個留空，所以兩個都聽得清楚。（[第 4 課](#04-together)）
```

```quiz
2. 哪一個把一拍分成**三份**，帶有搖擺感？
A: setcpm(84/4)\nlow: klong.hit('X ~ x ~')\nhigh: ching.hit('x~o x~o x~o x~o')
B: setcpm(84/4)\nlow: klong.hit('X ~ x ~')\nhigh: ching.hit('x~oo x~oo x~oo x~oo')
= A。一拍三格，念「轉圈圈」對得上，只是中間那格沒有聲音。B 一拍四格，念「咚嗒咚嗒」才對得上。（[第 7 課](#07-split)）
```

```quiz
3. 哪一句說完了，並且**回到家**？
A: setcpm(100/4)\nhome: khaen.drone().gain(.6)\ntune: ponglang.play('5 45 3 2  3 21 2 ~')
B: setcpm(100/4)\nhome: khaen.drone().gain(.6)\ntune: ponglang.play('5 45 3 2  3 23 1 ~')
= B。最後停在 `1`。A 停在 `2`，聽起來還沒結束。（[第 9 課](#09-home)、[第 11 課](#11-phrase)）
```

```quiz
4. 數字相同，lai 不同。哪一個比較**亮**？
A: setcpm(100/4)\nlai('sutsanaen')\nhome: khaen.drone().gain(.6)\ntune: ponglang.play('1 23 4 5  3 2 1 ~')
B: setcpm(100/4)\nlai('yai')\nhome: khaen.drone().gain(.6)\ntune: ponglang.play('1 23 4 5  3 2 1 ~')
= A，`sutsanaen`。B 是 `yai`，比較暗。（[第 14 課](#14-homes)）
```

```quiz
5. 哪一個的 so **跟隨同一條旋律**，只是音比較少？
A: setcpm(100/4)\nlead: phin.play('5 43 2 3  1 23 1 ~').plain()\nbow: so.play('2 _ 5 _  4 _ 3 _').plain()
B: setcpm(100/4)\nlead: phin.play('5 43 2 3  1 23 1 ~').plain()\nbow: so.follow(phin.play('5 43 2 3  1 23 1 ~'), 'beat').plain()
= B。so 的音全部取自 phin 的旋律。A 的 so 演奏的是另一條旋律。（[第 16 課](#16-follow)）
```

```quiz
6. 請聽久一點。哪一個**先減少，再增加**？
A: setcpm(130/4)\nlow: kick.hit('X x x x')\nhand: clap.hit('~ x ~ x')\ntop: ching.hit('~o ~o ~o ~o')
B: setcpm(130/4)\nlow: kick.hit('X x x x  X x x x  ~ ~ ~ ~  X x x x')\nhand: clap.hit('~ x ~ x  ~ x ~ x  ~ ~ ~ ~  ~ x ~ x')\ntop: ching.hit('~o ~o ~o ~o')
= B。第三小節只剩小鈸，所以大鼓回來時特別有力。（[第 19 課](#19-form)）
```

答對四題以上，就可以開始創作自己的歌。不到四題的話，建議先複習答錯的課程。

## 名詞索引

討論音樂時經常使用這些名詞。需要複習時，點選連結就能回到課程再聽一次。

**節奏**

| 名詞 | 英文 | 說明 | 課程 |
|---|---|---|---|
| 拍子 | beat | 讓人想跟著點頭的穩定間隔 | [第 1 課](#01-beat) |
| 小節 | bar | 從一數到四的一輪 | [第 2 課](#02-bar) |
| 重音 | accent | 比其他聲音更重的那一下 | [第 3 課](#03-accent) |
| 反拍 | offbeat | 兩拍的中間 | [第 5 課](#05-offbeat) |
| 速度 | tempo | 一分鐘的拍數 | [第 6 課](#06-tempo) |
| 三連音 | triplet | 一拍分成三份 | [第 7 課](#07-split) |
| 過門 | fill | 在最後一拍或一小節變化，提示這一組結束 | [第 7 課](#07-split) |
| 弱起 | pickup | 比第一拍提早進來的音 | [第 20 課](#20-voice) |
| 切分 | syncopation | 拿掉或移開原本落在拍子上的重音 | [廟會第 11 課](course-1-morlam.html#11-hips) |
| 半速 | half-time | 拍手減少一半，感覺慢一倍 | [Morlam × Techno 第 2 課](course-3-fusion.html#02-floors) |

**旋律**

| 名詞 | 英文 | 說明 | 課程 |
|---|---|---|---|
| 音高 | pitch | 聲音的高低 | [第 8 課](#08-pitch) |
| 主音 | tonic | 帶來結束感的音，也就是家 | [第 9 課](#09-home) |
| 音階 | scale | 一首歌使用的一組音 | [第 9 課](#09-home) |
| 樂句 | phrase | 音樂中的一句話 | [第 11 課](#11-phrase) |
| 調式 | mode | 同一組音，換一個家 | [第 14 課](#14-homes) |
| 轉音 | melisma | 一個音節唱多個音 | [第 20 課](#20-voice) |
| 裝飾音 | embellishing tone | 加在主要音旁邊的短音 | [廟會第 3 課](course-1-morlam.html#03-bones) |
| 鉤子 | hook | 反覆出現、容易記住的短句 | [Techno 第 6 課](course-2-techno.html#06-hook) |

**多個聲音的配合**

| 名詞 | 英文 | 說明 | 課程 |
|---|---|---|---|
| 八度 | octave | 同一個音的較高或較低版本 | [第 12 課](#12-bass) |
| 和弦 | chord | 三個以上的音同時響起 | [第 13 課](#13-together) |
| 持續音 | drone | 固定不動的長音 | [第 9 課](#09-home) |
| 支聲複音 | heterophony | 同一條旋律，同時存在多種版本 | [第 16 課](#16-follow) |
| 呼應 | call and response | 一個先唱，其他人回應 | [廟會第 5 課](course-1-morlam.html#05-caller) |

**聲音和結構**

| 名詞 | 英文 | 說明 | 課程 |
|---|---|---|---|
| 音色 | timbre | 每個樂器獨特的聲音 | [第 17 課](#17-front) |
| 濾波 | filter | 減少高頻或低頻，讓聲音變暗或變薄 | [Techno 第 8 課](course-2-techno.html#08-light) |
| 泛音 | overtone | 一個音所包含的較高聲音 | [Techno 第 9 課](course-2-techno.html#09-layers) |
| 抖音 | vibrato | 長音逐漸產生的起伏 | [廟會第 15 課](course-1-morlam.html#15-singer) |
| 雜訊 | noise | 沒有音高的聲音 | [Techno 第 14 課](course-2-techno.html#14-noise) |
| 殘響 | reverb | 聲音經牆面反射後混合成的尾音 | [Techno 第 16 課](course-2-techno.html#16-inside) |
| 失真 | distortion | 讓聲音變粗，產生新的泛音 | [Techno 第 21 課](course-2-techno.html#21-rough) |
| 側鏈 | sidechain | 大鼓響起時，其他聲音自動降低音量 | [Techno 第 3 課](course-2-techno.html#03-bounce) |
| 變奏 | variation | 重複，再加上一點改變 | [第 18 課](#18-change) |
| 對比 | contrast | 前面收斂，後面才有份量 | [第 19 課](#19-form) |
| 往上堆 | build | 高潮之前逐漸變密、變亮的段落 | [Morlam × Techno 第 7 課](course-3-fusion.html#07-build) |

## 作品不太對勁時

| 狀況 | 建議 |
|---|---|
| 不會想跟著動 | 檢查反拍是否有聲音，沒有的話加入 `~o` |
| 太雜亂 | 先關掉一半的樂器，再逐一加回來 |
| 太單調 | 拿掉一個樂器四小節，再放回來 |
| 旋律記不住 | 重複第一句，只改變結尾 |
| 缺少結束感 | 讓最後一個音停在 `1` |
| 太早結束 | 讓最後一個音**避開** `1` |
| 歌詞聽不懂 | 先說一遍，把重音移到拍子上，再減少字數 |
| 主角不明顯 | 降低其他樂器的音量 |
| 聽不到低音 | 先改用耳機，手機喇叭無法播放很低的聲音。仍然聽不到時，讓低音與大鼓錯開，例如 `~1 ~1 ~1 ~1` |
| 聲音單薄 | 加入一個跟隨旋律、節奏較慢的樂器（`.follow( )`） |
| 出現紅字 | 查看指出的行數，通常是缺少引號或括號 |

如果仍然沒有改善，先休息一下，再重新聽一次。

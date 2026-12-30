# 23 · 聲音速查表

所有樂器和常用效果都整理在這一頁，不必依照順序閱讀。需要尋找合適的聲音時，可以在這裡逐一試聽。

每一段都依照名稱的順序播放，一個樂器一小節。

## 泰國和依善的樂器

```morlam name=hands bars=8 grid=off
setcpm(100/4)
lai('yai')
song(
  section('phin', 1, phin.play('1 3 5 4')),
  section('phinelec', 1, phinelec.play('1 3 5 4')),
  section('khaen', 1, khaen.play('1 3 5 4')),
  section('so', 1, so.play('1 3 5 4')),
  section('wot', 1, wot.play('1 3 5 4')),
  section('ponglang', 1, ponglang.play('1 3 5 4')),
  section('ranat', 1, ranat.play('1 3 5 4')),
  section('khong', 1, khong.play('1 3 5 4')),
)
```

| 名稱 | 樂器 | 適合 |
|---|---|---|
| `phin` | 撥弦琴 | 旋律，快速的音也很清楚 |
| `phinelec` | 電 phin | 旋律，聲音比較粗 |
| `khaen` | 竹製吹管 | 旋律、drone |
| `so` | 拉弦胡琴 | 綿長的句子 |
| `wot` | 圓形排笛 | 高音旋律 |
| `ponglang` | 懸掛敲奏的木琴 | 節奏感強的旋律 |
| `ranat` | 泰國木琴 | 快速的旋律 |
| `khong` | 鑼 | 段落開始或結束的一擊 |

## 適合旋律的電子音色

```morlam name=lead bars=8 grid=off
setcpm(100/4)
lai('yai')
song(
  section('beam', 1, beam.play('1 3 5 _')),
  section('whistle', 1, whistle.play('1 3 5 _')),
  section('anthem', 1, anthem.play('1 3 5 _')),
  section('lead', 1, lead.play('1 3 5 _')),
  section('fuzz', 1, fuzz.play('1 3 5 _')),
  section('hollow', 1, hollow.play('1 3 5 _')),
  section('lofi', 1, lofi.play('1 3 5 _')),
  section('chip', 1, chip.play('1 3 5 _')),
)
```

| 名稱 | 聽感 | 適合 |
|---|---|---|
| `beam` | 明亮、平直的長音 | 主角，搭配 `.glide()` |
| `whistle` | 口哨聲 | 高音句子 |
| `anthem` | 三個八度同時響起 | 最高潮的旋律 |
| `lead` | 粗厚，音高略為飄移 | 主角，搭配 `.glitch()` |
| `fuzz` | 堅硬、狹窄 | 切碎的短句 |
| `hollow` | 圓潤、偏暗 | 簡單的鉤子 |
| `lofi` | 像舊錄音帶 | 安靜的段落 |
| `chip` | 老式電玩 | 快速跳躍的旋律 |

## 短促的電子音色

```morlam name=short bars=4 grid=off
setcpm(100/4)
lai('yai')
song(
  section('pluck', 1, pluck.play('1 3 5 4')),
  section('droplet', 1, droplet.play('1 3 5 4')),
  section('bell', 1, bell.play('1 3 5 4')),
  section('stab', 1, stab.play('1 3 5 4')),
)
```

| 名稱 | 聽感 | 適合 |
|---|---|---|
| `pluck` | 合成的撥弦聲 | 連續的音型，搭配 `.delay()` |
| `droplet` | 水滴 | 緩慢的節奏，搭配 `.clip(2)` |
| `bell` | 敲擊玻璃 | 高音點綴 |
| `stab` | 極短、有力的一擊 | 反拍的和弦，例如 `[1,2,4]` |

## 長音和和弦

```morlam name=sky bars=5 grid=off
setcpm(84/4)
lai('yai')
song(
  section('cosmos', 1, cosmos.play('[1,4] _ _ _')),
  section('strings', 1, strings.play('[1,4] _ _ _')),
  section('pad', 1, pad.play('[1,4] _ _ _')),
  section('organ', 1, organ.play('[1,4] _ _ _')),
  section('supersaw', 1, supersaw.play('[1,4] _ _ _')),
)
```

| 名稱 | 聽感 | 適合 |
|---|---|---|
| `cosmos` | 穩定的長音，帶有輕微抖動 | 背景，搭配 `.haze()` |
| `strings` | 類似弦樂合奏，逐漸變大聲 | 和弦 |
| `pad` | 偏暗的長音 | 音量較小的背景 |
| `organ` | 現代 morlam 樂團使用的電子琴 | 和弦、短句 |
| `supersaw` | 七個音高略有差異的聲音疊在一起，非常明亮 | 大音量的和弦 |

## 低音

```morlam name=bass bars=8 grid=off
setcpm(100/4)
lai('yai')
song(
  section('haisong', 1, haisong.play('1 ~ 1 1')),
  section('bass', 1, bass.play('a1 _ ~ a1')),
  section('sawbass', 1, sawbass.play('a1 _ ~ a1')),
  section('acid', 1, acid.play('a1 _ ~ a1')),
  section('sub808', 1, sub808.play('a1 _ ~ a1')),
  section('reese', 1, reese.play('a1 _ ~ a1')),
  section('buzz', 1, buzz.play('a1 _ ~ a1')),
  section('hardkick', 1, hardkick.play('a1 _ ~ a1')),
)
```

| 名稱 | 聽感 | 適合 |
|---|---|---|
| `haisong` | 陶甕上的橡皮筋 | 廟會舞曲 |
| `bass` | 簡單、乾淨 | 各種風格 |
| `sawbass` | 圓潤、短促 | 連續的低音 |
| `acid` | 每個音由亮變暗 | 反覆的短句，搭配 `.lpenv()` |
| `sub808` | 極低、綿長 | 慢歌 |
| `reese` | 三個音高略有差異的音疊在一起，緩慢晃動 | 偏暗的長音 |
| `buzz` | 寬厚、粗獷 | 延續很久的單音 |
| `hardkick` | 結合大鼓與低音 | 快速、強烈的歌曲 |

## 鼓

```morlam name=drums bars=11 grid=off
setcpm(100/4)
lai('yai')
song(
  section('klong', 1, klong.hit('x t x g')),
  section('ramana', 1, ramana.hit('x o x t')),
  section('ching', 1, ching.hit('o x o x')),
  section('chapyai', 1, chapyai.hit('x ~ ~ ~')),
  section('krap', 1, krap.hit('x x x x')),
  section('kick', 1, kick.hit('x x x x')),
  section('snare', 1, snare.hit('x x x x')),
  section('clap', 1, clap.hit('x x x x')),
  section('hat', 1, hat.hit('x x o x')),
  section('tom', 1, tom.hit('x o t x')),
  section('fizz', 1, fizz.hit('x x o x')),
)
```

`x` 是最基本的打法。`klong` 另有 `t`（拍）和 `g`（輕觸）；`ramana` 有 `o`（響音）和 `t`（拍）；`ching` 的 `o` 是讓聲音延續，`x` 是悶住；`hat` 和 `fizz` 的 `o` 是長音；`tom` 有 `x` `o` `t` 三種音高。

`chapyai` 是大鈸，`snare` 是小鼓，`hat` 是極短的「嚓」聲，`tom` 是有音高變化的鼓，`fizz` 類似打開汽水的「滋」聲。

`kick`、`snare`、`clap`、`hat`、`tom`、`crash` 各有四套音色，用 `.bank( )` 切換：`tr909`、`tr808`、`kit80`、`hard`。

```morlam name=kits bars=4 grid=off
setcpm(120/4)
song(
  section('tr909', 1, stack(kick.hit('X ~ X ~'), snare.hit('~ X ~ X'), hat.hit('xx xx xx xo')).bank('tr909')),
  section('tr808', 1, stack(kick.hit('X ~ X ~'), snare.hit('~ X ~ X'), hat.hit('xx xx xx xo')).bank('tr808')),
  section('kit80', 1, stack(kick.hit('X ~ X ~'), snare.hit('~ X ~ X'), hat.hit('xx xx xx xo')).bank('kit80')),
  section('hard', 1, stack(kick.hit('X ~ X ~'), snare.hit('~ X ~ X'), hat.hit('xx xx xx xo')).bank('hard')),
)
```

## 銜接段落的音效

```morlam name=marks bars=8 grid=off
setcpm(84/4)
lai('yai')
song(
  section('quake', 1, quake.play('a1 _ _ _')),
  section('toll', 1, toll.play('a5 _ _ _')),
  section('impact', 1, impact.hit('x ~ ~ ~')),
  section('crash', 1, crash.hit('x ~ ~ ~')),
  section('zap', 1, zap.play('a2 _ ~ ~')),
  section('riser', 1, riser.play('1 _ _ _')),
  section('faller', 1, faller.play('1 _ _ _')),
  section('stars', 1, stars.play('g8 _ _ _')),
)
```

`quake` 是低沉的隆隆聲，`toll` 是鐘聲，`impact` 是沉重的撞擊，`crash` 是大鈸，`zap` 是音高下墜的雷射聲，`riser` 是逐漸升高的風聲，`faller` 是逐漸降低的風聲，`stars` 是閃爍的高音。通常只在段落的開始或結束使用一次。

## 逐一試聽效果

使用同一句旋律，第一小節不加效果，之後每小節只加一種：

```morlam name=fx bars=7 grid=off
setcpm(84/4)
lai('yai')
song(
  section('dry', 1, cosmos.play('[1-,4-] _ 3- 5-')),
  section('haze', 1, cosmos.play('[1-,4-] _ 3- 5-').haze()),
  section('flicker', 1, cosmos.play('[1-,4-] _ 3- 5-').flicker(1)),
  section('lpf', 1, cosmos.play('[1-,4-] _ 3- 5-').lpf(683)),
  section('delay', 1, cosmos.play('[1-,4-] _ 3- 5-').delay(.5)),
  section('indoor', 1, cosmos.play('[1-,4-] _ 3- 5-').indoor(14)),
  section('outdoor', 1, cosmos.play('[1-,4-] _ 3- 5-').outdoor(60)),
)
```

| 寫法 | 作用 | 課程 |
|---|---|---|
| `.gain(.5)` | 音量 | [第 17 課](#17-front) |
| `.lpf(800)` | 亮暗 | [Techno 第 8 課](course-2-techno.html#08-light) |
| `.unison(7)`、`.detune(.25)` | 疊加的音數、彼此的音高差距（電子音色） | [Techno 第 23 課](course-2-techno.html#23-crowd) |
| `.attack(1)`、`.release(1)` | 聲音變大和消失所需的時間 | [Techno 第 5 課](course-2-techno.html#05-shape) |
| `.clip(2)` | 音的長度，`2` 代表兩倍長 | [Morlam × Techno 第 9 課](course-3-fusion.html#09-stars) |
| `.lpenv(5)`、`.lpdecay(.2)`、`.lpq(10)` | `.lpenv` 讓每個音由亮變暗；`.lpdecay` 設定變暗所需的秒數；`.lpq` 的數字越大，聲音越尖銳 | [Techno 第 12 課](course-2-techno.html#12-mouth) |
| `.lpq('<22 6 6>*16')` | 一小節分成十六格，依序使用 22、6、6，所以每三格有一格特別尖銳 | [Techno 第 17 課](course-2-techno.html#17-acperience) |
| `.duckdepth(.85)`、`.duckattack(.36)` | 接在大鼓的 `.duck()` 後面，設定大鼓響起時合成器降低多少音量，以及幾秒後恢復 | [Techno 第 25 課](course-2-techno.html#25-clarity) |
| `.haze()`、`.haze('.6:3')` | 音高輕微飄移 | [Morlam × Techno 第 6 課](course-3-fusion.html#06-haze) |
| `.flicker()`、`.flicker(1)` | 快速明暗閃爍 | [Morlam × Techno 第 8 課](course-3-fusion.html#08-flicker) |
| `.glide(.15)` | 從前一個音滑到下一個音 | [Techno 第 13 課](course-2-techno.html#13-glide) |
| `.glitch(.5)`、`.chop(4)` | 切成小段 | [Techno 第 22 課](course-2-techno.html#22-cut) |
| `.pan(.2)` | 左右位置 | [廟會 第 7 課](course-1-morlam.html#07-sides) |
| `.delay(.5)`、`.delay(.5, .7)` | 回聲 | [Techno 第 7 課](course-2-techno.html#07-echo) |
| `.indoor(8)`、`.indoor(2, 'room')` | 室內距離，單位是公尺 | [Techno 第 16 課](course-2-techno.html#16-inside) |
| `.outdoor(80)`、`.outdoor(20, 'field')` | 室外距離，單位是公尺 | [廟會 第 9 課](course-1-morlam.html#09-outside) |
| `.duck()` | 寫在大鼓後面，大鼓響起時合成器自動降低音量 | [Techno 第 3 課](course-2-techno.html#03-bounce) |
| `.distort('2:.5')`、`.crush(5)` | 讓聲音變粗、降低音質 | [Techno 第 21 課](course-2-techno.html#21-rough) |
| `.room(.4).size(.6)` | 只加入殘響，不涉及距離。`.size( )` 設定房間大小 | [廟會 第 10 課](course-1-morlam.html#10-parade) |

大部分的數字都能換成 `slider(現在, 最小, 最大)`，一邊聽一邊調整。`.style( )`、`.glitch( )`、`.harmony( )`、`.tongue( )`、`.answer( )`、`.sometimesBy( )` 和 `setcpm( )` 不支援滑桿。

人聲另有四種設定：`.vibmod(.6)`、`.vib(5)` 調整抖音的深度和速度，`.harmony(2)` 加入第二聲部合唱，`.double()` 疊加低八度、音量很小的同一條旋律，讓聲音更厚（[廟會第 15 課](course-1-morlam.html#15-singer)），`.syllable('0 0 ~ 2')` 拆成音節（[Morlam × Techno 第 13 課](course-3-fusion.html#13-syllable)）。

## 適合搭配的效果

前六組可以播放試聽，每組兩小節。表格最後兩組只有文字說明：

```morlam name=pairs bars=12 grid=off
setcpm(120/4)
song(
  section('mouth and glide', 2, acid.play('g1_g2_ g1~g1~ bb1_g2_ f1~g1~').lpenv(5).glide(.09)),
  section('holes and echo', 2, pluck.play('d5 ~ g5 ~  bb4 ~ ~ ~').delay(.6, .6)),
  section('slow start and duck', 2, kick.hit('X X X X').duck(), supersaw.play('[g3,bb3,d4] _ _ _').attack(.5).lpf(1549).gain(.6)),
  section('rough and cut', 2, fuzz.play('d5 _ c5 bb4').glitch(.8)),
  section('haze and far', 2, cosmos.play('[g3,d4] _ _ _').haze().outdoor(150)),
  section('riser and silence', 2, riser.play('1 _ _ ~  ~ ~ ~ ~').gain(.6), kick.hit('~ ~ ~ ~  X X X X'), acid.play('~ ~ ~ ~  a1 a1_a1c2 a1 g1a1')),
)
```

| 組合 | 適合 | 原因 |
|---|---|---|
| `.lpenv( )` 加 `.glide( )` | acid 低音 | 每個音由亮變暗，相連的音之間還會滑動 |
| `~` 加 `.delay( )` | 短旋律 | 旋律停頓時，才聽得到回聲 |
| 和弦加 `.attack( )`，大鼓加 `.duck()` | 長和弦 | 和弦逐漸變大，大鼓響起時又降低，起伏非常明顯 |
| 粗厚的音色（例如 `fuzz`）加 `.glitch( )` | 短旋律 | 粗厚的聲音沒有空隙，切斷的位置最清楚 |
| `.haze()` 加 `.outdoor( )` | 背景長音 | 音高輕微飄移，聲音位於遠處，不會與旋律競爭 |
| `riser` 加一拍以上的安靜 | drop 之前 | 風聲逐漸升高後停止，大鼓進場更加明顯 |
| `.pan( )` 加 `.outdoor( )` | 廟會樂團 | 分別決定左右位置和距離 |
| `.harmony(2)` | 最後一次副歌 | 前面保持獨唱，最後加入合唱才有對比 |

以下組合建議避免：

| 組合 | 原因 |
|---|---|
| 低音加 `.delay( )`、`.indoor( )`、`.unison(7)` | 低頻互相重疊，變得模糊 |
| `.distort( )` 加 `.unison(7)` | 變成一片雜訊，無法分辨音高 |
| `.flicker( )` 和 `stars` 用在同一段 | 兩者都在閃爍，不容易區分 |
| `.delay( )` 加 `.indoor( )` 用在同一個聲音 | 回聲和殘響混在一起，兩者都不清楚 |
| 每個樂器都加 `.haze()` | 沒有任何音高是準確的，聽起來像走音 |

## 讓旋律偶爾變化

同一句旋律重複太久會顯得單調。以下每兩小節為一組，第一小節照原樣演奏，第二小節變化一次：

```morlam name=change bars=8 grid=off
setcpm(100/4)
lai('yai')
song(
  section('up', 2, phin.play('1 23 5 _').lastOf(2, 'up')),
  section('ply', 2, phin.play('1 23 5 _').lastOf(2, 'ply')),
  section('rev', 2, phin.play('1 23 5 _').lastOf(2, 'rev')),
  section('fast', 2, phin.play('1 23 5 _').lastOf(2, 'fast')),
)
```

| 變化方式 | 效果 |
|---|---|
| `'up'`、`'down'` | 升高、降低八度 |
| `'ply'` | 每個音打兩次 |
| `'rev'` | 倒著演奏 |
| `'fast'`、`'slow'` | 快一倍、慢一倍 |
| `'clip'` | 縮短每個音 |
| `'trail'`、`'quiet'`、`'rest'` | 加上輕微回聲、音量減半、靜音 |

| 變化時機 | 意義 |
|---|---|
| `.lastOf(4, 'up')`、`.firstOf(4, 'up')` | 每四小節的最後一次、第一次 |
| `.sometimesBy(.3, 'up')` | 每次有三成的機率 |
| `.rarely('up')`、`.sometimes('up')`、`.often('up')` | 很少、一半、經常 |

`.lastOf( )` 和 `.sometimesBy( )` 在[第 18 課](#18-change)介紹過，其他名稱的用法相同。想暫時關閉一個樂器，又想保留程式時，在最後加上 `.mute()` 即可。

## 演奏手法的記號

`3:slide` 是滑入，`3:grace` 在前面加一個極短的音，`(34)` 把兩個音連起來，`3:shake` 為長音加上變化（phin 推弦、so 抖音、木琴滾奏），`3:plain` 關閉這個音的自動裝飾。詳見[廟會 第 4 課](course-1-morlam.html#04-hands)。

吹管樂器另有 `.tongue(1)`，每個音都用舌頭點一下；設為 `0` 則是一口氣連續吹奏。

## 內建的鼓和曲子

不想從空白開始時，可以先使用內建的素材，再逐步換成自己的內容：

```morlam name=ready bars=8
setcpm(110/4)
lai('yai')
drums: klong.groove('seung').fill(4)
bell: ching.groove('chingchap').gain(.6)
tune: khaen.tune('noksai')
echo: phin.answer(khaen.tune('noksai'), 4).gain(.5)
```

`.groove( )` 是有名稱的鼓組節奏，例如 `'seung'` 是一種輕快的長鼓打法。`.fill(4)` 把每四小節的最後一小節換成過門。`.tune( )` 是傳統旋律，例如 `'noksai'`。完整的名單可以用下方的 `tunes()`、`grooves()` 查詢。`.answer(旋律, 4)` 會延後四拍再演奏一次。

## 查詢 Morlam 的說明

在 Morlam 桌面版中，把下列內容單獨寫成一行，答案就會顯示在下方：

| 寫法 | 說明內容 |
|---|---|
| `help('khaen')` | 這個樂器的用法 |
| `tunes()`、`grooves()` | 內建的曲子和鼓組節奏 |
| `explain(khaen.play('1 3 5 _'))` | 以文字說明這一行的作用 |
| `code(khaen.play('1 3 5 _'))` | 轉換成純 Strudel 的寫法 |

想以圖形顯示聲音，可以在一行的最後加上：`.pianoroll()` 顯示音高，`.punchcard()` 顯示節奏，`.scope()` 顯示波形，`.spectrum()` 顯示高頻與低頻的分布。

## 聲音不太對勁時

| 狀況 | 建議 |
|---|---|
| 模糊不清 | 把兩個樂器分到左右，或拿掉一個低音 |
| 聽不出遠近 | 背景加上 `.outdoor(80)`，主角保持原樣 |
| 太刺耳 | 只保留一個明亮的聲音，其他用 `.lpf(1500)` 變暗 |
| 太整齊，像機器 | 為一個長音加上 `.haze()`，為旋律加上 `.glide()` |
| 缺少力道 | 暫時不要增加內容，在前面空出一拍 |
| 聽不出效果 | 該處的聲音太滿。先空出一拍，或拿掉其他樂器 |

# 23 · 多個聲音演奏同一個音

第 21 課用失真讓聲音更厚實。另一種方法是**讓多個聲音演奏同一個音，每個音高略有差異**。

先聽只有一個聲音的版本：

```morlam name=a bars=4
setcpm(111/4)
wall: supersaw.play('[f#3,a3,c#4] _ _ _  [d3,f#3,a3] _ _ _  [a3,c#4,e4] _ _ _  [e3,g#3,b3] _ _ _').unison(1).detune(0).gain(.7)
```

再聽七個聲音，每一個的音高都**略有差異**：

```morlam name=b bars=4
setcpm(111/4)
+ wall: supersaw.play('[f#3,a3,c#4] _ _ _  [d3,f#3,a3] _ _ _  [a3,c#4,e4] _ _ _  [e3,g#3,b3] _ _ _').unison(7).detune(.25).gain(.7)
```

`.unison(7)` 表示七個聲音，`.detune(.25)` 表示音高的差距。

## 為什麼略有差異比較好聽

兩個音高幾乎相同的音一起響起，有時互相加強，有時互相抵消，因此聲音會持續輕微起伏。合唱也是如此，每個人的音高都略有差異，所以聽得出是許多人在唱。

如果七個聲音完全相同，只會增加音量，不會變得厚實。

差距應該多大？以下每小節使用一種：

```morlam name=c bars=4
setcpm(111/4)
+ wall: supersaw.play('[f#3,a3,c#4] _ _ _').unison(7).detune('<0 .15 .4 1.2>').gain(.7)
```

第一小節沒有差距，第二、三小節變得厚實。第四小節的差距太大，聽起來像走音。

## 三種音色厚實的樂器

| 樂器 | 聲音 | 適合 |
|---|---|---|
| `supersaw` | 七個音高略有差異的聲音同時響起 | 有力的和弦 |
| `strings` | 多個聲音，逐漸變大 | pad、背景 |
| `anthem` | 同一個音，高、中、低三個八度同時響起 | 最高潮的旋律 |

這三種樂器的音色已經很厚實，直接使用即可，不必再加 `.unison( )`。前面為 `supersaw` 加上 `.unison( )`，只是為了比較一個聲音和七個聲音。[第 20 課](#20-kick)的旋律使用的就是 `anthem`。

## 從單薄到厚實

```morlam name=d bars=8
setcpm(111/4)
drum: kick.hit('X X X X').bank('hard').gain(1.2).duck()
+ alone: whistle.play('c#5 _ b4 a4  a4 _ f#4 a4  e5 _ c#5 b4  b4 _ _ ~').mask('<1 1 1 1 0 0 0 0>')
+ everyone: anthem.play('c#5 _ b4 a4  a4 _ f#4 a4  e5 _ c#5 b4  b4 _ _ ~').gain(.6).mask('<0 0 0 0 1 1 1 1>')
+ wall: supersaw.play('[f#3,a3,c#4] _ _ _  [d3,f#3,a3] _ _ _  [a3,c#4,e4] _ _ _  [e3,g#3,b3] _ _ _').lpf(1549).gain(.35).mask('<0 0 0 0 1 1 1 1>')
```

同一條旋律，前四小節只有 `whistle`，後四小節換成 `anthem` 並加入和弦。**前面保持單薄，後面的厚實才會明顯。**

## 搭配使用

| 搭配對象 | 使用方式 |
|---|---|
| `.attack( )`（第 5 課） | 逐漸變大的適合背景，一開始就大聲的適合主旋律 |
| `.lpf( )`（第 8 課） | 音色厚實的樂器泛音也很多。當作背景時使用 `.lpf(1500)`，避免蓋過主旋律 |
| `.duck()` | 使用有力的和弦時，加在**大鼓**後面，讓和弦在大鼓響起時降低音量 |
| 失真 | 選擇其中一種。同時使用時，不容易聽出音高 |
| 低音 | **避免使用**。很低的音如果略有差異，音量會忽大忽小，失去力道 |

## 換你試試

1. 把 `anthem` 換成 `whistle`，再換回來。哪一個適合開頭，哪一個適合最高潮？
2. 為 `wall` 加上 `.detune(slider(.2, 0, 1))`，拖動滑桿，找出最好聽的位置。
3. 在低音上嘗試：`sawbass.play('f#1 f#1 f#1 f#1').unison(7).detune(.4)`。聽起來還有力嗎？

## 聽力小測驗

```quiz
哪一段有**多個聲音**？
A: setcpm(111/4)\nwall: supersaw.play('[f#3,a3,c#4] _ _ _').unison(1).detune(0)
B: setcpm(111/4)\nwall: supersaw.play('[f#3,a3,c#4] _ _ _').unison(7).detune(.25)
= B。七個聲音的音高略有差異，所以持續輕微起伏。
```

## 本課重點

- `.unison( )`：聲音的數量。`.detune( )`：音高的差距。
- 些微的差距讓聲音厚實，差距太大則像走音。
- 先單薄，再厚實。

:::more 相關的名詞
兩個音高接近的音一起響起，音量會緩慢起伏，稱為**拍頻**（beating）。差距越大，起伏越快。合成器疊加多個略有差異的波形，就是在模仿一群人演奏。Sound on Sound 有一篇文章介紹如何用合成器製作弦樂團：使用兩個略有差異的波形，再加入不規則的變動，聲音就會厚實而略不穩定，像許多人一起演奏。

廟會中 phin、so、khaen 演奏同一條旋律，聽起來也很厚實，原因卻不同：每種樂器的音色不同，演奏的音也有多有少（[廟會第 6 課](course-1-morlam.html#06-village)），並非來自音高的些微差距。

來源：[Synthesizing Strings: String Machines](https://soundonsound.com/techniques/synthesizing-strings-string-machines)
:::

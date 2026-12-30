# 21 · 失真：增加泛音

第 19 課的低音，用手機播放可能聽不到。調高音量也沒有幫助，因為手機的喇叭太小，無法播放那麼低的聲音。

解決方法是讓低音**增加一些較高的泛音**，也就是手機能夠播放的部分：

```morlam name=a bars=2
setcpm(111/4)
bass: sub808.play('~f#1~f#1 ~~f#1_ ~~f#1_ ~f#1~~')
```

```morlam name=b bars=2
setcpm(111/4)
+ bass: sub808.play('~f#1~f#1 ~~f#1_ ~~f#1_ ~f#1~~').distort('5:.12:hard')
```

用手機聽，第二個會清楚很多。兩者的音相同，最低的部分也沒有變大，只是增加了較高的部分。

## 失真是什麼

當音量超過機器能處理的最大值，超出的部分就會被切平。切平之後會產生**新的泛音**，聽起來比較粗糙，這稱為**失真**（distortion）。電吉他粗獷的音色就是這樣產生的。

小型喇叭無法播放最低的部分，卻能播放這些新的泛音。耳朵聽到這些泛音，就會感覺低音存在。

`.distort('5:.12:hard')` 包含三個設定：失真的程度、處理後的音量，以及切平的方式。失真越強，音量也越大，所以要降低第二個數字。否則比較時，可能只是偏好較大的音量，而不是偏好失真的音色。

## 乾淨與失真的兩層低音

只使用一個樂器時，低頻和失真的部分無法分開調整音量。因此同一條低音交給兩個樂器演奏：

```morlam name=c bars=4
setcpm(111/4)
drum: kick.hit('X X X X').bank('hard').gain(1).duck()
+ deep: sub808.play('{{bass808}}').down().gain(.65)
+ dirt: sawbass.play('{{bass808}}').distort('2:.6:hard').lpf(650).hpf(150).gain(.6)
```

- `deep` 沒有失真，音很低，用大型喇叭播放時很有力。
- `dirt` 帶有失真，音比較高，用小型喇叭也聽得到。`.hpf(150)` 減少它的低頻，避免和 `deep` 混在一起。

這裡沿用第 3 課的八度移動，讓**同一條低音分成兩層**。

## 控制失真樂器的數量

`fuzz` 演奏的旋律也帶有失真。失真的聲音泛音很多，占用的頻率範圍很廣，加入太多就會擁擠：

```morlam name=d bars=4
setcpm(111/4)
drum: kick.hit('X X X X').bank('hard').gain(1).duck()
deep: sub808.play('{{bass808}}').down().gain(.65)
dirt: sawbass.play('{{bass808}}').distort('2:.6:hard').lpf(650).hpf(150).gain(.6)
+ wall: fuzz.play('[c#3,a3,c#4] _ _ _  [d3,a3,d4] _ _ _  [b2,f#3,c#4] _ _ _  [c#3,a3,d4] _ _ _').crush(4).hpf(250).lpf(9000).gain(.35)
```

這裡加入了 `wall`，是三個音組成的和弦，同樣帶有失真，讓整體更厚實。這一格沒有旋律，如果再加入，旋律就比較難聽清楚。因此在第 24 課的整首歌裡，`wall` 只出現八小節。`.crush(4)` 是另一種讓聲音變粗的方法，聽起來像早期的電動玩具。

**同時使用一到兩個失真的樂器即可。** 與乾淨的聲音對照，失真的特色才會明顯。

## 換你試試

1. 把第二個例子的 `'5:.12:hard'` 改成 `'2:.17:hard'` 和 `'15:.1:hard'`。音都沒有改變，哪一個最粗糙？哪一個最好聽？
2. 為其他樂器加入失真。先試 `klong.hit('X ~ x x').distort('3:.3:hard')`，再把 `klong.hit(…)` 換成 `phin.play('1 2 3 5')`。最後的 `hard` 換成 `soft`，聲音會比較柔和。泰國確實有樂團為電 phin 加上失真（見下方）。
3. 為所有樂器加上失真，再全部拿掉。哪一種比較好聽？

## 聽力小測驗

```quiz
同一條低音，哪一段加入了**失真**？
A: setcpm(111/4)\nsawbass.play('f#1~f#1~ ~~f#1_ f#1~a1~ ~f#1~~').lpf(700).distort('5:.3:hard')
B: setcpm(111/4)\nsawbass.play('f#1~f#1~ ~~f#1_ f#1~a1~ ~f#1~~').lpf(700)
= A。聲音比較粗糙、尖銳，這就是新增的泛音。
```

## 本課重點

- **失真**會產生新的泛音，用小型喇叭也能聽到低音。
- 低音可以分成兩層：乾淨的一層很低，失真的一層較高。
- 同時使用一到兩個失真的樂器即可。

[第 9 課](#09-layers)提到，`.lpf( )` 無法讓偏暗的聲音變亮，因為它不會增加泛音。失真則可以增加泛音。

:::more 測量結果
兩個例子在 80 Hz 以下的音量幾乎相同。加入失真之後，200 到 600 Hz 增加約 7 分貝，600 到 2000 Hz 增加約 20 分貝。小型喇叭播放的正是這個範圍。
:::
:::more 為什麼聽得到不存在的低音
低音的音高不只取決於最低的一層，也取決於上方泛音的間隔。即使最低的一層消失，仍然會感覺到相同的音高，這稱為 missing fundamental（消失的基音）。

來源：[Oxenham 2012，Pitch Perception](https://pmc.ncbi.nlm.nih.gov/articles/PMC3481156)（Journal of Neuroscience）
:::
:::more 泰國鄉間的失真 phin
Khun Narin 是來自碧差汶府的樂團。他們將三條弦的 phin 接上電源，加入失真和回聲效果器，再連接自行組裝的移動式喇叭，在婚禮、廟會和出家儀式上演奏。失真的音色並非 techno 獨有。

來源：[MusicRadar：Khun Narin](https://www.musicradar.com/artists/its-a-transcendental-collision-between-american-prog-rock-and-thai-folk-charm-straight-from-rural-phetchabun-how-khun-narin-pioneered-thai-sound-system-rock-using-former-us-military-loudspeakers)
:::

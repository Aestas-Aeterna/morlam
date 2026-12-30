# 17 · 用音量決定主角

樂器增加後，如果音量全都相同，旋律就會被蓋過：

```morlam name=a bars=4
setcpm(110/4)
function tune() {
  return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
}
drum: kick.hit('X x x x')
bell: ching.hit('~o ~o ~o ~o')
home: khaen.drone()
lead: tune()
slow: so.follow(tune(), 'beat')
deep: haisong.play('1~ ~ 1~ 1~')
```

加上 `.gain( )`，分別設定每個樂器的音量：

```morlam name=b bars=4
setcpm(110/4)
function tune() {
  return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
}
drum: kick.hit('X x x x')
+ bell: ching.hit('~o ~o ~o ~o').gain(.6)
+ home: khaen.drone().gain(.5)
+ lead: tune().gain(1.4)
+ slow: so.follow(tune(), 'beat').gain(.5)
deep: haisong.play('1~ ~ 1~ 1~')
```

`1` 是原本的音量，`.5`（即 0.5）比較小聲，`1.4` 比較大聲。

## 先選定主角

在這個例子中：

- **主角**是 phin 的旋律，設為 `1.4`。
- **大鼓和低音**維持 `1`。平時不會特別注意它們，拿掉之後卻會立刻察覺。
- **drone 和跟隨旋律的 so** 只有 `.5`，隱約聽得到即可。

想突顯主角，**先降低其他樂器的音量**，不夠時再提高主角。如果只是不斷提高，最後每個樂器又會一樣大聲，回到第一個例子的狀況。

## 換你試試

試著更換主角。讓 so 變大聲，phin 變小聲，音完全不改：

```morlam name=c bars=4
setcpm(110/4)
function tune() {
  return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
}
drum: kick.hit('X x x x')
bell: ching.hit('~o ~o ~o ~o').gain(.6)
home: khaen.drone().gain(.5)
lead: tune().gain(.4)
slow: so.follow(tune(), 'beat').gain(1.5)
deep: haisong.play('1~ ~ 1~ 1~')
```

旋律和節奏都沒有變，注意力卻轉移到另一個樂器。每個樂器獨特的聲音稱為**音色**（timbre）。phin 是撥弦樂器，每個音一開始最大聲，適合快速的音；so 是拉弦樂器，聲音逐漸變大，適合綿長的句子。

想一邊聽一邊調整，可以把數字換成滑桿，例如 `.gain(.5)` 改成 `.gain(slider(.5, 0, 2))`。三個數字依序是目前值、最小值、最大值，畫面上會出現可以拖動的滑桿。

最後處理自己的作品。放入旋律，選定一個樂器作為主角，只有主角可以超過 `1`。大鼓和低音維持 `1`，其他樂器都低於 `1`。

## 聽力小測驗

```quiz
兩個樂器演奏同一條旋律。哪一個的主角是**拉弦**的 so？
A: setcpm(110/4)\nlead: phin.play('1 23 5 _  3 21 1 ~').gain(1.4)\nslow: so.follow(phin.play('1 23 5 _  3 21 1 ~'), 'beat').gain(.3)
B: setcpm(110/4)\nlead: phin.play('1 23 5 _  3 21 1 ~').gain(.3)\nslow: so.follow(phin.play('1 23 5 _  3 21 1 ~'), 'beat').gain(2)
= B。兩個樂器都有演奏，音也相同，只有音量互換。
```

## 本課重點

- `.gain( )`：設定音量。
- 一次只安排一個主角，優先降低其他樂器的音量。
- **音色**：每個樂器獨特的聲音。

除了音量，還可以運用左右位置（[廟會第 7 課](course-1-morlam.html#07-sides)）、亮暗（[Techno 第 8 課](course-2-techno.html#08-light)）和距離（[室外](course-1-morlam.html#09-outside)、[室內](course-2-techno.html#16-inside)）來區分樂器，最後再[綜合運用](course-3-fusion.html#10-stage)。

:::more 樂團中的四種角色
音樂學者把流行音樂的聲音分成幾種角色：**拍子**（鼓）、**低音**、**填滿中間的聲音**、**旋律**。目前的歌四種都有了：kick 和 ching、haisong、khaen、phin 和 so（so 跟隨同一條旋律）。日後覺得作品不太對勁時，可以先檢查：哪個角色缺席？哪個角色有兩個樂器互相競爭？

來源：[Open Music Theory：Texture in Pop Music](https://viva.pressbooks.pub/openmusictheory/chapter/texture-in-pop-music/)（引用 Moore 2012；書中還有第五種角色 novelty，指偶爾出現、回應旋律的聲音）
:::

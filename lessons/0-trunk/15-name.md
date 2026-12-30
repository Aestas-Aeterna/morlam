# 15 · 為旋律命名

這條旋律很長，接下來還會使用好幾次。為了避免每次重新輸入，可以替它取一個名字：

```morlam name=a bars=4
setcpm(110/4)
+ function tune() {
+   return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
+ }
drum: kick.hit('X x x x')
home: khaen.drone()
+ lead: tune()
```

聽起來完全相同。現在 `tune` 就代表那一整行旋律。

## 如何閱讀這段程式

```text
function tune() {        取名為 tune
  return phin.play(…)    tune 代表的內容
}                        到這裡結束
```

之後只要寫 `tune()`，就等於把裡面的那一行寫在那裡。`{ }` 用來包住內容。`return` 表示交出後面的內容，省略時不會有聲音。最後的括號 `()` 也不能省略。

這種寫法稱為**函式**（function）。

## 預留可以更換的部分

同一條旋律有時需要不同的結尾。可以在括號裡放一個名字，使用時再填入內容：

```morlam name=b bars=4
setcpm(110/4)
+ function tune(last) {
+   return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  ' + last)
+ }
home: khaen.drone()
+ lead: tune('3 21 1 ~')
```

`last` 是預留的位置。寫 `tune('3 21 1 ~')` 時，`last` 就是 `3 21 1 ~`，接在旋律的最後。寫 `tune('4 3 5 _')` 時，結尾就換成 `4 3 5 _`，前面不必重新輸入。（`_  '` 的引號前要保留空格，否則 `_` 會和後面的 `3` 併成同一拍。）

這裡的 `+` 寫在引號**外側**，作用是把兩段文字接起來。

## 換你試試

替鼓也取一個名字。三個樂器要一起播放時，用 `stack( )` 包起來（stack 意為「疊在一起」），中間以逗號分隔：

```morlam name=c bars=4
setcpm(110/4)
function tune() {
  return phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
}
+ function beat() {
+   return stack(
+     kick.hit('X x x x'),
+     clap.hit('~ x ~ x'),
+     ching.hit('~o ~o ~o ~o'),
+   )
+ }
+ drum: beat()
home: khaen.drone()
lead: tune()
```

最下面的三行是 `beat()`、`khaen.drone()`、`tune()`，整首歌由哪些部分組成一目了然。想修改鼓，只需要改上方 `beat()` 的內容。

接著換成自己的作品。打開上面這一格，按下「放進我寫的旋律和鼓」，第 14 課的旋律會放進 `tune()`，第 7 課的鼓會放進 `beat()`。

## 本課重點

- `function 名字() { return … }`：為一段音樂命名，之後寫 `名字()` 即可使用。
- `stack( )`：讓多個樂器一起播放。

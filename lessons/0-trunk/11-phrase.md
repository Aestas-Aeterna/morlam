# 11 · 一問一答

學會寫一小節之後，如何寫出更長的旋律？不必一直加入新的內容，最常用的方法是寫兩句，**一句問，一句答**。

這是問句，停在 `2`，還沒有回到主音：

```morlam name=a bars=2
setcpm(110/4)
home: khaen.drone()
tune: phin.play('1 23 5 _  3 23 2 ~')
```

這是答句，停在 `1`，回到家了：

```morlam name=b bars=2
setcpm(110/4)
home: khaen.drone()
tune: phin.play('1 23 5 _  3 21 1 ~')
```

把兩句接起來：

```morlam name=c bars=4 
setcpm(110/4)
home: khaen.drone()
+ tune: phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
```

四小節合在一起，就是一段完整的旋律。

## 兩句的差別只在結尾

問句是 `1 23 5 _  3 23 2 ~`，答句是 `1 23 5 _  3 21 1 ~`。前面完全相同，只有最後的 `23 2` 換成 `21 1`。

- 相同的部分，讓人認出這是同一段旋律。
- 不同的結尾，讓人聽出一句未完、一句結束。

「**重複，再加上一點改變**」這個方法，後面每一課都會用到。

## 換你試試

保留開頭，自行寫出結尾，把 `?` 換成想要的音：

- 問句：`1 23 5 _  ? ? ? ~`，最後一個音避開 1
- 答句：`1 23 5 _  ? ? 1 ~`

例如：

```morlam name=d bars=4
setcpm(110/4)
home: khaen.drone()
tune: phin.play('1 23 5 _  4 3 5 ~  1 23 5 _  4 32 1 ~')
```

完成後跟著播放，用「啦」唱一遍。唱不順的地方，通常是音太多或跳得太遠，可以從那裡開始修改。

## 目前的歌

```morlam name=e bars=4
setcpm(110/4)
lai('yai')
drum: kick.hit('X x x x')
hand: clap.hit('~ x ~ x')
bell: ching.hit('~o ~o ~o ~o')
home: khaen.drone()
+ tune: phin.play('1 23 5 _  3 23 2 ~  1 23 5 _  3 21 1 ~')
```

## 聽力小測驗

```quiz
哪一個是**問句**？
A: setcpm(110/4)\nhome: khaen.drone()\ntune: phin.play('5 43 2 _  3 21 1 ~')
B: setcpm(110/4)\nhome: khaen.drone()\ntune: phin.play('5 43 2 _  1 23 3 ~')
= B。停在 `3`，還沒有回到主音。兩句的開頭相同，是問是答，取決於結尾。
```

## 本課重點

- **樂句**（phrase）：音樂中的一句話。
- 問句停在 `1` 以外的音，答句停在 `1`。
- 重複，再加上一點改變。

:::more 樂理中的說法
這種結構稱為 period（樂段）：第一句的結尾比較不確定，第二句的結尾比較確定，兩句就像一問一答。這個名稱原本用於西方古典音樂，不過先打開、再收束的安排，在許多音樂中都能找到。依善音樂的例子，會在廟會舞曲的部分介紹。

來源：[Music Theory for the 21st-Century Classroom：Period form](https://musictheory.pugetsound.edu/mt21c/PeriodForm.html)
:::

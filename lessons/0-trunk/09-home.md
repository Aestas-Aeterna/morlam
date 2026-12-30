# 9 · 家

上一課的旋律無論怎麼排都很和諧，因為 `1 2 3 4 5` 這五個音經過挑選。鋼琴上緊鄰的兩個鍵（包括黑鍵）同時響起會很刺耳，而這五個音之中沒有這樣的組合。

五個音裡，有一個聽起來最像「結束」。這一課就來找出它。

```morlam name=a bars=4
setcpm(110/4)
+ home: khaen.drone()
tune: phin.play('1 2 3 5')
```

`khaen` 是用嘴吹奏的竹管樂器。`.drone()` 讓它持續吹奏同樣的音。這種固定不動的長音稱為 **drone**（持續音）。

## 哪個音聽起來像結束

比較下面兩句。這裡先不加鼓，專心聽最後一個音（中間多空一格只是標示換小節，對聲音沒有影響）：

```morlam name=b bars=2
setcpm(110/4)
home: khaen.drone()
tune: phin.play('3 5 3 2  2 _ _ _')
```

```morlam name=c bars=2
setcpm(110/4)
home: khaen.drone()
tune: phin.play('3 5 3 2  1 _ _ _')
```

第一句停在 `2`，像話還沒說完。第二句停在 `1`，聽起來就結束了。（`_` 代表把音延長，下一課會介紹。）

這個帶來結束感的音，樂理上稱為**主音**（tonic），本課程把它叫做**家**，也就是數字 `1`。旋律停在其他音，會讓人想繼續聽；停在 `1`，就有完結的感覺。

Drone 持續吹奏 `1`，再加上與它和諧的 `4`，因此更容易聽出家在哪裡。

## 一組音就是音階

這五個音合為一組，稱為**音階**（scale）。一首歌通常只使用同一組音。

依善的 khaen 樂手把這樣的一組音稱為 **lai**。目前使用的這一組叫 **yai**。沒有指定時，Morlam 會自動採用這一組。完整的寫法如下：

```morlam name=d bars=4
setcpm(110/4)
+ lai('yai')
home: khaen.drone()
drum: kick.hit('X x x x')
bell: ching.hit('~o ~o ~o ~o')
tune: phin.play('1 3 2 1')
```

音也可以用英文字母表示。在 lai yai 裡，`1` 是 A、`2` 是 C、`3` 是 D、`4` 是 E、`5` 是 G。後面幾課會用到。

## 換你試試

寫兩句旋律，每句四個音。第一句**不要**停在 1，第二句停在 1。完成後關掉 drone（`_home:`）再聽一次，確認最後的 `1` 是否仍有結束的感覺。

:::more 參考寫法
問句停在 `5`，還沒有回到主音。答句的開頭相同，最後走回 `1`。

```morlam name=ans bars=4
setcpm(110/4)
home: khaen.drone()
tune: phin.play('1 3 4 5  1 3 2 1')
```
:::

## 聽力小測驗

```quiz
哪一句**回到家**了？
A: setcpm(110/4)\nhome: khaen.drone()\ntune: phin.play('5 3 2 3  2 _ _ _')
B: setcpm(110/4)\nhome: khaen.drone()\ntune: phin.play('2 3 5 3  1 _ _ _')
= B。最後停在 `1`。A 停在 `2`，聽起來還沒說完。
```

## 本課重點

- **主音**，也就是**家**：帶來結束感的音，寫成 `1`。
- **音階**：一首歌使用的一組音，由 `lai( )` 決定。
- **drone**：固定不動的長音，讓人聽出家在哪裡。

:::more 為什麼五個音容易和諧
鋼琴上距離最近的兩個音（半音）同時響起，會有刺耳的感覺。這組五個音裡，沒有任何兩個音靠得那麼近，因此怎麼疊都不會太刺耳（距離最近的，例如 `2` 和 `3`、`3` 和 `4`，仍略帶刺耳，第 13 課會聽到）。世界各地的許多民歌都使用這類五聲音階，兒童音樂教育的 Kodály 和 Orff 教學法也很早就採用。

來源：[Pentatonic scale](https://en.wikipedia.org/wiki/Pentatonic_scale)、[Approaches to Music Education](https://milnepublishing.geneseo.edu/music-and-the-child/chapter/chapter-4/)
:::
:::more 對應到鋼琴上的音
`1 2 3 4 5` 是 A C D E G，全部都是白鍵，西方稱為 A 小調五聲音階。傳統的 khaen 演奏本來就分成兩層：固定的 drone 和流動的旋律。這一課寫的正是這種結構。

來源：[Adler，Khaen for Composers](https://www.christopheradler.com/wp-content/uploads/2024/08/khaen-for-composers.pdf)，第 6 到 8 頁
:::

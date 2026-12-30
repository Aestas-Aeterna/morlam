# How to edit the lessons

**English** · [ภาษาไทย](#thai)

The Morlam language Tutorial has four parts and three languages. Each lesson is one Markdown file with the same name in every language.

| Part | Traditional Chinese (with the code) | English | Thai |
|---|---|---|---|
| Start from Zero | `0-trunk/` | `i18n/en/0-trunk/` | `i18n/th/0-trunk/` |
| Temple Fair Dances | `1-morlam/` | `i18n/en/1-morlam/` | `i18n/th/1-morlam/` |
| Techno | `2-techno/` | `i18n/en/2-techno/` | `i18n/th/2-techno/` |
| Morlam × Techno | `3-fusion/` | `i18n/en/3-fusion/` | `i18n/th/3-fusion/` |

The examples stand only in the Chinese file, so a tune is corrected once for all three languages.

## Edit on github.com

1. Open the file and press the pencil at the top right.
2. Change the text and press **Commit changes**. For anyone who does not own this repository, GitHub offers to send the change as a pull request.
3. After a few minutes the website shows the new text.

To follow it, open **Actions** at the top. A red cross means that nothing changed on the website. Open it and look at the step `npm run site`: it names the lesson and the mistake.

## English and Thai files

Ordinary Markdown, plus these marks. Leave the marks in their place and translate only the words after them.

| Mark | What appears there |
|---|---|
| `[[code 1]]` | the first example of the lesson |
| `[[listen 1]] caption` | a player for a finished song, with your caption |
| `[[quiz 1]] question`, then lines with `= answer`, then `[[end]]` | the ear quiz with its two buttons |
| `:::more Title` … `:::` | a box that opens when it is pressed |
| `{{hook}}` | text from `melodies.json` |

The words on the buttons and in the messages are in `i18n/ui.json`, next to the Chinese they translate.

## Chinese files

These hold the examples:

````
```morlam name=a bars=4
kick.hit('x')
```
````

- The code may be changed. The page then plays the new code live in place of the old recording.
- Keep `name=`: other lessons may play this example by its name. `bars=` is how many bars the example lasts.
- `+ ` at the start of a line highlights it as new.
- After adding or removing an example, add or remove its `[[code n]]` in the English and Thai files too. Until then, the site still builds and lists the lesson that differs.

A player for a song from another lesson:

````
```listen from=21-yours-e
第 21 課的成果
```
````

A link to another lesson is `[text](#11-phrase)`: the file name without `.md`. Do not rename files, because these links use the names.

## Preview on a computer

This needs [Node.js](https://nodejs.org) and ffmpeg.

```sh
npm install
npm run site
npm run site:serve
```

---

<a id="thai"></a>

# วิธีแก้บทเรียน

บทเรียนมีสี่ภาคและสามภาษา หนึ่งบทคือหนึ่งไฟล์ Markdown ชื่อไฟล์เหมือนกันทุกภาษา ภาษาไทยอยู่ใน `i18n/th/` ภาษาอังกฤษอยู่ใน `i18n/en/` ส่วนภาษาจีนอยู่ใน `0-trunk/` ถึง `3-fusion/` และเป็นที่เดียวที่มีโค้ดตัวอย่าง แก้ทำนองครั้งเดียวจึงเปลี่ยนครบทั้งสามภาษา

## แก้บนเว็บ GitHub

1. เปิดไฟล์ของบทนั้น แล้วกดรูปดินสอที่มุมขวาบน
2. แก้ข้อความ แล้วกด **Commit changes** สำหรับผู้ที่ไม่ใช่เจ้าของ repository GitHub จะให้ส่งเป็น pull request
3. รอไม่กี่นาที เว็บไซต์จะเปลี่ยนเป็นข้อความใหม่

ดูความคืบหน้าได้ที่ **Actions** ด้านบน กากบาทสีแดงหมายความว่าเว็บไซต์ยังไม่เปลี่ยน เปิดดูขั้นตอน `npm run site` ซึ่งบอกบทและจุดที่ผิด

## เครื่องหมายในไฟล์ภาษาไทย

เขียน Markdown ตามปกติ แต่ให้คงเครื่องหมายเหล่านี้ไว้ที่เดิม แปลเฉพาะข้อความที่ตามหลัง

| เครื่องหมาย | สิ่งที่จะแสดงตรงนั้น |
|---|---|
| `[[code 1]]` | โค้ดตัวอย่างแรกของบท |
| `[[listen 1]] คำบรรยาย` | ปุ่มฟังเพลงที่ทำเสร็จแล้ว พร้อมคำบรรยาย |
| `[[quiz 1]] คำถาม` ตามด้วยบรรทัด `= คำตอบ` แล้วปิดด้วย `[[end]]` | แบบทดสอบหู มีสองปุ่มให้ฟัง |
| `:::more ชื่อ` … `:::` | กล่องที่กดแล้วเปิดอ่านเพิ่มได้ |
| `{{hook}}` | ข้อความที่ดึงมาจาก `melodies.json` |

ข้อความบนปุ่มและคำเตือนอยู่ใน `i18n/ui.json` ข้าง ๆ ภาษาจีนที่เป็นต้นฉบับ

ลิงก์ไปบทอื่นเขียนว่า `[ข้อความ](#11-phrase)` หลัง `#` คือชื่อไฟล์ที่ไม่มี `.md` อย่าเปลี่ยนชื่อไฟล์ เพราะลิงก์ใช้ชื่อเหล่านี้

หากต้องการแก้โค้ดตัวอย่าง ให้แก้ในไฟล์ภาษาจีน อย่าเปลี่ยน `name=` เพราะบทอื่นอาจเรียกตัวอย่างนี้ด้วยชื่อนั้น หากเพิ่มหรือลบตัวอย่าง ให้เพิ่มหรือลบ `[[code n]]` ในไฟล์ภาษาไทยและอังกฤษด้วย

## เปิดดูในคอมพิวเตอร์

ต้องมี [Node.js](https://nodejs.org) และ ffmpeg

```sh
npm install
npm run site
npm run site:serve
```

![Morlam หมอลำ: live-coding isan and techno](logo/banner.svg)

# Morlam

**English** · [ภาษาไทย](README.th.md)

Morlam is a small language for making music by typing. It has the instruments, scales and rhythms of Isan, the northeast of Thailand, together with the drum machines and synths of techno. Write a line, press Ctrl+Enter, and the sound begins. Change a number, and the music changes while it plays.

No knowledge of notation or programming is needed. The free course starts from a single drum beat.

**[Install with one command](#install)** · **[Use Morlam in an IDE](#in-an-ide)** · **[Open the studio in a browser](https://aestas-aeterna.github.io/morlam/studio/)** · **[Morlam language Tutorial](https://aestas-aeterna.github.io/morlam/#en)**

```js
setcpm(130/4)                                  // 130 beats a minute, 4 beats in a bar
lai('yai')                                     // the scale: every number below belongs to it

function drums() {                             // a named part that can be used again
  return stack(kick.groove('four'), ching.groove('chingchap'))
}

drums: drums()
tune:  phin.play('1 2 3 5  6 5 3 2')           // phin, the Isan lute. One group = one beat
_pipe: khaen.play('6 _ 5 3').outdoor(30)       // _ in front of a name: silent. Remove it to hear the khaen, 30 metres away
```

Paste this into the studio and press Ctrl+Enter. Then replace `lai('yai')` with `lai('sutsanaen')` and press Ctrl+Enter again. The same numbers now play in a brighter scale.

## What Morlam contains

### Isan instruments

| Write | Instrument |
|---|---|
| `khaen` | bamboo mouth organ, with its drone |
| `phin`, `phinelec` | three-string lute, acoustic and electric |
| `so` | two-string fiddle |
| `wot` | round panpipe |
| `ponglang` | hanging log xylophone |
| `haisong` | clay jars with rubber strings, used as a bass |
| `ranat`, `khong` | Thai xylophone, gongs |
| `ching`, `chapyai`, `krap` | small cymbals, large cymbals, wooden clappers |
| `klong`, `ramana` | long drum, frame drum |

Write only the notes. Each instrument adds what a player would do: the phin hammers and slides, the khaen joins its notes in one breath, and the so bends into a long note. `.plain()` turns this off, and `.style(.8)` adds more of it. Instrument names also work in Thai: `แคน.play('1 2 3 5')`.

### Lai, the scales of the khaen

`lai('yai')`, `'noi'`, `'se'`, `'sutsanaen'`, `'posai'` and `'soi'` each set five notes and the drone that belongs under them. The melody is then written in numbers, and every number fits the scale. For music outside the lai, `scale('g:minor')` and note names such as `a4` work as in Strudel.

### Rhythms by name

```js
setcpm(126/4)
hands: ching.groove('chingchap')               // the ching: ting, chap, ting, chap
drum:  klong.groove('seung').fill(4)           // a procession dance, with a fill every 4 bars
beat:  kick.groove('four').bank('tr909')       // four on the floor
own:   krap.hit('~ x ~ [x x]')                 // or write each stroke yourself
```

### Techno sounds

Bass (`acid`, `reese`, `sub808`, `sawbass`), leads (`supersaw`, `lead`, `beam`, `chip`), pads and strings (`pad`, `cosmos`, `strings`), sweeps and hits (`riser`, `faller`, `impact`, `quake`), and four drum kits: `tr909`, `tr808`, `kit80`, `hard`. `.duck()` lowers the other sounds each time the kick plays. `.glitch()` cuts a sound into slices, and `.glide()` slides from note to note. With `.fade(4)`, a sound grows for four bars and fades for four.

```js
setcpm(134/4)
lai('noi')
kick:  kick.groove('four').bank('tr909').duck()
bass:  acid.play('1 1 ~ 1  5- 1 ~ 3').lpf(slider(900, 200, 4000))   // drag the slider while it plays
space: cosmos.play('[1,3] _ _ _').haze().room(.5).gain(.6)
```

### Distance

`.outdoor(30)` puts a sound 30 metres away in an open field: softer attack, thinner body, no echo. `.indoor(8)` puts it 8 metres away in a warehouse, with the walls. The volume stays the same, so distance and loudness are set separately.

### A singing voice

```js
setcpm(134/4)
lai('yai')
vocal: sing('we move after dark', '1 1 3 5  6 _ ~ ~').room(.3)
```

Type English words and one note for each syllable. Morlam splits the words into syllables, sings them on the beat, and follows every change of tempo or scale. The voice is LEONA, and she sings in the desktop app. [How to add the voice](#the-singing-voice).

### Whole songs

`section('intro', 4, drums, khaen)` is four bars, and `song(intro, verse, chorus)` puts sections in order. Each part is a function, so it can be used again with other settings.

### Built on Strudel

Morlam runs on [Strudel](https://strudel.cc). Where Strudel has a name, Morlam uses the same name with the same meaning, and any Strudel method can follow a Morlam part: `phin.play('1 2 3 5').jux(rev)`. `code()` shows a Morlam song as plain Strudel. Additions and remaining differences are listed in [docs/ADDITIONS.md](docs/ADDITIONS.md). Morlam is not an official Strudel project.

## Install

Morlam is a package for [Node.js](https://nodejs.org) 18 or newer. Install Node.js first, then run this command in any terminal, including the one inside an IDE:

```sh
npm install -g https://codeload.github.com/Aestas-Aeterna/morlam/tar.gz/main
```

The sounds are included, so the package takes about 150 MB. After that, Morlam also works offline. Check the installation:

```sh
morlam --version
```

To update, run the install command again. To remove Morlam, run `npm uninstall -g morlam`.

| If this happens | Do this |
|---|---|
| Linux or macOS reports `EACCES` (no permission) | use the [install script](#install-script) |
| PowerShell reports that running scripts is disabled | type `npm.cmd` in place of `npm`, and `morlam.cmd` in place of `morlam` |
| `morlam` is not found | close the terminal and open a new one |

### In an IDE

Morlam files are plain text, so any editor can write them. The command `morlam play` plays the file and plays it again after every save.

1. Open a folder in the IDE and create a file named `song.morlam`:

   ```js
   setcpm(130/4)
   beat: kick.groove('four')
   tune: phin.play('1 2 3 5')
   ```

2. Open the terminal of the IDE and start the file:

   ```sh
   morlam play song.morlam
   ```

3. A page opens in the browser. Click once in the page, and the music begins. Browsers need this click before they make sound.
4. Change the file in the IDE and save. The new version plays at once.
5. Press Ctrl+C in the terminal to stop.

The terminal shows what happens. After a mistake, the last correct version keeps playing, and the terminal names the line:

```
▶ 14:20:31 playing song.morlam
✗ 14:20:58 song.morlam:3  "phim" is not something Morlam knows. Did you mean "phin"?
```

**VS Code and Cursor.** To see the page beside the code, start with `morlam play song.morlam --no-open`, then hold Ctrl (Cmd on macOS) and click the address in the terminal. For colours in the code, add this to `settings.json`:

```json
"files.associations": { "*.morlam": "javascript" }
```

**JetBrains IDEs** (IntelliJ IDEA, WebStorm, PyCharm). For colours, open **Settings**, then **Editor**, then **File Types**, and add `*.morlam` to JavaScript. Some editions have no JavaScript in the list. The file then opens as plain text and plays in the same way.

**Other editors.** Vim, Emacs, Zed, Sublime Text and others work in the same way: write the file there and run `morlam play` in a terminal.

These steps were tested in VS Code on Linux. Windows, macOS, Cursor and the JetBrains IDEs use the same command, but have not been tested yet. Please [report a problem](https://github.com/Aestas-Aeterna/morlam/issues) if a step does not work there.

### All commands

| Command | What it does |
|---|---|
| `morlam` | opens the studio, the Morlam editor, in a browser |
| `morlam play song.morlam` | plays a file from another editor, again after every save |
| `morlam check song.morlam` | finds mistakes and lists what the file plays |
| `morlam code song.morlam` | prints the song as plain Strudel code |
| `morlam sounds` | lists the sounds |

`--port 8080` sets a fixed address for `morlam` and `morlam play`. `--no-open` starts them without opening a browser.

### Install script

On Linux, macOS and WSL, this script installs Morlam for the current user, without `sudo`, into `~/.local/share/morlam`. Its text is in [install.sh](install.sh).

```sh
curl -fsSL https://raw.githubusercontent.com/Aestas-Aeterna/morlam/main/install.sh | sh
```

To remove this version:

```sh
sh ~/.local/share/morlam/install.sh --uninstall
```

### Without a terminal

| | How | Singing voice |
|---|---|---|
| **Browser** | [open the studio](https://aestas-aeterna.github.io/morlam/studio/) in Chrome, Edge or Firefox | no |
| **Windows app** | download `Morlam-…-win-x64.zip` from [Releases](https://github.com/Aestas-Aeterna/morlam/releases), unzip it, and open `Morlam.exe` | yes |
| **Linux app** | download `Morlam-…-linux-x64.AppImage` from [Releases](https://github.com/Aestas-Aeterna/morlam/releases) | yes |

Windows may show a warning because the app is not signed. Choose *More info*, then *Run anyway*.

On Linux, make the file executable and start it:

```sh
chmod +x Morlam-*-linux-x64.AppImage
./Morlam-*-linux-x64.AppImage
```

If a message says that FUSE is missing, download the `.tar.gz` from the same page, unpack it, and run `./morlam-desktop`.

### The singing voice

The voice LEONA sings in the desktop app. Her files are a separate download, because their author, Lotte V, asks that they are not uploaded anywhere else. This setup is needed once:

1. Download the zip (536 MB) from [LEONA's official page](https://github.com/lottev1991/LotteV-Voicebank-Update-Repo/releases/tag/v0.0.1b-leona). Keep it zipped.
2. In the desktop app, press `` Ctrl+` `` to go to the command line at the bottom. Type `voice import` and press Enter. Stay online during this step, because a small pronunciation dictionary is downloaded too.
3. Play a line with `sing()`. A new line takes about 20 seconds to prepare. After that it plays at once, also offline.

In a browser, and with `morlam play`, add `.guide()` to hear a tone for each syllable. The whole rhythm can be written this way, and the voice added later in the app.

## Use the studio

| Key | |
|---|---|
| Ctrl+Enter | play, or apply the changes |
| Ctrl+. | stop |
| Tab | take the suggested name |
| Alt+← / Alt+→ | move the slider on this line |
| Ctrl+E | explain what is playing |
| Ctrl+Shift+E | show it as Strudel code |
| Ctrl+S / Ctrl+O | save / open a `.morlam` file |
| F1 | all keys and commands |

`help('khaen')` explains one instrument and `help('play')` shows how to write notes. `tunes()` lists the traditional tunes, `grooves()` the rhythms. After a spelling mistake, the message names the line and suggests a word.

## Learn

- **[Morlam language Tutorial](https://aestas-aeterna.github.io/morlam/#en)**: the course, in English, Thai and Traditional Chinese. Start from Zero, Temple Fair Dances, Techno, and Morlam × Techno. Every example can be played and changed in the page.
- [examples/solos](examples/solos): one short piece for each instrument. [examples/songs](examples/songs): whole tracks.
- [How each instrument is played](docs/PLAYING-STANDARD.md) and [everything about singing](docs/VOICE.md).

## Develop Morlam

These commands need [Git](https://git-scm.com) and Node.js.

```sh
git clone --depth 1 https://github.com/Aestas-Aeterna/morlam.git
cd morlam
npm install
npm start            # the studio
npm test             # the language
npm run site         # builds the website into site/out (needs ffmpeg)
npm run site:serve   # shows it at http://127.0.0.1:8080
```

| Folder | |
|---|---|
| `src/` | the language |
| `studio/` | the editor |
| `sounds/` | the instruments |
| `lessons/` | the course, one Markdown file for each lesson. [How to edit them](lessons/README.md) |
| `site/` | turns the course and the studio into the website |
| `desktop/` | the Windows and Linux app: `npm install --prefix desktop`, then `npm start --prefix desktop` |

Corrections are welcome, above all from people who play this music. Please [open an issue](https://github.com/Aestas-Aeterna/morlam/issues) in English or Thai. More is in [CONTRIBUTING.md](CONTRIBUTING.md).

## License and credits

Morlam and Strudel are free software, released under the [AGPL-3.0 license](LICENSE) (Morlam: version 3 or later). Anyone may use, change and share Morlam. A changed version that is shared, or run as a website, must offer its source code under the same license. Music made with Morlam belongs to its creator. Work made with the singing voice also follows [the voice's terms](CREDITS.md#the-singing-voice) and may not be used commercially.

Vocal: LEONA -Ubasti- AI for DiffSinger by Lotte V, CC BY 4.0. Vocoder: meowcoder, CC BY-NC-SA 4.0. Where the sounds and tunes come from: [CREDITS.md](CREDITS.md).

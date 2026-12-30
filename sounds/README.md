# Credits and sources

Morlam is free software under the [GNU Affero General Public License, version 3 or later](LICENSE).
Copyright (C) 2026 Aestas-Aeterna and contributors.

Music made with Morlam belongs to its creator. Recordings made with its sounds may be released and sold without asking. Work made with the singing voice also follows [the voice's terms](#the-singing-voice) and may not be used commercially.

## Built on

| What | Used for | License |
|---|---|---|
| [Strudel](https://strudel.cc) ([source](https://codeberg.org/uzu/strudel)), by the Strudel contributors | patterns, audio engine, transpiler; used as unmodified npm packages | AGPL-3.0-or-later |
| [CodeMirror 6](https://codemirror.net), Marijn Haverbeke and others | the editor (`studio/vendor/editor.js`) | MIT, text below |
| [ONNX Runtime Web](https://onnxruntime.ai), Microsoft | runs the singing voice (`studio/vendor/ort/`) | MIT, `studio/vendor/ort/LICENSE.txt` |
| [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict), Carnegie Mellon University | splitting English words into syllables (`src/data/syllable-fixes.mjs`) | BSD-2-Clause, `tools/cmudict-LICENSE.txt` |
| [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), [IBM Plex Sans Thai](https://github.com/IBM/plex) | fonts (`studio/fonts/`, `site/fonts/`) | SIL OFL 1.1, texts beside the fonts |
| [Electron](https://www.electronjs.org), [fflate](https://github.com/101arrowz/fflate) | the desktop app | MIT |

Morlam is not an official Strudel project.

## The singing voice

**Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by [Lotte V](https://lottev.moe), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Vocoder meowcoder, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Files used unmodified.**

The voice is **not in this repository and not in the app**, because Lotte V asks that it is not uploaded anywhere else.
To sing, download the zip from [its official page](https://github.com/lottev1991/LotteV-Voicebank-Update-Repo/releases/tag/v0.0.1b-leona)
and type `voice import` in the desktop app. The terms are in `readme.txt` and the `__license` folder of that zip. In short:

- Credit the voice as above when you use the singing.
- The vocoder that comes with it is for non-commercial use only, so do not sell songs with this singing.
- No political, hateful or illegal use. Put a warning on works for adults. Do not make "pitchloids" (another character made by pitch-shifting the finished song).
- Do not sell the files, upload them again, or claim the voice as your own.

## The sounds

The sounds in `sounds/` were computed. The electronic sounds and drum kits were made from waves, noise and envelopes.
The Thai instruments were measured from recordings and rebuilt from those numbers, with new phases and new noise.

| Instrument | Source | License |
|---|---|---|
| khong (Thai gongs) | [University of Iowa Electronic Music Studios](https://theremin.music.uiowa.edu/MISgongtamtams.html) | free for any use |
| ranat | [Freesound 316093](https://freesound.org/people/manuke/sounds/316093/), manuke | CC0 |
| `klong_laos` (temple drum) | Freesound 176134, LukeIRL | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); rebuilt from measurements |

## The tunes

The tune library (`tunes()`) holds traditional Isan melodies written down from teaching scores:

- pong lang scores: suda12345678.blogspot.com
- khaen scores: gaiganggan.blogspot.com
- phin phrases: guitar285.wordpress.com
- lai lam phloen for phin (`phloen2` to `phloen7`): the teaching series of Sainaen Studio (สายแนน สตูดิโอ) on YouTube

Each lesson names its own sources at the end.

## MIT License (CodeMirror)

Copyright (C) 2018-2021 by Marijn Haverbeke and others

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software
is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR
IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

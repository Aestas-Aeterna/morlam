// lessons.mjs — step-by-step lessons: each lesson adds one new idea. Used by the Node tests.
// Every lesson's code is actually run in test/lessons.mjs.

export const LESSONS = [
  {
    title: '1 · Your first sound',
    learn: 'An instrument name plus an action. groove() is a named rhythm, so you do not have to write one.',
    code: `// Press Ctrl+Enter to play. kick is the kick drum.
kick.groove('four')`,
  },
  {
    title: '2 · Play together',
    learn: 'stack(…) plays several instruments at once, as in Strudel. Separate them with commas.',
    code: `stack(
  kick.groove('four'),           // techno four on the floor
  ching.groove('chingchap'),     // ching: damped chap on the beat, open ching on the offbeat
)`,
  },
  {
    title: '3 · Your first melody (numbers never go out of tune)',
    learn: 'One group = one beat. A number is a degree of the current lai, so anything you write stays in the mode.',
    code: `setcpm(135/4)        // 135 beats per minute
lai('yai')        // lai yai: 1=A 2=C 3=D 4=E 5=G

stack(
  khaen.drone(),                         // khaen plays the drone of lai yai
  phin.play('1 2 3 5  6 5 3 2'),        // | is just a bar line for reading
  kick.groove('four'),
)`,
  },
  {
    title: '4 · Split a beat',
    learn: 'However many notes a group has, the beat is split into that many equal parts. _ holds the note, ~ is a rest (as in Strudel).',
    code: `setcpm(135/4)
stack(
  phin.play('1 11 111 1111'),   // 1, 2, 3 and 4 notes in a beat
  ponglang.play('5 _ ~ 3  2 1 _ _'),
  kick.groove('four'),
)`,
  },
  {
    title: '5 · Octaves and note names',
    learn: "' after a note = one octave up, - = one octave down. Note names like a4 c5 work too, exactly like Strudel's note().",
    code: `setcpm(132/4)
lai('yai')
stack(
  phin.play("1 2 3 5  1' _ 5 3  2 1 5- _  1 _ _ ~"),   // 1' is high A, 5- is low G
  so.play('a4 _ c5 d5  e5 _ d5 c5  a4 _ g4 _  a4 _ _ ~'),  // the same lai, written as note names
  khaen.drone(),
  ching.groove('chingchap'),
)`,
  },
  {
    title: '6 · Write your own rhythm',
    learn: 'Percussion is also one group = one beat. Letters are strokes, UPPERCASE = accent. help("klong") lists the strokes.',
    code: `setcpm(130/4)
stack(
  kick.hit('X x x x'),
  hat.hit('~x ~x ~x ~o'),         // x closed, o open
  klong.hit('x~ ~t x~ ~t'),       // x the open low stroke (tum), t the slap (pa)
  ching.hit('~ o ~ X'),           // central Thai song chan: the accent comes at the end
  clap.groove('backbeat'),
)`,
  },
  {
    title: '7 · Change the lai, change the color',
    learn: 'The same numbers in another lai give a different mode and drone.',
    code: `setcpm(135/4)
lai('sutsanaen')     // try 'yai', 'noi', 'posai', 'soi'
stack(
  khaen.drone(),
  phin.play('1 2 3 5  6 5 3 2  3 5 6 5  3 2 1 _'),
  haisong.play('1 ~ 1 ~  5- ~ 1 ~'),
  kick.groove('four'),
  ching.groove('chingchap'),
)`,
  },
  {
    title: '8 · Playing technique is automatic',
    learn: '.style(0–1) sets how much phin adds hammer-ons, slides and grace notes; ( ) slurs the notes you want connected.',
    code: `setcpm(135/4)
stack(
  phin.play('~ 1 ~ (21)  ~ 3 (23) 2  2 1 2 3  2 5- 1 2').style(1),   // 1 = everything it can add
  so.play('1 _ _ _  (5-4-) 3- _ _').style(.6),
  kick.groove('four'),
)`,
  },
  {
    title: '9 · Choose the technique yourself',
    learn: 'Write it after a note: 3:slide slide in, 3:grace grace note, 3:shake long-note technique (phin bend, khaen vibrato, xylophone roll), 3:plain no ornament. .only() uses only some techniques, .avoid() leaves some out.',
    code: `setcpm(130/4)
stack(
  phin.play('1:slide _ 2 3  4:grace _ 5:shake _  1 5- 4- 3-  2-:plain _ ~ ~'),
  khaen.play('1 _ _ 4  5:shake _ _ _  4 _ 3 _  2 _ _ _').avoid('grace'),
  ranat.play('1 5 4 3  2 _ _ _  4 3 2 1-  1-:shake _ _ _').style(.7, { parallel: false }),
  khaen.drone().gain(.5),
  kick.groove('four'),
)`,
  },
  {
    title: '10 · One melody, the whole band (heterophony)',
    learn: 'A Thai band does not play chords: everyone plays the same melody at a different density. follow() does it for you, taking the last note of each window.',
    code: `setcpm(135/4)
const tune = ponglang.tune('noksai')       // from the library: lai nok sai bin kham thung
stack(
  tune,                                    // densest: 16th notes
  khaen.follow(tune, 'eighth'),            // one note per half beat
  so.follow(tune, 'beat').gain(.5),          // one note per beat
  haisong.follow(tune, 'twobeats'),        // one note per two beats
  ching.groove('chingchap'),
  kick.groove('four'),
)`,
  },
  {
    title: '11 · Make it change',
    learn: ".lastOf(4, 'fast') changes the last bar of every 4; .sometimesBy(.2, 'trail') now and then; .fill(4) adds drum fills. Same names as Strudel.",
    code: `setcpm(135/4)
stack(
  phin.play('1 2 3 5  6 5 3 2').lastOf(4, 'fast').sometimesBy(.2, 'trail'),
  wot.play('5 _ _ _  3 _ _ _').up().room(.5).size(.6),
  kick.groove('four'),
  klong.groove('basic').fill(4),            // a question-and-answer fill every 4 bars
  ching.groove('chingchap'),
)`,
  },
  {
    title: '12 · Live sliders',
    learn: "slider(value, min, max) becomes a slider in the studio; drag it to change volume, brightness or reverb while it plays. Same as Strudel's slider().",
    code: `setcpm(135/4)
stack(
  phin.play("1 23 4_ 32  1 _ 5- 4-").gain(slider(.8, 0, 1)).lpf(slider(3513, 200, 12000)),
  khaen.drone().gain(slider(.6, 0, 1)).room(slider(.3, 0, 1)).size(.6),
  kick.groove('four').gain(slider(1, 0, 1.3)),
  ching.groove('chingchap'),
)`,
  },
  {
    title: '13 · Singing',
    learn: "sing(words, melody) sings plain English words on the beat: one note per syllable (words are split for you), _ holds, ~ breathes, (12) sings one syllable over two notes. .guide() plays the rhythm as a plain tone right away; take it off to hear the voice once it is sung. .line(1) loops one line, and explain() shows each syllable on the beat grid, so you can see what to move.",
    code: `setcpm(120/4)
const hook = sing(\`
  we move after dark
  city lights alive
\`, \`
  1 1 3 5  6 _ ~ ~
  5 5 3 2  (12) _ ~ ~
\`)
print(explain(hook))
stack(
  hook.guide(),
  kick.groove('four'),
)`,
  },
  {
    title: '14 · Sections and a whole song',
    learn: 'section(name, bars, …) defines a section and song(…) plays them in order. To rehearse one section, just evaluate its name.',
    code: `setcpm(135/4)
lai('yai')
const tune = ponglang.tune('noksai')

const intro = section('intro', 4,
  khaen.drone(),
  so.play('1 _ _ _  _ _ 5- 4-  1 _ _ _  _ _ _ _').style(.6),
)
const theme = section('theme', 8,
  tune, khaen.drone(), ching.groove('chingchap'), kick.groove('four'),
)
const tutti = section('everyone', 8,
  tune, khaen.follow(tune, 'eighth'), phin.follow(tune, 'same').style(.7),
  haisong.follow(tune, 'twobeats'), ching.groove('double'),
  kick.groove('four'), klong.groove('basic').fill(4), chapyai.groove('phrase'),
)

song(intro, theme, tutti)          // to rehearse: song(intro, theme, tutti).from('everyone')`,
  },
  {
    title: '15 · Understand it, take it to Strudel',
    learn: 'explain(x) describes it; code(x) gives the plain Strudel code. Any Strudel method can be chained for more complex changes.',
    code: `setcpm(135/4)
const riff = phin.play("1 23 4_ 32  1 _ 5- 4-")
  .jux(rev)                 // ← a Strudel method, chained directly
  .gain(.8)                 // ← Morlam methods still work after it

print(explain(riff))        // shown in the output panel
print(code(riff))
stack(riff, kick.groove('four'))`,
  },
  {
    title: '16 · Thai names and solfege (optional)',
    learn: 'If you know Isan teaching scores: Thai solfege ด ร ม ฟ ซ ล ท = C D E F G A B, and Thai instrument names work as aliases. Everything can also be written in English letters only.',
    code: `setcpm(132/4)
lai('noi')
stack(
  // lai lam phloen, start of part 5 (Sainaen Studio teaching score)
  พิณ.play("___ซ ลทซล _ฟลท- รฟรม  ___ร' _ลทล _ฟมท- รฟรม"),   // พิณ = phin
  แคน.drone(),                                                 // แคน = khaen
  ฉิ่ง.groove('chingchap'),                                     // ฉิ่ง = ching
  kick.groove('four'),
)`,
  },
];

// Original test lyrics for sing(): every kind of line a user may write. Rerun after every change to the voice:
//   node test/voice/suite.mjs requests  → test/voice/out/requests.json (what the core asks the singer for)
//   python3 test/voice/check.py <renderer dir> test/voice/out   → renders, then checks timing, gaps, cut consonants
export const CASES = [
  { name: 'slow-ballad', bpm: 72, code: "sing(`hold the light a little longer\nstay until the morning`, `1 1 2 3  [3 2] 1 2 _\n5 [6 5] 3 2  1 _ _ ~`)" },
  { name: 'mid-pop', bpm: 100, code: "sing(`we move after dark\ncity lights alive`, `1 1 3 5 6 _ ~ ~\n5 5 3 2 1 _ ~ ~`)" },
  { name: 'mid-pop-fast', bpm: 140, code: "sing(`we move after dark\ncity lights alive`, `1 1 3 5 6 _ ~ ~\n5 5 3 2 1 _ ~ ~`)" },
  { name: 'dense-eighths', bpm: 128, code: "sing(`running through the river in the rain\nnever looking back again`, `[1 1] [2 3] [3 2] [1 2] 3 _ ~ ~\n[5 5] [3 2] [1 2] 1 _ _ ~ ~`)" },
  { name: 'very-fast', bpm: 174, code: "sing(`every body moving to the drum`, `[1 1] [2 3] [5 3] [2 1] 2 _ ~ ~`)" },
  { name: 'clusters', bpm: 120, code: "sing(`strong streets split the street lights`, `1 2 3 [5 3] 2 _ ~ ~`)" },
  { name: 'melisma-pickup', bpm: 120, code: "sing(`i will\nbe alone`, `~ ~ ~ [~ 1]  2 _ ~ ~\n~ ~ ~ [~ 3]  (45) 5 _ ~`)" },
  { name: 'long-note', bpm: 60, code: "sing(`oh home`, `1 5 _ _ _ _ _ ~`)" },
  { name: 'draft-melody', bpm: 110, code: "sing(`remember the beautiful morning\nwe were dancing on the water`)" },
  { name: 'unknown-words', bpm: 100, code: "sing(`zorblax kwemti fanu`, `1 2 [3 5] 2 1 _ ~ ~`)" },
  { name: 'repeated', bpm: 124, code: "sing(`go go go\nla la la la`, `1 1 1 ~\n[5 3] [5 3] ~ ~`)" },
  // a test song: hours / fire are sung as one syllable (one vowel), not two
  { name: 'one-syllable', bpm: 110, code: "sing(`fire in the hours`, `1 2 3 5 _ _ ~ ~`)" },
  // a test song: breaths shorter than 0.15 s inside a line made it choppy; they are held through
  { name: 'short-rests', bpm: 140, code: "sing(`go now go now\nrun away`, `[1 ~ 2 ~] [3 ~ 2 ~] ~ ~ ~ ~\n5 ~ [3 2] _ ~ ~ ~`)" },
  // a comma in the lyric: the rest after it is an audible breath (breath: 'in')
  { name: 'comma-breath', bpm: 100, code: "sing(`we go, then home`, `1 2 ~ ~  3 4 _ ~`)" },
  // a test song: the chorus at the singer's own low pitch (D3–F4) was clearer; written octaves are kept as written
  { name: 'low-written', bpm: 96, code: "sing(`fly down to the sea`, `d3 f3 a3 c4 d4 _ ~ ~`)" },
  // C (the author's pick): vibrato on long notes, set like Strudel's .vib() / .vibmod(); .vibmod(0) is off
  { name: 'vibrato', bpm: 72, code: "sing(`shine on and on`, `1 2 3 5  _ _ _ ~`).vibmod(.5).vib(6)" },
  { name: 'vibrato-off', bpm: 72, code: "sing(`shine on and on`, `1 2 3 5  _ _ _ ~`).vibmod(0)" },
  // an inhale before each phrase that follows a rest of a beat or more (breath: 'in', lead 0.8)
  { name: 'line-breaths', bpm: 120, code: "sing(`we run tonight\nthe sky is wide\nand we are free`, `1 2 3 5  _ ~ ~ ~\n3 5 6 5  _ ~ ~ ~\n6 5 3 2  _ _ ~ ~`)" },
  // .harmony(2) / .double(): extra lines of their own, on the same beats
  { name: 'harmony', bpm: 110, code: "sing(`light the way home`, `1 2 3 5  _ _ ~ ~`).harmony(2)", stack: true },
  { name: 'double', bpm: 110, code: "sing(`light the way home`, `1 2 3 5  _ _ ~ ~`).double()", stack: true },
  // harmony below a melody that starts on 1 (wraps into the lower octave)
  { name: 'harmony-below', bpm: 110, code: "sing(`light the way home`, `1 2 3 5  _ _ ~ ~`).harmony(-2)", stack: true },
  // dense and fast words (weakest in earlier rounds), alone and with a harmony
  { name: 'dense-16ths', bpm: 128, code: "sing(`take me higher than the city lights tonight`, `[1 1 2 3] [5 3 2 1] [2 3 5] _  _ _ ~ ~`)" },
  { name: 'fast-rap', bpm: 150, code: "sing(`never gonna stop we keep it moving all the time`, `[1 1 1 2] [3 3 2 1] [1 1 2 3] 2  _ ~ ~ ~`)" },
  { name: 'dense-harmony', bpm: 128, code: "sing(`running through the river in the rain`, `[1 2] [3 2] [1 2] [3 5] 3 _ ~ ~`).harmony(2)", stack: true },
  // words that end in a consonant right before a short rest (a test song, 0.6.7: the t / k / d / r sounded cut off)
  // the same at a fast tempo with sixteenths, where the model leaves final consonants shortest (coda-1 review)
  { name: 'final-consonants-fast', bpm: 150, code: "sing(`yes we help\nrunning back\nthe rain asked`, `[1 ~ 2 3] ~  ~ ~\n[1 2 3 ~] ~  ~ ~\n[1 2 3 ~] ~  ~ ~`)" },
  // a fast final t before a vowel (got a, lot of): the dense-1 trial sings a flap; with the trial off, a full t
  { name: 'fast-flap', bpm: 150, code: "sing(`got a lot of it`, `[1 2 3 2] 1 _ ~ ~`)" },
  { name: 'final-consonants', bpm: 138, code: "sing(`hold tight\nwe got back home\nsunlight on the floor`, `[1 _ ~ ~] [1 _ ~ ~]  ~ ~\n[~ ~ 1 2] [3 _ ~ ~] 2 _  ~ ~\n[2 _ 3 _] ~ [~ ~ 1 _] [1 _ 1 _]  ~ ~ ~ ~`)" },
];

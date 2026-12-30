// grooves.mjs — named rhythm patterns (.groove('name'))
//
// Written exactly like .hit(): one group = one beat, x / o / t are strokes, UPPERCASE = accent, ~ is a rest.
// So once you know one groove you can open it and change it. Every groove names its source or says it is an approximation.

export const GROOVES = {
  ching: {
    chingchap: { beats: 'xo xo xo xo', en: 'basic morlam: chap on the beat, ching on the offbeat', src: 'theory research notes (Wikipedia Mor lam sing; Suwannee, Chulalongkorn University)' },
    offbeat: { beats: '~o ~o ~o ~o', en: 'open ching on offbeats only, like a techno offbeat hat', src: 'same (simplified)' },
    songchan: { beats: '~ o ~ X', en: 'central Thai classical song chan: ching on beat 2, chap on beat 4 (accent at the end)', src: 'approximation from the ching-lifts / chap-lands rule, to be verified' },
    chandiao: { beats: 'o X o X', en: 'central Thai classical chan diao: ching and chap alternate every beat', src: 'approximation, to be verified' },
    samchan: { beats: '~ ~ ~ o  ~ ~ ~ X', en: 'central Thai classical sam chan: a two-bar cycle', src: 'approximation, to be verified' },
    double: { beats: 'xoxo xoxo xoxo xoxo', en: 'double density, for climaxes', src: 'arranging practice' },
  },
  kick: {
    four: { beats: 'X x x x', en: 'techno four on the floor', src: 'techno convention' },
    half: { beats: 'X ~ x ~', en: 'half time, for breakdowns', src: 'techno convention' },
    broken: { beats: 'X ~ ~x x~  x~ ~x ~ x', en: 'broken beat, two-bar cycle', src: 'arranging practice' },
    sing: { beats: 'X x x x', en: 'kick of a morlam sing drum kit, same as techno four on the floor', src: 'Mor lam sing descriptions (approximation)' },
    eighties: { beats: 'X ~ x~ x  X ~ xx ~', en: '80s drum machine kick, two-bar cycle', src: 'synth-pop convention (approximation)' },
    trap: { beats: 'X ~ ~x ~  ~ ~x x ~', en: 'sparse kick for 808 bass, two-bar cycle', src: 'trap convention (approximation)' },
    none: { beats: '~ ~ ~ ~', en: 'silent', src: '' },
  },
  hat: {
    offbeat: { beats: '~x ~x ~x ~x', en: 'closed hat on offbeats', src: 'techno convention' },
    open: { beats: '~o ~o ~o ~o', en: 'open hat on offbeats', src: 'techno convention' },
    eighth: { beats: 'xx xx xx xx', en: 'steady eighth notes', src: 'synth-pop convention' },
    sixteen: { beats: 'xxXx xxXx xxXx xxXx', en: 'rolling 16th notes', src: 'techno convention' },
  },
  clap: {
    backbeat: { beats: '~ x ~ x', en: 'beats 2 and 4', src: 'techno / pop convention' },
    four: { beats: '~ ~ ~ x', en: 'last beat of every bar', src: 'arranging practice' },
  },
  snare: {
    backbeat: { beats: '~ x ~ x', en: 'beats 2 and 4', src: 'techno / pop convention' },
    half: { beats: '~ ~ x ~', en: 'beat 3 only, half-time feel', src: 'trap / pop convention' },
    roll: { beats: 'x x xx xxxx', en: 'one-bar build-up roll', src: 'dance music convention' },
    fill: { beats: '~ x ~x xxxX', en: 'end-of-phrase fill', src: 'arranging practice' },
  },
  tom: {
    fill: { beats: '~ ~ tt~o xxxX', en: 'high to low fill', src: 'arranging practice' },
  },
  crash: {
    bar: { beats: 'X ~ ~ ~', en: 'first beat of every bar', src: 'arranging practice' },
    phrase: { beats: 'X ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~', en: 'first beat of every 4 bars', src: 'arranging practice' },
  },
  klong: {
    basic: { beats: 'x~ ~t x~ ~t', en: 'basic long-drum pattern (approximation)', src: 'approximation, to be verified' },
    fill: { beats: 'xx~t ~t~~ xt~x txtt', en: 'question-and-answer fill: two beats ask, two beats answer', src: 'structure from KKU, Development of Drum Fills for Isaan Folk Music; strokes approximated' },
    hae: { beats: 'X~x~ t~x~  X~x~ txt~', en: 'procession (hae) long-drum feel (approximation)', src: 'approximation, to be verified' },
    seung: { beats: 'X~xt ~tx~ X~xt ~txt', en: 'bouncy seung dance feel (approximation)', src: 'approximation, to be verified' },
    ghost: { beats: 'xg~t gtgx g~xt gtgg', en: 'basic pattern filled in with soft ghost taps', src: 'arranging practice (approximation)' },
  },
  ramana: {
    phloen: { beats: 'x~o~ t~o~ x~o~ t~ot', en: 'lam phloen frame-drum feel (approximation)', src: 'approximation, to be verified' },
    tad: { beats: 'xo~t ~oxt xo~t ~ott', en: 'lam tad frame-drum feel (approximation)', src: 'approximation, to be verified' },
  },
  krap: {
    offbeat: { beats: '~x ~x ~x ~x', en: 'offbeats', src: 'arranging practice' },
    sync: { beats: '~x~x x~x~ ~x~x x~xx', en: 'syncopated call and response (approximation)', src: 'approximation' },
  },
  chapyai: {
    bar: { beats: 'X ~ ~ ~', en: 'first beat of every bar', src: 'arranging practice' },
    phrase: { beats: 'X ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~  ~ ~ ~ ~', en: 'first beat of every 4 bars (marks phrases)', src: 'arranging practice' },
  },
};

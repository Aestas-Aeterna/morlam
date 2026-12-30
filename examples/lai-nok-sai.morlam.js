// lai nok sai bin kham thung (the snipe flies over the rice field), Morlam version
// Compare: morlam-theory/ensemble/lai-nok-sai-ensemble.js (plain Strudel, 136 lines, with hand-written masks)
// Same form: khaen intro → pong lang theme → khaen solo → phin solo (kick enters) → wot + so → everyone → ending
// The difference: the other parts are not written by hand; follow() derives them from the main melody (heterophony),
// and sections replace the masks.
setcpm(135/4)
lai('yai')

const tune  = ponglang.tune('noksai')              // main melody (suda grid score, octaves corrected)
const line  = khaen.follow(tune, 'eighth')         // khaen: one note per half beat
const low   = haisong.follow(tune, 'twobeats')     // bass: one note per two beats
const gong  = khong.play('1 ~ ~ ~').once()         // gong: once at the start of each section
const beat  = [ching.groove('chingchap'), krap.groove('sync').gain(.5), klong.groove('basic').fill(4)]

const intro = section('khaen intro', 4,
  khaen.play("[1,4,1'] _ _ _  _ _ _ _  [1,4,1'] _ _ _  _ _ _ _").gain(.5),
  khaen.drone(),
  so.play('1 _ _ _  ~ ~ ~ ~  4 _ _ _  1 _ _ _').style(.6),
  gong,
)
const theme  = section('pong lang theme', 8, tune, khaen.drone(), beat, low, gong)
const khaens = section('khaen solo', 8, line, khaen.drone(), beat, low, gong)
const phins  = section('phin solo', 8,
  phin.follow(tune, 'same').style(.7), phin.drone('~x ~x ~x ~x').gain(.5),
  khaen.drone(), beat, low, kick.groove('four'), gong)
const winds  = section('wot + so', 8,
  wot.follow(line, 'same'), so.follow(line, 'same').down(),
  khaen.drone(), beat, low, kick.groove('four'), gong)
const tutti  = section('everyone', 8,
  tune, line, so.follow(tune, 'beat'), khaen.drone(), beat, low,
  kick.groove('four'), chapyai.hit('X ~ ~ ~  ~ ~ ~ ~'), gong)
const ending = section('ending', 1,
  khaen.play("[1,4,1'] ~ ~ ~"), ponglang.play('1 ~ ~ ~'), haisong.play('1 ~ ~ ~'))

song(intro, theme, khaens, phins, winds, tutti, ending)

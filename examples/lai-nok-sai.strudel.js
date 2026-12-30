// Strudel code converted from Morlam 1.0.0
// load first: sounds/morlam-synths.js, dist/morlam-playing.js (playing standard) and the sound pack sounds/strudel.json
setcpm(135/4)
globalThis.morlamBeats = 4   // beats in a bar, for the playing standard

arrange(
  [4, stack( // khaen intro
    note("[a4,e5,a5] [a4,e5,a5]").velocity(0.5).slow(4).s("khaen").clip(1).khaenstyle(0.5, { drone: false }).room(0.3).size(1).mul(gain(0.329)),
    s("khaen_drone").n(0).begin(rand.range(0.05, 0.4)).attack(0.25).release(0.5).clip(1).room(0.3).size(1).mul(gain(0.329)),
    note("a4 ~ e5 a4").slow(4).s("so_rs").clip(1).sostyle(0.6).room(0.3).size(1).mul(gain(0.75)),
    note("a4 ~@3").s("thaigong").khongstyle(0.5).room(0.15).mul(gain(1.1)).filterHaps((h) => h.whole.begin < 1) /* first bar of the section only */
  )],
  [8, stack( // pong lang theme
    note("~ e4 g4 a4 a4 c5 g4 a4@2 e4 g4 a4 a4 c5 g4 a4 ~ c5 d5 e5 e5 g5 d5 e5@2 c5 d5 e5 e5 g5 d5 e5 ~ e4 g4 a4 a4 c5 g4 a4@2 e4 g4 a4 a4 c5 g4 a4 ~ e5 d5 c5 a4 c5 g4 a4@2 e5 d5 c5 a4 c5 g4 a4 ~ g5 e5 d5 c5 a4 g4 a4@2 g5 e5 d5 c5 a4 g4 a4 ~ g5 e5 d5 e5 c5 e5 d5 e5 c5 e5 d5 c5 a4 g4 a4 ~ c5 d5 e5 e5 g5 d5 e5@2 c5 d5 e5 e5 g5 d5 e5 e5 c5 e5 d5 c5 a4 g4 a4 e5 c5 e5 d5 c5 a4 g4 a4").slow(8).s("ponglang").ponglangstyle(0.5).room(0.1).mul(gain(0.601)),
    s("khaen_drone").n(0).begin(rand.range(0.05, 0.4)).attack(0.25).release(0.5).clip(1).room(0.3).size(1).mul(gain(0.329)),
    stack(
    s("x ~ x ~ x ~ x ~").velocity(0.78).s("chap_rs"),
    s("~ x ~ x ~ x ~ x").velocity(0.78).s("ching_rs")
  ).mul(gain(0.48)),
    s("~ x ~ x x ~ x ~@2 x ~ x x ~ x x").velocity(0.39).s("krap_rs").mul(gain(1.05)),
    stack(
    s("x ~@2 ~ x ~@2 ~").velocity(0.78).s("klong_hang"),
    s("~ ~@2 x ~ ~@2 x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45)).lastOf(4, () => /* fill */ stack(
    s("x x ~ ~ ~ ~ ~@2 x ~ ~ x ~ x ~ ~").velocity(0.78).s("klong_hang"),
    s("~ ~ ~ x ~ x ~@2 ~ x ~ ~ x ~ x x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45))),
    note("a2 a2 e3 e3 a2 a2 a2 a2 a2 a2 d3 a2 e3 e3 a2 a2").slow(8).s("haisong_rs").clip(1).haisongstyle(0.5).mul(gain(0.43)),
    note("a4 ~@3").s("thaigong").khongstyle(0.5).room(0.15).mul(gain(1.1)).filterHaps((h) => h.whole.begin < 1) /* first bar of the section only */
  )],
  [8, stack( // khaen solo
    note("e4 a4 c5 a4 e4 a4 c5 a4 c5 e5 g5 e5 c5 e5 g5 e5 e4 a4 c5 a4 e4 a4 c5 a4 e5 c5 c5 a4 e5 c5 c5 a4 g5 d5 a4 a4 g5 d5 a4 a4 g5 d5 c5 d5 c5 d5 a4 a4 c5 e5 g5 e5 c5 e5 g5 e5 c5 d5 a4 a4 c5 d5 a4 a4").slow(8).s("khaen").clip(1).khaenstyle(0.5, { drone: false }).room(0.3).size(1).mul(gain(0.329)),
    s("khaen_drone").n(0).begin(rand.range(0.05, 0.4)).attack(0.25).release(0.5).clip(1).room(0.3).size(1).mul(gain(0.329)),
    stack(
    s("x ~ x ~ x ~ x ~").velocity(0.78).s("chap_rs"),
    s("~ x ~ x ~ x ~ x").velocity(0.78).s("ching_rs")
  ).mul(gain(0.48)),
    s("~ x ~ x x ~ x ~@2 x ~ x x ~ x x").velocity(0.39).s("krap_rs").mul(gain(1.05)),
    stack(
    s("x ~@2 ~ x ~@2 ~").velocity(0.78).s("klong_hang"),
    s("~ ~@2 x ~ ~@2 x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45)).lastOf(4, () => /* fill */ stack(
    s("x x ~ ~ ~ ~ ~@2 x ~ ~ x ~ x ~ ~").velocity(0.78).s("klong_hang"),
    s("~ ~ ~ x ~ x ~@2 ~ x ~ ~ x ~ x x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45))),
    note("a2 a2 e3 e3 a2 a2 a2 a2 a2 a2 d3 a2 e3 e3 a2 a2").slow(8).s("haisong_rs").clip(1).haisongstyle(0.5).mul(gain(0.43)),
    note("a4 ~@3").s("thaigong").khongstyle(0.5).room(0.15).mul(gain(1.1)).filterHaps((h) => h.whole.begin < 1) /* first bar of the section only */
  )],
  [8, stack( // phin solo
    note("~ e4 g4 a4 a4 c5 g4 a4@2 e4 g4 a4 a4 c5 g4 a4 ~ c5 d5 e5 e5 g5 d5 e5@2 c5 d5 e5 e5 g5 d5 e5 ~ e4 g4 a4 a4 c5 g4 a4@2 e4 g4 a4 a4 c5 g4 a4 ~ e5 d5 c5 a4 c5 g4 a4@2 e5 d5 c5 a4 c5 g4 a4 ~ g5 e5 d5 c5 a4 g4 a4@2 g5 e5 d5 c5 a4 g4 a4 ~ g5 e5 d5 e5 c5 e5 d5 e5 c5 e5 d5 c5 a4 g4 a4 ~ c5 d5 e5 e5 g5 d5 e5@2 c5 d5 e5 e5 g5 d5 e5 e5 c5 e5 d5 c5 a4 g4 a4 e5 c5 e5 d5 c5 a4 g4 a4").slow(8).s("phin_rs").phinstyle(0.7).room(0.12).mul(gain(0.96)),
    note("~ [a3,e3] ~ [a3,e3] ~ [a3,e3] ~ [a3,e3]").velocity(0.5).s("phin_rs").n("<0 1 2 3 4>").room(0.12).mul(gain(0.96)),
    s("khaen_drone").n(0).begin(rand.range(0.05, 0.4)).attack(0.25).release(0.5).clip(1).room(0.3).size(1).mul(gain(0.329)),
    stack(
    s("x ~ x ~ x ~ x ~").velocity(0.78).s("chap_rs"),
    s("~ x ~ x ~ x ~ x").velocity(0.78).s("ching_rs")
  ).mul(gain(0.48)),
    s("~ x ~ x x ~ x ~@2 x ~ x x ~ x x").velocity(0.39).s("krap_rs").mul(gain(1.05)),
    stack(
    s("x ~@2 ~ x ~@2 ~").velocity(0.78).s("klong_hang"),
    s("~ ~@2 x ~ ~@2 x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45)).lastOf(4, () => /* fill */ stack(
    s("x x ~ ~ ~ ~ ~@2 x ~ ~ x ~ x ~ ~").velocity(0.78).s("klong_hang"),
    s("~ ~ ~ x ~ x ~@2 ~ x ~ ~ x ~ x x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45))),
    note("a2 a2 e3 e3 a2 a2 a2 a2 a2 a2 d3 a2 e3 e3 a2 a2").slow(8).s("haisong_rs").clip(1).haisongstyle(0.5).mul(gain(0.43)),
    s("x x x x").velocity("1 0.78 0.78 0.78").s("tr909_bd").mul(gain(0.55)),
    note("a4 ~@3").s("thaigong").khongstyle(0.5).room(0.15).mul(gain(1.1)).filterHaps((h) => h.whole.begin < 1) /* first bar of the section only */
  )],
  [8, stack( // wot + so
    note("e4 a4 c5 a4 e4 a4 c5 a4 c5 e5 g5 e5 c5 e5 g5 e5 e4 a4 c5 a4 e4 a4 c5 a4 e5 c5 c5 a4 e5 c5 c5 a4 g5 d5 a4 a4 g5 d5 a4 a4 g5 d5 c5 d5 c5 d5 a4 a4 c5 e5 g5 e5 c5 e5 g5 e5 c5 d5 a4 a4 c5 d5 a4 a4").slow(8).s("wot").clip(1).wotstyle(0.5).room(0.3).size(1).mul(gain(0.503)),
    note("e2 a2 c3 a2 e2 a2 c3 a2 c3 e3 g3 e3 c3 e3 g3 e3 e2 a2 c3 a2 e2 a2 c3 a2 e3 c3 c3 a2 e3 c3 c3 a2 g3 d3 a2 a2 g3 d3 a2 a2 g3 d3 c3 d3 c3 d3 a2 a2 c3 e3 g3 e3 c3 e3 g3 e3 c3 d3 a2 a2 c3 d3 a2 a2").slow(8).s("so_rs").clip(1).sostyle(0.5).room(0.3).size(1).mul(gain(0.75)),
    s("khaen_drone").n(0).begin(rand.range(0.05, 0.4)).attack(0.25).release(0.5).clip(1).room(0.3).size(1).mul(gain(0.329)),
    stack(
    s("x ~ x ~ x ~ x ~").velocity(0.78).s("chap_rs"),
    s("~ x ~ x ~ x ~ x").velocity(0.78).s("ching_rs")
  ).mul(gain(0.48)),
    s("~ x ~ x x ~ x ~@2 x ~ x x ~ x x").velocity(0.39).s("krap_rs").mul(gain(1.05)),
    stack(
    s("x ~@2 ~ x ~@2 ~").velocity(0.78).s("klong_hang"),
    s("~ ~@2 x ~ ~@2 x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45)).lastOf(4, () => /* fill */ stack(
    s("x x ~ ~ ~ ~ ~@2 x ~ ~ x ~ x ~ ~").velocity(0.78).s("klong_hang"),
    s("~ ~ ~ x ~ x ~@2 ~ x ~ ~ x ~ x x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45))),
    note("a2 a2 e3 e3 a2 a2 a2 a2 a2 a2 d3 a2 e3 e3 a2 a2").slow(8).s("haisong_rs").clip(1).haisongstyle(0.5).mul(gain(0.43)),
    s("x x x x").velocity("1 0.78 0.78 0.78").s("tr909_bd").mul(gain(0.55)),
    note("a4 ~@3").s("thaigong").khongstyle(0.5).room(0.15).mul(gain(1.1)).filterHaps((h) => h.whole.begin < 1) /* first bar of the section only */
  )],
  [8, stack( // everyone
    note("~ e4 g4 a4 a4 c5 g4 a4@2 e4 g4 a4 a4 c5 g4 a4 ~ c5 d5 e5 e5 g5 d5 e5@2 c5 d5 e5 e5 g5 d5 e5 ~ e4 g4 a4 a4 c5 g4 a4@2 e4 g4 a4 a4 c5 g4 a4 ~ e5 d5 c5 a4 c5 g4 a4@2 e5 d5 c5 a4 c5 g4 a4 ~ g5 e5 d5 c5 a4 g4 a4@2 g5 e5 d5 c5 a4 g4 a4 ~ g5 e5 d5 e5 c5 e5 d5 e5 c5 e5 d5 c5 a4 g4 a4 ~ c5 d5 e5 e5 g5 d5 e5@2 c5 d5 e5 e5 g5 d5 e5 e5 c5 e5 d5 c5 a4 g4 a4 e5 c5 e5 d5 c5 a4 g4 a4").slow(8).s("ponglang").ponglangstyle(0.5).room(0.1).mul(gain(0.601)),
    note("e4 a4 c5 a4 e4 a4 c5 a4 c5 e5 g5 e5 c5 e5 g5 e5 e4 a4 c5 a4 e4 a4 c5 a4 e5 c5 c5 a4 e5 c5 c5 a4 g5 d5 a4 a4 g5 d5 a4 a4 g5 d5 c5 d5 c5 d5 a4 a4 c5 e5 g5 e5 c5 e5 g5 e5 c5 d5 a4 a4 c5 d5 a4 a4").slow(8).s("khaen").clip(1).khaenstyle(0.5, { drone: false }).room(0.3).size(1).mul(gain(0.329)),
    note("a3 a3 a3 a3 e4 e4 e4 e4 a3 a3 a3 a3 c4 a3 c4 a3 d4 a3 d4 a3 d4 d4 d4 a3 e4 e4 e4 e4 d4 a3 d4 a3").slow(8).s("so_rs").clip(1).sostyle(0.5).room(0.3).size(1).mul(gain(0.75)),
    s("khaen_drone").n(0).begin(rand.range(0.05, 0.4)).attack(0.25).release(0.5).clip(1).room(0.3).size(1).mul(gain(0.329)),
    stack(
    s("x ~ x ~ x ~ x ~").velocity(0.78).s("chap_rs"),
    s("~ x ~ x ~ x ~ x").velocity(0.78).s("ching_rs")
  ).mul(gain(0.48)),
    s("~ x ~ x x ~ x ~@2 x ~ x x ~ x x").velocity(0.39).s("krap_rs").mul(gain(1.05)),
    stack(
    s("x ~@2 ~ x ~@2 ~").velocity(0.78).s("klong_hang"),
    s("~ ~@2 x ~ ~@2 x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45)).lastOf(4, () => /* fill */ stack(
    s("x x ~ ~ ~ ~ ~@2 x ~ ~ x ~ x ~ ~").velocity(0.78).s("klong_hang"),
    s("~ ~ ~ x ~ x ~@2 ~ x ~ ~ x ~ x x").velocity(0.78).s("klong_hang_pa")
  ).mul(gain(0.45))),
    note("a2 a2 e3 e3 a2 a2 a2 a2 a2 a2 d3 a2 e3 e3 a2 a2").slow(8).s("haisong_rs").clip(1).haisongstyle(0.5).mul(gain(0.43)),
    s("x x x x").velocity("1 0.78 0.78 0.78").s("tr909_bd").mul(gain(0.55)),
    s("x ~@7").slow(2).s("chapyai_rs").mul(gain(0.555)),
    note("a4 ~@3").s("thaigong").khongstyle(0.5).room(0.15).mul(gain(1.1)).filterHaps((h) => h.whole.begin < 1) /* first bar of the section only */
  )],
  [1, stack( // ending
    note("[a4,e5,a5] ~@3").s("khaen").clip(1).khaenstyle(0.5).room(0.3).size(1).mul(gain(0.329)),
    note("a4 ~@3").s("ponglang").ponglangstyle(0.5).room(0.1).mul(gain(0.601)),
    note("a2 ~@3").s("haisong_rs").clip(1).haisongstyle(0.5).mul(gain(0.43))
  )],
)

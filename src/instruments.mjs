// instruments.mjs — the instruments and their roles
//
// Every instrument knows:
//   - its natural range (center): numbers and solfege are placed in this range automatically, no octave math needed
//   - which sound to use: first the rebuilt samples (samples-rebuilt and samples-public: resynthesized from measured
//     parameters, no original recordings), otherwise the pure synths in morlam-synths.js
//   - for percussion, which strokes it has
//   - its default playing habits (style: hammer-ons, slides, grace notes ...)
//
// Rule: only rebuilt or synthesized sounds, never original samples.
//
// Each instrument also has a Thai name (thai). Thai names are optional aliases: แคน.play('1 2 3') works like khaen.play('1 2 3').

export const INSTRUMENTS = {
  // ── melodic (Isan) ──
  khaen: {
    thai: 'แคน', en: 'bamboo free-reed mouth organ', role: 'melody + drone', kind: 'pitched', center: 69, range: [57, 81], // real range of a khaen paet: A3–A5
    sounds: { rebuilt: 'khaen', synth: 'khaen' }, droneSynth: 'khaendrone', droneRebuilt: 'khaen', style: 'khaen', gain: 0.9, clip: 1,
    tip: 'plays melody while holding drone pipes; khaen.drone() plays the drone of the current lai',
  },
  phin: {
    thai: 'พิณ', en: 'three-string plucked lute', role: 'lead, riffs', kind: 'pitched', center: 69, range: [52, 88],
    sounds: { rebuilt: 'phin_rs', synth: 'phin' }, variants: 3, style: 'phin', gain: 1,
    tip: 'open strings (the home note 1 and the fifth below it) are often a drone; phin.drone() plucks the open strings',
  },
  phinelec: {
    thai: 'พิณไฟฟ้า', en: 'electric phin', role: 'lead in modern morlam sing', kind: 'pitched', center: 69, range: [52, 88],
    sounds: { rebuilt: 'phinelec_rs', synth: 'phinelec' }, style: 'phin', gain: 0.9,
  },
  ponglang: {
    thai: 'โปงลาง', en: 'hanging log xylophone', role: 'main melody (16th notes)', kind: 'pitched', center: 69, range: [52, 85],
    sounds: { rebuilt: 'ponglang', synth: 'ponglang' }, gain: 0.9,
  },
  wot: {
    thai: 'โหวด', en: 'circular panpipe', role: 'high ornaments', kind: 'pitched', center: 74, range: [67, 88],
    sounds: { rebuilt: 'wot', synth: 'wot' }, style: 'wot', gain: 0.8, clip: 1,
  },
  so: {
    thai: 'ซอ', en: 'two-string bowed fiddle', role: 'long notes, answering the singer', kind: 'pitched', center: 64, range: [55, 81],
    sounds: { rebuilt: 'so_rs', synth: 'so' }, style: 'so', gain: 0.9, clip: 1,
  },
  haisong: {
    thai: 'ไหซอง', en: 'clay jar bass', role: 'bass, fast repeated plucks', kind: 'pitched', center: 45, range: [38, 55],
    sounds: { rebuilt: 'haisong_rs', synth: 'haisong' }, gain: 1, clip: 1, // rebuilt from 5 real jar pitches (D2–G3); playing in playing.mjs
    tip: 'a long note is re-plucked fast, like the real player does; .avoid(\'roll\') plays single plucks',
  },
  ranat: {
    thai: 'ระนาด', en: 'Thai xylophone (ranat ek)', role: 'fast melody, octaves in both hands', kind: 'pitched', center: 69, range: [54, 78], gain: 0.85,
    tip: 'central Thai xylophone, also used in temple-fair and molam bands; plays octaves by default and rolls long notes',
  },
  khong: {
    thai: 'ฆ้อง', en: 'gong', role: 'marks sections', kind: 'pitched', center: 64, range: [55, 76],
    sounds: { synth: 'khong' }, gain: 0.8,
  },
  // ── techno melodic ──
  bass: {
    thai: 'เบส', en: 'techno bass (synth)', role: 'bass', kind: 'pitched', center: 40, range: [28, 55],
    sounds: { synth: 'mbass' }, orbit: 2, gain: 0.9,
  },
  acid: {
    thai: 'แอซิด', en: '303-style acid bass (synth)', role: 'bass riffs', kind: 'pitched', center: 45, range: [28, 64],
    sounds: { synth: 'macid' }, orbit: 2, gain: 0.7,
  },
  pad: {
    thai: 'แพด', en: 'pad (synth)', role: 'atmosphere', kind: 'pitched', center: 64, range: [48, 84],
    sounds: { synth: 'mpad' }, orbit: 2, gain: 0.5,
  },
  organ: {
    thai: 'ออร์แกน', en: 'electric organ of modern morlam bands', role: 'chords, riffs, melody', kind: 'pitched', center: 64, range: [41, 84],
    sounds: { rebuilt: 'organ', synth: 'mpad' }, covers: [41, 84], gain: 0.8, clip: 0.95, attack: 0.008, release: 0.08,
    tip: 'drawbar-like electone voice; it is polyphonic, so chords like [1,3,5] work',
  },

  // ── electronic palette ── (orbit 2 = the synth bus that kick.duck() ducks)
  lead: {
    en: 'bright distorted lead with a slow pitch drift', role: 'lead, made for .glitch()', kind: 'pitched', center: 72, range: [45, 96],
    sounds: { rebuilt: 'lead', synth: 'mlead' }, clip: 1, attack: 0.004, release: 0.04, orbit: 2,
    tip: "try lead.play('1 3 5 4').glitch(.6)",
  },
  fuzz: {
    en: 'hard digital lead, narrow and very bright', role: 'chopped leads', kind: 'pitched', center: 67, range: [45, 96],
    sounds: { rebuilt: 'fuzz', synth: 'mfuzz' }, clip: 1, attack: 0.003, release: 0.03, orbit: 2,
  },
  lofi: {
    en: 'worn, gritty sampler synth', role: 'chords, hooks', kind: 'pitched', center: 64, range: [40, 91],
    sounds: { rebuilt: 'lofi', synth: 'mlofi' }, clip: 1, release: 0.12, orbit: 2,
  },
  supersaw: { en: 'seven detuned saws, wide', role: 'big chords, leads', kind: 'pitched', center: 64, range: [36, 96], sounds: { synth: 'msupersaw' }, orbit: 2, tip: 'shape it with .detune() .unison() .lpf()' },
  pluck: { en: 'short filtered saw', role: 'arpeggios', kind: 'pitched', center: 67, range: [36, 96], sounds: { synth: 'mpluck' }, orbit: 2, tip: "arpeggio: pluck.play('[1,3,5] _ _ _').arp('0 1 2 1 0 1 2 1')" },
  bell: { en: 'glassy FM bell', role: 'high melodies', kind: 'pitched', center: 79, range: [48, 103], sounds: { synth: 'mbell' }, orbit: 2 },
  chip: { en: '8-bit pulse', role: 'hooks, fast arpeggios', kind: 'pitched', center: 72, range: [36, 100], sounds: { synth: 'mchip' }, orbit: 2 },
  hollow: { en: 'dark hollow square wave', role: 'round hooks and leads', kind: 'pitched', center: 72, range: [36, 100], sounds: { synth: 'mhollow' }, orbit: 2, tip: 'let the notes ring: .clip(2.5)' },
  stab: { en: 'short hard chord hit', role: 'offbeat chords', kind: 'pitched', center: 60, range: [36, 88], sounds: { synth: 'mstab' }, orbit: 2 },
  cosmos: { en: 'steady, slightly trembling space synth', role: 'long singing lines, open chords', kind: 'pitched', center: 72, range: [36, 100], sounds: { synth: 'mcosmos' }, orbit: 2 },
  droplet: { en: 'soft round pluck', role: 'slow patterns under a held line', kind: 'pitched', center: 64, range: [36, 100], sounds: { synth: 'mdroplet' }, orbit: 2, tip: 'let the notes ring: .clip(2)' },
  stars: { en: 'glitter of tiny random notes', role: 'write one long high note where it should sparkle', kind: 'pitched', center: 115, range: [84, 120], sounds: { synth: 'mstars' }, orbit: 2, tip: 'the written note is the middle of the glitter' },
  buzz: { en: 'wide buzzing drone that slowly closes', role: 'low held notes under everything', kind: 'pitched', center: 45, range: [28, 84], sounds: { synth: 'mbuzz' }, orbit: 2 },
  beam: { en: 'steady, bright lead', role: 'carries a tune over a full beat', kind: 'pitched', center: 67, range: [48, 96], sounds: { synth: 'mbeam' }, orbit: 2, tip: 'slides between joined notes: .glide(). Darker: .lpf(2500). Narrower: .spread(.3)' },
  anthem: { en: 'three octaves of wide saws', role: 'the tune of a drop', kind: 'pitched', center: 67, range: [48, 84], sounds: { synth: 'manthem' }, orbit: 2 },
  whistle: { en: 'soft, almost pure high lead', role: 'high riffs', kind: 'pitched', center: 84, range: [60, 103], sounds: { synth: 'mwhistle' }, orbit: 2 },
  toll: { en: 'struck bell with a long tail', role: 'single hits that open a section', kind: 'pitched', center: 82, range: [60, 96], sounds: { synth: 'mtoll' }, orbit: 2, tip: 'together with quake: stack(toll.play(...), quake.play(...))' },
  quake: { en: 'boom that shakes the speakers', role: 'single hits that open a section', kind: 'pitched', center: 28, range: [24, 48], sounds: { synth: 'mquake' }, orbit: 1, tip: 'one hit and a long rest' },
  zap: { en: 'laser that falls onto the note', role: 'fills before a drop', kind: 'pitched', center: 50, range: [36, 84], sounds: { synth: 'mzap' }, orbit: 2 },
  hardkick: { en: 'hardstyle kick whose tail plays the written note', role: 'kick and bass line in one', kind: 'pitched', center: 28, range: [24, 45], sounds: { synth: 'mhardkick' }, orbit: 1 },
  faller: { en: 'noise sweep that closes until the note ends', role: 'after a drop lands', kind: 'pitched', center: 60, range: [0, 127], sounds: { synth: 'mfaller' }, orbit: 1, tip: 'write one long note' },
  strings: { en: '80s string machine', role: 'long chords', kind: 'pitched', center: 67, range: [43, 96], sounds: { synth: 'mstrings' }, orbit: 2 },
  sawbass: { en: 'round analog bass', role: 'running eighth-note bass', kind: 'pitched', center: 40, range: [24, 60], sounds: { synth: 'msawbass' }, orbit: 2 },
  sub808: { en: '808-style long bass', role: 'deep bass, slides under the kick', kind: 'pitched', center: 36, range: [21, 55], sounds: { rebuilt: 'sub808', synth: 'msub808' }, clip: 1, release: 0.04, orbit: 2 },
  reese: { en: 'detuned beating bass', role: 'held dark bass', kind: 'pitched', center: 36, range: [21, 60], sounds: { synth: 'mreese' }, orbit: 2 },
  riser: { en: 'noise sweep that rises until the note ends', role: 'build-ups', kind: 'pitched', center: 60, range: [0, 127], sounds: { synth: 'mriser' }, orbit: 1, tip: "write one long note: riser.play('1 _ _ _  _ _ _ _')" },

  // ── percussion (Isan) ──
  ching: {
    thai: 'ฉิ่ง', en: 'small cymbals', role: 'the pulse', kind: 'drum', gain: 0.9,
    strokes: {
      x: { en: 'chap, damped (strong)', say: ['chap'], rebuilt: 'chap_rs', synth: 'chap', variants: 3 },
      o: { en: 'ching, open ring (light)', say: ['ching'], rebuilt: 'ching_rs', synth: 'ching', variants: 3 },
    },
    tip: 'o = ching (open, light, lifts), x = chap (damped, strong, lands)',
  },
  chapyai: {
    thai: 'ฉาบใหญ่', en: 'big cymbals', role: 'accents, sections', kind: 'drum', gain: 0.7,
    strokes: { x: { en: 'crash', say: ['chae'], rebuilt: 'chapyai_rs', synth: 'chapyai', variants: 3 } },
  },
  krap: {
    thai: 'กรับ', en: 'bamboo clappers', role: 'color', kind: 'drum', gain: 0.7,
    strokes: { x: { en: 'clack', say: ['krap'], rebuilt: 'krap_rs', synth: 'krap', variants: 5 } },
  },
  klong: {
    thai: 'กลอง', en: 'Isan long drum', role: 'main rhythm, fills', kind: 'drum', gain: 0.8,
    strokes: {
      x: { en: 'tum, low open stroke', say: ['tum'], rebuilt: 'klong_hang', synth: 'klong', variants: 4 },
      t: { en: 'pa, slap', say: ['pa'], rebuilt: 'klong_hang_pa', synth: 'klongslap', variants: 4 },
      g: { en: 'ghost, a soft tap between strokes', say: ['ghost'], rebuilt: 'klong_hang_ghost', synth: 'klongslap', variants: 4, soft: 0.6 }, // soft: velocity factor of this stroke
    },
  },
  ramana: {
    thai: 'รำมะนา', en: 'frame drum', role: 'lam phloen and lam tad rhythm', kind: 'drum', gain: 0.8,
    strokes: {
      x: { en: 'tung, open low', say: ['tung'], rebuilt: 'ramana', synth: 'klong', variants: 4 },
      o: { en: 'ting, ringing open mid', say: ['ting'], rebuilt: 'ramana_ting', synth: 'klongslap', variants: 4 },
      t: { en: 'tak, slap', say: ['tak'], rebuilt: 'ramana_tak', synth: 'klongslap', variants: 4 },
    },
  },
  // ── drum machine (synthesized in-house in four kits: .bank('tr909') is the default, 'tr808', 'kit80', 'hard') ──
  kick: {
    thai: 'กลองตุ้ม', en: 'kick drum', role: 'four on the floor', kind: 'drum', gain: 0.95, kits: true,
    strokes: { x: { en: 'kick', say: ['tum'], kit: 'bd', synth: 'klongtum' } },
    tip: 'kick.groove().duck() makes every synth duck under the kick (sidechain)',
  },
  snare: {
    en: 'snare drum', role: 'beats 2 and 4', kind: 'drum', gain: 0.8, kits: true,
    strokes: { x: { en: 'snare', say: ['sn'], kit: 'sd', synth: 'msnare' }, t: { en: 'rim', say: ['rim'], kit: 'rim', synth: 'mrim' } },
  },
  hat: {
    thai: 'ไฮแฮท', en: 'hi-hat', role: 'offbeats', kind: 'drum', gain: 0.6, kits: true,
    strokes: { x: { en: 'closed hat', say: ['ts'], kit: 'hh', synth: 'mhat' }, o: { en: 'open hat', say: ['tss'], kit: 'oh', synth: 'mhatopen' } },
  },
  clap: {
    thai: 'แคลป', en: 'clap', role: 'beats 2 and 4', kind: 'drum', gain: 0.6, kits: true,
    strokes: { x: { en: 'clap', say: ['clap'], kit: 'cp', synth: 'mclap' } },
  },
  tom: {
    en: 'toms', role: 'fills', kind: 'drum', gain: 0.7, kits: true,
    strokes: { x: { en: 'low tom', say: ['low'], kit: 'lt', synth: 'mtomlow' }, o: { en: 'mid tom', say: ['mid'], kit: 'mt', synth: 'mtommid' }, t: { en: 'high tom', say: ['high'], kit: 'ht', synth: 'mtomhigh' } },
  },
  fizz: {
    en: 'wide bright noise', role: 'the top layer of a drop', kind: 'drum', gain: 0.7,
    strokes: { x: { en: 'short', say: ['ts'], synth: 'mfizz' }, o: { en: 'long', say: ['tss'], synth: 'mfizzopen' } },
  },
  crash: {
    en: 'crash cymbal', role: 'section starts', kind: 'drum', gain: 0.6, kits: true,
    strokes: { x: { en: 'crash', say: ['crash'], kit: 'cr', synth: 'mcrash' } },
  },
  impact: {
    en: 'deep boom with noise', role: 'drops, section starts', kind: 'drum', gain: 0.8,
    strokes: { x: { en: 'boom', say: ['boom'], rebuilt: 'impact', synth: 'mimpact' } },
  },
};

// drum kits for .bank(), like Strudel's bank()
export const KITS = ['tr909', 'tr808', 'kit80', 'hard'];

export const INSTRUMENT_NAMES = Object.keys(INSTRUMENTS);

// pitched Isan / Thai instruments: sound and playing always come from the playing standard in playing.mjs (single source)
import { PLAYING } from './playing.mjs';
for (const [name, p] of Object.entries(PLAYING)) {
  const d = INSTRUMENTS[name];
  if (!d || !p.tone) continue;
  d.sounds = { rebuilt: p.tone.rebuilt, synth: p.tone.synth, variants: p.sound?.variants ?? 1 };
  d.gain = p.tone.gain;
  if (p.tone.hold === 'clip') d.clip = 1; else delete d.clip;
  d.style = name;
  d.covers = p.tone.covers;
  d.room = p.tone.room;
  d.roomsize = p.tone.roomsize;
}

// Thai names (optional): แคน → khaen, พิณ → phin … Several English instruments share a Thai word, so only the Isan ones get one.
export const THAI_NAMES = {
  แคน: 'khaen', พิณ: 'phin', พิณไฟฟ้า: 'phinelec', โปงลาง: 'ponglang', โหวด: 'wot', ซอ: 'so', ไหซอง: 'haisong',
  ระนาด: 'ranat', ฆ้อง: 'khong', ฉิ่ง: 'ching', ฉาบใหญ่: 'chapyai', กรับ: 'krap', กลอง: 'klong', รำมะนา: 'ramana', ออร์แกน: 'organ',
};

// Mix level of each instrument (Strudel gain), measured in the studio with test/levels.mjs so that every instrument
// sounds about equally loud on its own (melodic leads around -20 dB RMS, percussion a little lower).
// Change these only after measuring again; the user's .gain() (velocity) works on top of them.
export const LEVELS = {
  khaen: 0.329, phin: 0.96, phinelec: 0.876, ponglang: 0.601, wot: 0.503, so: 0.75, haisong: 0.43, ranat: 0.66, khong: 1.1,
  bass: 1.16, acid: 1.32, pad: 1.25, organ: 0.475,
  ching: 0.48, chapyai: 0.555, krap: 1.05, klong: 0.45, ramana: 0.6,
  kick: { sample: 0.55, synth: 0.661 }, hat: { sample: 1.2, synth: 7.82 }, clap: { sample: 0.9, synth: 17.5 },
  snare: 0.8, tom: 0.33, crash: 0.8, impact: 0.7,
  lead: 0.3, fuzz: 0.3, lofi: 0.23, supersaw: 0.58, pluck: 1.35, bell: 0.55, chip: 1.2, hollow: 1, cosmos: 0.6, droplet: 1, buzz: 1, stars: 0.3, beam: 1.1, anthem: 0.56, whistle: 0.55, toll: 1.1, quake: 0.68, zap: 0.8, hardkick: 0.36, faller: 0.6, fizz: 1.7, stab: 0.6, strings: 0.6,
  sawbass: 1.05, sub808: 0.23, reese: 0.33, riser: 1.8,
};

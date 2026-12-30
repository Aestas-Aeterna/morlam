// lai.mjs — lai (ลาย) modes
//
// Morlam uses a lai name where Strudel uses a scale string. You only need to know which lai a tune is in,
// not what "A:minor:pentatonic" or "G:ritusen" means. (lai(name) is Morlam's scale().)
//
// Pitches are written for a khaen in A (the most common Isan khaen); the key argument moves to another khaen key.
// Sources: the project's theory research (Adler, Khaen for Composers; drkaen; the nongpey blog).
// Drone notes follow drkaen's pipe chart; octaves were worked out by the research thread and marked "estimated".

const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
export const PC_NAMES = ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b'];

// notes: the five pitch classes from the tonic (degree 1) upwards
// drone: MIDI pitches on a khaen in A
export const LAI = {
  yai: {
    thai: 'ลายใหญ่', en: 'the big lai (yao family)', family: 'yao', notes: ['A', 'C', 'D', 'E', 'G'],
    drone: [76, 81], // E5 A5
    mood: 'slow, deep, sad; the most common in Isan, almost every tune in the library uses it',
    strudel: 'A:minor:pentatonic',
  },
  noi: {
    thai: 'ลายน้อย', en: 'the small lai (yao family)', family: 'yao', notes: ['D', 'F', 'G', 'A', 'C'],
    drone: [74, 81], // D5 A5
    mood: 'a fourth above yai, a brighter sadness; common in lam phloen',
    strudel: 'D:minor:pentatonic',
  },
  se: {
    thai: 'ลายเซ', en: 'se (yao family, rare)', family: 'yao', notes: ['E', 'G', 'A', 'B', 'D'],
    drone: [76, 83], // estimated: E5 B5
    mood: 'rarely used; drone is estimated',
    strudel: 'E:minor:pentatonic',
  },
  sutsanaen: {
    thai: 'ลายสุดสะแนน', en: 'sutsanaen (san family)', family: 'san', notes: ['G', 'A', 'C', 'D', 'E'],
    drone: [67, 79], // G4 G5
    mood: 'fast, bright, danceable; called the father of all lai',
    strudel: 'G:ritusen',
  },
  posai: {
    thai: 'ลายโป้ซ้าย', en: 'left thumb (san family)', family: 'san', notes: ['C', 'D', 'F', 'G', 'A'],
    drone: [72, 79], // C5 G5 (C5 is held by the thumb, not a fixed drone)
    mood: 'bright and light',
    strudel: 'C:ritusen',
  },
  soi: {
    thai: 'ลายสร้อย', en: 'necklace (san family)', family: 'san', notes: ['D', 'E', 'G', 'A', 'B'],
    drone: [74, 81], // D5 A5
    mood: 'bright; a sub-mode of the sutsanaen / po sai system',
    strudel: 'D:ritusen',
  },
  // experimental: the {D E F A B} color that keeps appearing in lam phloen scores (research notes, parts 2, 6, 7); not a traditional lai name
  phloen: {
    thai: 'สีลำเพลิน', en: 'another lam phloen color (experimental)', family: 'yao', notes: ['A', 'B', 'D', 'E', 'F'],
    drone: [74, 81],
    mood: 'experimental: derived from lai lam phloen scores, not a traditional lai name',
    strudel: null,
    experimental: true,
  },
};

// one official name per lai (no alternative spellings)
export const LAI_ALIASES = Object.fromEntries(Object.keys(LAI).map((k) => [k, k]));

// khaen key: A is the reference, other keys transpose everything (e.g. lai yai on a G khaen = G minor pentatonic)
export function keyOffset(key) {
  if (key == null) return 0;
  const name = String(key);
  if (!/^[A-G][b#]?$/.test(name) || !(name in PC)) return null;
  let d = PC[name] - PC.A;
  if (d > 6) d -= 12;
  if (d < -6) d += 12;
  return d;
}

export const pcOf = (name) => PC[name];

// build a full lai object: the five pitch classes (transposed), drone MIDI notes, tonic
export function makeLai(name, key) {
  const def = LAI[name];
  const off = keyOffset(key) ?? 0;
  const pcs = def.notes.map((n) => (PC[n] + off + 120) % 12);
  return {
    name, key: key ?? 'A', offset: off, ...def,
    pcs, center: pcs[0],
    droneMidi: def.drone.map((m) => m + off),
    label: `lai ${name}${key && keyOffset(key) ? ` (khaen in ${key})` : ''}`,
  };
}

// degree (from 1; above 5 wraps up an octave, 0 or negative goes down) placed near centerMidi
export function degreeToMidi(lai, degree, centerMidi) {
  const n = lai.pcs.length;
  const d = degree - 1;
  const oct = Math.floor(d / n);
  const idx = ((d % n) + n) % n;
  // put the tonic near centerMidi (-6..+5)
  let base = centerMidi - ((centerMidi - lai.center) % 12 + 12) % 12;
  if (centerMidi - base > 6) base += 12;
  const pc = lai.pcs[idx];
  const above = (pc - lai.center + 12) % 12;
  return base + above + oct * 12;
}

// scale('g:minor'): Western scales for electronic music, written like Strudel's scale names
export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], 'harmonic:minor': [0, 2, 3, 5, 7, 8, 11],
  'major:pentatonic': [0, 2, 4, 7, 9], 'minor:pentatonic': [0, 3, 5, 7, 10],
};
export function makeScale(root, type) {
  const r = PC[root[0].toUpperCase() + root.slice(1)], pcs = SCALES[type].map((x) => (r + x) % 12);
  const low = 60 + ((r + 3) % 12) - 3;       // tonic between A3 and G#4
  return { name: `${root}:${type}`, key: 'A', offset: 0, notes: pcs.map((p) => PC_NAMES[p]), pcs, center: r, droneMidi: [low, low + 7],
    en: `${root} ${type.replace(':', ' ')} scale`, strudel: `${root}:${type}`, label: `scale ${root}:${type}` };
}

// The small sound kit packed in each page: fewer notes and variants than the real sound pack, at a lower bit rate. For practice in the lesson only.
import fs from 'node:fs'; import path from 'node:path'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
const run = promisify(execFile);
const STRING = ['phin', 'phinelec'].map((p) => [p, [`${p}_rs`, `${p}_rs_f`, `${p}_rs_p`, `${p}_slide`, `${p}_hammer`, `${p}_bend`]]);
export const FAMILY = { ...Object.fromEntries(STRING), so: ['so_rs', 'so_legato', 'so_slide'], khaen: ['khaen', 'khaen_drone'], ponglang: ['ponglang'], wot: ['wot'], haisong: ['haisong_rs'], klong: ['klong_hang', 'klong_hang_pa', 'klong_hang_ghost'], ramana: ['ramana', 'ramana_ting', 'ramana_tak'], ching: ['ching_rs', 'chap_rs'], krap: ['krap_rs'], chapyai: ['chapyai_rs'], khong: ['thaigong'], sub808: ['sub808'], fuzz: ['fuzz'], lead: ['lead'], impact: ['impact'], ranat: ['ranat'], organ: ['organ'], lofi: ['lofi'], space: ['space_room', 'space_warehouse'], kit: null };   // space: the reflections used by .indoor() and .outdoor()
const PARTS = { '0-trunk': 'phin phinelec so khaen ponglang wot ranat khong haisong klong ramana ching krap chapyai sub808 fuzz lead lofi organ impact space kit', '1-morlam': 'phin so khaen ponglang wot haisong klong ramana ching krap chapyai space kit', '2-techno': 'khaen klong ramana ching krap sub808 fuzz lead impact space kit', '3-fusion': 'phin phinelec so khaen ponglang wot haisong klong ramana ching krap khong sub808 lead impact space kit' };
const KEEP = new Set(['a3', 'b3', 'c4', 'd4', 'e4', 'gb4', 'g4', 'a4', 'b4', 'c5', 'd5', 'e5', 'g5', 'a5', 'c6', 'd6']);
export async function kit(part, ML, cache) {
  const all = JSON.parse(fs.readFileSync(path.join(ML, 'sounds/strudel.json'), 'utf8')); fs.mkdirSync(cache, { recursive: true });
  const out = {}, jobs = [];
  const add = (name, pitched) => {
    const v = all[name]; if (!v) throw new Error('no sound ' + name);
    const one = (f, put) => jobs.push(async () => {
      if (name.startsWith('space_')) { const c = path.join(cache, name + '.flac'); const src = path.join(ML, 'sounds', f); if (!fs.existsSync(c) || fs.statSync(c).mtimeMs < fs.statSync(src).mtimeMs) await run('ffmpeg', ['-v', 'error', '-y', '-i', src, c]); put('data:audio/flac;base64,' + fs.readFileSync(c).toString('base64')); return; }   // exact length and both sides: the level depends on them
      const c = path.join(cache, f.replace(/[\\/]/g, '__')); if (!fs.existsSync(c)) { await run('ffmpeg', ['-v', 'error', '-y', '-i', path.join(ML, 'sounds', f), '-ac', '1', '-c:a', 'libopus', '-b:a', '48k', c]); }
      put('data:audio/ogg;base64,' + fs.readFileSync(c).toString('base64'));
    });
    if (typeof v === 'string' || Array.isArray(v)) { const a = [].concat(v); out[name] = []; a.forEach((f, i) => one(f, (d) => { out[name][i] = d; })); return; }
    out[name] = {}; const low = !Object.keys(v).some((k) => KEEP.has(k) && k !== 'a3');
    for (const [n, fs2] of Object.entries(v)) { if (!low && !['haisong_rs', 'fuzz', 'lead'].includes(name) && !KEEP.has(n)) continue; const a = [].concat(fs2).slice(0, name.endsWith('_rs') ? 2 : 1); out[name][n] = []; a.forEach((f, i) => one(f, (d) => { out[name][n][i] = d; })); }
  };
  for (const fam of PARTS[part].split(' ')) for (const s of FAMILY[fam] ?? Object.keys(all).filter((k) => /^(tr909|tr808|hard|kit80)_/.test(k))) add(s);
  await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.shift()(); }));
  return out;
}

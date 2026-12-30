// diffsinger.js — 在瀏覽器裡跑 DiffSinger 歌聲合成（onnxruntime-web）。Morlam 的聲音是 LEONA（舊格式，fmt 'old'）；新格式（CHiAKi 那種）也還能讀
// 流程：音符＋音素 → 時長模型 → 音高模型 →（新格式才有）氣音/張力模型 → 聲學模型(mel) → 聲碼器(波形)
// 聲庫授權：Vocal: LEONA -Ubasti- AI for DiffSinger (beta v0.0.1b) by Lotte V, CC BY 4.0. Vocoder meowcoder, CC BY-NC-SA 4.0. Files used unmodified.
// 聲庫不附在 App 裡、不能重新上傳：使用者自己從作者的頁面下載原檔（見 morlam-desktop/main.js 的 VOICE 和 CREDITS.md）
// 本檔程式碼：AGPL-3.0-or-later
// (Morlam studio copy: render() also returns phs and phDur, so the app can line each vowel up with its beat)
(function (root) {
  const SR = 44100, HOP = 512, FPS = SR / HOP;
  const VOW = new Set('aa ae ah ao aw ax ay eh er ey ih iy ow oy uh uw'.split(' '));
  const FILES = ['linguistic-dur.onnx', 'dur.onnx', 'linguistic-pitch.onnx', 'pitch.onnx', 'linguistic-variance.onnx', 'variance.onnx', 'acoustic.onnx', 'vocoder.onnx'];
  const st = { ready: false, sess: {}, emb: {}, PH: null, LANG: null, old: false };
  // LEONA -Ubasti- (Lotte V) 是舊格式：音素是 phonemes.txt 的行號、沒有語言編號、沒有氣音張力模型、擴散用 speedup。
  // 檔案照原樣用（不改、不轉檔），App 把 zip 裡的路徑對到這裡的檔名（見 voice.md 輪 leona-app-1）
  const FILES_OLD = ['linguistic-dur.onnx', 'dur.onnx', 'linguistic-pitch.onnx', 'pitch.onnx', 'acoustic.onnx', 'vocoder.onnx'];
  const MAP_OLD = { ax: 'ah', dx: 'd' };   // LEONA 的英文音素表沒有 ax、dx

  // fmt: 'chiaki'（預設）或 'old'（LEONA）。old 要的檔：phonemes.txt、dur.emb、acoustic.emb 和 FILES_OLD
  async function load(getFile, onProgress = () => {}, skip = [], fmt = 'chiaki') {
    st.old = fmt === 'old';
    if (st.old) {
      st.PH = {}; new TextDecoder().decode(await getFile('phonemes.txt')).split(/\r?\n/).forEach((l, i) => { if (l.trim() && !(l.trim() in st.PH)) st.PH[l.trim()] = i; });
      st.LANG = null;
      for (const k of ['dur', 'acoustic']) st.emb[k] = new Float32Array(await getFile(k + '.emb'));
    } else {
      st.PH = JSON.parse(new TextDecoder().decode(await getFile('phonemes.json')));
      st.LANG = JSON.parse(new TextDecoder().decode(await getFile('languages.json')));
      for (const k of ['dur', 'pitch', 'variance', 'acoustic']) st.emb[k] = new Float32Array(await getFile(k + '.emb'));
    }
    const list = st.old ? FILES_OLD : FILES;   // 最佳化用 'all'；載入失敗才退回 'basic'（舊版 onnxruntime-web 1.20 跑 LEONA 用 'all' 會 memory access out of bounds，App 的 1.31 不會）
    let i = 0;
    for (const f of list) {
      if (skip.includes(f)) continue;
      onProgress('model', f, i++ / list.length);
      const buf = await getFile(f);
      const key = f.replace('.onnx', '');
      try { st.sess[key] = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); }
      catch (e) { st.sess[key] = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'basic' }); }
    }
    st.ready = true;
    onProgress('ready');
  }

  const T = {
    i64: (arr, shape) => new ort.Tensor('int64', BigInt64Array.from(arr, (v) => BigInt(Math.round(v))), shape),
    f32: (arr, shape) => new ort.Tensor('float32', Float32Array.from(arr), shape),
    bool: (n, shape) => new ort.Tensor('bool', new Uint8Array(n).fill(1), shape),
    scalarI: (v) => new ort.Tensor('int64', BigInt64Array.from([BigInt(v)]), []),
    scalarF: (v) => new ort.Tensor('float32', Float32Array.from([v]), []),
  };
  const tile = (e, n) => { const o = new Float32Array(e.length * n); for (let i = 0; i < n; i++) o.set(e, i * e.length); return new ort.Tensor('float32', o, [1, n, e.length]); };
  const P = (p) => (st.old ? MAP_OLD[p] ?? p : p === 'hh' ? 'hh' : 'en/' + p);
  const toFrames = (secs) => { let acc = 0, prev = 0; return secs.map((s) => { acc += s; const f = Math.round(acc * FPS); const d = f - prev; prev = f; return d; }); };

  // notes: [{ ph: ['b','y','uw'] | null(休止) | '-'(連音), midi, dur(秒) }]
  // 回傳 { audio: Float32Array(44.1k), lead: 第一個母音在音檔中的秒數 }
  async function render(notes, opt = {}) {
    if (!st.ready) throw new Error('DiffSinger 尚未載入');
    const tm = {}; let tq = performance.now(); const lap = (k) => { const n = performance.now(); tm[k] = Math.round(n - tq); tq = n; };
    const steps = opt.steps ?? 10, lead = opt.lead ?? 0.4, gender = opt.gender ?? 0;
    const phs = ['SP'], words = [];
    let curN = 1, curDur = lead;
    const noteList = [{ midi: null, dur: lead }], wordMidi = [];
    for (const n of notes) {
      if (n.ph === '-') { curDur += n.dur; noteList.push({ midi: n.midi, dur: n.dur }); continue; }
      if (!n.ph || !n.ph.length || n.ph === 'AP') { words.push([curN, curDur]); phs.push(n.ph === 'AP' ? 'AP' : 'SP'); curN = 1; curDur = n.dur; noteList.push({ midi: null, dur: n.dur }); wordMidi.push(null); continue; }
      let k = n.ph.findIndex((p) => VOW.has(p));
      if (k < 0) k = n.ph.length - 1;
      for (const p of n.ph.slice(0, k)) { phs.push(P(p)); curN++; }
      words.push([curN, curDur]);
      for (const p of n.ph.slice(k)) phs.push(P(p));
      curN = n.ph.length - k; curDur = n.dur; noteList.push({ midi: n.midi, dur: n.dur }); wordMidi.push(n.midi);
    }
    words.push([curN, curDur]); phs.push('SP'); words.push([1, 0.4]); noteList.push({ midi: null, dur: 0.4 });
    const wdur = toFrames(words.map((w) => w[1]));
    const N = phs.length;
    const tok = T.i64(phs.map((p) => st.PH[p] ?? st.PH.SP), [1, N]);
    const lang = st.old ? null : T.i64(phs.map((p) => (p.includes('/') ? st.LANG.en : 0)), [1, N]);
    const L = st.old ? {} : { languages: lang };   // 舊格式的模型沒有 languages 這個輸入
    const firstMidi = wordMidi.find((m) => m != null) ?? 60;
    const wm = [null, ...wordMidi, null, null];
    const phMidi = [];
    words.forEach(([n], wi) => { const m = wm[wi] ?? firstMidi; for (let j = 0; j < n; j++) phMidi.push(m); });
    // 1) 時長
    let r = await st.sess['linguistic-dur'].run({ tokens: tok, ...L, word_div: T.i64(words.map((w) => w[0]), [1, words.length]), word_dur: T.i64(wdur, [1, words.length]) });
    const pd = (await st.sess.dur.run({ encoder_out: r.encoder_out, x_masks: r.x_masks, ph_midi: T.i64(phMidi, [1, N]), spk_embed: tile(st.emb.dur, N) })).ph_dur_pred.data;
    const phDur = [];
    let i = 0;
    words.forEach(([n], wi) => {
      const seg = Array.from(pd.slice(i, i + n), (v) => Math.max(v, 1e-3)); const s = seg.reduce((a, b) => a + b, 0);
      let acc = 0, prev = 0;
      for (const v of seg) { acc += (v / s) * wdur[wi]; const f = Math.round(acc); phDur.push(f - prev); prev = f; }
      i += n;
    });
    // final consonants before a rest that are too short are sung into the rest (as singers do), borrowing at most half
    // the rest's silence; the vowel's start and length do not change (same rule as ds_core.py CODA_MIN)
    // trial (dense-1, off unless opt.dense === true): in each word (a vowel up to the next vowel) a vowel shorter than
    // VMIN takes time from the consonants after it (each keeps CMIN); the word's length does not change, so no vowel
    // moves. Same as ds_core.py vowel_floor.
    if (opt.dense === true) {
      const VMIN = { ih: .04, ah: .04, ax: .04, uh: .04, ay: .07, aw: .07, oy: .07, ey: .07, ow: .07 }, CM = Math.ceil(.02 * FPS);
      const st1 = [0]; words.forEach(([n]) => st1.push(st1[st1.length - 1] + n));
      const b0 = (q) => phs[q].split('/').pop();
      for (let j = 0; j < words.length; j++) {
        const a = st1[j], b = st1[j + 1];
        if (a >= phs.length || !VOW.has(b0(a))) continue;
        const want = Math.ceil((VMIN[b0(a)] ?? .055) * FPS) - phDur[a];
        if (want <= 0) continue;
        const cons = []; for (let q = a + 1; q < b; q++) if (!VOW.has(b0(q)) && phs[q] !== 'SP' && phs[q] !== 'AP') cons.push(q);
        const spare = cons.map((q) => Math.max(0, phDur[q] - CM)), tot = spare.reduce((x, y) => x + y, 0);
        if (tot <= 0) continue;
        const take = Math.min(want, tot); let got = 0;
        cons.forEach((q, k) => { const x = Math.floor(take * spare[k] / tot); phDur[q] -= x; got += x; });
        for (const q of cons) { if (got >= take) break; if (phDur[q] > CM) { phDur[q]--; got++; } }
        phDur[a] += got;
      }
    }
    // final consonants before a rest are sung into the rest (as singers do): each one is brought up to its CODA_MIN,
    // taking time only from the rest (at most half of it); the vowel's start and length do not change.
    // Same rule and numbers as ds_core.py coda_into_rest (sources in knowledge/voice.md).
    const CODA_MIN = { p: .086, t: .086, k: .086, b: .068, d: .068, g: .068, ch: .098, jh: .098, m: .098, n: .084, ng: .133, l: .112, r: .112,
      f: .14, th: .126, s: .147, sh: .147, z: .105, zh: .105, v: .084, dh: .07 };
    // opt.coda === true: the trial above (per consonant). Otherwise, until the author chooses, the 0.6.12 rule that shipped:
    // the whole ending at least 0.12 s, shared in the model's proportions (ds_core.py MORLAM_CODA=2)
    if (opt.coda !== false) {
      const st0 = [0]; words.forEach(([n]) => st0.push(st0[st0.length - 1] + n));
      const base = (q) => phs[q].split('/').pop(), isRest = (j) => phs[st0[j]] === 'SP' || phs[st0[j]] === 'AP';
      for (let j = 1; j < words.length - 1; j++) {
        if (isRest(j) || !isRest(j + 1)) continue;
        let v = -1; for (let q = st0[j]; q < st0[j + 1]; q++) if (VOW.has(base(q))) v = q;   // the last vowel
        if (v < 0) continue;
        const coda = []; for (let q = v + 1; q < st0[j + 1]; q++) coda.push(q);
        if (!coda.length) continue;
        const sp = st0[j + 1], room = Math.floor(0.5 * phDur[sp]), f = coda.length > 1 ? .7 : 1;
        const have = coda.reduce((a, q) => a + phDur[q], 0);
        let need = opt.coda === true
          ? coda.map((q) => Math.ceil(Math.max(0, (CODA_MIN[base(q)] ?? .086) * f * FPS - phDur[q])))
          : coda.map((q) => Math.ceil(Math.max(0, (0.12 * FPS - have) * phDur[q] / Math.max(1, have))));
        const tot = need.reduce((a, b) => a + b, 0);
        if (tot <= 0 || room <= 0) continue;
        if (tot > room) need = need.map((x) => Math.floor(x * room / tot));
        coda.forEach((q, k) => { phDur[q] += need[k]; });
        phDur[sp] -= need.reduce((a, b) => a + b, 0);
      }
    }
    lap('dur');
    const TT = phDur.reduce((a, b) => a + b, 0);
    const phDurT = T.i64(phDur, [1, N]);
    // 2) 音高
    const nfr = toFrames(noteList.map((n) => n.dur));
    nfr[nfr.length - 1] += TT - nfr.reduce((a, b) => a + b, 0);
    const nm = noteList.map((n) => n.midi);
    for (let j = 0; j < nm.length; j++) if (nm[j] == null) nm[j] = j === 0 ? firstMidi : nm[j - 1];
    const base = new Float32Array(TT);
    { let p = 0; nm.forEach((m, j) => { for (let q = 0; q < nfr[j] && p < TT; q++) base[p++] = m; }); }
    r = await st.sess['linguistic-pitch'].run({ tokens: tok, ...L, ph_dur: phDurT });
    const pitch = (await st.sess.pitch.run({ encoder_out: r.encoder_out, ph_dur: phDurT, note_midi: T.f32(nm, [1, nm.length]), note_dur: T.i64(nfr, [1, nfr.length]),
      pitch: new ort.Tensor('float32', base, [1, TT]), expr: T.f32(new Float32Array(TT).fill(1), [1, TT]), retake: T.bool(TT, [1, TT]),
      ...(st.old ? { note_rest: new ort.Tensor('bool', Uint8Array.from(noteList, (n) => (n.midi == null ? 1 : 0)), [1, noteList.length]), speedup: T.scalarI(Math.max(1, Math.floor(1000 / steps))) }
        : { spk_embed: tile(st.emb.pitch, TT), steps: T.scalarI(steps) }) })).pitch_pred;
    lap('pitch');
    // round dense-pitch-2: on short notes (up to 0.3 s) the pitch model often misses the note (up to 1.8 semitones, mostly
    // weak syllables next to a jump). Pull each such note's vowel toward the note: opt.snap of the way (default 0.7, 0 = off),
    // with a sin^0.5 window over the note's first vowel only: most in the middle, less at the edges (a 2-frame vowel still moves
    // about 59%, so short vowels move almost whole); consonants keep the model's pitch.
    // Measured with the same pitch draw both ways: largest miss at 160 bpm 1.2–1.8 → 0.4–0.6 semitones, Whisper the same.
    // Same rule as morlam-voice/render/leona/ds_leona.py snap_short (MORLAM_SNAP=0.7, SNAPMAX 0.3).
    { const k = opt.snap ?? 0.7;
      if (k > 0) {
        const isv = new Uint8Array(TT); let t = 0;
        phs.forEach((p, i) => { if (VOW.has(String(p).split('/').pop())) isv.fill(1, t, Math.min(TT, t + phDur[i])); t += phDur[i]; });
        let p0 = 0;
        noteList.forEach((n, j) => {
          const d = nfr[j];
          if (n.midi != null && n.dur <= 0.3) {
            let a0 = -1, a1 = -1;
            for (let q = p0; q < p0 + d && q < TT; q++) { if (isv[q]) { if (a0 < 0) a0 = q; a1 = q + 1; } else if (a0 >= 0) break; }   // the first vowel only (a note with two vowels keeps the consonant between them as it is)
            if (a0 >= 0 && a1 - a0 >= 2) {
              const seg = Array.from(pitch.data.slice(a0, a1)).sort((x, y) => x - y), L = seg.length;
              const off = n.midi - (L % 2 ? seg[(L - 1) / 2] : (seg[L / 2 - 1] + seg[L / 2]) / 2), m = a1 - a0;
              for (let q = 0; q < m; q++) pitch.data[a0 + q] += k * off * Math.sqrt(Math.sin(Math.PI * (q + 0.5) / m));
            }
          }
          p0 += d;
        });
      }
    }
    // vibrato: notes longer than 0.45 s get it after 0.22 s, fading in. opt.vibmod = depth in semitones (default 0.32, 0 = off),
    // opt.vib = rate in Hz (default 5.4). Pitch only, never timing
    { const depth = opt.vibmod ?? 0.32, rate = opt.vib ?? 5.4;
      if (depth > 0) { let p = 0; noteList.forEach((n, j) => { const d = nfr[j];
        if (n.midi != null && d / FPS > 0.45) for (let q = 0; q < d && p + q < TT; q++) { const tt = q / FPS; pitch.data[p + q] += depth * Math.min(1, Math.max(0, (tt - 0.22) / 0.35)) * Math.sin(2 * Math.PI * rate * tt); }
        p += d; }); } }
    // 3) 氣音、張力（舊格式沒有這一步，聲學模型也不吃這兩個）
    let v = null;
    if (!st.old) {
      r = await st.sess['linguistic-variance'].run({ tokens: tok, languages: lang, ph_dur: phDurT });
      const zeros = () => new ort.Tensor('float32', new Float32Array(TT), [1, TT]);
      v = await st.sess.variance.run({ encoder_out: r.encoder_out, ph_dur: phDurT, pitch, breathiness: zeros(), tension: zeros(), retake: T.bool(TT * 2, [1, TT, 2]), spk_embed: tile(st.emb.variance, TT), steps: T.scalarI(steps) });
    }
    lap('variance');
    // 4) 聲學模型
    const f0 = new ort.Tensor('float32', Float32Array.from(pitch.data, (m) => 440 * Math.pow(2, (m - 69) / 12)), [1, TT]);
    const mel = (await st.sess.acoustic.run({ tokens: tok, ...L, durations: phDurT, f0, ...(v ? { tension: v.tension_pred, breathiness: v.breathiness_pred } : {}),
      gender: T.f32(new Float32Array(TT).fill(gender), [1, TT]), velocity: T.f32(new Float32Array(TT).fill(1), [1, TT]), spk_embed: tile(st.emb.acoustic, TT),
      ...(st.old ? { depth: T.scalarI(400), speedup: T.scalarI(Math.max(1, Math.floor(400 / steps))) } : { depth: T.scalarF(0.3), steps: T.scalarI(steps) }) })).mel;
    lap('acoustic');
    if (opt.returnMel) return { mel: mel.data, f0: f0.data, T: TT, lead, sr: SR, timing: tm, phs, phDur };
    // 5) 聲碼器
    // 聲碼器最慢：可以交給 opt.vocode（例如多個 Web Worker 分段平行）
    const y = opt.vocode ? await opt.vocode(mel.data, f0.data, TT) : (await st.sess.vocoder.run({ mel, f0 })).waveform.data;
    lap('vocoder');
    let pk = 1e-9; for (const s of y) pk = Math.max(pk, Math.abs(s));
    const audio = Float32Array.from(y, (s) => (s / pk) * 0.8);
    return { audio, lead, sr: SR, timing: tm, phs, phDur };
  }

  // ---- 英文字 → ARPAbet 音節（CMU 字典；查不到用簡單規則）----
  let CMU = null;
  async function loadDict(text) {
    CMU = new Map();
    for (const line of text.split('\n')) {
      const sp = line.indexOf(' ');
      if (sp < 0) continue;
      const w = line.slice(0, sp);
      if (w.includes('(')) continue; // 只取第一個發音
      CMU.set(w, line.slice(sp + 1).split('#')[0].trim().split(/\s+/).map((p) => p.replace(/\d/g, '').toLowerCase()));
    }
  }
  const LTS = [['tion', 'sh ah n'], ['igh', 'ay'], ['ough', 'ao'], ['ee', 'iy'], ['ea', 'iy'], ['oo', 'uw'], ['ou', 'aw'], ['ow', 'ow'], ['ai', 'ey'], ['ay', 'ey'], ['oa', 'ow'], ['oi', 'oy'], ['oy', 'oy'], ['au', 'ao'], ['aw', 'ao'], ['ie', 'iy'],
    ['ch', 'ch'], ['sh', 'sh'], ['th', 'th'], ['ph', 'f'], ['wh', 'w'], ['ck', 'k'], ['ng', 'ng'], ['qu', 'k w'], ['a', 'ae'], ['e', 'eh'], ['i', 'ih'], ['o', 'aa'], ['u', 'ah'], ['y', 'iy'],
    ['b', 'b'], ['c', 'k'], ['d', 'd'], ['f', 'f'], ['g', 'g'], ['h', 'hh'], ['j', 'jh'], ['k', 'k'], ['l', 'l'], ['m', 'm'], ['n', 'n'], ['p', 'p'], ['r', 'r'], ['s', 's'], ['t', 't'], ['v', 'v'], ['w', 'w'], ['x', 'k s'], ['z', 'z']];
  function guess(w) {
    const o = []; let s = w.replace(/e$/, '');
    while (s) { const r = LTS.find(([g]) => s.startsWith(g)); if (!r) { s = s.slice(1); continue; } o.push(...r[1].split(' ')); s = s.slice(r[0].length); }
    return o.length ? o : ['ah'];
  }
  function phonesOf(word) {
    const w = word.toLowerCase().replace(/[^a-z']/g, '');
    if (!w) return [];
    return (CMU && CMU.get(w)) || guess(w.replace(/'/g, ''));
  }
  // 依母音切音節：母音之間 1 個子音給下一音節；2 個以上第一個留在本音節；ng 留在本音節
  function syllables(word) {
    const ph = phonesOf(word);
    const vi = ph.map((p, i) => (VOW.has(p) ? i : -1)).filter((i) => i >= 0);
    if (vi.length <= 1) return [ph];
    const out = []; let start = 0;
    vi.forEach((v, j) => {
      let end;
      if (j + 1 < vi.length) {
        const cons = vi[j + 1] - v - 1;
        end = v + 1 + (cons <= 1 ? 0 : 1);
        if (cons >= 1 && ph[v + 1] === 'ng') end = v + 2;
      } else end = ph.length;
      out.push(ph.slice(start, end)); start = end;
    });
    return out;
  }

  const api = { load, render, loadDict, syllables, phonesOf, state: st, FILES, VOW, FPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DiffSinger = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

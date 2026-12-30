// voice.js: sings the lines of sing() with the installed DiffSinger voice, in the background, in the desktop app.
// Contract: morlam-lang/VOICE.md. Each sung line arrives as value.sing on its events; this file renders the whole line
// once (audio exactly `total` seconds, each vowel at lead + the durations before it), keeps it on disk, and registers it
// as the sample 'sung_<key>'. Until a line is ready the previous take of the same line plays, or nothing; music never stops.
// Alignment follows morlam-voice/render/render_line.py.
// The voice is never shipped: `voice install` says where its author shares it and why; `voice import` installs the zip (main.js VOICE).
// This file: AGPL-3.0-or-later.
(function (root) {
  const BASE = location.origin + '/studio/vendor/';
  const ORT = BASE + 'ort/ort.wasm.min.js', DS = BASE + 'diffsinger.js';
  const FILE = (n) => 'morlam-voice://f/' + n;
  // A sung line is kept on disk under its key and the renderer it was sung with: when diffsinger.js or this file
  // changes (how vowels, consonants or breaths are made), every line is sung again instead of reusing an old take.
  let REV = '';
  async function revision() {
    if (REV) return REV;
    let h = 0x811c9dc5;
    for (const u of [DS, location.origin + '/studio/voice.js']) {
      const t = await fetch(u).then((r) => r.text()).catch(() => '');
      for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    }
    return (REV = 'r' + h.toString(16).padStart(8, '0'));
  }
  const CK = (key) => REV + '-' + key;
  const SUNG = (key) => 'morlam-voice://sung/' + CK(key) + '.wav';
  const VOW = new Set('aa ae ah ao aw ax ay eh er ey ih iy ow oy uh uw'.split(' '));
  const SR = 44100, FPS = SR / 512, STEPS = 4, DRAFT_STEPS = 4;   // round steps-2: the author heard no difference between 10, 6 and 4 steps, so 4 (about 2x faster).
  // With DRAFT_STEPS >= STEPS there is no quick take: each line is sung once. Lower DRAFT_STEPS (e.g. 2) to get a quick take back
  const st = { status: 'off', want: new Map(), ready: new Set(), drafted: new Set(), lines: [], lastTake: new Map(), queue: [], busy: 0, inflight: new Set(), failed: new Set(), done: 0, total: 0, workers: null, renderWorker: null, cmu: null };
  let api = null; // { desk, register(name, url), setState(text), out(text, kind) }

  // ── words to phonemes: CMU dictionary, else simple letter rules; split over the syllables the user wrote ──
  function loadDict(text) {
    st.cmu = new Map();
    for (const line of text.split('\n')) {
      const sp = line.indexOf(' '); if (sp < 0) continue;
      const w = line.slice(0, sp).replace(/\(\d+\)$/, ''), pr = line.slice(sp + 1).split('#')[0].trim().split(/\s+/).map((p) => p.replace(/\d/g, '').toLowerCase());
      if (!st.cmu.has(w)) st.cmu.set(w, []);
      st.cmu.get(w).push(pr);   // every pronunciation, in dictionary order
    }
  }
  // with several pronunciations, the one whose vowel count is closest to the syllables the user wrote ("hours" as one
  // syllable is aw r z); same choice as morlam-voice/render/render_line.py word_phones
  // A word's syllables, n of them. Round glide-1: a word that ends in aw (brow, cow, wow) gets a w after it, or LEONA sings
  // brah (Whisper: brow 0/4 → 4/4, cow 0/8 → 6/8). Added after the split, to the word's last syllable only, so no-w stays
  // no + aw w, not no + w aw. Only at the end of a word; ay, oy, ey, ow did not gain, so they stay as they are.
  function wordParts(word, n) {
    const parts = split(wordPhones(word, n), n), last = parts[parts.length - 1];
    if (last && last[last.length - 1] === 'aw') parts[parts.length - 1] = [...last, 'w'];
    return parts;
  }
  function wordPhones(word, n) {
    const w = String(word).toLowerCase().replace(/[^a-z']/g, '');
    if (st.cmu?.has(w)) {
      const prs = st.cmu.get(w); if (!n) return prs[0];
      const nv = (pr) => pr.filter((p) => VOW.has(p)).length;
      return prs.reduce((best, pr) => (Math.abs(nv(pr) - n) < Math.abs(nv(best) - n) ? pr : best), prs[0]);
    }
    const L = { a: 'ae', e: 'eh', i: 'ih', o: 'aa', u: 'ah', y: 'iy' }, C = { c: 'k', q: 'k', x: 'k', j: 'jh' };
    // round letters-1: a doubled consonant letter is one sound (figgy = f ih g iy, not g g), and so are ck, sh, ch, th, ph, ng, wh
    // (review letters-1) also tch, qu = k w, x = k s, h = hh; and the same consonant twice in a row is one (shh, acck)
    const D = { tch: 'ch', ck: 'k', sh: 'sh', ch: 'ch', th: 'th', ph: 'f', ng: 'ng', wh: 'w', qu: 'k w', x: 'k s', h: 'hh' };
    const out = [];
    for (let i = 0; i < w.length;) {
      const g = ['tch', w.slice(i, i + 2), w[i]].find((k) => w.startsWith(k, i) && D[k]);
      const ps = g ? D[g].split(' ') : L[w[i]] ? [L[w[i]]] : /[a-z]/.test(w[i]) ? [C[w[i]] || w[i]] : [];
      const afterH = g === 'h' && w[i - 1] === 'h';   // shh, thhh: the extra h letters are silent
      i += g ? g.length : 1;
      if (afterH) continue;
      for (const p of ps) if (VOW.has(p) || out[out.length - 1] !== p) out.push(p);
    }
    return out.length ? out : ['ah'];
  }
  // one vowel per syllable; one consonant between vowels goes to the next syllable, two or more: the first stays
  function split(ph, n) {
    let vi = ph.map((p, i) => (VOW.has(p) ? i : -1)).filter((i) => i >= 0);
    if (vi.length < n) vi = vi.length ? [...vi, ...Array(n - vi.length).fill(vi[vi.length - 1])] : Array(n).fill(0);
    if (vi.length > n) vi = vi.slice(0, n);
    const out = []; let start = 0;
    for (let j = 0; j < n; j++) {
      const v = vi[j]; let end;
      if (j + 1 < n && vi[j + 1] > v) {
        const cons = vi[j + 1] - v - 1;
        end = v + 1 + (cons <= 1 ? 0 : 1);
        if (cons >= 1 && ph[v + 1] === 'ng') end = v + 2;
      } else if (j + 1 < n) end = v + 1;   // the same vowel again: later syllables sing only the vowel
      else end = ph.length;
      let seg = end > start ? ph.slice(start, end) : [ph[v]];
      if (!seg.some((p) => VOW.has(p))) seg = [...seg, ph[v]];
      out.push(seg); start = Math.max(start, end);
    }
    return out;
  }
  // notes → [{ ph, midi, dur }]: the syllables of one word (same wi; older requests: same word) are split together;
  // { text: '-' } is a slur (the same vowel on a new pitch), kept in place as ph '-'
  function syllables(notes) {
    const res = [];
    for (let i = 0; i < notes.length;) {
      const n = notes[i];
      if (n.text == null) {
        // breath: 'in' = an audible inhale (AP) in the last 0.4 s of the rest, as a singer breathes just before the next phrase
        if (n.breath === 'in' && n.dur > 0.55) res.push({ ph: null, dur: n.dur - 0.4 }, { ph: 'AP', dur: 0.4 });
        else res.push({ ph: n.breath === 'in' ? 'AP' : null, dur: n.dur });
        i++; continue;
      }
      if (n.text === '-') { res.push({ ph: '-', midi: n.midi, dur: n.dur }); i++; continue; }
      const same = (x) => x.text != null && x.text !== '-' && ('wi' in n ? x.wi === n.wi : x.word === n.word);
      let j = i; const idx = [i];
      while (j + 1 < notes.length && (notes[j + 1].text === '-' || same(notes[j + 1]))) { j++; if (notes[j].text !== '-') idx.push(j); }
      const parts = wordParts(n.word, idx.length);
      for (let q = i; q <= j; q++) {
        const g = notes[q];
        res.push(g.text === '-' ? { ph: '-', midi: g.midi, dur: g.dur } : { ph: parts[idx.indexOf(q)], midi: g.midi, dur: g.dur });
      }
      i = j + 1;
    }
    return res;
  }

  // ── workers: DiffSinger (all models but the vocoder) in one, the vocoder split over several ──
  const renderSrc = `importScripts(${JSON.stringify(ORT)}, ${JSON.stringify(DS)});
ort.env.wasm.wasmPaths = ${JSON.stringify(BASE + 'ort/')};
// 2 threads only where SharedArrayBuffer exists and there are at least 6 cores. The desktop app does not turn
// SharedArrayBuffer on yet (main.js would need app.commandLine.appendSwitch('enable-features', 'SharedArrayBuffer')),
// so today this is 1 thread everywhere. Measured in round speed-1 on 4 cores in Chrome: a little faster, not proven in Electron.
// Each take differs a little anyway (the models draw random noise); 2 threads differ no more than two takes on 1 thread.
ort.env.wasm.numThreads = typeof SharedArrayBuffer !== 'undefined' && (navigator.hardwareConcurrency || 1) >= 6 ? 2 : 1;
onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === 'init') {
      // m.fmt: 'old' = LEONA (Lotte V), the old DiffSinger format; 'chiaki' otherwise (decided in start())
      await DiffSinger.load(async (n) => { const r = await fetch(${JSON.stringify(FILE(''))} + n); if (!r.ok) throw new Error('the voice file ' + n + ' is missing (type voice to check the install)'); return r.arrayBuffer(); },
        (k, f, p) => postMessage({ type: 'progress', p }), ['vocoder.onnx'], m.fmt);
      postMessage({ type: 'ready' }); return;
    }
    const r = await DiffSinger.render(m.notes, { ...m.opt, returnMel: true });
    postMessage({ type: 'done', id: m.id, r }, [r.mel.buffer, r.f0.buffer]);
  } catch (err) { postMessage({ type: 'error', id: m.id, msg: String(err && err.message || err) }); }
};`;
  const vocSrc = `importScripts(${JSON.stringify(ORT)});
ort.env.wasm.wasmPaths = ${JSON.stringify(BASE + 'ort/')}; ort.env.wasm.numThreads = 1;
let sess;
onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === 'init') { sess = await ort.InferenceSession.create(await (await fetch(${JSON.stringify(FILE('vocoder.onnx'))})).arrayBuffer(), { executionProviders: ['wasm'] }); postMessage({ type: 'ready' }); return; }
    const r = await sess.run({ mel: new ort.Tensor('float32', m.mel, [1, m.T, 128]), f0: new ort.Tensor('float32', m.f0, [1, m.T]) });
    const y = r.waveform.data; postMessage({ type: 'done', id: m.id, y }, [y.buffer]);
  } catch (err) { postMessage({ type: 'error', id: m.id, msg: String(err && err.message || err) }); }
};`;
  const workerOf = (src) => new Worker(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
  const once = (w, msg, onProgress) => new Promise((ok, bad) => {
    w.onmessage = (e) => { const d = e.data; if (d.type === 'progress') onProgress?.(d.p); else if (d.type === 'ready') ok(); else if (d.type === 'error') bad(new Error(d.msg)); };
    w.onerror = (e) => bad(new Error(e.message || 'the singing worker failed to start'));
    w.postMessage(msg);
  });
  let rid = 0;
  // one call at a time per worker (two lines can be in flight at once, round speed-1).
  // before(): asked when the worker is free; false = skip this call (rejects with SKIP), e.g. the line is no longer wanted.
  const SKIP = 'skipped';
  const call = (w, msg, transfer, before) => {
    const p = (w._q || Promise.resolve()).then(() => new Promise((ok, bad) => {
      if (w.dead) return bad(new Error('the singing worker stopped'));
      if (before && before() === false) return bad(new Error(SKIP));
      const id = ++rid;
      w.onmessage = (e) => { if (e.data.id !== id) return; e.data.type === 'done' ? ok(e.data) : bad(new Error(e.data.msg)); };
      // a worker that dies: this call fails, later calls fail at once, and the next run starts fresh workers
      w.onerror = (e) => { e.preventDefault?.(); w.dead = true; st.status = 'off'; bad(new Error(e.message || 'the singing worker stopped')); };
      w.onmessageerror = () => bad(new Error('the singing worker sent a message that could not be read'));
      w.postMessage({ ...msg, id }, transfer || []);
    }));
    w._q = p.catch(() => {});
    return p;
  };
  async function start() {
    if (st.status === 'ready' || st.status === 'starting') return st.starting;
    st.status = 'starting';
    st.starting = (async () => {
      api.setState('♪ loading the voice…');
      loadDict(await (await fetch(FILE('cmudict.dict'))).text());
      const rw = workerOf(renderSrc);
      // which format: the desktop app says so (voice-status format: 'old' for LEONA); otherwise LEONA is the one with phonemes.txt
      let fmt = (await api.desk?.voiceStatus?.().catch(() => null))?.format;
      if (fmt !== 'old' && fmt !== 'chiaki') fmt = (await fetch(FILE('phonemes.txt')).then((r) => r.ok, () => false)) ? 'old' : 'chiaki';
      await once(rw, { type: 'init', fmt }, (p) => api.setState('♪ loading the voice… ' + Math.round((p || 0) * 100) + '%'));
      const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2));
      const vs = [];
      for (let i = 0; i < n; i++) { const w = workerOf(vocSrc); try { await once(w, { type: 'init' }); vs.push(w); } catch (e) { w.terminate(); if (!vs.length && i === n - 1) throw e; } }
      st.renderWorker = rw; st.workers = vs; st.status = 'ready';
    })().catch((e) => { st.status = 'off'; api.out('✗ the singing voice did not start: ' + e.message, 'err'); throw e; });
    return st.starting;
  }
  async function vocode(mel, f0, T) {
    // chunks overlap by XF frames on each side and are crossfaded, so the joins don't click (review leona-app-1)
    const CH = 96, PAD = 24, XF = 4, HOP = 512, jobs = [];
    for (let a = 0; a < T; a += CH) jobs.push([a, Math.min(T, a + CH)]);
    const out = new Float32Array(T * HOP);
    let next = 0;
    await Promise.all(st.workers.map(async (w) => {
      while (next < jobs.length) {
        const [a, b] = jobs[next++];
        const s0 = Math.max(0, a - PAD), s1 = Math.min(T, b + PAD);
        const m = mel.slice(s0 * 128, s1 * 128), f = f0.slice(s0, s1);
        const { y } = await call(w, { type: 'run', mel: m, f0: f, T: s1 - s0 }, [m.buffer, f.buffer]);
        const u0 = Math.max(0, a - XF), u1 = Math.min(T, b + XF), W = 2 * XF * HOP;
        for (let i = u0 * HOP; i < u1 * HOP; i++) {
          let g = 1;
          if (a > 0 && i < (a + XF) * HOP) g = (i - (a - XF) * HOP) / W;
          if (b < T && i >= (b - XF) * HOP) g = Math.min(g, ((b + XF) * HOP - i) / W);
          out[i] += g * y[i - s0 * HOP];
        }
      }
    }));
    return out;
  }

  // ── trials (knowledge/voice.md, rounds coda-1 and dense-1): all off until the author has listened and said yes ──
  // coda: true = final consonants before a rest by kind (otherwise the 0.6.12 rule); dense: vowels of very short notes
  // at least VMIN, taking time from their consonants; reduce: the final t/d of a fast syllable before a vowel becomes
  // a flap (no t dropping: can't would become can). Same rules as morlam-voice/render/ds_core.py.
  const TRIAL = { coda: undefined, dense: false, reduce: false };
  const VOWELS = new Set('aa ae ah ao aw ax ay eh er ey ih iy ow oy uh uw'.split(' '));
  function reduceFast(sy) {   // a final t/d of a syllable sung shorter than 0.15 s (with its slurs) before a vowel becomes a flap
    const out = sy.map((x) => ({ ...x, ph: Array.isArray(x.ph) ? [...x.ph] : x.ph }));
    for (let i = 0; i < out.length; i++) {
      const ph = out[i].ph;
      if (!Array.isArray(ph) || ph.length < 2) continue;
      let k = i + 1, d = out[i].dur; while (k < out.length && out[k].ph === '-') { d += out[k].dur; k++; }
      if (d >= 0.15 || k >= out.length) continue;
      const nx = out[k].ph; if (!Array.isArray(nx) || !nx.length) continue;
      const last = ph[ph.length - 1];
      if ((last === 't' || last === 'd') && VOWELS.has(ph[ph.length - 2]) && VOWELS.has(nx[0])) out[i].ph = [...ph.slice(0, -1), 'dx'];
    }
    return out;
  }

  // ── one line: render, line the vowels up with the beats, cut to exactly `total` seconds ──
  async function renderLine(sing, steps = STEPS, before) {
    // breath: 'in' on the line: an inhale from lead-0.6 to lead-0.25 s, then room for the first consonants
    const br = sing.breath === 'in' && sing.lead >= 0.6;
    const sy0 = syllables(sing.notes), sy1 = br ? [{ ph: 'AP', dur: 0.35 }, { ph: null, dur: 0.25 }, ...sy0] : sy0;
    const sy = TRIAL.reduce ? reduceFast(sy1) : sy1;
    const lead = br ? sing.lead - 0.6 : sing.lead;
    const notes = sy.map((x) => (x.ph && x.ph !== 'AP' ? { ph: x.ph, midi: x.midi, dur: x.dur } : { ph: x.ph, dur: x.dur }));
    const { r } = await call(st.renderWorker, { type: 'render', notes, opt: { lead, steps, vibmod: sing.vibmod, vib: sing.vib, coda: TRIAL.coda, dense: TRIAL.dense } }, null, before);
    const y = await vocode(r.mel, r.f0, r.T);
    let pk = 1e-9; for (const v of y) pk = Math.max(pk, Math.abs(v));
    // where each syllable's vowel starts in the model, and where it must be
    const t = [0]; for (const d of r.phDur) t.push(t[t.length - 1] + d / FPS);
    const got = [], exp = [];
    let i = 1, acc = lead;
    for (const x of sy) {
      if (x.ph === '-') { /* a slur adds no phoneme */ }
      else if (x.ph === 'AP') i += 1;
      else if (x.ph) { const k = Math.max(0, x.ph.findIndex((p) => VOW.has(p))); got.push(t[i + k]); exp.push(acc); i += x.ph.length; }
      else i += 1;
      acc += x.dur;
    }
    const sh = Math.round((exp.reduce((a, e, j) => a + e - got[j], 0) / Math.max(exp.length, 1)) * SR);
    const total = Math.round(sing.total * SR), audio = new Float32Array(total);
    for (let n = 0; n < total; n++) { const src = n - sh; if (src >= 0 && src < y.length) audio[n] = (y[src] / pk) * 0.8; }
    audio.timing = { expected: exp, model_vowel_start: got.map((g) => g + sh / SR), syllables: sy.filter((x) => x.ph && x.ph !== '-' && x.ph !== 'AP').map((x) => x.ph.join(' ')) };
    return audio;
  }
  function wav(audio) {
    const b = new ArrayBuffer(44 + audio.length * 2), v = new DataView(b);
    const s = (o, x) => { for (let i = 0; i < x.length; i++) v.setUint8(o + i, x.charCodeAt(i)); };
    s(0, 'RIFF'); v.setUint32(4, 36 + audio.length * 2, true); s(8, 'WAVE'); s(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, audio.length * 2, true);
    for (let i = 0; i < audio.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, audio[i])) * 32767, true);
    return new Uint8Array(b);
  }

  // ── the queue ──
  async function ready(key, lineId) {
    const url = SUNG(key);
    await api.register('sung_' + key, url);
    st.ready.add(key); st.lastTake.set(lineId, url);
  }
  // Up to two lines in flight: the next one renders while this one is in the vocoder (round speed-1: 4 lines 224 s → 185 s on 1 thread)
  const INFLIGHT = 2;
  async function kick() {
    if (st.busy >= INFLIGHT || !st.queue.length) return;
    const job = st.queue.shift();
    if (st.ready.has(job.key) || !st.want.has(job.key) || (job.pass === 'draft' && st.drafted.has(job.key))
      || [...st.inflight].some((q) => q.key === job.key && q.pass === job.pass)) return kick();   // a re-run while this line is being sung
    st.busy++; st.inflight.add(job);
    const n = st.lines.indexOf(job.key) + 1, of = st.lines.length;
    // checked again when the render worker is free (a second job waits there): still wanted? Then say which line is singing now
    const go = (text) => () => { if (!st.want.has(job.key) || st.ready.has(job.key)) return false; api.setState(text); return true; };
    try {
      await start();
      kick();   // the next line queues behind this one on the render worker, so this one is rendered first
      if (job.pass === 'draft') {
        const audio = await renderLine(job.sing, DRAFT_STEPS, go(`♪ quick take of line ${n}/${of}: "${job.sing.text}"… (the music keeps playing)`));
        if (st.ready.has(job.key)) return;   // the full take came first
        const url = URL.createObjectURL(new Blob([wav(audio)], { type: 'audio/wav' }));
        await api.register('sung_' + job.key, url);
        st.drafted.add(job.key); st.lastTake.set(job.lineId, url);
      } else {
        const audio = await renderLine(job.sing, STEPS, go(`♪ singing line ${n}/${of}${DRAFT_STEPS < STEPS ? ' in full quality' : ''}: "${job.sing.text}"… (${DRAFT_STEPS < STEPS ? 'a quick take plays meanwhile' : 'the music keeps playing'})`));
        await api.desk.sungPut(CK(job.key), wav(audio));
        await ready(job.key, job.lineId);
      }
      say(job);
    } catch (e) {
      if (e.message === SKIP) return;
      // one more try at the end of the queue (round steps-2: with one take per line there is no second take to fall back on)
      if (!job.retried && st.want.has(job.key)) { st.queue.push({ ...job, retried: true }); api.out('✗ could not sing "' + job.sing.text + '": ' + e.message + ' (trying once more)', 'err'); }
      else { st.failed.add(job.key); api.out('✗ could not sing "' + job.sing.text + '": ' + e.message, 'err'); say(job); }
    } finally { st.busy--; st.inflight.delete(job); kick(); }
  }
  // the status line after a job: lines still to sing (each line once, however often it is queued), and lines that failed
  function say(job) {
    const of = st.lines.length;
    const left = new Set([...st.queue, ...st.inflight].filter((q) => q !== job && st.want.has(q.key) && !st.ready.has(q.key)).map((q) => q.key)).size;
    const done = st.lines.filter((k) => st.ready.has(k)).length, bad = st.lines.filter((k) => st.failed.has(k) && !st.ready.has(k)).length;
    const full = DRAFT_STEPS < STEPS ? ' in full' : '';
    if (left) api.setState(`♪ ${done}/${of} lines sung${full}, ${left} line${left === 1 ? '' : 's'} to go`);
    else if (bad) api.setState(`✗ ${done}/${of} sung lines ready, ${bad} could not be sung (see the message above; Ctrl+Enter tries again)`, true);
    else api.setState(`♪ all ${of} sung line${of === 1 ? '' : 's'} ready`);
  }
  // After each run: every sing() line in the piece. lines: [{ key, sing, lineId }]
  async function update(lines) {
    st.want = new Map(lines.map((l) => [l.key, l]));
    st.failed.clear();   // Ctrl+Enter tries failed lines again
    if (!lines.length) return;
    await revision();
    const todo = [];
    for (const l of lines) {
      if (st.ready.has(l.key)) continue;
      if (await api.desk.sungHas(CK(l.key))) { await ready(l.key, l.lineId); continue; }
      const old = st.lastTake.get(l.lineId);
      if (old) await api.register('sung_' + l.key, old);   // the previous take of this line, until the new one is sung
      todo.push(l);
    }
    if (!todo.length) return;
    const vs = await api.desk.voiceStatus();
    if (vs.missing.length) {
      api.setState('♪ this piece sings ' + todo.length + ' line' + (todo.length === 1 ? '' : 's') + `: type voice install to see how to get the ${vs.name} voice (about ${vs.mb} MB, once)`);
      return;
    }
    st.lines = lines.map((l) => l.key);
    st.queue = [...(DRAFT_STEPS < STEPS ? todo.map((l) => ({ ...l, pass: 'draft' })) : []), ...todo.map((l) => ({ ...l, pass: 'full' }))];
    kick();
  }
  // `voice install`: where to get the voice and why Morlam does not ship it; nothing is downloaded here
  async function guide() {
    const vs = await api.desk.voiceStatus();
    if (!vs.missing.length) { api.out(`♪ the ${vs.name} voice is already installed. ${vs.credit}`, 'dim'); oldNote(vs); return; }
    api.out([
      `♪ the singing voice is ${vs.name}, made by ${vs.author}.`,
      `  You download it yourself from the author's page: ${vs.why}.`,
      `  1. Open its page (type voice page, or copy the address): ${vs.page}`,
      `  2. Read the terms there (license: ${vs.license}) and download ${vs.file} (about ${vs.mb} MB).`,
      `  3. Type voice import. Morlam looks for ${vs.file} in your Downloads folder; if it is somewhere else, type voice import and the file's path.`,
      vs.limits ? `  ${vs.limits}` : '',
    ].filter(Boolean).join('\n'), 'dim');
    oldNote(vs);
  }
  // an earlier version's voice (and the lines it sang) stays on disk until the person removes it
  function oldNote(vs) { if (vs.old) api.out(`  An older voice from an earlier Morlam is still on this computer (${vs.oldMB} MB). Songs now sing with ${vs.name}; type voice remove old to delete it.`, 'dim'); }
  let listening = false;
  async function install(file) {
    const vs = await api.desk.voiceStatus();
    if (!listening) { listening = true; api.desk.onVoiceProgress?.((m) => api.setState(m.stage === 'dictionary' ? '♪ downloading the pronunciation dictionary…' : `♪ unpacking the voice: ${m.mb} / ${m.of} MB`)); }
    const r = await api.desk.voiceImport(file);
    if (!r.ok) { api.out('✗ ' + r.error, 'err'); api.setState('✗ the voice was not installed', true); return false; }
    api.out(`♪ the voice is installed. When you share a song that sings, credit it as "${vs.credit}" (type voice to read the terms). Press Ctrl+Enter to sing.`, 'dim');
    api.setState('♪ voice ready · Ctrl+Enter to sing');
    return true;
  }
  async function terms() { try { return await (await fetch(FILE('terms.txt'))).text(); } catch (e) { return null; } }
  root.MorlamVoice = { init: (a) => (api = a), update, install, guide, terms, state: st, _syllables: syllables, _render: async (sing) => { await start(); const a = await renderLine(sing); return { audio: Array.from(a), timing: a.timing }; } };
})(window);

// The beat grid under each example, used by build.mjs and by the live editor in the page
export function gridMaker(makeLai) {
const T = (s) => globalThis.__T?.(s) ?? s, fam = (k) => { const f = globalThis.__paint?.family(k); return f ? ' ' + f : ''; };   // other languages: see live.js; colours: paint.js
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const NAMES = { kick: '大鼓 kick', snare: '小鼓 snare', clap: '拍手 clap', hat: 'hat', klong: '長鼓 klong', ramana: '扁鼓 ramana', ching: '小鈸 ching', krap: '木板 krap', chapyai: '大鈸 chapyai', phin: 'phin', phinelec: '電 phin', khaen: 'khaen', so: 'so', wot: 'wot', ponglang: 'ponglang', haisong: '低音 haisong', khong: '鑼 khong', sawbass: '低音 sawbass', sub808: '低音 sub808', hollow: '旋律 hollow', strings: '長音 strings', fuzz: '粗糙 fuzz', lead: '旋律 lead', riser: '風聲 riser', crash: '大鈸 crash', voice: '唱 voice' };
const PC = ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b'], SH = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];   // same spelling as the code above the grid
const LAYER = { hardkick: 'white', quake: 'white', toll: 'white', zap: 'white' };   // built from several sounds, some at other pitches: draw the one at the written pitch
function grid(pattern, code, bars, notes) {
  const L = /lai\('(\w+)'(?:,\s*'([^']+)')?\)/.exec(code), lai = /scale\(|['"` ~_][a-g](?:b|#)?\d/.test(code.replace(/lai\([^)]*\)/g, '')) ? null : makeLai(L?.[1] ?? 'yai', L?.[2]);
  const lanes = new Map();
  for (let c = -1; c < bars; c++) for (const h of pattern.queryArc(c, c + 1)) {   // from -1: a sung line starts a little before its beat
    if (!h.hasOnset() || h.value.velocity === 0 || (c < 0 && !h.value.sing)) continue;
    if (h.value.sing && h.value.end == null) {   // a sung line: one box per syllable, with the word in it
      const { notes, bpm } = h.value.sing; let t = h.whole.begin.valueOf() + (h.value.sing.breath === 'in' ? .6 : .25) * bpm / 240; if (!lanes.has('voice')) lanes.set('voice', []);
      for (const q of notes) { const e = t + q.dur * bpm / 240; if (q.midi != null && t > -.001 && t < bars - .001) lanes.get('voice').push({ b: t, e, n: q.midi, word: q.text === '-' ? '' : q.text, vel: 1 }); t = e; }
      continue;
    }
    const v = h.value; if (LAYER[v.inst] && v.s !== LAYER[v.inst]) continue; const k = v.inst ?? String(v.s ?? 'sound').replace(/^m/, ''); if (!lanes.has(k)) lanes.set(k, []);
    lanes.get(k).push({ b: h.whole.begin.valueOf(), e: h.whole.end.valueOf(), n: typeof v.note === 'number' ? Math.round(v.note) : null, st: v.stroke, vel: v.velocity ?? 1 });
  }
  if (!lanes.size) throw new Error('no sound events');
  const clean = new Map(); grid.last = { lanes: clean, lai, bars };   // what was drawn, for ear.mjs
  const site = !!globalThis.__paint, X0 = site ? 146 : 118, W = 860 - X0, names = [], x = (t) => X0 + (t / bars) * W, out = []; let y = 22;
  for (const [k, evs] of lanes) {
    evs.sort((a, b) => a.b - b.b || (a.n ?? 0) - (b.n ?? 0));
    let ps = [...new Set(evs.filter((e) => e.n != null).map((e) => e.n))].sort((a, b) => a - b), pitched = ps.length > 0;
    const m = []; for (const e of evs) { const p = m.findLast((q) => q.n === e.n); if (pitched && p && e.e - e.b < 0.07 && Math.abs(p.e - e.b) < 1e-6 && p.roll !== false) { p.e = e.e; p.roll = true; } else m.push({ ...e }); }   // a roll is one note to the learner
    if (pitched) for (let i = m.length - 1; i >= 0; i--) if (!m[i].roll && m[i].e - m[i].b < 0.045) { const g = m[i]; m.splice(i, 1); const pv = m.find((q) => Math.abs(q.e - g.b) < 1e-6); if (pv && pv.n !== g.n && !m.some((q) => Math.abs(q.b - g.b) < 1e-6)) pv.e = g.e; }   // grace notes are not drawn
    clean.set(k, m);
    if (pitched) ps = [...new Set(m.filter((e) => e.n != null).map((e) => e.n))].sort((a, b) => a - b);
    const chord = pitched && k !== 'voice' && m.some((a, i) => m.slice(i + 1).some((b) => b.n !== a.n && Math.abs(b.b - a.b) < 1e-6 && Math.abs(ps.indexOf(a.n) - ps.indexOf(b.n)) === 1));
    const near = site && pitched && k !== 'voice' ? Math.min(...m.flatMap((a, i) => m.slice(i + 1).filter((b) => b.n !== a.n && b.n != null && a.n != null && b.b < a.e - 1e-6 && a.b < b.e - 1e-6).map((b) => Math.abs(ps.indexOf(a.n) - ps.indexOf(b.n)))), 9) : 9;   // notes that sound together never touch
    const low = Math.min(...ps), pipe = site && pitched && m.some((e) => e.n == null), lift = pipe ? 24 : 15, drone = pipe || site && k === 'khaen' && ps.length > 1 && m.some((e) => e.n === low && e.e - e.b > .7 && m.some((q) => q !== e && q.b < e.e - 1e-6 && q.e > e.b + 1e-6)); const step = site && near < 3 ? 22 / near : chord ? (site ? 22 : 16) : k === 'voice' ? 14 : 9, H = pitched ? Math.max(24, (ps.length - 1) * step + (site ? 26 : 20) + (drone ? lift : 0)) : site ? 28 : 24;
    const full = NAMES[k] ? T(NAMES[k]) : k;
    if (site) names.push(`<text x="0" y="${y + H / 2 + 5}" class="nm${fam(k)}"><tspan class="lo">${full.startsWith('⟦') ? `⟦${NAMES[k]}|⟧` : esc(full.slice(0, full.lastIndexOf(' ') + 1))}</tspan>${esc(k)}</text>`);
    else out.push(`<text x="0" y="${y + H / 2 + 5}" class="nm">${esc(full)}</text>`);
    const sung = site && k === 'voice' ? m.filter((v) => v.word) : [], tight = sung.some((v) => 17 * (x(v.e) - x(v.b) - 7) / (v.word.length * 10.4) < 15); let step2 = 0, last2 = -1;   // words too long for their notes stand below, on two steps
    for (const e of m) {
      const w = pitched || e.st == null ? Math.max((x(Math.min(e.e, bars)) - x(e.b)) - 2, 4) : Math.max(Math.min((x(e.e) - x(e.b)) - 2, 13), 4);
      const soft = e.st && e.st !== 'x', big = e.vel >= 0.95 && e.st, h = pitched ? (site ? 20 : 14) : big ? (site ? 28 : 24) : site ? 17 : 15, under = drone && (e.n == null || !pipe && e.n === low && e.e - e.b > .7);
      const yy = pitched ? y + H - (site ? 23 : 17) - Math.max(0, ps.indexOf(e.n)) * step - (drone && !under ? lift : 0) : y + (H - h) / 2 + (soft ? 0 : 0);
      out.push(`<rect x="${(x(e.b) + 1).toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="${site ? 0 : 2}" class="${soft ? 'o' : 'f'}${fam(k)}${under ? ' dr' : ''}"/>`);
      if (under && w > 70) out.push(`<text x="${(x(e.b) + 5).toFixed(1)}" y="${(yy + 15).toFixed(1)}" class="dg">drone</text>`);
      if (e.word != null && tight) { if (e.word && e.b !== last2 && (last2 = e.b, true)) out.push(`<text x="${(x(e.b) + 4).toFixed(1)}" y="${y + H + 13 + 19 * (step2++ % 2)}" class="wd">${esc(e.word)}</text>`); }
      else if (e.word != null) { const big = site ? Math.max(11, Math.min(17, ...lanes.get('voice').filter((v) => v.word).map((v) => 17 * (x(v.e) - x(v.b) - 7) / (v.word.length * 10.4)))) : 0; if (site ? big >= 11 : w > e.word.length * 6) out.push(`<text x="${(x(e.b) + 4).toFixed(1)}" y="${(yy + (site ? 15 : 11)).toFixed(1)}" class="dg"${big && big < 17 ? ` style="font-size:${big.toFixed(1)}px"` : ''}>${esc(e.word)}</text>`); }
      else if (e.n != null && w > (site ? 16 : 12) && !under && notes !== 'off' && k !== 'riser') { const pc = ((e.n % 12) + 12) % 12, d = lai ? lai.pcs.indexOf(pc) + 1 : 0; out.push(`<text x="${(x(e.b) + 5).toFixed(1)}" y="${(yy + (site ? 15 : 11)).toFixed(1)}" class="dg"${site && !d && w < 27 && /#|b$/.test((/[a-g]#/.test(code) ? SH : PC)[pc].slice(1)) ? ' style="font-size:13px"' : ''}>${d || (/[a-g]#/.test(code) ? SH : PC)[pc]}</text>`); }
    }
    y += H + 8 + (tight ? 34 : 0);
  }
  const lines = []; for (let b = 0; b <= bars * 4; b++) lines.push(`<line x1="${x(b / 4)}" x2="${x(b / 4)}" y1="16" y2="${y}" class="${b % 4 ? 'bt' : 'br'}"/>`);
  if (site) names.push(`<text x="0" y="12" class="ct">${T(bars <= 4 ? '拍' : '小節')}</text>`);
  if (bars <= 4) for (let b = 0; b < bars * 4; b++) lines.push(`<text x="${x(b / 4) + 3}" y="12" class="ct${site && b % 4 === 0 ? ' b1' : ''}">${(b % 4) + 1}</text>`);
  else if (site) for (let b = 0; b < bars; b++) lines.push(`<text x="${x(b) + 3}" y="12" class="ct">${b + 1}</text>`);   // many bars: the bars are counted, not the beats
  return `<div class="gw">${site ? `<div class="gn"><svg viewBox="0 0 ${X0} ${y + 2}" aria-hidden="true">${names.join('')}</svg></div>` : ''}<svg class="grid" viewBox="0 0 864 ${y + 2}" data-x0="${X0}" data-w="${W}" role="img" aria-label="${T('節奏圖')}">${lines.join('')}${out.join('')}<line class="ph" x1="${X0}" x2="${X0}" y1="14" y2="${y}"/></svg></div>`;
}

// a whole song in one thin strip, a line per instrument: where who plays (the site only)
grid.strip = (pattern, bars, named = false) => {
  const rows = new Map(), W = 864, H = 6; for (let c = 0; c < bars; c += 1) for (const h of pattern.queryArc(c, c + 1)) {
    if (!h.hasOnset() || h.value.velocity === 0 || h.value.gain === 0) continue; const k = h.value.inst ?? (h.value.sing || /^sung_/.test(h.value.s) ? 'voice' : String(h.value.s ?? 'sound').replace(/^m/, '')), a = Math.round(h.whole.begin.valueOf() / bars * W), b = Math.min(W, Math.max(a + 2, Math.round(h.whole.end.valueOf() / bars * W) - 1));
    if (!rows.has(k)) rows.set(k, new Map()); const r = rows.get(k); r.set(a, Math.max(r.get(a) ?? 0, b)); }
  let y = 0; const out = []; for (const [k, r] of rows) { const run = []; for (const [a, b] of [...r].sort((p, q) => p[0] - q[0])) { const l = run.at(-1); if (l && a <= l[1]) l[1] = Math.max(l[1], b); else run.push([a, b]); } const d = run.map(([a, b]) => `M${a} ${y}h${b - a}v${H}h${a - b}z`).join(''); out.push(`<path class="${fam(k).trim() || 'i-e'}" d="${d}"/>`); y += H + 3; }
  if (named) { const every = [1, 2, 4, 8, 16, 32].find((n) => bars / n <= 8) ?? 64, ks = [...rows.keys()];   // read by eye while the song plays: who, and in which bar
    return `<div class="gw st by"><div class="sn"><small>${T('小節')}</small>${ks.map((k) => `<code class="${(fam(k).trim() || 'i-e')}">${esc(k)}</code>`).join('')}</div><div class="sb"><div class="bn">${Array.from({ length: Math.ceil(bars / every) }, (_, i) => `<small style="left:${(i * every / bars * 100).toFixed(2)}%">${i * every + 1}</small>`).join('')}</div><svg class="grid" viewBox="0 0 ${W} ${y}" preserveAspectRatio="none" style="height:${ks.length * 20}px" data-x0="0" data-w="${W}" role="img" aria-label="${T('節奏圖')}">${Array.from({ length: Math.ceil(bars / every) }, (_, i) => `<line class="br" x1="${(i * every / bars * W).toFixed(1)}" x2="${(i * every / bars * W).toFixed(1)}" y1="0" y2="${y}"/>`).join('')}${out.join('')}<line class="ph" x1="0" x2="0" y1="0" y2="${y}"/></svg></div></div>`; }
  return `<div class="gw st"><svg class="grid" viewBox="0 0 ${W} ${y}" preserveAspectRatio="none" style="height:${Math.min(84, y * 1.1).toFixed(0)}px" data-x0="0" data-w="${W}" role="img" aria-label="${T('節奏圖')}">${out.join('')}<line class="ph" x1="0" x2="0" y1="0" y2="${y}"/></svg></div>`;
};
return grid;
}

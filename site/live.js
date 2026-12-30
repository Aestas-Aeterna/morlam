// Live editing inside a lesson: the Morlam core, Strudel and a small sound kit are packed in the page and start on the first click.
(() => {
  // Words for the learner are written in Chinese here; a page in another language looks them up through window.__T (the course site does). {0} is filled in.
  const T = (s, ...a) => (window.__T ? window.__T(s, ...a) : s.replace(/\{(\d)\}/g, (_, i) => a[i])), PAGE = () => window.__pageTitle ?? document.title;
  const B = (id) => document.getElementById(id).textContent.trim();
  const unzip = async (id) => new Response(new Blob([Uint8Array.from(atob(B(id)), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const script = (code) => { const s = document.createElement('script'); s.textContent = code; document.head.append(s); };
  let repl, M, K, kit, engine, heardCode = '', stopStrudel, booting, playing = null, limiter = null, routed = null, inited = false;
  const loaded = new Set();
  const boot = () => booting ??= (async () => {
    window.SharedWorker = undefined;   // Strudel then uses its simple clock, which needs no extra file
    script(await unzip('e-strudel')); script(await unzip('e-core'));
    kit = JSON.parse(B('e-kit')); K = window.__morlamCore;
    const audioContext = new AudioContext({ latencyHint: 'playback' }); engine = K.createEngine(globalThis);   // the studio's own engine: long, dense songs without gaps
    const text = await unzip('e-worklets'), blob = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
    for (const url of ['data:text/javascript;charset=utf-8,' + encodeURIComponent(text), blob]) if (await audioContext.audioWorklet.addModule(url).then(() => true, () => false)) { await engine.prepare(audioContext, url); break; }   // from a file only data: works, in some viewers only blob:. Neither: Strudel's own sound processors
    repl = await initStrudel({ audioContext, ...engine.clock(audioContext), editPattern: (p) => engine.share(p, heardCode), onEvalError: (e) => { window.__evalError = e; }, prebake: () => samples(kit, '') });
    engine.install(repl); Function(await unzip('e-synths'))();
    M = K.createMorlam(globalThis, { onPrint() {}, knob: (n, d) => d, setCpm: (cpm) => repl.scheduler.setCps(cpm / 60) });
    stopStrudel = globalThis.hush; Object.assign(globalThis, M, { __guide: guide });
    for (const [n, f] of [['setcpm', M.setcpm], ['setcps', M.setcps], ['setCpm', M.setcpm], ['setCps', M.setcps]]) Object.defineProperty(globalThis, n, { get: () => f, set() {}, configurable: true, enumerable: true });   // Strudel puts its own back at every run; keep Morlam's, which also knows the beats in a bar
    globalThis.m = K.wrapMini(globalThis, globalThis.m);
  })();
  // The page holds the lines sung in the lesson, not a singer. A line it does not hold (new words, or .vib(), .harmony() on a
  // lesson line) plays as a plain tone per syllable, with whatever .gain(), .outdoor() … was written after it.
  let guided = false;
  const guide = (pat) => new Pattern((state) => pat.query(state).flatMap((h) => {
    const v = h.value; if (!v?.sing || kit[v.s]) return [h]; guided = true;
    const { notes, lead, total, bpm, breath } = v.sing, { s, begin, end, sing, lyric, ...rest } = v, tone = (midi) => ({ ...rest, note: midi, s: 'triangle', attack: .005, release: .06, gain: .5 * (v.gain ?? .8) });
    if (end != null) {   // one syllable cut out of the line: find it by its place in the recording
      const at = begin * total - lead; let t = 0, best = null; for (const n of notes) { if (n.midi != null && t - at < .26 && t + n.dur > at + .01 && (best == null || t >= at)) { best ??= n; if (t >= at) { best = n; break; } } t += n.dur; }
      return best ? [h.withValue(() => tone(best.midi))] : [];
    }
    let t = h.whole.begin.valueOf() + (breath === 'in' ? .6 : .25) * bpm / 240; const out = [];
    for (const n of notes) {
      const a = Fraction(t), b = Fraction(t += n.dur * bpm / 240), w = new TimeSpan(a, b), part = n.midi == null ? null : w.intersection(state.span);
      if (part && part.end.gt(part.begin)) out.push(new Hap(w, part, tone(n.midi), h.context));
    }
    return out;
  }));
  const files = (v) => typeof v === 'string' ? [v] : Object.values(v).flatMap(files);
  const missing = (code) => Object.keys(kit).filter((k) => !loaded.has(k) && window.__kitOf(k, code));
  const warm = async (code) => {   // decode what this code needs first, so the first note is not lost
    const need = missing(code), lost = [];
    await Promise.all(need.map(async (k) => { const all = files(kit[k]); try { if (!(await fetch(all[0])).ok) throw 0; } catch { return lost.push(k); } await Promise.all(all.map((u) => loadBuffer(u, getAudioContext()).catch(() => {}))); loaded.add(k); }));
    if (lost.length) throw Object.assign(new Error('not loaded: ' + lost.join(', ')), { net: true });
  };
  const limit = () => {   // hold loud passages under full level, as the studio does
    const ctx = getAudioContext(), g = getSuperdoughAudioController()?.output?.destinationGain; if (!g || g === routed) return;
    if (!limiter) { limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -3; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = .002; limiter.release.value = .12; limiter.connect(ctx.destination); window.__limiter = limiter; }
    g.disconnect(); g.connect(limiter); routed = g;
  };
  let clear = null;   // silences what still rings after a stop; a play that comes sooner does it first
  let want = 0, pending = null;   // the last play that was asked for; a stop, or another play, while the instruments load takes its place
  const stop = () => {
    want++; if (pending) { pending.say(T('已停止。修改程式後，再按播放。')); pending = null; }
    if (!playing) return; stopStrudel(); const f = playing; playing = null; f.say(T('已停止。修改程式後，再按播放。')); f.box.classList.remove('on'); if (f.mine) f.mine.scrollLeft = 0;
    try { const c = getSuperdoughAudioController(), g = c.output.destinationGain, t = getAudioContext().currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .03); clear = () => { clear = null; c.reset(); routed = null; }; setTimeout(() => clear?.(), 45); } catch {}
  };
  const sliders = (f, code) => {
    const now = globalThis.__morlamSliders ??= []; now.length = 0; f.knobs.replaceChildren();
    [...code.replace(/\/\/.*$/gm, '').matchAll(/slider\(\s*([-\d.]+)(?:\s*,\s*([-\d.]+)\s*,\s*([-\d.]+))?/g)].forEach((m, k) => {
      const [v, a, b] = [+m[1], +(m[2] ?? 0), +(m[3] ?? 1)], l = document.createElement('label'), i = Object.assign(document.createElement('input'), { type: 'range', min: a, max: b, step: (b - a) / 200, value: v }), o = document.createElement('span');
      o.textContent = v; now[k] = v; i.addEventListener('input', () => { now[k] = +i.value; o.textContent = +(+i.value).toFixed(2); }); l.append(i, o); f.knobs.append(l);
    });
  };
  // What to tell a beginner, in Chinese, before the exact English message. `sees` reads the code, `ZH` reads the message.
  const WIDE = { '（': '(', '）': ')', '，': ',', '。': '.', '：': ':', '‘': "'", '’': "'", '“': '"', '”': '"', '「': "'", '」': "'", '～': '~', '＋': '+', '＿': '_', '　': '空格' };
  // the keys of a Thai keyboard, back to the letters they stand on
  const KEYS_TH = Object.fromEntries([...'ๆไำพะัีรนยบลฟหกดเ้่าสวงผปแอิืทมใฝ๐ฎฑธํ๊ณฯญฐฆฏโฌ็๋ษศซฉฮฺ์ฒฬฦ๖๗'].map((c, i) => [c, "qwertyuiop[]asdfghjkl;'zxcvbnm,./qertyuiop[sdfghjkl;cvbn,./()"[i]]));
  // an instrument at most two wrong letters away
  const close = (w0) => { const w = w0.toLowerCase(); if (w.length < 3) return ''; const far = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return d[a.length][b.length]; }; let best = '', top = 9; const n = w.length > 4 ? 2.5 : w.length > 3 ? 1.5 : 1.1; for (const k of Object.keys(globalThis)) if (/^[a-z]\w{2,}$/.test(k) && k[0] === w[0] && (typeof globalThis[k]?.hit === 'function' || typeof globalThis[k]?.play === 'function')) { const d = far(w, k), same = [...w].findIndex((c, i) => c !== k[i]), x = d - same / 10; if (d < n && x < top) { top = x; best = k; } } return best; };
  const sees = (code) => {
    for (const [k, l] of code.replace(/`[^`]*`/g, (s) => s.replace(/[^\n]/g, ' ')).split('\n').entries()) {   // the keyboard is still in another language
      const x = l.replace(/\/\/.*/, ''), bare = x.replace(/'[^']*'|"[^"]*"/g, ' '), odd = (r) => (bare.match(r) ?? []).some((w) => !globalThis[w]?.hit && !globalThis[w]?.play && !new RegExp(`(?:^|\\s)${w}\\s*:`).test(bare));
      if (odd(/[\u0e00-\u0e7f]+/g)) return T('{0}：目前是泰文鍵盤。請切換到英文鍵盤再輸入一次，例如 {1}', T('第 {0} 行', k + 1), x.trim().replace(/[\u0e00-\u0e7f]/g, (c) => KEYS_TH[c] ?? c).slice(0, 60));
      if (odd(/[\u3100-\u312f\u4e00-\u9fff]+/g)) return T('{0}：程式中有中文字。請切換到英文輸入法再輸入一次。', T('第 {0} 行', k + 1));
      if (/^\s*(?:\w+\s*:\s*)?(?:hit|play)\s*\(/.test(x)) return T('{0}：前面需要寫出樂器名稱，例如 {1}。', T('第 {0} 行', k + 1), "kick.hit('x')");
    }
    const lines = code.split('\n'), at = (k) => T('第 {0} 行', k + 1);
    for (const [k, l] of lines.entries()) { const m = /\b([a-z]\w*?)(hit|play)\s*\(/.exec(l.replace(/\/\/.*/, '')); if (m && (globalThis[m[1]]?.hit || globalThis[m[1]]?.play)) return T('{0}：{1} 和 {2} 之間需要一個點，例如 {1}.{2}(…)。', at(k), m[1], m[2]); }
    for (const [k, l] of lines.entries()) { const m = /\b([a-z]\w*)\s*[,:;-]\s*(hit|play)\s*\(/.exec(l); if (m) return T('{0}：{1} 和 {2} 之間需要一個點，例如 {1}.{2}(…)。', at(k), m[1], m[2]); }
    for (const [k, l] of lines.entries()) { const m = /\.(hit|play)\s*\[/.exec(l.replace(/\/\/.*/, '')); if (m) return T('{0}：{1} 後面要用 ( )，不用 [ ]。', at(k), m[1]); }
    for (const [k, l] of lines.entries()) { const w = [...l.replace(/\/\/.*/, '')].find((c) => WIDE[c]); if (w) return w === '　' ? T('{0}有一個全形空格，請換成一般空格。切換到英文輸入法，再輸入一次。', at(k)) : T('{0}有一個全形的 {1} ，請換成半形的 {2} 。切換到英文輸入法，再輸入一次。', at(k), w, WIDE[w]); }
    for (const [k, l] of lines.entries()) { const m = /(\w+)\.(hit|play)\s*(['"])([^'"]*)/.exec(l.replace(/\/\/.*/, '')); if (m) return T('{0}：{1} 後面少了一個 ( ，例如 {2}。', at(k), m[2], `${m[1]}.${m[2]}('${m[4]}')`); }
    for (const [k, l] of lines.entries()) { const m = /^\s*(?:\w+\s*:\s*)?([a-z]\w*)\s*\(\s*['"]/.exec(l); if (m && (globalThis[m[1]]?.hit || globalThis[m[1]]?.play)) return T('{0}：{1} 還沒有演奏內容，例如 {2}。', at(k), m[1], DRUMS.test(m[1]) ? `${m[1]}.hit('x')` : `${m[1]}.play('1 2 3')`); }
    for (const [k, l] of lines.entries()) { const x = l.replace(/\/\/.*/, ''); if (/\)\s+(?:\w+\s*:\s*)?[a-z]\w*\.(hit|play)\s*\(/.test(x)) return T('{0}：每種樂器各寫一行，並在前面加上名稱，例如 drum: 。', at(k)); const m = /(\w+)\.(hit|play)\s+([\w~][\w~ ]*)/.exec(x); if (m) return T('{0}：{1} 後面少了一個 ( ，例如 {2}。', at(k), m[2], `${m[1]}.${m[2]}('${m[3].trim()}')`); }
    const open = [];   // the bracket that never closes, skipping what is inside quotes
    for (const [k, l] of lines.entries()) {
      let q = open.tick ?? '';   // words between ` ` may run over many lines
      for (let i = 0; i < l.length; i++) {
        const c = l[i]; if (q) { if (c === q) { q = ''; open.tick = null; } continue; }
        if (c === '/' && l[i + 1] === '/') break;
        if (c === '`') q = open.tick = c; else if (c === "'" || c === '"') q = c; else if ('({['.includes(c)) open.push([c, k]); else if (')}]'.includes(c)) { const o = open.pop(); if (!o) return T('{0}多了一個 {1} ，或是前面少了一個 {2} 。', at(k), c, '({['[')}]'.indexOf(c)]); if ('({['.indexOf(o[0]) !== ')}]'.indexOf(c)) return T('{0}的 {1} 尚未關閉，{2}就出現了 {3} 。', at(o[1]), o[0], at(k), c); }
      }
      if (q && q !== '`') return T('{0}少了一個引號。引號 {1} 必須成對出現。', at(k), q);
    }
    if (open.tick) return T('有一個 ` 沒有關閉。歌詞前後各需要一個。');
    for (const [k, l] of lines.entries()) { const m = /^\s*(?:\w+\s*:\s*)?\w+\.(?:hit|play)\(\s*(['"`])[^'"`]*\1\s*\)\s*([^\s.;,)/+*?\]}-].*)$/.exec(l); if (m) return T('{0}：{1} 寫在括號外，請移到引號中。', at(k), m[2].trim()); }
    if (open.length) { const [c, k] = open.pop(); return T('{0}的 {1} 沒有關閉，少了一個 {2} 。', at(k), c, { '(': ')', '{': '}', '[': ']' }[c]); }
    for (const [k, l] of lines.entries()) {
      let m;
      if ((m = /^\s*(setcpm|lai)\s+([^\s(]\S*)/.exec(l))) return T('{0}：{1} 後面需要括號，例如 {2}。', at(k), m[1], m[1] === 'setcpm' ? 'setcpm(110/4)' : "lai('yai')");
      if ((m = /^\s*(\w+)\s+(hit|play|drone|follow)\s*\(/.exec(l))) return T('{0}：{1} 和 {2} 之間需要一個點，例如 {1}.{2}(…)。', at(k), m[1], m[2]);
      if ((m = /^\s*(\d\w*)\s*:/.exec(l))) return T('{0}：名稱不能以數字開頭。請將 {1} 改成以英文字母開頭。', at(k), m[1]);
      if ((m = /^\s*(?!return\b|function\b)(\w+)\s+(\w+\.\w+\s*\(.*)/.exec(l))) return T('{0}：名稱後面需要冒號，例如 {1}: {2}', at(k), m[1], m[2]);
      if (/\)\s*section\s*\(/.test(l) || (/\)\s*$/.test(l) && /^\s*section\s*\(/.test(lines[k + 1] ?? ''))) return T('{0}：兩個 section( ) 之間需要逗號。', at(k));
      if ((m = /(\w+)\.(hit|play)\(\s*([\dxX~_][\w~ ]*|[a-z]\d?)\s*\)/.exec(l)) && !new RegExp(`\\b(?:const|let|var|function)\\s+${m[3].replace(/\W/g, '.')}\\b`).test(code)) return T('{0}：括號中的音需要加上引號，例如 {1}。', at(k), `${m[1]}.${m[2]}('${m[3].trim()}')`);
      if (/\.(drone|plain|up|down|duck|once)\s*$/.test(l)) return T('{0}：行尾需要加上 ( )。', at(k));
      if (/\.\s*$/.test(l) && !/^\s*\./.test(lines[k + 1] ?? '')) return T('{0}的行尾多了一個點。', at(k));
    }
    const f = /function\s+(\w+)\s*\([^)]*\)\s*\{([^}]*)\}/g; let m; while ((m = f.exec(code))) if (!/\breturn\b/.test(m[2])) return T('函式 {0} 中沒有 return，因此沒有內容可以播放。', m[1]);
    return '';
  };
  // An instrument with nothing to play is silence, not an error, to the language; a beginner needs to hear about it.
  const DRUMS = /^(kick|snare|clap|hat|tom|crash|klong|ramana|ching|krap|chapyai|กลอง|รำมะนา|ฉิ่ง|กรับ|ฉาบ)$/;
  const silent = (code) => {
    let deep = 0; const lines = code.replace(/`[^`]*`/g, (s) => s.replace(/[^\n]/g, '_')).split('\n').map((l) => l.replace(/'[^']*'|"[^"]*"/g, "''").replace(/\/\/.*/, ''));
    for (const [k, l] of lines.entries()) {
      const top = !deep; for (const c of l) deep += '({['.includes(c) ? 1 : ')}]'.includes(c) ? -1 : 0; if (!top || deep || /^\s*[.(]/.test(lines.slice(k + 1).find((x) => x.trim()) ?? '')) continue;
      const m = /^\s*(?:\w+\s*:\s*)?([\p{L}\p{M}\w]+)(?:\.(?:hit|play))?\s*$/u.exec(l), at = T('第 {0} 行', k + 1), y = /^\s*(?:\w+\s*:\s*)?(\w+)\.ply\s*\(\s*['"]/.exec(l); if (y && (globalThis[y[1]]?.hit || globalThis[y[1]]?.play)) return { line: k + 1, plain: T('{0}：把 {1} 改成 {2}。', at, '.ply', DRUMS.test(y[1]) ? '.hit' : '.play') }; if (m && (globalThis[m[1]]?.hit || globalThis[m[1]]?.play)) return { line: k + 1, plain: T('{0}：{1} 還沒有演奏內容，例如 {2}。', at, m[1], DRUMS.test(m[1]) ? `${m[1]}.hit('x')` : `${m[1]}.play('1 2 3')`) };
      if (/^\s*(?:\w+\s*:\s*)?''\s*$/.test(l) && !/[+,(\[:=?]\s*$/.test(lines[k - 1] ?? '') && !/^\s*[+,]/.test(lines[k + 1] ?? '')) return { line: k + 1, plain: T('{0}：前面需要寫出樂器名稱，例如 {1}。', at, "kick.hit('x')") };
      if (/\)\s*\.\s*[a-z]\w*\s*$/i.test(l)) return { line: k + 1, plain: T('{0}：行尾需要加上 ( )。', at) };
    }
  };
  const ZH = [[/two dots in a row/, '這裡有兩個連續的點，只需要一個。'], [/needs a number/, '這個括號中需要數字，不加引號，例如 .gain(.5) 。'], [/a comma is missing before/, '兩段之間少了一個逗號。如果只需要一段，請刪除另一段。'], [/numbers start at 1/, '數字從 1 開始，沒有 0。休止請寫 ~。'], [/Morlam has no "/, '沒有這個名稱的樂器或寫法。所有樂器都列在「聲音速查表」。'], [/is solfege/, '音符請寫數字 1 到 5，或音名 a 到 g。'], [/is not a Morlam name any more/, '這個寫法已經更名，新的寫法見下方說明。'], [/[Cc]hannel ?[Cc]ount/, '找不到喇叭或耳機。請接上裝置，重新整理頁面後再試一次。'], [/has? \d+ syllables? .*melody has|syllables but/, '音節與音的數量不同，每個音節需要一個音。下方列出歌詞的音節切分，可以對照著數。'], [/write the number/, '歌詞中不能使用數字，請寫成英文，例如 two。'], [/is not English; lyrics/, '歌詞中有無法唱出的記號。請只使用英文字母、逗號和句號。'], [/is Chinese/, '程式中不能使用中文字，請以英文命名。'], [/plays notes; write/, '這是旋律樂器，請用 .play( )，不用 .hit( )。'], [/rhythm is empty|there are no notes/, '引號中沒有內容。打擊樂器寫 x，旋律樂器寫 1 2 3。'], [/needs (?:notes|a rhythm) in quotes/, '括號中需要引號，引號中寫演奏內容：打一下寫 x，音寫 1 2 3。'], [/speed of more than 0/, '速度必須大於 0。例如 setcpm(110/4) 是每分鐘 110 拍。'], [/far too loud/, '音量過大。1 是一般音量，可以試試 .gain(.5)。'], [/needs a number above 0/, '這裡的數字必須大於 0。'], [/is percussion/, '這是打擊樂器，請用 .hit( )，不用 .play( )。'], [/for a rest|is not a stroke|\.hit\(\): .*Strudel mark/, '引號中有無法辨識的記號。休止寫 ~ ，打一下寫 x 。'], [/is not something Morlam knows/, '有一個字無法辨識。請檢查拼字和大小寫。'], [/is not an action|is not a function|has no "\./, '點後面的字無法辨識，請檢查拼字。'], [/There is no lai/, '沒有這個 lai。最常用的是 yai 和 sutsanaen。'], [/is not a note|has "/, '引號中有無法辨識的記號。旋律樂器使用 1 2 3 4 5、~ 和 _ 。'], [/not defined/, '這個名稱還沒有定義。'], [/Syntax error|Unexpected/, '可能少了括號、引號或逗號。請先檢查標示的那一行和它的上一行。']];
  const alone = (code) => {   // lines that play over each other without a word: same name twice, or no name
    const names = [...code.matchAll(/^([a-z]\w*)\s*:/gim)].map((m) => m[1]), twice = names.find((n, i) => names.indexOf(n) !== i), L = code.split('\n'), at = (n) => T('第 {0} 行', n + 1); if (twice) { const n = L.findLastIndex((l) => l.trimStart().toLowerCase().startsWith(twice.toLowerCase()) && /^\s*\w+\s*:/.test(l)); return T('{0}：名稱 {1} 已經用過，因此只會播放這一行。請換一個名稱。', at(n), twice); }
    const two = L.findIndex((l) => /\)\s*;\s*[a-z]\w*\.(hit|play|drone|groove|follow)\s*\(/.test(l.replace(/\/\/.*/, ''))); if (two >= 0) return T('{0}：每種樂器各寫一行，並在前面加上名稱，例如 drum: 。', at(two));
    const bare = L.flatMap((l, i) => (/^[a-z]\w*\.(hit|play|drone|groove|follow)\s*\(/.test(l) ? [i] : [])); return bare.length > 1 || (bare.length && names.length) ? T('{0}：這一行沒有名稱，因此有樂器沒有發聲。請在每一行前面加上名稱，例如 drum: 。', at(bare[0])) : '';
  };
  const draft = () => { const m = /draft was made[^`]*`([^`]+)`/.exec(M.state.warnings.join('\n')); return m ? '\n' + T('依照重音產生的草稿旋律：{0}', m[1].replace(/\n/g, ' ／ ')) + '\n' + T('將這段旋律貼到 sing( ) 的第二組引號中，再逐步修改。') : ''; };
  const draw = (f, p, code) => { if (!f.fig) return;   // show what the learner wrote, with a playhead
    f.heard = ''; const old = f.fig.querySelector('.gw:not(.mine)'); f.mine?.remove(); f.mine = null;
    try {
      const n = +f.fig.dataset.bars, t = document.createElement('div'); t.innerHTML = K.grid(p, code, n); f.mine = t.firstChild; f.mine.classList.add('mine'); f.box.after(f.mine); if (old) old.hidden = true;
      const ph = f.mine.querySelector('.ph'), svg = f.mine.querySelector('svg.grid'), x0 = +svg.dataset.x0, w = +svg.dataset.w, mine = f.mine;
      const tick = () => { if (playing !== f || f.mine !== mine) return; const c = repl.scheduler.now() - (f.early ?? 0), x = x0 + w * ((((c % n) + n) % n) / n); ph.setAttribute('x1', x); ph.setAttribute('x2', x); if (mine.scrollWidth > mine.clientWidth) mine.scrollLeft = x * svg.clientWidth / 864 - mine.clientWidth / 2; requestAnimationFrame(tick); }; tick();
    } catch { if (old) old.hidden = false; }
    try {   // say what it does, in words from the lessons so far
      if (!/\bsong\s*\(/.test(code)) { K.grid(p, code, 16); f.heard = K.listen(K.grid.last, /從 0/.test(PAGE()) ? parseInt(f.fig.closest('article').id) : 99).join(window.__lang && window.__lang !== 'zh' ? ' ' : ''); }
    } catch {}
  };
  let took = 0;   // seconds the page needed to read the last version: the old one plays on that long
  const read = (f, p) => { f.pat = p; const go = () => { if (playing !== f || f.pat !== p) return; p.readAhead?.(repl.scheduler.now()); requestAnimationFrame(go); }; go(); };   // a little ahead per frame, never all at once
  const cpmOf = (code) => { const m = /\bsetcpm\(\s*([\d.]+)\s*(?:\/\s*([\d.]+)\s*)?\)/.exec(code); return m ? m[1] / (m[2] ?? 1) : 135 / 4; };   // bars a minute
  const SLOW = '樂器檔案較大，網路較慢時約需半分鐘。下載一次之後，下次播放會更快。';
  const run = async (f) => {
    const code = f.ta.value; f.keep?.(code); document.querySelectorAll('audio').forEach((a) => a.pause());
    if (!code.trim()) return f.say(T('目前沒有程式，請先寫一行。'), true);
    const my = ++want; if (pending && pending !== f) pending.say(''); pending = f;
    if (!M) f.say(T('第一次播放需要載入樂器，請稍候……'), false, true);
    try {
      await boot(); if (my !== want) return; getAudioContext().resume(); if (missing(code).length) f.say(T('正在載入樂器……'), false, true); const long = setTimeout(() => my === want && pending === f && f.say(T(SLOW), false, true), 3000); await warm(code).finally(() => clearTimeout(long)); if (my !== want) return;
      if (!inited) { inited = true; await initAudio().catch(() => {}); }
      if (/\.(in|out)door\s*\(/.test(code)) await K.loadPlaces(getAudioContext().sampleRate);   // the reflections must be there before the first note
      if (my !== want) return;
      if (playing && playing !== f) { playing.box.classList.remove('on'); playing.say(''); stopStrudel(); }
      { const s = silent(code) ?? (/\.(hit|play)\s*\[/.test(code.replace(/\/\/.*/g, '')) && { plain: sees(code) }); if (s) throw Object.assign(new Error(s.plain), s); }
      guided = false; window.__evalError = null; M.state.warnings.length = 0; M.state.version++; M.setcpm(135 / 4); M.lai('yai'); sliders(f, code); clear?.(); limit();
      const early = /\bsing\s*\(/.test(code) ? .6 * cpmOf(code) / 60 : 0;   // a sung line starts up to .6 s before its beat (breath, consonants), so the first one needs room
      heardCode = code.replace(/\/\/.*$/gm, ''); if (playing && took) engine.lookAhead(took); const t0 = performance.now();
      const p = await evaluate((early ? `all((x) => __guide(x).late(${early}));` : '') + K.preprocess(code)); if (my !== want) { if (!playing) stopStrudel(); return; } if (window.__evalError) throw window.__evalError; if (!p) throw new Error('nothing to play'); pending = null;
      limit(); playing = f; f.early = early; read(f, p); draw(f, early ? p.early(early) : p, code); took = (performance.now() - t0) / 1000; const rest = !/\bsing\s*\(/.test(code) && ![4, 16].some((n) => p.queryArc(0, n).some((h) => h.hasOnset() && h.value.velocity !== 0));
      f.box.classList.add('on'); f.say((rest ? T('目前全部是休止，因此沒有聲音。寫一個 x 或一個音，就能聽到。') : '') || (alone(code) || (guided ? T('正在播放。這裡以短音標示每個音節的位置。按「存檔」，再用 Morlam 桌面版開啟，即可聽到歌聲。') : '') || T('正在播放。修改後再按一次播放，即可聽到新版本。')) + draft() + (f.heard ? '\n' + T('這段旋律：') + f.heard : ''));
      { const n = +(/\d+/.exec(alone(code))?.[0] ?? 0); if (n && !rest) f.mark?.(n); }
    } catch (e) {
      if (my !== want) return; pending = null; if (e.net) return f.say(T('樂器載入失敗。請檢查網路，再按一次播放。'), true);
      const t = e.plain ? '' : String(M?.explainError ? M.explainError(e, code) : e.message ?? e).replace(/ \(0\.4 changed[^)]*\)/, '').replace(/\s*→? ?Instruments \([^]*/, '').replace(/((\w+)\.hit\(\): needs notes in quotes\s*→ e\.g\. ).*/, "$1$2.hit('x x x x')"); const word = /Line (\d+): "([^"]+)" is not something[^]*Did you mean "([^"]+)"/.exec(t), other = /Line (\d+):.* has no "\.(\w+)\(\)"[^]*Did you mean "\.(\w+)/.exec(t); let seen = e.plain ?? (sees(code) || (word ? T('{0}：把 {1} 改成 {2}。', T('第 {0} 行', word[1]), word[2], word[3]) : other ? T('{0}：把 {1} 改成 {2}。', T('第 {0} 行', other[1]), '.' + other[2], '.' + (/^(hit|play)$/.test(other[3]) ? (DRUMS.test(new RegExp(`(\\w+)\\.${other[2]}\\b`).exec(code)?.[1] ?? '') ? 'hit' : 'play') : other[3])) : '')); const odd = !seen && /Line (\d+)[^]*?"([^"\s]{1,8})",?(?: which)? is not a (stroke|note)/.exec(t); if (odd) seen = T(odd[3] === 'stroke' ? '{0}：無法辨識 {1}。休止寫 ~ ，打一下寫 x 。' : '{0}：無法辨識 {1}。旋律樂器使用 1 2 3 4 5、~ 和 _ 。', T('第 {0} 行', odd[1]), odd[2]); if (!seen) { const m = /Line (\d+):.*?(\.\w+)\(\) is not a Morlam name; write (\.\w+)/.exec(t), q = /Line (\d+): "([^"]+)" is (?:not something|used in|used but never made|never made)/.exec(t); if (m) seen = T('{0}：把 {1} 改成 {2}。', T('第 {0} 行', m[1]), m[2], m[3]); else if (q) { const c = /never made\n→ did you mean "([^"]+)"/.exec(t)?.[1] ?? close(q[2]); seen = c ? T('{0}：把 {1} 改成 {2}。', T('第 {0} 行', q[1]), q[2], c) : T('{0}：無法辨識 {1}，請檢查拼字。', T('第 {0} 行', q[1]), q[2]); } } const rule = ZH.find(([r]) => r.test(t))?.[1], row = /Line (\d+)/i.exec(t)?.[1], open = !seen && (!rule || /下方/.test(rule));   // the sentence in the language of the page is enough, unless it points to the one Morlam wrote
      f.say((seen ? seen.replace(/(\d) :/, '$1:') : (rule && row ? T('第 {0} 行', row).trim() + T('：') : '') + T(rule ?? (touch ? '請檢查英文說明中提到的那一行。' : '請檢查標示出來的那一行。')) + (open ? '\n' + t : '')) + (playing === f ? '\n' + T('目前播放的仍是上一個版本。') : ''), true, !open && t);
      const n = e.line ?? +(/^[^\d'"`{(]*(\d+)/.exec(seen)?.[1] ?? /line (\d+)/i.exec(t)?.[1] ?? 0); if (n && f.fig) { const L = code.split('\n'), a = L.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); const z = a + (L[n - 1] ?? '').length; if (!touch) f.ta.focus({ preventScroll: true }); f.ta.setSelectionRange(z, z); f.mark?.(n); }
      const s = f.box.querySelector?.('.live .say')?.getBoundingClientRect(); if (s && (s.top < 110 || s.bottom > innerHeight)) f.box.scrollIntoView({ block: 'start' });
      if (touch) { const m = f.box.querySelector?.('.under mark')?.getBoundingClientRect(), k = f.box.querySelector?.('.keys')?.getBoundingClientRect(); const w = f.box.querySelector?.('.say')?.getBoundingClientRect(), r = f.box.querySelector?.('.bar')?.getBoundingClientRect(); if (m && k && w && r && m.bottom > Math.min(floor(), k.top) - 6) scrollBy(0, m.bottom - Math.min(floor(), k.top) + 6); }
      { const m = f.box.querySelector?.('.under mark')?.getBoundingClientRect(), w = f.box.querySelector?.('.say')?.getBoundingClientRect(); if (m && w && m.top < w.bottom + 6) scrollBy(0, m.top - w.bottom - 6); else if (m && !touch && m.bottom > innerHeight) scrollBy(0, m.bottom - innerHeight + 40); }   // and the marked line above the keys, below the message   // the message is at the top of the box: bring it into view
    }
  };
  const touch = matchMedia('(pointer: coarse)').matches;
  // an iPhone keyboard covers the page without making it smaller: the row of signs sits on top of it
  const floor = () => { const v = window.visualViewport; return v && v.scale < 1.05 ? Math.min(innerHeight, v.height + v.offsetTop) : innerHeight; };
  if (touch && window.visualViewport) for (const e of ['resize', 'scroll']) visualViewport.addEventListener(e, () => document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - floor()) + 'px'));
  // phone keyboards curl the quotes, and type a full stop for two spaces: put back what was meant, one letter for one letter
  const FIX = { '‘': "'", '’': "'", '“': '"', '”': '"', '（': '(', '）': ')', '，': ',', '：': ':', '～': '~', '＿': '_', '　': ' ', '．': '.', '。': '.', '＋': '+' };
  const tidy = (ta) => { const t = ta.raw; let u = t.replace(/[！-～‘’“”　。]/g, (c) => FIX[c] ?? String.fromCharCode(c.charCodeAt(0) - 0xfee0)); if (!/\bsing\s*\(/.test(u)) u = u.replace(/([\w~',]) ?\. (?=[\w~',"\s]|$)/g, (m) => m[0] + ' '.repeat(m.length - 1)); if (u !== t) { const a = ta.rawAt(); put(ta, u); ta.rawSelect(a, a); } };
  // A text box cannot indent a line it wraps, so the box breaks a long line itself, where the page that is only read breaks it: a line break and hard spaces, which nobody types.
  // Everything that asks the box for its text or cursor gets the code without them; `raw` is the text with them.
  const soft = (ta, edit, tools) => {
    const P = HTMLTextAreaElement.prototype, V = Object.getOwnPropertyDescriptor(P, 'value'), A = Object.getOwnPropertyDescriptor(P, 'selectionStart'), B = Object.getOwnPropertyDescriptor(P, 'selectionEnd'), SR = P.setSelectionRange;
    const get = () => V.get.call(ta), hard = (t) => t.replace(/\n\u00a0+/g, '').replace(/\u00a0/g, ' ');
    const inner = (i) => hard(get().slice(0, i).replace(/\n$/, (m) => (get()[i] === '\u00a0' ? '' : m))).length;   // a cursor in the box → its place in the code
    const outer = (n, end) => { const t = get(); let i = 0, k = 0; for (;;) { const m = /^\n\u00a0+/.exec(t.slice(i, i + 40)); if (m && !(end && k === n)) { i += m[0].length; continue; } if (k === n || i >= t.length) return i; i++; k++; } };
    const lay = (code) => {   // set the code as the page does, out of sight, and see where each line breaks
      const w = edit.clientWidth; if (!w || !window.__paint) return code;
      const lines = code.split('\n'), h = matchMedia('(max-width:480px)').matches ? 2 : 4, pre = document.createElement('pre'); pre.className = 'under'; pre.style.cssText = `position:absolute;visibility:hidden;width:${w}px`; pre.setAttribute('aria-hidden', 'true');
      pre.innerHTML = window.__paint.lines(code, true).map((l, i) => `<span class="ln" style="--i:${/^ */.exec(lines[i])[0].length + 4}">${l || ' '}</span>`).join(''); const e0 = tools && pre.insertBefore(tools.cloneNode(true), pre.firstChild); edit.append(pre);   // the two buttons take room on the first line
      const range = document.createRange(), one = parseFloat(getComputedStyle(pre).lineHeight), rows = [...pre.children].filter((e) => e !== e0), out = lines.map((l, i) => {
        const e = rows[i]; if (!e || e.getBoundingClientRect().height < one * 1.5) return l;
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), pad = '\n' + '\u00a0'.repeat(/^ */.exec(l)[0].length + h); let at = 0, top = null, res = '';
        for (let n; (n = walk.nextNode());) for (let k = 0; k < n.length; k++, at++) { if (l[at] !== ' ') { range.setStart(n, k); range.setEnd(n, k + 1); const y = range.getBoundingClientRect().top; if (top != null && y > top + one / 2) res += pad; top = y; } res += l[at]; }
        return at === l.length ? res : l; });
      pre.remove(); return out.join('\n');
    };
    Object.defineProperties(ta, { value: { configurable: true, get: () => hard(get()), set: (v) => V.set.call(ta, lay(v)) }, raw: { get } , selectionStart: { configurable: true, get: () => inner(A.get.call(ta)) }, selectionEnd: { configurable: true, get: () => inner(B.get.call(ta)) } });
    ta.rawAt = () => A.get.call(ta); ta.rawSelect = (a, b) => SR.call(ta, a, b); ta.lay = lay;
    ta.setSelectionRange = (a, b) => { if (ta.selectionStart === a && ta.selectionEnd === b) return; const x = outer(a); SR.call(ta, x, Math.max(x, outer(b, b > a))); };
    ta.again = () => { const t = lay(hard(get())); if (t === get()) return; const a = ta.selectionStart, b = ta.selectionEnd, f = document.activeElement === ta; V.set.call(ta, t); if (f) { SR.call(ta, 0, 0); ta.setSelectionRange(a, b); } };   // another width, other breaks
    const gap = (i) => { const t = get(); let a = i, b = i; while (t[a - 1] === '\u00a0') a--; if (t[a - 1] === '\n' && (a < i || t[i] === '\u00a0')) a--; else if (t[i] === '\n' && t[i + 1] === '\u00a0') a = i; else return null; b = a + 1; while (t[b] === '\u00a0') b++; return [a, b]; };   // the break the cursor stands at or in
    ta.addEventListener('beforeinput', (e) => {
      const i = A.get.call(ta); if (i !== B.get.call(ta) || e.isComposing) return; const g = gap(i); if (!g) return; const [a, b] = g, back = e.inputType === 'deleteContentBackward' && i > a, on = e.inputType === 'deleteContentForward' && i < b;
      if (back && a > 0) SR.call(ta, a - 1, b); else if (on && b < get().length) SR.call(ta, a, b + 1); else if (i > a && i < b) SR.call(ta, b, b); });
    ta.addEventListener('keydown', (e) => { if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; const i = A.get.call(ta), g = i === B.get.call(ta) && gap(i); if (!g) return; const [a, b] = g; if (e.key === 'ArrowLeft' && i > a && a > 0) { e.preventDefault(); SR.call(ta, a - 1, a - 1); } if (e.key === 'ArrowRight' && i < b) { e.preventDefault(); SR.call(ta, Math.min(b + (i === a ? 1 : 0), get().length), Math.min(b + (i === a ? 1 : 0), get().length)); } });
    ['copy', 'cut'].forEach((k) => ta.addEventListener(k, (e) => { const a = A.get.call(ta), b = B.get.call(ta); if (a === b) return; e.preventDefault(); e.clipboardData.setData('text/plain', hard(get().slice(a, b))); if (k === 'cut') document.execCommand('delete'); }));
  };
  // change the text the way typing does, so the browser can still undo it: only the part that differs
  let putting = false;
  const put = (ta, to) => { const t = ta.raw; if (t === to) return; let i = 0, j = 0; while (i < t.length && t[i] === to[i]) i++; while (j < t.length - i && j < to.length - i && t[t.length - 1 - j] === to[to.length - 1 - j]) j++;
    if (document.activeElement !== ta) { ta.value = to.replace(/\n\u00a0+/g, ''); return; } ta.rawSelect(i, t.length - j); const s = to.slice(i, to.length - j); putting = true; try { document.execCommand(s ? 'insertText' : 'delete', false, s); } finally { putting = false; } if (ta.raw !== to) ta.value = to.replace(/\n\u00a0+/g, ''); };
  // the signs of the notation in one row, for a phone, where ~ and _ are hard to find
  const KEYS = { hit: ['x', 'X', '~', '_', "'"], play: ['1', '2', '3', '4', '5', '~', '_', "'", ','] };
  const keysFor = (ta) => { const i = ta.selectionStart, l = ta.value.slice(ta.value.lastIndexOf('\n', i - 1) + 1).split('\n')[0], hit = /\.hit\(/.test(l) || (!/\.play\(|['"`]\s*[1-5]/.test(l) && !/\.play\(/.test(ta.value)); return [...hit ? KEYS.hit : KEYS.play, ...hit && /ching/.test(l) ? ['o'] : [], ...hit && /klong|ramana/.test(l) ? ['t'] : [], ...hit && /klong/.test(l) ? ['g'] : [], ...!hit && /strings|\d\+\d/.test(l) ? ['+'] : [], ...!hit && /\bsing\s*\(/.test(ta.value) ? ['(', ')'] : []]; };
  const keyRow = (f) => {
    const row = document.createElement('div'); row.className = 'keys'; row.setAttribute('aria-label', T('記號'));
    const fill = () => { const h = keysFor(f.ta).map((k) => `<button type="button" data-k="${k}">${k}</button>`).join('') + '<button type="button" class="w" data-k=" ">' + T('空格') + '</button><button type="button" class="w" data-k="del" aria-label="' + T('刪掉一個') + '">⌫</button>'; if (row.innerHTML !== h) row.innerHTML = h; };
    row.addEventListener('pointerdown', (e) => { if (e.target.dataset.k) e.preventDefault(); });   // keep the cursor where it is
    row.addEventListener('click', (e) => { const k = e.target.dataset.k; if (!k) return; let a = f.ta.selectionStart, b = f.ta.selectionEnd; const l = f.ta.value.slice(f.ta.value.lastIndexOf('\n', a - 1) + 1, a), out = a === b && k !== 'del' && !/^[()]$/.test(k) && /^(\n|$)/.test(f.ta.value.slice(a)) && /['"]\)\s*$/.exec(l); if (out) a = b = a - out[0].length;   // at the end of a line the sign belongs inside the quotes
      f.ta.focus(); const del = k === 'del', from = del && b === a ? Math.max(0, a - 1) : a; if (del && b === from) return; f.ta.setSelectionRange(from, b);
      if (!document.execCommand(del ? 'delete' : 'insertText', false, del ? undefined : k)) { f.ta.setRangeText(del ? '' : k, from, b, 'end'); f.ta.dispatchEvent(new Event('input', { bubbles: true })); } });
    ['click', 'keyup', 'input', 'focus'].forEach((t) => f.ta.addEventListener(t, fill)); fill(); return row;
  };
  // carry what the learner wrote on a blank page into a later song: the tune of trunk 14, the drums of trunk 7
  const FROM = 'morlam-course:Morlam 課程：從 0 開始:a-';
  const wrote = (id) => { const t = document.querySelector(`#a-${id}`)?.closest('figure')?.querySelector('.live textarea'); if (t) return t.value === t.dataset.orig ? '' : t.value; try { return localStorage.getItem(FROM + id) ?? ''; } catch { return ''; } };
  const TUNE = /(function (?:tune|first|hook)\((?:light)?\) \{\s*return (?:\w+\.play\()?)(['"])(.*?)\2/;
  const carry = (code) => {
    const a = wrote('14-homes-pad'), b = wrote('07-split-pad'), said = []; let c = code;
    const notes = (/^\s*tune\s*:.*?\.play\(\s*(['"])(.*?)\1/m.exec(a) ?? /\.play\(\s*(['"])(.*?)\1/.exec(a))?.[2];
    if (notes) {
      c = c.replace(TUNE, (_, h) => { const q = notes.includes("'") ? '"' : "'"; return h + q + notes.trim() + (/\.play\($/.test(h) ? '' : '  ') + q; }); said.push(T('旋律'));
      const lai = /^\s*(lai\([^)]*\))/m.exec(a)?.[1], bpm = /^\s*(setcpm\([^)]*\))/m.exec(a)?.[1];
      if (bpm && /從 0/.test(PAGE())) c = c.replace(/^setcpm\([^)]*\)/m, bpm); if (lai) c = /^lai\(/m.test(c) ? c.replace(/^lai\([^)]*\)/m, lai) : c.replace(/^(setcpm\([^)]*\)\n)/m, `$1${lai}\n`);
    }
    const drums = [...b.matchAll(/^\s*[a-z]\w*\s*:\s*(\w+\.hit\(.*\S)\s*$/gim)].map((m) => m[1]);
    if (drums.length && /function beat\(\) \{/.test(c)) { c = c.replace(/function beat\(\) \{[^}]*\}/, () => `function beat() {\n  return stack(\n${drums.map((d) => '    ' + d + ',\n').join('')}  )\n}`); said.push(T('鼓')); }
    return { c, said };
  };
  const open = (pre, focus = true) => {
    const top0 = pre.querySelector('code').getBoundingClientRect().top, fresh = new Set([...pre.querySelectorAll('.ln')].flatMap((l, i) => (l.matches('mark') ? [i] : [])));
    const orig = pre.querySelector('code').dataset.code, box = document.createElement('div'); box.className = 'live';
    box.innerHTML = `<div class="bar"><button type="button" data-a="run">▶ ${T('播放')}</button><button type="button" data-a="stop">■ ${T('停')}</button><button type="button" data-a="orig">${T('回到原本')}</button><button type="button" data-a="save">${T('存檔')}</button></div><p class="say" aria-live="polite"></p><div class="edit"><textarea rows="1" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="${T('可以改的程式')}"></textarea></div>${TUNE.test(orig) ? `<div class="own"><button type="button" data-a="own">${T('放進我寫的旋律和鼓')}</button></div>` : ''}<div class="knobs"></div>`;
    const f = { box, fig: pre.closest('figure'), ta: box.querySelector('textarea'), knobs: box.querySelector('.knobs'), say: (t, bad, exact) => { const p = box.querySelector('.say'); p.textContent = t; if (typeof exact === 'string' && exact) { const d = document.createElement('details'), s = document.createElement('summary'); d.className = 'raw'; s.textContent = T('Morlam 的原句'); d.append(s, exact); p.append(d); } p.classList.toggle('bad', !!bad); box.querySelector('textarea').setAttribute('aria-invalid', !!bad); } };
    const under = window.__paint && Object.assign(document.createElement('pre'), { className: 'under' });   // the coloured copy of the code, exactly behind the letters being typed
    if (under) { under.setAttribute('aria-hidden', 'true'); f.ta.before(under); f.ta.classList.add('clear'); }
    soft(f.ta, box.querySelector('.edit'), pre.querySelector('.tools'));
    let wrong = 0, was = null; f.mark = (n) => { wrong = n; fit(); };   // the line an error speaks of; what a reset took away
    const back = () => { if (was == null) return; was = null; f.lost(null); const b = box.querySelector('[data-a=orig]'); b.textContent = T('回到原本'); };
    const broken = (h, row) => { if (!row?.includes('\u00a0')) return h; const cuts = []; let n = 0; for (const m of row.matchAll(/(\n\u00a0+)|[^]/g)) if (m[1]) cuts.push([n, m[1]]); else n++; let k = 0; return h.replace(/<[^>]*>|&\w+;|[^]/g, (c) => { if (c.length > 1 && c[0] === '<') return c; let out = ''; while (cuts.length && cuts[0][0] === k) out += cuts.shift()[1]; k++; return out + c; }) + cuts.map((c) => c[1]).join(''); };   // the coloured copy breaks in the same places
    const fit = () => { const rows = f.ta.raw.split(/\n(?!\u00a0)/); if (under) under.innerHTML = window.__paint.lines(f.ta.value).map((l0, i) => { const l = broken(l0, rows[i]); const t = i + 1 === wrong ? 'mark' : fresh.has(i) && f.ta.value === orig ? 'b' : 'span'; return `<${t} class="l${t === 'b' ? ' new' : ''}">${l}\n</${t}>`; }).join(''); f.ta.style.height = 'auto'; f.ta.style.height = f.ta.scrollHeight + 4 + 'px'; };
    const key = 'morlam-course:' + PAGE() + ':' + f.fig.querySelector('audio')?.id; let old = null; try { old = localStorage.getItem(key); } catch {}
    f.lost = (t) => { try { t == null ? localStorage.removeItem(key + ':undo') : localStorage.setItem(key + ':undo', t); } catch {} };
    f.keep = (t) => { try { t === orig ? localStorage.removeItem(key) : localStorage.setItem(key, t); } catch {} };
    f.ta.value = old ?? orig; f.ta.dataset.orig = orig; pre.replaceWith(box); f.ta.again(); fit(); const pic = () => { if (playing === f) return; f.mine?.remove(); f.mine = null; const g = f.fig.querySelector('.gw:not(.mine)'); if (g) g.hidden = f.ta.value !== orig; }; pic(); { const g = f.fig.querySelector('.gw:not(.mine)'); if (g) g.scrollLeft = 0; } if (focus) document.querySelectorAll('audio').forEach((a) => a.pause()); if (focus && !touch) f.ta.focus(); else if (focus) box.querySelector('[data-a=run]').focus({ preventScroll: true }); f.ta.addEventListener('input', (e) => { if (putting) return; if (!e.isComposing && !/^history/.test(e.inputType)) tidy(f.ta); wrong = 0; box.querySelector('.say').classList.remove('bad'); fit(); f.keep(f.ta.value); });
    f.ta.addEventListener('change', () => { f.ta.again(); fit(); });   // leaving the box: long lines break where the page would break them
    if (touch) box.querySelector('.edit').after(keyRow(f));
    const see = () => {   // on a phone the line being typed stays above the row of signs
      const k = box.querySelector('.keys')?.getBoundingClientRect(); if (!k) return; const n = f.ta.value.slice(0, f.ta.selectionStart).split('\n').length, y = under?.children[n - 1]?.getBoundingClientRect().bottom ?? 0; const o = y - Math.min(floor(), k.top) + 6; if (o > 0) scrollBy(0, o); };
    if (touch) { f.ta.addEventListener('input', see); f.ta.addEventListener('click', () => setTimeout(see, 60)); window.visualViewport?.addEventListener('resize', () => { if (document.activeElement === f.ta) see(); }); }
    let wide = 0; new ResizeObserver(() => { if (box.clientWidth !== wide) { wide = box.clientWidth; if (wide) { f.ta.again(); fit(); } } }).observe(box);   // an open box in a lesson not yet shown has no height; also when a phone turns
    if (old == null) try { was = localStorage.getItem(key + ':undo'); } catch {}
    if (was != null) box.querySelector('[data-a=orig]').textContent = T('復原');
    f.say(T(was != null ? '已回到原本的程式。按「復原」可以取回剛才的修改。' : old ? '這是修改過的版本。按「回到原本」可以重新開始。' : touch ? '可以放心修改，隨時能回到原本。點一下程式，再用下方的記號列輸入。' : '可以放心修改，隨時能回到原本。按 Ctrl + Enter 也能播放。'));
    if (focus) {   // the code stays where it was, with the cursor where the first pattern ends
      const q = /\.(?:hit|play)\(\s*(['"])[^'"\n]*/.exec(f.ta.value), z = q ? q.index + q[0].length : 0; f.ta.setSelectionRange(z, z);
      scrollBy(0, f.ta.getBoundingClientRect().top + 8 - top0); const o = touch ? box.getBoundingClientRect().top + 240 - innerHeight : 0; if (o > 0) scrollBy(0, o);
      if (innerWidth <= 300) box.scrollIntoView({ block: 'start' });
    }
    box.addEventListener('click', (e) => { const a = e.target.dataset?.a; if (a === 'run') { if (f.ta.value !== orig) back(); run(f); } if (a === 'stop') stop(); if (a === 'save') { const u = URL.createObjectURL(new Blob([f.ta.value + '\n'], { type: 'text/plain' })), l = Object.assign(document.createElement('a'), { href: u, download: 'my-song.morlam' }); l.click(); URL.revokeObjectURL(u); f.say(T('已儲存為 my-song.morlam，可以用 Morlam 軟體開啟。')); } if (a === 'own') { const { c, said } = carry(f.ta.value); if (!said.length) return f.say(T('「從 0 開始」第 14 課的空白頁還沒有內容。請先在那裡寫四個小節，再回來按這個按鈕。')); f.ta.value = c; f.keep(c); fit(); run(f).then(() => { if (playing === f) f.say(T('已放入你寫的{0}。', said.join(T('和'))) + '\n' + box.querySelector('.say').textContent); }); }
      if (a === 'orig') { queueMicrotask(() => pic());   // press once: the first version; press again: back to what you wrote
        const undo = was, now = f.ta.value; back(); if (now !== orig && now !== undo) { was = now; f.lost(now); e.target.textContent = T('復原'); }
        if (!touch) f.ta.focus({ preventScroll: true }); put(f.ta, f.ta.lay(undo ?? orig)); f.keep(f.ta.value); wrong = 0; fit(); if (playing === f) run(f).then(() => { if (was != null && playing === f) f.say(T('已回到原本的程式。按「復原」可以取回剛才的修改。')); }); else f.say(was == null ? '' : T('已回到原本的程式。按「復原」可以取回剛才的修改。')); } });
    f.ta.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(f); } if ((e.ctrlKey || e.metaKey) && (e.key === '.' || (e.key === 'c' && f.ta.selectionStart === f.ta.selectionEnd))) { e.preventDefault(); stop(); } });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.ed'); if (b) return open(b.closest('pre'));
    const q = e.target.closest('[data-quiz]'); if (!q) return;
    if (playing?.btn === q || pending?.btn === q) return stop();
    const box = q.closest('.quiz'), name = q.textContent.slice(-1), say = box.querySelector('.say');
    run({ box: { classList: { add: () => { q.classList.add('on'); q.textContent = `■ ${T('停')} ${name}`; }, remove: () => { q.classList.remove('on'); q.textContent = `▶ ${T('聽')} ${name}`; } } }, btn: q, ta: { value: q.dataset.quiz }, knobs: document.createElement('div'), say: (t, bad, wait) => { say.textContent = wait || bad ? t : ''; } });
  });
  document.querySelectorAll('figure[data-open] pre').forEach((p) => open(p, false));
  document.addEventListener('play', (e) => { stop(); const g = e.target.closest('figure'); g?.querySelector('.mine')?.remove(); const o = g?.querySelector('.gw'); if (o) o.hidden = false; }, true); addEventListener('hashchange', stop);
  window.__live = { boot, run, stop, get playing() { return !!playing; }, get pending() { return !!pending; } };
})();

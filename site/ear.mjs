// One or two plain sentences about what the learner wrote, from the notes that really sound. Only things that can be told
// for certain; says nothing when unsure. `at` is the trunk lesson number, so no word is used before its lesson.
const T = (s, ...a) => (globalThis.__T ? globalThis.__T(s, ...a) : s.replace(/\{(\d)\}/g, (_, i) => a[i]));   // see live.js
const DRUM = { kick: '大鼓', snare: '小鼓', clap: '拍手', hat: 'hat ', klong: '長鼓', ramana: '扁鼓', ching: '小鈸', krap: '木板', chapyai: '大鈸' };
const TUNE = ['voice', 'phin', 'phinelec', 'ponglang', 'so', 'wot', 'khaen', 'ranat', 'beam', 'whistle', 'hollow'];
const near = (a, b) => Math.abs(a - b) < 1e-3;
const same = (A, B, shift) => A.length === B.length && A.every((e, i) => near(e.b + shift, B[i].b) && e.n === B[i].n);
const within = (evs, a, b) => evs.filter((e) => e.b >= a - 1e-3 && e.b < b - 1e-3);
export function listen({ lanes, lai, bars }, at = 99) {   // lanes: name → [{ b, e, n }] in bars, over twice the shown length
  const half = bars / 2, out = [];
  const tunes = TUNE.filter((k) => lanes.has(k)).map((k) => lanes.get(k)).filter((evs) => evs.length > 2 && evs.every((e, i) => e.n != null && (!i || e.b >= evs[i - 1].b + 1e-3) && (!i || e.b > evs[i - 1].e - .02)));
  const drums = [...lanes].filter(([k]) => DRUM[k]);
  // the loop: the shortest whole number of bars that repeats exactly
  const loop = (evs) => { for (let p = 1; p <= half; p++) if (within(evs, 0, p).length && Array.from({ length: Math.floor(bars / p) }, (_, i) => i).every((i) => same(within(evs, 0, p), within(evs, i * p, (i + 1) * p), i * p))) return p; return 0; };
  if (tunes.length === 1 && lai && at >= 8) {
    const p = loop(tunes[0]), T = p ? within(tunes[0], 0, p) : [], step = (n) => { const d = lai.pcs.indexOf(((n % 12) + 12) % 12), r = lai.pcs[0]; return d < 0 ? null : Math.floor((n - r) / 12) * lai.pcs.length + d; };
    const S = T.map((e) => step(e.n));
    if (T.length > 3 && S.every((s) => s != null)) {
      const d = (((S.at(-1) % lai.pcs.length) + lai.pcs.length) % lai.pcs.length) + 1;
      if (at >= 9) out.push(d === 1 ? T('結束在 1，也就是家，聽起來像一句回答。') : T('結束在 {0}，沒有回到家，聽起來像一個問句。', d));
      const moves = S.slice(1).map((s, i) => Math.abs(s - S[i])).filter(Boolean), leaps = moves.filter((m) => m >= 3).length;
      const air = T.some((e, i) => (T[i + 1]?.b ?? p + T[0].b) - e.e > .1);
      if (at >= 11 && p >= 2 && T.length > 7 && !air) out.push(T('整段沒有換氣的地方。試著唱一遍，看看氣夠不夠。'));
      else if (moves.length > 3 && leaps > moves.length / 2) out.push(T('多數音程是跳進，比較難唱。多用相鄰的音，旋律會更好記。'));
      else if (moves.length > 2 && !leaps && moves.every((m) => m === 1)) out.push(T('每一步都是相鄰的音，旋律流暢。'));
      else if (moves.length > 2 && !leaps && moves.filter((m) => m === 1).length > moves.length / 2) out.push(T('多數是相鄰的音，旋律流暢。'));
      else if (leaps === 1) out.push(T('只有一次跳進，那裡最容易讓人記住。'));
    }
  } else if (!tunes.length && drums.length && at >= 3) {
    const L = drums.map(([k, evs]) => [T(DRUM[k]), loop(evs), evs]);
    if (L.every(([, p]) => p)) {
      const on = L.map(([k, , evs]) => [k, new Set(within(evs, 0, half).map((e) => Math.round(e.b * 48)))]), all = new Set(on.flatMap(([, s]) => [...s]));
      const between = on.find(([, s]) => [...s].every((t) => t % 12 === 6));
      if (at >= 5 && on.length > 1 && between) out.push(T('{0}全部落在兩拍之間，這就是反拍。', between[0]));
      if (at >= 4 && on.length > 1) {
        if (on.every(([, s]) => s.size === all.size)) out.push(T('所有樂器每一下都同時打，整齊而厚重。可以試著移開其中一種樂器。'));
        else if (on.reduce((n, [, s]) => n + s.size, 0) === all.size) out.push(T('沒有任何樂器同時打，彼此都留出了空間。'));
      }
      if (!out.length && ![...all].some((t) => t % 48 === 0)) out.push(T('第一拍沒有聲音，開頭會顯得不穩。在第一拍加上一種樂器，就能穩住。'));
    }
  }
  return out.slice(0, 2);
}

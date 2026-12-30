// The site around the lessons: which lesson shows, the menu, search, the player under each example. The live editor is engine/live.js.
{
  const { map, names, moved, replaced, pages, ui } = window.__site, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], main = $('#main'), home = $('#start'), menu = $('#menu'), tocBtn = $('.toc');
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  // ── language: Chinese is the source, so a sentence is looked up by its Chinese; what is missing shows in Chinese ──
  const LANGS = { zh: 'zh-Hant', th: 'th', en: 'en' }; let lang = 'zh';
  const T = window.__T = (s, ...a) => (lang === 'zh' ? s : ui[s]?.[lang] ?? s).replace(/\{(\d)\}/g, (_, i) => a[i]), fill = (h) => h.replace(/⟦([^⟧]*)⟧/g, (_, s) => (s.endsWith('|') ? T(s.slice(0, -1)).replace(/\S+$/, '') : T(s))),   // "大鼓 kick|": the name without the code word
     t = (l) => l.t[lang], part = (p) => names[p][lang];
  { const said = /^#(zh|th|en)(?:\/|$)/.exec(location.hash)?.[1], kept = store.get('morlam-course:lang'), here = (navigator.languages ?? [navigator.language ?? '']).map((x) => x.slice(0, 2)).find((x) => LANGS[x]);
    lang = said ?? (LANGS[kept] ? kept : store.get('morlam-course:last') ? 'zh' : here ?? 'en'); }   // who was here before the other languages came keeps Chinese

  // Lessons that moved: what was kept under the old name goes along.
  try {
    const last = store.get('morlam-course:last'); if (moved[last]) store.set('morlam-course:last', moved[last]);
    for (const k of Object.keys(localStorage)) { const m = /^morlam-course:Morlam 課程：.*:a-(\d\d-[a-z]+)-(\w+)$/.exec(k), to = m && !replaced.includes(m[1]) && moved[m[1]]; if (!to) continue; const n = `morlam-course:Morlam 課程：${names[map.find((l) => l.id === to).part].zh}:a-${to}-${m[2]}`; if (store.get(n) == null) store.set(n, localStorage.getItem(k)); }
  } catch {}

  // ── files: loaded as scripts, so the site also works opened from a folder, without a server ──
  const wait = {}, script = (src) => wait[src] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete wait[src]; s.remove(); no(new Error(T('無法載入 {0}', src))); }; document.head.append(s); });
  const text = {}, packs = {};
  const plain = {}; window.__lesson = (id, h) => { text[id] = h; }; window.__words = (g, w) => { plain[g] = map.map((l) => ({ l, s: w[l.id] })); }; window.__pack = (f, v) => { packs[f] = v; };
  const plainFetch = window.fetch?.bind(window);
  window.fetch = async (u, ...a) => {   // the editor asks for kit/<instrument>/<n>
    const m = /(?:^|\/)kit\/([\w-]+)\/(\d+)$/.exec(typeof u === 'string' ? u : u?.url ?? ''); if (!m) return plainFetch(u, ...a);
    await script(`kit/${m[1]}.js`); return new Response(Uint8Array.from(atob(packs[m[1]][m[2]]), (c) => c.charCodeAt(0)));
  };
  // Where the page may not turn text into code with Function(), do it with a script element.
  try { Function('return 1')(); } catch {
    const Native = Function, F = function (...a) {
      const body = a.pop() ?? '', s = document.createElement('script'); let err = null; const on = (e) => { err = e.error ?? new SyntaxError(e.message); e.preventDefault(); e.stopImmediatePropagation(); };
      window.__f = null; s.textContent = `window.__f=function(${a.join(',')}){${body}\n}`; addEventListener('error', on, true); document.head.append(s); s.remove(); removeEventListener('error', on, true);
      if (!window.__f) throw err ?? new SyntaxError('This page could not run the code'); return window.__f;
    };
    F.prototype = Native.prototype; window.Function = F;
  }

  // Strudel's effects come as audio worklets in data: addresses. Where the viewer refuses those, load the same code from engine/.
  if (window.AudioWorklet) { const add = AudioWorklet.prototype.addModule; AudioWorklet.prototype.addModule = function (u, ...a) {
    if (!String(u).startsWith('data:')) return add.call(this, u, ...a);
    return add.call(this, u, ...a).catch(async () => { const [, h, d] = /^data:([^,]*),([^]*)$/.exec(u), t = h.endsWith('base64') ? new TextDecoder().decode(Uint8Array.from(atob(d), (c) => c.charCodeAt(0))) : decodeURIComponent(d), k = [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); window.__worklet = `engine/worklet-${k}.js`;
      return add.call(this, URL.createObjectURL(new Blob([t], { type: 'text/javascript' })), ...a).catch(() => add.call(this, window.__worklet, ...a)); });
  }; }

  // ── the live engine is large: it loads after the lesson is on the page, or at once when a code is played ──
  let engineIn = false; const engine = () => script('engine/engine.js').then(() => { engineIn = true; });
  const unlock = () => {   // browsers want the sound to be opened by the press itself, before anything is loaded
    unlock.done = true; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}   // iPhone: also with the silent switch on
    const Native = window.AudioContext, c = new Native({ latencyHint: 'playback' }); c.resume();
    const One = function () { window.AudioContext = Native; return c; }; One.prototype = Native.prototype; window.AudioContext = One;   // live.js asks for it once
  };
  let asked1 = 0, waits = null;   // a stop, or leaving the lesson, while the engine loads; the message line of the box that waits
  const drop = (s = '') => { asked1++; if (waits) waits.textContent = s; waits = null; };
  const play = '[data-a=run],[data-a=own],[data-quiz]', early = async (e, b) => {
    if (!unlock.done) unlock(); if (engineIn) return; e.preventDefault(); e.stopImmediatePropagation();
    const say = $('.say', b.closest('.live,.quiz')); if (waits !== say) drop(); const my = ++asked1, slow = setTimeout(() => { if (my === asked1) say.textContent = T('樂器檔案較大，網路較慢時約需半分鐘。下載一次之後，下次播放會更快。'); }, 4000); waits = say; say.classList.remove('bad'); say.textContent = T('第一次播放需要載入樂器，請稍候……');
    try { await engine(); if (my === asked1) { waits = null; if (b.isConnected && b.offsetParent) b.click(); } } catch { if (my === asked1) { say.classList.add('bad'); say.textContent = T('樂器載入失敗。請檢查網路，再按一次播放。'); } } finally { clearTimeout(slow); }
  };
  // the instruments of a code start to load when its editor opens, so the first play waits less
  document.addEventListener('click', (e) => { const b = e.isTrusted && e.target.closest?.('.ed'); if (!b) return; const c = $('code', b.closest('pre')).dataset.code; engine().then(() => { for (const [k, v] of Object.entries(JSON.parse($('#e-kit').textContent))) if (window.__kitOf(k, c)) for (const m of new Set([...JSON.stringify(v).matchAll(/kit\/([\w-]+)\//g)].map((x) => x[1]))) script(`kit/${m}.js`).catch(() => {}); }, () => {}); }, true);
  document.addEventListener('click', (e) => { if (e.target.closest?.('[data-a=stop]')) drop(T('已停止。修改程式後，再按播放。')); const b = e.target.closest?.(play); if (b) early(e, b); }, true);
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { const b = e.target.closest?.('.live')?.querySelector('[data-a=run]'); if (b) early(e, b); } }, true);

  // ── which lesson shows ──
  const arts = new Map(); let shown = null, started = false, turn = 0;
  const make = (l) => {
    const i = map.indexOf(l), a = document.createElement('article'), b = map[i - 1], n = map[i + 1], here = map.filter((x) => x.part === l.part);
    a.id = l.id; a.tabIndex = -1; a.innerHTML = `<p class="where"><a href="#part-${l.part}">${part(l.part)}</a><span>${T('第 {0} 課，共 {1} 課', here.indexOf(l) + 1, here.length)}</span></p>` + fill(text[l.id].t[lang].replace(/@@(\d+)@@/g, (_, i) => { const f = text[l.id].figs[i]; return f[lang] ?? f; })) + `<nav class="pn" aria-label="${T('前後課')}"></nav>`;
    const pn = $('.pn', a), link = (x, c, w) => { const e = document.createElement('a'); e.href = '#' + x.id; e.className = c; const s = document.createElement('small'); s.textContent = w + (x.part !== l.part ? `${T('：')}${part(x.part)}` : ''); e.append(s, t(x)); pn.append(e); };
    if (b) link(b, 'pv', T('上一課')); if (n) link(n, 'nx', T(n.part === l.part ? '下一課' : '下一個部分'));
    // on a phone a lesson that builds a whole song is a list of its steps, the first one open: all of them under each other is ten screens and more
    const H = $$('h2', a); if (innerWidth <= 600 && H.length > 3 && !$('.sec', a) && (/-(yours|suite)$/.test(l.id) || (H.length > 6 && $('.lis .st + .play audio', a)?.getAttribute('src').includes(l.id)))) { $('.in', a)?.remove(); H.forEach((h, i) => { const d = document.createElement('details'), s = document.createElement('summary'); d.className = 'sec'; d.open = !i; h.before(d); s.append(h); d.append(s); while (d.nextSibling && !d.nextSibling.matches?.('h2, .pn')) d.append(d.nextSibling); }); }
    main.append(a); arts.set(l.id, a); players(a);
    const y = document.activeElement; $$('figure .ed', a).forEach((e) => { const f = e.closest('figure'); if ('open' in f.dataset || edited.includes($('audio', f)?.id) || store.get('morlam-course:Morlam 課程：' + names[l.part].zh + ':' + $('audio', f)?.id) != null) e.click(); });
    $$('.rest', a).forEach((e) => { e.textContent = T('顯示全部 {0} 行', e.dataset.n); e.onclick = () => { e.closest('pre').classList.remove('long'); e.remove(); }; }); edited = []; if (document.activeElement !== y) { document.activeElement?.blur(); y?.focus?.({ preventScroll: true }); }
    return a;
  };
  // Back and forward return to the place that was being read
  history.scrollRestoration = 'manual'; let place = history.state?.y ?? null, saving = 0;
  addEventListener('scroll', () => { clearTimeout(saving); saving = setTimeout(() => history.replaceState({ y: scrollY }, ''), 120); }, { passive: true });
  let step = false;   // on a phone the open menu is a step of its own, so Back closes it
  addEventListener('popstate', (e) => { clearTimeout(saving); if (step) { step = false; return toc(false); } place = e.state?.y ?? null; drop(); });
  const cut = () => { $$('article:not([hidden]) .tw').forEach((e) => e.classList.toggle('cut', e.scrollWidth > e.clientWidth + 8)); }; addEventListener('resize', cut); document.addEventListener('toggle', cut, true);   // a table that goes on to the right fades out there
  addEventListener('scroll', (e) => { const g = e.target; if (g.matches?.('.gw,.tw,.edit')) g.classList.toggle('end', g.scrollWidth - g.scrollLeft - g.clientWidth < 8); }, { passive: true, capture: true });
  document.querySelector('.langs').addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const to = () => { history.replaceState(history.state, '', a.hash); go(); }; if (step) { addEventListener('popstate', () => setTimeout(to), { once: true }); toc(false); } else to(); });   // an open list is a step of its own in the history: take it back first
  $('.halt').addEventListener('click', () => { window.__live?.stop(); stopAll(); });   // stops what plays when its box has left the screen
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-to]'); if (!a) return; e.preventDefault(); const h = $$('h2', a.closest('article'))[a.dataset.to]; h.closest('details')?.setAttribute('open', ''); h.tabIndex = -1; h.scrollIntoView(); h.focus({ preventScroll: true }); });
  $('.skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });
  const go = async () => {
    let id = decodeURIComponent(location.hash.slice(1)), spot = null; const y0 = place; place = null; const m = /^(zh|th|en)(?:\/(.*))?$/.exec(id);
    if (m) { id = m[2] || 'home'; history.replaceState(null, '', '#' + id); store.set('morlam-course:lang', m[1]); if (m[1] !== lang) { spot = shown?.id === id ? where() : null; speak(m[1]); } } if (moved[id]) { id = moved[id]; history.replaceState(null, '', '#' + id); }
    const my = ++turn, l = map.find((x) => x.id === id); step = false; toc(false); stopAll();
    if (l && !text[l.id]) { main.classList.add('busy'); home.hidden = true; arts.forEach((a) => { a.hidden = true; }); $('.load')?.remove(); $('.fail')?.remove(); main.prepend(Object.assign(document.createElement('p'), { className: 'load', textContent: T('載入中……') })); $('.load').setAttribute('role', 'status'); try { await script(`lessons/${l.id}.js`); } catch (e) { if (my === turn) { main.classList.remove('busy'); fail(); } return; } }
    if (my !== turn) return; main.classList.remove('busy'); $('.load')?.remove(); $('.fail')?.remove();
    document.title = l ? `${t(l)} · Morlam` : T('Morlam language 教程'); window.__pageTitle = l ? 'Morlam 課程：' + names[l.part].zh : 'Morlam 課程';   // live.js keeps drafts under this name, the same in every language
    $$('.langs a').forEach((a) => { a.href = `#${a.lang === 'zh-Hant' ? 'zh' : a.lang}/${id || 'home'}`; });
    home.hidden = !!l; arts.forEach((a) => { a.hidden = true; });
    if (l) { const a = arts.get(l.id) ?? make(l); a.hidden = false; if (started && shown !== l && !spot) a.focus({ preventScroll: true }); store.set('morlam-course:last', l.id); }
    started = true; document.body.classList.toggle('start', !l); if (l) setTimeout(() => engine().catch(() => {}), 1200); shown = l ?? null; $('.now').textContent = l ? t(l) : ''; resume();
    $$('#tree a').forEach((a) => { const on = l && a.hash === '#' + l.id; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    $$('#tree details').forEach((d) => { d.open = d.dataset.part === (l?.part ?? '0-trunk'); });
    const cur = $('#tree [aria-current]'); if (cur && menu.scrollHeight > menu.clientHeight) { menu.scrollTop = 0; const y0 = menu.getBoundingClientRect().top, top = cur.getBoundingClientRect().top - y0; if (top > menu.clientHeight - 90) { const lid = 66 + (cur.closest('details')?.firstElementChild.offsetHeight ?? 0), rows = $$('a,summary', menu).map((e) => e.getBoundingClientRect().top - y0).filter((y) => y <= top - menu.clientHeight / 2 + 80 && y - lid <= menu.scrollHeight - menu.clientHeight); menu.scrollTop = (rows.pop() ?? 0) - lid; } }   // the list moves only when the open lesson is out of sight, and never cuts a line in half
    if (id.startsWith('part-')) { const s = document.getElementById(id), d = s && $('.ls', s); if (d) d.open = true; s?.scrollIntoView(); } else if (spot) back(spot); else scrollTo(0, y0 ?? 0); seen(); cut();
  };
  // Another language: the page is said again from the same data, and the reader stays at the same paragraph.
  const where = () => { const a = arts.get(shown.id), k = [...a.children], i = k.findIndex((e) => e.getBoundingClientRect().bottom > 80); const r = k[i]?.getBoundingClientRect(); return { i, open: $$('details', a).map((d) => d.open), part: r ? (80 - r.top) / r.height : 0 }; };
  const back = ({ i, part, open }) => { $$('details', arts.get(shown.id)).forEach((d, k) => { d.open = !!open?.[k]; }); const e = arts.get(shown.id).children[i]; scrollTo(0, 0); if (e) { const r = e.getBoundingClientRect(); scrollTo(0, Math.max(0, r.top + part * r.height - 80)); } };
  let edited = [];   // boxes that were open for editing when the language changed
  const seen = () => { const h = shown && $('h1', arts.get(shown.id)); document.body.classList.toggle('down', scrollY > 8); document.body.classList.toggle('past', !!h && h.getBoundingClientRect().bottom < 56); const on = ($('.live.on') ?? $('.play.on'))?.getBoundingClientRect(); document.body.classList.toggle('away', !!on && (on.bottom < 120 || on.top > innerHeight - 60)); }; addEventListener('scroll', seen, { passive: true });   // the title joins the header once it has left the page
  const speak = (g) => {
    window.__live?.stop(); edited = shown ? $$('figure', arts.get(shown.id)).filter((f) => $('.live', f)).map((f) => $('audio', f)?.id) : []; lang = window.__lang = g; document.documentElement.lang = LANGS[g]; arts.forEach((a) => a.remove()); arts.clear();
    home.innerHTML = fill(pages[g].home); $('#tree').innerHTML = pages[g].tree; $$('[data-t]').forEach((e) => { e.textContent = T(e.dataset.t); }); $$('[data-tl]').forEach((e) => { e.setAttribute('aria-label', T(e.dataset.tl)); });
    find.placeholder = T('搜尋，例如 kick 或和弦'); find.value = ''; $('#tree').hidden = false; hits.hidden = true; $$('.langs a').forEach((a) => (a.lang === LANGS[g] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    if (matchMedia('(max-width:900px)').matches) $$('.ls').slice(matchMedia('(max-width:600px)').matches ? 1 : 0).forEach((d) => { d.open = false; }); $$('.rest.all').forEach((e) => { e.onclick = () => { e.parentElement.classList.add('every'); e.remove(); }; }); players(home); document.documentElement.classList.remove('wait');
    script('lessons/strips.js').then(() => $$('[data-strip]', home).forEach((e) => { e.innerHTML = packs.strips[e.dataset.strip]; }), () => {});   // the pictures of the songs come after the words
  };
  document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#"]'); if (a && a.hash === location.hash && $('.fail')) { e.preventDefault(); go(); } });
  const fail = () => { $('.load')?.remove(); $('.fail')?.remove(); const p = document.createElement('p'); p.className = 'fail'; p.setAttribute('role', 'alert'); p.textContent = T('這一課載入失敗。請檢查網路，再試一次。'); const b = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: T('再試一次'), onclick: go }); p.append(' ', b); home.hidden = true; arts.forEach((a) => { a.hidden = true; }); main.prepend(p); scrollTo(0, 0); b.focus(); };
  const resume = () => { const l = map.find((x) => x.id === store.get('morlam-course:last')), r = $('#resume'); if (l) { r.href = '#' + l.id; r.textContent = T('繼續上次：{0}', t(l)) + '\u00a0→'; } };
  const toc = (open) => { if (!open && find.value) { find.value = ''; search(); } document.body.classList.toggle('menu', open); main.inert = open && matchMedia('(max-width:1090px)').matches; tocBtn.setAttribute('aria-expanded', open); tocBtn.textContent = T(open ? '關閉' : '全部的課'); if (open && !step && matchMedia('(max-width:1090px)').matches) { step = true; history.pushState({ y: scrollY }, ''); } else if (!open && step) history.back(); };
  document.addEventListener('click', (e) => { if (document.body.classList.contains('menu') && !e.target.closest('#menu,.toc')) toc(false); });
  tocBtn.addEventListener('click', () => toc(!document.body.classList.contains('menu')));
  menu.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; if (a.hash === location.hash) toc(false); else if (step) { e.preventDefault(); location.replace(a.hash); } });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('menu')) { toc(false); tocBtn.focus(); }
    if (e.target.closest?.('input,textarea,select,summary,button,.gw,pre,.tw') || e.ctrlKey || e.metaKey || e.altKey || !shown) return;
    const i = map.indexOf(shown); if (e.key === 'ArrowRight' && map[i + 1]) location.hash = map[i + 1].id; if (e.key === 'ArrowLeft' && map[i - 1]) location.hash = map[i - 1].id;
  });

  // ── search: every word of every lesson ──
  const find = $('#find'), hits = $('#hits'); let asked = 0;
  const count = (low, w) => (/^[a-z]/.test(w) ? low.split(w).filter((x, i) => i && !/[a-z]$/.test(low.split(w)[i - 1])).length + .01 : low.split(w).length - 1);   // kick, before hardkick
  const search = async () => {
    const q = find.value.trim().toLowerCase().replaceAll("'", '’'), my = ++asked; $('#tree').hidden = !!q; hits.hidden = !q; if (!q) return;
    try { await script(`lessons/words-${lang}.js`); } catch (e) { hits.textContent = e.message; return; }
    if (my !== asked) return;
    const words = q.split(/\s+/), r = plain[lang].map(({ l, s }) => { const low = s.toLowerCase().replaceAll("'", '’'), name = t(l).toLowerCase(), i = low.indexOf(q, low.indexOf(name) + name.length); return { l, s, at: i < 0 ? low.indexOf(q) : i, n: words.every((w) => low.includes(w)) ? words.reduce((n, w) => n + count(low, w), 0) + (name === q ? 1000 : name.includes(q) ? 200 : 0) + (/-(list|sheet)$/.test(l.id) ? -40 : 0) + (l.part === '0-trunk' ? 250 : 0) : 0 }; }).filter((x) => x.n).sort((a, b) => b.n - a.n);
    hits.replaceChildren(Object.assign(document.createElement('p'), { role: 'status', textContent: r.length ? T('「{1}」出現在 {0} 課中', r.length, find.value.trim()).replace(/\b1 lessons\b/, '1 lesson') : T('沒有找到「{0}」。請試試較短的關鍵字。', find.value.trim()) }), ...r.map(({ l, s, at }) => {
      const a = Object.assign(document.createElement('a'), { href: '#' + l.id }), b = document.createElement('b'), bit = document.createElement('small'), m = document.createElement('mark'), k = Math.max(at, 0), from = k < 15 ? 0 : s.lastIndexOf(' ', k - 10) > k - 24 ? s.lastIndexOf(' ', k - 10) + 1 : k - 14;
      b.textContent = t(l); m.textContent = at < 0 ? '' : s.slice(k, k + q.length); bit.append(`${part(l.part)}　${from ? '…' : ''}${s.slice(from, k)}`, m, s.slice(k + m.textContent.length, k + 34) + '…'); a.append(b, bit); return a;
    }));
  };
  find.addEventListener('input', search); find.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) find.blur(); });   // a phone's keyboard gives the results back

  // ── the player under each example, with the playhead of the grid ──
  const stopAll = (but) => $$('audio').forEach((a) => a !== but && a.pause()), mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const players = (root) => $$('.play', root).forEach((box) => {
    const a = $('audio', box), pp = $('.pp', box), bar = $('input', box), tm = $('.tm', box), ori = $('.ori', box), fig = box.closest('figure'); let svg, ph, x0, w, drag = false, slow = false; const look = () => { if (svg?.isConnected) return; svg = $('svg.grid', fig); ph = svg && $('.ph', svg); x0 = +svg?.dataset.x0; w = +svg?.dataset.w; };
    const len = () => (isFinite(a.duration) && a.duration) || +box.dataset.secs || 0;
    const show = () => {
      look();
      const k = len() ? Math.min(1, a.currentTime / len()) : 0; if (!drag) bar.value = k * 1000; bar.setAttribute('aria-valuetext', mmss(a.currentTime)); bar.style.setProperty('--k', k * 100 + '%'); if (!slow && !a.error) tm.textContent = `${a.currentTime ? mmss(a.currentTime) + ' / ' : ''}${mmss(Math.round(len()))}`;
      if (ph) { const x = x0 + w * k; ph.setAttribute('x1', x); ph.setAttribute('x2', x); const g = svg.parentElement; if (!a.paused && g.scrollWidth > g.clientWidth) g.scrollLeft = x * svg.clientWidth / 864 - g.clientWidth / 2; }
    };
    const tick = () => { show(); if (!a.paused) requestAnimationFrame(tick); };
    const toggle = () => { if (!a.paused) return a.pause(); if (a.error) a.load(); a.play().catch((e) => { if (e.name !== 'AbortError') tm.textContent = T(a.error ? '聲音載入失敗，請再按一次' : '無法播放'); name(tm.textContent); }); };
    pp.addEventListener('click', toggle); const name = (s) => { if (ori) ori.textContent = s; }; ori?.addEventListener('click', toggle); fig.addEventListener('click', (e) => { if (e.target.closest('.gw:not(.mine) svg.grid')) toggle(); });
    a.addEventListener('waiting', () => { slow = true; tm.textContent = T('載入中……'); name(tm.textContent); }); a.addEventListener('playing', () => { slow = false; name('❚❚ ' + T('聽原本的聲音')); }); a.addEventListener('play', () => { drop(); stopAll(a); pp.textContent = '❚❚'; pp.setAttribute('aria-label', T('暫停')); box.classList.add('on'); tick(); seen(); });
    a.addEventListener('pause', () => { pp.textContent = '▶'; pp.setAttribute('aria-label', T('播放')); box.classList.remove('on'); slow = false; name('▶ ' + T('聽原本的聲音')); show(); seen(); });
    a.addEventListener('ended', () => { a.currentTime = 0; show(); const g = $('.gw', box.closest('figure')); if (g) g.scrollLeft = 0; }); a.addEventListener('seeked', show); a.addEventListener('loadedmetadata', show); a.addEventListener('error', () => { tm.textContent = T('聲音載入失敗'); });
    bar.addEventListener('input', () => { drag = true; bar.style.setProperty('--k', bar.value / 10 + '%'); tm.textContent = mmss(bar.value / 1000 * len()); });
    bar.addEventListener('change', () => { drag = false; const t = bar.value / 1000 * len(); if (a.readyState) a.currentTime = t; else { a.addEventListener('loadedmetadata', () => { a.currentTime = t; }, { once: true }); a.load(); } });
  });
  const copy = (b) => { const t = b.closest('pre').querySelector('code').dataset.code, ok = () => { b.textContent = T('已複製'); setTimeout(() => { b.textContent = T('複製'); }, 1500); }, old = () => { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); ok(); }; navigator.clipboard ? navigator.clipboard.writeText(t).then(ok, old) : old(); };
  document.addEventListener('click', (e) => { const b = e.target.closest('.cp'); if (b) copy(b); });
  speak(lang); addEventListener('hashchange', go); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
}

// Colours for Morlam code: one place for the lesson pages, the editor and the beat grid. No imports, so a page can load it as a plain script and node can import it.
// Instruments are coloured by the job they do, the same colour in the code and in the grid; what you type between quotes is green, silence is dim.
(() => {
  const FAM = { d: 'kick snare clap hat tom crash klong ramana ching krap chapyai hardkick impact quake', m: 'phin phinelec khaen so wot ponglang ranat khong', b: 'haisong sawbass sub808 acid reese bass', e: 'strings hollow fuzz beam supersaw pluck lead cosmos toll zap droplet stars whistle bell stab chip buzz anthem synth pad organ lofi riser faller fizz', v: 'sing voice' };
  const of = Object.fromEntries(Object.entries(FAM).flatMap(([f, s]) => s.split(' ').map((k) => [k, 'i-' + f])));
  const WORD = new Set('setcpm setcps lai stack section song all slider function return const let'.split(' '));
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const tag = (c, s) => (c && s.trim() ? `<i class="${c}">${esc(s)}</i>` : esc(s));
  const notes = (s) => s.replace(/([~_]+)|([^~_]+)/g, (_, r, t) => tag(r ? 'r' : 's', r ?? t));
  const RE = /(\/\/.*)|(`[^`]*`?|'[^'\n]*'?|"[^"\n]*"?)|(\d*\.?\d+)|(\.\s*)?([A-Za-z_]\w*)|([\s\S])/g;
  let whole = false;   // on a page that is only read: a line breaks between bars, never inside one
  const bars = (s) => (whole ? s.split(/( {2,}|\n)/).map((b) => (b.trim() && b.length < 52 ? `<span class="nb${b.length < 25 ? '' : ' far'}">${notes(b)}</span>` : notes(b))).join('') : notes(s));
  function paint(code) {   // code → html, the text itself unchanged
    let at = 0;
    return code.replace(RE, (all, note, str, num, dot, word, other, i) => {
      if (note) return tag('c', note); if (str) return bars(str); if (num) return tag('s', num); if (!word) return esc(other ?? all);
      const next = code.slice(i + all.length), start = /(^|\n)[ \t]*$/.test(code.slice(0, i));
      if (dot) return esc(dot[0]) + esc(dot.slice(1)) + (/^\s*\(/.test(next) || !next.trim() ? tag('f', word) : esc(word));
      const name = word.replace(/^_/, ''); if (start && /^\s*:/.test(next)) return tag(word[0] === '_' ? 'p off' : 'p', word);
      const own = name !== 'sing' && (/^\(/.test(next) || /\bfunction\s+$/.test(code.slice(0, i)));   // name( ) is something the song made itself, also when an instrument has that name
      return of[name] && !own ? tag(of[name], word) : WORD.has(word) ? tag('f', word) : esc(word);
    });
  }
  // one html per line, the colours closed and opened again at each line break; `fold` adds places where a long line may break on a page that is only read
  paint.lines = (code, fold) => {
    whole = !!fold; let h = paint(code); whole = false; if (fold) h = h.replace(/\((?:[^()<>'"`\n]|<i class="s">[\d.]+<\/i>){1,8}\)/g, '<span class="nb">$&</span>').replace(/(?<!\.)\.(?=<i class="f">)/g, '<wbr>.').replace(/\) \{/g, ')\u00a0{');
    let open = ''; return h.split('\n').map((l) => { const all = open + l, t = [...all.matchAll(/<(\/?)i\b[^>]*>/g)].pop(); open = t && !t[1] ? t[0] : ''; return all + (open ? '</i>' : ''); });
  };
  const NOTATION = /^[\dxXgot~_[\](){}<>,'"*.!:+\-|\s]+$/;
  paint.inline = (t) => /^(?:(?=.*[a-z]{2})[a-z]+(?: [a-z]+)+|to|got|got to)$/.test(t) ? esc(t) : (NOTATION.test(t) && !/^[()\s.]+$/.test(t)) || /^\d['-]?:\w+$/.test(t) || /^[a-g][#b]?\d?~?(?:\s*[a-g~_][#b]?\d?)*$/.test(t) || /^(?:\d?[#b][-']?)$/.test(t) ? (t.includes(':') ? tag('s', t) : notes(t)) : paint(t);   // a bit of code inside a sentence, often bare notation
  paint.family = (k) => of[k] ?? '';
  globalThis.__paint = paint;
})();

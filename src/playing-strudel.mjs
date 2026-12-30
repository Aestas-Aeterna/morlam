// The playing standard on its own (without the whole Morlam language): paste into strudel.cc and any Strudel code can use it
//   note("a3 c4 d4 e4").s("phin_rs").phinstyle(.7)
//   note("a4 c5 d5 g5").s("khaen").clip(1).khaenstyle(.5, { avoid: 'grace' })
//   note("a4 ~ c5 d5").s("ranat").ranatstyle(.6).art("auto ~ roll auto")
import { makePlayer, PLAYING, PLAYING_VERSION } from './playing.mjs';
import { installFade } from './fade.mjs';
const g = globalThis;
// beats in a bar: Strudel does not know it; code() always writes globalThis.morlamBeats (3 for a song in 3)
const beats = () => (Number.isInteger(g.morlamBeats) && g.morlamBeats > 0 ? g.morlamBeats : 4);
const bpm = () => { try { const c = g.getCps?.(); if (c) return c * 60 * beats(); } catch (e) {} return 135; };
const hasSample = (b) => { try { const m = g.soundMap?.get?.(); return !m || b in m; } catch (e) { return true; } };
const { playStyle } = makePlayer(g, { getBpm: bpm, getBeats: beats, hasSample });
const list = (v) => (v == null ? undefined : [].concat(v).join(' ').split(/[\s,]+/).filter(Boolean));
if (typeof g.Pattern.prototype.art !== 'function') g.register('art', (a, pat) => pat.set({ art: a }));
for (const name of Object.keys(PLAYING)) {
  g.Pattern.prototype[name + 'style'] = function (amount, opts) {
    const o = opts && typeof opts === 'object' ? { ...opts, use: list(opts.use), avoid: list(opts.avoid) } : undefined;
    return playStyle(name, amount, this, o);
  };
}
installFade(g);   // .fade() .fadeIn() .fadeOut(), which code() writes
// code that went through Morlam's preprocess() marks strings with __s(text, place); here it only gives the text back
if (typeof g.__s !== 'function') g.__s = (x) => x;
g.MORLAM_PLAYING = { version: PLAYING_VERSION, profiles: PLAYING };

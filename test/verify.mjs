// Morlam 語言驗證: 在 Node 用 @strudel/core 查詢 pattern, 檢查每個功能的輸出
import { M, q, S } from './setup.mjs';
import { PLACES, settings } from '../src/space.mjs';
const { phin, khaen, ching, kick, so, ponglang, haisong, klong, wot, hat, clap, bass, ranat, stack, section, song, explain, code, setcpm, lai } = M;
let pass = 0, fail = 0;
const { runMorlam: runNaN } = await import('../src/node-run.mjs');
const ok = (cond, name, extra = '') => { if (cond) pass++; else { fail++; console.log('✗', name, extra); } };
const notes = (p, a = 0, b = 1) => { const seen = new Set(); return q(p, a, b).filter(h => h.value.note != null && !['sine','white','brown'].includes(h.value.s) || (h.value.note > 40 && h.value.s === 'sine')).map(h => [h.whole.begin.valueOf(), Math.round(h.value.note)]).filter(([b, n]) => { const k = b + ':' + n; if (seen.has(k)) return false; seen.add(k); return true; }).map(x => x[1]); };
const throwsMorlam = (fn, re) => { try { fn(); return false; } catch (e) { return e.name === 'MorlamError' && (!re || re.test(e.message)) ? e.message : false; } };

setcpm(135/4); lai('yai');
// 1. 記譜: 一組字＝一拍
ok(JSON.stringify(notes(phin.plain().play('ล ด ร ม'))) === JSON.stringify([69, 60, 62, 64]), 'Thai solfege fixed-do');
ok(JSON.stringify(notes(phin.plain().play("ล ด' ร' ม'"))) === JSON.stringify([69, 72, 74, 76]), 'octave marks');
ok(JSON.stringify(notes(phin.plain().play('1 2 3 4'))) === JSON.stringify([69, 72, 74, 76]), 'degrees in lai yai around phin center', notes(phin.plain().play('1 2 3 4')));
ok(JSON.stringify(notes(khaen.plain().play('1 2 3 4 5 6'), 0, 2).slice(0,6)) === JSON.stringify([69, 72, 74, 76, 79, 81]), 'degrees on khaen', notes(khaen.plain().play('1 2 3 4 5 6'),0,2));
ok(JSON.stringify(notes(phin.plain().play('a4 c5 eb5 g5'))) === JSON.stringify([69, 72, 75, 79]), 'letter names');
// 一拍切成幾份
{ const h = q(phin.plain().play('ลลลล ~ ~ ~')); ok(h.length === 4 && h[1].whole.begin.valueOf() === 1/16, '4 notes in one beat = 16ths'); }
// 三連音
{ const h = q(phin.plain().play('มลฟ ~ ~ ~')); ok(h.length === 3 && Math.abs(h[1].whole.begin.valueOf() - 1/12) < 1e-9, 'triplet'); }
// 延長跨拍
{ const h = q(phin.plain().play('ล _ _ ด')); ok(h.length === 2 && h[0].whole.end.valueOf() === 3/4, 'hold across beats'); }
// 休止開頭
{ const h = q(phin.plain().play('_ ล ~ ด')); ok(h.length === 2 && h[0].whole.begin.valueOf() === 1/4, 'leading dash = rest'); }
// 多 bars → slow
{ const p = phin.plain().play('ล ด ร ม  ซ ล ด\' ร\''); ok(notes(p, 0, 2).length === 8 && notes(p, 0, 1).length === 4, '8 beats = 2 bars'); }
// 和弦
{ const n = notes(khaen.plain().play('[ล,ม] _ _ _')); ok(n.length === 2 && n.includes(69) && n.includes(64), 'chord with +', n); }
// lai noi 換調
lai('noi');
ok(JSON.stringify(notes(khaen.plain().play('1 2 3 4'))) === JSON.stringify([74, 77, 79, 81]), 'lai noi degrees', notes(khaen.plain().play('1 2 3 4')));
lai('yai', 'G');
ok(notes(khaen.plain().play('1 ~ ~ ~'))[0] === 67, 'G khaen lai yai center G', notes(khaen.plain().play('1 ~ ~ ~')));
ok(notes(khaen.plain().play('ล ~ ~ ~'))[0] === 67, 'Thai solfege follows khaen key');
ok(notes(khaen.plain().play('a4 ~ ~ ~'))[0] === 69, 'letter names do not transpose');
lai('yai');
// 2. 打擊
{ const h = q(ching.groove('chingchap')); ok(h.length === 8, 'chingchap 8 hits/bar', h.length); }
{ const h = q(kick.groove('four')); ok(h.length === 4 && h[0].value.velocity === 1 && h[1].value.velocity < 1, 'kick four with accent'); }
{ const h = q(klong.hit('x~t~ xt~t')); ok(h.length >= 5, 'klong strokes', h.length); }
// 擊法音節
{ const h = q(ching.hit('ching chap ching chap')); ok(h.length === 4 && h[0].value.s === 'ching_rs' && h[1].value.s === 'chap_rs', 'stroke syllables ching/chap'); }
{ const h = q(klong.hit('tum pa [tum pa] ~')); ok(h.length === 4, 'drum syllables (one rebuilt sample each)', h.length); }
{ const h = q(klong.hit('x g t ghost')); ok(h.length === 4 && h.filter((x) => x.value.s === 'klong_hang_ghost').length === 2, 'klong ghost stroke', h.map((x) => x.value.s)); }
{ const h = q(M.ramana.hit('tung ting tak ~')); ok(h.map((x) => x.value.s).join() === 'ramana,ramana_ting,ramana_tak', 'ramana strokes', h.map((x) => x.value.s)); }
{ const h = q(M.ramana.groove('phloen')); ok(h.length > 8, 'ramana groove'); }
{ const h = q(M.organ.play('[1,3,5] _ 2 ~')); ok(h.length === 4 && h[0].value.s === 'organ' && h[0].value.attack === 0.008, 'organ chord', h.length); }
{ const h = q(haisong.play('1 5-')); ok(h[0].value.s === 'haisong_rs' && h[0].value.clip === 1, 'haisong rebuilt', h[0].value.s); }
{ const h = q(M.krap.hit('x x')); ok(h[0].value.s === 'krap_rs' && h[0].value.n !== h[1].value.n, 'krap rebuilt variants'); }
{ ok(M['รำมะนา'] && M['ออร์แกน'], 'thai names for ramana and organ'); }
{ M.setcpm(120/4); M.lai('yai'); const v = M.sing('we move a-fter dark\nci-ty lights a-live', '1 1 3 5  6 _ ~ ~  5 5 3 2  1 _ ~ ~', { breaths: false });
  // the line starts PRE (0.25 s = half a beat at 120) before its first vowel, and begin skips lead - PRE
  const h = v.queryArc(-1, 3).filter((x) => x.hasOnset() && x.whole.begin.valueOf() >= -0.2); const r0 = h[0].value.sing;
  const vowelAt = (x) => x.whole.begin.valueOf() * 2 + 0.4 - x.value.begin * x.value.sing.total;
  ok(h.length === 2 && Math.abs(vowelAt(h[0])) < 1e-9 && Math.abs(vowelAt(h[1]) - 4) < 1e-9 && h[0].whole.begin.valueOf() === -0.125 && r0.notes.length === 5 && r0.notes[4].dur === 1 && r0.total === 4 && h[0].value.s === 'sung_' + r0.key, 'sing(): one event per line, timing in seconds from tempo', h.map((x) => x.whole.begin.valueOf()));
  // syllable 2 ("move", beat 1): starts min(0.2, half of 0.5 s) = 0.2 s before its vowel
  const y = v.syllables().queryArc(0, 1).filter((x) => x.hasOnset()); ok(y.length >= 3 && Math.abs(y[0].whole.begin.valueOf() - 0.15) < 1e-9 && Math.abs(y[0].value.begin - (0.4 + 0.5 - 0.2) / 4) < 1e-9 && y[0].value.lyric === 'move', 'sing().syllables(): cut at the syllables', y.map((x) => [x.value.lyric, x.whole.begin.valueOf(), x.value.begin]));
  ok(v.syllable('0 0 2').queryArc(0, 1).map((x) => x.value.lyric).join() === 'we,we,a', 'sing().syllable(indexes)');
  M.setcpm(100/4); const w = M.sing('we move a-fter dark', '1 1 3 5  6 _ ~ ~'); ok(w.queryArc(0, 1)[0].value.s !== h[0].value.s && w.queryArc(0, 1)[0].value.sing.notes[0].dur === 0.6, 'a new tempo is a new render'); M.setcpm(135/4);
  ok((() => { try { M.sing('a b c', '1 2'); } catch (e) { return /3 syllables but the melody has 2 notes/.test(e.message); } })(), 'sing(): syllable and note counts must match');
  ok(M.sing('we move after dark', '1 1 3 5  6 _ ~ ~')._lines[0].syls.map((x) => x.text).join() === 'we,move,af,ter,dark', 'sing(): words split into syllables by the dictionary');
  ok((() => { try { M.sing('city lights\nalive', '1 1 3\n5'); } catch (e) { return /line 2 "alive" has 2 syllables \(a·live\) but its melody has 1 note/.test(e.message); } })(), 'sing(): a mismatch names the line and shows the syllables');
  const sl = M.sing('the hours', '1 (23)')._lines[0].render.notes; ok(sl.length === 3 && sl[2].text === '-' && sl[1].wi === 1, 'sing(): a slur is one syllable over several notes', sl);
  const dr = M.sing('remember the morning'); ok(dr._lines[0].syls.length === 6 && dr.__melody.split(' ').filter((g) => g !== '~').length >= 4, 'sing() without a melody drafts one from the stress', dr.__melody);
  const g = M.sing('we move after dark', '1 1 3 5  6 _ ~ ~'); ok(g.guide().queryArc(0, 2).filter((x) => x.hasOnset()).map((x) => x.value.note).join() === '57,57,62,67,69', 'sing().guide() plays the syllables as tones');
  ok(M.sing('a b\nc d', '1 2\n3 4').line(1)._lines.map((l) => l.text).join() === 'c d', 'sing().line(n)');
  ok(M.explain(g).includes('|we==moveaf==ter=|'), 'explain() shows the syllables on the beat grid', M.explain(g));
  M.setcpm(120/4); ok(M.tapRhythm([0, 0.5, 1.0, 1.25, 1.5], { notes: [1, 1, 3, 5, 6] }) === '1 1 [3 5] 6  _ ~ ~ ~', 'tapRhythm() turns taps into notation', M.tapRhythm([0, 0.5, 1.0, 1.25, 1.5], { notes: [1, 1, 3, 5, 6] })); M.setcpm(135/4);
  ok((() => { try { M.sing('hi', '1', { voice: 'x' }); } catch (e) { return /one voice/.test(e.message); } })(), 'sing() has one voice');
  ok((() => { try { M.sing('ไป', '1'); } catch (e) { return /not English/.test(e.message); } })(), 'sing(): non-English lyrics give an English error'); }
{ ok(M.phin.play('1 2').lastOf(2, 'ply') && S.pure(1).lastOf(2, 'rev').queryArc(0, 2).length === 2, "Strudel's lastOf takes a change name"); }
{ const { runMorlam } = await import('../src/node-run.mjs'); const { lint } = await import('../src/glue.mjs');
  ok(lint("drum: kick.groove('four')\ndrum: hat.groove('offbeat')")[0]?.text.includes('also on line 1'), 'lint: a name used twice');
  ok(lint("kick.groove('four')\nhat.groove('offbeat')")[0]?.text.includes('only the last one plays'), 'lint: several unnamed lines');
  ok(lint("setcpm(120/4)\nconst x = stack(\n  kick.groove('four'))\nd: x\n  .gain(.5)").length === 0, 'lint: no false alarms');
  const E = (c) => runMorlam(c).error ?? '';
  ok(/return/.test(E("function d() { kick.groove('four') }\nx: d()")), 'error: function without return', E("function d() { kick.groove('four') }\nx: d()"));
  ok(/khaen\.drone\(\)/.test(E('k: khaen.drone')), 'error: action without ( )');
  ok(/curly quote; type '/.test(E("phin.play(‘1 2’)")), 'error: curly quote names the key');
  ok(/full-width mark; type :/.test(E("drum： kick.groove('four')")), 'error: full-width mark names the key');
  ok(/~ is a rest/.test(E("kick.hit('1')")), 'error: rhythm hint says ~ is a rest');
  ok(/"noise" is not an instrument/.test(E("noise.hit('x')")), 'error: not an instrument'); }
{ const { runMorlam } = await import('../src/node-run.mjs');
  const r = runMorlam("setcpm(120/4)\nsong(section('words', 4, sing('walking home tonight', '12 32 3 ~')), section('answer', 4, khaen.drone()))");
  const on = r.pattern.queryArc(-1, 8).filter((x) => x.hasOnset() && x.value.sing).map((x) => x.whole.begin.valueOf());
  ok(on.join() === '-0.125,0.875,1.875,2.875,7.875', 'song(): a sung line on a section\'s first beat starts just before it, not at the section end', on); }
{ M.setcpm(100/4); M.lai('yai');
  const b = M.sing('we move\nafter dark', '1 1 ~ ~  5 5 3 ~'); const r0 = b._lines[0].render, r1 = b._lines[1].render;
  ok(r0.breath === 'in' && r0.lead === 0.8 && r1.breath === 'in' && Math.abs(b._lines[0].preBeats - 1) < 1e-9, 'sing(): a line after a rest of a beat or more starts with a breath in', [r0.breath, r0.lead, b._lines[0].preBeats]);
  const c = M.sing('we move after dark', '[1 1] [3 5] 6 _'); ok(!c._lines[0].render.breath, 'sing(): no breath when there is no rest before the line');
  const h = M.sing('we go', '1 3 _ ~').harmony(2); const keys = new Set(h.queryArc(0, 1).filter((x) => x.hasOnset()).map((x) => x.value.sing.notes.filter((n) => n.text).map((n) => n.midi).join()));
  ok(keys.has('57,62') && keys.has('62,67'), '.harmony(2): every number two lai steps up', [...keys]);
  const n0 = M.state.sung.length; const v = M.sing('we go', '1 3 _ ~').vibmod(0); ok(v._lines[0].render.vibmod === 0 && M.state.sung.length === n0 + 1, '.vibmod(0) goes to the singer and replaces its sing() in state.sung');
  const hd = new Set(M.sing('we go', '1 3 _ ~').harmony(-2).queryArc(0, 1).filter((x) => x.hasOnset()).map((x) => x.value.sing.notes.filter((n) => n.text).map((n) => n.midi).join()));
  ok(hd.has('52,57'), '.harmony(-2): below 1 it wraps into the lower octave', [...hd]);
  ok(M.sing('we go', '1 3 _ ~').double().queryArc(0, 1).some((x) => x.value.sing?.notes[0].midi === 45), '.double(): an octave lower'); M.setcpm(135/4); }
{ const { runMorlam } = await import('../src/node-run.mjs'); ok(runMorlam("await samples({ v: 'v.wav' }, 'vocals/')\nsong(section('a', 8, s('v').slow(8)))").ok, 'morlam check with await samples()'); }
{ const { preprocess } = await import('../src/glue.mjs'); const t = preprocess('a.gain(slider(.5, 0, 1)).bright(slider(.7))\nconst x = `1 ${y}`\nreturn `z`\ng`w`');
  ok(t.includes('__slider(0, .5, 0, 1)') && t.includes('__slider(1, .7)') && t.includes('__t`1 ${y}`') && t.includes('return __t`z`') && t.includes('g`w`'), 'preprocess numbers sliders and tags backtick strings', t); }
{ globalThis.__morlamSliders = { 0: 0.2 }; const s = M.__slider(0, .5, 0, 1); ok(q(M.phin.play('1 1').gain(s))[0].value.velocity < 0.3, 'slider reads the live value'); delete globalThis.__morlamSliders;
  ok(q(M.phin.play('1').gain(M.slider(.5, 0, 1))).length >= 1 && M.code(M.phin.plain().play('1').gain(M.slider(.5, 0, 1))).includes('slider(0.5, 0, 1)'), 'slider in Node and code()'); }
{ let e; try { M.knob('x', .5); } catch (x) { e = x; } ok(e && /old name; write slider/.test(e.message), 'knob is an old name'); }
{ const v = q(M.phin.play('1').scope())[0].value; ok(v.viz === 'scope' && v.analyze === 'phin' && q(M.kick.groove().pianoroll())[0].value.viz === 'pianoroll', 'inline visual methods tag notes'); }
{ const mix = () => M.stack(M.khaen.plain().play('1 2'), M.phin.plain().play('1 2').gain(.5)), lv = (p) => q(p).map((h) => (h.value.gain ?? 1) * (h.value.velocity ?? 1)).sort((a, b) => a - b), same = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
  const want = lv(mix().gain(.5)), all = { '.outdoor': (p) => p.outdoor(20), '.indoor': (p) => p.indoor(4), '.room': (p) => p.room(.3), '.lpf': (p) => p.lpf(900), 'two steps': (p) => p.lpf(900).outdoor(20) };
  for (const [n, f] of Object.entries(all)) { ok(same(lv(f(mix()).gain(1)), lv(mix())), `stack()${n}(…).gain(1) changes nothing`); ok(same(lv(f(mix()).gain('<.5>')), want) && same(lv(f(mix()).gain(.5)), want) && same(lv(f(mix().gain(.5))), want), `stack(): .gain() before or after ${n} is the same`); }
  const sec = () => M.section('a', 2, mix()), so = M.song(sec().gain(.5), sec());
  ok(same(lv(sec().gain(.5)), want) && same(lv(sec().outdoor(20).gain(.5)), want) && same(lv(M.section('a', 2, mix().outdoor(20).gain(.5))), want), 'section().gain() keeps mix levels');
  ok(same(lv(so), want) && same(lv(M.song(sec()).gain(.5)), want) && same(lv(M.song(sec()).outdoor(20).gain(.5)), want), 'song().gain() keeps mix levels, and a quieter section still goes into song()'); }
{ const a = q(M.stack(M.kick.groove('four'))), b = q(M.stack(M.kick.groove('four')).gain(.5)); ok(b[0].value.velocity < a[0].value.velocity && b[0].value.gain === a[0].value.gain, 'band().gain() keeps mix levels'); }
{ const { runMorlam } = await import('../src/node-run.mjs'); const r = runMorlam("function beat(e) { return stack(kick.groove('four')).gain(e) }\nconst tag = (n) => `1 ${n} 3`\ndrums: beat(.5)\n_lead: phin.play('1 2')\nmel: phin.play(tag(2))");
  ok(r.ok && Object.keys(r.pattern._named ?? {}).join() === 'drums,mel', 'named parts (labels), _ mutes, functions and template strings', r.error ?? Object.keys(r.pattern._named ?? {})); }
{ const b = M.stack(M.kick.groove('four'), M.hat.groove('offbeat'), M.ching.groove('chingchap')).bank('tr808'); const ss = new Set(q(b).map((h) => h.value.s)); ok(ss.has('tr808_bd') && ss.has('tr808_hh') && ss.has('ching_rs') && q(b).every((h) => h.value.bank === undefined), 'band().bank() reaches the drum-kit members', [...ss]); }
{ let e; try { M.stack(M.ching.groove()).bank('tr808'); } catch (x) { e = x; } ok(e && /drum kits/.test(e.message), 'band().bank() without drum kits is an error'); }
{ const n = q(haisong.play('1 _ _ _ ')).length; const p = q(haisong.play('1 _ _ _ ').avoid('roll')).length; ok(n >= 15 && p === 1, 'haisong re-plucks long notes (roll), .avoid(roll) plays one', [n, p]); }
{ const h = q(ching.hit('CHAP ~ ~ ~')); ok(h[0].value.velocity === 1, 'uppercase syllable = accent'); }
// 3. drone
{ const h = q(khaen.drone().timbre('synth')); ok(JSON.stringify(h.map(x=>x.value.note).sort()) === JSON.stringify([76, 81]), 'khaen drone E5+A5 for yai', h.map(x=>x.value.note)); }
{ const h = q(khaen.drone()); ok(h.length === 1 && h[0].value.s === 'khaen_drone' && h[0].value.n === 0, 'khaen drone uses khaen_drone sample (A)', JSON.stringify(h[0]?.value)); }
lai('sutsanaen');
{ const h = q(khaen.drone().timbre('synth')); ok(JSON.stringify(h.map(x=>x.value.note).sort()) === JSON.stringify([67, 79]), 'drone sutsanaen G4+G5'); }
{ const h = q(khaen.drone()); ok(h[0]?.value.n === 3, 'khaen_drone key G for sutsanaen'); }
{ const p = khaen.play('1 2 3 5'); ok(q(p).some(x => x.value.s === 'khaen_drone' && x.value.n === 3), 'khaen melody brings its own drone in lai key'); ok(/key: 'g'/.test(p.code()), 'code() carries drone key'); }
lai('yai');
{ const h = q(phin.drone()); ok(h.length >= 4, 'phin open-string drone', h.length); }
// 4. 曲庫
{ const p = ponglang.tune('noksai'); const n = notes(p, 0, 8); ok(n.length > 80, 'tune noksai 8 bars', n.length); ok(n[0] === 64, 'noksai starts on e4', n[0]); }
{ const p = phin.tune('phloen3'); ok(notes(p, 0, 1).length > 3, 'tune phloen 3'); }
{ const p = ponglang.tune('lib43'); ok(notes(p, 0, 2).length > 5, 'library tune with auto octave'); }
// 5. 異音 follow
{ const mel = ponglang.plain().play('~ม ซล ลด\' ซล'); const f = so.plain().follow(mel, 'beat'); const n = notes(f); ok(n.length === 4, 'follow beat = 4 notes', n); ok(n[1] % 12 === 9 && n[3] % 12 === 9, 'end-weighted sampling picks A at end of beats', n); }
{ const mel = ponglang.plain().play('~ม ซล ลด\' ซล'); const f = haisong.follow(mel, 'twobeats').plain(); const n = notes(f); ok(n.length === 2 && n[0] <= 55, 'bass follows in low register', n); }
// 6. 修改
{ ok(notes(phin.plain().play('ล ~ ~ ~').up())[0] === 81, 'up()'); ok(notes(phin.plain().play('ล ~ ~ ~').down(2))[0] === 45, 'down(2)'); }
{ const h = q(phin.plain().play('ล ล ล ล').gain(.5)); ok(h.every(x => x.value.velocity === .5), 'gain'); }
{ const p = phin.plain().play('ล ด ร ม').chan(3); ok(notes(p, 0, 1).length === 2, 'chan 3 slower'); }
{ const p = phin.plain().play('ล ด ร ม').chan(1); ok(notes(p, 0, 1).length === 8, 'chan 1 faster'); }
{ const p = phin.plain().play('ล ด ร ม').lastOf(2, 'fast'); ok(notes(p, 0, 1).length === 4 && notes(p, 1, 2).length === 8, 'lastOf(2, fast) on last bar'); }
{ const p = kick.groove('four').fill(2, 'xxxx xxxx xxxx xxxx'); ok(q(p, 0, 1).length === 4 && q(p, 1, 2).length === 16, 'fill every 2'); }
// Strudel 方法仍然保持 Part (可以接 Morlam 方法)
{ const p = phin.plain().play('ล ด ร ม').fast(2).gain(.3); ok(p._morlam && notes(p).length === 8 && q(p)[0].value.velocity === .3, 'strudel methods stay chainable'); }
{ const p = phin.plain().play('ล ด ร ม').room(.5); ok(q(p)[0].value.room === .5, 'room via proxy'); }
// 7. 合奏與 sections
{ const b = stack(khaen.drone(), phin.play('ล ด ร ม'), kick.groove()); ok(q(b).length >= 8, 'band'); }
{ const intro = section('前奏', 2, khaen.drone()); const main = section('主奏', 4, phin.plain().play('ล ด ร ม'), kick.groove());
  const s = song(intro, main);
  ok(q(s, 0, 1).every(h => h.value.s === 'khaen_drone'), 'song: intro only drone');
  ok(q(s, 2, 3).length === 8, 'song: main section at bar 3', q(s,2,3).length);
  ok(q(s.from('主奏'), 0, 1).filter(h => [69,60,62,64].includes(h.value.note)).length === 4, 'from()');
  const ex = explain(s); ok(/前奏: bars 1–2/.test(ex) && /主奏: bars 3–6/.test(ex), 'explain song');
  const c = code(s); ok(/arrange\(/.test(c) && /\[2, stack/.test(c), 'code song');
  ok(q(s, 6, 7).length > 0, 'song loops'); }
// times()
{ const a = section('a', 1, kick.groove()); const s = song(a.times(2), section('b', 1, phin.plain().play('ล ล ล ล'))); ok(notes(s, 2, 3).length === 4 && q(s,1,2).every(h=>h.value.note!==69), 'times()'); }
// 8. 等價性: code() 產生的 Strudel 程式碼在 Strudel 裡跑出一樣的音
{ const p = phin.plain().play("ล ด' ร'ม' ซ'_  ~ ลซ ม(รด) ล-"); const src = p.code();
  const fn = new Function(...['note','s','stack','silence','gain'], 'return ' + src);
  const ref = fn(S.note, S.s, S.stack, S.silence, S.gain);
  const a = q(p, 0, 2).map(h => [h.whole.begin.valueOf(), h.value.note]); const b = q(ref, 0, 2).map(h => [h.whole.begin.valueOf(), typeof h.value.note === 'string' ? S.noteToMidi(h.value.note) : h.value.note]);
  ok(JSON.stringify(a) === JSON.stringify(b), 'code() equivalent to Morlam', JSON.stringify(a) + ' vs ' + JSON.stringify(b)); }
// 9. 友善錯誤
ok(throwsMorlam(() => phin.play('ล x ร')), 'error: x in melody');
ok(throwsMorlam(() => phin.play('ล q ร')), 'error: bad char');
ok(throwsMorlam(() => lai('yia'), /yai/), 'did-you-mean lai');
ok(throwsMorlam(() => ching.groove('chinchap'), /chingchap/), 'did-you-mean groove');
ok(throwsMorlam(() => phin.plya, /play/), 'did-you-mean method via proxy');
ok(throwsMorlam(() => M.tempo(120), /setcpm\(120\/4\)/), 'tempo(120) is gone: the error names setcpm(120/4)');
ok(throwsMorlam(() => section(khaen.drone())), 'section needs bars');
ok(throwsMorlam(() => kick.play('ล ด')), 'drum given melody');
ok(throwsMorlam(() => stack(phin)), 'empty part');
ok(throwsMorlam(() => phin.lastOf(4, 'fsat'), /fast/), 'did-you-mean change');
ok(M.explainError(new ReferenceError('khean is not defined')).includes('khaen'), 'ReferenceError → khaen');
// 10. 警告
{ const p = phin.play('ล ด ร'); const ex = p.explain(); ok(/not a multiple of 4/.test(ex), 'warn beats not multiple of 4'); }
{ const p = haisong.play("ล' ด'' ร'' ม''"); ok(/outside/.test(p.explain()), 'range warning'); }
// 11. 每件樂器都能建出來
for (const name of Object.keys(M).filter(k => M[k]?._morlam)) {
  const p = M[name];
  const built = p.def.kind === 'drum' ? p.hit('x ~ x ~') : p.play('1 2 3 5');
  try { q(built, 0, 1); pass++; } catch (e) { fail++; console.log('✗ build', name, e.message); }
}
// 12. 合成模式
{ M.state.prefer = 'synth'; M.state.version++; const h = q(phin.play('ล ด ร ม')); ok(h.length && h[0].value.s === 'sawtooth', 'synth fallback phin', h[0]?.value.s); M.state.prefer = 'rebuilt'; M.state.version++; }
// 13. 演奏規格 (playing.mjs): 自動＋自己指定
{ const { PLAYING, checkProfile } = await import('../src/playing.mjs');
  for (const [n, pr] of Object.entries(PLAYING)) { const e = checkProfile(n, pr); ok(!e.length, `profile ${n} valid`, e.join('; ')); }
  ok(checkProfile('x', { connect: { mode: 'blow' }, ornaments: [{ technique: 'tril' }] }).length === 2, 'checkProfile catches mistakes');
  const h = q(phin.play('ม:slide ร:grace ซ:shake ล:plain'));
  ok(h.some(x => x.value.s === 'phin_slide') && h.some(x => x.value.s === 'phin_bend'), 'manual slide/bend marks use technique samples');
  ok(h.filter(x => x.whole.begin.valueOf() < 0.25 && x.whole.begin.valueOf() > 0.2).length === 1, 'manual grace adds lead-in note');
  const k = q(khaen.play('1 2 3 5'));
  const kn = k.filter(x => x.value.s === 'khaen');
  ok(kn.slice(1).every(x => x.value.begin >= 0.05 && x.value.attack <= 0.035) && new Set(kn.map(x => x.value.begin.toFixed(3))).size > 2, 'khaen breath: connected notes, varied sample start');
  ok(k.filter(x => x.value.s === 'khaen_drone').length === 1, 'khaen melody: one drone breath per bar');
  ok(q(stack(khaen.drone(), khaen.play('1 2 3 5'))).filter(x => x.value.s === 'khaen_drone').length === 1, 'band dedupes khaen drone');
  { const ph = q(phin.plain().play('ลดรม ลดรม ลดรม ลดรม').style(.01), 0, 1); ok(ph.some(x => x.value.s === 'phin_rs_p') && ph.some(x => x.value.s === 'phin_rs_f' || x.value.s === 'phin_rs'), 'phin velocity layers (soft off-beats use _p)', ph.map(x => x.value.s).join(' ')); }
  ok(!q(khaen.play('1 2 3 5').style(.5, { drone: false })).some(x => x.value.s === 'khaen_drone'), 'drone: false');
  { const sy = q(khaen.play('1 2 3 5').timbre('synth')); ok(sy.some(x => x.whole.end.sub(x.whole.begin).valueOf() === 1) && !sy.some(x => x.value.s === 'khaen_drone'), 'synth mode drone uses notes'); }
  ok(!q(ponglang.play('1 _ _ _ 2 3 5 6').avoid('roll'), 0, 1).some(x => x.whole.end.sub(x.whole.begin).valueOf() < 0.1), 'avoid roll');
  ok(q(ponglang.play('1 _ _ _ 2 3 5 6').style(1), 0, 1).filter(x => x.value.note === 69).length > 4, 'ponglang long note rolls');
  ok(q(ranat.play('1 2 3 5')).some(x => x.value.note === 57), 'ranat plays octaves');
  { lai('yai'); const lo = q(ranat.play('1 2 3 5').down()); ok(lo.some(x => x.value.note === 69) && !lo.some(x => x.value.note < 54), 'ranat parallel goes up when low octave is outside samples', lo.map(x => x.value.note).join(' ')); }
  { const w = q(wot.play('1111 2222 3333 5555 1111 2222 3333 5555'), 0, 2).filter(x => x.value.s === 'wot');
    const tg = w.filter(x => x.value.clip === 0.85); ok(tg.length > 2 && tg.length < w.length * 0.45 && w.filter(x => x.value.begin >= 0.03).length > w.length / 2, 'wot: mostly slurred, ~25% tongued', `${tg.length}/${w.length}`);
    ok(q(wot.play('1111 2222').tongue(0)).every(x => x.value.clip !== 0.85), 'wot .tongue(0) = all slurred');
    ok(q(wot.play('1111 2222').tongue(1)).filter(x => x.value.s === 'wot' && x.value.attack != null && x.value.attack > 0.005).every(x => x.value.clip === 0.85), 'wot .tongue(1) = all tongued');
    ok(/room\(0.3\)\.size\(1\)/.test(wot.play('1 2').code()), 'wind instruments room .3 size 1'); }
  { const v = (p) => q(p, 0, 4).filter(x => x.value.s === 'wot').map(x => x.value.velocity ?? 1);
    const a = v(wot.play('11 22 33 55 66 55 33 22')), b = v(wot.play('11 22 33 55 66 55 33 22').style({ dynamics: 0 }));
    ok(Math.min(...a) < 0.6 && new Set(a.map(x => x.toFixed(2))).size > 6, 'wot dynamics: per-note + phrase velocity'); ok(b.every(x => x === 1), '.style({ dynamics: 0 }) turns it off'); }
  ok(!q(ranat.play('1 2 3 5').style(.7, { parallel: false })).some(x => x.value.note === 57), 'parallel: false');
  ok(q(phin.play('ล ด ร ม').timbre('synth'))[0].value.s === 'sawtooth', '.timbre(synth)');
  ok(throwsMorlam(() => phin.avoid('rol'), /roll/), 'did-you-mean technique');
  ok(throwsMorlam(() => phin.play('* ม')), 'mark before note error');
}
// ── English standard names (Strudel-aligned) and old aliases ──
{
  setcpm(135/4); lai('yai');
  const vel = (p) => q(p).filter((h) => h.hasOnset()).map((h) => h.value.velocity ?? 1);
  const a = vel(phin.plain().play('1 2 3 5').gain(0.5));
  ok(a.length === 4 && a.every((v) => Math.abs(v - 0.5) < 1e-6), '.gain()', a);
  const r = q(phin.plain().play('1 2 3 5').room(0.4)).filter((h) => h.hasOnset());
  ok(r.every((h) => h.value.room === 0.4 && h.value.roomsize === undefined), '.room() is Strudel\'s room alone');
  ok(q(phin.plain().play('1 2').room(.4).size(.6)).every((h) => h.value.roomsize === 0.6), '.room(.4).size(.6) sets the size');
  ok(throwsMorlam(() => phin.play('1').room(.3, .9), /\.room\(0\.3\)\.size\(0\.9\)|\.room\(\.3\)\.size\(\.9\)/), '.room(.3, .9) names .room(.3).size(.9)');
  ok(q(phin.plain().play('1 2 3 5').room(0.4).size(0.9)).every((h) => h.value.roomsize === 0.9), '.room(x, size)');
  ok(q(phin.plain().play('1 2 3 5').delay(0.3)).every((h) => h.value.delay === 0.3 && h.value.delaytime > 0), '.delay()');
  ok(q(phin.plain().play('1 2 3 5').lpf(200)).every((h) => h.value.cutoff === 200), '.bright(0) = lpf 200');
  ok(phin.plain().play('1 2 3 5').lastOf(4, 'fast').code().includes('.lastOf(4, x => x.fast(2))'), '.lastOf(n, change) code');
  ok(phin.plain().play('1 2 3 5').sometimesBy(0.2, 'trail').code().includes('.sometimesBy(0.2,'), '.sometimesBy(p, change)');
  ok(phin.plain().play('1 2 3 5').sometimes('rev').code().includes('.sometimesBy(0.5,'), '.sometimes() = 0.5');
  ok(q(phin.play('1 2 3 5').timbre('synth')).every((h) => !h.value.s || !/_rs/.test(h.value.s)), '.timbre(synth)');
  ok(q(phin.plain().play('1 2 3 5').sound('gm_piano')).every((h) => h.value.s === 'gm_piano'), '.sound(name) = Strudel sound');
  ok(q(phin.plain().play('1 2 3 5').pan(0.2)).every((h) => h.value.pan === 0.2), 'Strudel .pan() passes through');
  ok(M['แคน'] === M.khaen && M['พิณ'] === M.phin && M['ฉิ่ง'] === M.ching, 'Thai instrument aliases');
  ok(/No help/.test(M.help('zzz')) && /Thai name: แคน/.test(M.help('แคน')), 'help in English, Thai alias');
  ok(!/[\u4e00-\u9fff]/.test(explain(stack(phin.play('1 2 3 5'), ching.groove(), khaen.drone())) + M.help() + M.tunes()), 'no Chinese in explain / help / tunes');
  const src = "setcpm(130/4)\nconst a = phin.play('1 2 3')\nconst b = so.play('1 2 3 x')\nstack(a, b)";
  let msg = ''; try { so.play('1 2 3 x'); } catch (e) { msg = M.explainError(e, src); }
  ok(/^Line 3: so\.play\(\): beat 4/.test(msg), 'error says Line N', msg);
  msg = ''; try { phin.play('1 2').gian(1); } catch (e) { msg = M.explainError(e, "setcpm(1/4)\n\nphin.play('1 2').gian(1)"); }
  ok(/^Line 3: [\s\S]*gain/.test(msg), 'method typo error has line + suggestion', msg);
}
// ── one official spelling: old names, wrong forms and Chinese stop with an error that names the right one ──
{
  const err = (fn) => { try { fn(); return ''; } catch (e) { return e.name === 'MorlamError' ? e.message : 'JS:' + e.message; } };
  const P = () => phin.plain().play('1 2 3 5');
  for (const [old, now] of [['loud', 'gain'], ['space', 'room'], ['tone', 'lpf'], ['each', 'lastOf'], ['maybe', 'sometimesBy'], ['left', 'pan'], ['right', 'pan']])
    ok(new RegExp(`\\.${old}\\(\\) is not a Morlam name; write \\.${now}`).test(err(() => P()[old](0.5))), `old .${old}() → error naming .${now}()`);
  ok(/old Morlam name of \.delay/.test(err(() => P().echo(0.5))) && q(P().echo(3, 1 / 8, 0.5), 0, 1).length > q(P(), 0, 1).length, ".echo(.5) names .delay(); Strudel's .echo(3, 1/8, .5) works on a part");
  ok(q(P().mod(12), 0, 1).length === q(P(), 0, 1).length, "Strudel's .mod() reaches a part (Morlam's own changes are _mod)");
  for (const [old, now] of [['double', 'fast'], ['half', 'slow'], ['reverse', 'rev'], ['stutter', 'ply']])
    ok(new RegExp(`"${old}" is an old name; write '${now}'`).test(err(() => P().lastOf(4, old))), `old change '${old}' → '${now}'`);
  ok(/write \.timbre\('synth'\)/.test(err(() => P().sound('synth'))), ".sound('synth') → .timbre");
  ok(/percussion; write kick\.hit/.test(err(() => kick.play('x x x x'))), 'drum .play() → .hit()');
  ok(/write so\.follow/.test(err(() => so.play(P()))), '.play(part) → .follow()');
  for (const [bad, good] of [['1 . 2 3', '~'], ['1 – 2 3', '_'], ['1’ 2 3 5', "'"], ['ลํ ด ร ม', "'"]])
    ok(new RegExp(`write "${good}" instead`).test(err(() => phin.play(bad))), `notation "${bad}" → "${good}"`);
  ok(/lowercase/.test(err(() => phin.play('A4 c5 d5 e5'))), 'uppercase note names → error');
  ok(/write "\~" for a rest/.test(err(() => kick.hit('x . x ~'))), 'rhythm . → "~"');
  ok(/no bar-line mark/.test(err(() => phin.play('1 2 3 4 | 5 6 5 3'))) && /not a bar line/.test(err(() => kick.hit('x x x x | x x x x'))), '| → error (Strudel random choice)');
  ok(/write \[tum pa\]/.test(err(() => klong.hit('tum-pa ~ ~ ~'))), 'tum-pa → [tum pa]');
  ok(q(klong.hit('[tum pa] ~ [tum ~ pa pa] ~')).length === 5 && q(kick.hit('x _ x ~')).length === 2, '[tum pa] splits a beat; _ on a drum');
  { const { convertNotation03: convertNotation } = await import('../tools/convert.mjs'); ok(convertNotation("1 - 3 2 | 5, . 1' -") === "1 _ 3 2  5, ~ 1' _" && convertNotation('tum-pa . | x.t.') === '[tum pa] ~  x~t~' && convertNotation('my own') === 'my own' && convertNotation('0.1.0') === '0.1.0', 'converter', convertNotation("1 - 3 2 | 5, . 1' -")); }
  ok(/"Ching" is not a stroke/.test(err(() => ching.hit('Ching chap . .'))), 'mixed-case syllable → error');
  ok(/"ฉิ่ง" is not a stroke/.test(err(() => ching.hit('ฉิ่ง ฉับ ~ ~'))), 'Thai drum syllables → error');
  ok(/no lai called "Yai"/.test(err(() => lai('Yai'))) && /no lai called "ลายใหญ่"/.test(err(() => lai('ลายใหญ่'))), 'lai: one spelling');
  ok(/not a khaen key/.test(err(() => lai('yai', 'am'))), 'khaen key: uppercase only');
  lai('yai');
  ok(/No tune called "nok sai"/.test(err(() => ponglang.tune('nok sai'))), 'tune: exact id only');
  ok(/one string/.test(err(() => phin.only(['hammer']))), 'techniques: one string');
  const { preprocess } = await import('../src/glue.mjs');
  ok(/^Line 2: "前奏" is Chinese/.test(err(() => preprocess("setcpm(120/4)\nconst a = section('前奏', 4, kick.groove())"))), 'Chinese string → error with line');
  ok(/^Line 3: "主歌" is Chinese/.test(err(() => preprocess("setcpm(120/4)\n// 中文註解可以\nconst 主歌 = 1"))), 'Chinese identifier → error, comments ok');
  ok((() => { try { M.choir.play('a4'); } catch (e) { return /strings/.test(M.explainError(e, "x\nchoir.play('a4')")) && /sing\(\)/.test(e.message); } return false; })(), 'choir is gone and the error says strings');
  ok(/\.pan/.test(M.explainError((() => { try { phin.play('1').left(); } catch (e) { return e; } })(), "x\nphin.play('1').left()")) , 'renamed error has line');
}
// ── electronic part: instruments, kits, scale, bank, duck, glitch, backward ──
{
  const err = (fn) => { try { fn(); return ''; } catch (e) { return e.name === 'MorlamError' ? e.message : 'JS:' + e.message; } };
  M.scale('g:minor');
  for (const n of ['lead', 'fuzz', 'lofi', 'supersaw', 'pluck', 'bell', 'chip', 'hollow', 'cosmos', 'droplet', 'stab', 'strings', 'sawbass', 'sub808', 'reese', 'riser'])
    ok(q(M[n].play('g3 bb3 d4 g4')).length === 4, `${n} plays`);
  for (const k of M.KITS ?? ['tr909', 'tr808', 'kit80', 'hard']) ok(q(M.kick.hit('x x x x').bank(k)).length === 4, `kick .bank('${k}')`);
  const err1 = err(() => M.kick.hit('x').bank('nokit'));
  ok(err1 && !err1.startsWith('JS:'), 'unknown kit → Morlam error');
  const d = q(M.kick.hit('x x x x').duck());
  ok(d.every((h) => h.value.duckorbit !== undefined), '.duck() sets the sidechain orbit');
  ok(q(M.supersaw.play('g3')).every((h) => h.value.orbit === 2), 'synths share orbit 2');
  ok(q(M.buzz.play('g2')).length === 2 * q(M.reese.play('g2')).length, 'buzz: one pulse to each side');
  ok(q(M.stars.play('g7 _ _ _')).length >= 90 && q(M.stars.play('g7 _ _ _')).every((h) => Math.abs(h.value.note - 103) < 10), 'stars: many short notes around the written one');
  {
    const plain = M.cosmos.play('g4 a4'), n = q(plain).length, hazed = q(plain.haze());
    ok(hazed.length === 5 * n && hazed.every((h) => h.value.lfo?.haze && h.value.room === undefined), '.haze(): five trembling copies, no reverb');
    ok(hazed.every((h) => h.value.lfo.haze.shape === 1 && Math.abs(h.value.lfo.haze.depth - 2 * (2 ** (0.4 / 12) - 1)) < 1e-9), '.haze() swings as a sine, .4 semitone each way');
    ok(q(plain.haze(0)).length === n, '.haze(0) is off');
    ok(q(plain.haze('.6:3')).some((h) => Math.abs(h.value.lfo.haze.rate - 3) < 1e-9), '.haze(depth:speed) sets the speed');
    ok(q(M.kick.hit('x x x x').haze()).length === 4, '.haze() leaves drums alone');
    {
      const k = M.khaen.play('6 5').plain(), v = (p) => q(p)[0].value, err = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
      const w = v(k.indoor(8)), o = v(k.outdoor(30));
      ok(w.ir === 'space_warehouse' && w.orbit === 31 && w.room > 0 && w.dry < 1, '.indoor(): reflections of the warehouse on their own orbit');
      ok([k.outdoor(30), k.outdoor(30, 'field')].map(v).every((x) => x.ir === undefined && x.room === undefined && x.roomsize === undefined && x.orbit === 1) && Object.values(PLACES.outdoor).every((p) => !p.ir), '.outdoor(): nothing comes back: no reverb, no reflections, not even the instrument\'s own');
      ok(v(k.indoor(12)).room > w.room && v(k.outdoor(60)).cutoff === v(k).cutoff && w.cutoff === v(k).cutoff, 'farther = more of the place, never duller');
      ok(Object.values(PLACES).flatMap((x) => Object.values(x)).filter((p) => p.ir).every((p) => [0.3, 1, 4, 16, 50, 200].filter((d) => d <= p.max).every((d) => { const s = settings(p, d), r = s.reflected * Math.sqrt(p.seconds) / 3.804; return Math.abs(s.direct ** 2 + p.heard * r ** 2 - 1) < 1e-9; })), 'indoors is as loud at every distance');
      { const a = PLACES.outdoor.open, near = settings(a, 2), far = settings(a, 200), wide = v(k.pan(1).outdoor(200)); ok(far.blur > near.blur && far.ground < near.ground && far.drift > near.drift && far.wide < near.wide && Math.abs(far.wide ** 2 + far.kept ** 2 - 1) < 1e-9 && !('air' in far) && wide.pan < 0.6 && v(k.pan(1).outdoor(200).outdoor(2)).pan > 0.8, 'farther outdoors = softer peaks, less body, more moving air, one point'); }
      ok(q(k.outdoor(150)).every((h, i) => h.whole.begin.equals(q(k)[i].whole.begin)), 'distance never delays a note');
      const again = v(k.outdoor(30).indoor(8)); ok(again.dry === w.dry && again.cutoff === w.cutoff && again.orbit === 31, 'the last .indoor()/.outdoor() counts');
      ok(v(k.indoor(8).room(0.5)).roomsize === w.roomsize, '.room() after .indoor() keeps the place');
      ok(v(M.stack(k).outdoor(30)).dry === o.dry || v(M.stack(k).outdoor(30)).dry > 0, '.outdoor() on a band');
      globalThis.__morlamSliders = { 0: 16 }; const sl = k.indoor(M.__slider(0, 5, 1, 16)), far = v(sl).dry; globalThis.__morlamSliders[0] = 5; ok(v(sl).dry > far, 'a slider moves the distance while it plays'); delete globalThis.__morlamSliders;
      { const t0 = M.state.bpm; M.setcpm(84/4); const two = M.sing('stay until the morning\nfields are wide and quiet', '1_ _2 3_ _2  5 4 _ ~\n5_ _4 3_ _2  3 1 _ ~').indoor('<2 2 12 12>'), at = (a) => two.queryArc(a, a + 0.5).find((h) => h.hasOnset()).value.dry;
        ok(at(3.6) === v(k.indoor(2)).dry && at(1.6) === v(k.indoor(12)).dry, 'a patterned distance is read at the first vowel of a sung line, not at its early start'); M.setcpm(t0/4); }
      ok(/0.3 to 16/.test(err(() => k.indoor(30))) && /no place/.test(err(() => k.indoor(3, 'open'))) && /distance first/.test(err(() => k.outdoor('field'))) && /metres/.test(err(() => k.indoor())), 'space errors name the fix');
      ok(q(M.stack(M.kick.hit('X X X X').duck(), M.sawbass.play('1 1 1 1').indoor(3))).some((h) => h.value.duckorbit?.includes?.(32)), '.duck() follows a synth into a place');
    }
    ok(q(M.phin.play('1 2').haze()).length > 0 && /\.haze\(\)/.test(plain.haze().code()), '.haze() works on Isan instruments and in code()');
  }
  {
    const chord = M.cosmos.play('[g3,d4] _ _ _  _ _ _ _  _ _ _ _  _ _ _ _'), n = q(chord).length, copies = (p, bars) => q(p, bars).filter((h) => h.value.s === 'sawtooth' && h.value.clip === 0.42);
    ok(copies(chord.flicker(1)).length >= 12 && copies(chord.flicker(1)).every((h) => h.value.note === 55 && h.value.room === undefined), '.flicker(1): a bright copy of the lowest note, about 7 a second, no reverb');
    ok(q(chord.flicker(0)).length === n && copies(chord.flicker('~ 1')).every((h) => h.whole.begin.valueOf() >= 0.5), '.flicker(0) and rests are off');
    ok(copies(chord.flicker('1:14')).length > 1.7 * copies(chord.flicker(1)).length, '.flicker(brightness:speed) sets the speed');
    ok(new Set(copies(chord.flicker(S.sine)).map((h) => Math.round(h.value.cutoff))).size > 6, '.flicker(sine) moves the brightness');
    ok(Math.abs(copies(chord.gain(0.5).flicker(1))[0].value.gain - copies(chord.flicker(1).gain(0.5))[0].value.gain) < 1e-6, '.gain() before or after .flicker() is the same');
    ok(q(M.kick.hit('x x x x').flicker(1)).length === 4 && copies(M.khaen.play('1 2 3 5').flicker(1)).length > 5 && /\.flicker\(\)/.test(chord.flicker().code()), '.flicker() leaves drums alone, works on Isan instruments and in code()');
  }
  {
    const { level } = await import('../src/fade.mjs'), near = (a, b) => Math.abs(a - b) < 1e-3;
    const at = (p, bar) => { const h = p.queryArc(bar, bar + 1e-4).find((x) => x.value.fade); return h ? level(h.value.fade, bar - h.whole.begin.valueOf()) : 1; };
    const held = M.cosmos.play('g4 _ _ _  _ _ _ _  _ _ _ _  _ _ _ _');
    ok([[0, 0], [1, 0.5], [2, 1], [3, 0.5], [4, 0], [5, 0.5]].every(([b, l]) => near(at(held.fade(2), b), l)), '.fade(2): two bars in, two bars out, again and again, also inside a held note');
    ok([[0.5, 0.5], [1, 1], [2.5, 0.5]].every(([b, l]) => near(at(held.fade('1:3'), b), l)) && at(held.fade(0), 1) === 1, ".fade('1:3') and .fade(0)");
    const sec = M.section('a', 8, held.fadeIn(2), M.kick.hit('x ~ ~ ~').fadeOut(4));
    const part = (i, bar) => at(M.section('a', 8, sec.members[i]), bar);
    ok(near(part(0, 1), 0.5) && near(part(0, 5), 1) && near(part(0, 9), 0.5) && near(part(1, 3), 1) && near(part(1, 6), 0.5), '.fadeIn() / .fadeOut() are the first and last bars of the section, every time it plays');
    const song = M.song(M.section('a', 2, held), M.section('b', 2, held).fadeOut(2));
    ok(near(at(song, 1), 1) && near(at(song, 3), 0.5) && near(at(song.fadeOut(4), 1), 0.854) && near(at(song.fadeOut(4), 2), 0.5), 'a faded section stays a section, and a song fades as a whole');
    ok([(p) => p.fast(2), (p) => p.lastOf(1, 'ply'), (p) => p.glitch(0.5)].every((f) => [0.5, 1, 2.5].every((b) => near(at(f(held.fade(2)), b), at(held.fade(2), b)))), '.fade() counts real bars, also when .fast(), ply or .glitch() is written after it');
    { const s8 = () => M.song(M.section('a', 8, held)), both = [[0, 0], [2, 0.5], [4, 1], [6, 0.5]], out = [[1, 1], [3.5, 1], [6, 0.5]], follows = (p, want) => want.every(([b, l]) => near(at(p, b), l));
      ok(follows(s8().fadeIn(4).fadeOut(4), both) && follows(M.section('a', 8, held).fadeIn(4).fadeOut(4), both), 'a song or a section fades in and out at once');
      ok([s8().gain(0.5).fadeOut(4), s8().fadeOut(4).gain(0.5), s8().outdoor(20).fadeOut(4), s8().room(0.3).gain(0.5).fadeOut(4), M.section('a', 8, held).outdoor(20).fadeOut(4), M.section('a', 8, held).fadeOut(4).outdoor(20)].every((p) => follows(p, out)), '.fadeOut() knows how long the song or the section is, before and after other methods');
      const two = [[0.5, 0.146], [1, 0.5], [2, 1], [3, 0.5], [5, 0.5]], plain = S.note('c4*4');
      ok([(p) => p.fast(2), (p) => p.slow(2), (p) => p.late(0.5), (p) => p.lastOf(2, (x) => x.fast(2))].every((f) => [M.stack(held), M.section('a', 4, held), plain, M.song(M.section('a', 4, held)), M.sing('we move after dark', '1 1 3 5  6 _ ~ ~')].every((x) => two.every(([b, l]) => { const p = f(x.fade(2)), h = p.queryArc(b, b + 1e-4)[0]; return !h || Math.abs(level(h.value.fade, b - h.whole.begin.valueOf()) - l) < 0.02; }))), '.fade(2) stays 2 bars on a band, a section, a song, a sung line and a plain Strudel pattern, whatever comes after it');
      ok(M.song(M.section('a', 4, held).fade(1), M.section('b', 4, held)).queryArc(0, 8).length > 0 && M.stack(M.kick.hit('x x x x')).fade(1).bank('tr808').queryArc(0, 1).every((h) => h.value.fade), 'a faded section goes into song(), a faded band still takes .bank()');
      for (const [n, f] of [['.fade(1, 3)', () => held.fade(1, 3)], ['band().fade(1, 3)', () => M.stack(held).fade(1, 3)]]) { const e = err(f); ok(e && !e.startsWith('JS:') && e.includes(".fade('1:3')"), `${n} → says how to write it`, e); }
      const loose = (p) => M.looseFades(p.queryArc(0, 16)), note = (n) => S.note('c4').slow(n), short = S.note('c4*4'), now = (p, b) => { const h = p.queryArc(b, b + 1e-4)[0]; return level(h.value.fade ?? [], b - h.whole.begin.valueOf(), h.duration.valueOf()); };
      const meets = (p, want) => want.every(([b, l]) => Math.abs(now(p, b) - l) < 0.01);
      const after = short.fade('<1 2>').queryArc(0, 0.25)[0].value.fade; ok(near(level(after, 13, 0.25), 1) && near(level(after, 301, 0.25), 1) && near(level(after, 300, 0.25), 0), 'what rings on after a note follows lengths that change, for as long as it rings');
      for (const [n, f] of [["fade('<1 2 … -40>')", () => held.fade('<1 2 1 2 1 2 1 2 -40>')], ["fade('<1!12 x>')", () => held.fade('<1!12 x>')], ['fadeOut(8, 4)', () => held.fadeOut(8, 4)]]) { const e = err(f); ok(e && !e.startsWith('JS:') && /e\.g\./.test(e), `.${n} → Morlam error with an example`, e); }
      ok(meets(short.fade(S.cat(1, 2).fmap((x) => (x === 2 ? -1 : x))), [[0, 0], [1, 1], [2, 1]]), 'a length that cannot be one is no fade, and nothing hangs');
      ok([[1, 0.5], [2, 1], [4, 0.5], [6, 1], [7, 0.5]].every(([b, l]) => Math.abs(now(short.fadeOut('<2 4>'), b) - l) < 0.01) && near(now(short.fadeOut('<0 4>'), 3), 0.5) && /fadeOut\('<2 4>'\) .*as soon as it is over/.test(loose(short.fadeOut('<2 4>'))[0]), ".fadeOut('<2 4>') in no section: one length after the other, and the warning names what is written");
      ok([short, note(8), note(16)].every((p) => meets(p.fadeOut('<1 4>', 4), [[2, 1], [3.5, 0.5], [6, 0.5], [7, 0.146], [8, 1], [11.5, 0.5], [14, 0.5]])), ".fadeOut('<1 4>', 4): a new length each time, in short and in long notes");
      ok([short, note(16)].every((p) => meets(p.fade(S.cat(1, 2)), [[1, 1], [2, 0], [4, 1], [5, 0.5], [6, 0], [7, 1]])), '.fade(cat(1, 2)) = .fade(\'<1 2>\')');
      ok(meets(short.fade('<1.5!16 2>'), [[1.5, 1], [46.5, 1], [48, 0], [50, 1], [52, 0], [53.5, 1]]), 'lengths that change late change in order too');
      { const g = globalThis, was = g.__morlamSliders; g.__morlamSliders = { x: 1 }; const p = short.fade(S.cat(1, 1).fmap(() => g.__morlamSliders.x)); const a = now(p, 1); g.__morlamSliders = { x: 2 }; ok(near(a, 1) && near(now(p, 1), 0.5) && near(now(p, 2), 1), 'a slider inside a pattern of lengths still moves it'); g.__morlamSliders = was; }
      ok(loose(M.stack(M.khaen.drone().fadeOut(8), M.kick.hit('x x x x').fadeOut(2))).length === 2 && loose(M.khaen.drone().mask('<0!4 1!4>').fadeOut(8)).length === 1, 'every fade in no section is named, also one that starts later');
      ok([M.song(M.section('a', 4, note(8))).fadeOut(2), M.section('a', 4, note(8).fadeOut(2)), M.section('a', 4, note(8)).fadeOut(2)].every((p) => meets(p, [[1, 1], [3, 0.5], [5, 1], [7, 0.5]])) && now(M.song(M.section('a', 4, note(8).fadeOut(2)), M.section('b', 4, short)), 3) - 0.5 < 0.01 && M.song(M.section('a', 4, note(8).fadeOut(2)), M.section('b', 4, short)).queryArc(0, 1).every((h) => level(h.value.fade, 5, 8) === 0), 'a note longer than its song or section comes back each time, but does not sound on into the next section');
      ok([[0, 0], [1, 1], [1.5, 0.5], [2, 0], [3, 0.5], [4, 1], [5, 0.5], [6, 0], [7, 1], [8, 0], [10, 1]].every(([b, l]) => near(at(held.fade('<1 2>'), b), l)), ".fade('<1 2>'): each value lasts for one whole fade, without a jump, also inside a held note");
      ok([[4, 1], [6, 1], [7, 0.5], [8, 1], [13, 0.854], [14, 0.5]].every(([b, l]) => Math.abs(at(M.section('a', 8, S.note('c4*4').fadeOut('<2 4>')), b) - l) < 0.02), ".fadeOut('<2 4>') in a section: 2 bars the first time, 4 the next");
      ok(near(at(M.song(M.section('a', 4, held)).fadeOut(8), 2), 0.5), 'a fade is never longer than its song');
      ok(loose(M.stack(M.kick.hit('x x x x').fadeOut(4))).length === 1 && /starts again every 4 bars/.test(loose(held.fadeOut(4))[0]) && [M.section('a', 4, held.fadeOut(4)), M.song(M.section('a', 4, held)).fadeOut(2), held.fadeOut(4, 8), held.fade(2), held].every((p) => loose(p).length === 0), '.fadeOut(4) in no section says that it starts again');
      ok(/in no section or song: again and again/.test(M.explain(held.fadeOut(4))) && !/again/.test(M.explain(M.section('a', 8, held.fadeOut(4)))), 'explain() says it too, and not inside a section');
      const long = S.note('c4').slow(8);
      ok([[1, 1], [3, 0.5], [5, 1], [7, 0.5]].every(([b, l]) => near(at(long.fadeOut(2, 4), b), l)) && [[2, 0.5], [6, 1], [10, 0.5]].every(([b, l]) => near(at(S.note('c4').slow(16).fadeIn(4, 8), b), l)), '.fadeOut(2, 4) and .fadeIn(4, 8) come back inside a note that lasts longer');
      ok(level([{ in: 0, out: 2, every: 4, at: 3.5, loop: true }], 1, 0.5) === 0 && level([{ in: 2, out: 2, every: 4, at: 3.5, loop: true }], 2.5, 0.5) === 1, 'what rings on after a note does not jump back to full');
      const song = M.song(M.section('a', 4, M.khaen.drone()), M.section('b', 4, M.khaen.drone()));
      ok(/\)\.fadeOut\(4, 8\)$/.test(M.code(song.fadeOut(4)).trim()) && /the whole song fades out over the last 4 bars/.test(M.explain(song.fadeOut(4))) && /▸ b/.test(M.explain(song.fadeOut(4))) && near(at(song.fadeOut(2).from('b'), 3), 0.5), 'a faded song still explains itself, turns into code() and starts .from() a section');
      ok(/fades in over 1 bar and out over 3 bars/.test(held.fade('1:3').explain()) && /fades out over the last 4 of every 8 bars/.test(held.fadeOut(4, 8).explain()) && /fades in over 2 bars and out over 2 bars/.test(held.fade(2).explain()), 'explain() says the lengths in plain words');
      ok(/\.fadeOut\(slider\(4, 1, 8\), 8\)/.test(M.code(M.section('a', 8, held.fadeOut(M.slider(4, 1, 8))))), 'code() writes the section length after a slider too', M.code(M.section('a', 8, held.fadeOut(M.slider(4, 1, 8))))); }
    ok(/\.fadeOut\(4, 8\)/.test(M.code(sec)) && /\.fade\('1:3'\)/.test(held.fade('1:3').code()), 'code() writes the section length into .fadeOut()');
    ok(q(M.stars.play('g7 _ _ _')).every((h) => h.value.fade === undefined) && q(M.stars.play('g7 _ _ _').fade(1)).length === q(M.stars.play('g7 _ _ _')).length, 'stars are unchanged; .fade() adds no notes');
    const line = M.sing('we move after dark', '1 1 3 5  6 _ ~ ~'), first = M.section('v', 4, line.fadeIn(2)).queryArc(0, 1).find((h) => h.value.sing); ok(first.value.fade[0].at < 0 && level(first.value.fade) === 0, 'a sung line that starts a little before its section fades in with it');
    { const early = line.fadeIn(2, 4).queryArc(0, 8).filter((h) => h.value.sing); ok(early.map((h) => (level(h.value.fade, 0, h.duration.valueOf()) > 0.5 ? 1 : 0)).join('').startsWith('0101'), 'also with .fadeIn(2, 4) in no section: silent at bars 0 and 4, up at bars 2 and 6'); }
    ok(q(held.fade(1).flicker(1)).filter((h) => h.value.clip === 0.42).every((h) => near(h.value.fade[0].at, h.whole.begin.valueOf())), '.flicker() after .fade(): the bright copy fades too');
    for (const [n, f] of [['fade()', () => held.fade()], ['fade(-1)', () => held.fade(-1)], ["fade('x')", () => held.fade('x')], ["fadeIn('1:2')", () => held.fadeIn('1:2')]]) { const e = err(f); ok(e && !e.startsWith('JS:') && /e\.g\./.test(e), `.${n} → Morlam error with an example`, e); }
  }
  for (const n of ['beam', 'anthem', 'whistle', 'toll', 'quake', 'zap', 'hardkick', 'faller']) ok(q(M[n].play('g2 ~ a2 ~')).length >= 2 && !/undefined|NaN/.test(M[n].play('g2').code()), `${n} plays`);
  { // the author: the zap had no punch. It has to stay loud until the note ends, and fall nearly three octaves
    const fall = q(M.zap.play('d2 d2 d2 d2')).filter((h) => h.value.penv != null);
    ok(fall.length === 8 && fall.every((h) => h.value.sustain === 1 && h.value.penv >= 30 && h.value.pdecay < h.whole.duration.valueOf() / 0.5), 'zap: loud to the end of the note, a long fall');
  }
  ok(q(M.beam.play('g4').spread(0)).some((h) => h.value.s === 'supersaw' && h.value.spread === 0), 'beam: .spread(0) puts all of it in the middle');
  ok(q(M.fizz.hit('x ~ o ~')).length === 6, 'fizz: three noises for every hit');
  {
    const slides = (p) => q(p).filter((h) => h.value.penv != null).map((h) => [h.whole.begin.valueOf(), Math.round(h.value.penv), h.value.pdecay]);
    ok(JSON.stringify(slides(M.hollow.play('g4 a4 ~ c5').glide())) === '[[0,5,0.07],[0.25,-2,0.07]]', '.glide() slides joined notes only, from the pitch before');
    ok(JSON.stringify(slides(M.hollow.play('g4 a4 e4 _').glide(.2))) === '[[0,-3,0.2],[0.25,-2,0.2],[0.5,5,0.2]]', '.glide(seconds) sets the time, and the loop joins too');
    ok(slides(M.hollow.play('g4 a4').glide(0)).length === 0, '.glide(0) is off');
    ok(slides(S.note('a3 e4 c4 a4').s('sine').glide()).map((s) => s[1]).join() === '12,-7,4,-9', '.glide() reads note names, as in Strudel');
    ok(slides(M.hollow.play('[c4,e4] [d4,g4] ~ ~').glide()).map((s) => s[1]).join() === '-2,-3', '.glide() keeps the voices of a chord apart');
    const cut = M.beam.play('g4 a4 c5 _').glide(), whole = slides(cut).length, parts = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => (cut.pattern ?? cut).queryArc(i / 8, (i + 1) / 8)).filter((h) => h.hasOnset() && h.value.penv != null).length;
    ok(whole === parts, '.glide() is the same when the player asks in small steps');
  }
  const g = M.lead.play('g4 a4 bb4 d5');
  ok(JSON.stringify(q(g.glitch(0.5)).map((h) => h.value)) === JSON.stringify(q(g.glitch(0.5)).map((h) => h.value)), '.glitch() repeats the same way');
  ok(q(g.glitch(1, 4)).length > q(g).length, '.glitch() cuts notes into slices');
  ok(q(g.lastOf(1, 'backward')).every((h) => h.value.speed < 0), "'backward' reverses the sample");
  ok(/supersaw|detune|unison|scale/.test(M.supersaw.play('g3').code()) , 'code() prints plain Strudel');
  const bad = err(() => M.scale('g:nothing'));
  ok(bad && !bad.startsWith('JS:'), 'unknown scale → Morlam error');
  M.lai('yai');
}
// ── editor places of each note (hap.context.locations), for outlining the playing token in the studio ──
{
  const { runMorlam } = await import('../src/node-run.mjs');
  const { preprocessMap } = await import('../src/glue.mjs');
  // locations are offsets in preprocess(src), like Strudel's own; preprocessMap maps them back to the editor text
  const at = (src) => { const { toEditor } = preprocessMap(src); return (l) => src.slice(toEditor(l.start), toEditor(l.end - 1) + 1); };
  const texts = (src, a = 0, b = 1) => { const r = runMorlam(src); if (!r.ok) return 'ERR ' + (r.error?.message ?? r.error); const T = at(src); return r.pattern.queryArc(a, b).filter((h) => h.hasOnset()).sort((x, y) => x.whole.begin - y.whole.begin).map((h) => (h.context.locations ?? []).map(T).join('/')); };
  ok(texts(`phin.play('1 2_ [3,5] [6 1]')`).join(' ') === "1 2_ [3,5] [3,5] 6 1", 'play(): each note points at its token; a chord at the whole chord; _ extends the box', texts(`phin.play('1 2_ [3,5] [6 1]')`).join(' '));
  ok(texts(`phin.play("1' 2 3- 5").fast(2)`).join(' ') === "1' 2 3- 5 1' 2 3- 5", 'double quotes and octave marks keep their places, also after .fast()');
  ok(texts(`ching.hit('ching [ching chap] ~ CHAP')`).join(' ') === 'ching ching chap CHAP', 'hit(): drum syllables point at their word');
  ok(texts(`kick.hit('x ~ [X x] x')`).join(' ') === 'x X x x', 'hit(): x letters point at the letter');
  ok(texts(`ching.groove('chingchap')`).every((t) => t === 'chingchap'), 'groove(): every hit points at the groove name');
  ok(texts(`kick.hit('x x x x').gain(.5)`).length === 4 && texts(`kick.hit('x x x x').gain(.5)`).every((t) => t === 'x'), 'the sound layer adds no stray places');
  ok(texts(`const r = 'x x X x'\nkick.hit(r)`).join(' ') === 'x x X x', 'a string kept in a variable keeps its place');
  { // songs build notes in functions: returned, added, repeated and joined strings still point at what was written
    const src = "function a() { return '1 2 ' + '3 5' }\nfunction b(n) { return '~ ~ ~ ~  '.repeat(n) + '6 _ 5 3' }\nconst ch = ['e2', 'g2']\nm: phin.play(a())\nr: so.play(b(1))\nd: bass.play(ch.map((c) => `${c} _ `).join(''))";
    const t = texts(src, 0, 2);
    ok(['1', '2', '3', '5', '6 _', 'e2', 'g2'].every((w) => t.includes(w)) && t.every((w) => w !== ''), 'every note of the built strings points at its token', JSON.stringify(t));
  }
  { const r = runMorlam("lead: khaen.play('1 2 3 5')"); const hs = r.pattern.queryArc(0, 1).filter((h) => h.hasOnset()); const dr = hs.filter((h) => /drone/.test(h.value.s)); ok(dr.length > 0 && dr.every((h) => !(h.context.locations ?? []).length) && hs.filter((h) => !/drone/.test(h.value.s)).every((h) => h.context.locations?.length), 'the drone the player adds has no place; the four written notes do'); }
  ok(texts("const s = 'x'.toUpperCase()\nkick.hit(s + ' x x x')").join(',') === ',x,x,x', 'a computed piece has no place, the written ones do');
  const song1 = "sing(`we move af-ter dark,\n  fi-re in the night`, `1 1 3 5  6 _ ~ ~\n(12) 3 2 1  1 _ ~ ~`)";
  const r1 = runMorlam(song1); const lines = r1.pattern.queryArc(-1, 3.5).filter((h) => h.hasOnset());
  ok(lines.map((h) => h.context.locations.map(at(song1)).join('|')).join(' / ') === 'we move af-ter dark,|1 1 3 5  6 _ / fi-re in the night|(12) 3 2 1  1 _', 'sing(): a line points at its lyric line and its notes', lines.map((h) => h.context.locations.map(at(song1)).join('|')).join(' / '));
  const marks = lines[0].context.marks;
  ok(marks.map((m) => m.locations.map(at(song1)).join(':')).join(' ') === 'we:1 move:1 af:3 ter:5 dark:6 _', 'sing(): each syllable mark points at its syllable and its note');
  ok(Math.abs(marks[0].begin - lines[0].context.marks[0].begin) < 1e-9 && marks[1].begin > marks[0].begin && marks.every((m) => m.end > m.begin), 'sing(): marks carry their own times');
  ok(texts(song1 + '.guide()', 0, 1).join(' ') === 'we/1 move/1 af/3 ter/5', '.guide(): each tone points at its syllable and note', texts(song1 + '.guide()', 0, 1).join(' '));
  const h2 = texts(song1 + '.harmony(2)', -1, 3.5);
  ok(h2.length === 4 && h2[0] === h2[1] && h2[0] === 'we move af-ter dark,/1 1 3 5  6 _', '.harmony(): the second voice points at the same places', h2.join(' ; '));
  { // two sing() lines with the same tune: each one's notes point at its own line (the melody is its own string)
    const src = "stack(\n  sing('all the way back', '1 2 3 5').guide(),\n  sing('we go home now', '1 2 3 5').guide(),\n)";
    const { toEditor } = preprocessMap(src), line = (o) => src.slice(0, toEditor(o)).split('\n').length;
    const hs = runMorlam(src).pattern.queryArc(0, 1).filter((h) => h.hasOnset());
    const per = hs.map((h) => [...new Set((h.context.locations ?? []).map((l) => line(l.start)))].join(','));
    ok(hs.length === 8 && per.filter((x) => x === '2').length === 4 && per.filter((x) => x === '3').length === 4, 'sing(): two lines with the same melody each point at their own line', JSON.stringify(per));
  }
  { // the same, when the words are a variable, have a \' in them, or a comment stands between words and tune
    for (const [w1, w2] of [["a", "b"], ["'don\\'t go back now'", "'we go home now'"], ["'all the way back', // the first", "'we go home now', // the second"]]) {
      const pre = w1 === 'a' ? "const a = 'all the way back', b = 'we go home now'\n" : '';
      const src = pre + `stack(\n  sing(${w1.replace(/, \/\/.*/, '')}${/\/\//.test(w1) ? ', // the first\n   ' : ', '}'1 2 3 5').guide(),\n  sing(${w2.replace(/, \/\/.*/, '')}${/\/\//.test(w2) ? ', // the second\n   ' : ', '}'1 2 3 5').guide(),\n)`;
      const { toEditor } = preprocessMap(src), line = (o) => src.slice(0, toEditor(o)).split('\n').length;
      const tune = (h) => (h.context.locations ?? []).map((l) => [line(l.start), src.slice(toEditor(l.start), toEditor(l.end - 1) + 1)]).filter(([, t]) => /^[1235]$/.test(t)).map(([n]) => n);
      const rr = runMorlam(src); if (!rr.ok) { ok(false, "sing() same-tune case runs", src + " " + rr.error); continue; }
      const hs = rr.pattern.queryArc(0, 1).filter((h) => h.hasOnset()), ls = [...new Set(hs.flatMap(tune))];
      ok(hs.length === 8 && ls.length === 2, `sing(): the same tune on two lines points at both lines (${w1 === 'a' ? 'words in a variable' : /\/\//.test(w1) ? 'a comment in between' : "a \\' in the words"})`, JSON.stringify(ls));
    }
  }
  ok(texts("sing('don\\'t go back now', '1 2 3 5').guide()").join(' ') === "don\\'t/1 go/2 back/3 now/5", "sing(): words with \\' in them point at their syllables too", texts("sing('don\\'t go back now', '1 2 3 5').guide()").join(' '));
  ok(texts("sing('we \\x67o \\'home\\' now', '1 2 3 5').guide()").join(' ') === "we/1 \\x67o/2 \\'home\\'/3 now/5", "sing(): longer escapes (\\x67) point at the whole escape", texts("sing('we \\x67o \\'home\\' now', '1 2 3 5').guide()"));
  ok(runMorlam("sing('we go \\\nhome now', '1 2 3 5')").ok && runMorlam("phin.play('1 2 3 5\\\r\n 6')").ok, 'a text that goes on over a line end with \\ still runs (it has no place, as before)');
  ok(runMorlam('phin.play("1\\\' 2 3 5")').ok, "a double-quoted melody with \\' in it runs");
  ok(texts("note('c4 e4\\x20g4').s('sine')").every((t) => !/x2|\\/.test(t)), 'a text Strudel reads itself, with escapes, gets no wrong box', texts("note('c4 e4\\x20g4').s('sine')"));
  ok(texts("sing('we move', '1 2 _ _').syllable('0 1')").join(' ') === '0/we/1 1/move/2 _ _', ".syllable(): each cut points at its index and its syllable");
  // preprocess keeps a map back to the editor
  const src = "a: phin.play(`1 2`).gain(slider(.5))\nb: kick.hit('x x')";
  const { code: out, toEditor } = preprocessMap(src);
  ok(['phin', 'gain', 'kick', "'x x'"].every((w) => src.slice(toEditor(out.indexOf(w))).startsWith(w)), 'preprocessMap(): output offsets map back to the editor');
  ok(texts(src).join(' ') === '1 x 2 x 1 x 2 x', 'labelled parts play with places', texts(src).join(' '));
}
// ── beginner mistakes get a concrete fix (round lang-1) ──
{
  const { runMorlam } = await import('../src/node-run.mjs');
  const said = (src) => { const r = runMorlam(src); if (!r.ok) return r.error; try { r.pattern?.queryArc?.(0, 1); } catch (e) { return r.M.explainError(e, src); } return 'OK ' + r.warnings.join(' | '); };
  const has = (src, ...parts) => { const m = said(src); ok(parts.every((p) => m.includes(p)), `says how to fix: ${src.replace(/\n/g, '⏎')}`, m); };
  has("phin.play('1 2 3 5'", 'Line 1', 'never closed', "phin.play('1 2 3 5')");
  has("phin.play('1 2 3 5)", "phin.play('1 2 3 5')");
  has("phin.play(1 2 3 5)", 'quotes', "phin.play('1 2 3 5')");
  has("stack(phin.play('1 2 3 5') kick.hit('x x x x'))", 'comma', "phin.play('1 2 3 5'), kick");
  has("stack(\n  phin.play('1 2 3 5')\n  kick.hit('x x x x')\n)", 'Line 3', 'end of line 2');
  has("phin.play('1 2 3 5'))", 'one ) too many');
  has("const a = phin.play('1 2')\nconst a = kick.hit('x x')", 'Line 2', '"a" is used twice');
  has("phin.play('1 2').volume(.5)", '.gain()');
  has("phin.play('1 2').reverb(.5)", '.room()');
  has("phin.play('1 2').tempo(120)", 'setcpm(120/4)', 'top');
  has("guitar.play('1 2')", 'phin');
  has("drums.hit('x x')", 'kick', 'snare');
  has("trumpet.play('1')", 'Thai:', 'electronic:');
  has("phin.play('do re mi')", 'solfege', 'c4 d4 e4');
  has("phin.play('0 1 2 3')", 'start at 1', "5-");
  has("function m() { phin.play('1 2 3 5') }\nm()", 'return phin.play');
  has("phin.play['1 2']", "not [ ]");
  has("phin.play('1 2').outdoor('far')", 'metres', '.outdoor(30)');
  has("phin.play('1 2').bright(.4)", '.lpf(1029)');
  has("phin.play('1 2').soft()", '.gain(.5)');
  has("stack(phin.play('1'))\nband(phin.play('1 2'))", 'Line 2', 'stack(');
  has("tempo(132)", 'setcpm(132/4)');
  ok(said("function m() {\n  return phin.play('1 2 3 5')\n}\nm()") === 'OK ', 'a function with return gets no warning');
  has("phin.play('1 2 3 5').fats(2)", 'Did you mean ".fast()"');
  has("phin play('1 2')", 'a . is missing', "phin.play('1 2')");
  has("// the khaen drone (x)\nphin.play('1 2'", 'Line 2', 'never closed');
  has("const intro = section('intro', 4, khaen.drone())\nsong(intro verse)", 'comma is missing before "verse"');
  has("const intro = section('intro', 4, khaen.drone())\nsong(intro, verse)", 'Line 2', '"verse" is used in song() but never made', "const verse = section('verse'");
  ok(said("intro = section('intro', 4, khaen.drone())\nsong(intro)") === 'OK ', 'a name = … line is setup, not a separate piece');
  // review of rounds lang-1 to lang-3: comments, lyrics and texts are not code; each fix it suggests works
  has("const a = sing(`we go\nhome now`, `1 2\n3 5`)\nphin.play('1 2 3 5'", 'Line 4', 'never closed');
  has("sing('we can't stop', '1 2 3 _')", "sing(`we can't stop`, '1 2 3 _')");
  has("phin.play('1' 2 3')", 'one \' too many', "phin.play('1 2 3')");
  has("/* don't do this */\nphin.play('1 2 3 5'", 'Line 2');
  has("const a = phin.play('1')\nconst b = phin.play('2')\nconst t = phin.play(a + b)\nkick.hit('x x'", 'Line 4');
  has("sing('we go' '1 2')", "sing('we go', '1 2')");
  has("phin.play('1').lpf(800)\nkhaen.drone().bright(2)", 'Line 2');
  has("setcpm(120/4)\ntempo(500)", 'Line 2', 'setcpm(500/4)');
  ok(M.stack(M.phin.play('1')) && M.band(.5) != null && q(M.kick.groove('four')).length > 0, "Strudel's own band(.5) (a filter setting) still works");
  has("phin.play('1').filter(800)", '.lpf(800)');
  has("phin.play('1').octave(1)", '.up()');
  has("phin.fats(2)", '.fast()');
  has('phin.play("1 2 [3 5")', '"1 2 [3 5]"');
  has("song(verse)", '"verse" is used in song() but never made');
  has("song(intro)\nconst intro = section('intro', 4, khaen.drone())", 'Line 1', 'move line 2 above line 1');
  has("const intro = section('intro', 4, khaen.drone())\nsong(intro, chorus)", '"chorus" is used in song() but never made');
  has("const verse = section('v', 4, khaen.drone())\nsong(Verse)", 'did you mean "verse"');
  has("const tune = phin.play('1')\n// const tune = 2\nconst tune = phin.play('2')", 'Line 3', 'tune2');
  has("help(play)", "help('play')");
  ok(said("$: phin.play('1 2')\n$: kick.hit('x x')") === 'OK ', '$: lines all play, no warning');
  ok(said("melody: phin.play('1 2')\nexplain(phin.play('1'))") === 'OK ', 'explain() next to named lines is not a part');
  ok(said("phin.play('1 2') // not .play['1']") === 'OK ', 'a comment is not code');
  has("const m = () => { phin.play('1 2') }\nm()", 'return phin.play');
  // round lang-4: mistakes that used to play nothing, or far too loud, without a word
  has("phin.play('1 2 3 5').", 'a . with nothing after it');
  has("const = phin.play('1')", 'a name is missing after const', "const tune = phin.play('1')");
  has("lai(yai)", "lai('yai')");
  has("song('intro', 'verse')", 'not their names in quotes');
  has("phin.play('1 2 3 5').gain(150)", 'far too loud');
  has("phin.play('1 2 3 5').gain('loud')", '.gain() needs a number');
  has("phin.play('1 2').fast()", '.fast(2)');
  has("phin.play('1 2').slow(0)", 'above 0');
  has("code()", 'code(phin.play(');
  ok(said("const x = phin.play('1 2')\n  .gain(.5)\nx") === 'OK ', 'a chain over two lines is fine');
  // second review (lang-4.md)
  has("phin.play('1 2 3 5'\nkick.hit('x x x x')", 'Line 1', 'this ( is never closed', "phin.play('1 2 3 5')");
  has("stack(\n  phin.play('1 2')\n  kick.hit('x x')\n)", 'a comma is missing before "kick"');
  has("const r = /'/\nphin.play('1 2 3 5'", 'Line 2', 'never closed');
  has("sing(`we ${phin.fats(2)} home`, '1 2 3')", 'Line 1', '.fast()');
  has('sing("I <3 you", \'1 2 3\')', "' ' or ` `");
  has("sing(\"we don't stop, '1 2 3 _')", `sing("we don't stop", '1 2 3 _')`);
  has("a: phin.play('1 2 3 5')\nb: kick.hit('1 2 3 5')", 'Line 2');
  has("phin.play('1').gain(2)\nkhaen.drone().gain(150)", 'Line 2', 'far too loud');
  has("phin.play('1').gain('<1 150>')", 'far too loud');
  ok(said("phin.play('1').gain('<1 .5>*4')") === 'OK ', '.gain() pattern with *4 is not too loud');
  has("phin.play('1').fast(-2)", 'above 0');
  has("phin.play('1 2 3 5').\n\nkick.hit('x x')", 'Line 1', 'ends with a .');
  has("phin.play('1')..gain(.5)", 'two dots');
  ok(said("help(sing)") === 'OK ', 'help(sing) works like help(\'sing\')');
  has("lai('yai', E)", "lai('yai', 'E')");
  has("phin.play('1 2 3' 5)", 'outside the quotes', "phin.play('1 2 3 5')");
}
// ── note marks are the same as Strudel since 1.0 (round lang-5) ──
{
  const { runMorlam } = await import('../src/node-run.mjs');
  const { toV1, fromV1, convertMarks, usesOldMarks, convertSource } = await import('../src/marks.mjs');
  const { noteTokens, parseMelody } = await import('../src/notation.mjs');
  const said = (src) => { const r = runMorlam(src); if (!r.ok) return r.error; try { r.pattern?.queryArc?.(0, 1); } catch (e) { return r.M.explainError(e, src); } return 'OK'; };
  const has = (src, ...parts) => { const m = said(src); ok(parts.every((p) => m.includes(p)), `old mark says the new one: ${src}`, m); };
  const at = (p) => q(p, 0, 1).filter((h) => h.hasOnset()).map((h) => `${h.whole.begin.valueOf()}:${Math.round(h.value.note)}`).sort().join(' ');
  ok(at(phin.play('[1,3,5] _ _ _')) === '0:57 0:62 0:67' || at(phin.play('[1,3,5] _ _ _')).split(' ').length === 3, '[1,3,5] is three notes at once', at(phin.play('[1,3,5] _ _ _')));
  ok(notes(phin.play('5- 1'))[0] === notes(phin.play("5 1'"))[0] - 12 + 0 || notes(phin.play('5- 1'))[0] < notes(phin.play('1'))[0], '5- is below 1', notes(phin.play('5- 1')).join(' '));
  ok(notes(phin.play('5-'))[0] === notes(phin.play('5'))[0] - 12, '5- is one octave below 5');
  ok(notes(phin.play("1'"))[0] === notes(phin.play('1'))[0] + 12, "1' is one octave above 1");
  for (const t of ['slide', 'grace', 'shake', 'plain']) ok(said(`phin.play('1 3:${t} 5 _')`) === 'OK', `3:${t} plays`);
  ok(said("phin.play('[1 2, 5 _]')") === 'OK', '[1 2, 5 _] plays two lines in one beat');
  ok(noteTokens('[1 2, 5 _]').length === 3, '[1 2, 5 _] has three notes');
  // the old 0.6 spellings stop and name the new one
  has("phin.play('1+3+5 _ _ _')", '[1,3,5]');
  has("phin.play('5, 1')", '5-');
  has("phin.play('1 /3 5 _')", '3:slide');
  has("phin.play('1 ^3 5 _')", '3:grace');
  has("phin.play('1 3* 5 _')", '3:shake');
  has("phin.play('1 3! 5 _')", '3:plain');
  has("phin.play('1 - 5 _')", 'for a rest write ~');
  has("phin.play('(3,8)')", ',');
  // the converter: there and back, never twice
  const old = "1+3+5 _ 5, /3 ^2 1* 6! (35) 1'";
  ok(toV1(old) === "[1,3,5] _ 5- 3:slide 2:grace 1:shake 6:plain (35) 1'", 'toV1() writes every old mark the new way', toV1(old));
  ok(fromV1(toV1(old)) === old, 'fromV1() goes back', fromV1(toV1(old)));
  ok(toV1(toV1(old)) === toV1(old), 'converting twice changes nothing');
  const c = convertMarks("setcpm(120/4)\nphin.play('1+3 5,')\nkick.hit('x x')");
  ok(c.text.includes("phin.play('[1,3] 5-')") && c.changes.length === 1 && c.changes[0].line === 2, 'convertMarks() says which line changed', JSON.stringify(c));
  ok(usesOldMarks("phin.play('5,')") && !usesOldMarks("phin.play('5-')"), 'usesOldMarks() finds the old spelling');
  ok(convertSource("note('57,62')").changes.length === 0 && convertSource("x === '1,2'").changes.length === 0, 'the converter leaves Strudel note lists and comparisons alone');
  ok(noteTokens("[1,3,5] _ (35) 5- 3:slide").join('|') === '[1,3,5]|(35)|5-|3:slide', 'noteTokens() keeps a chord as one cell', noteTokens("[1,3,5] _ (35) 5- 3:slide").join('|'));
  ok(noteTokens('[d4 c4] [_ d4] _ [_ ~]').join('|') === 'd4|c4|d4', "noteTokens(): a group's [ ] stays out of the notes", noteTokens('[d4 c4] [_ d4] _ [_ ~]').join('|'));
  ok(noteTokens('[1,3] [2 [3,5]]').join('|') === '[1,3]|2|[3,5]', 'noteTokens(): a chord inside a group is one token', noteTokens('[1,3] [2 [3,5]]').join('|'));
  ok(noteTokens('').length === 0, "noteTokens(''): an empty list");
  { const at2 = (m) => { const r = parseMelody(m, 'phin.play()'); return r.events.map((e) => e.begin.v).join(' '); }; ok(at2('[1 2, 5 _] 3') === '0 0.5 0 1', '[1 2, 5 _] 3: the 3 starts on beat 2', at2('[1 2, 5 _] 3')); }
  { const on = q(M.ranat.play('[1 2, 5 _] 3 4 5').plain(), 0, 1).filter((h) => h.hasOnset()).map((h) => h.whole.begin.valueOf()); ok(on.filter((b) => b === 0).length === 2 && on.includes(0.125) && on.includes(0.25) && on.includes(0.75), '[1 2, 5 _] 3 4 5 plays the 3 on beat 2 and the 5 on beat 4', on.join(' ')); }
  ok(convertSource("phin.play('1').up('0 12*2').ply('2!3')").changes.length === 0, "the converter leaves Strudel's own patterns alone (.up('0 12*2'))");
  ok(fromV1(toV1('/3/5 3*c4')) === '/3/5 3*c4', 'back after :slide and :shake works', fromV1(toV1('/3/5 3*c4')));
  has("phin.play('/5, 1')", '5-:slide');
  has("phin.play('5,, 1')", '5--');
  has("phin.play('[1+3 5]')", 'written [1,3] in');
  has("phin.play('1 - 5')", 'for a rest write ~');
  // 1.0 code is never converted (1.0 beta review, language #1)
  for (const c of ["phin.play('[1, 3, 5] _ _ _')", "phin.play('[1 2, 5 _] 3 4 5')", "phin.play('[5, 3]')", "const ratio = '3/4'", "const s = '2*3'"]) ok(convertSource(c).changes.length === 0 && !usesOldMarks(c), `1.0 code is left alone: ${c}`, convertSource(c).out);
  ok(convertMarks("const r = '1 5, 1'\nconst all = [r]").changes[0]?.direct === false && convertMarks("const r = '1 5, 1'\nphin.play(r)").changes[0]?.direct === true, 'convertMarks() says when it could not see that a string goes into play()');
  // section(...).outdoor() is still a section
  ok(said("const a = section(4, phin.play('1 2 3 5')).outdoor(30)\nsong(a)") === 'OK', 'section().outdoor() goes into song()', said("const a = section(4, phin.play('1 2 3 5')).outdoor(30)\nsong(a)"));
}
// ── a distance must be metres, also in Strudel code and in " " (space-fix-1) ──
{
  const P = () => S.note('c4').s('sawtooth');
  const stops = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
  ok(stops(() => P().indoor('far'), /metres.*not "far"/), ".indoor('far') on a Strudel pattern stops");
  ok(stops(() => P().indoor(S.mini('far')), /not "far"/), '.indoor("far") (a pattern) stops');
  ok(stops(() => P().indoor('-5'), /from 0.3 to 16/) && stops(() => P().indoor('100'), /not 100/) && stops(() => P().indoor('<2 30>'), /not 30/), 'distances in quotes are checked like numbers');
  ok(stops(() => P().indoor('~'), /needs the distance/), ".indoor('~') stops");
  ok(stops(() => P().outdoor('field', 30), /distance first/) && stops(() => P().outdoor('room'), /"room" is indoor/), 'a place where the distance goes says so');
  let fine = true; for (const f of [() => P().outdoor('1e2'), () => P().indoor('<2 8>'), () => P().outdoor(30, 'field'), () => P().outdoor(S.sine.range(2, 80))]) { try { f(); } catch (e) { fine = false; console.log(e.message); } }
  ok(fine, "'1e2', '<2 8>', (30, 'field') and a signal still work");
}
// leftovers of an older version: every .play('…') / .hit('…') that a message, help() or the README shows must run in this version
{ const { readFileSync, readdirSync } = await import('node:fs'), { parseMelody, parseRhythm } = await import('../src/notation.mjs'), at = (f) => new URL('../' + f, import.meta.url);
  const pkg = JSON.parse(readFileSync(at('package.json'), 'utf8')), { VERSION } = await import('../src/morlam.mjs');
  ok(VERSION === pkg.version, 'code() names the version of package.json', `${VERSION} / ${pkg.version}`);
  const files = ['README.md', 'studio/studio.js', ...readdirSync(at('src')).filter((f) => f.endsWith('.mjs')).map((f) => 'src/' + f)], old = [];
  let n = 0;
  for (const f of files) readFileSync(at(f), 'utf8').split('\n').forEach((l, i) => { for (const [, , t] of l.matchAll(/\.play\((['"])((?:(?!\1)[^\\$…])+)\1\)/g)) { n++; try { parseMelody(t); } catch (e) { old.push(`${f}:${i + 1} '${t}'`); } } });
  ok(n > 40 && !old.length, 'every play() shown to people runs in this version', old.join(' | ')); }
// ── beats in a bar: setcpm(132/3) is 132 BPM with three beats a bar; one bar is one cycle, as in Strudel ──
{ const { preprocess } = await import('../src/glue.mjs');
  ok(preprocess('setcpm(132/3)') === 'setcpm(132/3, (3))' && preprocess('setcpm(33)') === 'setcpm(33)' && preprocess('setcpm(bpm / 4)') === 'setcpm(bpm / 4, (4))' && preprocess('setcpm (132/3)') === 'setcpm (132/3, (3))' && preprocess('setcpm((132)/b)') === 'setcpm((132)/b, (b))' && preprocess('setcpm(132/3+1)') === 'setcpm(132/3+1)', 'setcpm(132/3) tells Morlam the 3');
  M.setcpm(40, 3);
  ok(M.state.bpm === 120 && M.state.beats === 3, 'setcpm(120/3): 120 BPM, 3 beats a bar');
  const on = q(phin.play('1 2 3  5 _ _').style(0), 0, 2).filter((h) => h.hasOnset()).map((h) => +h.whole.begin.valueOf().toFixed(3));
  ok(JSON.stringify(on) === '[0,0.333,0.667,1]', 'in 3, a beat is a third of a bar', JSON.stringify(on));
  const f = q(haisong.follow(phin.play('1 2 3  5 _ _'), 'bar').style(0), 0, 2).filter((h) => h.hasOnset() && h.value.note != null).map((h) => +h.whole.begin.valueOf().toFixed(3));
  ok(JSON.stringify([...new Set(f)]) === '[0,1]', "follow(…, 'bar') takes one note a bar of 3", JSON.stringify(f));
  ok(/not a multiple of 3/.test(explain(kick.groove('four'))), 'a 4-beat groove in 3 says so');
  ok(/3 beats a bar/.test(explain(phin.play('1 2 3'))), 'explain() names the beats in a bar');
  const c3 = code(phin.play('1 2 3  5 _ _'));
  ok(/setcpm\(120\/3\)/.test(c3) && /morlamBeats = 3/.test(c3), 'code() writes setcpm(120/3)', c3.split('\n')[2]);
  ok(/\|1 {3}\. {3}\. {3}\|2/.test(explain(M.sing('we move a way', '1 2 3  5 _ ~'))), 'the sung grid has bars of 3');
  M.state.warnings.length = 0; M.state.speedSet = null; M.setcpm(132 / 17, 17);
  ok(M.state.beats === 4 && Math.abs(M.state.bpm - 132 / 17 * 4) < 1e-6 && M.state.warnings.some((w) => /1 to 16 whole beats/.test(w)), 'setcpm(132/17) runs at that speed, as in Strudel, in 4');
  M.state.warnings.length = 0; M.setcpm(132 / 3, 3); M.setcpm(132 / 4, 4);
  ok(M.state.warnings.some((w) => /more than once/.test(w)), 'two setcpm() say only the last one counts');
  M.state.speedSet = null; M.setcpm(44, 3);
  ok(M.state.beats === 3 && M.state.bpm === 132, 'setcpm(132/3.0) is 3 beats too');
  M.setcpm(4); ok(M.state.bpm === 16, 'a slow setcpm(4) runs, as in Strudel');
  M.setcpm(30);
  ok(M.state.bpm === 120 && M.state.beats === 4 && /morlamBeats = 4/.test(code(phin.play('1 2 3 5'))), 'setcpm(30): 4 beats a bar, code() as before');
  M.state.speedSet = null; M.setcpm(40, 3);
  { const a = q(khaen.answer(phin.play('1 2 3')).style(0), 0, 2).filter((h) => h.hasOnset()).map((h) => +h.whole.begin.valueOf().toFixed(3));
    ok(a.length && code(khaen.answer(phin.play('1 2 3'))).includes('.late(1)'), 'in 3, .answer() with no number answers one bar later', JSON.stringify(a)); }
  // a sung line, and each of its syllables, is placed by its first vowel, also in 3 (space-meter-1)
  for (const [cpm, beats, mel] of [[84 / 4, 4, '1_ _2 3_ _2  5 4 _ ~\n5_ _4 3_ _2  3 1 _ ~'], [132 / 3, 3, '1 2 3  5 4 3  ~ ~ ~\n5 4 3  3 2 1  ~ ~ ~']]) {
    M.state.speedSet = null; M.setcpm(cpm, beats);
    const dry = (d) => q(phin.play('1').indoor(d))[0].value.dry;
    const s = M.sing('stay until the morning\nfields are wide and quiet', mel);
    const vow = new Map(s._lines.flatMap((l) => l.syls.map((y) => [y.text, y.beat0 / beats])));
    let bad = 0, n = 0;
    for (const [kind, p] of [['line', s], ['syl', s.syllables()]]) for (const h of p.indoor('<2 12>').queryArc(0, 12).filter((h) => h.hasOnset())) {
      const v = vow.get(kind === 'line' ? h.value.lyric.split(' ')[0] : h.value.lyric); n++;
      if (h.value.dry !== dry(Math.floor(v + 1e-6) % 2 ? 12 : 2)) bad++;
    }
    ok(n > 20 && bad === 0, `in ${beats}, .indoor('<2 12>') reads each sung line and syllable at its first vowel`, `${bad} of ${n}`);
    const f = s.syllables().fadeIn(2, 6).queryArc(5, 7).filter((h) => h.hasOnset());
    const first = f.find((h) => h.value.lyric === (beats === 4 ? 'fields' : 'stay'));
    ok(first && +first.value.fade[0].at < 0, `in ${beats}, a syllable on the bar line starts the new fade loop`, first && first.value.fade[0].at);
  }
  { const v = (p) => q(p).filter((h) => h.hasOnset()).map((h) => +h.value.velocity.toFixed(3));
    ok(v(phin.play('1 2 3 5').plain().gain(.5).velocity(.8)).every((x) => x === 0.4) && v(phin.play('1 2 3 5').plain().velocity(.8).gain(.5)).every((x) => x === 0.4), '.gain(.5) and Strudel .velocity(.8) make .4 in either order, as in Strudel'); }
  M.state.speedSet = null; setcpm(135/4);
  ok(code(khaen.answer(phin.play('1 2 3 5'))).includes('.late(1)') && code(khaen.answer(phin.play('1 2 3 5'), 2)).includes('.late(0.5)'), 'in 4, .answer() is 4 beats later as before; .answer(p, 2) is 2 beats');
  ok(throwsMorlam(() => phin.play('1 2 3 5').lastOf(4, 'soft'), /old name; write 'quiet'/) && throwsMorlam(() => phin.play('1 2').sometimes('echo'), /'trail'/), "the change names 'soft' and 'echo' are 'quiet' and 'trail' now");
  { const { convertNames } = await import('../src/names.mjs');
    ok(convertNames(".lastOf(4, 'soft').sometimesBy(.3, \"echo\")").out === ".lastOf(4, 'quiet').sometimesBy(.3, \"trail\")", 'convert --names renames the change names'); }
  setcpm(135/4); }
// a mistake is an error that names its line and says what to write, never a raw JavaScript message and never silence
{ const { runMorlam } = await import('../src/node-run.mjs');
  for (const [src, re] of [
    ["phin.groove('four')", /no built-in grooves/], ["grooves('phin')", /no built-in grooves/], ['kick.drone()', /has no drone/], ['so.answer(3)', /needs the instrument part it answers/], ['so.follow(3)', /needs another instrument part/],
    ["phin.play('1').style(.5, { usee: 'x' })", /"use"/], ["phin.play('1').only('hamer')", /"hammer"/], ["wot.play('1').tongue(4)", /0 to 1/], ["phin.play('1').timbre('synt')", /"synth"/], ["phin.play('1').chan(4)", /1, 2 or 3/],
    ["phin.play('1').room('abc')", /not 'abc'/], ["phin.play('1').delay('abc')", /not 'abc'/], ['setcpm()', /in the \( \)/], ['setcpm(0)', /more than 0/], ['setcps(0)', /setcps\(\) needs/], ["section('a', 1.5, phin.play('1'))", /whole number of bars.*1\.5/],
    ['phin.play(5)', /needs notes in quotes/], ['kick.hit(4)', /needs a rhythm in quotes[^]*kick\.hit/], ['sing()', /needs words in quotes[^]*sing\(/], ["sing('we go', '1 2').syllable('9')", /no syllable 9/], ['tapRhythm([])', /no taps/],
  ]) { const r = runMorlam('\n' + src); ok(!r.ok && /^Line 2: /.test(r.error) && re.test(r.error), `mistake explained: ${src}`, r.ok ? 'ran' : r.error); }
  // the studio's convert command brings a file from an earlier Morlam up to date in one step: marks, names, and the room size an instrument had
  const { updateCode, needsUpdate } = await import('../src/names.mjs');
  const up = updateCode("tempo(120)\nconst lead2 = phin.play('1+3 5,').soft()\nband(lead2.room(.3), kick.groove('four')).room(.1)");
  ok(up.text === "setcpm(120/4)\nconst lead2 = phin.play('[1,3] 5-').gain(.5)\nstack(lead2.room(.3).size(.6), kick.groove('four')).room(.1)" && runMorlam(up.text).ok, 'updateCode() turns a 0.6 file into one that runs', up.text);
  ok(!needsUpdate(up.text) && !needsUpdate("phin.play('1 2').room(.3)") && needsUpdate('tempo(120)'), 'needsUpdate() only finds files from an earlier Morlam');
  // … and leaves today's files alone, and says which lines it could not be sure of
  const P = "phin.play('1 2 3 5')", B = `band(${P}, kick.hit('x x x x'))`, T = 'tempo(120)\n';
  const { convertNamesRun, convertSource: marksOnly } = await import('../tools/convert.mjs');
  for (const c of [`${P}.lastOf(4, x => x.room(.3))`, `${B}.lastOf(4, x => x.room(.3))`, `function all2() { return ${B} }\nall2().room(.3)`, `const all2 = () => { return ${B} }\nall2().room(.3)`, `const wet = (p) => p.room(.3)\nwet(${B})`,
    `const wet = (p) => p.room(.3)\nwet(${P})`, `function wet(a, p) { return p.room(.3) }\nwet(1, ${P})`, `const z = 1;\n(${B}).room(.3)`, `let s1 = ${B}\ns1 = ${P}\ns1.room(.3)`, `พิณ.play('1 2').room(.3)`, `section('a', 4, ${P}).room(.3)`, `a: ${P}.room(.3)\nb: ${B}.room(.3)`])
    ok(updateCode(T + c).text === convertNamesRun(marksOnly(T + c).out).out, `convert finds what .room() is on, as running it does: ${c}`, updateCode(T + c).text);
  ok(updateCode(`${T}const o = { a: ${P} }\no.a.room(.3)`).changes.some((c) => c.unsure) && !updateCode(`${T}${P}.room(.3)`).changes.some((c) => c.unsure), 'convert says which .room() it could not be sure of');
  for (const c of [`function band(x) { return stack(x, kick.hit('x x x x')) }\nband(${P}).room(.2)`, `function band(a,\n  b)\n{ return stack(a, b) }\nband(${P}, kick.hit('x'))`, `function tempo(b) { setcpm(b/4) }\ntempo(90)\n${P}.room(.2)`, `const pat = '1*2 3/2'\ns('bd').struct(pat)\n${P}.room(.2)`, "const mel = '0,2,4'\nn(mel)"])
    ok(!needsUpdate(c) && updateCode(c).text === c, `today's code is not taken for an old file: ${c}`, updateCode(c).text);
  { const r = updateCode(`const x = .4\n${P}.bright(x)`); ok(!needsUpdate(`const x = .4\n${P}.bright(x)`) && r.changes.length === 1 && r.changes[0].to === null, '.bright(x) is listed to change by hand'); }
  // what code() writes is always code that can be read and run, whatever is inside
  const { parse } = await import('acorn');
  for (const [c, re] of [
    [`stack(${P}).lpf("<300 900>").mask("<1 0>/4")`, /\.lpf\("<300 900>"\)\.mask\("<1 0>\/4"\)$/], [`stack(${P}).lpf(sine.range(200, 900).slow(4))`, /\.lpf\(sine\.range\(200, 900\)\.slow\(4\)\)$/], [`${P}.lpf(sine.range(200, 900))`, /\.lpf\(sine\.range\(200, 900\)\)/],
    [`stack(${P}).add(note("0 12"))`, /\/\* \.add/], [`stack(sing('we go now', '1 2 3'), ${P})`, /silence \/\* sung: we go now \*\/,/], [`stack(s('hh*8'), ${P})`, /silence \/\*[^]*phinstyle/], [`${P}.lastOf(4, x => x.add("2"))`, /x => x\.add\("2"\)/],
    [`a: song(section('one', 2, ${P}), section('two', 2, kick.hit('x x x x')))\nb: khaen.drone()`, /arrange\([^]*\/\/ one[^]*tr909_bd[^]*khaen_drone/], [`stack(${P}).lpf(300).gain(.5)`, /\.mul\(velocity\(0\.5\)\)$/],
    [`a: ${P}\nall(x => x.lpf(300))`, /\.apply\(x => x\.lpf\(300\)\)$/], [`a: ${P}\nSb: kick.hit('x x x x')`, /^(?![^]*phinstyle)[^]*tr909_bd/],
  ]) { const r = runMorlam(c), k = r.ok ? r.code() : ''; let e = ''; try { parse(k, { ecmaVersion: 2022 }); } catch (err) { e = err.message; } ok(re.test(k) && !e && runMorlam(k.replace(/^globalThis.*$/m, '')).ok, `code() of ${c}`, r.error ?? e + k); }
  { const r = runMorlam(`a: song(section('one', 2, ${P}))\nb: khaen.drone()`), s = runMorlam(`a: ${P}\nSb: kick.hit('x x x x')\nall(x => x.lpf(300))`);
    ok(/one: bars 1–2[^]*phin: melody[^]*khaen: drone/.test(r.explain()), 'explain() shows a song on a named line', r.explain());
    ok(!/phin/.test(s.explain()) && /lpf\(300\)[^]*kick/.test(s.explain()) && s.pattern.queryArc(0, 1).every((h) => h.value.cutoff === 300) && !s.warnings.length, 'a solo line and all(): only what sounds is listed', s.explain()); }
  // … and the same notes come back when it is run
  const sig = (x) => x.queryArc(0, 4).filter((h) => h.hasOnset()).map((h) => [h.whole.begin.toFraction(), h.value.s, typeof h.value.note === 'string' ? S.noteToMidi(h.value.note) : h.value.note, +(+(h.value.velocity ?? 1)).toFixed(3), +(+(h.value.gain ?? 1)).toFixed(3), h.value.cutoff, h.value.room].join()).sort().join(' ');
  for (const c of [`stack(${P}, kick.hit('x x x x')).lastOf(4, 'fast')`, `stack(${P}).lastOf(2, "quiet")`, `song(section('a', 2, ${P})).lastOf(2, "fast")`, `${P}.plain().lastOf("<2 4>", 'quiet')`, `stack(${P}).lastOf(2, 'trail')`, `a: ${P}\nall(x => x.lastOf(4, 'fast'))`, `a: ${P}\nb: kick.hit('x x')\nall(rev)`, `a: ${P}\nb: khaen.play('1 2')\neach(rev)`, `${P}.plain().lastOf(2, x => x.set({ cutoff: 300 }))`, `${P}.plain().superimpose(x => x.add({ note: 12 }))`, `${P}.plain().lastOf(2, x => x.sometimesBy(1, "quiet"))`, `a: ${P}\neach(x => x.gain(.5))`, `${P}.plain().gain("<.5 1>")`, `${P}.plain().room(".2 .3").delay(".2 .3")`, `${P}.plain().off(1/8, x => x.gain(.4))`,
    `${P}.plain().up('<0 1>')`, `${P}.plain().set({ room: .3 })`, `${P}.plain().lastOf(2, 'quiet')`, `stack(${P}.plain()).gain("<.5 1>")`, "setcpm(120/3)\nkhaen.play('1 2 3 5').plain()"]) {
    const r = runMorlam(c), k = r.ok ? r.code() : '', b = runMorlam(k.replace(/^globalThis.*$/m, '')); ok(b.ok && !/copy it from/.test(k) && sig(b.pattern) === sig(r.pattern), `code() plays the same: ${c}`, r.error ?? b.error ?? k); }
  for (const c of [`${P}.gain(sine.mul(.5))`, `const f = 300\nstack(${P}).lastOf(2, x => x.lpf(f))`]) ok(/copy it from your own code/.test(runMorlam(c).code()), `code() says what it cannot write: ${c}`, runMorlam(c).code());
  ok(/morlam-for-strudel\.js/.test(runMorlam(`${P}.outdoor(30)`).code()) && !/NaN/.test(runMorlam(`${P}.up('<0 1>')`).explain()), 'code() names the file .outdoor() needs');
  { const t = performance.now(); const u = updateCode(`tempo(1)\nlet m = ${P}\n${'m = m.gain(.5)\n'.repeat(30)}m.room(.3)`); ok(performance.now() - t < 500 && /m\.room\(\.3\)\.size\(\.6\)/.test(u.text) && !u.changes.some((c) => c.unsure), 'convert is quick when a name is made again and again', performance.now() - t); }
  { const c = `tempo(1)\n${Array.from({ length: 120 }, (_, i) => `const f${i} = (p, q) => ${i ? `f${i - 1}(p, q)` : 'p'}.room(.2)\nconst v${i} = f${i}(${P}, 1).room(.3)`).join('\n')}`, t = performance.now(); updateCode(c); ok(performance.now() - t < 1500, 'convert is quick on a long file with many functions', performance.now() - t); }
  ok(updateCode("tempo(120)\nconst g = (tempo) => tempo * 2\nband(phin.play('1')).lastOf(2, band => band.fast(2))").text === "setcpm(120/4)\nconst g = (tempo) => tempo * 2\nstack(phin.play('1')).lastOf(2, band => band.fast(2))", 'convert still updates tempo() next to a function that is given a tempo', '');
  for (const c of ["const o = { tempo(b) { return b } }\no.tempo(3)", "const f = 1, tempo = (b) => setcpm(b/4)\ntempo(90)", `const go = (x, band) => band(x)\ngo(${P}, stack)`, "let pat\npat = '1*2 3/2'\ns('bd').struct(pat)", "const go = p => s('bd').struct(p)\nconst r = '1*2 3/2'\ngo(r)"]) ok(!needsUpdate(c), `not an old file: ${c}`, updateCode(c).text);
  for (const c of ["'0*<0 1>'", "'0(3,<8 16>)'", "'0(<3 5>,8)'", "'0*{8 16}%2'"]) ok(runMorlam(`sing('we go now', '1 2 3').syllable(${c})`).ok, `.syllable(${c}) is fine`);
  ok(runMorlam(`explain(${P})`).prints.length === 1 && runMorlam(`print(code(${P}))`).prints.length === 1, 'explain(…) and code(…) in a program show their text once');
  // the example inside an error is code that runs, and it shows the word it is about
  for (const k of ['style', 'only', 'avoid', 'tongue', 'plain', 'timbre', 'lai', 'chan', 'once', 'answer', 'follow', 'fill', 'punchcard']) { const e = runMorlam(`${P}.lastOf(4, x => x.${k}('1'))`).error, eg = /e\.g\. (.*)$/m.exec(e)[1]; ok(eg.includes(`.${k}(`) && runMorlam(eg).ok, `the example for .${k}() runs`, eg); }
  ok(/no syllable 9/.test(runMorlam("sing('we go now', '1 2 3').syllable('<0 1 2 0 1 2 0 1 2 9>')").error) && runMorlam("sing('we go now', '1 2 3').syllable('<0 1 2 0 1 2 0 1 2 2>(3,8) [1 2]*4')").ok, '.syllable() checks every number, also after bar 8');
  { const m = runMorlam("setcpm(90/4)\nlai('sutsanaen')\nkhaen.drone()").M, back = m.__run.keep(), was = m.state.lai; m.setcpm(200/3, 3); m.lai('noi'); back(); ok(m.state.bpm === 90 && m.state.beats === 4 && m.state.lai === was, 'keep() puts the speed and the lai back'); }
  // explain() and code() on a stack with an action after it, and on named lines, still show the parts
  const st = runMorlam("stack(phin.play('1 2 3 5'), kick.hit('x x x x')).lpf(300)"), named = runMorlam("a: phin.play('1 2 3 5')\nb: stack(kick.hit('x x x x')).room(.2)");
  ok(/phin: melody/.test(st.explain()) && /kick: rhythm/.test(st.explain()) && /\.lpf\(300\)/.test(st.explain()) && /phinstyle[^]*\)\.lpf\(300\)$/.test(st.code()), 'explain() and code() of stack(…).lpf(300)', st.explain());
  ok(/phin: melody/.test(named.explain()) && /tr909_bd[^]*\.room\(0\.2\)/.test(named.code()), 'explain() and code() of named lines with a stack inside', named.code());
  const vol = runMorlam("stack(phin.play('1 2 3 5').gain('<1 .5>'), kick.hit('x x x x')).gain('<.8 1>')");
  ok(/stack volume "<\.8 1>"/.test(vol.explain()) && /velocity\("<1 \.5>"\)/.test(vol.code()) && !/object|…|pattern/.test(vol.explain() + vol.code()), 'explain() and code() show a volume that changes', vol.code());
  const low = (m) => runMorlam(`sing('we go now', '${m}')`).pattern._lines[0].syls.map((y) => y.midi);
  ok(low('a-- b-- c-').join() === '33,35,48', 'sing(): - after a letter keeps the octave too', JSON.stringify(low('a-- b-- c-')));
  ok(low('1- 2- 3-')[0] === low('1 2 3')[0] - 12 || low('1- 2- 3-')[0] === low("1' 2' 3'")[0] - 24, "sing(): - keeps the octave as written, as ' does", JSON.stringify([low('1- 2- 3-'), low('1 2 3')])); }
{
  const cuts = (...ps) => [...new Set(ps.flatMap((p) => q(p)).filter((h) => h.value.cut !== undefined).map((h) => h.value.s.split('_')[0] + ':' + h.value.cut))].sort().join(' ');
  ok(cuts(phin.play('1 2 3 5'), M.phinelec.play('1 2 3 5'), so.play('1 2 3 5')) === 'phin:1 phinelec:11 so:13', 'each plucked or bowed instrument has its own cut group, so one never silences another', cuts(phin.play('1 2 3 5'), M.phinelec.play('1 2 3 5'), so.play('1 2 3 5')));
  const open = "'1___ ~ 2___ ~ 3___ ~ 5___ ~'";
  ok(cuts(phin.play(eval(open)), M.phinelec.play(eval(open))) === 'phin:1 phin:2 phinelec:11 phinelec:12', 'the open strings of phin and phinelec are in different cut groups too', cuts(phin.play(eval(open)), M.phinelec.play(eval(open))));
  ok(cuts(so.play('1 2 3 5').cut(3)) === 'so:3', 'a written .cut() still wins');
}
{
  const nanErr = (c) => { const r = runNaN(c); return !r.ok && /got NaN/.test(r.error) && /\.gain\(level\)\.gain\(\.5\)|write the numbers out|plain numbers/i.test(r.error); };
  ok(nanErr("const level = '<.5 .8>'\nphin.play('1 2 3 5').gain(level * .5)"), "a pattern text times a number (NaN) in .gain() stops with an error that says how to write it");
  ok(nanErr("const l = '<.5 .8>'\nstack(phin.play('1 2'), kick.hit('x x')).gain(l * .5)"), 'NaN in a stack .gain() stops too');
  ok(nanErr("phin.play('1 2').lpf('<200 400>' * 2)") && nanErr("kick.hit('x x').pan(undefined * 1)"), 'NaN in any Strudel setting on an instrument stops');
  ok(nanErr("phin.play('1 2').off(1/8, x => x.gain('<.5 .8>' * 2))"), 'NaN inside x => … stops too');
  ok(runNaN("const level = '<.5 .8>'\nphin.play('1 2 3 5').gain(level).gain(.5)").ok, 'the fix the error suggests plays');
  ok(nanErr("const l = '<.5 .8>'\nsing('la la la la', '1 2 3 5').gain(l * .5)") && nanErr("const l = '<.5 .8>'\nphin.play('1 2').gain(sine.range(l * .5, 1))") && nanErr("const l = '<.5 .8>'\nphin.play('1 2').gain(slider(l * .5))") && nanErr("cat(phin.play('1 2'), kick.hit('x')).gain(NaN)"), 'NaN stops on a sung line, a moving number, a slider and cat() too');
  { const r = runNaN("const l = '<.5 .8>'\nphin.play('1 2').gain(.5)\nkick.hit('x x').gain(l * .5)"); ok(!r.ok && /^Line 3:/.test(r.error), 'the NaN error points at the line with the arithmetic', r.error?.split('\n')[0]); }
  { const r = runNaN("phin.play(NaN)"); ok(!r.ok && !/got NaN/.test(r.error), '.play(NaN) keeps its own error (notes in quotes)', r.error?.split('\n')[0]); }
}
{
  // a grace note or slide before a note on beat 1 falls at the end of the bar before: it plays when Strudel asks in short windows
  const g = phin.play('1 _ 3 _  5 _ _ _  2 _ 1 _  5- _ _ _').style(1), key = (h) => h.whole.begin.valueOf().toFixed(6) + h.value.note + h.value.s;
  const whole = new Set(q(g, 0, 8).map(key)), step = new Set();
  for (let t = 0; t < 8; t += 0.0613) for (const h of (g.pattern ?? g).queryArc(t, Math.min(8, t + 0.0613))) if (h.hasOnset()) step.add(key(h));   // windows like Strudel's: they seldom end on a bar line
  ok(whole.size > 0 && [...whole].every((k) => step.has(k)) && [...step].every((k) => whole.has(k)), 'grace notes before beat 1 are not lost in short query windows', [...whole].filter((k) => !step.has(k)));
}
  { // a lead-in into a section that has no such note is not played (the section ends on the bar line)
    const sg = song(section('a', 1, phin.play('1 _ 3 _  5 _ _ _').style(1)), section('b', 1, kick.hit('x x x x')));
    const ph = (sg.pattern ?? sg).queryArc(0, 2).filter((h) => h.hasOnset() && /phin/.test(h.value.s));
    ok(ph.every((h) => h.whole.end.valueOf() <= 1 + 1e-9), 'no lead-in at the end of a section points into the next one', ph.map((h) => h.whole.begin.valueOf()));
  }
{
  // a sung harmony keeps its balance under a later .gain(): the second voice is quieter in velocity, not in gain
  const lv = (p) => [...new Set((p.pattern ?? p).queryArc(-1, 2).filter((h) => h.hasOnset() && h.value.sing).map((h) => +((h.value.gain ?? 1) * (h.value.velocity ?? 1) * (h.value.postgain ?? 1)).toFixed(3)))].sort().join(' ');
  ok(lv(M.sing('we go home now', '1 2 3 5').harmony(2)) === '0.352 0.8', 'harmony(): .44 of the tune, as before', lv(M.sing('we go home now', '1 2 3 5').harmony(2)));
  ok(lv(M.sing('we go home now', '1 2 3 5').harmony(2).gain(.5)) === '0.22 0.5', 'harmony().gain(.5): both voices, the balance stays', lv(M.sing('we go home now', '1 2 3 5').harmony(2).gain(.5)));
  ok(lv(M.sing('we go home now', '1 2 3 5').double().gain(.6)) === '0.09 0.6', 'double().gain(.6): the low voice stays quiet', lv(M.sing('we go home now', '1 2 3 5').double().gain(.6)));
  ok(lv(M.sing('we go home now', '1 2 3 5').harmony(2).velocity(.8)) === '0.282 0.64', 'harmony().velocity(.8): the balance stays', lv(M.sing('we go home now', '1 2 3 5').harmony(2).velocity(.8)));
  ok(lv(M.sing('we go home now', '1 2 3 5').double().velocity('<1 .5>')) === '0.06 0.12 0.4 0.8', 'double().velocity(…): the low voice stays quiet', lv(M.sing('we go home now', '1 2 3 5').double().velocity('<1 .5>')));
  ok(lv(M.stack(M.sing('we go home now', '1 2 3 5').harmony(2)).velocity(.5)) === '0.176 0.4', 'stack(harmony()).velocity(.5): the balance stays', lv(M.stack(M.sing('we go home now', '1 2 3 5').harmony(2)).velocity(.5)));
  ok(lv(M.sing('we go home now', '1 2 3 5').gain(.5).gain(.5)) === '0.25', 'sing().gain(.5).gain(.5): the second .gain() makes it quieter again, as on an instrument', lv(M.sing('we go home now', '1 2 3 5').gain(.5).gain(.5)));
  ok(lv(M.sing('we go home now', '1 2 3 5').gain(.5).harmony(2).gain(.5)) === '0.11 0.25', 'gain().harmony().gain(): both', lv(M.sing('we go home now', '1 2 3 5').gain(.5).harmony(2).gain(.5)));
  { const two = M.sing(`we go home now\nthe river is wide`, `1 2 3 5\n5 3 2 1 1`); const on = (p) => p.queryArc(0, 4).filter((h) => h.hasOnset()).length;
    ok(on(two.line(1).harmony(2)) === 2 * on(two.line(1)) && on(two.line(1).double()) === 2 * on(two.line(1)) && on(two.line(1).vib(5)) === on(two.line(1)), '.line(1).harmony() / .double() / .vib(): only that line', [on(two.line(1)), on(two.line(1).harmony(2))]); }
  { const lvK = (p) => [...new Set(p.queryArc(0, 1).filter((h) => h.hasOnset()).map((h) => +((h.value.gain ?? 1) * (h.value.velocity ?? 1)).toFixed(3)))].sort().join(' ');
    const k1 = M.khaen.play('1 2 3 5').gain(.5); ok(lvK(M.stack(k1).velocity(.5)) === lvK(k1.velocity(.5)), 'stack(khaen.gain(.5)).velocity(.5): the same as on the part', [lvK(M.stack(k1).velocity(.5)), lvK(k1.velocity(.5))]); }
}
{
  // lang-12 review: .gain() keeps the author's rule (a second one makes it quieter) through other methods; .line() twice; levels in stacks
  const lv = (p) => [...new Set((p.pattern ?? p).queryArc(0, 2).filter((h) => h.hasOnset()).map((h) => +((h.value.gain ?? 1) * (h.value.velocity ?? 1) * (h.value.postgain ?? 1)).toFixed(3)))].sort().join(' ');
  const L = () => M.sing('we go home now', '1 2 3 5');
  ok(lv(L().gain(.5).room(.2).gain(.5)) === '0.25' && lv(L().room(.2).gain(.5).gain(.5)) === '0.25' && lv(L().gain('<.5 .5>').gain(.5)) === '0.25' && lv(L().syllables().gain(.5).gain(.5)) === '0.25', 'sung: a second .gain() after other methods is quieter again', [lv(L().gain(.5).room(.2).gain(.5)), lv(L().room(.2).gain(.5).gain(.5)), lv(L().gain('<.5 .5>').gain(.5))]);
  const P = () => M.phin.play('1 2');
  ok(lv(P().gain(.5).gain(.5)) === lv(P().gain(.25)), 'phin.gain(.5).gain(.5) is .gain(.25)', [lv(P().gain(.5).gain(.5)), lv(P().gain(.25))]);
  ok(lv(M.stack(P()).gain(.5).velocity(.5)) === lv(P().gain(.5).velocity(.5)), 'stack(…).gain(.5).velocity(.5) as in Strudel', [lv(M.stack(P()).gain(.5).velocity(.5)), lv(P().gain(.5).velocity(.5))]);
  let e1 = ''; try { L().gain(150); } catch (e) { e1 = e.message; } ok(/far too loud/.test(e1), 'sing(…).gain(150) is an error', e1);
  const three = M.sing('we go\nhome now\nfar off', '1 2\n3 5\n5 3');
  const words = (p) => [...new Set(p.queryArc(0, 8).filter((h) => h.hasOnset() && h.value.sing).map((h) => h.value.lyric))].join(' / ');
  ok(words(three.line(2).line(0).harmony(2)) === 'far off' && words(three.line('0 2').line(1).vib(5)) === 'far off', '.line() twice, then .harmony() / .vib(): the same line', [words(three.line(2).line(0).harmony(2)), words(three.line('0 2').line(1).vib(5))]);
  const four = M.sing('we go\nhome now', '1 2\n3 5'), n0 = M.state.sung.length; four.line(1).gain(.5).vib(5); ok(M.state.sung.length === n0, '.gain() / .line() then .vib(): no extra sung line for the studio', [n0, M.state.sung.length]);
}
{
  // lang-14: a harmony in a stack keeps its balance under .gain().velocity(), also one stack deeper; fades stay; getters
  // keep the level; loudness that multiplies past 10 is an error; explain() still says the stack's .gain()
  const lv = (p) => [...new Set((p.pattern ?? p).queryArc(0, 2).filter((h) => h.hasOnset() && h.value.sing).map((h) => +((h.value.gain ?? 1) * (h.value.velocity ?? 1) * (h.value.postgain ?? 1)).toFixed(3)))].sort().join(' ');
  const L = () => M.sing('we go home now', '1 2 3 5');
  ok(lv(M.stack(L().harmony(2)).gain(.5).velocity(.5)) === '0.088 0.2' && lv(M.stack(M.stack(L().harmony(2))).gain(.5).velocity(.5)) === '0.088 0.2' && lv(M.section('a', 2, M.stack(L().harmony(2), M.phin.play('1'))).gain(.5).velocity(.5)) === '0.088 0.2', 'stack(harmony).gain().velocity(): the balance stays, one stack deeper too', [lv(M.stack(L().harmony(2)).gain(.5).velocity(.5)), lv(M.stack(M.stack(L().harmony(2))).gain(.5).velocity(.5))]);
  const faded = (p) => p.queryArc(0, 2).filter((h) => h.hasOnset() && h.value.sing).every((h) => Object.keys(h.value).some((k) => /fade/i.test(k)));
  ok(faded(M.stack(L().fadeOut(2)).gain(.5)) && faded(M.stack(L().harmony(2).fadeIn(2)).gain(.5)) && faded(M.section('a', 2, L().fadeIn(2)).gain(.5)), 'a fade on a sung line stays under stack(…).gain()');
  ok(lv(L().gain(.5).add.squeeze(S.note(12)).gain(.5)) === '0.25' && lv(L().gain(.5).room(.2).add.out(S.note(12)).gain(.5)) === '0.25' && lv(L().gain(.5).add(S.note(12)).gain(.5)) === '0.25', '.add.squeeze() / .add.out() keep the level rule', [lv(L().gain(.5).add.squeeze(S.note(12)).gain(.5))]);
  ok(throwsMorlam(() => M.phin.play('1').gain(9).gain(9), /far too loud/) && throwsMorlam(() => L().gain(9).gain(9), /far too loud/) && throwsMorlam(() => M.stack(M.phin.play('1')).gain(150), /far too loud/), 'a .gain() that multiplies past 10 is an error');
  ok(/then \.gain\(0\.5\)/.test(M.explain(M.stack(L()).gain(.5))), 'explain(stack(sing(…)).gain(.5)) says the .gain()', M.explain(M.stack(L()).gain(.5)));
  const t0 = performance.now(); for (let i = 0; i < 5; i++) runNaN(''); ok((performance.now() - t0) / 5 < 10, 'runMorlam() does not set up Strudel\'s methods again each time', ((performance.now() - t0) / 5).toFixed(1) + ' ms');
}
console.log(`passed ${pass}, failed ${fail}`);
process.exit(fail ? 1 : 0);

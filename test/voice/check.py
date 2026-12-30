"""Render the sing() test set and check it. Rerun after every change to the voice (core, renderer or voicebank).

  node test/voice/suite.mjs
  python3 test/voice/check.py <renderer dir with render_line.py> test/voice/out [--no-render]

Checks for every rendered line (fails are listed per case):
  length    the audio is exactly `total` seconds (the core's begin/end depend on it)
  onset     each syllable's vowel starts at lead + the durations before it, within 20 ms (from the renderer's timing.json)
  gap       no dropout inside a sung phrase: from the first vowel to the last syllable's vowel (+0.1 s) the voice never
            drops 30 dB below the line's level for more than 200 ms (a stop like "up to" is ~150 ms, longer at slow tempos), unless the lyric
            has a breath (~) there
  cut       nothing important is cut by the core's begin: the sound before (lead - PRE) is quiet, so consonants that
            start earlier than PRE before the first vowel are not lost
  level     the line peaks between -6 and 0 dBFS and is not silent
  coda      (trial, MORLAM_CODA=1) each final consonant before a rest is at least its CODA_MIN (t k p 0.086 s,
            b d g 0.068, n 0.084, l r 0.112, s sh 0.147 …, x0.7 in a cluster), unless the rest had no more time to lend
"""
import sys, os, json, wave, subprocess, numpy as np
VOW = set('aa ae ah ao aw ax ay eh er ey ih iy ow oy uh uw'.split())

LEAD_PRE = 0.25            # SING_PRE in src/morlam.mjs
BREATH_IN = 0.6            # BREATH_IN in src/morlam.mjs
# a stop between words (up to, af-ter) is a natural silence of up to ~150 ms; longer means the voice dropped out
ONSET_MS, GAP_DB, GAP_MS = 20, 30, 200
VMIN = {**{p: .04 for p in 'ih ah ax uh'.split()}, **{p: .07 for p in 'ay aw oy ey ow'.split()}}; CMIN = .02   # same as ds_core.py
CODA_MIN = {**{p: .086 for p in 'p t k'.split()}, **{p: .068 for p in 'b d g'.split()}, 'ch': .098, 'jh': .098,
            'm': .098, 'n': .084, 'ng': .133, 'l': .112, 'r': .112,
            'f': .14, 'th': .126, 's': .147, 'sh': .147, 'z': .105, 'zh': .105, 'v': .084, 'dh': .07}   # same as ds_core.py   # same as ds_core.py

def read(path):
    w = wave.open(path); sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return x, sr

def env_db(x, sr, win=0.01):
    h = int(sr * win); n = len(x) // h
    e = np.sqrt(np.mean(x[: n * h].reshape(n, h) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(e), win

def check(req, outdir):
    fails, info = [], {}
    wav = os.path.join(outdir, req['key'] + '.wav'); tj = os.path.join(outdir, req['key'] + '.timing.json')
    if not os.path.exists(wav): return ['missing audio'], info
    x, sr = read(wav)
    if abs(len(x) - round(req['total'] * sr)) > 1: fails.append(f"length {len(x) / sr:.4f} s, should be {req['total']} s")
    peak = 20 * np.log10(np.abs(x).max() + 1e-12); info['peak'] = round(float(peak), 1)
    if peak < -6 or peak > 0: fails.append(f'peak {peak:.1f} dBFS')
    if os.path.exists(tj):
        t = json.load(open(tj))
        errs = [abs(g - e) * 1000 for g, e in zip(t['model_vowel_start'], t['expected'])]
        info['onset_max_ms'] = round(max(errs), 1)
        if max(errs) > ONSET_MS: fails.append(f'onset off by {max(errs):.0f} ms')
        if 'phones' in t and float(os.environ.get('MORLAM_CODA', 0)) == 1:   # trial rule, see ds_core.py coda_into_rest
            ph = t['phones']; short = []
            for i in range(1, len(ph) - 1):
                if ph[i][0] in ('SP', 'AP') or ph[i + 1][0] not in ('SP', 'AP'): continue
                k = i   # the consonants after the last vowel, up to this rest
                while k > 0 and ph[k - 1][0] not in VOW and ph[k - 1][0] not in ('SP', 'AP'): k -= 1
                if ph[i][0] in VOW or ph[k - 1][0] not in VOW: continue
                f = .7 if i > k else 1
                for p, d in ph[k:i + 1]:
                    # short is a fault only while the rest still has time to lend (rest longer than what was needed)
                    if d < CODA_MIN.get(p, .086) * f - 0.006 and ph[i + 1][1] > 2 * (CODA_MIN.get(p, .086) * f - d) + 0.024:
                        short.append(f"{p} {d * 1000:.0f} ms")
            info['coda_short'] = len(short)
            if short: fails.append('final consonants before a rest too short: ' + ', '.join(short))
        if 'phones' in t and float(os.environ.get('MORLAM_DENSE', 0)) == 1:   # trial dense-1, see ds_core.py vowel_floor
            ph = t['phones']; low = []
            for i, (p, d) in enumerate(ph):
                if p not in VOW: continue
                j = i + 1
                while j < len(ph) and ph[j][0] not in VOW and ph[j][0] not in ('SP', 'AP'): j += 1
                spare = sum(max(0, dd - CMIN) for _, dd in ph[i + 1:j])
                if d < VMIN.get(p, .055) - 0.012 and spare > 0.012: low.append(f'{p} {d * 1000:.0f} ms')
            info['vowel_short'] = len(low)
            if low: fails.append('vowels shorter than VMIN while their consonants have time to spare: ' + ', '.join(low))
        if 'phones' in t and float(os.environ.get('MORLAM_REDUCE', 0)) == 1 and req.get('case') == 'fast-flap':   # trial dense-1, ds_core.py reduce_fast
            n = sum(p == 'dx' for p, _ in t['phones'])
            if n < 2: fails.append(f'fast t before a vowel should be a flap (dx) twice, got {n}')
    db, win = env_db(x, sr)
    ref = np.percentile(db[int(req['lead'] / win): int((req['total'] - req['tail']) / win)], 90)
    # sung spans: from each vowel onset to the start of the next breath / the line end; melisma notes continue the span
    t = req['lead']; spans = []; cur = None; last_on = None
    for n in req['notes']:
        if n['text'] is None:
            if cur: spans.append((cur, t)); cur = None
        else:
            if cur is None: cur = t
            if n['text'] != '-': last_on = t
        t += n['dur']
    if cur: spans.append((cur, min(t, last_on + 0.1 + 0.03)))   # the final consonant of the line may fall silent
    # an h is nearly silent by nature ("oh home"): its frames do not count as a dropout
    quiet = np.zeros(len(db), bool)
    if os.path.exists(tj):
        tt = json.load(open(tj))
        if 'phones' in tt:
            sh = float(np.mean(np.array(tt['expected']) - np.array(tt['model_vowel_start']))) if tt['expected'] else 0
            t0 = sh
            for p, d in tt['phones']:
                if p == 'hh': quiet[max(0, int(t0 / win)): int((t0 + d) / win) + 1] = True
                t0 += d
    worst = 0
    for a, b in spans:
        i0, i1 = int((a + 0.03) / win), int((b - 0.03) / win)
        seg = db[i0:i1]   # 30 ms grace at both ends (consonants)
        low = (seg < ref - GAP_DB) & ~quiet[i0:i1]
        run = longest = 0
        for v in low:
            run = run + 1 if v else 0; longest = max(longest, run)
        worst = max(worst, longest * win * 1000)
    info['gap_ms'] = round(worst)
    if worst > GAP_MS: fails.append(f'{worst:.0f} ms of silence inside a phrase')
    # what the core cuts off: everything before lead - PRE
    # a line that starts with a breath in (breath: 'in') starts BREATH_IN before its vowel instead
    pre = db[: int((req['lead'] - (BREATH_IN if req.get('breath') == 'in' else LEAD_PRE)) / win)]
    cut = float(pre[-5:].max()) - ref if len(pre) >= 5 else -99
    info['cut_db'] = round(cut, 1)
    if cut > -20: fails.append(f'sound {cut:.0f} dB below the line level is cut off before the first consonant (PRE too short)')
    return fails, info

if __name__ == '__main__':
    rdir, outdir = sys.argv[1], sys.argv[2]
    reqs = json.load(open(os.path.join(outdir, 'requests.json')))
    if '--no-render' not in sys.argv:
        r = subprocess.run([sys.executable, os.path.join(rdir, 'render_line.py'), os.path.join(outdir, 'requests.json'), outdir], capture_output=True, text=True)
        if r.returncode: print(r.stderr[-2000:]); sys.exit(2)
    bad = 0
    for req in reqs:
        fails, info = check(req, outdir)
        bad += bool(fails)
        print(f"{'✗' if fails else '✓'} {req['case']:<15} line {req['line'] + 1} {req['bpm']:>3} BPM  {req['text'][:34]:<34} {info}" + ''.join(f'\n    ✗ {f}' for f in fails))
    print(f'{len(reqs) - bad}/{len(reqs)} lines pass')
    sys.exit(1 if bad else 0)

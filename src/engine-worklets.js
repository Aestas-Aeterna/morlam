// engine-worklets.js: faster versions of four of Strudel's sound processors, with the same output, sample for sample,
// and the tail of long reverbs.
// Loaded into the audio thread before Strudel's own worklets. It stands at registerProcessor(): when Strudel registers one of
// these processors, a subclass is registered in its place. The subclass does the common case with everything that stays the same
// during a block worked out once, and hands anything else to Strudel's own process().
// test/engine.mjs compares both, sample for sample. If Strudel changes a processor, that test fails first.
(() => {
  if (globalThis.__morlamWorklets) return;
  globalThis.__morlamWorklets = true;
  const N = 128, INVSR = 1 / sampleRate, PI = Math.PI, TWO_PI = 2 * PI;
  const freqs = new Float64Array(N);   // scratch, shared: process() calls never overlap

  // the pitch of every sample of the block, or null if it stays the same (then freqs[0] holds it)
  const pitch = (frequency, detune) => {
    const f0 = frequency[0], d0 = detune[0];
    if (frequency.length === 1 && detune.length === 1) { freqs[0] = f0 * Math.pow(2, d0 / 100 / 12); return null; }
    let lastD = d0, mul = Math.pow(2, d0 / 100 / 12);
    const manyF = frequency.length > 1, manyD = detune.length > 1;
    for (let i = 0; i < N; i++) {
      if (manyD && detune[i] !== lastD) { lastD = detune[i]; mul = Math.pow(2, lastD / 100 / 12); }
      freqs[i] = (manyF ? frequency[i] : f0) * mul;
    }
    return freqs;
  };

  const faster = {
    'supersaw-oscillator': (Base) => class extends Base {
      process(inputs, outputs, params) {
        const begin = params.begin[0], end = params.end[0];
        if (end >= 0 && currentTime >= end + 0.5) return false;
        if ((end >= 0 && currentTime >= end) || currentTime <= begin || !(begin >= 0)) return true;
        const L = outputs[0][0], R = outputs[0][1];
        if (params.freqspread.length !== 1 || params.panspread.length !== 1 || L.length !== N || !R) return super.process(inputs, outputs, params);
        const voices = params.voices[0], spread = params.freqspread[0], pan = params.panspread[0] * 0.5 + 0.5;
        const g0 = Math.sqrt(1 - pan), g1 = Math.sqrt(pan), scale = spread / (voices - 1), center = spread * 0.5;
        const phase = this.phase, moving = pitch(params.frequency, params.detune);
        for (let n = 0; n < voices; n++) phase[n] = phase[n] ?? Math.random();
        for (let n = 0; n < voices; n++) {
          const ratio = Math.pow(2, (voices < 2 ? 0 : n * scale - center) / 12);
          const gl = n & 1 ? g1 : g0, gr = n & 1 ? g0 : g1;
          let p = phase[n];
          if (moving === null) {
            const x = freqs[0] * ratio * INVSR, dt = x - Math.floor(x), d = Math.min(dt, 1 - dt), up = 1 - d, inv = 1 / d;
            for (let i = 0; i < N; i++) {
              let v = 2 * p - 1;
              if (p < d) { const q = p * inv; v -= 2 * q - q * q - 1; } else if (p > up) { const q = (p - 1) * inv; v -= q * q + 2 * q + 1; }
              L[i] += v * gl; R[i] += v * gr;
              p += dt; if (p >= 1) p -= 1;
            }
          } else {
            for (let i = 0; i < N; i++) {
              const x = moving[i] * ratio * INVSR, dt = x - Math.floor(x), d = Math.min(dt, 1 - dt);
              let v = 2 * p - 1;
              if (p < d) { const q = p * (1 / d); v -= 2 * q - q * q - 1; } else if (p > 1 - d) { const q = (p - 1) * (1 / d); v -= q * q + 2 * q + 1; }
              L[i] += v * gl; R[i] += v * gr;
              p += dt; if (p >= 1) p -= 1;
            }
          }
          phase[n] = p;
        }
        return true;
      }
    },

    'pulse-oscillator': (Base) => class extends Base {
      process(inputs, outputs, params) {
        if (this.disconnected) return false;
        if (currentTime <= params.begin[0]) return true;
        if (currentTime >= params.end[0]) return false;
        const out = outputs[0], first = out[0];
        if (params.pulsewidth.length !== 1 || first.length !== N) return super.process(inputs, outputs, params);
        const pw = (1 - Math.min(Math.max(params.pulsewidth[0], -0.99), 0.99)) * PI, moving = pitch(params.frequency, params.detune);
        let { phi, Y0, Y1, dphif, envf, B } = this, env = 1, f = freqs[0], dphi = f * TWO_PI * INVSR;
        B = Math.max(0, 2.3 * (1 - 0.0001 * f));
        for (let i = 0; i < N; i++) {
          if (moving !== null) { f = moving[i]; dphi = f * TWO_PI * INVSR; B = Math.max(0, 2.3 * (1 - 0.0001 * f)); }
          dphif += 0.1 * (dphi - dphif);
          env *= 0.9998; envf += 0.1 * (env - envf);
          phi += dphif; if (phi >= PI) phi -= TWO_PI;
          const a = Math.cos(phi + B * Y0); Y0 = 0.5 * (a + Y0);
          const b = Math.cos(phi + B * Y1 + pw); Y1 = 0.5 * (b + Y1);
          first[i] = 0.15 * (a - b) * envf;
        }
        for (let o = 1; o < out.length; o++) out[o].set(first);
        this.phi = phi; this.Y0 = Y0; this.Y1 = Y1; this.dphif = dphif; this.envf = envf; this.B = B;
        return true;
      }
    },

    'distort-processor': (Base) => class extends Base {
      process(inputs, outputs, params) {
        const input = inputs[0], output = outputs[0];
        if (input[0] === undefined || params.distort.length !== 1 || params.postgain.length !== 1) return super.process(inputs, outputs, params);
        this.started = true;
        const level = Math.min(Math.max(params.postgain[0], 0.001), 1), shape = Math.expm1(params.distort[0]), curve = this.algorithm;
        for (let ch = 0; ch < input.length; ch++) {
          const from = input[ch], to = output[ch];
          if (ch > 0 && same(from, input[0])) { to.set(output[0]); continue; }   // both sides alike: shape it once
          for (let n = 0; n < N; n++) to[n] = level * curve(from[n], shape);
        }
        return true;
      }
    },

    'lfo-processor': (Base) => class extends Base {
      process(inputs, outputs, params) {
        const kind = params.shape[0], out = outputs[0];
        if (currentTime >= params.end[0]) return false;
        if (currentTime <= params.begin[0]) return true;
        if (params.curve[0] !== 1 || kind > 1 || out.length !== 1 || out[0].length !== N) return super.process(inputs, outputs, params);
        const frequency = params.frequency[0], depth = params.depth[0], skew = params.skew[0], dc = params.dcoffset[0], lo = params.min[0], hi = params.max[0], to = out[0];
        if (this.phase == null) { const x = params.time[0] * frequency + params.phaseoffset[0]; this.phase = x - (x | 0); }
        const dt = frequency * INVSR, rest = 1 - skew;
        let p = this.phase;
        for (let n = 0; n < N; n++) {
          const w = kind === 1 ? Math.sin(TWO_PI * p) * 0.5 + 0.5 : p >= skew ? 1 / rest - p / rest : p / skew;
          to[n] = Math.min(Math.max((w + dc) * depth, lo), hi);
          p += dt; if (p > 1) p -= 1;
        }
        this.phase = p;
        return true;
      }
    },
  };
  const same = (a, b) => { for (let i = 0; i < N; i++) if (a[i] !== b[i]) return false; return true; };

  const register = globalThis.registerProcessor;

  // The late part of a long reverb. The browser's ConvolverNode costs as much for the 7th second of a reverb as for the first,
  // because every stretch of it is transformed forward and back on its own. Here one transform forward and one back serve the
  // whole tail. The ConvolverNode still plays the first 2 * B samples; this plays the rest and adds up to the same reverb.
  // B samples come in, B samples go out two blocks later, and the work in between is spread evenly over the quanta.
  const B = 8192, F = 2 * B, SLOTS = B / N;
  const cosT = new Float64Array(B), sinT = new Float64Array(B), rev = new Uint32Array(F);
  for (let i = 0; i < B; i++) { cosT[i] = Math.cos((TWO_PI * i) / F); sinT[i] = -Math.sin((TWO_PI * i) / F); }
  for (let i = 0, bits = Math.log2(F); i < F; i++) { let x = i, y = 0; for (let b = 0; b < bits; b++) { y = (y << 1) | (x & 1); x >>= 1; } rev[i] = y; }
  const fft = (re, im) => {   // in place, radix 2
    for (let i = 0; i < F; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let i = 0; i < F; i += 4) {   // the first two rounds need no turning
      const a = re[i] + re[i + 1], b = re[i] - re[i + 1], c = re[i + 2] + re[i + 3], d = re[i + 2] - re[i + 3];
      const e = im[i] + im[i + 1], f = im[i] - im[i + 1], g = im[i + 2] + im[i + 3], h = im[i + 2] - im[i + 3];
      re[i] = a + c; re[i + 2] = a - c; re[i + 1] = b + h; re[i + 3] = b - h;
      im[i] = e + g; im[i + 2] = e - g; im[i + 1] = f - d; im[i + 3] = f + d;
    }
    for (let size = 8; size <= F; size *= 2) {
      const half = size / 2, step = F / size;
      for (let i = 0; i < F; i += size) {
        for (let k = i, w = 0, end = i + half; k < end; k++, w += step) {
          const c = cosT[w], s = sinT[w], j = k + half, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c;
          re[j] = re[k] - x; im[j] = im[k] - y; re[k] += x; im[k] += y;
        }
      }
    }
  };
  const spectrum = () => ({ lr: new Float32Array(B + 1), li: new Float32Array(B + 1), rr: new Float32Array(B + 1), ri: new Float32Array(B + 1), silent: true });
  const split = (re, im, to) => {   // left went in as the real part, right as the imaginary part
    for (let k = 0; k <= B; k++) {
      const m = (F - k) % F, a = re[k], b = im[k], c = re[m], d = im[m];
      to.lr[k] = (a + c) / 2; to.li[k] = (b - d) / 2; to.rr[k] = (b + d) / 2; to.ri[k] = (c - a) / 2;
    }
  };
  register('morlam-reverb-tail', class extends AudioWorkletProcessor {
    constructor() {
      super();
      this.on = true; this.slot = 0; this.block = 0; this.parts = 0; this.ready = 0;
      this.port.onmessage = ({ data }) => { if (data.stop) this.on = false; else this.load(data); };
    }
    load({ left, right }) {   // the reverb from sample 2 * B on
      this.ir = [left, right]; this.parts = Math.ceil(left.length / B); this.ready = 0;
      this.H = Array.from({ length: this.parts }, spectrum);
      if (this.X && this.X.length >= this.parts) return;
      this.X = Array.from({ length: this.parts }, spectrum);
      this.re ??= new Float64Array(F); this.im ??= new Float64Array(F);
      this.sum ??= { lr: new Float64Array(B + 1), li: new Float64Array(B + 1), rr: new Float64Array(B + 1), ri: new Float64Array(B + 1) };
      this.inL ??= new Float32Array(F); this.inR ??= new Float32Array(F); this.outL ??= new Float32Array(B); this.outR ??= new Float32Array(B);
      this.nextL ??= new Float32Array(B); this.nextR ??= new Float32Array(B);
      this.heard = 0; this.sounding = false; this.busy = false;
    }
    process([input], [output]) {
      if (!this.on) return false;
      if (!this.parts) return true;
      const at = this.slot * N, L = input[0], R = input[1] ?? L, { inL, inR } = this;
      // in and out
      if (L) { inL.set(L, B + at); inR.set(R, B + at); if (!this.any) for (let i = 0; i < N; i++) if (L[i] !== 0 || R[i] !== 0) { this.any = true; break; } }
      else { inL.fill(0, B + at, B + at + N); inR.fill(0, B + at, B + at + N); }
      if (this.sounding) { output[0].set(this.outL.subarray(at, at + N)); output[1].set(this.outR.subarray(at, at + N)); }
      this.work();
      if (++this.slot === SLOTS) this.turn();
      return true;
    }
    turn() {   // a block is full
      this.slot = 0;
      [this.outL, this.nextL] = [this.nextL, this.outL]; [this.outR, this.nextR] = [this.nextR, this.outR];
      this.sounding = this.busy;
      this.block++;
      const x = this.X[this.block % this.X.length];
      x.silent = !this.any && !this.was;   // this block and the one before
      this.was = this.any; this.any = false;
      this.busy = this.X.some((s) => !s.silent);
      if (!x.silent) { this.re.set(this.inL); this.im.set(this.inR); this.fresh = x; }
      this.inL.copyWithin(0, B); this.inR.copyWithin(0, B);
    }
    work() {   // one share of the work for the block that sounds next
      const { slot, H } = this;
      if (this.ready < this.parts) {   // the reverb itself, one stretch at a time: it is not needed for the first 2 * B samples
        if (slot === 0 || slot >= SLOTS - 2) return this.sweep(slot);
        const [l, r] = this.ir, a = this.ready * B, h = this.hold ??= [new Float64Array(F), new Float64Array(F)];
        h[0].fill(0); h[1].fill(0); h[0].set(l.subarray(a, a + B)); h[1].set(r.subarray(a, a + B));
        fft(h[0], h[1]); split(h[0], h[1], H[this.ready]); H[this.ready].silent = false; this.ready++;
      }
      this.sweep(slot);
    }
    sweep(slot) {
      const { H, X, sum, re, im, parts } = this;
      if (slot === 0 && this.fresh) { fft(re, im); split(re, im, this.fresh); this.fresh = null; }
      if (!this.busy) return;
      if (slot === 0) { sum.lr.fill(0); sum.li.fill(0); sum.rr.fill(0); sum.ri.fill(0); this.done = 0; return; }
      if (slot < SLOTS - 2) {
        const until = Math.ceil((parts * slot) / (SLOTS - 3));
        for (; this.done < until && this.done < parts; this.done++) {
          const h = H[this.done], x = X[(((this.block - this.done) % X.length) + X.length) % X.length];
          if (x.silent || h.silent) continue;
          add(sum.lr, sum.li, x.lr, x.li, h.lr, h.li); add(sum.rr, sum.ri, x.rr, x.ri, h.rr, h.ri);
        }
        return;
      }
      if (slot === SLOTS - 1) {   // back to sound: conj(left + i right), one transform for both
        for (let k = 0; k <= B; k++) {
          const a = sum.lr[k], b = sum.li[k], c = sum.rr[k], d = sum.ri[k], m = (F - k) % F;
          re[k] = a - d; im[k] = -(b + c);
          re[m] = a + d; im[m] = -(c - b);
        }
        fft(re, im);
        for (let i = 0; i < B; i++) { this.nextL[i] = re[B + i] / F; this.nextR[i] = -im[B + i] / F; }
      }
    }
  });
  const add = (or, oi, ar, ai, br, bi) => { for (let k = 0; k <= B; k++) { const a = ar[k], b = ai[k], c = br[k], d = bi[k]; or[k] += a * c - b * d; oi[k] += a * d + b * c; } };

  globalThis.registerProcessor = (name, Base) => {
    // only where the original has the shape these were written for
    register(name, Object.hasOwn(faster, name) ? faster[name](Base) : Base);
  };
})();

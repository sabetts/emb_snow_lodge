// ---------- story voices ----------
const VOICE_SYLLABLES = {
  hee: { dur: 0.098, onset: 0.11, f: [[285, 2240, 2980], [305, 2360, 3060]] },
  ho: { dur: 0.108, onset: 0.14, f: [[450, 850, 2450], [390, 760, 2350]] },
  ha: { dur: 0.104, onset: 0.12, f: [[720, 1240, 2620], [650, 1160, 2520]] },
  hoo: { dur: 0.120, onset: 0.13, f: [[320, 760, 2350], [292, 690, 2260]] },
  ya: { dur: 0.128, onset: 0.03, glide: true, f: [[280, 2200, 2950], [715, 1250, 2620]] },
  wo: { dur: 0.130, onset: 0.03, glide: true, f: [[300, 710, 2300], [455, 870, 2440]] },
  hey: { dur: 0.132, onset: 0.13, glide: true, f: [[470, 1880, 2600], [310, 2230, 3000]] },
};
const VOICE_PROFILES = {
  Moth: { f0: 296, formant: 1.14, rate: 1.10, wave: 'triangle', dry: 0.12, f2Gain: 0.52, f3Gain: 0.26, q: [5.5, 9, 10], breath: 0.09, rasp: 0.03, jitter: 0.012, vibrato: 0.014, vibRate: 5.4, scoop: 0.045, gain: 0.255, syllables: ['hee', 'ya', 'hey', 'ha', 'ho'], weights: [5, 2, 2, 1, 1] },
  Rusty: { f0: 228, formant: 1.00, rate: 0.94, wave: 'sawtooth', dry: 0.10, f2Gain: 0.46, f3Gain: 0.18, q: [4.8, 7.5, 9], breath: 0.17, rasp: 0.10, jitter: 0.018, vibrato: 0.022, vibRate: 4.4, scoop: 0.030, gain: 0.255, syllables: ['ho', 'ha', 'wo', 'hoo', 'hey'], weights: [4, 2, 4, 2, 1] },
  Pannier: { f0: 160, formant: 1.07, rate: 1.16, wave: 'square', dry: 0.08, f2Gain: 0.32, f3Gain: 0.20, q: [4, 10, 11], breath: 0.10, rasp: 0.05, jitter: 0.011, vibrato: 0.028, vibRate: 6.2, scoop: 0.035, gain: 0.20, syllables: ['ha', 'hey', 'ho', 'hee', 'hoo'], weights: [4, 2, 3, 1, 1] },
  Soak: { f0: 196, formant: 0.92, rate: 0.84, wave: 'triangle', dry: 0.13, f2Gain: 0.38, f3Gain: 0.22, q: [4.5, 7, 8.5], breath: 0.36, rasp: 0.04, jitter: 0.014, vibrato: 0.020, vibRate: 3.9, scoop: 0.040, gain: 0.29, syllables: ['hoo', 'wo', 'ha', 'ho', 'hee'], weights: [4, 3, 2, 1, 1] },
  Mud: { f0: 108, formant: 0.86, rate: 0.87, wave: 'sawtooth', dry: 0.11, f2Gain: 0.40, f3Gain: 0.14, q: [4.2, 7, 8.5], breath: 0.10, rasp: 0.30, jitter: 0.030, vibrato: 0.009, vibRate: 3.5, scoop: 0.020, gain: 0.315, syllables: ['ho', 'hoo', 'ha', 'wo', 'hey'], weights: [4, 2, 2, 2, 1] },
  Bassline: { f0: 146, formant: 1.02, rate: 1.22, wave: 'square', dry: 0.10, f2Gain: 0.48, f3Gain: 0.28, q: [5, 9, 10], breath: 0.07, rasp: 0.04, jitter: 0, vibrato: 0, vibRate: 0, scoop: 0, gain: 0.22, quantize: true, pitchSteps: [-5, -3, 0, 2, 5, 7, 10], syllables: ['hey', 'ya', 'wo', 'hee', 'ho'], weights: [4, 3, 2, 2, 1] },
  _default: { f0: 185, formant: 1.00, rate: 1.00, wave: 'sawtooth', dry: 0.10, f2Gain: 0.44, f3Gain: 0.20, q: [5, 8, 9], breath: 0.14, rasp: 0.05, jitter: 0.012, vibrato: 0.018, vibRate: 5.0, scoop: 0.030, gain: 0.24, syllables: ['hee', 'ho', 'ha', 'hoo', 'ya', 'wo', 'hey'], weights: [2, 2, 2, 2, 1, 1, 1] },
};
function voiceProfile(name) { return VOICE_PROFILES[name] || VOICE_PROFILES._default; }
function voiceHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}
function voiceRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
function voiceQuantize(f) {
  const midi = 69 + 12 * Math.log2(Math.max(1, f) / 440);
  const root = Math.round((midi - 69) / 12) * 12 + 69;
  const notes = [0, 3, 5, 7, 10];
  let best = root, err = Math.abs(root - midi);
  for (const oct of [-12, 0, 12]) for (const iv of notes) {
    const n = root + oct + iv, e = Math.abs(n - midi);
    if (e < err) { err = e; best = n; }
  }
  return 440 * Math.pow(2, (best - 69) / 12);
}
function voicePhrase(name, text, index) {
  const profile = voiceProfile(name);
  const seed = voiceHash((name || '') + '|' + (index || 0) + '|' + (text || ''));
  const rng = voiceRng(seed);
  const count = 8 + Math.floor(rng() * 3);
  const names = [], weights = profile.weights, total = weights.reduce((a, b) => a + b, 0);
  let last = '';
  for (let i = 0; i < count; i++) {
    let pickName = '';
    for (let attempt = 0; attempt < 3; attempt++) {
      let r = rng() * total, k = 0;
      while (k < profile.syllables.length - 1 && r > weights[k]) { r -= weights[k]; k++; }
      pickName = profile.syllables[k];
      if (pickName !== last || attempt === 2) break;
    }
    names.push(pickName); last = pickName;
  }
  return { names, seed, name, profile };
}
function voiceNoiseBuffer(ctx, seconds, seed) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * (seconds || 0.6))), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let s = (seed >>> 0) || 1;
  for (let i = 0; i < len; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; d[i] = (s / 2147483648) - 1; }
  return buf;
}
function scheduleGibberish(ctx, destination, profile, phrase, opts) {
  opts = opts || {};
  const names = phrase.names, n = names.length;
  const rng = voiceRng((phrase.seed ^ 0x85ebca6b) >>> 0);
  const noiseBuf = opts.noiseBuf === undefined ? voiceNoiseBuffer(ctx, 0.6, phrase.seed) : opts.noiseBuf;
  const noiseSeed = Math.floor(rng() * 4294967296) >>> 0;
  const bus = ctx.createGain();
  bus.gain.value = (profile.gain || 0.15) * (opts.gainScale === undefined ? 1 : opts.gainScale);
  bus.connect(destination);
  const start = opts.start === undefined ? ctx.currentTime + 0.025 : opts.start;
  const sources = [];
  const pause1 = Math.max(2, Math.floor(n * (0.44 + rng() * 0.12))) - 1;
  const pause2 = n >= 10 ? Math.max(pause1 + 2, 6 + Math.floor(rng() * 2)) : -1;
  let t = start;
  for (let i = 0; i < n; i++) {
    if (i > 0 && (i === pause1 || i === pause2)) t += 0.045 + rng() * 0.045;
    const def = VOICE_SYLLABLES[names[i]] || VOICE_SYLLABLES.ha;
    const dur = def.dur / profile.rate * (0.92 + rng() * 0.16);
    const u = n > 1 ? i / (n - 1) : 0;
    const contour = 1.045 - 0.10 * u + 0.045 * Math.sin(PI * u);
    let pitch = profile.f0 * contour * (0.97 + 0.06 * rng());
    if (profile.jitter) pitch *= 1 + (rng() * 2 - 1) * profile.jitter * 0.6;
    const quant = !!profile.quantize;
    if (quant) {
      const steps = profile.pitchSteps || [0];
      const step = steps[Math.floor(rng() * steps.length)] + Math.floor(rng() * 3) - 1;
      pitch = voiceQuantize(profile.f0 * Math.pow(2, step / 12));
    }
    const hOnset = def.onset >= 0.08;
    const pre = hOnset ? 0.018 + rng() * 0.010 : 0.005;
    const vStart = t + pre, vEnd = vStart + dur;
    const env = ctx.createGain();
    const attack = Math.max(0.008, 0.012 + dur * 0.10);
    env.gain.setValueAtTime(0.0001, vStart);
    env.gain.linearRampToValueAtTime(1, vStart + attack);
    env.gain.linearRampToValueAtTime(0.8, vStart + dur * 0.66);
    env.gain.exponentialRampToValueAtTime(0.0001, vEnd);
    env.connect(bus);
    const osc = ctx.createOscillator();
    osc.type = profile.wave;
    if (quant) {
      osc.frequency.setValueAtTime(pitch * 0.975, vStart);
      osc.frequency.setValueAtTime(pitch, vStart + Math.min(0.045, dur * 0.3));
    } else {
      const scoop = profile.scoop || 0;
      osc.frequency.setValueAtTime(pitch * (1 - scoop * (0.6 + 0.4 * rng())), vStart);
      osc.frequency.exponentialRampToValueAtTime(pitch, vStart + dur * 0.28);
      osc.frequency.exponentialRampToValueAtTime(pitch * (0.94 + 0.035 * rng()), vEnd);
    }
    const dryG = ctx.createGain(); dryG.gain.value = profile.dry === undefined ? 0.1 : profile.dry;
    osc.connect(dryG); dryG.connect(env);
    const defA = def.f[0], defB = def.f[1] || def.f[0];
    const gains = [1, profile.f2Gain, profile.f3Gain], qs = profile.q || [5.5, 8, 9];
    for (let j = 0; j < 3; j++) {
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = qs[j];
      const fa = defA[j] * profile.formant, fb = defB[j] * profile.formant;
      f.frequency.setValueAtTime(fa, vStart);
      if (Math.abs(fb - fa) > 1) f.frequency.exponentialRampToValueAtTime(fb, vStart + dur * (def.glide ? 0.88 : 0.72));
      const fg = ctx.createGain(); fg.gain.value = gains[j];
      osc.connect(f); f.connect(fg); fg.connect(env);
    }
    if (profile.vibrato > 0.002) {
      const lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = profile.vibRate * (0.95 + 0.1 * rng());
      const lg = ctx.createGain(); lg.gain.value = pitch * profile.vibrato;
      lfo.connect(lg); lg.connect(osc.frequency); lfo.start(vStart); lfo.stop(vEnd + 0.02); sources.push(lfo);
    }
    if (profile.rasp > 0.015) {
      const rl = ctx.createOscillator(); rl.type = 'triangle'; rl.frequency.value = 38 + rng() * 24;
      const rg = ctx.createGain(); rg.gain.value = pitch * profile.rasp * 0.14;
      rl.connect(rg); rg.connect(osc.frequency); rl.start(vStart); rl.stop(vEnd + 0.02); sources.push(rl);
    }
    if (noiseBuf && hOnset) {
      const ns = ctx.createBufferSource(); ns.buffer = noiseBuf; ns.loop = true;
      ns.playbackRate.value = 0.8 + rng() * 0.4;
      const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.Q.value = 0.85;
      nf.frequency.value = Math.min(4800, defA[1] * profile.formant * (0.88 + rng() * 0.22));
      const ng = ctx.createGain();
      const peak = def.onset * (0.55 + profile.breath * 1.4) * 2.4;
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.linearRampToValueAtTime(peak, t + Math.max(0.004, pre * 0.55));
      ng.gain.exponentialRampToValueAtTime(0.0001, t + pre + 0.035);
      ns.connect(nf); nf.connect(ng); ng.connect(bus);
      ns.start(t); ns.stop(t + pre + 0.055); sources.push(ns);
    }
    if (noiseBuf && profile.breath > 0.14) {
      const bs = ctx.createBufferSource(); bs.buffer = noiseBuf; bs.loop = true; bs.playbackRate.value = 0.65 + rng() * 0.3;
      const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.Q.value = 0.7;
      bf.frequency.setValueAtTime(defA[1] * profile.formant * 0.95, vStart);
      bf.frequency.exponentialRampToValueAtTime(defB[1] * profile.formant * 0.95, vEnd);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0001, vStart);
      bg.gain.linearRampToValueAtTime(profile.breath * 0.32, vStart + attack);
      bg.gain.exponentialRampToValueAtTime(0.0001, vEnd);
      bs.connect(bf); bf.connect(bg); bg.connect(env);
      bs.start(vStart); bs.stop(vEnd + 0.02); sources.push(bs);
    }
    osc.start(vStart); osc.stop(vEnd + 0.03); sources.push(osc);
    t = vEnd + 0.010 + rng() * 0.014;
  }
  return { bus, sources, duration: t - start, syllables: names.slice() };
}

// WebAudio synth for everything except the rave track (embedded mp3).
class Sfx {
  constructor() {
    this.ctx = null; this.ready = false;
    this.t = 0; // internal clock for timers
    this.crackleT = 0; this.groanT = 0; this.gustT = 0; this.gust = 0;
    this.musicBuf = null; this.musicSrc = null; this.musicStart = 0;
    this.speech = null; this.lastSpeech = null; this.speakUntil = 0; this.speakCount = 0;
    this.state = { wind: 0, fire: 0, fireNear: 0, kettle: 0, kettleNear: 0, pour: 0, brew: 0, raveIn: 0, raveFar: 0, zombieNear: 0 };
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = 0.85; this.master.connect(ctx.destination);
    // shared noise buffer
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
    }
    this.noiseBuf = buf;
    const mkLoop = (type, freq, q, gain) => {
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain(); g.gain.value = gain;
      src.connect(f); f.connect(g); g.connect(this.master); src.start();
      return { src, f, g };
    };
    // wind: broad low body + soft drifting air band (a muffled gust, not a narrow hissy band)
    const wsrc = ctx.createBufferSource(); wsrc.buffer = buf; wsrc.loop = true;
    const wbody = ctx.createBiquadFilter(); wbody.type = 'lowpass'; wbody.frequency.value = 240; wbody.Q.value = 0.5;
    const wair = ctx.createBiquadFilter(); wair.type = 'bandpass'; wair.frequency.value = 560; wair.Q.value = 0.55;
    const wbg = ctx.createGain(); wbg.gain.value = 0; wbg.connect(this.master);
    const wag = ctx.createGain(); wag.gain.value = 0; wag.connect(this.master);
    wsrc.connect(wbody); wbody.connect(wbg);
    wsrc.connect(wair); wair.connect(wag);
    wsrc.start();
    this.wind = { src: wsrc, bodyF: wbody, airF: wair, bodyG: wbg, airG: wag };
    this.pour = mkLoop('highpass', 1700, 0.7, 0);
    this.brew = mkLoop('lowpass', 170, 0.8, 0);
    this.steamN = mkLoop('bandpass', 3400, 0.6, 0);
    // kettle whistle
    const kg = ctx.createGain(); kg.gain.value = 0; kg.connect(this.master);
    const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 1980;
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 2640;
    const g2 = ctx.createGain(); g2.gain.value = 0.25;
    o1.connect(kg); o2.connect(g2); g2.connect(kg); o1.start(); o2.start();
    this.whistle = { g: kg, o1, o2 };
    // rave music chain
    const mg = ctx.createGain(); mg.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = 0.4;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    lp.connect(mg); mg.connect(comp); comp.connect(this.master);
    this.music = { g: mg, lp };
    this.ready = true;
    if (this.musicBuf) this._startMusic();
  }
  loadMusic(src) {
    const ctx = this.ctx; if (!ctx) return;
    fetch(src).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(buf => {
      this.musicBuf = buf; this._startMusic();
    }).catch(e => console.warn('music load failed', e));
  }
  _startMusic() {
    if (!this.ctx || !this.musicBuf || this.musicSrc) return;
    const ctx = this.ctx, src = ctx.createBufferSource();
    src.buffer = this.musicBuf; src.loop = true; src.connect(this.music.lp);
    src.start(); this.musicSrc = src; this.musicStart = ctx.currentTime;
  }
  // ---- one shot helpers ----
  _burst(dur, type, f0, f1, q, gain, when, attack) {
    const ctx = this.ctx; if (!ctx) return;
    const t = (when || 0) + ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    src.playbackRate.value = 0.6 + Math.random() * 0.8;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q || 0.8;
    f.frequency.setValueAtTime(Math.max(20, f0), t);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain(); const a = attack === undefined ? 0.006 : attack;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 1.2); src.stop(t + dur + 0.05);
  }
  _tone(type, f0, f1, dur, gain, when, attack) {
    const ctx = this.ctx; if (!ctx) return;
    const t = (when || 0) + ctx.currentTime;
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t + dur);
    const g = ctx.createGain(); const a = attack === undefined ? 0.008 : attack;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  boom(power = 1, when = 0, delay = 0) {
    if (!this.ctx) return; const ctx = this.ctx, t = ctx.currentTime + when + delay;
    const d = 0.5 + 0.5 * power;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.playbackRate.value = 0.5 + power * 0.3;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900 * power + 200, t); f.frequency.exponentialRampToValueAtTime(90, t + d);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5 * power, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d * 1.5);
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t); src.stop(t + d * 1.6);
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(120 * power + 40, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.3);
    const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.35 * power, t + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(og); og.connect(this.master); o.start(t); o.stop(t + 0.55);
    const cg = ctx.createGain(); cg.gain.setValueAtTime(0.0001, t); cg.gain.linearRampToValueAtTime(0.12 * power, t + 0.005); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    const csrc = ctx.createBufferSource(); csrc.buffer = this.noiseBuf; const cf = ctx.createBiquadFilter(); cf.type = 'highpass'; cf.frequency.value = 3000;
    csrc.connect(cf); cf.connect(cg); cg.connect(this.master); csrc.start(t); csrc.stop(t + 0.9);
  }
  launch() { this._burst(0.7, 'bandpass', 500, 2600, 2.5, 0.09, 0, 0.05); }
  slurp() {
    this._burst(0.38, 'bandpass', 480, 1500, 5, 0.28, 0, 0.05);
    this._tone('sine', 320, 520, 0.16, 0.05, 0.02, 0.02);
  }
  clunk() { this._burst(0.08, 'lowpass', 900, 300, 1, 0.3, 0, 0.002); this._tone('triangle', 190, 120, 0.12, 0.12, 0, 0.002); }
  thunk() { this._burst(0.14, 'lowpass', 500, 150, 0.8, 0.34, 0, 0.003); this._tone('sine', 110, 70, 0.16, 0.14, 0, 0.003); }
  grab() { this._tone('sine', 520, 700, 0.06, 0.045, 0, 0.005); }
  click() { this._tone('square', 620, 880, 0.05, 0.035, 0, 0.002); this._burst(0.045, 'highpass', 3200, 0, 1, 0.05, 0, 0.001); }
  drop() { this._tone('sine', 380, 240, 0.08, 0.04, 0, 0.005); }
  placeLog() {
    this._burst(0.3, 'lowpass', 1400, 300, 0.7, 0.35, 0, 0.01);
    for (let i = 0; i < 7; i++) this._burst(0.03, 'highpass', 2500 + Math.random() * 2000, 0, 1, 0.12, 0.08 + Math.random() * 0.5, 0.001);
  }
  chime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone('sine', f, f, 2.2, 0.11, i * 0.09, 0.01));
    this._tone('triangle', 261.6, 261.6, 3.0, 0.08, 0, 0.05);
  }
  roar() {
    this._burst(1.8, 'lowpass', 380, 90, 1.2, 0.75, 0, 0.08);
    this._tone('sawtooth', 110, 48, 1.5, 0.4, 0, 0.06);
    this._tone('square', 62, 34, 1.7, 0.22, 0.05, 0.1);
  }
  sting(kind) {
    if (kind === 'yeti') { this._tone('sine', 220, 40, 1.6, 0.35, 0, 0.01); this._burst(1.2, 'lowpass', 600, 80, 1, 0.5, 0, 0.01); }
    else { this._burst(1.4, 'lowpass', 900, 60, 1, 0.5, 0, 0.01); for (let i = 0; i < 4; i++) this._tone('sawtooth', 180 - i * 25, 45, 1.1, 0.16, i * 0.11, 0.02); }
  }
  whooshBig() { this._burst(0.5, 'bandpass', 300, 1400, 1.5, 0.16, 0, 0.1); }
  splish() { this._burst(0.45, 'bandpass', 900, 2200, 1.2, 0.16, 0, 0.02); this._burst(0.25, 'highpass', 3000, 0, 0.7, 0.07, 0.12, 0.02); }
  retch() {
    const d = rand(0.34, 0.52);
    this._burst(d, 'bandpass', rand(180, 260), rand(65, 105), 2.6, 0.30, 0, 0.02);
    this._tone('sawtooth', rand(88, 118), rand(40, 55), d * 0.9, 0.11, 0, 0.03);
    this._tone('sine', rand(52, 70), 32, d * 1.1, 0.10, 0.04, 0.04);
    this._burst(0.22, 'lowpass', 520, 120, 1.1, 0.11, d * 0.5, 0.02);
  }
  stopSpeech() {
    if (!this.speech) return false;
    const s = this.speech, ctx = this.ctx;
    this.speech = null; this.speakUntil = 0;
    if (ctx && s.bus) {
      const now = ctx.currentTime;
      try {
        s.bus.gain.cancelScheduledValues(now);
        s.bus.gain.setTargetAtTime(0, now, 0.015);
        setTimeout(() => { try { s.bus.disconnect(); } catch (e) { } }, 180);
      } catch (e) { }
    }
    return true;
  }
  speak(name, text, index, dist) {
    if (!this.ready || !this.ctx || !this.master) return null;
    this.stopSpeech();
    const profile = voiceProfile(name), phrase = voicePhrase(name, text, index);
    const d = dist === undefined ? 2.5 : dist;
    const start = this.ctx.currentTime + 0.025;
    const gainScale = clamp(1.12 - d * 0.055, 0.82, 1.07);
    const rendered = scheduleGibberish(this.ctx, this.master, profile, phrase, { start, noiseBuf: this.noiseBuf, gainScale });
    const meta = {
      name, text, index, start, end: start + rendered.duration, duration: rendered.duration,
      syllables: rendered.syllables, f0: profile.f0, formant: profile.formant, rate: profile.rate, wave: profile.wave,
      bus: rendered.bus, sources: rendered.sources, active: true,
    };
    this.speakCount = (this.speakCount || 0) + 1;
    this.speech = meta; this.lastSpeech = meta; this.speakUntil = meta.end;
    return meta;
  }
  update(dt) {
    if (!this.ready) return;
    const ctx = this.ctx, now = ctx.currentTime, st = this.state;
    this.t += dt;
    // wind: slow gusting, low body + drifting air band
    this.gustT -= dt;
    if (this.gustT <= 0) { this.gustT = rand(2.5, 7); this.gustTarget = rand(0.15, 1); }
    this.gust = damp(this.gust, this.gustTarget || 0.3, 1.2, dt);
    const gs = this.gust, wv = st.wind;
    const bodyA = wv * (0.3 + 0.7 * gs), airA = wv * (0.12 + 0.88 * gs);
    this.wind.bodyG.gain.setTargetAtTime(bodyA * 0.055, now, 0.3);
    this.wind.airG.gain.setTargetAtTime(airA * 0.03, now, 0.4);
    this.wind.bodyF.frequency.setTargetAtTime(140 + 260 * gs + 35 * Math.sin(this.t * 0.6), now, 0.45);
    this.wind.airF.frequency.setTargetAtTime(430 + 520 * gs + 90 * Math.sin(this.t * 0.53 + 1.7), now, 0.5);
    // rave music gain/lowpass
    const inside = st.raveIn, far = st.raveFar;
    const mg = Math.max(inside, far);
    const duck = this.speech && this.speakUntil > now ? 0.42 : 1;
    this.music.g.gain.setTargetAtTime(mg * 0.8 * duck, now, duck < 1 ? 0.06 : 0.22);
    this.music.lp.frequency.setTargetAtTime(lerp(420, 18000, inside), now, 0.3);
    // brew rumble
    this.brew.g.gain.setTargetAtTime(st.brew * 0.2, now, 0.2);
    this.pour.g.gain.setTargetAtTime(st.pour * 0.2, now, 0.08);
    // kettle whistle
    const k = st.kettle * st.kettleNear;
    this.whistle.g.gain.setTargetAtTime(k * 0.075, now, 0.08);
    const wob = 1 + 0.012 * Math.sin(this.t * 18) * Math.min(1, k * 3);
    this.whistle.o1.frequency.setTargetAtTime(1980 * wob, now, 0.05);
    this.whistle.o2.frequency.setTargetAtTime(2640 * wob, now, 0.05);
    this.steamN.g.gain.setTargetAtTime(k * 0.09, now, 0.1);
    // fire crackle
    if (st.fireNear > 0.03 && st.fire > 0.03) {
      this.crackleT -= dt * (0.5 + st.fire * 2.2) * st.fireNear;
      if (this.crackleT <= 0) {
        this.crackleT = rand(0.03, 0.22) / Math.max(0.12, st.fire);
        const big = Math.random() < 0.12;
        this._burst(big ? 0.09 : 0.03, big ? 'bandpass' : 'highpass', big ? rand(500, 1100) : rand(1800, 5200), 0, big ? 2 : 1, (big ? 0.28 : 0.1) * st.fireNear * (0.4 + st.fire * 0.6), 0, 0.001);
      }
    }
    // zombie groans
    if (st.zombieNear > 0.03) {
      this.groanT -= dt * st.zombieNear;
      if (this.groanT <= 0) {
        this.groanT = rand(1.6, 3.6);
        const g = ctx.createGain(), t = now; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * st.zombieNear, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3); g.connect(this.master);
        const o = ctx.createOscillator(); o.type = 'sawtooth'; const base = rand(58, 84);
        o.frequency.setValueAtTime(base * 1.25, t); o.frequency.linearRampToValueAtTime(base * 0.8, t + 1.2); o.frequency.linearRampToValueAtTime(base, t + 1.4);
        const lfo = ctx.createOscillator(); lfo.frequency.value = rand(5, 9); const lg = ctx.createGain(); lg.gain.value = 7; lfo.connect(lg); lg.connect(o.frequency);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; o.connect(f); f.connect(g);
        o.start(t); lfo.start(t); o.stop(t + 1.5); lfo.stop(t + 1.5);
      }
    }
  }
}

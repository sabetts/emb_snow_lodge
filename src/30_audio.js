// WebAudio synth for everything except the rave track (embedded mp3).
class Sfx {
  constructor() {
    this.ctx = null; this.ready = false;
    this.t = 0; // internal clock for timers
    this.crackleT = 0; this.groanT = 0; this.gustT = 0; this.gust = 0;
    this.musicBuf = null; this.musicSrc = null; this.musicStart = 0;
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
    this.music.g.gain.setTargetAtTime(mg * 0.8, now, 0.35);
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

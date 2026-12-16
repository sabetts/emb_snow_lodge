import { openGame, check, log, finish } from './common.mjs';
const { browser, page, errors, ev } = await openGame({ width: 420, height: 260 });
async function rms(kind, gs, hp) {
  return ev(async ({ kind, gs, hp }) => {
    const sr = 48000, dur = 3;
    const ctx = new OfflineAudioContext(1, sr * dur, sr);
    let seed = 1337;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff * 2 - 1;
    const len = sr * 2, buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = rnd();
      b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
    }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const out = ctx.createGain(); out.gain.value = 0.85; out.connect(ctx.destination);
    let tail = out;
    if (hp) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; f.Q.value = 0.7; f.connect(out); tail = f; }
    if (kind === 'old') {
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.value = 300 + 380 * gs;
      const g = ctx.createGain(); g.gain.value = (0.35 + 0.65 * gs) * 0.34;
      src.connect(f); f.connect(g); g.connect(tail);
    } else {
      const bf = ctx.createBiquadFilter(); bf.type = 'lowpass'; bf.Q.value = 0.5; bf.frequency.value = 140 + 260 * gs;
      const af = ctx.createBiquadFilter(); af.type = 'bandpass'; af.Q.value = 0.55; af.frequency.value = 430 + 520 * gs;
      const bg = ctx.createGain(); bg.gain.value = (0.3 + 0.7 * gs) * 0.055;
      const ag = ctx.createGain(); ag.gain.value = (0.12 + 0.88 * gs) * 0.03;
      src.connect(bf); bf.connect(bg); bg.connect(tail);
      src.connect(af); af.connect(ag); ag.connect(tail);
    }
    src.start();
    const rendered = await ctx.startRendering();
    const ch = rendered.getChannelData(0);
    let s = 0, n = 0;
    for (let i = sr; i < sr * 2; i++) { s += ch[i] * ch[i]; n++; }
    return +Math.sqrt(s / n).toFixed(4);
  }, { kind, gs, hp });
}
const gs = [0.2, 0.575, 0.9];
let oldR = 0, newR = 0;
for (const g of gs) { oldR += await rms('old', g) / gs.length; newR += await rms('new', g) / gs.length; }
const oldHi = await rms('old', 0.575, 1500), newHi = await rms('new', 0.575, 1500);
const oldLo = await rms('old', 0.575), newLo = await rms('new', 0.575);
log('wind RMS', { oldAvg: +oldR.toFixed(4), newAvg: +newR.toFixed(4), ratio: +(newR / oldR).toFixed(2) });
log('wind high-band ratio (>1.5k / total)', { old: +(oldHi / oldLo).toFixed(3), new: +(newHi / newLo).toFixed(3) });
check('outdoor wind is about 1/3 its old volume', newR / oldR > 0.26 && newR / oldR < 0.4, { ratio: +(newR / oldR).toFixed(2) });
check('wind has much less hissy high band', newHi / newLo < (oldHi / oldLo) * 0.6, { old: +(oldHi / oldLo).toFixed(3), new: +(newHi / newLo).toFixed(3) });
const sfx = await ev(() => ({ ready: !!App.sfx.ready, body: App.sfx.wind && App.sfx.wind.bodyF.type, air: App.sfx.wind && App.sfx.wind.airF.type, bodyFreq: App.sfx.wind && +App.sfx.wind.bodyF.frequency.value.toFixed(0), airFreq: App.sfx.wind && +App.sfx.wind.airF.frequency.value.toFixed(0), master: App.sfx.master && App.sfx.master.gain.value }));
log('Sfx wind chain', sfx);
check('live wind uses low body + soft air layers', sfx.ready && sfx.body === 'lowpass' && sfx.air === 'bandpass', sfx);
finish('audio', errors);
await browser.close();

import { openGame, check, log, finish } from './common.mjs';
const { browser, page, errors, ev } = await openGame({ width: 420, height: 260 });
const names = ['Moth', 'Rusty', 'Pannier', 'Soak', 'Mud', 'Bassline'];
const offline = await ev(async (names) => {
  const sr = 44100, common = 'Every one of these scars is from a different door.';
  async function renderVoice(name, text, index) {
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new Ctx(1, Math.ceil(sr * 2.3), sr);
    const profile = voiceProfile(name), phrase = voicePhrase(name, text, index);
    const r = scheduleGibberish(ctx, ctx.destination, profile, phrase, { start: 0.03, noiseBuf: voiceNoiseBuffer(ctx, 0.6, 4242) });
    const buf = await ctx.startRendering(), d = buf.getChannelData(0);
    let sum = 0, peak = 0, first = -1, last = -1, h = 2166136261, zc = 0, prev = 0;
    for (let i = 0; i < d.length; i++) {
      const x = d[i], ax = Math.abs(x);
      sum += x * x; if (ax > peak) peak = ax;
      if (ax > 0.002) { if (first < 0) first = i; last = i; }
      if (ax > 0.001 && (x >= 0) !== (prev >= 0)) zc++;
      prev = x;
      if (i % 89 === 0) h = Math.imul(h ^ (Math.round(x * 32767) & 0xffff), 16777619) >>> 0;
    }
    return {
      name, phrase: phrase.names, duration: +r.duration.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4), peak: +peak.toFixed(3),
      active: +((last - first) / sr).toFixed(2), first: +(first / sr).toFixed(2), last: +(last / sr).toFixed(2), zc, hash: h,
      sources: r.sources.length, busGain: +r.bus.gain.value.toFixed(3),
      profile: { f0: profile.f0, formant: profile.formant, rate: profile.rate, wave: profile.wave, breath: profile.breath, rasp: profile.rasp, quantize: !!profile.quantize },
    };
  }
  const voices = {};
  for (const n of names) voices[n] = await renderVoice(n, common, 2);
  const repeat = await renderVoice('Moth', common, 2);
  const p1 = voicePhrase('Moth', STORIES.Moth[0], 0), p1b = voicePhrase('Moth', STORIES.Moth[0], 0), p2 = voicePhrase('Moth', STORIES.Moth[1], 1);
  return {
    voices, repeat: { sameHash: repeat.hash === voices.Moth.hash, samePhrase: repeat.phrase.join(' ') === voices.Moth.phrase.join(' ') },
    phrases: { same: p1.names.join(' ') === p1b.names.join(' '), varied: p1.names.join(' ') !== p2.names.join(' '), p1: p1.names, p2: p2.names, bank: Object.keys(VOICE_SYLLABLES) },
    profileNames: Object.keys(VOICE_PROFILES).filter(n => n !== '_default'),
  };
}, names);
const vs = offline.voices, list = names.map(n => vs[n]);
log('voice profiles', Object.fromEntries(list.map(v => [v.name, { ...v.profile, syllables: v.phrase.join(' '), dur: v.duration, active: v.active, rms: v.rms, peak: v.peak, sources: v.sources }])));
check('all six story tellers have distinct voice profiles', offline.profileNames.length === 6 && new Set(list.map(v => v.profile.f0)).size === 6 && new Set(list.map(v => v.profile.formant)).size === 6 && new Set(list.map(v => v.profile.wave)).size === 3, { f0: list.map(v => v.profile.f0), formant: list.map(v => v.profile.formant), waves: [...new Set(list.map(v => v.profile.wave))] });
check('every gibberish voice renders audible speech', list.every(v => v.rms > 0.014 && v.peak > 0.08 && v.active > 0.75 && v.active < 2.05 && v.duration > 0.95 && v.duration < 2.1), Object.fromEntries(list.map(v => [v.name, { rms: v.rms, peak: v.peak, active: v.active, dur: v.duration }])));
check('each voice sounds different in the rendered audio', new Set(list.map(v => v.hash)).size === 6, Object.fromEntries(list.map(v => [v.name, v.zc])));
check('speech uses short phrases from the example syllable bank', list.every(v => v.phrase.length >= 8 && v.phrase.length <= 10 && v.phrase.every(s => offline.phrases.bank.includes(s))), Object.fromEntries(list.map(v => [v.name, v.phrase])));
check('gibberish phrasing is repeatable per line and varies between lines', offline.repeat.sameHash && offline.repeat.samePhrase && offline.phrases.same && offline.phrases.varied, { ...offline.repeat, same: offline.phrases.same, varied: offline.phrases.varied });
// trigger lifecycle
await ev(() => {
  const { App, Game, World } = window.__emb;
  App.started = false;
  resetWorld();
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  window.vCalls = [];
  window.vOrigSpeak = Game.sfx.speak;
  Game.sfx.speak = function (name, text, index, dist) { window.vCalls.push({ name, text, index, dist: +dist.toFixed(2) }); return null; };
  window.vLook = (ex, ez, tx, ty, tz) => {
    App.rig.pos[0] = ex; App.rig.pos[2] = ez; App.rig.pos[1] = floorYAt(ex, ez);
    const dx = tx - ex, dz = tz - ez, ey = App.rig.pos[1] + 1.66;
    App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(ty - ey, Math.hypot(dx, dz));
  };
  window.vTick = (n, dt = 0.05) => { for (let i = 0; i < n; i++) stepDesktop(dt); };
  window.vStory = () => {
    const tl = World.tellers.find(t => t.name === 'Moth');
    return { idx: tl.idx, line: tl.lines[tl.idx], timer: +tl.timer.toFixed(2), alpha: +tl.alpha.toFixed(2), talk: +tl.talk.toFixed(2) };
  };
});
const first = await ev(() => { vLook(-2.42, -3.31, -3.9, 1.28, -2.7); vTick(1); return { calls: vCalls.slice(), story: vStory(), zone: Game.zone }; });
log('first new story', first);
check('a new story bubble triggers one gibberish utterance', first.calls.length === 1 && first.calls[0].name === 'Moth' && first.calls[0].text === first.story.line && first.calls[0].index === first.story.idx && first.calls[0].dist > 0 && first.calls[0].dist < 4.7 && first.zone === 'lodge', first);
const hold = await ev(() => { const before = vCalls.length; vTick(10); return { before, after: vCalls.length, story: vStory() }; });
log('same bubble held', hold);
check('the same visible story does not repeat speech', hold.after === hold.before && hold.story.timer > 5, hold);
const next = await ev(() => {
  const c0 = vCalls.length, idx0 = vStory().idx, tl = World.tellers.find(t => t.name === 'Moth');
  tl.timer = 0.04; vTick(1);
  return { added: vCalls.length - c0, idx0, last: vCalls[vCalls.length - 1], story: vStory() };
});
log('next story', next);
check('the next story line speaks again with its own gibberish', next.added === 1 && next.story.idx !== next.idx0 && next.last.text === next.story.line && next.last.index === next.story.idx, next);
const leave = await ev(() => { const c0 = vCalls.length; vLook(-20, 0, -19, 1.66, 0); vTick(22); return { added: vCalls.length - c0, zone: Game.zone, story: vStory() }; });
log('walk away', leave);
check('walking away stops new speech and clears the story', leave.added === 0 && leave.zone === 'outdoor' && leave.story.timer === 0 && leave.story.alpha < 0.03, leave);
const back = await ev(() => { const c0 = vCalls.length; vLook(-2.42, -3.31, -3.9, 1.28, -2.7); vTick(1); return { added: vCalls.length - c0, last: vCalls[vCalls.length - 1], story: vStory() }; });
log('return to teller', back);
check('returning starts a fresh story bubble and fresh speech', back.added === 1 && back.last.name === 'Moth' && back.last.text === back.story.line && back.last.index === back.story.idx, back);
const dead = await ev(() => {
  const c0 = vCalls.length, tl = World.tellers.find(t => t.name === 'Moth');
  tl.timer = 0.04; Game.death.state = 'dying'; vTick(6);
  const out = { added: vCalls.length - c0, story: vStory() };
  Game.death.state = 'alive';
  return out;
});
log('while dead', dead);
check('no speech triggers while the player is dead', dead.added === 0 && dead.story.alpha < 0.2, dead);
const stopped = await ev(() => {
  const { Game } = window.__emb, sfx = Game.sfx;
  Game.death.state = 'alive';
  sfx.speak = window.vOrigSpeak;
  const before = sfx.speakCount;
  const meta = sfx.speak('Moth', 'A fresh mountain story.', 3, 1.5);
  const live = { has: sfx.speech === meta && !!sfx.speech, delta: sfx.speakCount - before, syllables: meta.syllables.length, duration: +meta.duration.toFixed(2), sources: meta.sources.length, until: sfx.speakUntil > sfx.ctx.currentTime };
  resetWorld();
  const after = { speechNull: sfx.speech === null, until: sfx.speakUntil };
  sfx.speak = window.vOrigSpeak;
  return { live, after, audioReady: sfx.ready };
});
log('live voice + reset', stopped);
check('live speech is scheduled and reset stops it', stopped.audioReady && stopped.live.has && stopped.live.delta === 1 && stopped.live.syllables >= 8 && stopped.live.duration > 0.9 && stopped.live.sources > 8 && stopped.live.until && stopped.after.speechNull && stopped.after.until === 0, stopped);
finish('voice', errors);
await browser.close();

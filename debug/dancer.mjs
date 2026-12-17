import { openGame, check, log, finish } from './common.mjs';
const { browser, page, errors, ev, shot } = await openGame({ width: 960, height: 600 });
await ev(() => {
  const { App, Game } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  App.rig.pos[0] = 15; App.rig.pos[2] = 26; App.rig.pos[1] = floorYAt(15, 26); App.rig.yaw = PI;
  stepDesktop(0.016);
});
const info = await ev(() => {
  const dn = World.dancer;
  return {
    exists: !!dn, pos: dn.pos.map(v => +v.toFixed(3)), yaw: +dn.yaw.toFixed(2),
    parts: Object.keys(dn.parts).filter(k => dn.parts[k]), hasCollider: World.colliders.some(c => c.t === 'c' && Math.hypot(c.x - dn.pos[0], c.z - dn.pos[2]) < 0.02),
    nicheText: NICHE_TEXT, nicheTex: !!Game.nicheTex, puddleMesh: !!Game.dancerPuddleMesh, labels: !!dn.labelFront && !!dn.labelBack,
    cycle: [DANCER_CYCLE, DANCER_PUKE_START, DANCER_PUKE_DUR],
  };
});
log('dancer', info);
check('lone rave dancer deep inside on the other side with NICHE shirt', info.exists && info.parts.length === 5 && info.hasCollider && Math.abs(info.pos[0] - 14.38) < 0.02 && Math.abs(info.pos[2] - 30.4) < 0.02 && info.pos[2] > 29.5 && info.nicheText === 'niche' && info.nicheTex && info.labels && info.puddleMesh, info);
const dance = await ev(() => {
  const dn = World.dancer;
  dn.t = 1.0; dn.puke = 0; dn.puddle = 0; dn.puking = false;
  for (let i = 0; i < 2; i++) Game.update(0.05, Game.viewCtx);
  const snap = () => {
    const toChest = (m) => [+(m[12] - dn.pos[0]).toFixed(3), +(m[14] - dn.pos[2]).toFixed(3)];
    const fd = dn.forward, fpos = toChest(dn.labelFront), bpos = toChest(dn.labelBack);
    return { armL: Array.from(dn.mats.armL), armR: Array.from(dn.mats.armR), head: Array.from(dn.mats.head), torso: Array.from(dn.mats.torso), lf: Array.from(dn.labelFront), lb: Array.from(dn.labelBack), frontDot: +(fpos[0] * fd[0] + fpos[1] * fd[2]).toFixed(3), backDot: +(bpos[0] * fd[0] + bpos[1] * fd[2]).toFixed(3) };
  };
  const a = snap();
  for (let i = 0; i < 10; i++) Game.update(0.05, Game.viewCtx);
  const b = snap();
  const diff = (x, y) => { let m = 0; for (let i = 0; i < 16; i++) m = Math.max(m, Math.abs(x[i] - y[i])); return m; };
  return {
    arm: +Math.max(diff(a.armL, b.armL), diff(a.armR, b.armR)).toFixed(3), head: +diff(a.head, b.head).toFixed(3), torso: +diff(a.torso, b.torso).toFixed(3),
    labelMoved: +Math.max(diff(a.lf, b.lf), diff(a.lb, b.lb)).toFixed(3), frontDot: a.frontDot, backDot: a.backDot, phase: dn.phase, puking: dn.puking,
  };
});
log('dance pose', dance);
check('dancer grooves and NICHE labels follow torso', dance.arm > 0.05 && dance.head > 0.005 && dance.torso > 0.005 && dance.labelMoved > 0.005 && dance.frontDot > 0.1 && dance.backDot < -0.1 && !dance.puking, dance);
const puke = await ev(() => {
  const dn = World.dancer, orig = Game.sfx.retch;
  let sounds = 0; Game.sfx.retch = () => { sounds++; };
  dn.t = DANCER_PUKE_START; dn.puke = 0; dn.puddle = 0; dn.puking = false; dn.sfxT = 0;
  const glow0 = Game.glow.n, headDance = dn.mats.head[13];
  for (let i = 0; i < 24; i++) Game.update(0.05, Game.viewCtx);
  const active = { phase: dn.phase, puking: dn.puking, puke: +dn.puke.toFixed(2), puddle: +dn.puddle.toFixed(2), glow: Game.glow.n - glow0, sounds, headY: +dn.mats.head[13].toFixed(2), headDrop: +(dn.mats.head[13] - headDance).toFixed(2) };
  dn.t = DANCER_PUKE_START + DANCER_PUKE_DUR + 0.1;
  for (let i = 0; i < 30; i++) Game.update(0.05, Game.viewCtx);
  const after = { phase: dn.phase, puking: dn.puking, puke: +dn.puke.toFixed(2), puddle: +dn.puddle.toFixed(2) };
  dn.t = DANCER_CYCLE + DANCER_PUKE_START + 0.2; dn.puking = false; dn.puke = 0; dn.sfxT = 0;
  const s0 = sounds;
  for (let i = 0; i < 20; i++) Game.update(0.05, Game.viewCtx);
  const repeat = { phase: dn.phase, puking: dn.puking, sounds: sounds - s0 };
  Game.sfx.retch = orig;
  return { active, after, repeat };
});
log('puke cycle', puke);
check('dancer periodically bends over and vomits particles/puddle', puke.active.puking && puke.active.phase === 'puke' && puke.active.puke > 0.8 && puke.active.puddle > 0.2 && puke.active.glow > 10 && puke.active.headDrop < -0.25 && puke.active.sounds > 0, puke.active);
check('dancer recovers and repeats next cycle', !puke.after.puking && puke.after.puke < 0.15 && puke.after.phase === 'recover' && puke.repeat.puking && puke.repeat.phase === 'puke' && puke.repeat.sounds > 0, { after: puke.after, repeat: puke.repeat });
// screenshots: front/audience side from the floor, then mid-puke
await ev(() => {
  const { App, Game } = window.__emb;
  App.started = false;
  App.rig.pos[0] = 13.50; App.rig.pos[2] = 28.1; App.rig.pos[1] = floorYAt(13.50, 28.1);
  const dx = 14.38 - App.rig.pos[0], dz = 30.4 - App.rig.pos[2], ey = App.rig.pos[1] + 1.66;
  App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(1.40 - ey, Math.hypot(dx, dz));
  stepDesktop(0.016);
  const dn = World.dancer; dn.t = 2.0; dn.puke = 0; dn.puddle = 0; dn.puking = false; dn.phase = 'dance'; dn.sfxT = 0;
  Game.glow.n = 0;
  Game.update(0.0001, Game.viewCtx);
  renderDesktop();
});
await shot('rave_dancer.png');
await ev(() => {
  const { Game } = window.__emb;
  const dn = World.dancer;
  dn.t = DANCER_PUKE_START + 0.4; dn.puke = 1; dn.puddle = 0.7; dn.puking = true; dn.phase = 'puke'; dn.sfxT = 1;
  Game.glow.n = 0;
  for (let i = 0; i < 16; i++) Game.update(0.05, Game.viewCtx);
  renderDesktop();
});
await shot('rave_dancer_puke.png');
await ev(() => { const { App } = window.__emb; App.started = true; App.lastDesktopT = performance.now(); });
finish('dancer', errors);
await browser.close();

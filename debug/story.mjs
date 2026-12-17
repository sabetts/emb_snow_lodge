import { openGame, check, log, finish } from './common.mjs';

const { browser, page, errors, ev, wait, shot } = await openGame({ width: 960, height: 600 });
await ev(() => {
  const { Game } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  window.look = (ex, ez, tx, ty, tz) => {
    const { App } = window.__emb;
    App.rig.pos[0] = ex; App.rig.pos[2] = ez; App.rig.pos[1] = floorYAt(ex, ez);
    const dx = tx - ex, dz = tz - ez, ey = App.rig.pos[1] + 1.66;
    App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(ty - ey, Math.hypot(dx, dz));
    stepDesktop(0.016);
  };
  window.ff = (sec) => { const c = Game.viewCtx; const n = Math.round(sec / 0.05); for (let i = 0; i < n; i++) Game.update(0.05, c); };
  window.matsOf = (name) => {
    const tl = World.tellers.find(t => t.name === name);
    return { talk: tl.talk, alpha: tl.alpha, storyT: tl.storyT, head: tl.head.slice(), mats: Object.fromEntries(Object.entries(tl.mats).map(([k, m]) => [k, Array.from(m)])) };
  };
  window.freezeStory = (name, storyT) => {
    const { App, Game, World } = window.__emb;
    App.started = false;
    const tl = World.tellers.find(t => t.name === name);
    tl.talk = 1; tl.storyT = storyT;
    Game.update(0.0001, Game.viewCtx);
    renderDesktop();
  };
  window.freezeOff = () => {
    const { App } = window.__emb;
    App.started = true; App.lastDesktopT = performance.now();
  };
  window.restOf = (name) => {
    const { M4 } = window.__emb, tl = World.tellers.find(t => t.name === name), b = tl.rig.base, hip = tl.rig.hip, neck = tl.rig.neck, sh = tl.rig.shoulders;
    const at = (p) => M4.mul(b, M4.translation(p[0], p[1], p[2]));
    return {
      lower: Array.from(b),
      torso: Array.from(at(hip)),
      head: Array.from(at(neck)),
      armL: Array.from(at(sh.armL)),
      armR: Array.from(at(sh.armR)),
    };
  };
});
const maxDiff = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };

const views = [
  { name: 'Moth', look: [-2.42, -3.31, -3.9, 1.28, -2.7] },
  { name: 'Rusty', look: [-0.61, -2.05, -1.0, 1.28, -0.5] },
  { name: 'Pannier', look: [-3.90, 3.85, -5.50, 1.45, 3.85] },
  { name: 'Soak', look: [-9.20, 15.0, -11.2, 1.28, 15.0] },
  { name: 'Mud', look: [-12.3, 11.9, -13.6, 1.65, 12.25] },
  { name: 'Bassline', look: [15.0, 32.55, 15.0, 2.60, 34.55] },
];

for (const v of views) {
  await ev((l) => look(...l), v.look);
  await wait(350);
  await ev(() => ff(0.25));
  const a = await ev((name) => matsOf(name), v.name);
  await ev(() => ff(0.85));
  const b = await ev((name) => matsOf(name), v.name);
  let moveArm = 0, movePart = 0;
  for (const k of ['armL', 'armR', 'head', 'torso']) {
    const d = maxDiff(a.mats[k], b.mats[k]);
    movePart = Math.max(movePart, d);
    if (k === 'armL' || k === 'armR') moveArm = Math.max(moveArm, d);
  }
  log(v.name, { talk: +b.talk.toFixed(2), alpha: +b.alpha.toFixed(2), armMove: +moveArm.toFixed(3), partMove: +movePart.toFixed(3), head: b.head.map(x => +x.toFixed(2)) });
  check(v.name + ' gestures while speaking', b.talk > 0.65 && b.alpha > 0.5 && movePart > 0.008, { talk: +b.talk.toFixed(2), movePart: +movePart.toFixed(3) });
  check(v.name + ' uses arm motion', moveArm > 0.004, { moveArm: +moveArm.toFixed(3) });
  await ev((name) => freezeStory(name, 1.6), v.name);
  await shot('story_' + v.name.toLowerCase() + '.png');
  await ev(() => freezeOff());
  // verify bubble anchor matches the animated head matrix point
  const anchorOk = await ev((name) => {
    const { M4, World } = window.__emb, tl = World.tellers.find(t => t.name === name);
    const p = M4.point(tl.mats.head, tl.rig.bubbleLocal);
    return Math.hypot(tl.head[0] - p[0], tl.head[1] - p[1], tl.head[2] - p[2]) < 1e-5;
  }, v.name);
  check(v.name + ' bubble tracks head', anchorOk, anchorOk);
}

// walk far away: everyone must fade back to the exact rest pose
await ev(() => look(-20, 0, -19, 1.66, 0));
await wait(350);
await ev(() => ff(2.5));
const far = await ev(() => World.tellers.map(t => ({ name: t.name, talk: t.talk, alpha: t.alpha, mats: Object.fromEntries(Object.entries(t.mats).map(([k, m]) => [k, Array.from(m)])) })));
let badRest = null;
for (const t of far) {
  const rest = await ev((name) => restOf(name), t.name);
  let d = 0;
  for (const k of Object.keys(rest)) d = Math.max(d, maxDiff(rest[k], t.mats[k]));
  log(t.name + ' rest', { talk: +t.talk.toFixed(3), alpha: +t.alpha.toFixed(3), restDiff: +d.toFixed(5) });
  if (t.talk > 0.005 || t.alpha > 0.03 || d > 1e-4) badRest = { name: t.name, talk: t.talk, alpha: t.alpha, d };
}
check('tellers return to rest pose', badRest === null, badRest);

// resetWorld clears any active gesture immediately
const reset = await ev(() => {
  const tl = World.tellers[0];
  tl.talk = 1; tl.storyT = 2.2; poseTeller(tl);
  resetWorld();
  const rest = restOf(tl.name);
  let d = 0;
  for (const k of Object.keys(rest)) {
    const m = tl.mats[k];
    for (let i = 0; i < 16; i++) d = Math.max(d, Math.abs(rest[k][i] - m[i]));
  }
  return { talk: tl.talk, storyT: tl.storyT, alpha: tl.alpha, diff: d };
});
log('reset', reset);
check('resetWorld clears gestures', reset.talk === 0 && reset.storyT === 0 && reset.diff < 1e-5, reset);

finish('story', errors);
await browser.close();

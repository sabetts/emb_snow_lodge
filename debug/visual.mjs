import { openGame, check, log, finish } from './common.mjs';
const { browser, page, errors, ev, wait, shot } = await openGame({ width: 640, height: 400 });
await ev(() => {
  const { App, Game, M4, V } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  App.locked = true;
  window.ff = (sec) => { const c = Game.viewCtx; const n = Math.round(sec / 0.05); for (let i = 0; i < n; i++) Game.update(0.05, c); };
  window.aim = (tx, ty, tz) => { const r = App.rig; const ex = r.pos[0], ey = r.pos[1] + 1.66, ez = r.pos[2]; const dx = tx - ex, dy = ty - ey, dz = tz - ez; r.yaw = Math.atan2(-dx, -dz); r.pitch = Math.atan2(dy, Math.hypot(dx, dz)); };
  window.md = (b) => document.getElementById('c').dispatchEvent(new MouseEvent('mousedown', { button: b, bubbles: true, cancelable: true }));
  window.mu = (b) => document.getElementById('c').dispatchEvent(new MouseEvent('mouseup', { button: b, bubbles: true, cancelable: true }));
  window.tp = (x, z, yaw, pitch) => { App.rig.pos[0] = x; App.rig.pos[2] = z; App.rig.pos[1] = floorYAt(x, z); if (yaw !== undefined) App.rig.yaw = yaw; if (pitch !== undefined) App.rig.pitch = pitch; };
  window.solvePos = (kind, tx, tz, opts = {}) => {
    const r = App.rig, h = App.hands[1], o = Game.objs.find(o => o.kind === kind);
    const ex = r.pos[0], ey = r.pos[1] + 1.66, ez = r.pos[2];
    let best = null, bd = 1e9;
    for (let yi = 0; yi < 40; yi++) {
      const yaw = -2.9 + yi * 0.15;
      for (let pi = 0; pi < 13; pi++) {
        const pitch = -0.95 + pi * 0.13;
        const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        h.rayO = [ex, ey, ez]; h.rayD = [-sy * cp, sp, -cy * cp];
        for (let d = 0.25; d <= 4.35; d += 0.1) {
          h.grabDist = d; const m = desktopCarryModel(o, h); const px = m[12], py = m[13], pz = m[14];
          let cost = Math.hypot(px - tx, pz - tz);
          if (opts.yMin !== undefined && (py < opts.yMin || py > opts.yMax)) cost += 10;
          if (cost < bd) { bd = cost; best = { yaw, pitch, d }; }
        }
      }
    }
    if (best) { r.yaw = best.yaw; r.pitch = best.pitch; h.grabDist = best.d; }
    return best;
  };
  window.solveSpout = (tx, ty, tz) => {
    const r = App.rig, h = App.hands[1], o = Game.kettleObj;
    const ex = r.pos[0], ey = r.pos[1] + 1.66, ez = r.pos[2];
    const costAt = (yaw, pitch, d) => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      h.rayO = [ex, ey, ez]; h.rayD = [-sy * cp, sp, -cy * cp]; h.grabDist = d;
      const p = M4.point(desktopCarryModel(o, h), KETTLE_SPOUT);
      return [Math.hypot(p[0] - tx, p[1] - ty, p[2] - tz), p];
    };
    let best = null, bd = 1e9;
    for (let yi = 0; yi < 37; yi++) for (let pi = 0; pi < 12; pi++) {
      const yaw = -2.7 + yi * 0.15, pitch = -0.9 + pi * 0.13;
      for (let d = 0.3; d <= 4.3; d += 0.2) { const [c] = costAt(yaw, pitch, d); if (c < bd) { bd = c; best = { yaw, pitch, d }; } }
    }
    let { yaw, pitch, d } = best;
    for (let it = 0; it < 60; it++) {
      const st = it < 20 ? 0.05 : it < 40 ? 0.015 : 0.004; let imp = false;
      for (const [dy, dp, dd] of [[st, 0, 0], [-st, 0, 0], [0, st * 0.7, 0], [0, -st * 0.7, 0], [0, 0, st], [0, 0, -st]]) {
        const [c] = costAt(yaw + dy, pitch + dp, clamp(d + dd, 0.12, 4.5));
        if (c < bd) { bd = c; yaw += dy; pitch += dp; d = clamp(d + dd, 0.12, 4.5); imp = true; }
      }
      if (!imp && it > 25) break;
    }
    r.yaw = yaw; r.pitch = pitch; h.grabDist = d;
    return { yaw, pitch, d, err: bd };
  };
});
// place cup under filter
await ev(() => { tp(4.66, -0.95, 0, 0); aim(Game.cupObj.c[0], Game.cupObj.c[1], Game.cupObj.c[2]); });
await wait(600);
await ev(() => md(2)); await wait(500);
await ev(() => { solvePos('cup', 5.18, -2.35, { yMin: 0.9, yMax: 1.4 }); }); await wait(600);
await ev(() => mu(2)); await wait(500);
const cup0 = await ev(() => ({ under: Game.cup.underFilter, pos: Game.cupObj.pos.map(v => +v.toFixed(2)) }));
log('cup', cup0);
check('cup placed under filter', cup0.under === true, cup0);
// put kettle on stove and boil
await ev(() => { tp(4.6, -2.6, 0, 0); aim(Game.kettleObj.c[0], Game.kettleObj.c[1], Game.kettleObj.c[2]); }); await wait(500);
await ev(() => md(2)); await wait(500);
await ev(() => { solvePos('kettle', 3.3, -4.5, { yMin: 0.9, yMax: 1.45 }); }); await wait(500);
await ev(() => mu(2)); await wait(500);
await ev(() => { Game.fire.fuel = 3; }); await wait(250);
await ev(() => ff(16)); await wait(250);
const boil0 = await ev(() => ({ boil: +Game.kettle.boil.toFixed(2), onStove: Game.kettle.onStove }));
log('boiled', boil0);
check('kettle boils on stove', boil0.onStove === true && boil0.boil > 0.9, boil0);
// grab kettle
await ev(() => { tp(3.3, -3.6, 0, 0); aim(Game.kettleObj.c[0], Game.kettleObj.c[1], Game.kettleObj.c[2]); }); await wait(500);
await ev(() => md(2)); await wait(500);
const held0 = await ev(() => ({ held: App.hands[1].held && App.hands[1].held.kind }));
log('held', held0);
check('kettle grabbed', held0.held === 'kettle', held0);
// hold primary and let it tip
await ev(() => md(0)); await wait(1600);
await ev(() => { solveSpout(L.filterSlot[0] + 0.1, L.filterSlot[1] + 0.32, L.filterSlot[2]); });
await wait(1600);
const pour0 = await ev(() => ({ tip: +Game.kettle.tip.toFixed(2), pour: Game.kettle.pour, fill: +Game.cup.fill.toFixed(2) }));
log('pour', pour0);
check('tipped kettle pours into cup', pour0.pour === 1 && pour0.fill > 0.01, pour0);
await shot('new_pour.png');
// tip away from the cup (spill stream visible)
await ev(() => { App.rig.yaw += 0.75; App.rig.pitch += 0.12; });
await wait(1600);
const spill0 = await ev(() => ({ tip: +Game.kettle.tip.toFixed(2), pour: Game.kettle.pour, fill: +Game.cup.fill.toFixed(2) }));
log('spill', spill0);
check('tipped away from cup does not pour', spill0.pour === 0, spill0);
await shot('new_spill.png');
// dropToFloor nudge near armchair collider (no teleport to player)
const nudge = await ev(() => { const o = { pos: [1.75, 1.4, -2.15], lift: 0, yaw: 0, kind: 'cup', heldYaw: 0.7 }; dropToFloor(o, { pos: [0, 1.5, 0], yaw: 0 }); return { pos: o.pos.map(v => +v.toFixed(2)), yaw: +o.yaw.toFixed(2), collide: collideHits(o.pos[0], o.pos[2], 0.12) }; });
log('nudge', nudge);
check('obstacle nudge avoids player teleport', nudge.collide === false && nudge.pos[1] < 0.05 && Math.abs(nudge.yaw - 0.7) < 0.01 && Math.hypot(nudge.pos[0] - 1.75, nudge.pos[2] + 2.15) > 0.3, nudge);
finish('visual', errors);
await browser.close();

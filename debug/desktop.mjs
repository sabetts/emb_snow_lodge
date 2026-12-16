import { openGame, check, log, finish } from './common.mjs';
const { browser, page, errors, ev, wait } = await openGame({ width: 420, height: 260 });
await ev(() => {
  const { App, Game, M4, V } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  App.locked = true;
  window.ff = (sec) => { const c = Game.viewCtx; const n = Math.round(sec / 0.05); for (let i = 0; i < n; i++) Game.update(0.05, c); };
  window.aim = (tx, ty, tz) => { const r = App.rig; const ex = r.pos[0], ey = r.pos[1] + 1.66, ez = r.pos[2]; const dx = tx - ex, dy = ty - ey, dz = tz - ez; r.yaw = Math.atan2(-dx, -dz); r.pitch = Math.atan2(dy, Math.hypot(dx, dz)); };
  window.md = (b) => document.getElementById('c').dispatchEvent(new MouseEvent('mousedown', { button: b, bubbles: true, cancelable: true }));
  window.mu = (b) => document.getElementById('c').dispatchEvent(new MouseEvent('mouseup', { button: b, bubbles: true, cancelable: true }));
  window.camM = () => { const r = App.rig; const cy = Math.cos(r.yaw), sy = Math.sin(r.yaw), cp = Math.cos(r.pitch), sp = Math.sin(r.pitch); const fwd = [-sy * cp, sp, -cy * cp], right = [cy, 0, -sy], up = [sy * sp, cp, cy * sp]; return M4.basis(right[0], right[1], right[2], up[0], up[1], up[2], -fwd[0], -fwd[1], -fwd[2], 0, 0, 0); };
  window.camLocal = (o) => { const r = App.rig, e = [r.pos[0], r.pos[1] + 1.66, r.pos[2]]; return Array.from(M4.mul(M4.invert(camM()), M4.mul(M4.translation(-e[0], -e[1], -e[2]), o.model))); };
  window.tp = (x, z, yaw, pitch) => { App.rig.pos[0] = x; App.rig.pos[2] = z; App.rig.pos[1] = floorYAt(x, z); if (yaw !== undefined) App.rig.yaw = yaw; if (pitch !== undefined) App.rig.pitch = pitch; };
  // search a view pose + grabDist so the carried object's origin lands at (tx,tz)
  window.solvePos = (kind, tx, tz, opts = {}) => {
    const r = App.rig, h = App.hands[1], o = Game.objs.find(o => o.kind === kind);
    const ex = r.pos[0], ey = r.pos[1] + 1.66, ez = r.pos[2];
    let best = null, bd = 1e9;
    for (let yi = 0; yi < 40; yi++) {
      const yaw = -2.9 + yi * 0.15;
      for (let pi = 0; pi < 13; pi++) {
        const pitch = -0.95 + pi * 0.13;
        const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        const fwd = [-sy * cp, sp, -cy * cp];
        h.rayO = [ex, ey, ez]; h.rayD = fwd;
        for (let d = 0.25; d <= 4.35; d += 0.1) {
          h.grabDist = d;
          const m = desktopCarryModel(o, h);
          const px = m[12], py = m[13], pz = m[14];
          let cost = Math.hypot(px - tx, pz - tz);
          if (opts.yMin !== undefined && (py < opts.yMin || py > opts.yMax)) cost += 10;
          if (opts.overCounter && !(collideHits(px, pz, 0.12) && floorYAt(px, pz) > 0.5)) cost += 10;
          if (opts.freeGround && collideHits(px, pz, 0.12)) cost += 10;
          if (cost < bd) { bd = cost; best = { yaw, pitch, d, px, py, pz, cost }; }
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
      const fwd = [-sy * cp, sp, -cy * cp];
      h.rayO = [ex, ey, ez]; h.rayD = fwd; h.grabDist = d;
      const m = desktopCarryModel(o, h);
      const p = M4.point(m, KETTLE_SPOUT);
      return [Math.hypot(p[0] - tx, p[1] - ty, p[2] - tz), p];
    };
    let best = null, bd = 1e9;
    for (let yi = 0; yi < 37; yi++) for (let pi = 0; pi < 12; pi++) {
      const yaw = -2.7 + yi * 0.15, pitch = -0.9 + pi * 0.13;
      for (let d = 0.3; d <= 4.3; d += 0.2) {
        const [c, p] = costAt(yaw, pitch, d);
        if (c < bd) { bd = c; best = { yaw, pitch, d, p }; }
      }
    }
    let yaw = best.yaw, pitch = best.pitch, d = best.d;
    for (let it = 0; it < 60; it++) {
      const st = it < 20 ? 0.05 : it < 40 ? 0.015 : 0.004;
      let improved = false;
      for (const [dy, dp, dd] of [[st, 0, 0], [-st, 0, 0], [0, st * 0.7, 0], [0, -st * 0.7, 0], [0, 0, st], [0, 0, -st]]) {
        const [c] = costAt(yaw + dy, pitch + dp, clamp(d + dd, 0.12, 4.5));
        if (c < bd) { bd = c; yaw += dy; pitch += dp; d = clamp(d + dd, 0.12, 4.5); improved = true; }
      }
      if (!improved && it > 25) break;
    }
    r.yaw = yaw; r.pitch = pitch; h.grabDist = d;
    return { yaw, pitch, d, err: bd, spout: costAt(yaw, pitch, d)[1] };
  };
  window.wrapGlow = () => {
    const g = Game.glow;
    if (g.__wrapped) { window.__ws = 0; return; }
    const orig = g.spawn.bind(g);
    g.spawn = function (x, y, z, vx, vy, vz, life, s0, s1, col, alpha, grav, drag) {
      if (col && Math.abs(col[0] - 0.7) < 0.02 && Math.abs(col[1] - 0.84) < 0.02 && Math.abs(col[2] - 0.97) < 0.02) window.__ws++;
      return orig(x, y, z, vx, vy, vz, life, s0, s1, col, alpha, grav, drag);
    };
    g.__wrapped = true; window.__ws = 0;
  };
  window.st = () => { const K = Game.kettle, C = Game.cup, h = App.hands[1], o = Game.kettleObj; return { held: h.held && h.held.kind, mode: h.heldMode, tether: h.tether, viewLock: h.viewLock, tipIn: h.tip, dist: +h.grabDist.toFixed(3), Ktip: +K.tip.toFixed(3), pour: K.pour, water: +K.water.toFixed(3), boil: +K.boil.toFixed(2), fill: +C.fill.toFixed(3), under: C.underFilter, ws: window.__ws || 0, kpos: o.pos.map(v => +v.toFixed(3)), yaw: +o.yaw.toFixed(3) }; };
  wrapGlow();
  window.ambient0 = window.__ws;
});
// ---------------- A. binding, zero snap, view-lock while turning ----------------
await ev(() => { tp(4.6, -2.6, 0, 0); aim(4.78, 1.14, -4.5); });
await wait(550);
// primary (left) click alone must not grab
await ev(() => { window.__ws = 0; md(0); }); await wait(350);
const lc = await ev(() => ({ held: App.hands[1].held && App.hands[1].held.kind, held0: App.hands[0].held && App.hands[0].held.kind, Ktip: +Game.kettle.tip.toFixed(3), prevGrab: App.hands[1].prevGrab }));
log('left click no grab', lc);
check('primary click does not grab', !lc.held && !lc.held0 && lc.Ktip === 0);
await ev(() => mu(0)); await wait(250);
const pre = await ev(() => { const o = Game.kettleObj; return { pos: o.pos.slice(), local: camLocal(o), snap: App.hands[1].hover && App.hands[1].hover.obj && App.hands[1].hover.obj.kind }; });
log('pre-grab', { hover: pre.snap, pos: pre.pos.map(v => +v.toFixed(3)) });
await ev(() => md(2)); await wait(500);
const grabbed = await ev(() => { const o = Game.kettleObj, h = App.hands[1]; return { held: h.held && h.held.kind, viewLock: h.viewLock, tether: h.tether, pos: o.pos.slice(), local: camLocal(o), dist: +h.grabDist.toFixed(3), yaw: +o.yaw.toFixed(3) }; });
let dloc = 0; for (let i = 0; i < 16; i++) dloc = Math.max(dloc, Math.abs(grabbed.local[i] - pre.local[i]));
let dpos = Math.hypot(grabbed.pos[0] - pre.pos[0], grabbed.pos[1] - pre.pos[1], grabbed.pos[2] - pre.pos[2]);
log('right-click grab', { held: grabbed.held, viewLock: grabbed.viewLock, tether: grabbed.tether, posDelta: +dpos.toExponential(2), camLocalDelta: +dloc.toExponential(2), dist: grabbed.dist });
check('right-click grabs with zero snap', grabbed.held === 'kettle' && grabbed.viewLock && dpos < 1e-5 && dloc < 1e-5, { posDelta: dpos, camLocalDelta: dloc });
// turn: camera-local transform must stay fixed (no apparent rotation/translation)
await ev(() => { App.rig.yaw += 0.55; App.rig.pitch = 0.22; }); await wait(550);
const turned = await ev(() => { const o = Game.kettleObj, h = App.hands[1]; return { held: h.held && h.held.kind, local: camLocal(o), worldPos: o.pos.slice(), yaw: +o.yaw.toFixed(3) }; });
let dloc2 = 0; for (let i = 0; i < 16; i++) dloc2 = Math.max(dloc2, Math.abs(turned.local[i] - grabbed.local[i]));
log('turned (yaw+.55,pitch+.22)', { held: turned.held, camLocalDelta: +dloc2.toExponential(2), worldPos: turned.worldPos.map(v => +v.toFixed(2)), heldYaw: turned.yaw });
// more turn the other way incl. pitch down
await ev(() => { App.rig.yaw -= 1.2; App.rig.pitch = -0.35; }); await wait(500);
const turned2 = await ev(() => camLocal(Game.kettleObj));
let dloc3 = 0; for (let i = 0; i < 16; i++) dloc3 = Math.max(dloc3, Math.abs(turned2[i] - grabbed.local[i]));
log('turned back (yaw-1.2,pitch-.35)', { camLocalDelta: +dloc3.toExponential(2) });
check('held item stays view-locked on turn', turned.held === 'kettle' && dloc2 < 1e-4 && dloc3 < 1e-4, { yawTurn: dloc2, yawAndPitchTurn: dloc3 });
// wheel push/pull still works while view-locked
const w0 = await ev(() => +App.hands[1].grabDist.toFixed(3));
await page.mouse.move(210, 130); await page.mouse.wheel(0, -300); await wait(350);
const w1 = await ev(() => ({ dist: +App.hands[1].grabDist.toFixed(3), local: camLocal(Game.kettleObj) }));
await page.mouse.wheel(0, 300); await wait(350);
const w2 = await ev(() => +App.hands[1].grabDist.toFixed(3));
log('wheel view-locked', { d0: w0, far: w1.dist, back: w2 });
check('wheel pushes/pulls view-locked item', w1.dist > w0 + 0.1 && Math.abs(w2 - w0) < 0.01, { d0: w0, far: w1.dist, back: w2 });
// ---------------- B. release where it is ----------------
// move carried kettle over the kitchen counter (collider) but not on burner/filter
await ev(() => { const r = App.rig; const p = solvePos('kettle', 4.35, -4.42, { overCounter: true }); return p; });
await wait(550);
const overCounter = await ev(() => { const o = Game.kettleObj; return { pos: o.pos.map(v => +v.toFixed(3)), collide: collideHits(o.pos[0], o.pos[2], 0.12), fy: floorYAt(o.pos[0], o.pos[2]), held: !!App.hands[1].held }; });
log('held over counter', overCounter);
await ev(() => mu(2)); await wait(500);
const droppedC = await ev(() => { const o = Game.kettleObj; return { held: !!App.hands[1].held, heldObj: !!o.held, pos: o.pos.map(v => +v.toFixed(3)), yaw: +o.yaw.toFixed(3), viewLock: App.hands[1].viewLock }; });
const dC = Math.hypot(droppedC.pos[0] - overCounter.pos[0], droppedC.pos[2] - overCounter.pos[2]);
log('released over counter', { dropped: droppedC, xzDelta: +dC.toFixed(4), yExpect95: +droppedC.pos[1].toFixed(3) });
check('drop over counter lands in place', overCounter.collide && droppedC.held === false && dC < 0.02 && Math.abs(droppedC.pos[1] - 0.96) < 0.03, { xzDelta: dC, y: droppedC.pos[1] });
// regrab from counter and release over free ground mid room
await ev(() => { tp(4.6, -2.6, 0, 0); aim(Game.kettleObj.c[0], Game.kettleObj.c[1], Game.kettleObj.c[2]); });
await wait(500);
await ev(() => md(2)); await wait(450);
const grabbed2 = await ev(() => ({ held: App.hands[1].held && App.hands[1].held.kind }));
if (grabbed2.held !== 'kettle') log('WARN regrab failed', grabbed2);
await ev(() => { tp(4.6, -2.6, 0, 0); solvePos('kettle', 1.6, 0.6, { freeGround: true }); });
await wait(550);
const overFloor = await ev(() => { const o = Game.kettleObj; return { pos: o.pos.map(v => +v.toFixed(3)), collide: collideHits(o.pos[0], o.pos[2], 0.12), fy: floorYAt(o.pos[0], o.pos[2]), heldYaw: o.heldYaw }; });
await ev(() => mu(2)); await wait(500);
const droppedF = await ev(() => { const o = Game.kettleObj; return { pos: o.pos.map(v => +v.toFixed(3)), yaw: +o.yaw.toFixed(3), held: !!o.held }; });
const dF = Math.hypot(droppedF.pos[0] - overFloor.pos[0], droppedF.pos[2] - overFloor.pos[2]);
log('released over floor', { held: overFloor.pos, collide: overFloor.collide, dropped: droppedF, xzDelta: +dF.toFixed(4), heldYaw: +overFloor.heldYaw.toFixed(3) });
check('drop over floor lands in place', !overFloor.collide && dF < 0.02 && droppedF.pos[1] < 0.05 && Math.abs(droppedF.yaw - overFloor.heldYaw) < 0.01, { xzDelta: dF, y: droppedF.pos[1] });
// ---------------- C. manual kettle tipping / stream / pour ----------------
await ev(() => { resetWorld(); tp(4.66, -0.95, 0, 0); aim(Game.cupObj.c[0], Game.cupObj.c[1], Game.cupObj.c[2]); });
await wait(500);
await ev(() => md(2)); await wait(450);
log('cup grabbed', await ev(() => ({ held: App.hands[1].held && App.hands[1].held.kind, viewLock: App.hands[1].viewLock })));
await ev(() => { solvePos('cup', 5.18, -2.35, { yMin: 0.9, yMax: 1.4 }); }); await wait(500);
const cupBeforeDrop = await ev(() => ({ pos: Game.cupObj.pos.map(v => +v.toFixed(3)) }));
await ev(() => mu(2)); await wait(500);
const cupPlaced = await ev(() => ({ under: Game.cup.underFilter, pos: Game.cupObj.pos.map(v => +v.toFixed(3)) }));
log('cup under filter', { ...cupPlaced, grabbed: cupBeforeDrop });
check('cup placed under filter', cupPlaced.under === true);
// kettle -> stove -> fire -> boil
await ev(() => { tp(4.6, -2.6, 0, 0); aim(Game.kettleObj.c[0], Game.kettleObj.c[1], Game.kettleObj.c[2]); }); await wait(450);
await ev(() => md(2)); await wait(400);
await ev(() => { solvePos('kettle', 3.3, -4.5, { yMin: 0.9, yMax: 1.45 }); }); await wait(450);
const preStove = await ev(() => ({ pos: Game.kettleObj.pos.map(v => +v.toFixed(3)) }));
await ev(() => mu(2)); await wait(450);
const onStove = await ev(() => ({ onStove: Game.kettle.onStove, pos: Game.kettleObj.pos.map(v => +v.toFixed(3)) }));
log('kettle on stove', { ...onStove, pre: preStove.pos });
check('kettle set down on stove', onStove.onStove === true);
await ev(() => { Game.fire.fuel = 3; }); await wait(200);
await ev(() => ff(16)); await wait(250);
log('boiled', await ev(() => ({ boil: +Game.kettle.boil.toFixed(2), water: +Game.kettle.water.toFixed(2), onStove: Game.kettle.onStove })));
// grab boiling kettle
await ev(() => { tp(3.3, -3.6, 0, 0); aim(Game.kettleObj.c[0], Game.kettleObj.c[1], Game.kettleObj.c[2]); }); await wait(450);
await ev(() => md(2)); await wait(450);
log('kettle grabbed for tip', await ev(() => ({ held: App.hands[1].held && App.hands[1].held.kind, dist: +App.hands[1].grabDist.toFixed(2) })));
// (C1) spout over cup/filter, NO primary -> must NOT tip or pour
const sp0 = await ev(() => { const r = solveSpout(L.filterSlot[0], L.filterSlot[1] + 0.35, L.filterSlot[2]); return r; });
await wait(600);
await ev(() => { window.__ws = 0; }); await wait(400);
const c1 = await ev(() => { const s = st(); return { Ktip: s.Ktip, pour: s.pour, fill: s.fill, water: s.water, ws: s.ws, tipIn: s.tipIn }; });
c1.spoutErr = +Math.hypot(sp0.spout[0] - 5.18, sp0.spout[1] - 1.30, sp0.spout[2] + 2.35).toFixed(3);
log('C1 hovering, no primary', { ...c1, tipSolveErr: +sp0.err.toFixed(3) });
check('kettle auto-tip removed (no input)', c1.Ktip === 0 && c1.pour === 0 && c1.fill === 0 && c1.ws === 0, c1);
// (C2) press primary (left) -> tips, pours into cup, stream particles emitted
await ev(() => { window.__ws = 0; md(0); }); await wait(900);
const c2 = await ev(() => st());
log('C2 primary held (tipping)', c2);
check('primary held tips kettle + water stream', c2.Ktip > 0.5 && c2.ws > 0 && c2.held === 'kettle', { Ktip: c2.Ktip, ws: c2.ws });
// adjust aim while still tipping so tipped spout sits right over the slot
await ev(() => { const r = solveSpout(L.filterSlot[0], L.filterSlot[1] + 0.35, L.filterSlot[2]); return r; });
await wait(500);
const c2b = await ev(() => st());
log('C2b solved while tipped', c2b);
check('tipped over filter+cup pours', c2b.pour === 1, { pour: c2b.pour, fill: c2b.fill });
// block a bit more to ensure fill increases
await wait(700);
const c2c = await ev(() => st());
log('C2c later poured', { fill: c2c.fill, water: c2c.water, pour: c2c.pour, ws: c2c.ws });
check('cup fills and kettle water drops', c2c.pour === 1 && c2c.fill > c2b.fill && c2c.water < c2b.water, { fill0: c2b.fill, fill1: c2c.fill, water0: c2b.water, water1: c2c.water });
// (C3) release primary -> uprights, pour stops
await ev(() => mu(0)); await wait(600);
const c3 = await ev(() => st());
await wait(350);
const c3b = await ev(() => st());
log('C3 primary released', { Ktip: c3.Ktip, pour: c3.pour, fill0: c3.fill, fill1: c3b.fill, water: c3.water, tipIn: c3.tipIn });
check('primary release stops tipping/pour', c3.Ktip < 0.5 && c3.pour === 0 && c3b.fill === c3.fill, { Ktip: c3.Ktip, pour: c3.pour });
// (C4) cold water over cup: tips + spills (ws>0) but no pour/fill
await ev(() => { Game.kettle.boil = 0.2; const r = solveSpout(L.filterSlot[0], L.filterSlot[1] + 0.35, L.filterSlot[2]); window.__ws = 0; md(0); });
await wait(800);
const c4 = await ev(() => st());
log('C4 cold water tipping', { Ktip: c4.Ktip, pour: c4.pour, fill: c4.fill, water: c4.water, ws: c4.ws });
check('cold water spills but does not brew', c4.Ktip > 0.5 && c4.pour === 0 && c4.fill === c3.fill && c4.water === c3.water && c4.ws > 0, { ws: c4.ws });
// (C5) boiling but tipped away from filter/cup: spills, no pour/fill, water conserved
await ev(() => { Game.kettle.boil = 1; App.rig.yaw += 0.9; window.__ws = 0; });
await wait(700);
const c5 = await ev(() => st());
log('C5 tipped away from cup', { Ktip: c5.Ktip, pour: c5.pour, fill: c5.fill, water: c5.water, ws: c5.ws });
check('tipped away spills without pouring', c5.Ktip > 0.5 && c5.pour === 0 && c5.fill === c4.fill && c5.water === c4.water && c5.ws > 0, { ws: c5.ws });
// (C6) drop kettle (release right) while tipping -> tip damps to 0
await ev(() => { mu(2); }); await wait(550);
const c6 = await ev(() => st());
log('C6 right release while tipping', { held: c6.held, Ktip: c6.Ktip, pour: c6.pour, tipIn: c6.tipIn });
check('grab release drops + uprights kettle', c6.held === null && c6.Ktip < 0.1 && c6.pour === 0, { Ktip: c6.Ktip });
await ev(() => mu(0)); await wait(250);
// ---------------- D. SPACE raise/sip regression with view-locked cup ----------------
await ev(() => { resetWorld(); tp(4.66, -0.95, 0, 0); aim(Game.cupObj.c[0], Game.cupObj.c[1], Game.cupObj.c[2]); });
await wait(450);
await ev(() => md(2)); await wait(400);
await ev(() => { Game.cup.fill = 0.8; }); // coffee in cup
const cupTilt0 = await ev(() => +Game.cup.tilt.toFixed(3));
await page.keyboard.down('Space');
let raiseNow = 0;
for (let i = 0; i < 40 && raiseNow < 0.995; i++) { await wait(150); raiseNow = await ev(() => +App.hands[1].raise.toFixed(3)); }
await wait(350);
const cupRaised = await ev(() => { const m = Game.cupObj.model; const p = [m[12], m[13], m[14]]; const e = App.hands[1].mat; const face = [e[12], e[13], e[14]]; return { raise: +App.hands[1].raise.toFixed(2), tilt: +Game.cup.tilt.toFixed(3), fill: +Game.cup.fill.toFixed(3), nearFace: +Math.hypot(p[0] - face[0], p[1] - face[1], p[2] - face[2]).toFixed(3) }; });
await ev(() => ff(2.0)); await wait(200);
const cupSipped = await ev(() => ({ fill: +Game.cup.fill.toFixed(3), sipT: +Game.cup.sipT.toFixed(2) }));
await page.keyboard.up('Space'); await wait(300);
await ev(() => mu(2)); await wait(300);
log('D cup raise/sip', { tilt0: cupTilt0, raised: cupRaised, sipped: cupSipped });
check('SPACE raise/sip still works', cupRaised.raise === 1 && cupRaised.tilt > 0.5 && cupSipped.fill < 0.8, { raised: cupRaised.tilt, fill0: 0.8, fill1: cupSipped.fill });
// ---------------- E. double-tap W run ----------------
await ev(() => { resetWorld(); tp(0, 8, Math.PI, 0); }); await wait(250);
// single tap + pause, then long hold -> no sprint
await page.keyboard.down('KeyW'); await wait(90); await page.keyboard.up('KeyW'); await wait(400);
await page.keyboard.down('KeyW'); await wait(120);
const sSingle = await ev(() => App.sprint);
// deterministic 6-frame walk (no wall-clock/fps flakiness)
const walk6 = await ev(() => { const { App } = window.__emb; App.sprint = false; App.rig.pos[0] = 0; App.rig.pos[2] = 8; App.rig.pos[1] = 0; App.rig.yaw = Math.PI; App.rig.pitch = 0; const z0 = App.rig.pos[2]; for (let i = 0; i < 6; i++) stepDesktop(0.05); return +(App.rig.pos[2] - z0).toFixed(3); });
await page.keyboard.up('KeyW'); await wait(120);
const sAfter = await ev(() => App.sprint);
// double-tap W -> sprint while held, cancels on release
await ev(() => { tp(0, 8, Math.PI, 0); }); await wait(200);
await page.keyboard.down('KeyW'); await wait(80); await page.keyboard.up('KeyW'); await wait(110);
await page.keyboard.down('KeyW'); await wait(100);
const sDouble = await ev(() => App.sprint);
const run6 = await ev(() => { const { App } = window.__emb; App.rig.pos[0] = 0; App.rig.pos[2] = 8; App.rig.pos[1] = 0; App.rig.yaw = Math.PI; App.rig.pitch = 0; const z0 = App.rig.pos[2]; for (let i = 0; i < 6; i++) stepDesktop(0.05); return { moved: +(App.rig.pos[2] - z0).toFixed(3), sprint: App.sprint }; });
await page.keyboard.up('KeyW'); await wait(150);
const sEnd = await ev(() => App.sprint);
log('E double-tap W', { singleSprint: sSingle, afterUp: sAfter, walk6, doubleSprint: sDouble, run6, afterUp2: sEnd });
check('double-tap W run is ~twice as fast', !sSingle && !sAfter && sDouble && !sEnd && run6.moved > 2.5 && walk6 > 0.75 && walk6 < 1.05, { walk6, run6: run6.moved, ratio: +(run6.moved / walk6).toFixed(2) });
// ArrowUp double-tap
await ev(() => { tp(0, 8, Math.PI, 0); }); await wait(200);
await page.keyboard.down('ArrowUp'); await wait(70); await page.keyboard.up('ArrowUp'); await wait(90); await page.keyboard.down('ArrowUp'); await wait(100);
const sArrow = await ev(() => App.sprint);
await page.keyboard.up('ArrowUp'); await wait(120);
const sArrowEnd = await ev(() => App.sprint);
log('E ArrowUp double-tap', { sprint: sArrow, afterUp: sArrowEnd });
check('ArrowUp double-tap runs', sArrow === true && sArrowEnd === false);
// Shift still sprints
await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyW'); await wait(100);
const sShift = await ev(() => App.sprint);
await page.keyboard.up('KeyW'); await page.keyboard.up('ShiftLeft');
log('E shift sprint flag (sprint should stay false)', { sprint: sShift });
check('Shift sprint path untouched', sShift === false);
finish('desktop', errors);
await browser.close();

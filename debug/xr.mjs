import { openGame, check, log, finish } from './common.mjs';
const { browser, page, errors, ev, shot } = await openGame({ width: 420, height: 260 });
await ev(() => {
  const { App, Game, M4, V } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  App.rig.pos[0] = 4.6; App.rig.pos[1] = 0; App.rig.pos[2] = -2.6; App.rig.yaw = 0; App.rig.pitch = 0;
  const X = window.X = {};
  X.dt = 1 / 72;
  App.xr.active = true; App.xr.yOff = 0; App.xr.last = 0; App.xr.turnCd = 0; App.xr.turnLatch = false; App.xr.refSpace = null;
  const mkPad = () => ({ buttons: [{ pressed: false, value: 0 }, { pressed: false, value: 0 }], axes: [0, 0, 0, 0] });
  const pad = mkPad();
  const src = { handedness: 'right', targetRaySpace: { tag: 't' }, gripSpace: { tag: 'g' }, gamepad: pad };
  const padL = mkPad();
  const srcL = { handedness: 'left', targetRaySpace: { tag: 'tl' }, gripSpace: { tag: 'gl' }, gamepad: padL };
  X.src = src; X.srcL = srcL; X.pad = pad; X.padL = padL;
  X.frame = { getPose(space) {
    if (X.drop) return null;
    if (space === src.targetRaySpace) return { transform: { matrix: X.tMat } };
    if (space === src.gripSpace) return { transform: { matrix: X.gMat } };
    if (space === srcL.targetRaySpace) return { transform: { matrix: X.tMatL } };
    if (space === srcL.gripSpace) return { transform: { matrix: X.gMatL } };
    return null;
  }   };
  X.frame.getJointPose = (space) => {
    if (X.drop) return null;
    const p = X.jointPts && X.jointPts[space.tag];
    return p ? { transform: { matrix: M4.translation(p[0], p[1], p[2]) } } : null;
  };
  X.batchReady = false; X.batchCalls = 0;
  X.frame.fillPoses = (spaces, refSpace, transforms) => {
    X.batchCalls++;
    if (!X.batchReady) return false;
    for (let i = 0; i < spaces.length; i++) {
      const p = X.jointPts && X.jointPts[spaces[i].tag];
      if (!p) return false;
      const m = M4.translation(p[0], p[1], p[2]);
      for (let k = 0; k < 16; k++) transforms[i * 16 + k] = m[k];
    }
    return true;
  };
  X.pose = { transform: { matrix: M4.translation(0, 1.6, 0) } };
  X.rigInv = () => M4.invert(rigMatrix());
  function worldPose(o, t) {
    const fwd = V.norm(V.sub(t, o));
    let right = V.cross(fwd, [0, 1, 0]);
    if (V.len(right) < 0.05) right = [1, 0, 0]; else right = V.norm(right);
    const up = V.cross(right, fwd);
    return M4.basis(right[0], right[1], right[2], up[0], up[1], up[2], -fwd[0], -fwd[1], -fwd[2], o[0], o[1], o[2]);
  }
  X.aim = (o, t) => { const inv = X.rigInv(); const w = worldPose(o, t); X.tMat = M4.mul(inv, w); X.gMat = M4.mul(inv, w); };
  X.worldPose = worldPose;
  X.aimL = (o, t) => { const inv = X.rigInv(); const w = worldPose(o, t); X.tMatL = M4.mul(inv, w); X.gMatL = M4.mul(inv, w); };
  X.grip = (p) => { X.gMat = M4.mul(X.rigInv(), M4.translation(p[0], p[1], p[2])); };
  X.shot = (n = 1, dt) => { dt = dt || X.dt; for (let i = 0; i < n; i++) stepXR(X.frame, X.pose, dt); };
  X.btn = (bit, on) => { X.pad.buttons[bit].pressed = on; X.pad.buttons[bit].value = on ? 1 : 0; };
  X.stick = (x, y) => { X.pad.axes[2] = x; X.pad.axes[3] = y; };
  X.use = (which) => { App.xr.session = { inputSources: which === 'both' ? [srcL, src] : [src] }; };
  X.h = () => App.hands[1];
  X.state = () => { const h = X.h(); return { held: h.held && h.held.kind, mode: h.heldMode, tether: h.tether, laserOn: h.laserOn, tip: h.tip, btn0: h.btnTrig, btn1: h.btnSq, Ktip: +Game.kettle.tip.toFixed(3), pour: Game.kettle.pour, dist: +(h.grabDist || 0).toFixed(3), spin: +(h.spin || 0).toFixed(3), rig: App.rig.pos.map(v => +v.toFixed(2)), hov: h.hover && h.hover.obj && h.hover.obj.kind }; };
  X.use('right');
  resetWorld();
});
// 1. primary trigger alone does not grab (kettle on stove)
await ev(() => { X.aim([4.6, 1.3, -3.4], [4.78, 1.14, -4.5]); X.shot(16); });
log('aimed at kettle', await ev(() => X.state()));
// squeeze at distance with no active laser must not tether-grab
await ev(() => { X.btn(1, true); X.shot(2); });
const noLaser0 = await ev(() => X.state());
log('squeeze far, no laser', noLaser0);
check('XR squeeze without laser cannot tether-grab', noLaser0.held === null && noLaser0.laserOn === false, noLaser0);
await ev(() => { X.btn(1, false); X.shot(3); });
await ev(() => { X.btn(0, true); X.shot(3); });
const trigOnly = await ev(() => X.state());
log('trigger only (no grab)', trigOnly);
check('XR primary trigger does not grab', trigOnly.held === null && trigOnly.laserOn === true, trigOnly);
await ev(() => { X.btn(0, false); X.shot(3); });
const relOn = await ev(() => ({ ...X.state(), idle: +X.h().laserIdle.toFixed(3) }));
log('trigger released', relOn);
check('XR trigger release keeps beam active on target', relOn.laserOn === true && relOn.idle === 0 && relOn.held === null, relOn);
// the beam stays up indefinitely while resting on an interactable, even past the 5 s idle limit
await ev(() => { X.shot(380); });
const holdOn = await ev(() => ({ ...X.state(), idle: +X.h().laserIdle.toFixed(3) }));
log('beam on interactable ~5.3s', holdOn);
check('XR beam stays active on interactable past 5s', holdOn.laserOn === true && holdOn.idle === 0, holdOn);
// 2. squeeze (secondary) -> laser tether grab at distance, zero snap
const preK = await ev(() => { const o = Game.kettleObj; return { pos: o.pos.slice(), model: Array.from(o.model) }; });
await ev(() => { X.btn(1, true); X.shot(2); });
const g1 = await ev(() => { const o = Game.kettleObj; return { st: X.state(), pos: o.pos.map(v => +v.toFixed(4)), model: Array.from(o.model), grabDist: +X.h().grabDist.toFixed(3), grabOff: X.h().grabOff.map(v => +v.toFixed(3)) }; });
let dpos = Math.hypot(g1.pos[0] - preK.pos[0], g1.pos[1] - preK.pos[1], g1.pos[2] - preK.pos[2]);
let dmat = 0; for (let i = 0; i < 16; i++) dmat = Math.max(dmat, Math.abs(g1.model[i] - preK.model[i]));
log('squeeze laser-grab', { ...g1.st, dist: g1.grabDist, off: g1.grabOff, posDelta: +dpos.toExponential(2), modelDelta: +dmat.toExponential(2) });
check('XR squeeze laser-grabs with zero snap', g1.st.held === 'kettle' && g1.st.mode === 'laser' && dpos < 1e-5 && dmat < 1e-5, { posDelta: dpos, modelDelta: dmat });
// 2b. trigger while tether-carried = tip kettle (does not drop)
await ev(() => { Game.kettle.boil = 1; X.btn(0, true); X.shot(40); });
const tipHeld = await ev(() => X.state());
log('tether + trigger held', tipHeld);
check('XR trigger tips while squeeze-carried', tipHeld.held === 'kettle' && tipHeld.tip === true && tipHeld.Ktip > 0.5, { Ktip: tipHeld.Ktip });
await ev(() => { X.btn(0, false); X.shot(40); });
const tipUp = await ev(() => X.state());
log('tether + trigger released', tipUp);
check('XR trigger release uprights, keeps hold', tipUp.held === 'kettle' && tipUp.Ktip < 0.1, { Ktip: tipUp.Ktip });
// 2c. stick push/pull + spin while tether-held by squeeze
const d0 = await ev(() => +X.h().grabDist.toFixed(3));
await ev(() => { X.stick(0.9, -1); X.shot(30); X.stick(0, 0); X.shot(4); });
const st2 = await ev(() => X.state());
log('tether stick adjust', { dist0: d0, dist1: st2.dist, spin: st2.spin, held: st2.held, rig: st2.rig });
check('XR stick moves tether + spins item', st2.held === 'kettle' && st2.dist > d0 + 0.1 && Math.abs(st2.spin) > 0.1, { dist0: d0, dist1: st2.dist, spin: st2.spin });
// 2c2. tether forward/back push-pull speed is doubled to 3.2 m/s
const dRate0 = await ev(() => X.h().grabDist);
await ev(() => { X.stick(0, -1); X.shot(36); X.stick(0, 0); X.shot(2); });
const dRate1 = await ev(() => X.h().grabDist);
const tetherRate = (dRate1 - dRate0) / (36 / 72);
log('tether push/pull rate', { d0: +dRate0.toFixed(3), d1: +dRate1.toFixed(3), rate: +tetherRate.toFixed(3) });
check('XR tether forward/back speed is ~3.2 m/s', tetherRate > 2.9 && tetherRate < 3.35, { rate: +tetherRate.toFixed(3) });
// 2d. squeeze release drops
await ev(() => { X.btn(1, false); X.shot(3); });
const sRel = await ev(() => ({ ...X.state(), oHeld: !!Game.kettleObj.held }));
log('squeeze release', sRel);
check('XR squeeze release drops', sRel.held === null && sRel.oHeld === false, { held: sRel.held });
// 3. near squeeze hand-grab + trigger tip + stick walks
await ev(() => { resetWorld(); X.aim([4.6, 1.3, -3.4], [4.6, 5.5, -3.6]); X.grip([4.6, 1.12, -4.42]); X.shot(4); });
await ev(() => { X.btn(1, true); X.shot(3); });
const nearGrab = await ev(() => ({ ...X.state(), btn: X.h().grabBtn }));
log('squeeze hand-grab near', nearGrab);
check('XR squeeze hand-grabs nearby', nearGrab.held === 'kettle' && nearGrab.mode === 'hand' && nearGrab.btn === 'squeeze', nearGrab);
await ev(() => { Game.kettle.boil = 1; X.btn(0, true); X.shot(40); });
const handTip = await ev(() => X.state());
log('hand-grab + trigger tip', handTip);
check('XR trigger tips hand-held kettle', handTip.held === 'kettle' && handTip.tip === true && handTip.Ktip > 0.5, { Ktip: handTip.Ktip });
await ev(() => { X.btn(0, false); X.shot(40); });
const rigA = await ev(() => App.rig.pos.slice());
await ev(() => { X.stick(0, -1); X.shot(30); X.stick(0, 0); X.shot(3); });
const walk = await ev(() => ({ rig: App.rig.pos.slice(), held: X.h().held && X.h().held.kind, mode: X.h().heldMode }));
log('hand-grab walk (stick)', { rig0: rigA.map(v => +v.toFixed(2)), rig1: walk.rig.map(v => +v.toFixed(2)), moved: +Math.hypot(walk.rig[0] - rigA[0], walk.rig[2] - rigA[2]).toFixed(2), held: walk.held, mode: walk.mode });
check('XR hand-held keeps stick for walking', walk.held === 'kettle' && Math.hypot(walk.rig[0] - rigA[0], walk.rig[2] - rigA[2]) > 0.2, { moved: +Math.hypot(walk.rig[0] - rigA[0], walk.rig[2] - rigA[2]).toFixed(2) });
await ev(() => { X.btn(1, false); X.shot(3); });
log('hand-grab release', await ev(() => X.state()));
check('XR hand-grab squeeze release drops', (await ev(() => X.state())).held === null);
// 4. click-only activation on primary trigger
const clickOut = await ev(() => {
  const { Game, App, M4, V } = window.__emb;
  resetWorld(); X.btn(0, false); X.btn(1, false); X.stick(0, 0);
  const tgt = [2.6, 1.5, -3.2], o = [4.6, 1.3, -3.4];
  const inv = X.rigInv(), w = X.worldPose(o, tgt); X.tMat = M4.mul(inv, w); X.gMat = M4.mul(inv, w);
  const fake = { kind: 'fxclick', enabled: true, active: true, held: null, pos: tgt.slice(), pickOff: [0, 0, 0], pickR: 0.35, c: tgt.slice(), draggable: false, clickable: true, mesh: Game.logMesh, model: M4.translation(tgt[0], tgt[1], tgt[2]), lift: 0, onClick() { window.__xrclicks = (window.__xrclicks || 0) + 1; } };
  window.__xrclicks = 0; Game.objs.push(fake);
  X.shot(8);
  const hov = X.h().hover && X.h().hover.obj && X.h().hover.obj.kind;
  X.btn(0, true); X.shot(3);
  const held = X.h().held && X.h().held.kind, clicks = window.__xrclicks, laserOn = X.h().laserOn;
  X.btn(1, true); X.shot(2);
  const held2 = X.h().held && X.h().held.kind;
  X.btn(1, false); X.btn(0, false); X.shot(3);
  Game.objs.splice(Game.objs.indexOf(fake), 1);
  return { hov, clicks, held, laserOn, held2 };
});
log('click-only trigger', clickOut);
check('XR trigger activates click-only object', clickOut.hov === 'fxclick' && clickOut.clicks === 1 && clickOut.held === null && clickOut.held2 === null && clickOut.laserOn === true, clickOut);
// 5. off-target beam still lasts 5 s after activation, even after trigger release; gating after expiry
await ev(() => { resetWorld(); X.aim([4.6, 1.3, -3.4], [4.6, 5.5, -3.6]); X.shot(4); X.btn(0, true); X.shot(1); });
log('empty trigger beam', await ev(() => ({ ...X.state(), idle: +X.h().laserIdle.toFixed(2) })));
await ev(() => { X.btn(0, false); X.shot(1); });
const releaseOff = await ev(() => ({ ...X.state(), idle: +X.h().laserIdle.toFixed(2) }));
log('beam after trigger release (off target)', releaseOff);
check('XR trigger release does not cancel beam', releaseOff.laserOn === true && releaseOff.held === null, releaseOff);
await ev(() => { X.shot(330); });
const beamOn = await ev(() => ({ ...X.state(), idle: +X.h().laserIdle.toFixed(2) }));
log('off-target beam ~4.6s', beamOn);
check('XR off-target beam still on before 5s', beamOn.laserOn === true && beamOn.idle > 4.4 && beamOn.idle < 5.0, { idle: beamOn.idle });
await ev(() => { X.shot(40); });
const beam1 = await ev(() => ({ ...X.state(), idle: +X.h().laserIdle.toFixed(2) }));
log('off-target beam ~5.2s', beam1);
check('XR off-target beam times out after 5s', beam1.laserOn === false && beam1.held === null, { idle: beam1.idle });
// expired beam: aiming back at the kettle and squeezing must only attempt a (too-far) hand grab
await ev(() => { X.aim([4.6, 1.3, -3.4], [4.78, 1.14, -4.5]); X.shot(4); X.btn(1, true); X.shot(3); });
const noBeamGrab = await ev(() => ({ ...X.state(), idle: +X.h().laserIdle.toFixed(2) }));
log('squeeze aimed object with no active beam', noBeamGrab);
check('XR no-beam squeeze does not laser-grab far object', noBeamGrab.held === null && noBeamGrab.laserOn === false, noBeamGrab);
await ev(() => { X.btn(1, false); X.shot(2); X.btn(0, true); X.shot(1); X.btn(0, false); X.shot(1); });
const retrig = await ev(() => X.state());
log('trigger re-activates beam', retrig);
check('XR trigger press re-activates expired beam', retrig.laserOn === true && retrig.held === null, retrig);
await ev(() => { X.btn(0, false); X.btn(1, false); X.shot(3); });
// 5b. primary toggles an active off-target laser off, then back on
await ev(() => { resetWorld(); X.aim([4.6, 1.3, -3.4], [4.6, 5.5, -3.6]); X.shot(4); X.btn(0, true); X.shot(1); });
const tgOn = await ev(() => X.state());
await ev(() => { X.btn(0, false); X.shot(1); X.btn(0, true); X.shot(1); });
const tgOff = await ev(() => X.state());
await ev(() => { X.btn(0, false); X.shot(1); X.btn(0, true); X.shot(1); });
const tgOn2 = await ev(() => X.state());
await ev(() => { X.btn(0, false); X.shot(2); });
log('laser primary toggle', { tgOn: tgOn.laserOn, tgOff: tgOff.laserOn, tgOn2: tgOn2.laserOn });
check('XR primary toggles active off-target laser off', tgOn.laserOn === true && tgOff.laserOn === false && tgOff.held === null, { tgOn: tgOn.laserOn, tgOff: tgOff.laserOn });
check('XR primary turns toggled-off laser back on', tgOn2.laserOn === true && tgOn2.held === null, tgOn2);
// 6. pose dropout while tether-held by squeeze: 1 frame keeps, >0.22s drops
await ev(() => { resetWorld(); X.aim([4.6, 1.3, -3.4], [4.78, 1.14, -4.5]); X.shot(16); X.btn(0, true); X.shot(1); X.btn(0, false); X.shot(1); X.btn(1, true); X.shot(3); X.drop = true; X.shot(1); });
const drop1 = await ev(() => ({ held: X.state().held, active: X.h().active }));
log('dropout 1 frame', drop1);
check('XR 1-frame pose dropout holds item', drop1.held === 'kettle' && drop1.active === true, drop1);
await ev(() => { X.shot(20); });
const drop2 = await ev(() => ({ held: X.state().held, active: X.h().active, oHeld: !!Game.kettleObj.held }));
log('dropout 0.29s', drop2);
check('XR long pose dropout drops item', drop2.held === null && drop2.oHeld === false && drop2.active === false, drop2);
await ev(() => { X.drop = false; X.btn(1, false); X.shot(3); });
// 7. death waits for a trigger/squeeze press (primary trigger respawns)
await ev(() => { resetWorld(); X.btn(0, false); X.btn(1, false); X.stick(0, 0); X.shot(2); kill('zombie'); X.shot(10); });
const xrD0 = await ev(() => ({ state: Game.death.state, t: +Game.death.t.toFixed(2) }));
check('XR death starts dying', xrD0.state === 'dying', xrD0);
await ev(() => { X.btn(0, true); X.shot(2); });
const xrD1 = await ev(() => ({ state: Game.death.state, t: +Game.death.t.toFixed(2) }));
check('XR early trigger ignored during death fade', xrD1.state === 'dying', xrD1);
await ev(() => { X.btn(0, false); X.shot(40); });
const xrD2 = await ev(() => ({ state: Game.death.state, t: +Game.death.t.toFixed(2) }));
check('XR death waits for trigger (no auto respawn)', xrD2.state === 'dying' && xrD2.t > 0.6, xrD2);
await ev(() => { X.btn(0, true); X.shot(2); });
const xrD3 = await ev(() => ({ state: Game.death.state }));
check('XR trigger press starts revive', xrD3.state === 'revive', xrD3);
await ev(() => { X.btn(0, false); X.shot(120); });
const xrD4 = await ev(() => ({ state: Game.death.state, rig: App.rig.pos.map(v => +v.toFixed(2)) }));
check('XR revive returns to spawn', xrD4.state === 'alive' && xrD4.rig[0] === 0 && xrD4.rig[2] === 3.2, xrD4);
// 8. XR walking top speed doubled to 5.0 m/s, still colliding on sub-steps
await ev(() => {
  resetWorld(); X.use('right'); X.btn(0, false); X.btn(1, false);
  App.rig.pos = [-22, 0, 24]; App.rig.yaw = 0; App.rig.pitch = 0; X.stick(0, 0); X.shot(2);
  X.stick(0, -1); X.shot(72); X.stick(0, 0); X.shot(2);
});
const fastWalk = await ev(() => ({ rig: App.rig.pos.map(v => +v.toFixed(3)), dist: +Math.hypot(App.rig.pos[0] + 22, App.rig.pos[2] - 24).toFixed(3) }));
log('XR walk 1s full stick', fastWalk);
check('XR walk top speed is 5.0 m/s', fastWalk.dist > 4.85 && fastWalk.dist < 5.1 && Math.abs(fastWalk.rig[0] + 22) < 0.05, fastWalk);
const wallOut = await ev(() => {
  const { App, World } = window.__emb;
  World.colliders.push({ t: 'b', x0: -23, x1: -21, z0: 18.4, z1: 18.42 });
  App.rig.pos = [-22, 0, 19.0]; App.rig.yaw = 0; App.rig.pitch = 0;
  X.stick(0, -1); X.shot(3, 0.05); X.stick(0, 0); X.shot(1, 0.016);
  const z = App.rig.pos[2]; World.colliders.pop();
  return { z: +z.toFixed(3) };
});
log('XR fast walk into thin wall', wallOut);
check('XR fast walk stops at thin collider', wallOut.z > 18.65, wallOut);
// 8b. VR standing eye height calibrates once to the EMB standing teller eye line (1.68m); tracking stays 1:1 in Y
const heightOut = await ev(() => {
  const { App, Game, M4 } = window.__emb;
  const saved = { cal: App.xr.eyeCalibrated, yOff: App.xr.yOff, pos: App.rig.pos.slice(), yaw: App.rig.yaw, pose: X.pose };
  App.xr.eyeCalibrated = false; App.xr.yOff = 0;
  App.rig.pos = [0, 0, 12]; App.rig.yaw = 0; App.rig.pitch = 0;
  X.pose = { transform: { matrix: M4.translation(0, 1.6, 0) } };
  X.use('right'); X.aim([0, 1.3, 11], [0, 1.3, 10]);
  X.gMat = M4.translation(0, 1.0, -1); X.shot(1);
  const eyeStand = Game.viewCtx.headPos[1], yOff = App.xr.yOff, hand0 = App.hands[1].pos[1];
  // raise local head/controller tracking by 0.2m: world eye and hand must move exactly 0.2m, never scaled
  X.pose = { transform: { matrix: M4.translation(0, 1.8, 0) } };
  X.gMat = M4.translation(0, 1.2, -1); X.shot(1);
  const eyeUp = Game.viewCtx.headPos[1], handUp = App.hands[1].pos[1];
  App.xr.eyeCalibrated = saved.cal; App.xr.yOff = saved.yOff; App.rig.pos = saved.pos; App.rig.yaw = saved.yaw; X.pose = saved.pose;
  stepDesktop(0.016);
  const desktopEye = App.view.eye[1] - App.rig.pos[1];
  resetWorld(); X.use('right');
  return {
    eyeStand: +eyeStand.toFixed(3), yOff: +yOff.toFixed(3), eyeDelta: +(eyeUp - eyeStand).toFixed(3),
    handDelta: +(handUp - hand0).toFixed(3), desktopEye: +desktopEye.toFixed(2),
  };
});
log('avatar heights', heightOut);
check('VR eye calibrates to standing teller height', Math.abs(heightOut.eyeStand - 1.68) < 0.005 && Math.abs(heightOut.yOff - 0.08) < 0.005, heightOut);
check('VR head/hand Y tracking is 1:1 (not scaled)', Math.abs(heightOut.eyeDelta - 0.2) < 0.005 && Math.abs(heightOut.handDelta - 0.2) < 0.005, heightOut);
check('desktop eye height unchanged', Math.abs(heightOut.desktopEye - 1.66) < 0.01, heightOut);
// 8c. movement frame: hands/rays/head and filter origin all translate with the rig (no one-frame lag/snap)
const lagOut = await ev(() => {
  const { App, Game } = window.__emb;
  const saved = { pos: App.rig.pos.slice(), yaw: App.rig.yaw, yOff: App.xr.yOff, cal: App.xr.eyeCalibrated };
  App.xr.yOff = 0; App.xr.eyeCalibrated = true;
  resetWorld(); X.use('right'); X.btn(0, false); X.btn(1, false); X.stick(0, 0); X.shot(20);
  App.rig.pos = [-22, 0, 24]; App.rig.yaw = 0; App.rig.pitch = 0;
  App.hands[1].flt = null;
  X.aim([-22, 1.3, 22], [-22, 1.3, 20]); X.shot(3);
  const h = App.hands[1];
  const before = { head: Game.viewCtx.headPos.slice(), ray: h.rayO.slice(), pos: h.pos.slice(), mat: Array.from(h.mat), flt: h.flt ? h.flt.o.slice() : null };
  X.stick(0, -1); X.shot(1); X.stick(0, 0);
  const after = { head: Game.viewCtx.headPos.slice(), ray: h.rayO.slice(), pos: h.pos.slice(), mat: Array.from(h.mat), flt: h.flt ? h.flt.o.slice() : null, rig: App.rig.pos.slice() };
  const dz = after.rig[2] - 24;
  const out = {
    dz: +dz.toFixed(5), head: +(after.head[2] - before.head[2]).toFixed(5), ray: +(after.ray[2] - before.ray[2]).toFixed(5),
    pos: +(after.pos[2] - before.pos[2]).toFixed(5), mat: +(after.mat[14] - before.mat[14]).toFixed(5),
    flt: after.flt && before.flt ? +(after.flt[2] - before.flt[2]).toFixed(5) : null,
  };
  App.rig.pos = saved.pos; App.rig.yaw = saved.yaw; App.xr.yOff = saved.yOff; App.xr.eyeCalibrated = saved.cal;
  X.stick(0, 0); resetWorld();
  return out;
});
log('movement hand/ray sync', lagOut);
check('movement translates hands/rays/head/filter together', Math.abs(lagOut.ray - lagOut.dz) < 1e-4 && Math.abs(lagOut.pos - lagOut.dz) < 1e-4 && Math.abs(lagOut.mat - lagOut.dz) < 1e-4 && Math.abs(lagOut.head - lagOut.dz) < 1e-4 && Math.abs(lagOut.flt - lagOut.dz) < 1e-4, lagOut);
// 9. visible hand avatars for both tracked controllers / hands
await ev(() => { resetWorld(); App.rig.pos = [4.6, 0, -2.6]; App.rig.yaw = 0; App.xr.active = true; X.use('both'); X.aim([4.2, 1.3, -3.4], [4.6, 1.14, -4.5]); X.aimL([5.0, 1.3, -3.4], [5.0, 1.14, -4.5]); X.shot(3); });
const handOut = await ev(() => {
  const { App, Game } = window.__emb, l = App.hands[0], r = App.hands[1];
  return {
    meshes: !!(Game.handMeshes && Game.handMeshes.left && Game.handMeshes.right),
    leftActive: l.active && l.xr, rightActive: r.active && r.xr,
    leftPos: l.pos.map(v => +v.toFixed(2)), rightPos: r.pos.map(v => +v.toFixed(2)),
  };
});
log('two XR hands', handOut);
check('XR shows one hand mesh per controller/hand', handOut.meshes && handOut.leftActive && handOut.rightActive && handOut.leftPos[0] !== handOut.rightPos[0], handOut);
// avatar roll: gloves are authored palm-down, but render thumbs-up with the back of each hand outward
const handOrient = await ev(() => {
  const { App, M4, V } = window.__emb;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const probe = (h) => {
    const av = handAvatarMatrix(h), left = h.id === 'left';
    const thumbX = left ? 1 : -1, outward = left ? [-1, 0, 0] : [1, 0, 0], inward = left ? [1, 0, 0] : [-1, 0, 0];
    const axis = (v) => M4.dir(av, v);
    return {
      thumbUp: +dot(axis([thumbX, 0, 0]), [0, 1, 0]).toFixed(4),
      backOut: +dot(axis([0, 1, 0]), outward).toFixed(4),
      palmIn: +dot(axis([0, -1, 0]), inward).toFixed(4),
      fingerAim: +dot(axis([0, 0, -1]), h.rayD).toFixed(4),
      originErr: +V.dist(M4.pos(av), M4.pos(h.mat)).toFixed(6),
      baseBackUp: +dot(M4.dir(h.mat, [0, 1, 0]), [0, 1, 0]).toFixed(4),
      baseFingerAim: +dot(M4.dir(h.mat, [0, 0, -1]), h.rayD).toFixed(4),
    };
  };
  const aimBoth = () => {
    App.rig.pos = [4.6, 0, -2.6]; App.rig.yaw = 0;
    X.btn(0, false); X.btn(1, false); X.stick(0, 0);
    X.aim([4.6, 1.3, -3.4], [4.6, 1.3, -4.4]); X.gMat = X.tMat;
    X.aimL([4.6, 1.15, -3.4], [4.6, 1.15, -4.4]); X.gMatL = X.tMatL;
    App.hands[0].flt = null; App.hands[1].flt = null;
    X.shot(4);
  };
  X.use('both'); aimBoth();
  const controllers = { right: probe(App.hands[1]), left: probe(App.hands[0]) };
  X.src.gripSpace = null; X.srcL.gripSpace = null; aimBoth();
  const fallback = { right: probe(App.hands[1]), left: probe(App.hands[0]) };
  X.src.gripSpace = { tag: 'g' }; X.srcL.gripSpace = { tag: 'gl' };
  aimBoth();
  X.gMat = M4.mul(X.tMat, M4.rotZ(0.72)); X.gMatL = M4.mul(X.tMatL, M4.rotZ(-0.58));
  App.hands[0].flt = null; App.hands[1].flt = null; X.shot(4);
  const rolled = {};
  for (const h of App.hands) {
    const gm = M4.mul(rigMatrix(), h.id === 'left' ? X.gMatL : X.gMat);
    const gripUp = V.norm(M4.dir(gm, [0, 1, 0]));
    const thumb = M4.dir(handAvatarMatrix(h), h.id === 'left' ? [1, 0, 0] : [-1, 0, 0]);
    rolled[h.id] = { thumbGrip: +dot(thumb, gripUp).toFixed(4), roll: HAND_AVATAR_ROLL[h.id] };
  }
  X.gMat = X.tMat; X.gMatL = X.tMatL;
  App.hands[0].flt = null; App.hands[1].flt = null;
  return { controllers, fallback, rolled };
});
log('hand avatar orientation', handOrient);
const handGood = (o) => o.thumbUp > 0.998 && o.backOut > 0.998 && o.palmIn > 0.998 && o.fingerAim > 0.998 && o.originErr < 1e-5;
check('XR controller hands render thumbs up, back of hand outward', handGood(handOrient.controllers.left) && handGood(handOrient.controllers.right) && handOrient.controllers.left.baseBackUp > 0.998 && handOrient.controllers.right.baseBackUp > 0.998 && handOrient.controllers.left.baseFingerAim > 0.998 && handOrient.controllers.right.baseFingerAim > 0.998, handOrient.controllers);
check('hand-tracking fallback hands use the same thumbs-up roll', handGood(handOrient.fallback.left) && handGood(handOrient.fallback.right), handOrient.fallback);
check('hand avatar roll follows grip/wrist roll on both hands', handOrient.rolled.left.thumbGrip > 0.998 && handOrient.rolled.right.thumbGrip > 0.998 && handOrient.rolled.left.roll === Math.PI / 2 && handOrient.rolled.right.roll === -Math.PI / 2, handOrient.rolled);
// hand tracking: joint poses drive the glove roll so thumbs-up and palm-down physical poses both match
const handJoints = await ev(() => {
  const { App, M4, V } = window.__emb;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const probeJoint = (h) => {
    const av = h.jointMat;
    if (!av) return { joint: false };
    const left = h.id === 'left', thumbX = left ? 1 : -1;
    const outward = left ? [-1, 0, 0] : [1, 0, 0], inward = left ? [1, 0, 0] : [-1, 0, 0];
    const thumb = M4.dir(av, [thumbX, 0, 0]), back = M4.dir(av, [0, 1, 0]), fingers = M4.dir(av, [0, 0, -1]);
    return {
      joint: true,
      thumbUp: +dot(thumb, [0, 1, 0]).toFixed(4),
      thumbIn: +dot(thumb, inward).toFixed(4),
      backOut: +dot(back, outward).toFixed(4),
      backUp: +dot(back, [0, 1, 0]).toFixed(4),
      fingerFwd: +dot(fingers, [0, 0, -1]).toFixed(4),
      originErr: +V.dist(M4.pos(av), h.pos).toFixed(5),
    };
  };
  const setJoints = (mode) => {
    X.jointPts = {};
    for (const [pre, left] of [['jl', true], ['jr', false]]) {
      const bx = left ? -0.18 : 0.18;
      const wrist = [bx, 1.3, -0.72], mid = [bx, 1.3, -0.83];
      const T = mode === 'palmDown' ? (left ? [1, 0, 0] : [-1, 0, 0]) : [0, 1, 0];
      X.jointPts[pre + '-wrist'] = wrist;
      X.jointPts[pre + '-middle-finger-phalanx-proximal'] = mid;
      X.jointPts[pre + '-index-finger-phalanx-proximal'] = [mid[0] + T[0] * 0.035, mid[1] + T[1] * 0.035, mid[2] + T[2] * 0.035];
      X.jointPts[pre + '-pinky-finger-phalanx-proximal'] = [mid[0] - T[0] * 0.035, mid[1] - T[1] * 0.035, mid[2] - T[2] * 0.035];
    }
  };
  const poseBoth = (mode) => {
    setJoints(mode);
    X.src.hand = { get(name) { return { tag: 'jr-' + name }; } };
    X.srcL.hand = { get(name) { return { tag: 'jl-' + name }; } };
    X.use('both');
    App.rig.pos = [4.6, 0, -2.6]; App.rig.yaw = 0;
    X.aim([4.6, 1.3, -3.4], [4.6, 1.3, -4.4]); X.gMat = X.tMat;
    X.aimL([4.6, 1.15, -3.4], [4.6, 1.15, -4.4]); X.gMatL = X.tMatL;
    App.hands[0].flt = null; App.hands[1].flt = null; X.shot(3);
    const out = { right: probeJoint(App.hands[1]), left: probeJoint(App.hands[0]) };
    for (const h of App.hands) out[h.id].overrideDiff = +dot(M4.dir(h.jointMat, [0, 1, 0]), M4.dir(handAvatarMatrix(h), [0, 1, 0])).toFixed(3);
    return out;
  };
  const thumbsUp = poseBoth('thumbsUp'), palmDown = poseBoth('palmDown');
  delete X.src.hand; delete X.srcL.hand; X.jointPts = {};
  App.hands[0].flt = null; App.hands[1].flt = null; X.shot(1);
  return { thumbsUp, palmDown, cleared: App.hands[0].jointMat === null && App.hands[1].jointMat === null };
});
log('hand tracking joint orientation', handJoints);
const jointUp = (o) => o.joint && o.thumbUp === 1 && o.backOut === 1 && o.fingerFwd === 1 && o.originErr === 0;
const jointDown = (o) => o.joint && o.backUp === 1 && o.thumbIn === 1 && o.fingerFwd === 1 && o.originErr === 0 && o.overrideDiff === 0;
check('hand tracking joints render thumbs-up hands that match real hand roll', jointUp(handJoints.thumbsUp.left) && jointUp(handJoints.thumbsUp.right), handJoints.thumbsUp);
check('hand tracking follows palm roll instead of a fixed roll', jointDown(handJoints.palmDown.left) && jointDown(handJoints.palmDown.right), handJoints.palmDown);
check('hand avatar falls back to aim roll when joint data is absent', handJoints.cleared, handJoints.cleared);
// articulated glove rig: synthetic full hand skeletons drive finger curl, independent digits, thumb opposition and batching
const artic = await ev(() => {
  const { App, M4, V } = window.__emb, X = window.X;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ID = M4.create();
  const idErr = (m) => { let e = 0; for (let i = 0; i < 16; i++) e = Math.max(e, Math.abs(m[i] - ID[i])); return e; };
  const curlDirs = (rest) => {
    const fan = rest.dirs[0][0];
    return [V.norm([fan, -0.32, -1.0]), V.norm([fan * 0.7, -0.75, -0.65]), V.norm([fan * 0.4, -0.75, 0.35])];
  };
  const thumbDirs = (mirror) => [
    V.norm([-mirror * 0.62, 0.10, -0.78]), V.norm([-mirror * 0.72, -0.12, -0.68]), V.norm([-mirror * 0.45, -0.25, -0.85]),
  ];
  const overridesFor = (id, mode) => {
    const rest = getHandRigRest(id), mirror = id === 'left' ? 1 : -1;
    if (mode === 'rest') return null;
    if (mode === 'ring') return { ring: curlDirs(rest.fingers.ring) };
    const ov = {};
    for (const name of ['index', 'middle', 'ring', 'pinky']) ov[name] = curlDirs(rest.fingers[name]);
    ov.thumb = thumbDirs(mirror);
    return ov;
  };
  const localSkeleton = (rest, ov) => {
    const pts = {}, m0 = rest.fingers.middle.p[0];
    pts.wrist = [m0[0], m0[1], m0[2] + 0.115];
    const add = (name, d, dirs) => {
      const chain = [d.p[0].slice()];
      for (let s = 0; s < 3; s++) chain.push(V.add(chain[s], V.scale(dirs[s], V.dist(d.p[s], d.p[s + 1]))));
      const jn = HAND_DIGIT_JOINT_NAMES[name];
      for (let j = 0; j < 4; j++) pts[jn[j]] = chain[j];
    };
    for (const name of ['index', 'middle', 'ring', 'pinky']) add(name, rest.fingers[name], (ov && ov[name]) || rest.fingers[name].dirs);
    add('thumb', rest.thumb, (ov && ov.thumb) || rest.thumb.dirs);
    return pts;
  };
  const writeJoints = (id, pts, drop) => {
    const o = id === 'left' ? [-0.18, 1.3, -0.8] : [0.18, 1.3, -0.8], pre = id === 'left' ? 'jl' : 'jr';
    for (const n of HAND_TRACK_JOINT_NAMES) {
      if (!pts[n] || n === drop) continue;
      X.jointPts[pre + '-' + n] = [pts[n][0] + o[0], pts[n][1] + o[1], pts[n][2] + o[2]];
    }
  };
  const pose = (mode, batch, drop) => {
    X.jointPts = {};
    const ov = { left: overridesFor('left', mode), right: overridesFor('right', mode) };
    for (const id of ['left', 'right']) writeJoints(id, localSkeleton(getHandRigRest(id), ov[id]), drop);
    X.src.hand = { get(n) { return { tag: 'jr-' + n }; } };
    X.srcL.hand = { get(n) { return { tag: 'jl-' + n }; } };
    X.batchReady = !!batch; X.use('both');
    App.rig.pos = [0, 0, 0]; App.rig.yaw = 0;
    X.aim([-0.18, 1.3, -0.8], [-0.18, 1.3, -1.8]); X.gMat = X.tMat;
    X.aimL([0.18, 1.3, -0.8], [0.18, 1.3, -1.8]); X.gMatL = X.tMatL;
    App.hands[0].flt = null; App.hands[1].flt = null; X.shot(3);
    return ov;
  };
  const status = (ov) => {
    const out = {};
    for (const [slot, id] of [[0, 'left'], [1, 'right']]) {
      const rig = Game.handRigs[id], h = App.hands[slot];
      const res = { joint: !!h.jointMat, body: !!rig.body, parts: rig.parts.length, digits: {} };
      for (const name of ['index', 'middle', 'ring', 'pinky', 'thumb']) {
        const restD = name === 'thumb' ? rig.rest.thumb : rig.rest.fingers[name];
        const parts = name === 'thumb' ? rig.thumb : rig.fingers[name];
        let dotMin = 1, pivotMax = 0, idMax = 0;
        for (let s = 0; s < 3; s++) {
          const local = parts[s].local;
          idMax = Math.max(idMax, idErr(local));
          const actual = V.norm(M4.dir(local, restD.dirs[s]));
          const expected = (ov && ov[id] && ov[id][name] && ov[id][name][s]) || restD.dirs[s];
          dotMin = Math.min(dotMin, dot(actual, expected));
          const start = handPointOn(local, restD.p[s]);
          const expectStart = s === 0 ? restD.p[s] : handPointOn(parts[s - 1].local, restD.p[s]);
          pivotMax = Math.max(pivotMax, V.dist(start, expectStart));
        }
        const tip = handPointOn(parts[2].local, restD.p[3]);
        res.digits[name] = {
          dotMin: +dotMin.toFixed(5), pivotMax: +pivotMax.toExponential(2), idMax: +idMax.toExponential(2),
          tipX: +tip[0].toFixed(4), tipY: +tip[1].toFixed(4), restTip: restD.p[3].map(v => +v.toFixed(4)),
        };
      }
      out[id] = res;
    }
    return out;
  };
  const signature = () => ['left', 'right'].map(id => Game.handRigs[id].parts.map(p => Array.from(p.local).map(v => +v.toFixed(5))));
  const open = status(pose('rest', false));
  const curled = status(pose('curled', false));
  const sigFallback = JSON.stringify(signature());
  X.batchCalls = 0;
  const curledBatch = status(pose('curled', true));
  const batch = { same: sigFallback === JSON.stringify(signature()), calls: X.batchCalls, curled: curledBatch };
  const ring = status(pose('ring', false));
  const partial = status(pose('curled', false, 'pinky-finger-phalanx-intermediate'));
  delete X.src.hand; delete X.srcL.hand; X.batchReady = false; X.jointPts = {};
  App.hands[0].flt = null; App.hands[1].flt = null; X.shot(1);
  return { open, curled, batch, ring, partial, cleared: !App.hands[0].jointMat && !App.hands[1].jointMat };
});
const digitBrief = (h) => Object.fromEntries(Object.entries(h.digits).map(([n, d]) => [n, { dot: d.dotMin, pivot: d.pivotMax, id: d.idMax, tipY: d.tipY, tipX: d.tipX }]));
log('articulated hand rig', {
  open: { left: digitBrief(artic.open.left), right: digitBrief(artic.open.right) },
  curled: { left: digitBrief(artic.curled.left), right: digitBrief(artic.curled.right) },
  ring: { left: digitBrief(artic.ring.left), right: digitBrief(artic.ring.right) },
  partial: { left: digitBrief(artic.partial.left), right: digitBrief(artic.partial.right) },
  batch: { same: artic.batch.same, calls: artic.batch.calls, leftCurled: digitBrief(artic.batch.curled.left) },
  cleared: artic.cleared,
});
const handsOf = (s) => [s.left, s.right];
const digitsOf = (hand) => Object.values(hand.digits);
const rigMeshesOk = handsOf(artic.open).every(h => h.joint && h.body && h.parts === 15);
check('tracked hands build 15 articulated glove segments and rest at the authored pose', rigMeshesOk && handsOf(artic.open).every(h => digitsOf(h).every(d => d.dotMin > 0.9999 && d.pivotMax < 1e-4 && d.idMax < 1e-4)), artic.open);
const fingerNames = ['index', 'middle', 'ring', 'pinky'];
const fingerTipDrop = (hand) => Math.min(...fingerNames.map(n => hand.digits[n].restTip[1] - hand.digits[n].tipY));
const thumbInset = (hand) => Math.abs(hand.digits.thumb.restTip[0]) - Math.abs(hand.digits.thumb.tipX);
check('curled fingers and opposed thumb follow tracked bone directions', handsOf(artic.curled).every(h => digitsOf(h).every(d => d.dotMin > 0.9999 && d.pivotMax < 1e-4)) && handsOf(artic.curled).every(h => fingerTipDrop(h) > 0.02 && thumbInset(h) > 0.02), { leftDrop: +fingerTipDrop(artic.curled.left).toFixed(3), rightDrop: +fingerTipDrop(artic.curled.right).toFixed(3), leftThumbInset: +thumbInset(artic.curled.left).toFixed(3), rightThumbInset: +thumbInset(artic.curled.right).toFixed(3) });
check('one finger can curl while the other digits stay at rest', handsOf(artic.ring).every(h => h.digits.ring.idMax > 0.05 && h.digits.ring.dotMin > 0.9999 && ['index', 'middle', 'pinky', 'thumb'].every(n => h.digits[n].idMax < 1e-4)), { left: digitBrief(artic.ring.left) });
check('a missing tracked joint leaves only that digit at rest', handsOf(artic.partial).every(h => h.digits.pinky.idMax < 1e-4 && ['index', 'middle', 'ring', 'thumb'].every(n => h.digits[n].idMax > 0.05 && h.digits[n].dotMin > 0.9999)), { left: digitBrief(artic.partial.left), right: digitBrief(artic.partial.right) });
check('batch fillPoses and per-joint fallback produce identical finger poses', artic.batch.same && artic.batch.calls > 0, { same: artic.batch.same, calls: artic.batch.calls });
check('dropping hand tracking clears the articulated pose', artic.cleared, artic.cleared);
const gloveOut = await ev(() => ({
  leather: GLOVE_LEATHER, skin: GLOVE_SKIN, mesh: GLOVE_MESH, velcro: GLOVE_VELCRO, accentGone: typeof XR_ACCENT === 'undefined',
}));
log('glove palette', gloveOut);
check('gloves use leather, black mesh, velcro and skin tips', gloveOut.accentGone && gloveOut.leather[0] > 0.4 && gloveOut.skin[0] > 0.6 && gloveOut.mesh[0] < 0.1 && gloveOut.velcro[0] < 0.1, gloveOut);
// laser colors follow hover context: yellow idle, cyan triggerable, red-orange grabbable/tether-held
const laserColors = await ev(() => {
  const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i]);
  const cap = (grab, click) => Game.caps({ draggable: grab, clickable: click });
  const none = xrLaserColor(false, null), trig = xrLaserColor(false, cap(false, true));
  const grab = xrLaserColor(false, cap(true, false)), both = xrLaserColor(false, cap(true, true)), held = xrLaserColor(true, null);
  return {
    ok: same(none, LASER_COL_IDLE) && same(trig, LASER_COL_TRIGGER) && same(grab, LASER_COL_GRAB) && same(both, LASER_COL_TRIGGER) && same(held, LASER_COL_GRAB),
    none: none.map(v => +v.toFixed(2)), trigger: trig.map(v => +v.toFixed(2)), grab: grab.map(v => +v.toFixed(2)), held: held.map(v => +v.toFixed(2)),
  };
});
log('laser context colors', laserColors);
check('XR lasers are yellow idle / cyan trigger / red-orange grab', laserColors.ok, laserColors);
// fallback (no gripSpace, e.g. hand tracking / simple pointer): hand aims along the ray
const fb = await ev(() => {
  X.use('right'); X.src.gripSpace = null; X.aim([4.6, 1.3, -3.4], [4.6, 5.5, -3.6]); X.shot(4);
  const h = X.h(), d = M4.dir(h.mat, [0, 0, -1]), dot = d[0] * h.rayD[0] + d[1] * h.rayD[1] + d[2] * h.rayD[2];
  const c = [h.rayO[0] + h.rayD[0] * 0.08, h.rayO[1] + h.rayD[1] * 0.08, h.rayO[2] + h.rayD[2] * 0.08];
  const out = { dot: +dot.toFixed(4), cErr: +Math.hypot(h.pos[0] - c[0], h.pos[1] - c[1], h.pos[2] - c[2]).toFixed(4) };
  X.src.gripSpace = { tag: 'g' }; X.use('right');
  return out;
});
log('fallback hand pose', fb);
check('no-grip hand aligns to aim ray', fb.dot > 0.9999 && fb.cErr < 1e-4, fb);
// a grip pose rolled 90 deg upward must still render the hand pointing along the aim ray
const upGrip = await ev(() => {
  X.use('right'); X.aim([4.6, 1.3, -3.4], [4.6, 1.75, -4.2]);
  X.gMat = M4.mul(X.tMat, M4.rotX(PI / 2));
  X.shot(4);
  const h = X.h(), d = M4.dir(h.mat, [0, 0, -1]), dot = d[0] * h.rayD[0] + d[1] * h.rayD[1] + d[2] * h.rayD[2];
  const out = { dot: +dot.toFixed(5), y: +h.rayD[1].toFixed(3), pos: M4.pos(h.mat).map(v => +v.toFixed(2)) };
  X.gMat = X.tMat;
  return out;
});
log('rolled grip hand pose', upGrip);
check('grip pose roll does not tip hand upward', upGrip.dot > 0.9999, upGrip);
// 9b. while left hand holds an object, right controller's stick walks in 4 directions (no snap-turn)
await ev(() => {
  const { App, Game, M4 } = window.__emb;
  resetWorld(); X.use('both');
  App.rig.pos = [-22, 0, 24]; App.rig.yaw = 0; App.rig.pitch = 0;
  X.btn(0, false); X.btn(1, false); X.stick(0, 0);
  const padL = X.padL;
  for (let i = 0; i < 2; i++) { padL.buttons[i].pressed = false; padL.buttons[i].value = 0; padL.axes[2] = 0; padL.axes[3] = 0; }
  const fake = { kind: 'probe', enabled: true, active: true, held: null, pos: [-22, 1.4, 21], pickOff: [0, 0, 0], pickR: 0.35, c: [-22, 1.4, 21], draggable: true, mesh: Game.logMesh, model: M4.translation(-22, 1.4, 21), yaw: 0, off: [0, 0, 0], lift: 0 };
  window.__probe = fake; Game.objs.push(fake);
  X.aimL([-22, 1.3, 22.6], [-22, 1.4, 21]);
  X.aim([-22, 1.3, 22.6], [-22, 1.3, 23.6]);
  X.shot(3);
  padL.buttons[0].pressed = true; padL.buttons[0].value = 1; X.shot(1);
  padL.buttons[0].pressed = false; padL.buttons[0].value = 0; X.shot(1);
  padL.buttons[1].pressed = true; padL.buttons[1].value = 1; X.shot(2);
});
const leftHold = await ev(() => {
  const h = App.hands[0];
  return { held: h.held && h.held.kind, mode: h.heldMode, laserOn: h.laserOn, hov: h.hover && h.hover.obj && h.hover.obj.kind, rightHeld: !!App.hands[1].held };
});
log('left hand tether grab for walk test', leftHold);
check('left hand tether-grabs probe for walk test', leftHold.held === 'probe' && leftHold.mode === 'laser' && leftHold.rightHeld === false, leftHold);
const posA = await ev(() => ({ x: +App.rig.pos[0].toFixed(3), z: +App.rig.pos[2].toFixed(3), yaw: +App.rig.yaw.toFixed(3) }));
await ev(() => { X.stick(0.9, 0); X.shot(12); X.stick(0, 0); X.shot(2); });
const posB = await ev(() => ({ x: +App.rig.pos[0].toFixed(3), z: +App.rig.pos[2].toFixed(3), yaw: +App.rig.yaw.toFixed(3) }));
await ev(() => { X.stick(0, -0.9); X.shot(12); X.stick(0, 0); X.shot(2); });
const posC = await ev(() => ({ x: +App.rig.pos[0].toFixed(3), z: +App.rig.pos[2].toFixed(3), yaw: +App.rig.yaw.toFixed(3) }));
log('right stick movement while left holds', { posA, posB, posC });
check('right stick moves sideways while left hand holds (no snap turn)', posB.x - posA.x > 0.5 && Math.abs(posB.z - posA.z) < 0.08 && Math.abs(posB.yaw - posA.yaw) < 1e-6, { dx: +(posB.x - posA.x).toFixed(3), dz: +(posB.z - posA.z).toFixed(3), dyaw: +(posB.yaw - posA.yaw).toFixed(3) });
check('right stick moves forward/back while left hand holds (no snap turn)', posC.z - posB.z < -0.5 && Math.abs(posC.x - posB.x) < 0.08 && Math.abs(posC.yaw - posB.yaw) < 1e-6, { dx: +(posC.x - posB.x).toFixed(3), dz: +(posC.z - posB.z).toFixed(3), dyaw: +(posC.yaw - posB.yaw).toFixed(3) });
await ev(() => {
  const padL = X.padL;
  padL.buttons[1].pressed = false; padL.buttons[1].value = 0; X.shot(2);
  X.use('right'); X.stick(0, 0); X.shot(2);
  const i = Game.objs.indexOf(window.__probe); if (i >= 0) Game.objs.splice(i, 1);
  window.__probe = null;
});
// 9c. left hand-held (hand mode) still lets left stick walk forward; no snap-turn while holding
await ev(() => {
  const { App, Game, M4 } = window.__emb;
  resetWorld(); X.use('both'); App.xr.yOff = 0; App.xr.eyeCalibrated = true;
  App.rig.pos = [-22, 0, 24]; App.rig.yaw = 0; App.rig.pitch = 0;
  X.btn(0, false); X.btn(1, false); X.stick(0, 0); X.shot(20);
  const padL = X.padL;
  for (let i = 0; i < 2; i++) { padL.buttons[i].pressed = false; padL.buttons[i].value = 0; padL.axes[2] = 0; padL.axes[3] = 0; }
  const fake = { kind: 'probe2', enabled: true, active: true, held: null, pos: [-22, 1.3, 23.25], pickOff: [0, 0, 0], pickR: 0.25, c: [-22, 1.3, 23.25], draggable: true, mesh: Game.logMesh, model: M4.translation(-22, 1.3, 23.25), yaw: 0, off: [0, 0, 0], lift: 0 };
  window.__probe2 = fake; Game.objs.push(fake);
  X.aimL([-22, 1.3, 23.5], [-22, 1.3, 23.25]);
  X.aim([-22, 1.3, 22], [-22, 1.3, 20]);
  X.shot(3);
  padL.buttons[1].pressed = true; padL.buttons[1].value = 1; X.shot(2);
});
const handLeft = await ev(() => ({ held: App.hands[0].held && App.hands[0].held.kind, mode: App.hands[0].heldMode }));
log('left hand-held grab', handLeft);
check('left hand hand-grabs probe', handLeft.held === 'probe2' && handLeft.mode === 'hand', handLeft);
const preL = await ev(() => ({ z: +App.rig.pos[2].toFixed(3), yaw: +App.rig.yaw.toFixed(3) }));
await ev(() => { X.padL.axes[3] = -0.9; X.shot(12); X.padL.axes[3] = 0; X.shot(2); });
const postLr = await ev(() => ({ z: +App.rig.pos[2].toFixed(3), yaw: +App.rig.yaw.toFixed(3) }));
log('left stick walk while left hand holds', { preL, postLr });
check('left stick still walks forward while left hand holds', preL.z - postLr.z > 0.5 && Math.abs(postLr.yaw - preL.yaw) < 1e-6, { dz: +(postLr.z - preL.z).toFixed(3), dyaw: +(postLr.yaw - preL.yaw).toFixed(3) });
await ev(() => {
  const padL = X.padL;
  padL.buttons[1].pressed = false; padL.buttons[1].value = 0; X.shot(2);
  X.use('right'); X.stick(0, 0); X.shot(20);
  const i = Game.objs.indexOf(window.__probe2); if (i >= 0) Game.objs.splice(i, 1);
  window.__probe2 = null; resetWorld();
});
// 9d. head-on collision slides around a circular obstacle instead of dead-stopping
const slideOut = await ev(() => {
  const { App, World } = window.__emb;
  resetWorld(); App.xr.yOff = 0; App.xr.eyeCalibrated = true;
  App.rig.pos = [-22, 0, 24]; App.rig.yaw = 0; App.rig.pitch = 0;
  World.colliders.push({ t: 'c', x: -22, z: 22, r: 0.62 });
  X.use('right'); X.stick(0, 0); X.shot(2);
  X.stick(0, -1); X.shot(90); X.stick(0, 0); X.shot(2);
  const p = App.rig.pos.slice();
  World.colliders.pop(); resetWorld();
  return { x: +p[0].toFixed(3), z: +p[2].toFixed(3), moved: +Math.hypot(p[0] + 22, p[2] - 24).toFixed(3) };
});
log('XR slide around circle', slideOut);
check('XR forward walk slides around circular obstacle', slideOut.z < 21.6 && slideOut.moved > 2.5, slideOut);
// 10. mode-specific help: desktop keyboard/mouse only, VR controller-only
const helpCopy = await ev(() => ({
  desk: HELP_DESKTOP, xr: HELP_XR, dp: DEATH_PROMPT_DESKTOP, xp: DEATH_PROMPT_XR,
  noHintDom: document.getElementById('hint') === null && !('hint' in App.ui),
  noSetHint: typeof setHintMode === 'undefined',
}));
log('help copy', { desk: helpCopy.desk.length, xr: helpCopy.xr.length, dp: helpCopy.dp, xp: helpCopy.xp });
check('desktop plaque copy has no controller terms', /WASD/.test(helpCopy.desk) && /mouse/i.test(helpCopy.desk) && !/trigger|squeeze|controller|laser|stick|vr\b/i.test(helpCopy.desk), { desk: helpCopy.desk });
check('VR help has no keyboard/mouse terms', /TRIGGER/.test(helpCopy.xr) && /SQUEEZE/.test(helpCopy.xr) && /STICKS/.test(helpCopy.xr) && /ONE HAND HOLDS/.test(helpCopy.xr) && !/\b(wasd|key|keys|keyboard|mouse|click|space|wheel|shift|arrow|arrows)\b/i.test(helpCopy.xr), { xr: helpCopy.xr });
check('death prompts are mode-specific', helpCopy.dp === 'CLICK TO GET BACK UP' && !/trigger/i.test(helpCopy.dp) && helpCopy.xp === 'PULL TRIGGER TO GET BACK UP' && !/click/i.test(helpCopy.xp), { dp: helpCopy.dp, xp: helpCopy.xp });
check('floating DOM hint removed', helpCopy.noHintDom && helpCopy.noSetHint, { noHintDom: helpCopy.noHintDom, noSetHint: helpCopy.noSetHint });
const modeUi = await ev(() => {
  const { App, Game, World } = window.__emb;
  const signInfo = (id) => {
    const s = World.signs.find(s => s.id === id);
    return s ? { id: s.id, tex: !!s.tex, xrOnly: !!s.xrOnly, desktopOnly: !!s.desktopOnly, pos: s.pos.slice(), yaw: +s.yaw.toFixed(2), w: s.w, h: +s.h.toFixed(3), aspect: +(s.h / s.w).toFixed(3) } : null;
  };
  return {
    vr: signInfo('vrHelp'), desk: signInfo('desktopHelp'), oldStories: !!World.signs.find(s => s.id === 'stories'),
    trophy: World.handlebarTrophy ? { type: World.handlebarTrophy.type, bars: World.handlebarTrophy.bars, pos: World.handlebarTrophy.pos.map(v => +v.toFixed(2)) } : null,
    noHud: !('helpT' in App.xr) && !('helpAlpha' in App.xr) && Game.vrHelpTex === undefined,
  };
});
log('mode UI', modeUi);
check('wall plaque exists with VR controls texture', modeUi.vr && modeUi.vr.tex && modeUi.vr.xrOnly && !modeUi.vr.desktopOnly && modeUi.vr.w > 2 && Math.abs(modeUi.vr.aspect - 560 / 1024) < 0.002 && Math.abs(modeUi.vr.pos[0] - 5.93) < 0.05 && Math.abs(modeUi.vr.pos[1] - 2.67) < 0.05 && Math.abs(modeUi.vr.pos[2] - 1.75) < 0.05, modeUi.vr);
check('desktop wall plaque shares VR wall and is desktop-only', modeUi.desk && modeUi.desk.tex && modeUi.desk.desktopOnly && !modeUi.desk.xrOnly && Math.abs(modeUi.desk.aspect - 560 / 1024) < 0.002 && Math.abs(modeUi.desk.pos[0] - 5.93) < 0.05 && Math.abs(modeUi.desk.pos[1] - 1.28) < 0.05 && Math.abs(modeUi.desk.pos[2] - 1.75) < 0.05, modeUi.desk);
check('old stories sign replaced by handlebar trophy', !modeUi.oldStories && modeUi.trophy && modeUi.trophy.type === 'drop-handlebars' && modeUi.trophy.bars === 2 && Math.abs(modeUi.trophy.pos[0] + 3.95) < 0.05 && Math.abs(modeUi.trophy.pos[1] - 2.12) < 0.05, { oldStories: modeUi.oldStories, trophy: modeUi.trophy });
check('floating VR help HUD removed', modeUi.noHud === true, { noHud: modeUi.noHud });
const texSel = await ev(() => {
  const { App, Game } = window.__emb;
  const sets = Game.deathTex.desktop && Game.deathTex.xr;
  const diff = sets && Game.deathTex.desktop.zombie !== Game.deathTex.xr.zombie && Game.deathTex.desktop.yetiLight !== Game.deathTex.xr.yetiLight;
  Game.death.state = 'alive'; App.xr.active = false; kill('zombie');
  const dTex = Game.death.tex === Game.deathTex.desktop.zombie;
  Game.death.state = 'alive'; App.xr.active = true; kill('zombie');
  const xTex = Game.death.tex === Game.deathTex.xr.zombie;
  Game.death.state = 'alive'; Game.death.t = 0; App.xr.active = false; resetWorld();
  return { sets: !!sets, diff, dTex, xTex };
});
log('death textures', texSel);
check('death prompt texture follows active mode', texSel.sets && texSel.diff && texSel.dTex && texSel.xTex, texSel);
// visual check of the authored hand meshes from a paused desktop view
await page.setViewportSize({ width: 960, height: 600 });
await ev(() => {
  const { App, M4 } = window.__emb;
  App.started = false; App.xr.active = false;
  App.rig.pos = [0, 0, 12]; App.rig.yaw = 0; App.rig.pitch = -0.12;
  stepDesktop(0.016);
  const v = App.view, eye = v.eye, f = v.fwd, rt = v.right, u = v.up;
  const put = (h, side) => {
    const p = [eye[0] + f[0] * 0.42 + rt[0] * side * 0.19 - u[0] * 0.2, eye[1] + f[1] * 0.42 + rt[1] * side * 0.19 - u[1] * 0.2, eye[2] + f[2] * 0.42 + rt[2] * side * 0.19 - u[2] * 0.2];
    h.xr = true; h.active = true;
    h.mat = M4.basis(rt[0], rt[1], rt[2], u[0], u[1], u[2], -f[0], -f[1], -f[2], p[0], p[1], p[2]);
    h.pos = p;
  };
  put(App.hands[0], -1); put(App.hands[1], 1);
  renderDesktop();
});
await shot('xr_hands.png');
// visual check of the articulated tracked-hand glove: open rest pose, then curled fingers + opposed thumb
await ev(() => {
  const { App, Game, M4, V } = window.__emb;
  const v = App.view, eye = v.eye, f = v.fwd, rt = v.right, u = v.up;
  const setupHand = (h, side) => {
    const p = [eye[0] + f[0] * 0.42 + rt[0] * side * 0.19 - u[0] * 0.2, eye[1] + f[1] * 0.42 + rt[1] * side * 0.19 - u[1] * 0.2, eye[2] + f[2] * 0.42 + rt[2] * side * 0.19 - u[2] * 0.2];
    h.xr = true; h.active = true; h.pos = p;
    const base = M4.basis(rt[0], rt[1], rt[2], u[0], u[1], u[2], -f[0], -f[1], -f[2], p[0], p[1], p[2]);
    h.jointMat = M4.mul(base, M4.rotZ(HAND_AVATAR_ROLL[h.id]));
  };
  setupHand(App.hands[0], -1); setupHand(App.hands[1], 1);
  const curlDirs = (rest) => {
    const fan = rest.dirs[0][0];
    return [V.norm([fan, -0.32, -1.0]), V.norm([fan * 0.7, -0.75, -0.65]), V.norm([fan * 0.4, -0.75, 0.35])];
  };
  const thumbDirs = (mirror) => [V.norm([-mirror * 0.62, 0.10, -0.78]), V.norm([-mirror * 0.72, -0.12, -0.68]), V.norm([-mirror * 0.45, -0.25, -0.85])];
  window.__setTrackedPose = (curl) => {
    for (const id of ['left', 'right']) {
      const rig = Game.handRigs[id], mirror = id === 'left' ? 1 : -1;
      for (const part of rig.parts) M4.identity(part.local);
      if (!curl) continue;
      const pose = (name, restD, dirs) => {
        const parts = name === 'thumb' ? rig.thumb : rig.fingers[name];
        for (let s = 0; s < 3; s++) {
          const cur = s === 0 ? restD.p[0] : handPointOn(parts[s - 1].local, restD.p[s]);
          handSegmentMatrix(parts[s].local, restD.dirs[s], dirs[s], restD.p[s], cur);
        }
      };
      for (const name of ['index', 'middle', 'ring', 'pinky']) {
        const restD = rig.rest.fingers[name]; pose(name, restD, curlDirs(restD));
      }
      pose('thumb', rig.rest.thumb, thumbDirs(mirror));
    }
  };
  window.__setTrackedPose(false); renderDesktop();
});
await shot('xr_handtracking_open.png');
await ev(() => { window.__setTrackedPose(true); renderDesktop(); });
await shot('xr_handtracking_curl.png');
await ev(() => {
  for (const h of App.hands) h.jointMat = null;
  delete window.__setTrackedPose;
});
// wall plaques: VR plaque absent on desktop; desktop plaque visible on desktop and hidden in VR
await ev(() => {
  const { App } = window.__emb;
  App.xr.active = false;
  App.rig.pos = [2.8, 0, 1.75]; App.rig.yaw = -PI / 2; App.rig.pitch = 0.24;
  stepDesktop(0.016);
  renderDesktop();
});
await shot('desktop_wall.png');
await ev(() => {
  const { App } = window.__emb;
  App.xr.active = false;
  App.rig.pos = [2.45, 0, 1.75]; App.rig.yaw = -PI / 2; App.rig.pitch = -0.06;
  stepDesktop(0.016);
  renderDesktop();
});
await shot('desktop_plaque.png');
await ev(() => { const { App } = window.__emb; App.xr.active = true; App.rig.pos = [2.8, 0, 1.75]; App.rig.yaw = -PI / 2; App.rig.pitch = 0.24; stepDesktop(0.016); renderDesktop(); });
await shot('xr_plaque.png');
await ev(() => { const { App } = window.__emb; App.xr.active = false; App.started = true; App.lastDesktopT = performance.now(); });
finish('xr', errors);
await browser.close();

// App bootstrap: player rig, desktop controls, WebXR session + controllers, rendering, UI.
const App = {
  started: false, keys: {}, mouseR: false, mouseL: false, dragging: false, sprint: false, lastFwdTap: 0, lastFwdKey: '', lastT: 0, lastDesktopT: 0, cross: null,
  hands: null, view: null, idle: false,
  xr: { active: false, session: null, refSpace: null, layer: null, yOff: 0, eyeCalibrated: true, last: 0, turnCd: 0 },
};
const _lp = new Float32Array(48), _lc = new Float32Array(36), _clear = [0, 0, 0, 1];

function boot() {
  const canvas = document.getElementById('c');
  App.canvas = canvas;
  let renderer;
  try { renderer = new Renderer(canvas); } catch (e) { showError(e.message || String(e)); return; }
  App.renderer = renderer;
  const sfx = new Sfx(); App.sfx = sfx;
  buildWorldMeshes(renderer);
  initGame(renderer, sfx);
  App.rig = { pos: L.spawn.slice(), yaw: L.spawnYaw, pitch: 0, y: 0 };
  App.rig.pos[1] = 0;
  const mkHand = (id) => ({
    id, active: false, held: null, hover: null, prevGrab: false, stickX: 0, stickY: 0, mat: M4.create(), jointMat: null, pos: [0, 0, 0], rayO: [0, 0, 0], rayD: [0, 0, -1], right: [1, 0, 0], up: [0, 1, 0],
    heldMode: null, grabBtn: null, tether: false, grabOff: [0, 0, 0], laserOn: false, laserIdle: 0, grabDist: 0, spin: 0, grabYaw: 0, joyX: 0, joyY: 0, flt: null,
    btnTrig: false, btnSq: false, prevTrig: false, prevSq: false, raise: 0, _seen: false, grace: 0, _stale: false,
    viewLock: false, viewBasis: null, viewP0: null, viewModel: null, tip: false, prevTip: false,
  });
  App.hands = [mkHand('left'), mkHand('right')];
  Game.hands = App.hands;
  Game.onRespawn = () => {
    App.rig.pos = L.spawn.slice(); App.rig.pos[1] = 0; App.rig.yaw = L.spawnYaw; App.rig.pitch = 0;
    App.keys = {}; App.mouseR = false; App.mouseL = false; App.sprint = false; App.lastFwdTap = 0; App.lastFwdKey = ''; App.xr.turnCd = 0.4;
    for (const h of App.hands) { h.flt = null; h.jointMat = null; h.laserOn = false; h.laserIdle = 0; h.joyX = 0; h.joyY = 0; h.btnTrig = false; h.btnSq = false; h.prevTrig = false; h.prevSq = false; h.tether = false; h.viewLock = false; h.viewBasis = null; h.viewP0 = null; h.viewModel = null; h.tip = false; h.prevTip = false; }
  };
  App.view = { eye: [0, 1.66, 3.2], fwd: [0, 0, -1], right: [1, 0, 0], up: [0, 1, 0] };

  // UI wiring
  const startEl = document.getElementById('start'), vrbtn = document.getElementById('vrbtn'), dot = document.getElementById('dot');
  App.ui = { startEl, vrbtn, dot };
  startEl.addEventListener('click', () => {
    if (App.started) return;
    beginPlay();
    lockPointer(canvas);
  });
  canvas.addEventListener('click', () => {
    if (!App.started || App.xr.active) return;
    if (document.pointerLockElement !== canvas) lockPointer(canvas);
  });
  document.addEventListener('pointerlockchange', () => { App.locked = document.pointerLockElement === canvas; });
  document.addEventListener('mousemove', (e) => {
    if (!App.started || App.xr.active) return;
    if (Game.death.state !== 'alive') return; // keep the death caption steady until respawn
    if (App.locked || App.dragging) {
      App.rig.yaw -= e.movementX * 0.0023; App.rig.pitch = clamp(App.rig.pitch - e.movementY * 0.0023, -1.35, 1.35);
    }
  });
  document.addEventListener('mousedown', (e) => {
    if (!App.started || App.xr.active) return;
    if (Game.death.state === 'dying') {
      // click to get back up once the death caption is up (no automatic respawn)
      if (e.target === canvas && (e.button === 0 || e.button === 2)) {
        if (Game.respawn() && !App.locked) lockPointer(canvas);
        e.preventDefault();
      }
      return;
    }
    if (Game.death.state !== 'alive' || e.target !== canvas) return;
    if (App.locked) {
      if (e.button === 2) { App.mouseR = true; e.preventDefault(); } // secondary = grab / carry
      else if (e.button === 0) App.mouseL = true;                    // primary = trigger (tip the kettle, activate things)
    } else if (e.button === 0 || e.button === 2) { App.dragging = true; lockPointer(canvas); }
  });
  document.addEventListener('contextmenu', (e) => { if (App.started) e.preventDefault(); });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    showError('the graphics context was lost. Reloading the lodge...');
    setTimeout(() => location.reload(), 800);
  });
  document.addEventListener('mouseup', (e) => {
    if (e.button === 2) App.mouseR = false;
    else if (e.button === 0) App.mouseL = false;
    if (e.buttons === 0) App.dragging = false;
  });
  // desktop mouse wheel pushes the carried item farther (up) or pulls it closer (down)
  window.addEventListener('wheel', (e) => {
    if (!App.started || App.xr.active) return;
    const hands = App.hands;
    const h = hands[1].held ? hands[1] : (hands[0].held ? hands[0] : null);
    if (!h) return;
    e.preventDefault();
    const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
    h.grabDist = clamp((h.grabDist === undefined ? 0.48 : h.grabDist) - px * 0.0015, TETHER_MIN, TETHER_MAX);
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (!App.started) return;
    const fwdKey = e.code === 'KeyW' || e.code === 'ArrowUp';
    if (fwdKey && !e.repeat && !App.keys[e.code]) {
      const now = performance.now();
      // double-tap forward starts a run; keep running while forward stays held
      if (App.lastFwdKey === e.code && now - App.lastFwdTap < 300) App.sprint = true;
      App.lastFwdKey = e.code; App.lastFwdTap = now;
    }
    App.keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) { e.preventDefault(); if (e.code === 'Space') App.keys.Space = true; }
  });
  window.addEventListener('keyup', (e) => {
    App.keys[e.code] = false;
    if ((e.code === 'KeyW' || e.code === 'ArrowUp') && !App.keys.KeyW && !App.keys.ArrowUp) App.sprint = false;
  });
  window.addEventListener('blur', () => { App.keys = {}; App.mouseR = false; App.mouseL = false; App.dragging = false; App.sprint = false; App.lastFwdTap = 0; App.lastFwdKey = ''; });
  window.addEventListener('resize', () => { if (!App.xr.active) resizeCanvas(); });
  resizeCanvas();
  setupXR(vrbtn);
  window.__emb = { App, Game, L, World, M4, V };
  App.lastT = 0; App.lastDesktopT = performance.now();
  requestAnimationFrame(desktopLoop);
}
function showError(msg) {
  const el = document.getElementById('err'); el.style.display = 'flex'; el.textContent = 'EMB could not open its doors:\n' + msg;
  document.getElementById('start').classList.add('hide');
}
function resizeCanvas() {
  const c = App.canvas, dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(2, Math.floor(window.innerWidth * dpr)), h = Math.max(2, Math.floor(window.innerHeight * dpr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
}
function buildWorldMeshes(renderer) {
  const m = buildWorld(renderer);
  App.meshes = m;
  App.signSprites = World.signs.map(s => ({ sign: s, model: M4.mul(M4.mul(M4.translation(s.pos[0], s.pos[1], s.pos[2]), M4.rotY(s.yaw)), M4.scaling(s.w, s.h, 1)) }));
}
function lockPointer(c) {
  try { const p = c.requestPointerLock && c.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
}
function beginPlay() {
  if (App.started) return;
  App.started = true;
  App.ui.startEl.classList.add('hide');
  try { startAudio(); } catch (e) { console.warn('audio init failed', e); }
  App.ui.dot.style.display = 'block'; App.cross = null; App.ui.dot.className = '';
  App.sprint = false; App.mouseR = false; App.mouseL = false;
}
function startAudio() {
  const sfx = App.sfx;
  try {
    sfx.init();
    if (!sfx.musicLoaded) { sfx.musicLoaded = true; sfx.loadMusic(RAVE_AUDIO_SRC); }
    if (sfx.ctx && sfx.ctx.state === 'suspended') { const p = sfx.ctx.resume(); if (p && p.catch) p.catch(() => { }); }
  } catch (e) { console.warn('audio unavailable', e); }
}

function setCrosshair(state) {
  if (App.cross === state) return;
  App.cross = state;
  if (App.ui && App.ui.dot) App.ui.dot.className = state === 'default' ? '' : state;
}
// ---------- desktop play ----------
function desktopLoop(t) {
  requestAnimationFrame(desktopLoop);
  if (App.xr.active || !App.started) return;
  const dt = clamp((t - App.lastDesktopT) / 1000, 0.0005, 0.05); App.lastDesktopT = t;
  if (!(dt > 0)) return;
  stepDesktop(dt);
  renderDesktop();
}
function stepDesktop(dt) {
  const rig = App.rig, K = App.keys, hands = App.hands;
  resizeCanvas();
  // look basis
  const cy = Math.cos(rig.yaw), sy = Math.sin(rig.yaw), cp = Math.cos(rig.pitch), sp = Math.sin(rig.pitch);
  const fwd = [-sy * cp, sp, -cy * cp], right = [cy, 0, -sy], up = [sy * sp, cp, cy * sp];
  // move
  const alive = Game.death.state === 'alive';
  if (!alive || !(K.KeyW || K.ArrowUp)) App.sprint = false;
  let mf = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0);
  let mr = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0);
  if (!alive) { mf = 0; mr = 0; }
  if (mf || mr) {
    const fl = Math.hypot(fwd[0], fwd[2]) || 1, fx = fwd[0] / fl, fz = fwd[2] / fl, l = Math.hypot(mf, mr);
    const speed = ((K.ShiftLeft || K.ShiftRight || App.sprint) ? 10.0 : 2.9) * dt / l;
    const mdx = (fx * mf + right[0] * mr) * speed, mdz = (fz * mf + right[2] * mr) * speed;
    const steps = Math.max(1, Math.ceil(Math.hypot(mdx, mdz) / 0.16));
    for (let i = 0; i < steps; i++) slideMove(rig.pos, mdx / steps, mdz / steps, 0.28);
  }
  rig.pos[1] = damp(rig.pos[1], floorYAt(rig.pos[0], rig.pos[2]), 11, dt);
  const eye = [rig.pos[0], rig.pos[1] + 1.66, rig.pos[2]];
  App.view = { eye, fwd, right, up };
  // desktop hands: secondary/right-click (or E/F/Q) grabs and carries; primary/left-click triggers (tips the kettle); hold SPACE to raise to your face
  for (let hi = 0; hi < 2; hi++) {
    const h = hands[hi]; h.active = true; h.xr = false; h.yaw = rig.yaw;
    h.rayO = eye; h.rayD = fwd;
    h.hover = alive ? Game.pick(h) : { obj: null, t: 4.3 };
    const grab = alive && (hi === 1 ? (App.mouseR || K.KeyE || K.KeyF) : K.KeyQ);
    if (grab && !h.prevGrab) Game.onTriggerDown(h);
    else if (!grab && h.prevGrab) Game.onTriggerUp(h);
    h.prevGrab = grab;
    h.tip = alive && App.mouseL;
    if (h.tip && !h.prevTip && hi === 1 && alive && !h.held) {
      const ho = h.hover && h.hover.obj, caps = Game.caps(ho);
      if (caps && caps.click) Game.clickAction(h, ho);
    }
    h.prevTip = h.tip;
    // pose from the post-edge state so raised/face offsets and grab anchors apply on the very same frame
    const raise = K.Space ? 1 : 0;
    h.raise = damp(h.raise || 0, raise, 14, dt);
    const rp = h.raise, side = hi === 0 ? -1 : 1;
    // hand/raise pose around the eye (held items use their ray anchor instead; this drives the SPACE raise target)
    const ro = h.held ? side * 0.06 : side * 0.27, rf = 0.5, ru = 0.2;
    const hx = lerp(eye[0] + fwd[0] * rf + right[0] * ro - up[0] * ru, eye[0] + fwd[0] * 0.10 - up[0] * 0.16, rp);
    const hy = lerp(eye[1] + fwd[1] * rf + right[1] * ro - up[1] * ru, eye[1] + fwd[1] * 0.10 - up[1] * 0.16, rp);
    const hz = lerp(eye[2] + fwd[2] * rf + right[2] * ro - up[2] * ru, eye[2] + fwd[2] * 0.10 - up[2] * 0.16, rp);
    h.pos = [hx, hy, hz];
    h.mat = M4.basis(right[0], right[1], right[2], up[0], up[1], up[2], -fwd[0], -fwd[1], -fwd[2], h.pos[0], h.pos[1], h.pos[2]);
    h.right = right; h.up = up;
  }
  // capability-aware crosshair: amber ring = can grab, cyan square = can click, wide white = both, neutral dot otherwise
  let cstate = alive ? 'default' : 'off';
  if (alive) {
    const o = hands[1].hover && hands[1].hover.obj;
    const caps = Game.caps(o);
    if (caps) {
      const rFree = !hands[1].held, lFree = !hands[0].held;
      const canGrab = caps.grab && (rFree || lFree);
      const canClick = caps.click && rFree;
      cstate = canGrab && canClick ? 'both' : canGrab ? 'grab' : canClick ? 'click' : 'default';
    }
  }
  setCrosshair(cstate);
  const ctx = { rigPos: rig.pos, rigYaw: rig.yaw, headPos: eye, headFwd: fwd, headRight: right, headUp: up, time: performance.now() / 1000 };
  Game.viewCtx = ctx;
  Game.update(dt, ctx);
}
function renderDesktop() {
  const R = App.renderer, gl = R.gl, c = App.canvas, rig = App.rig, v = App.view;
  resizeCanvas();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, c.width, c.height);
  const proj = M4.perspective(72 * PI / 180, c.width / c.height, 0.05, 260);
  const e = v.eye, r = v.right, u = v.up, f = v.fwd;
  let view = new Float32Array(16);
  view[0] = r[0]; view[1] = u[0]; view[2] = -f[0]; view[3] = 0;
  view[4] = r[1]; view[5] = u[1]; view[6] = -f[1]; view[7] = 0;
  view[8] = r[2]; view[9] = u[2]; view[10] = -f[2]; view[11] = 0;
  view[12] = -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]);
  view[13] = -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]);
  view[14] = (f[0] * e[0] + f[1] * e[1] + f[2] * e[2]);
  view[15] = 1;
  if (Game.shake > 0) {
    const s = Game.shake * 0.02, tt = Game.time;
    view[12] += Math.sin(tt * 61) * s; view[13] += Math.cos(tt * 53) * s;
  }
  const vp = M4.mul(proj, view);
  clearTarget(gl, null, c.width, c.height);
  renderEye(vp, e, r, u, f);
}

// ---------- WebXR ----------
async function setupXR(btn) {
  if (!navigator.xr) return;
  try {
    const ok = await navigator.xr.isSessionSupported('immersive-vr');
    if (!ok) return;
    App.xr.supported = true;
    btn.style.display = 'block';
    btn.addEventListener('click', enterVR);
  } catch (e) { /* no XR */ }
}
async function enterVR() {
  const xr = App.xr;
  if (xr.active || xr.pending) return;
  xr.pending = true;
  App.ui.vrbtn.textContent = 'Enter VR';
  beginPlay();
  startAudio();
  let session = null, layer = null, refSpace = null, yOff = 0;
  try {
    session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] });
    const gl = App.renderer.gl;
    await gl.makeXRCompatible();
    layer = new XRWebGLLayer(session, gl, { antialias: true, framebufferScaleFactor: 1.0 });
    session.updateRenderState({ baseLayer: layer });
    try { refSpace = await session.requestReferenceSpace('local-floor'); } catch (e) { refSpace = await session.requestReferenceSpace('local'); }
    xr.session = session; xr.layer = layer; xr.refSpace = refSpace; xr.yOff = 0; xr.eyeCalibrated = false; xr.active = true; xr.last = 0; xr.turnCd = 0; xr.turnLatch = false; xr.pending = false;
    // put down anything held on desktop before handing control to the controllers
    Game.releaseHands(false);
    for (const h of App.hands) { h.active = false; h.held = null; h.heldMode = null; h.grabBtn = null; h.tether = false; h.grabOff = [0, 0, 0]; h.prevGrab = false; h.grabInput = false; h.btnTrig = false; h.btnSq = false; h.prevTrig = false; h.prevSq = false; h.laserOn = false; h.laserIdle = 0; h.grabDist = 0; h.spin = 0; h.grabYaw = 0; h.joyX = 0; h.joyY = 0; h.stickX = 0; h.stickY = 0; h.raise = 0; h._seen = false; h.grace = 0; h._stale = false; h.flt = null; h.hover = null; h.viewLock = false; h.viewBasis = null; h.viewP0 = null; h.viewModel = null; h.tip = false; h.prevTip = false; }
    App.mouseR = false; App.mouseL = false; App.dragging = false; App.keys = {}; App.sprint = false; App.lastFwdTap = 0; App.lastFwdKey = '';
    if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
    App.ui.startEl.classList.add('hide');
    App.ui.dot.style.display = 'none'; App.ui.vrbtn.style.display = 'none';
    session.addEventListener('selectstart', (e) => { if (e.inputSource) e.inputSource._embSelect = true; });
    session.addEventListener('selectend', (e) => { if (e.inputSource) e.inputSource._embSelect = false; });
    session.addEventListener('end', () => {
      xr.active = false; xr.session = null; xr.layer = null; xr.refSpace = null; xr.yOff = 0; xr.eyeCalibrated = true;
      Game.releaseHands(false);
      for (const h of App.hands) { h.active = false; h.held = null; h.heldMode = null; h.grabBtn = null; h.tether = false; h.grabOff = [0, 0, 0]; h.prevGrab = false; h.grabInput = false; h.btnTrig = false; h.btnSq = false; h.prevTrig = false; h.prevSq = false; h.laserOn = false; h.laserIdle = 0; h.grabDist = 0; h.spin = 0; h.grabYaw = 0; h.joyX = 0; h.joyY = 0; h.stickX = 0; h.stickY = 0; h.raise = 0; h._seen = false; h.grace = 0; h._stale = false; h.flt = null; h.hover = null; h.viewLock = false; h.viewBasis = null; h.viewP0 = null; h.viewModel = null; h.tip = false; h.prevTip = false; }
      App.lastDesktopT = performance.now();
      App.ui.vrbtn.textContent = 'Enter VR'; App.ui.vrbtn.style.display = 'block';
      App.ui.dot.style.display = 'block';
      if (gl.bindFramebuffer) gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      resizeCanvas();
    });
    session.addEventListener('inputsourceschange', () => { xr.last = 0; });
    session.requestAnimationFrame(onXRFrame);
  } catch (e) {
    xr.pending = false;
    console.warn('XR session failed', e);
    if (session) { try { await session.end(); } catch (e2) { } }
    App.ui.vrbtn.textContent = 'VR unavailable';
  }
}
function rigMatrix() {
  const p = App.rig.pos;
  return M4.mul(M4.translation(p[0], p[1] + App.xr.yOff, p[2]), M4.rotY(App.rig.yaw));
}
// match the standing EMB teller eye line (hip .90 + torso .54 + head offset .24 = 1.68m); offsets are rigid, never scaled
function xrCalibrateEye(xr, poseMatrix) {
  if (xr.eyeCalibrated) return;
  xr.yOff = XR_TARGET_EYE_Y - poseMatrix[13];
  xr.eyeCalibrated = true;
}
function onXRFrame(t, frame) {
  const xr = App.xr;
  if (!xr.active || !xr.session) return;
  xr.session.requestAnimationFrame(onXRFrame);
  let pose = null;
  try { pose = frame.getViewerPose(xr.refSpace); } catch (e) { pose = null; }
  if (!pose) return;
  if (!xr.last) xr.last = t;
  const dt = clamp((t - xr.last) / 1000, 0.0005, 0.05); xr.last = t;
  if (!(dt > 0)) return;
  stepXR(frame, pose, dt);
  drawXR(pose);
}
function angleDelta(a, b) { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }
function yawPitchDir(yaw, pitch) { const cp = Math.cos(pitch); return [Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp]; }
// Adaptive low-pass ("one euro"-style) for jittery controller aim rays: strong smoothing while nearly still, light while sweeping.
function filterRay(h, rawO, rawD, dt) {
  const yaw = Math.atan2(rawD[0], -rawD[2]), pitch = Math.asin(clamp(rawD[1], -1, 1));
  let f = h.flt;
  if (!f) f = h.flt = { yaw, pitch, o: [rawO[0], rawO[1], rawO[2]], rawYaw: yaw, rawPitch: pitch, init: false };
  const dAng = Math.hypot(angleDelta(yaw, f.rawYaw), pitch - f.rawPitch);
  if (!f.init || dAng > 0.6) {
    // first sample, a tracking jump or an aim teleport: snap straight to the raw ray
    f.yaw = yaw; f.pitch = pitch; f.o[0] = rawO[0]; f.o[1] = rawO[1]; f.o[2] = rawO[2]; f.init = true;
  } else {
    const speed = dAng / Math.max(dt, 0.001);
    const fast = clamp((speed - 0.12) / 2.5, 0, 1);
    const aAng = 1 - Math.exp(-dt / lerp(0.15, 0.012, fast));
    f.yaw += angleDelta(yaw, f.yaw) * aAng; f.pitch = clamp(f.pitch + (pitch - f.pitch) * aAng, -1.5, 1.5);
    const aO = 1 - Math.exp(-dt / lerp(0.07, 0.01, fast));
    f.o[0] += (rawO[0] - f.o[0]) * aO; f.o[1] += (rawO[1] - f.o[1]) * aO; f.o[2] += (rawO[2] - f.o[2]) * aO;
  }
  f.rawYaw = yaw; f.rawPitch = pitch;
  return { o: [f.o[0], f.o[1], f.o[2]], d: yawPitchDir(f.yaw, f.pitch) };
}
function expoStick(v) {
  const a = Math.abs(v);
  if (a <= JOY_DEAD) return 0;
  return Math.sign(v) * Math.pow((a - JOY_DEAD) / (1 - JOY_DEAD), 1.5);
}
function aimHandMatrix(pos, rayD, upHint, fallbackUp, fallbackRight) {
  // point the hand's fingers (local -Z) along the aim ray; keep wrist roll from the grip/head up vector
  let upP = V.sub(upHint, V.scale(rayD, V.dot(upHint, rayD)));
  if (V.len(upP) < 0.08) upP = V.sub(fallbackUp, V.scale(rayD, V.dot(fallbackUp, rayD)));
  if (V.len(upP) < 0.08) upP = V.sub(fallbackRight, V.scale(rayD, V.dot(fallbackRight, rayD)));
  if (V.len(upP) < 0.08) upP = [0, 1, 0];
  const right = V.norm(V.cross(rayD, V.norm(upP)));
  const up = V.norm(V.cross(right, rayD));
  return M4.basis(right[0], right[1], right[2], up[0], up[1], up[2], -rayD[0], -rayD[1], -rayD[2], pos[0], pos[1], pos[2]);
}
// gloves are authored palm-down (back +Y, thumbs on X); roll the visible avatar to a thumbs-up grip without changing the carry frame
const HAND_AVATAR_ROLL = { left: PI / 2, right: -PI / 2 };
function handAvatarMatrix(h) {
  const roll = h && h.id === 'left' ? HAND_AVATAR_ROLL.left : HAND_AVATAR_ROLL.right;
  return M4.mul(h.mat, M4.rotZ(roll));
}
// tracked hands: joint poses drive both the glove roll and each articulated finger/thumb segment
function handStoreJoint(rig, i, m, off, rigM) {
  const x = m[off + 12], y = m[off + 13], z = m[off + 14], o = i * 3;
  rig.jointPos[o] = rigM[0] * x + rigM[4] * y + rigM[8] * z + rigM[12];
  rig.jointPos[o + 1] = rigM[1] * x + rigM[5] * y + rigM[9] * z + rigM[13];
  rig.jointPos[o + 2] = rigM[2] * x + rigM[6] * y + rigM[10] * z + rigM[14];
  rig.jointMask[i] = 1;
}
function handReadJoints(frame, hand, refSpace, rigM, rig) {
  const names = HAND_TRACK_JOINT_NAMES, n = names.length, spaces = rig.jointSpaces, mask = rig.jointMask;
  mask.fill(0);
  let all = true;
  for (let i = 0; i < n; i++) {
    let j = null;
    try { j = hand.get(names[i]); } catch (e) { j = null; }
    spaces[i] = j; if (!j) all = false;
  }
  let batchOk = false;
  if (all && typeof frame.fillPoses === 'function') {
    const buf = rig.jointBuf;
    try {
      const res = frame.fillPoses(spaces, refSpace, buf);
      if (res !== false) {
        let ok = true;
        for (let i = 0; i < n; i++) if (buf[i * 16 + 15] !== 1) { ok = false; break; }
        if (ok) {
          for (let i = 0; i < n; i++) handStoreJoint(rig, i, buf, i * 16, rigM);
          batchOk = true;
        }
      }
    } catch (e) { batchOk = false; }
  }
  if (!batchOk && typeof frame.getJointPose === 'function') {
    for (let i = 0; i < n; i++) {
      if (!spaces[i]) continue;
      try {
        const p = frame.getJointPose(spaces[i], refSpace);
        if (p && p.transform && p.transform.matrix) handStoreJoint(rig, i, p.transform.matrix, 0, rigM);
      } catch (e) { }
    }
  }
  for (let i = 0; i < n; i++) if (mask[i]) return true;
  return false;
}
function handJointPos(rig, name) {
  const i = HAND_JOINT_INDEX[name];
  if (i === undefined || !rig.jointMask[i]) return null;
  return [rig.jointPos[i * 3], rig.jointPos[i * 3 + 1], rig.jointPos[i * 3 + 2]];
}
function handSegmentMatrix(out, restDir, targetDir, restPivot, curPivot) {
  const ax = restDir[0], ay = restDir[1], az = restDir[2], bx = targetDir[0], by = targetDir[1], bz = targetDir[2];
  const d = clamp(ax * bx + ay * by + az * bz, -1, 1);
  let qx = 0, qy = 0, qz = 0, qw = 1;
  if (d < 0.999999) {
    let cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    let l = Math.hypot(cx, cy, cz);
    if (l < 1e-6) {
      if (Math.abs(ax) < 0.8) { cx = 0; cy = az; cz = -ay; } else { cx = -az; cy = 0; cz = ax; }
      l = Math.hypot(cx, cy, cz) || 1;
      qx = cx / l; qy = cy / l; qz = cz / l; qw = 0;
    } else {
      const ang = Math.atan2(l, d), s = Math.sin(ang / 2) / l;
      qx = cx * s; qy = cy * s; qz = cz * s; qw = Math.cos(ang / 2);
    }
  }
  const xx = qx * qx, yy = qy * qy, zz = qz * qz, xy = qx * qy, xz = qx * qz, yz = qy * qz, wx = qw * qx, wy = qw * qy, wz = qw * qz;
  const r00 = 1 - 2 * (yy + zz), r10 = 2 * (xy + wz), r20 = 2 * (xz - wy);
  const r01 = 2 * (xy - wz), r11 = 1 - 2 * (xx + zz), r21 = 2 * (yz + wx);
  const r02 = 2 * (xz + wy), r12 = 2 * (yz - wx), r22 = 1 - 2 * (xx + yy);
  out[0] = r00; out[1] = r10; out[2] = r20; out[3] = 0;
  out[4] = r01; out[5] = r11; out[6] = r21; out[7] = 0;
  out[8] = r02; out[9] = r12; out[10] = r22; out[11] = 0;
  out[12] = curPivot[0] - (r00 * restPivot[0] + r01 * restPivot[1] + r02 * restPivot[2]);
  out[13] = curPivot[1] - (r10 * restPivot[0] + r11 * restPivot[1] + r12 * restPivot[2]);
  out[14] = curPivot[2] - (r20 * restPivot[0] + r21 * restPivot[1] + r22 * restPivot[2]);
  out[15] = 1;
}
function handPointOn(m, p) {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
}
function handRetargetDigit(rig, name, jointMat) {
  const names = HAND_DIGIT_JOINT_NAMES[name], parts = name === 'thumb' ? rig.thumb : rig.fingers[name];
  const rest = name === 'thumb' ? rig.rest.thumb : rig.rest.fingers[name];
  const pts = [];
  for (const n of names) {
    const p = handJointPos(rig, n);
    if (!p) { for (const part of parts) M4.identity(part.local); return; }
    pts.push(p);
  }
  const dirs = [];
  for (let s = 0; s < 3; s++) {
    const d = V.sub(pts[s + 1], pts[s]), len = V.len(d);
    if (len < 0.004) { for (const part of parts) M4.identity(part.local); return; }
    const u = V.scale(d, 1 / len);
    dirs.push([
      u[0] * jointMat[0] + u[1] * jointMat[1] + u[2] * jointMat[2],
      u[0] * jointMat[4] + u[1] * jointMat[5] + u[2] * jointMat[6],
      u[0] * jointMat[8] + u[1] * jointMat[9] + u[2] * jointMat[10],
    ]);
  }
  for (let s = 0; s < 3; s++) {
    const part = parts[s], curPivot = s === 0 ? rest.p[0] : handPointOn(parts[s - 1].local, rest.p[s]);
    handSegmentMatrix(part.local, rest.dirs[s], dirs[s], rest.p[s], curPivot);
  }
}
function handTrackingPose(frame, src, refSpace, rigM, origin, id) {
  const hand = src && src.hand, rig = Game.handRigs && Game.handRigs[id];
  if (!hand || !rig || !frame || (typeof frame.fillPoses !== 'function' && typeof frame.getJointPose !== 'function') || typeof hand.get !== 'function') return null;
  if (!handReadJoints(frame, hand, refSpace, rigM, rig)) return null;
  const wrist = handJointPos(rig, 'wrist'), mid = handJointPos(rig, 'middle-finger-phalanx-proximal');
  const index = handJointPos(rig, 'index-finger-phalanx-proximal'), pinky = handJointPos(rig, 'pinky-finger-phalanx-proximal');
  if (!wrist || !mid || !index || !pinky) return null;
  let fwd = V.sub(mid, wrist);
  if (V.len(fwd) < 0.02) return null;
  fwd = V.norm(fwd);
  let thumbSide = V.sub(index, pinky);
  thumbSide = V.sub(thumbSide, V.scale(fwd, V.dot(thumbSide, fwd)));
  if (V.len(thumbSide) < 0.015) return null;
  thumbSide = V.norm(thumbSide);
  const x = id === 'left' ? thumbSide : V.scale(thumbSide, -1);
  const z = V.scale(fwd, -1), y = V.norm(V.cross(z, x));
  const mat = M4.basis(x[0], x[1], x[2], y[0], y[1], y[2], z[0], z[1], z[2], origin[0], origin[1], origin[2]);
  for (const name of ['index', 'middle', 'ring', 'pinky', 'thumb']) handRetargetDigit(rig, name, mat);
  return mat;
}
// XR movement substep: try slideMove first, then gently deflect around a blocking circle/box instead of dead-stopping
function xrMoveStep(p, dx, dz, r) {
  const ox = p[0], oz = p[2], want = Math.hypot(dx, dz);
  if (!want) return;
  slideMove(p, dx, dz, r);
  const sx = p[0], sz = p[2];
  if (Math.hypot(sx - ox, sz - oz) >= want * 0.35) return;
  const base = Math.atan2(dz, dx);
  for (const ang of [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, PI / 2, -PI / 2]) {
    const q = [ox + Math.cos(base + ang) * want, 0, oz + Math.sin(base + ang) * want];
    clampToWorld(q);
    if (!collideHits(q[0], q[2], r)) { p[0] = q[0]; p[2] = q[2]; return; }
  }
  p[0] = sx; p[2] = sz;
}
function stepXR(frame, pose, dt) {
  const xr = App.xr, rig = App.rig, hands = App.hands, alive = Game.death.state === 'alive';
  xrCalibrateEye(xr, pose.transform.matrix);
  const rigM = rigMatrix();
  const vw = M4.mul(rigM, pose.transform.matrix);
  const head = M4.pos(vw), headFwd = V.norm(M4.dir(vw, [0, 0, -1])), headRight = V.norm(M4.dir(vw, [1, 0, 0])), headUp = V.norm(M4.dir(vw, [0, 1, 0]));
  for (const h of hands) h._seen = false;
  const sources = xr.session.inputSources || [];
  for (const src of sources) {
    if (!src.targetRaySpace) continue;
    let tp = null, gp = null;
    try { tp = frame.getPose(src.targetRaySpace, xr.refSpace); } catch (e) { tp = null; }
    if (src.gripSpace) { try { gp = frame.getPose(src.gripSpace, xr.refSpace); } catch (e) { gp = null; } }
    if (!tp) continue;
    let slot = src.handedness === 'left' ? 0 : src.handedness === 'right' ? 1 : (hands[0].active ? 1 : 0);
    const h = hands[slot];
    h.active = true; h.xr = true; h.yaw = rig.yaw; h._seen = true; h.grace = 0;
    const rayM = M4.mul(rigM, tp.transform.matrix);
    const rawO = M4.pos(rayM), rawD = V.norm(M4.dir(rayM, [0, 0, -1]));
    const flt = filterRay(h, rawO, rawD, dt);
    h.rayO = flt.o; h.rayD = flt.d;
    if (gp) {
      const gm = M4.mul(rigM, gp.transform.matrix);
      h.pos = M4.pos(gm);
      h.mat = aimHandMatrix(h.pos, h.rayD, V.norm(M4.dir(gm, [0, 1, 0])), headUp, headRight);
    } else {
      // no grip pose (hand tracking / simple pointer): centre a hand on the aim ray and point it forward
      const d = h.rayD;
      h.pos = [h.rayO[0] + d[0] * 0.08, h.rayO[1] + d[1] * 0.08, h.rayO[2] + d[2] * 0.08];
      h.mat = aimHandMatrix(h.pos, d, headUp, headUp, headRight);
    }
    const jointMat = handTrackingPose(frame, src, xr.refSpace, rigM, h.pos, h.id);
    if (jointMat) h.jointMat = jointMat; else if (!src.hand) h.jointMat = null;
    h.right = V.norm(M4.dir(h.mat, [1, 0, 0])); h.up = V.norm(M4.dir(h.mat, [0, 1, 0]));
    const pad = src.gamepad;
    let trig = false, sq = false, sx = 0, sy = 0;
    if (pad) {
      const b = pad.buttons || [];
      trig = !!(b[0] && (b[0].pressed || b[0].value > 0.55));
      sq = !!(b[1] && (b[1].pressed || b[1].value > 0.55));
      const ax = pad.axes || [];
      if (ax.length >= 4) { sx = ax[2] || 0; sy = ax[3] || 0; } else { sx = ax[0] || 0; sy = ax[1] || 0; }
    } else {
      // sources without a gamepad (hand tracking, simple pointers) map select/pinch to both secondary grab and primary trigger
      trig = !!src._embSelect; sq = !!src._embSelect;
    }
    h.btnTrig = trig; h.btnSq = sq; h.stickX = sx; h.stickY = sy;
  }
  for (const h of hands) {
    if (!h._seen) {
      // brief pose dropouts hold the last good pose/ray; only a real loss (0.22 s) drops what's held
      if (h.active) {
        h.grace = (h.grace || 0) + dt;
        if (h.grace > 0.22) { if (h.held) Game.releaseHeld(h); h.active = false; h.grace = 0; h._stale = false; }
        else h._stale = true;
      }
      if (!h.active) { h.prevGrab = false; h.grabInput = false; h.btnTrig = false; h.btnSq = false; h.prevTrig = false; h.prevSq = false; h.laserOn = false; h.stickX = 0; h.stickY = 0; h.flt = null; h.hover = { obj: null, t: 4.3 }; h.tip = false; h.prevTip = false; continue; }
    } else { h.grace = 0; h._stale = false; }
    if (h._stale) {
      // tracking glitch: keep the frozen filtered ray and hold state; ignore sticks/buttons this frame
      h.stickX = 0; h.stickY = 0; h.tip = false;
      h.hover = alive ? Game.pick(h) : { obj: null, t: 4.3 };
      continue;
    }
    h.hover = alive ? Game.pick(h) : { obj: null, t: 4.3 };
    if (!alive) {
      h.laserOn = false; h.laserIdle = 0; h.stickX = 0; h.stickY = 0; h.tip = false;
      if (Game.death.state === 'dying' && ((h.btnTrig && !h.prevTrig) || (h.btnSq && !h.prevSq))) Game.respawn();
      h.prevTrig = h.btnTrig; h.prevSq = h.btnSq;
      continue;
    }
    const trigEdge = h.btnTrig && !h.prevTrig;
    const sqEdge = h.btnSq && !h.prevSq, sqUp = !h.btnSq && h.prevSq;
    h.tip = h.btnTrig; // primary trigger = trigger actions (tip the kettle while carrying it)
    if (h.held && h.heldMode === 'laser') {
      // tethered on the beam (held by squeeze): squeeze release drops; trigger stays free to tip; stick push/pull = farther/closer, left/right = spin
      h.laserOn = true; h.laserIdle = 0;
      if (sqUp) Game.releaseHeld(h);
      else {
        h.joyX = damp(h.joyX || 0, expoStick(h.stickX), 14, dt);
        h.joyY = damp(h.joyY || 0, expoStick(h.stickY), 14, dt);
        h.grabDist = clamp(h.grabDist - h.joyY * TETHER_SPEED * dt, TETHER_MIN, TETHER_MAX);
        h.spin = (h.spin || 0) - h.joyX * SPIN_SPEED * dt;
      }
      h.stickX = 0; h.stickY = 0; // this controller's stick drives the tether, not walking / snap-turn
    } else if (h.held && h.heldMode === 'hand') {
      // squeezed in the hand: release squeeze to drop; trigger stays free; sticks stay free for walking / snap-turn
      h.laserOn = false;
      if (sqUp) Game.releaseHeld(h);
    } else {
      // empty hand: squeeze grabs close objects by hand; with the laser active it can tether-grab the aimed object. trigger activates/clicks and aims the beam.
      if (sqEdge) {
        if (!Game.tryGrabHand(h) && h.laserOn) {
          const o = h.hover && h.hover.obj, caps = o ? Game.caps(o) : null;
          if (caps && caps.grab) Game.grabObject(h, o, 'laser', 'squeeze', h.hover.t);
        }
      }
      if (trigEdge) {
        const o = h.hover && h.hover.obj, caps = o ? Game.caps(o) : null;
        if (h.laserOn && !caps) { h.laserOn = false; h.laserIdle = 0; }
        else {
          h.laserOn = true; h.laserIdle = 0;
          if (caps && caps.click) Game.clickAction(h, o);
        }
      }
      if (!h.held && h.laserOn) {
        // the beam stays on for 5 s, and indefinitely while it rests on an interactable target
        const ho = h.hover && h.hover.obj, caps = ho ? Game.caps(ho) : null;
        if (caps) h.laserIdle = 0;
        else if ((h.laserIdle += dt) >= LASER_IDLE) { h.laserOn = false; h.laserIdle = 0; }
      }
    }
    h.prevTrig = h.btnTrig; h.prevSq = h.btnSq;
    h.prevGrab = h.btnSq; h.grabInput = h.prevGrab;
  }
  // movement: left stick walks, right stick snap-turns (single right-handed controller walks with its stick).
  // while either hand holds something, the right stick joins movement instead of turning; any free stick walks in 4 directions.
  const oldRigX = rig.pos[0], oldRigY = rig.pos[1], oldRigZ = rig.pos[2];
  let mx = 0, my = 0, tx = 0;
  const lh = hands[0], rh = hands[1];
  const holding = (lh.active && !!lh.held) || (rh.active && !!rh.held);
  if (lh.active) { mx = lh.stickX; my = lh.stickY; }
  if (rh.active) {
    if (!lh.active) { mx = rh.stickX; my = rh.stickY; }
    else if (holding) { mx += rh.stickX; my += rh.stickY; tx = 0; }
    else tx = rh.stickX;
  }
  const dz = 0.18;
  if (Math.abs(mx) < dz) mx = 0; if (Math.abs(my) < dz) my = 0; if (Math.abs(tx) < 0.6) tx = 0;
  if (alive && (mx || my)) {
    const fl = Math.hypot(headFwd[0], headFwd[2]) || 1, fx = headFwd[0] / fl, fz = headFwd[2] / fl;
    const rx = -fz, rz = fx, sp = XR_WALK_SPEED * dt;
    let dx = (fx * -my + rx * mx) * sp, dzm = (fz * -my + rz * mx) * sp;
    const ml = Math.hypot(dx, dzm); if (ml > sp) { dx *= sp / ml; dzm *= sp / ml; }
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dzm) / 0.16));
    for (let i = 0; i < steps; i++) xrMoveStep(rig.pos, dx / steps, dzm / steps, 0.28);
  }
  rig.pos[1] = damp(rig.pos[1], floorYAt(rig.pos[0], rig.pos[2]), 10, dt);
  // hand/ray world transforms were solved before rig movement: translate them with the actual rig delta for this frame
  const mdx = rig.pos[0] - oldRigX, mdy = rig.pos[1] - oldRigY, mdz = rig.pos[2] - oldRigZ;
  if (mdx || mdy || mdz) {
    head[0] += mdx; head[1] += mdy; head[2] += mdz;
    for (const h of hands) {
      if (!h.active) continue;
      h.rayO[0] += mdx; h.rayO[1] += mdy; h.rayO[2] += mdz;
      h.pos[0] += mdx; h.pos[1] += mdy; h.pos[2] += mdz;
      h.mat[12] += mdx; h.mat[13] += mdy; h.mat[14] += mdz;
      if (h.jointMat) { h.jointMat[12] += mdx; h.jointMat[13] += mdy; h.jointMat[14] += mdz; }
      if (h.flt) { h.flt.o[0] += mdx; h.flt.o[1] += mdy; h.flt.o[2] += mdz; }
    }
  }
  // snap turn about the head (latched: stick must return to centre before the next snap)
  xr.turnCd -= dt;
  if (Math.abs(tx) < 0.3) xr.turnLatch = false;
  if (alive && tx && !xr.turnLatch && xr.turnCd <= 0) {
    const delta = tx > 0 ? -PI / 4 : PI / 4;
    const dx = head[0] - rig.pos[0], dzz = head[2] - rig.pos[2];
    const c = Math.cos(delta), s = Math.sin(delta);
    const nx = c * dx + s * dzz, nz = -s * dx + c * dzz;
    const oldYaw = rig.yaw, ox = rig.pos[0], oz = rig.pos[2];
    rig.yaw += delta; rig.pos[0] = head[0] - nx; rig.pos[2] = head[2] - nz;
    clampToWorld(rig.pos);
    // rotating the play-space origin can push it into a collider: cancel the snap rather than teleport
    if (collideHits(rig.pos[0], rig.pos[2], 0.25)) { rig.yaw = oldYaw; rig.pos[0] = ox; rig.pos[2] = oz; }
    else {
      xr.turnLatch = true;
      // keep filtered rays, tethers and hand transforms aligned with the turned world for this frame
      const c2 = Math.cos(delta), s2 = Math.sin(delta);
      const rotP = (p) => { const px = p[0] - head[0], pz = p[2] - head[2]; return [head[0] + c2 * px + s2 * pz, p[1], head[2] - s2 * px + c2 * pz]; };
      const rotD = (d) => [c2 * d[0] + s2 * d[2], d[1], -s2 * d[0] + c2 * d[2]];
      const Rrot = M4.mul(M4.mul(M4.translation(head[0], head[1], head[2]), M4.rotY(delta)), M4.translation(-head[0], -head[1], -head[2]));
      for (const h of hands) {
        if (!h.active) continue;
        h.rayO = rotP(h.rayO); h.rayD = rotD(h.rayD); h.flt = null;
        if (h.mat) { h.mat = M4.mul(Rrot, h.mat); if (h.jointMat) h.jointMat = M4.mul(Rrot, h.jointMat); h.pos = M4.pos(h.mat); h.right = V.norm(M4.dir(h.mat, [1, 0, 0])); h.up = V.norm(M4.dir(h.mat, [0, 1, 0])); }
      }
    }
    xr.turnCd = 0.2;
  }
  if (alive) for (const h of hands) if (h.active) h.hover = Game.pick(h);
  const ctx = { rigPos: rig.pos, rigYaw: rig.yaw, headPos: head, headFwd, headRight, headUp, time: performance.now() / 1000 };
  Game.viewCtx = ctx;
  Game.update(dt, ctx);
}
function drawXR(pose) {
  const R = App.renderer, gl = R.gl, xr = App.xr, rig = App.rig, layer = xr.layer;
  const fb = layer.framebuffer;
  // clear the XR layer's framebuffer and keep it bound for every eye
  clearTarget(gl, fb, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  const rigM = rigMatrix(), rigInv = M4.invert(rigM);
  for (const view of pose.views) {
    const vp = layer.getViewport(view);
    gl.viewport(vp.x, vp.y, vp.width, vp.height);
    gl.enable(gl.DEPTH_TEST);
    // camera world pose = rigM * headPose, so world->view = headPose^-1 * rigM^-1
    const viewM = M4.invert(view.transform.matrix);
    const cam = M4.mul(viewM, rigInv);
    const viewProj = M4.mul(view.projectionMatrix, cam);
    const eye = M4.pos(M4.mul(rigM, view.transform.matrix));
    const camRight = [cam[0], cam[4], cam[8]], camUp = [cam[1], cam[5], cam[9]];
    const camFwd = [-cam[2], -cam[6], -cam[10]];
    renderEye(viewProj, eye, camRight, camUp, camFwd);
  }
}
function clearTarget(gl, fb, w, h) {
  const f = Game.env.fogColor;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.disable(gl.SCISSOR_TEST);
  gl.viewport(0, 0, w, h);
  gl.depthMask(true);
  gl.clearColor(f[0], f[1], f[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}

// ---------- shared per-eye rendering ----------
function renderEye(viewProj, eye, camRight, camUp, camFwd) {
  const R = App.renderer, gl = R.gl, env = Game.env, t = Game.time, M = App.meshes;
  const main = R.use(R.main);
  R.set('uViewProj', viewProj); R.set('uCamPos', eye);
  R.set('uAmbSky', env.ambSky); R.set('uAmbGround', env.ambGround); R.set('uSunDir', env.sunDir); R.set('uSunCol', env.sunCol);
  R.set('uCaveAmbSky', ENV.cave.ambSky); R.set('uCaveAmbGround', ENV.cave.ambGround);
  R.set('uCaveFogColor', ENV.cave.fogColor); R.set('uCaveFogParams', ENV.cave.fog);
  const Ls = Game.lightsOut || [];
  for (let i = 0; i < Ls.length && i < 12; i++) {
    _lp[i * 4] = Ls[i].p[0]; _lp[i * 4 + 1] = Ls[i].p[1]; _lp[i * 4 + 2] = Ls[i].p[2]; _lp[i * 4 + 3] = Ls[i].r;
    _lc[i * 3] = Ls[i].c[0]; _lc[i * 3 + 1] = Ls[i].c[1]; _lc[i * 3 + 2] = Ls[i].c[2];
  }
  R.set('uLightPos', _lp); R.set('uLightCol', _lc); R.set('uNumLights', Math.min(12, Ls.length));
  const spot = Game.getSpot(), son = env.spotOn;
  R.set('uSpotPos', son ? spot.pos : [0, -80, 0]); R.set('uSpotDir', son ? spot.dir : [0, 1, 0]);
  R.set('uSpotCol', son ? [2.9, 2.55, 2.0] : [0, 0, 0]); R.set('uSpotParams', [0.962, 0.902, 17]);
  R.set('uFogColor', env.fogColor); R.set('uFogParams', env.fog);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
  // static world
  R.drawMesh(M.world, M4_IDENTITY);
  // animated story tellers (body, head, two arms; lower legs share the root transform)
  for (const tl of World.tellers) {
    const pm = tl.mats, pt = tl.parts;
    if (pt.lower) R.drawMesh(pt.lower, pm.lower);
    if (pt.torso) R.drawMesh(pt.torso, pm.torso);
    if (pt.head) R.drawMesh(pt.head, pm.head);
    if (pt.armL) R.drawMesh(pt.armL, pm.armL);
    if (pt.armR) R.drawMesh(pt.armR, pm.armR);
  }
  // lone rave dancer + green floor puddle
  if (World.dancer) {
    const dn = World.dancer, pm = dn.mats, pt = dn.parts;
    if (dn.puddle > 0.02 && Game.dancerPuddleMesh) {
      const pmud = M4.mul(M4.mul(M4.translation(dn.puddlePos[0], dn.puddlePos[1], dn.puddlePos[2]), M4.rotY(dn.yaw + 0.35)), M4.scaling(dn.puddle, 1, dn.puddle));
      R.drawMesh(Game.dancerPuddleMesh, pmud, { emissive: [0.10 * dn.puddle, 0.17 * dn.puddle, 0.03 * dn.puddle] });
    }
    if (pt.lower) R.drawMesh(pt.lower, pm.lower);
    if (pt.torso) R.drawMesh(pt.torso, pm.torso, { emissive: [0.14, 0.13, 0.115] });
    if (pt.head) R.drawMesh(pt.head, pm.head);
    if (pt.armL) R.drawMesh(pt.armL, pm.armL);
    if (pt.armR) R.drawMesh(pt.armR, pm.armR);
  }
  R.drawMesh(M.glow, M4_IDENTITY, { unlit: true });
  // dynamic warm glow (igloo candles + stove firebox)
  const fl = fireFlicker();
  R.drawMesh(M.warm, M4_IDENTITY, { unlit: true, tint: [fl * 1.15, 0.5 * fl + 0.08, 0.2 * fl] });
  // rave
  const beat = raveBeat();
  const rp = 0.4 + 1.25 * beat.pulse;
  R.drawMesh(M.rings, M4_IDENTITY, { unlit: true, tint: [beat.col[0] * rp, beat.col[1] * rp, beat.col[2] * rp] });
  const tp = 0.35 + 1.1 * beat.pulse;
  R.drawMesh(M.tiles, M4_IDENTITY, { unlit: true, tint: [lerp(0.2, beat.col[0], 0.75) * tp, lerp(0.25, beat.col[1], 0.75) * tp, lerp(0.45, beat.col[2], 0.75) * tp] });
  const dm = M4.mul(M4.mul(M4.translation(L.fuselage.x, 4.55, 26.2), M4.rotY(t * 0.85)), M4.rotX(0.28));
  R.drawMesh(M.disco, dm, { emissive: [0.35 + 0.5 * beat.pulse, 0.3 + 0.4 * beat.pulse, 0.5 + 0.5 * beat.pulse] });
  // dynamic object meshes
  for (const o of Game.objs) {
    if (!o.active) continue;
    if (o.kind === 'gem') {
      const s = 0.45 + 0.25 * Math.sin(t * 3.3) + (Game.gem.placed ? 0.5 + 0.4 * Math.sin(t * 6) : 0);
      R.drawMesh(o.mesh, o.model, { emissive: [s, s * 0.4, s * 0.95] });
    } else R.drawMesh(o.mesh, o.model);
  }
  const co = Game.cupObj;
  if (Game.cup.fill > 0.012) {
    const cm = M4.mul(co.model, M4.translation(0, 0.022 + Game.cup.fill * 0.075, 0));
    R.drawMesh(Game.coffeeMesh, cm);
  }
  // yeti
  const Y = Game.yeti;
  R.drawMesh(Game.yetiMesh, Y.model);
  R.drawMesh(Game.yetiEyesMesh, Y.model, { unlit: true, tint: [Y.eyeTint[0] * Y.eyeAmt * 1.6, Y.eyeTint[1] * Y.eyeAmt * 1.6, Y.eyeTint[2] * Y.eyeAmt * 1.6] });
  // zombie
  const Z = Game.zombie;
  if (Z.pos) {
    let zm = M4.mul(M4.translation(Z.pos[0], Z.pos[1] + Z.bob, Z.pos[2]), M4.rotY(Z.yaw || 0));
    zm = M4.mul(zm, M4.rotX(-(Z.lean || 0.16))); zm = M4.mul(zm, M4.rotZ(Z.sway || 0));
    R.drawMesh(Game.zombieMesh, zm);
  }
  // XR hand avatars: articulated tracked hands, or the one-piece thumbs-up glove for controllers/fallback
  for (const h of Game.hands) {
    if (!h.xr || !h.active) continue;
    const rig = Game.handRigs && Game.handRigs[h.id];
    if (h.jointMat && rig) {
      R.drawMesh(rig.body, h.jointMat, { emissive: XR_HAND_EMISSIVE });
      for (const part of rig.parts) R.drawMesh(part.mesh, M4.mul(h.jointMat, part.local), { emissive: XR_HAND_EMISSIVE });
      continue;
    }
    const hm = Game.handMeshes && Game.handMeshes[h.id];
    if (!hm) continue;
    R.drawMesh(hm, h.jointMat || handAvatarMatrix(h), { emissive: XR_HAND_EMISSIVE });
  }
  // XR lasers + reticles only; desktop just uses the DOM crosshair dot
  const alive = Game.death.state === 'alive';
  if (alive) {
    for (const h of Game.hands) {
      if (!h.xr || !h.active) continue;
      const laserHeld = !!(h.held && h.heldMode === 'laser');
      if (h.held && !laserHeld) continue; // squeezed in the hand: no beam
      if (!h.held && !h.laserOn) continue; // trigger not holding the laser on
      let end, rs = 0.02, fade = 1, caps = null;
      if (laserHeld) {
        const c = h.held.c || V.add(h.rayO, V.scale(h.rayD, h.grabDist));
        end = [c[0], c[1], c[2]];
        rs = 0.045;
      } else {
        const ho = h.hover && h.hover.obj;
        caps = ho ? Game.caps(ho) : null;
        const clickOnly = caps && caps.click && !caps.grab, both = caps && caps.click && caps.grab;
        if (caps) rs = clickOnly ? 0.036 : (both ? 0.05 : 0.045);
        const tHit = caps ? Math.min(LASER_RANGE, h.hover.t + (ho.pickR || 0.2)) : LASER_RANGE;
        end = V.add(h.rayO, V.scale(h.rayD, tHit));
        if (!caps) fade = clamp(1 - (h.laserIdle - (LASER_IDLE - 0.35)) / 0.35, 0, 1); // dims out over the last ~0.3 s
      }
      const col = xrLaserColor(laserHeld, caps);
      const d = V.sub(end, h.rayO), len = V.len(d);
      if (len > 0.02 && fade > 0.01) {
        const mid = V.scale(V.add(h.rayO, end), 0.5);
        const lm = M4.mul(M4.mul(M4.translation(mid[0], mid[1], mid[2]), M4.alignY(d)), M4.scaling(0.006, len, 0.006));
        R.drawMesh(Game.unitBox, lm, { unlit: true, tint: col.map(v => v * 0.78 * fade) });
      }
      R.drawMesh(Game.unitSphere, M4.mul(M4.translation(end[0], end[1], end[2]), M4.scaling(rs, rs, rs)), { unlit: true, tint: col.map(v => v * fade) });
    }
  }
  // flashlight lens glow
  if (Game.env.spotOn) {
    const lp = M4.point(Game.flashObj.model, FL_LENS);
    R.drawMesh(Game.unitSphere, M4.mul(M4.translation(lp[0], lp[1], lp[2]), M4.scaling(0.042, 0.042, 0.042)), { unlit: true, tint: [1.4, 1.3, 1.05] });
  }
  // sprites
  R.use(R.sprite); R.set('uViewProj', viewProj);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  for (const sp of App.signSprites) {
    const s = sp.sign; if (!s.tex) continue;
    if (s.xrOnly && !App.xr.active) continue;
    if (s.desktopOnly && App.xr.active) continue;
    const dx = s.pos[0] - eye[0], dz = s.pos[2] - eye[2];
    if (dx * dx + dz * dz > 4900) continue;
    R.drawSprite(s.tex, sp.model, 1);
  }
  const dr = Game.iglooDream;
  if (dr && dr.visible && dr.alpha > 0.02 && dr.tex) {
    R.drawSprite(dr.tex, dreamBillboard(dr, camRight, camUp, camFwd), dr.alpha);
  }
  for (const tl of World.tellers) {
    if (tl.alphaDraw > 0.02 && tl.tex) R.drawSprite(tl.tex, tl.model, tl.alphaDraw);
  }
  if (World.dancer && Game.nicheTex) {
    const dn = World.dancer, dx = dn.pos[0] - eye[0], dz = dn.pos[2] - eye[2];
    if (dx * dx + dz * dz < 4900) {
      R.drawSprite(Game.nicheTex, dn.labelFront, 1);
      R.drawSprite(Game.nicheTex, dn.labelBack, 1);
    }
  }
  // particles
  R.use(R.part); R.set('uViewProj', viewProj); R.set('uCamRight', camRight); R.set('uCamUp', camUp);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  if ((Game.snowAmt === undefined ? 1 : Game.snowAmt) > 0.02) Game.snow.render(R.part);
  gl.blendFunc(gl.ONE, gl.ONE); Game.glow.render(R.part, gl);
  // death overlay first, caption on top (stays readable while waiting for a click), then revive fade
  const D = Game.death;
  gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  R.use(R.fade);
  if (D.state === 'dying') {
    const a = smoothstep(0.08, DEATH_FADE, D.t);
    const col = D.cause === 'yeti' ? [0.085, 0.012, 0.012] : [0.03, 0.05, 0.1];
    R.set('uColor', [col[0], col[1], col[2], a]); R.set('uVignette', 0.35);
    gl.bindVertexArray(R.fadeVAO); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  } else if (D.state === 'revive') {
    const a = 1 - smoothstep(0.12, 1.3, D.t);
    const col = D.cause === 'zombie' ? [0.03, 0.05, 0.1] : [0.085, 0.012, 0.012];
    R.set('uColor', [col[0], col[1], col[2], a]); R.set('uVignette', 0.2);
    gl.bindVertexArray(R.fadeVAO); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  if (Game.warmFlash > 0.01) {
    R.set('uColor', [1.0, 0.5, 0.18, Game.warmFlash * 0.26]); R.set('uVignette', 1.0);
    gl.bindVertexArray(R.fadeVAO); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  if ((D.state === 'dying' || D.state === 'revive') && D.tex) {
    const a = D.state === 'dying' ? smoothstep(0.08, 0.3, D.t) : 1 - smoothstep(0.05, 0.35, D.t);
    if (a > 0.01) {
      const w = 2.1, h = w * 300 / 1024;
      const m = M4.basis(D.right[0] * w, D.right[1] * w, D.right[2] * w, D.up[0] * h, D.up[1] * h, D.up[2] * h, -D.fwd[0], -D.fwd[1], -D.fwd[2], D.pos[0], D.pos[1], D.pos[2]);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      R.use(R.sprite); R.set('uViewProj', viewProj);
      R.drawSprite(D.tex, m, a);
    }
  }
  gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

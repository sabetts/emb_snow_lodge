// Dynamic objects, gameplay systems, enemies, fireworks, particles, environment + audio state.
const KETTLE_SPOUT = [0.286, 0.28, 0], CUP_RIM = [0, 0.125, 0], FL_LENS = [0, 0, -0.085];
// laser tether + interaction tuning
const TETHER_MIN = 0.12, TETHER_MAX = 4.5, TETHER_SPEED = 3.2, SPIN_SPEED = 2.2;
const LASER_IDLE = 5.0, LASER_RANGE = 4.5, JOY_DEAD = 0.2, HAND_REACH = 0.42, XR_WALK_SPEED = 5.0;
const XR_TARGET_EYE_Y = 1.68;
const LASER_COL_IDLE = [1.0, 0.82, 0.20], LASER_COL_TRIGGER = [0.25, 0.85, 1.0], LASER_COL_GRAB = [1.0, 0.34, 0.10];
const GLOVE_LEATHER = [0.56, 0.35, 0.18], GLOVE_LEATHER_DARK = [0.38, 0.22, 0.11], GLOVE_SKIN = [0.74, 0.54, 0.41];
const GLOVE_MESH = [0.04, 0.044, 0.052], GLOVE_MESH_HI = [0.13, 0.14, 0.16], GLOVE_SLEEVE = [0.08, 0.085, 0.105];
const GLOVE_VELCRO = [0.055, 0.058, 0.066], GLOVE_VELCRO_RIB = [0.17, 0.175, 0.19];
const XR_HAND_EMISSIVE = [0.055, 0.045, 0.035];
function xrLaserColor(laserHeld, caps) {
  if (laserHeld) return LASER_COL_GRAB;
  if (!caps) return LASER_COL_IDLE;
  if (caps.click) return LASER_COL_TRIGGER;
  if (caps.grab) return LASER_COL_GRAB;
  return LASER_COL_IDLE;
}
const DEATH_FADE = 0.55, REVIVE_TIME = 1.4;
const YETI_EAT = 1.45;
const DANCER_CYCLE = 17.0, DANCER_PUKE_START = 11.0, DANCER_PUKE_DUR = 3.6;
const DREAM_PX = 640, DREAM_W = 1.08, DREAM_H = 1.08, DREAM_NEAR = 2.35, DREAM_FAR = 3.65, DREAM_SPIN = 2.35, DREAM_FPS = 15, DREAM_FRAME = 1 / DREAM_FPS;
const DREAM_INK = '#26344f';
const DREAM_CLOUD_LOBES = [
  [190, 248, 86], [232, 178, 88], [328, 150, 98], [428, 176, 92],
  [490, 244, 84], [480, 322, 80], [410, 382, 82], [320, 394, 86],
  [224, 380, 82], [160, 318, 80], [322, 270, 112],
];
const DREAM_TRAIL = [[314, 520, 17], [317, 562, 13], [320, 600, 9]];
const ENV = {
  outdoor: { ambSky: [0.15, 0.195, 0.34], ambGround: [0.08, 0.105, 0.19], sunDir: V.norm([-0.45, 0.8, 0.38]), sunCol: [0.3, 0.39, 0.64], fogColor: [0.042, 0.062, 0.125], fog: [22, 94, 0.88] },
  lodge: { ambSky: [0.16, 0.105, 0.07], ambGround: [0.075, 0.048, 0.032], sunDir: [0, 1, 0], sunCol: [0, 0, 0], fogColor: [0.045, 0.032, 0.025], fog: [7, 40, 0.7] },
  rave: { ambSky: [0.075, 0.03, 0.14], ambGround: [0.035, 0.02, 0.075], sunDir: [0, 1, 0], sunCol: [0, 0, 0], fogColor: [0.03, 0.014, 0.065], fog: [5, 27, 0.62] },
  igloo: { ambSky: [0.14, 0.125, 0.2], ambGround: [0.07, 0.06, 0.10], sunDir: [0, 1, 0], sunCol: [0, 0, 0], fogColor: [0.05, 0.05, 0.09], fog: [4, 25, 0.7] },
  cave: { ambSky: [0.012, 0.014, 0.02], ambGround: [0.004, 0.005, 0.008], sunDir: [0, 1, 0], sunCol: [0, 0, 0], fogColor: [0.0, 0.0, 0.0], fog: [1.5, 14, 0.97] },
};
const PALETTE_FW = [[1.0, 0.3, 0.35], [1.0, 0.72, 0.2], [0.35, 0.85, 1.0], [1.0, 0.4, 0.9], [0.55, 1.0, 0.45], [1.0, 0.55, 0.15], [0.75, 0.6, 1.0], [1.0, 0.95, 0.75]];
const ZOMBIE_WP = [[-19, 33.5], [-8.5, 33.8], [0, 32.6], [6.5, 32.6], [9.6, 28.6], [7.6, 22.6], [7.4, 15.6], [0.5, 12.0], [-5.0, 12.2], [-8.0, 19.0], [-16.5, 22.5], [-19.5, 27.0]];

function floorYAt(x, z) {
  if (x > 2.05 && x < 5.98 && z > -5.05 && z < -4.0) return 0.95;
  if (x > 4.88 && x < 5.98 && z > -4.2 && z < -1.25) return 0.95;
  const F = L.fuselage;
  if (x > 12.95 && x < 17.05 && z > 15.95 && z < 36.05) return 0.45;
  if (z > 37.6 && x > -1 && x < 5) return 0.03;
  const dIg = Math.hypot(x - L.igloo[0], z - L.igloo[2]);
  if (dIg < 4.15 && x > L.igloo[0] + 2.2) return 0.07;
  return 0.0;
}
function zoneAt(x, z) {
  if (z > 37.7 && x > -1 && x < 5) return 'cave';
  const F = L.fuselage;
  if (x > F.x - 2.55 && x < F.x + 2.55 && z > 15.7 && z < 36.3) return 'rave';
  if (Math.hypot(x - L.igloo[0], z - L.igloo[2]) < 4.9) return 'igloo';
  if (Math.abs(x) < 6.25 && Math.abs(z) < 5.25) return 'lodge';
  return 'outdoor';
}
function collideHits(x, z, r) {
  for (const c of World.colliders) {
    if (c.t === 'b') { if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) return true; }
    else if (c.t === 'c') { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < (c.r + r) * (c.r + r)) return true; }
    else {
      const g = c.gap;
      if (g && x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1) continue;
      const d = Math.hypot(x - c.x, z - c.z);
      if (d > c.r - c.band - r && d < c.r + c.band + r) return true;
    }
  }
  return false;
}
function clampToWorld(p, inCaveAllowed) {
  const b = World.bounds;
  p[0] = clamp(p[0], b.x0, b.x1);
  const zMax = (p[0] > -0.5 && p[0] < 4.5) ? 50.9 : b.z1;
  p[2] = clamp(p[2], b.z0, zMax);
}
function slideMove(p, dx, dz, r, inCave) {
  if (dx) { const nx = p[0] + dx; if (!collideHits(nx, p[2], r)) p[0] = nx; }
  if (dz) { const nz = p[2] + dz; if (!collideHits(p[0], nz, r)) p[2] = nz; }
  clampToWorld(p, inCave);
}

// ---------- snow ----------
class SnowField {
  constructor(gl, n) {
    this.gl = gl; this.n = n;
    this.px = new Float32Array(n); this.py = new Float32Array(n); this.pz = new Float32Array(n);
    this.ph = new Float32Array(n); this.sp = new Float32Array(n); this.sz = new Float32Array(n); this.al = new Float32Array(n);
    this.data = new Float32Array(n * 8);
    this.buf = gl.createBuffer();
    for (let i = 0; i < n; i++) {
      this.px[i] = rand(-18, 18); this.pz[i] = rand(-18, 18); this.py[i] = rand(0, 16);
      this.ph[i] = rand(0, TAU); this.sp[i] = rand(0.7, 1.7); this.sz[i] = rand(0.022, 0.06); this.al[i] = rand(0.35, 0.9);
    }
  }
  update(dt, cx, cz, windX, windZ, t, strength) {
    const n = this.n, S = 18, H = 15;
    for (let i = 0; i < n; i++) {
      const ph = this.ph[i];
      let x = this.px[i] + (windX * (0.7 + 0.5 * Math.sin(ph + t * 0.6)) + Math.sin(t * 1.3 + ph) * 0.35) * dt;
      let z = this.pz[i] + (windZ * (0.7 + 0.5 * Math.cos(ph * 1.7 + t * 0.5)) + Math.cos(t * 1.1 + ph) * 0.3) * dt;
      let y = this.py[i] - this.sp[i] * dt;
      if (y < 0.02) y += H;
      if (x < cx - S) x += 2 * S; else if (x > cx + S) x -= 2 * S;
      if (z < cz - S) z += 2 * S; else if (z > cz + S) z -= 2 * S;
      this.px[i] = x; this.py[i] = y; this.pz[i] = z;
      const o = i * 8;
      this.data[o] = x; this.data[o + 1] = y; this.data[o + 2] = z; this.data[o + 3] = this.sz[i] * (0.5 + 0.5 * strength);
      this.data[o + 4] = 0.82; this.data[o + 5] = 0.87; this.data[o + 6] = 1.0; this.data[o + 7] = this.al[i] * strength;
    }
  }
  render(prog) {
    const gl = this.gl;
    gl.bindVertexArray(prog.vao);
    bindInstAttribs(gl, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, this.data, gl.DYNAMIC_DRAW);
    gl.uniform1f(prog.u.uMode.loc, 1);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n);
  }
}

// ---------- XR hand avatars ----------
const HAND_FINGER_SPECS = [
  { name: 'index', x: 0.038, len: 0.078, r0: 0.0140, tip: 0.0104 },
  { name: 'middle', x: 0.012, len: 0.086, r0: 0.0143, tip: 0.0108 },
  { name: 'ring', x: -0.013, len: 0.081, r0: 0.0139, tip: 0.0104 },
  { name: 'pinky', x: -0.038, len: 0.064, r0: 0.0126, tip: 0.0094 },
];
const HAND_DIGIT_JOINT_NAMES = {
  index: ['index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'],
  middle: ['middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'],
  ring: ['ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'],
  pinky: ['pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'],
  thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
};
const HAND_TRACK_JOINT_NAMES = ['wrist'].concat(
  HAND_DIGIT_JOINT_NAMES.index, HAND_DIGIT_JOINT_NAMES.middle, HAND_DIGIT_JOINT_NAMES.ring, HAND_DIGIT_JOINT_NAMES.pinky, HAND_DIGIT_JOINT_NAMES.thumb
);
const HAND_JOINT_INDEX = {};
HAND_TRACK_JOINT_NAMES.forEach((n, i) => { HAND_JOINT_INDEX[n] = i; });
const HAND_RIG_REST = {};
function getHandRigRest(id) {
  if (HAND_RIG_REST[id]) return HAND_RIG_REST[id];
  const mirror = id === 'left' ? 1 : -1, fingers = {};
  for (const spec of HAND_FINGER_SPECS) {
    const bx = mirror * spec.x;
    const p0 = [bx, 0.004, -0.095];
    const dir = V.norm([mirror * spec.x * 0.16, -0.045, -1]);
    const lens = [spec.len * 0.44, spec.len * 0.31, spec.len * 0.25];
    const p = [p0];
    for (const l of lens) p.push(V.add(p[p.length - 1], V.scale(dir, l)));
    fingers[spec.name] = {
      p, r: [spec.r0, spec.r0 * 0.94, spec.r0 * 0.86, spec.tip], dirs: [dir, dir, dir],
    };
  }
  const tp = [
    [mirror * 0.050, -0.004, -0.020], [mirror * 0.080, -0.008, -0.039],
    [mirror * 0.102, -0.016, -0.061], [mirror * 0.118, -0.026, -0.086],
  ];
  const td = [0, 1, 2].map(i => V.norm(V.sub(tp[i + 1], tp[i])));
  HAND_RIG_REST[id] = { fingers, thumb: { p: tp, r: [0.0160, 0.0145, 0.0128, 0.0108], dirs: td } };
  return HAND_RIG_REST[id];
}
function buildHandRigSegmentGeo(a, b, ra, rb, leather, dir) {
  const g = new Geo(), color = leather ? GLOVE_LEATHER : GLOVE_SKIN;
  g.tube(a, b, ra, color, 6, rb, true);
  g.ellipsoid(a[0], a[1], a[2], ra, ra, ra, 7, 4, color);
  if (leather) {
    g.push(); g.translate(b[0], b[1], b[2]); g.mul(M4.alignY(dir));
    g.torus(rb * 1.02, 0.0028, 8, 4, GLOVE_LEATHER_DARK); g.pop();
  }
  return g;
}
function buildHandRigGeo(id) {
  const rest = getHandRigRest(id), mirror = id === 'left' ? 1 : -1;
  const body = new Geo();
  // same palm, sleeve, mesh-back and wrist-strap body as the one-piece glove
  body.tube([0, 0, 0.070], [0, 0.002, 0.175], 0.044, GLOVE_SLEEVE, 10, 0.052, true);
  body.push(); body.translate(0, 0, -0.035); body.scale(1.0, 0.56, 1.16); body.sphere(0.065, 9, 5, GLOVE_LEATHER); body.pop();
  body.ellipsoid(0, -0.024, -0.038, 0.052, 0.014, 0.062, 9, 4, GLOVE_LEATHER_DARK);
  body.tube([0, 0, 0.002], [0, 0.002, 0.086], 0.048, GLOVE_LEATHER, 10, 0.051, true);
  body.push(); body.translate(0, 0.026, -0.040); body.scale(1.0, 0.30, 1.05); body.sphere(0.058, 8, 4, GLOVE_MESH); body.pop();
  for (const mz of [-0.080, -0.058, -0.036, -0.014]) { body.push(); body.translate(0, 0.044, mz); body.box(0.074, 0.0035, 0.0045, GLOVE_MESH_HI); body.pop(); }
  for (const mx of [-0.030, 0.0, 0.030]) { body.push(); body.translate(mx, 0.044, -0.047); body.box(0.0045, 0.0035, 0.076, GLOVE_MESH_HI); body.pop(); }
  body.push(); body.translate(0, 0.001, 0.030); body.rotX(PI / 2); body.torus(0.050, 0.011, 12, 5, GLOVE_VELCRO); body.pop();
  body.push(); body.translate(0, 0.052, 0.022); body.box(0.060, 0.014, 0.040, GLOVE_VELCRO); body.pop();
  for (let i = 0; i < 4; i++) { body.push(); body.translate(0, 0.061, 0.008 + i * 0.010); body.box(0.040, 0.0035, 0.005, GLOVE_VELCRO_RIB); body.pop(); }
  const fingers = {};
  for (const spec of HAND_FINGER_SPECS) {
    const d = rest.fingers[spec.name];
    fingers[spec.name] = [0, 1, 2].map(s => buildHandRigSegmentGeo(d.p[s], d.p[s + 1], d.r[s], d.r[s + 1], s === 0, d.dirs[s]));
  }
  const td = rest.thumb;
  const thumb = [0, 1, 2].map(s => buildHandRigSegmentGeo(td.p[s], td.p[s + 1], td.r[s], td.r[s + 1], s === 0, td.dirs[s]));
  return { body, fingers, thumb };
}
function buildHandGeo(id) {
  const g = new Geo();
  const mirror = id === 'left' ? 1 : -1;
  // short dark sleeve behind the glove (+Z); fingers point along the aim (-Z)
  g.tube([0, 0, 0.070], [0, 0.002, 0.175], 0.044, GLOVE_SLEEVE, 10, 0.052, true);
  // leather fingerless glove palm / back and padded palm underside
  g.push(); g.translate(0, 0, -0.035); g.scale(1.0, 0.56, 1.16); g.sphere(0.065, 9, 5, GLOVE_LEATHER); g.pop();
  g.ellipsoid(0, -0.024, -0.038, 0.052, 0.014, 0.062, 9, 4, GLOVE_LEATHER_DARK);
  g.tube([0, 0, 0.002], [0, 0.002, 0.086], 0.048, GLOVE_LEATHER, 10, 0.051, true);
  // black mesh panel on the back of the hand with raised crosshatch ribs
  g.push(); g.translate(0, 0.026, -0.040); g.scale(1.0, 0.30, 1.05); g.sphere(0.058, 8, 4, GLOVE_MESH); g.pop();
  for (const mz of [-0.080, -0.058, -0.036, -0.014]) { g.push(); g.translate(0, 0.044, mz); g.box(0.074, 0.0035, 0.0045, GLOVE_MESH_HI); g.pop(); }
  for (const mx of [-0.030, 0.0, 0.030]) { g.push(); g.translate(mx, 0.044, -0.047); g.box(0.0045, 0.0035, 0.076, GLOVE_MESH_HI); g.pop(); }
  // velcro wrist strap wrapping the glove with a raised ribbed closure tab on the back
  g.push(); g.translate(0, 0.001, 0.030); g.rotX(PI / 2); g.torus(0.050, 0.011, 12, 5, GLOVE_VELCRO); g.pop();
  g.push(); g.translate(0, 0.052, 0.022); g.box(0.060, 0.014, 0.040, GLOVE_VELCRO); g.pop();
  for (let i = 0; i < 4; i++) { g.push(); g.translate(0, 0.061, 0.008 + i * 0.010); g.box(0.040, 0.0035, 0.005, GLOVE_VELCRO_RIB); g.pop(); }
  // fingerless fingers: leather base + cutoff trim, bare skin fingertips
  const fxs = [-0.045, -0.015, 0.015, 0.045], lens = [0.070, 0.084, 0.080, 0.062];
  for (let i = 0; i < 4; i++) {
    const x = fxs[i], L = lens[i];
    const b0 = [x, 0.004, -0.095], m = [x * 1.01, -0.004, -0.095 - L * 0.42], t = [x * 1.03, -0.024, -0.095 - L];
    g.tube(b0, m, 0.0145, GLOVE_LEATHER, 6, 0.0135, false);
    g.tube(m, t, 0.0125, GLOVE_SKIN, 6, 0.0105, true);
    g.push(); g.translate(m[0], m[1], m[2]); g.rotX(PI / 2); g.torus(0.0135, 0.003, 8, 4, GLOVE_LEATHER_DARK); g.pop();
  }
  // mirrored thumb: leather base + cutoff, bare skin tip
  const tb = [mirror * 0.050, -0.004, -0.020], tm = [mirror * 0.084, -0.010, -0.045], tt = [mirror * 0.114, -0.028, -0.090];
  g.tube(tb, tm, 0.016, GLOVE_LEATHER, 6, 0.0145, false);
  g.tube(tm, tt, 0.0135, GLOVE_SKIN, 6, 0.011, true);
  return g;
}

// ---------- game setup ----------
function initGame(renderer, sfx) {
  Game.renderer = renderer; Game.sfx = sfx; Game.gl = renderer.gl;
  Game.glow = new ParticlePool(renderer.gl, 4200, 0);
  Game.snow = new SnowField(renderer.gl, 1500);
  const gl = renderer.gl;
  const M = (g) => renderer.createMesh(g.data());
  // unit helpers
  { const u = new Geo(); u.box(1, 1, 1, [1, 1, 1]); Game.unitBox = M(u); }
  { const u = new Geo(); u.sphere(1, 10, 7, [1, 1, 1]); Game.unitSphere = M(u); }
  Game.handMeshes = { left: M(buildHandGeo('left')), right: M(buildHandGeo('right')) };
  Game.handRigs = {};
  for (const id of ['left', 'right']) {
    const rg = buildHandRigGeo(id), rest = getHandRigRest(id);
    const rig = {
      body: M(rg.body), fingers: {}, thumb: [], parts: [], rest,
      jointPos: new Float32Array(HAND_TRACK_JOINT_NAMES.length * 3), jointMask: new Uint8Array(HAND_TRACK_JOINT_NAMES.length),
      jointBuf: new Float32Array(HAND_TRACK_JOINT_NAMES.length * 16), jointSpaces: new Array(HAND_TRACK_JOINT_NAMES.length),
    };
    for (const name of ['index', 'middle', 'ring', 'pinky']) {
      rig.fingers[name] = rg.fingers[name].map((g, s) => {
        const part = { digit: name, seg: s, mesh: M(g), local: M4.create() };
        rig.parts.push(part); return part;
      });
    }
    rig.thumb = rg.thumb.map((g, s) => {
      const part = { digit: 'thumb', seg: s, mesh: M(g), local: M4.create() };
      rig.parts.push(part); return part;
    });
    Game.handRigs[id] = rig;
  }
  Game.nicheTex = renderer.makeTexture(makeNicheCanvas());
  {
    const pg = new Geo();
    pg.cyl(0.19, 0.17, 0.008, 14, [0.42, 0.52, 0.10]);
    pg.push(); pg.translate(0.12, 0, 0.05); pg.cyl(0.11, 0.10, 0.008, 12, [0.42, 0.52, 0.10]); pg.pop();
    pg.push(); pg.translate(-0.11, 0, -0.06); pg.cyl(0.10, 0.09, 0.008, 12, [0.38, 0.47, 0.09]); pg.pop();
    Game.dancerPuddleMesh = M(pg);
  }
  let b;
  // log
  b = new Geo(); b.push(); b.translate(-0.23, 0, 0); b.rotZ(-PI / 2); b.cyl(0.08, 0.076, 0.46, 8, [0.36, 0.23, 0.12], { topColor: [0.64, 0.49, 0.3] }); b.pop();
  b.tube([0.05, 0.03, 0.05], [0.13, 0.12, 0.09], 0.026, [0.32, 0.2, 0.1], 5, 0.018, true);
  Game.logMesh = M(b);
  // kettle (baked scale 1.3)
  b = new Geo(); b.push(); b.scale(1.3, 1.3, 1.3);
  b.lathe([[0.105, 0], [0.128, 0.018], [0.128, 0.13], [0.102, 0.168], [0.062, 0.176]], 14, [0.62, 0.13, 0.10], { capBot: true, capColor: [0.2, 0.2, 0.22] });
  b.push(); b.translate(0, 0.176, 0); b.cyl(0.07, 0.06, 0.022, 12, [0.78, 0.74, 0.64], { topColor: [0.86, 0.82, 0.72] }); b.cyl(0.022, 0.026, 0.03, 8, [0.09, 0.09, 0.1], { y0: 0.022 }); b.pop();
  b.tube([0.1, 0.07, 0], [0.17, 0.13, 0], 0.04, [0.56, 0.11, 0.09], 8, 0.03, false);
  b.tube([0.17, 0.13, 0], [0.222, 0.2, 0], 0.03, [0.56, 0.11, 0.09], 8, 0.024, false);
  b.push(); b.translate(0, 0.168, 0); b.rotX(-PI / 2); b.torus(0.108, 0.02, 10, 5, [0.08, 0.08, 0.09], { arc: PI * 0.96, start: PI + 0.02 }); b.pop();
  b.pop(); Game.kettleMesh = M(b);
  // cup (baked scale 1.4)
  b = new Geo(); b.push(); b.scale(1.4, 1.4, 1.4);
  b.lathe([[0.043, 0], [0.048, 0.008], [0.048, 0.082]], 14, [0.86, 0.84, 0.78], { capBot: true, capColor: [0.75, 0.73, 0.68] });
  b.lathe([[0.04, 0.082], [0.04, 0.08], [0.037, 0.014]], 14, [0.2, 0.34, 0.55], { inward: true });
  // rolled rim lies flat around the lip (torus is already horizontal around Y - do not stand it upright)
  b.push(); b.translate(0, 0.084, 0); b.torus(0.048, 0.008, 14, 5, [0.2, 0.34, 0.55]); b.pop();
  // blue enamel handle: vertical C-arc on the +x side of the cup
  b.push(); b.translate(0.046, 0.05, 0); b.rotX(-PI / 2); b.torus(0.030, 0.010, 12, 4, [0.2, 0.34, 0.55], { arc: PI, start: -PI / 2 }); b.pop();
  b.pop(); Game.cupMesh = M(b);
  b = new Geo(); b.cyl(0.055, 0.055, 0.006, 14, [0.17, 0.095, 0.045]); Game.coffeeMesh = M(b);
  // flashlight
  b = new Geo();
  b.push(); b.translate(0, 0, 0.13); b.rotX(-PI / 2); b.cyl(0.032, 0.04, 0.26, 10, [0.88, 0.6, 0.1], { topColor: [0.12, 0.12, 0.13] }); b.pop();
  b.push(); b.translate(0, 0, 0.01); b.rotX(-PI / 2); b.cyl(0.058, 0.062, 0.075, 12, [0.1, 0.1, 0.11], { topColor: [0.14, 0.14, 0.15] }); b.pop();
  b.push(); b.translate(0, 0, 0.058); b.rotX(PI / 2); b.torus(0.042, 0.011, 10, 4, [0.08, 0.08, 0.09]); b.pop();
  Game.flashMesh = M(b);
  // gem
  b = new Geo(); b.push(); b.scale(1, 1.45, 1); b.gem(0.13, [1.0, 0.32, 0.85], 6, [0.42, 0.72, 1.0]); b.pop(); Game.gemMesh = M(b);
  // zombie
  b = new Geo(); buildZombieGeo(b); Game.zombieMesh = M(b);
  // yeti + eyes
  b = new Geo(); buildYetiGeo(b); Game.yetiMesh = M(b);
  b = new Geo(); b.ellipsoid(-0.19, 1.04, -1.23, 0.072, 0.062, 0.05, 8, 5, [1, 1, 1]); b.ellipsoid(0.19, 1.04, -1.23, 0.072, 0.062, 0.05, 8, 5, [1, 1, 1]); Game.yetiEyesMesh = M(b);

  // objects
  const home = (p) => p.slice();
  Game.objs = [];
  const mk = (kind, mesh, pos, yaw, pickR, pickOff, off, lift) => {
    const o = { kind, mesh, pos: home(pos), home: home(pos), homeYaw: yaw, yaw, pickR, pickOff, off, lift, held: null, active: true, enabled: true, respawnT: 0, c: pos.slice(), model: M4.create() };
    Game.objs.push(o); return o;
  };
  Game.kettleObj = mk('kettle', Game.kettleMesh, L.kettleStart, 0.3, 0.27, [0, 0.14, 0], [0.0, -0.13, -0.08], 0);
  Game.cupObj = mk('cup', Game.cupMesh, L.cupStart, -0.4, 0.2, [0, 0.075, 0], [-0.03, -0.11, -0.1], 0);
  Game.flashObj = mk('flash', Game.flashMesh, L.flashlightStart, 0.5, 0.22, [0, 0, 0], [0, -0.02, -0.1], 0.06);
  Game.gemObj = mk('gem', Game.gemMesh, L.gem, 0, 0.2, [0, 0, 0], [0, 0.04, -0.09], 0.21);
  Game.logObjs = L.logSpawns.map((p, i) => mk('log', Game.logMesh, p, 0.12 * i - 0.1, 0.26, [0, 0, 0], [0, 0.0, -0.08], 0.085));
  for (const o of Game.objs) o.c = [o.pos[0] + o.pickOff[0], o.pos[1] + o.pickOff[1], o.pos[2] + o.pickOff[2]];

  // signs
  for (const s of World.signs) {
    const cv = makeSignCanvas(s.id);
    s.tex = renderer.makeTexture(cv);
    s.h = s.w * cv.height / cv.width;
  }
  // tellers
  for (const t of World.tellers) {
    t.lines = STORIES[t.name] || ['...']; t.idx = (Math.random() * t.lines.length) | 0; t.timer = 0; t.tex = null; t.alpha = 0; t.alphaDraw = 0; t.model = M4.create(); t.w = 1.3; t.h = 0.44;
    t.talk = 0; t.storyT = 0;
    t.mats = { lower: M4.create(), torso: M4.create(), head: M4.create(), armL: M4.create(), armR: M4.create() };
    poseTeller(t);
  }
  if (World.dancer) {
    const dn = World.dancer, bub = dn.rig.bubbleLocal;
    dn.t = 0; dn.puke = 0; dn.puddle = 0; dn.puking = false; dn.phase = 'dance'; dn.sfxT = 0;
    dn.mats = { lower: M4.create(), torso: M4.create(), head: M4.create(), armL: M4.create(), armR: M4.create() };
    dn.labelFront = M4.create(); dn.labelBack = M4.create();
    dn.mouthLocal = [0, bub[1] - 0.42 - 0.045, bub[2] - 0.10];
    poseDancer(dn);
  }
  // Wren's dream bubble (texture is created lazily the first time the player gets close)
  {
    const cv = document.createElement('canvas'); cv.width = DREAM_PX; cv.height = DREAM_PX;
    drawDreamCanvas(cv, 0);
    const sp = World.iglooSleeper ? World.iglooSleeper.pos : [L.igloo[0] - 0.32, 0.15, L.igloo[2] + 0.10];
    const hd = World.iglooSleeper && World.iglooSleeper.head ? World.iglooSleeper.head : [sp[0], 0.41, sp[2] - 0.51];
    Game.iglooDream = {
      canvas: cv, tex: null, alpha: 0, visible: false, near: false, phase: 0, drawClock: DREAM_FRAME, redraws: 0, bob: 0,
      w: DREAM_W, h: DREAM_H, anchor: [hd[0], sp[1] + 1.03, hd[2]],
    };
  }
  // death texts (separate desktop / VR prompts, one caption per actual cause)
  const deathSet = (prompt) => ({
    yetiLight: renderer.makeTexture(makeDeathCanvas('yeti', 'light', prompt)),
    yetiClose: renderer.makeTexture(makeDeathCanvas('yeti', 'close', prompt)),
    zombie: renderer.makeTexture(makeDeathCanvas('zombie', undefined, prompt)),
  });
  Game.deathTex = { desktop: deathSet(DEATH_PROMPT_DESKTOP), xr: deathSet(DEATH_PROMPT_XR) };

  // env + action state
  Game.envCur = { ambSky: ENV.outdoor.ambSky.slice(), ambGround: ENV.outdoor.ambGround.slice(), sunDir: ENV.outdoor.sunDir.slice(), sunCol: ENV.outdoor.sunCol.slice(), fogColor: ENV.outdoor.fogColor.slice(), fog: ENV.outdoor.fog.slice() };
  Game.env = { ambSky: [0, 0, 0], ambGround: [0, 0, 0], sunDir: [0, 1, 0], sunCol: [0, 0, 0], fogColor: [0, 0, 0], fog: [20, 90, 0.85], spotPos: [0, 0, 0], spotDir: [0, 0, -1], spotCol: [0, 0, 0], spotOn: 0 };
  Game.zone = 'outdoor'; Game.time = 0; Game.acc = {};
  Game.death = { state: 'alive', t: 0, cause: 'yeti', how: '', tex: null, pos: [0, 0, 0], right: [1, 0, 0], up: [0, 1, 0], fwd: [0, 0, -1], w: 1.9 };
  Game.warmFlash = 0; Game.shake = 0;
  Game.ready = true;
}
function makeDeathCanvas(kind, how, prompt) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 300;
  const ctx = c.getContext('2d'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const big = kind === 'yeti' ? 'THE YETI ATE YOU' : 'THE SNOW ZOMBIE GOT YOU';
  const sub = kind === 'yeti' ? (how === 'close' ? 'you got too close.' : 'the light woke him.') : 'he caught you.';
  ctx.shadowColor = kind === 'yeti' ? 'rgba(255,60,40,0.9)' : 'rgba(120,200,255,0.85)'; ctx.shadowBlur = 26;
  // shrink the title until it fits the full card width (so "YOU" is never cropped off)
  let fs = 96;
  ctx.font = `900 ${fs}px "Arial Black", Impact, sans-serif`;
  while (fs > 40 && ctx.measureText(big).width > 960) { fs -= 2; ctx.font = `900 ${fs}px "Arial Black", Impact, sans-serif`; }
  ctx.fillStyle = kind === 'yeti' ? '#ffd7c4' : '#d9f0ff';
  ctx.fillText(big, 512, 100);
  ctx.shadowBlur = 10; ctx.font = 'italic 600 36px Georgia, serif'; ctx.fillStyle = '#f2e6d0';
  ctx.fillText(sub, 512, 188);
  ctx.shadowBlur = 6; ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.font = '700 24px ui-sans-serif, system-ui, Arial, sans-serif'; ctx.fillStyle = 'rgba(243,231,208,0.9)';
  ctx.fillText(prompt || DEATH_PROMPT_DESKTOP, 512, 264);
  return c;
}
function buildZombieGeo(g) {
  const skin = [0.45, 0.58, 0.66], jersey = [0.2, 0.26, 0.38], pants = [0.11, 0.12, 0.16], crust = [0.7, 0.78, 0.9];
  g.push(); g.rotX(0.16); // leaning forward
  // legs
  for (const s of [-1, 1]) {
    g.tube([s * 0.1, 0.9, 0], [s * 0.13, 0.5, -0.06 + s * 0.07], 0.085, pants, 7, 0.07, false);
    g.tube([s * 0.13, 0.5, -0.06 + s * 0.07], [s * 0.13, 0.08, 0.02 - s * 0.08], 0.062, pants, 7, 0.05, false);
    g.push(); g.translate(s * 0.13, 0.05, -0.04 - s * 0.08); g.box(0.1, 0.1, 0.27, [0.06, 0.06, 0.07]); g.pop();
  }
  // torso (tattered jacket)
  g.tube([0, 0.9, 0], [0, 1.42, -0.12], 0.17, jersey, 8, 0.2, false);
  g.ellipsoid(0, 1.18, -0.06, 0.23, 0.3, 0.2, 8, 5, jersey);
  // torn hem
  g.ellipsoid(0.12, 0.88, 0.02, 0.11, 0.13, 0.14, 6, 4, jersey);
  // shoulders snow crust
  g.ellipsoid(0, 1.46, -0.12, 0.28, 0.07, 0.2, 8, 4, crust);
  // arms reaching forward
  for (const s of [-1, 1]) {
    const wob = s * 0.05;
    g.tube([s * 0.2, 1.4, -0.1], [s * 0.24, 1.34 + wob, -0.45], 0.065, jersey, 6, 0.052, false);
    g.tube([s * 0.24, 1.34 + wob, -0.45], [s * 0.2, 1.3 + wob, -0.76], 0.046, skin, 6, 0.04, false);
    g.ellipsoid(s * 0.2, 1.29 + wob, -0.82, 0.055, 0.04, 0.075, 6, 4, skin);
  }
  // head
  g.push(); g.translate(0.03, 1.62, -0.18); g.rotZ(0.2); g.rotX(0.1);
  g.sphere(0.125, 9, 6, skin);
  g.ellipsoid(0, 0.075, 0.0, 0.125, 0.07, 0.14, 8, 4, [0.58, 0.14, 0.12]); // cracked helmet
  g.push(); g.translate(0, 0.075, -0.13); g.box(0.2, 0.03, 0.12, [0.58, 0.14, 0.12]); g.pop();
  g.push(); g.translate(-0.045, 0.015, -0.112); g.box(0.035, 0.02, 0.02, [0.95, 0.95, 0.85]); g.pop();
  g.push(); g.translate(0.045, 0.015, -0.112); g.box(0.035, 0.02, 0.02, [0.95, 0.95, 0.85]); g.pop();
  g.push(); g.translate(0, -0.062, -0.108); g.box(0.09, 0.03, 0.03, [0.05, 0.05, 0.08]); g.pop();
  g.pop();
  g.pop();
}
function buildYetiGeo(g) {
  const fur = [0.6, 0.67, 0.8], fur2 = [0.5, 0.57, 0.72], face = [0.2, 0.27, 0.4], dark = [0.12, 0.14, 0.2];
  // body curled on the ground, head toward -z
  g.ellipsoid(0, 0.72, 0.2, 0.95, 0.78, 1.15, 12, 7, fur);
  g.ellipsoid(0.15, 0.95, 0.35, 0.75, 0.5, 0.9, 10, 6, fur2);
  g.ellipsoid(0, 1.0, -0.72, 0.56, 0.52, 0.5, 12, 7, fur);
  g.ellipsoid(0, 0.92, -1.04, 0.37, 0.31, 0.25, 10, 6, face);
  g.ellipsoid(0, 0.76, -1.06, 0.24, 0.11, 0.15, 8, 4, dark);
  g.push(); g.translate(0, 1.15, -1.1); g.rotX(0.25); g.box(0.72, 0.12, 0.2, fur2); g.pop();
  // nose
  g.ellipsoid(0, 0.96, -1.28, 0.085, 0.06, 0.05, 6, 4, [0.1, 0.13, 0.2]);
  // brows
  g.ellipsoid(-0.2, 1.13, -1.16, 0.17, 0.06, 0.08, 6, 4, fur2); g.ellipsoid(0.2, 1.13, -1.16, 0.17, 0.06, 0.08, 6, 4, fur2);
  // teeth
  for (const s of [-1, 1]) { g.push(); g.translate(s * 0.1, 0.81, -1.19); g.cone(0.035, 0.09, 5, [0.9, 0.88, 0.8]); g.pop(); }
  // arms: one tucked under head, one along the body
  g.tube([0.68, 0.95, -0.35], [0.98, 0.42, -0.8], 0.26, fur, 9, 0.22, false);
  g.tube([0.98, 0.42, -0.8], [0.55, 0.22, -1.3], 0.22, fur, 9, 0.2, false);
  g.ellipsoid(0.5, 0.22, -1.38, 0.26, 0.2, 0.28, 9, 5, fur2);
  g.tube([-0.68, 0.92, -0.25], [-1.02, 0.4, -0.1], 0.26, fur, 9, 0.22, false);
  g.tube([-1.02, 0.4, -0.1], [-0.85, 0.2, -0.6], 0.22, fur, 9, 0.2, false);
  g.ellipsoid(-0.82, 0.2, -0.68, 0.26, 0.19, 0.3, 9, 5, fur2);
  // legs and feet
  g.ellipsoid(0.52, 0.32, 0.95, 0.36, 0.32, 0.5, 9, 5, fur);
  g.ellipsoid(-0.5, 0.32, 0.95, 0.36, 0.32, 0.5, 9, 5, fur);
  g.ellipsoid(0.54, 0.17, 1.32, 0.3, 0.18, 0.36, 8, 5, fur2);
  g.ellipsoid(-0.54, 0.17, 1.32, 0.3, 0.18, 0.36, 8, 5, fur2);
  // ears
  g.ellipsoid(-0.5, 1.26, -0.5, 0.16, 0.17, 0.1, 7, 4, fur2); g.ellipsoid(0.5, 1.26, -0.5, 0.16, 0.17, 0.1, 7, 4, fur2);
  // snowy back
  g.ellipsoid(0.1, 1.38, 0.35, 0.6, 0.16, 0.75, 9, 5, [0.72, 0.8, 0.93]);
}

// ---------- helpers ----------
function emitRate(key, rate, dt, fn) {
  const acc = (Game.acc[key] || 0) + rate * dt;
  let n = Math.floor(acc);
  Game.acc[key] = acc - n;
  if (n > 40) n = 40;
  while (n-- > 0) fn();
}
function nearFactor(p, headPos, scale) {
  const dx = p[0] - headPos[0], dy = p[1] - headPos[1], dz = p[2] - headPos[2];
  return 1 / (1 + (dx * dx + dy * dy + dz * dz) / (scale || 30));
}
function raveBeat() {
  let tm = Game.time;
  const sfx = Game.sfx;
  if (sfx && sfx.ready && sfx.musicSrc) tm = sfx.ctx.currentTime - sfx.musicStart;
  const beats = tm * 126 / 60;
  const phase = beats - Math.floor(beats);
  const pulse = Math.pow(1 - phase, 2.4);
  const bar = Math.floor(beats / 4) % 3;
  const cols = [[1.0, 0.25, 0.8], [0.2, 0.85, 1.0], [1.0, 0.8, 0.22]];
  return { phase, pulse, col: mixC(cols[bar], cols[(bar + 1) % 3], 0.25 + 0.55 * phase) };
}

// ---------- lone rave dancer ----------
function poseDancer(dn) {
  const rig = dn.rig, mats = dn.mats, tm = Game.time || 0, beat = tm * 126 / 60 * TAU;
  const p = clamp(dn.puke || 0, 0, 1), pp = p * p * (3 - 2 * p);
  const bounce = 0.022 * Math.abs(Math.sin(beat)) * (1 - pp);
  const root = M4.mul(M4.mul(rig.base, M4.translation(0, bounce, 0)), M4.rotZ((1 - pp) * 0.045 * Math.sin(beat * 0.5)));
  M4.copy(root, mats.lower);
  const hip = rig.hip;
  const hipM = M4.mul(root, M4.translation(hip[0], hip[1] - 0.07 * pp, hip[2]));
  const heave = p * (0.5 + 0.5 * Math.sin(tm * 21));
  const lean = lerp(-0.05 - 0.045 * Math.sin(beat * 0.5 + 0.4), -0.92 - 0.08 * heave, pp);
  const roll = lerp(0.085 * Math.sin(beat * 0.5), 0.02 * Math.sin(tm * 13) * p, pp);
  const twist = lerp(0.16 * Math.sin(beat * 0.5 + 0.8), 0, pp);
  const bodyM = M4.mul(hipM, M4.mul(M4.rotZ(roll), M4.mul(M4.rotX(lean), M4.rotY(twist))));
  M4.copy(bodyM, mats.torso);
  const neckOff = [rig.neck[0] - hip[0], rig.neck[1] - hip[1], rig.neck[2] - hip[2]];
  const nod = lerp(-0.10 + 0.10 * Math.sin(beat), -0.65 - 0.14 * heave, pp);
  const turn = lerp(0.18 * Math.sin(beat * 0.5 + 0.6), 0.06 * Math.sin(tm * 13), pp);
  const tilt = lerp(0.06 * Math.sin(beat * 0.5), -0.06, pp);
  const headM = M4.mul(M4.mul(bodyM, M4.translation(neckOff[0], neckOff[1], neckOff[2])), M4.mul(M4.mul(M4.rotZ(tilt), M4.rotX(nod)), M4.rotY(turn)));
  M4.copy(headM, mats.head);
  const armPose = (side, s) => {
    const sh = rig.shoulders[side], off = [sh[0] - hip[0], sh[1] - hip[1], sh[2] - hip[2]];
    const wave = 0.5 + 0.5 * Math.sin(beat * 0.5 + (s > 0 ? PI : 0));
    const dancePitch = 1.15 + 0.95 * wave;
    const danceRoll = s * (0.45 + 0.20 * Math.sin(beat * 0.5 + (s > 0 ? 0 : PI)));
    const danceYaw = 0.15 * Math.sin(beat + s);
    const pitch = lerp(dancePitch, 0.62 + 0.10 * heave, pp), r = lerp(danceRoll, s * 0.12, pp), yaw = lerp(danceYaw, 0, pp);
    const delta = M4.mul(M4.mul(M4.rotZ(r), M4.rotX(pitch)), M4.rotY(yaw));
    M4.copy(M4.mul(M4.mul(bodyM, M4.translation(off[0], off[1], off[2])), delta), mats[side]);
  };
  armPose('armL', -1); armPose('armR', 1);
  const w = 0.24, h = 0.08;
  dn.labelFront = M4.mul(M4.mul(M4.mul(bodyM, M4.translation(0, 0.29, -0.205)), M4.rotY(PI)), M4.scaling(w, h, 1));
  dn.labelBack = M4.mul(M4.mul(bodyM, M4.translation(0, 0.31, 0.205)), M4.scaling(w, h, 1));
  dn.mouth = M4.point(headM, dn.mouthLocal);
  const fwd = M4.dir(rig.base, [0, 0, -1]);
  dn.forward = [fwd[0], 0, fwd[2]];
  dn.side = [-fwd[2], 0, fwd[0]];
  dn.puddlePos = [rig.base[12] + fwd[0] * 0.18, 0.486, rig.base[14] + fwd[2] * 0.18];
}
function updateDancer(dt, ctx) {
  const dn = World.dancer; if (!dn || !dn.mats) return;
  dn.t = (dn.t || 0) + dt;
  const cyc = dn.t % DANCER_CYCLE;
  const active = cyc >= DANCER_PUKE_START && cyc < DANCER_PUKE_START + DANCER_PUKE_DUR;
  dn.puking = active;
  dn.phase = cyc < DANCER_PUKE_START ? 'dance' : (active ? 'puke' : 'recover');
  if (active) {
    dn.puddle = Math.min(1, (dn.puddle || 0) + dt * 0.45);
    dn.puke = damp(dn.puke || 0, 1, 7, dt);
  } else {
    dn.puddle = Math.max(0, (dn.puddle || 0) - dt * 0.035);
    dn.puke = damp(dn.puke || 0, 0, 4.5, dt);
    if (dn.puke < 0.003) dn.puke = 0;
  }
  if (active) {
    dn.sfxT = (dn.sfxT === undefined ? 0 : dn.sfxT) - dt;
    if (dn.sfxT <= 0) { dn.sfxT = rand(0.38, 0.65); if (Game.zone === 'rave' && Game.sfx && Game.sfx.retch) Game.sfx.retch(); }
  } else dn.sfxT = 0;
  poseDancer(dn);
  if (active) {
    const f = dn.forward, sd = dn.side, m = dn.mouth;
    emitRate('dancerPuke', 96, dt, () => {
      const fs = rand(0.95, 1.85), lat = rand(-0.14, 0.14);
      Game.glow.spawn(m[0] + rand(-0.025, 0.025), m[1] + rand(-0.02, 0.02), m[2] + rand(-0.025, 0.025),
        f[0] * fs + sd[0] * lat, rand(-0.15, 0.65), f[2] * fs + sd[2] * lat,
        rand(0.55, 0.85), rand(0.035, 0.065), rand(0.014, 0.028),
        [0.62, 0.95, 0.25], 0.9, 5.2, 0.18);
    });
  }
}

// ---------- Wren's dream bubble ----------
function dreamCloudPath(ctx) {
  ctx.beginPath();
  for (const [x, y, r] of DREAM_CLOUD_LOBES) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
  }
}
function dreamSparkle(ctx, x, y, r, color) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  ctx.fill(); ctx.restore();
}
function drawDreamUnicycle(ctx, cx, cy, spin) {
  const ink = DREAM_INK, tire = '#2b3548', tireHi = '#7d8ca5', teal = '#1b7486', tealHi = '#6ab9c4';
  const brass = '#dca442', brassD = '#8e6022', saddle = '#c95b35', saddleHi = '#f4b084';
  const R = 67, rim = R - 8.5;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // soft floor shadow inside the cloud
  ctx.fillStyle = 'rgba(38,52,79,0.10)';
  ctx.beginPath(); ctx.ellipse(cx, cy + R + 21, 67, 7, 0, 0, TAU); ctx.fill();
  // speed lines outside the wheel
  ctx.strokeStyle = 'rgba(27,116,134,0.42)'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(cx, cy, R + 13, -2.42, -2.0); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R + 13, -0.86, -0.44); ctx.stroke();
  ctx.strokeStyle = 'rgba(27,116,134,0.26)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, cy, R + 20, -2.35, -2.04); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R + 20, -0.79, -0.48); ctx.stroke();
  // translucent wheel well
  ctx.beginPath(); ctx.arc(cx, cy, rim, 0, TAU); ctx.fillStyle = 'rgba(154,211,224,0.20)'; ctx.fill();
  // rotating spokes, one accent spoke makes the spin obvious
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8, c = Math.cos(a), s = Math.sin(a);
    ctx.beginPath(); ctx.moveTo(c * 9, s * 9); ctx.lineTo(c * (rim - 3), s * (rim - 3));
    ctx.strokeStyle = i === 0 ? '#cf6a3f' : '#657a96';
    ctx.lineWidth = i === 0 ? 3.6 : 2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(c * (rim - 3), s * (rim - 3), 2.2, 0, TAU); ctx.fillStyle = brassD; ctx.fill();
  }
  ctx.restore();
  // tire: ink casing, rubber, brass rim
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = ink; ctx.lineWidth = 16; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = tire; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R - 9.5, 0, TAU); ctx.strokeStyle = brass; ctx.lineWidth = 4.5; ctx.stroke();
  // rotating tread flecks on the tire
  for (let i = 0; i < 12; i++) {
    const a = spin + i * TAU / 12;
    ctx.beginPath(); ctx.arc(cx, cy, R, a, a + 0.115);
    ctx.strokeStyle = i === 0 ? '#f0bd5e' : tireHi; ctx.lineWidth = 3; ctx.stroke();
  }
  // fork / seatpost from hub up past the tire
  const poleTop = cy - R - 20;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, poleTop); ctx.strokeStyle = ink; ctx.lineWidth = 15; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, poleTop); ctx.strokeStyle = teal; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 2.2, cy - R - 2); ctx.lineTo(cx - 2.2, poleTop + 4); ctx.strokeStyle = tealHi; ctx.lineWidth = 2.2; ctx.stroke();
  // fork crown at the top of the wheel
  ctx.fillStyle = teal; ctx.strokeStyle = ink; ctx.lineWidth = 4;
  rr(ctx, cx - 12, cy - R - 5, 24, 11, 4); ctx.fill(); ctx.stroke();
  // saddle
  ctx.save(); ctx.translate(cx, poleTop + 1);
  ctx.beginPath();
  ctx.moveTo(-27, -1);
  ctx.quadraticCurveTo(-26, -11, -9, -10);
  ctx.lineTo(11, -9);
  ctx.quadraticCurveTo(27, -9, 30, -2);
  ctx.quadraticCurveTo(31, 4, 17, 5);
  ctx.lineTo(-10, 6);
  ctx.quadraticCurveTo(-26, 5, -27, -1);
  ctx.closePath();
  ctx.fillStyle = saddle; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -3.5); ctx.quadraticCurveTo(1, -5, 17, -3.5);
  ctx.strokeStyle = saddleHi; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  // cranks + pedals orbit the hub, staying level enough to read as pedals
  const crank = 29;
  for (let s = 0; s < 2; s++) {
    const a = spin + s * PI;
    const px = cx + Math.cos(a) * crank, py = cy + Math.sin(a) * crank;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.strokeStyle = ink; ctx.lineWidth = 11; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.strokeStyle = '#c4ced8'; ctx.lineWidth = 5.5; ctx.stroke();
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(a + 0.4) * 0.12);
    ctx.fillStyle = '#eba93f'; ctx.strokeStyle = ink; ctx.lineWidth = 4;
    rr(ctx, -13, -5.5, 26, 11, 4.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,235,180,0.8)'; rr(ctx, -8, -3, 16, 2.5, 1.2); ctx.fill();
    ctx.restore();
  }
  // hub cap over the crank joint
  ctx.beginPath(); ctx.arc(cx, cy, 11.5, 0, TAU); ctx.fillStyle = brass; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, TAU); ctx.fillStyle = '#fff3d0'; ctx.fill();
  ctx.restore();
}
function drawDreamCanvas(c, spin) {
  const ctx = c.getContext('2d'), W = c.width, H = c.height;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  // thought dots trailing up to the cloud
  for (const [x, y, r] of DREAM_TRAIL) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.lineWidth = 7; ctx.strokeStyle = DREAM_INK; ctx.stroke();
    ctx.fillStyle = '#f7efdd'; ctx.fill();
  }
  // puffy cloud: draw all outlines first, then cover the interior seams with fill
  ctx.save();
  ctx.shadowColor = 'rgba(175,220,255,0.42)'; ctx.shadowBlur = 22;
  dreamCloudPath(ctx); ctx.lineWidth = 26; ctx.strokeStyle = DREAM_INK; ctx.stroke();
  ctx.shadowBlur = 0;
  dreamCloudPath(ctx); ctx.fillStyle = '#f8f1df'; ctx.fill();
  ctx.restore();
  // soft shading clipped to the cloud
  ctx.save(); dreamCloudPath(ctx); ctx.clip();
  const g = ctx.createLinearGradient(0, 70, 40, 480);
  g.addColorStop(0, 'rgba(255,253,243,0.95)'); g.addColorStop(0.58, 'rgba(249,241,224,0.10)'); g.addColorStop(1, 'rgba(207,226,234,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.78)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(328, 149, 77, Math.PI * 1.14, Math.PI * 1.48); ctx.stroke();
  ctx.beginPath(); ctx.arc(191, 247, 64, Math.PI * 1.02, Math.PI * 1.34); ctx.stroke();
  ctx.beginPath(); ctx.arc(432, 177, 69, Math.PI * 1.18, Math.PI * 1.47); ctx.stroke();
  ctx.restore();
  // small dreamy sparkles in the cloud corners
  dreamSparkle(ctx, 171, 206, 10, 'rgba(211,161,73,0.72)');
  dreamSparkle(ctx, 472, 168, 8, 'rgba(211,161,73,0.58)');
  dreamSparkle(ctx, 475, 318, 6, 'rgba(211,161,73,0.45)');
  // draw the unicycle large enough to read clearly from across the igloo
  ctx.save();
  ctx.translate(326, 286); ctx.scale(1.38, 1.38);
  drawDreamUnicycle(ctx, 0, 0, spin || 0);
  ctx.restore();
  ctx.restore();
}
function updateIglooDream(dt, ctx) {
  const D = Game.iglooDream, s = World.iglooSleeper;
  if (!D || !s) return;
  const dx = ctx.headPos[0] - s.pos[0], dz = ctx.headPos[2] - s.pos[2];
  const dist = Math.hypot(dx, dz);
  const show = Game.zone === 'igloo' && Game.death.state === 'alive' && dist < DREAM_FAR;
  const target = show ? 1 - smoothstep(DREAM_NEAR, DREAM_FAR, dist) : 0;
  D.dist = dist; D.near = show;
  D.alpha = damp(D.alpha || 0, target, target > D.alpha ? 5 : 7, dt);
  if (D.alpha < 0.012) D.alpha = 0;
  if (D.alpha > 0.994) D.alpha = 1;
  D.visible = D.alpha > 0.02;
  D.bob = Math.sin(Game.time * 1.55) * 0.024;
  if (D.visible) {
    D.phase = (D.phase || 0) + dt * DREAM_SPIN;
    D.drawClock = (D.drawClock || 0) + dt;
    if (!D.tex || D.drawClock >= DREAM_FRAME) {
      D.drawClock = 0;
      D.redraws = (D.redraws || 0) + 1;
      drawDreamCanvas(D.canvas, D.phase);
      if (D.tex) Game.renderer.updateTexture(D.tex, D.canvas);
      else D.tex = Game.renderer.makeTexture(D.canvas);
    }
  } else {
    D.drawClock = DREAM_FRAME;
  }
}
function dreamBillboard(D, camRight, camUp, camFwd) {
  const w = D.w, h = D.h;
  return M4.basis(camRight[0] * w, camRight[1] * w, camRight[2] * w, camUp[0] * h, camUp[1] * h, camUp[2] * h, -camFwd[0], -camFwd[1], -camFwd[2], D.anchor[0], D.anchor[1] + (D.bob || 0), D.anchor[2]);
}

// ---------- shared state ----------
const Game = {
  ready: false, time: 0, hands: [], objs: [], acc: {}, renderer: null, sfx: null, gl: null,
  fire: { fuel: 2, strength: 0 },
  kettle: { boil: 0, water: 1, onStove: false, tip: 0, pour: 0 },
  cup: { fill: 0, underFilter: false, sipT: 0, sipCd: 0, tilt: 0 },
  flash: { on: false }, gem: { placed: 0 },
  yeti: { wake: 0, state: 'sleep', t: 0, eyeTint: [0.22, 0.32, 0.55], eyeAmt: 0.5, lit: false },
  zombie: { pos: null, yaw: 0, t: 0, wp: 0, bob: 0, sway: 0, lean: 0.2 },
  fw: { active: false, showT: 0, nextT: 0, ring: 0, rockets: [], bursts: [] },
  death: { state: 'alive', t: 0, cause: 'yeti' },
  zone: 'outdoor', env: null, envCur: null, lightsOut: [], warmFlash: 0, shake: 0, headPos: [0, 1.65, 0], viewCtx: null,
  catching: false, gemSpark: 0,
};

// ---------- per-frame game update ----------
Game.update = function (dt, ctx) {
  if (!Game.ready) return;
  Game.time += dt;
  const head = ctx.headPos, sfx = Game.sfx;
  Game.headPos = head; Game.headFwd = ctx.headFwd;
  // zone + env
  const zone = zoneAt(ctx.rigPos[0], ctx.rigPos[2]);
  Game.zone = zone;
  const tgt = ENV[zone];
  const ec = Game.envCur, k = 1 - Math.exp(-3.2 * dt);
  for (const key of ['ambSky', 'ambGround', 'sunCol', 'fogColor', 'sunDir', 'fog']) {
    const a = ec[key], b = tgt[key];
    for (let i = 0; i < a.length; i++) a[i] = lerp(a[i], b[i], k);
  }
  updateFire(dt, head);
  updateObjects(dt, ctx);
  updateYeti(dt, ctx);
  updateZombie(dt, ctx);
  updateFireworks(dt, ctx);
  updateDancer(dt, ctx);
  updateIglooDream(dt, ctx);
  Game.glow.update(dt);
  // weather: snow blows outside, shelter fades it out indoors
  const gust = sfx && sfx.ready ? sfx.gust : (0.5 + 0.5 * Math.sin(Game.time * 0.6));
  const outdoor = zone === 'outdoor';
  Game.snowAmt = damp(Game.snowAmt === undefined ? 1 : Game.snowAmt, outdoor ? 1 : 0, 5, dt);
  Game.snow.update(dt, ctx.headPos[0], ctx.headPos[2], -1.6 * (0.5 + gust) * 1.4, 0.9 * (0.4 + gust) * 1.2, Game.time, Game.snowAmt);
  updateEnvOut(dt, zone, gust);
  updateAudio(dt, ctx, zone, gust);
  updateStories(dt, ctx);
  updateLights();
  updateDeath(dt, ctx);
  if (Game.warmFlash > 0) Game.warmFlash = Math.max(0, Game.warmFlash - dt * 0.9);
};

function updateEnvOut(dt, zone, gust) {
  const ec = Game.envCur, e = Game.env;
  e.ambSky = ec.ambSky; e.ambGround = ec.ambGround; e.sunDir = ec.sunDir; e.sunCol = ec.sunCol;
  e.fogColor = ec.fogColor;
  const g = zone === 'outdoor' ? (0.4 + 0.6 * gust) : 0;
  e.fog[0] = ec.fog[0]; e.fog[1] = ec.fog[1] - g * 12; e.fog[2] = Math.min(1, ec.fog[2] + g * 0.08);
}
function fireFlicker() {
  const t = Game.time;
  return 0.86 + 0.09 * Math.sin(t * 12.7) + 0.05 * Math.sin(t * 27.1 + 1.3) + 0.06 * Math.sin(t * 5.3 + 0.4);
}
function updateFire(dt, head) {
  const F = Game.fire;
  F.fuel = Math.max(0, F.fuel - dt / 95);
  const st = clamp(F.fuel / 2.1, 0, 1.25);
  F.strength = st;
  if (st > 0.02) {
    const flick = fireFlicker();
    emitRate('flame', 26 + 58 * st, dt, () => {
      const col = pick([[1.0, 0.56, 0.15], [1.0, 0.76, 0.26], [1.0, 0.36, 0.08], [1.0, 0.66, 0.2]]);
      Game.glow.spawn(rand(-0.24, 0.24), rand(0.5, 0.72), -4.5 + rand(-0.17, 0.17), rand(-0.1, 0.1), rand(0.55, 1.15) * (0.6 + st * 0.7), rand(-0.07, 0.07), rand(0.35, 0.85), rand(0.075, 0.14) * (0.55 + 0.5 * st), 0.012, col, 0.5, -0.3, 0.7);
    });
    emitRate('spark', 2.5 + 9 * st, dt, () => {
      const a = rand(0, TAU);
      Game.glow.spawn(rand(-0.18, 0.18), rand(0.6, 0.9), -4.5 + rand(-0.12, 0.12), Math.cos(a) * rand(0.1, 0.6), rand(0.8, 2.2), Math.sin(a) * rand(0.1, 0.5), rand(0.7, 1.7), rand(0.02, 0.032), 0.006, [1.0, 0.62 + rand(0, 0.2), 0.22], 1.0, 0.55, 0.5);
    });
    emitRate('smoke', 2 + 4 * st, dt, () => {
      Game.glow.spawn(rand(-0.15, 0.15), rand(1.15, 1.35), -4.5 + rand(-0.1, 0.1), rand(-0.08, 0.08), rand(0.45, 0.8), rand(-0.05, 0.05), rand(1.6, 2.6), 0.16, 0.5, [0.3, 0.27, 0.25], 0.075, -0.05, 0.5);
    });
  }
}
function objC(o) { o.c = [o.pos[0] + o.pickOff[0], o.pos[1] + o.pickOff[1], o.pos[2] + o.pickOff[2]]; }
// anchored carry: the exact grabbed surface point rides the ray anchor; the object keeps its offset from that point
function anchoredModel(o, hand) {
  const a = V.add(hand.rayO, V.scale(hand.rayD, hand.grabDist));
  const spin = hand.spin || 0, off = hand.grabOff || [0, 0, 0];
  const ro = M4.dir(M4.rotY(spin), off);
  const yaw = (hand.grabYaw || 0) + spin;
  let m = M4.mul(M4.translation(a[0] + ro[0], a[1] + ro[1], a[2] + ro[2]), M4.rotY(yaw));
  const po = o.pickOff;
  if (po[0] || po[1] || po[2]) m = M4.mul(m, M4.translation(-po[0], -po[1], -po[2]));
  if (o.kind === 'kettle') m = M4.mul(m, M4.rotZ(-Game.kettle.tip));
  else if (o.kind === 'cup') m = M4.mul(m, M4.rotX(-Game.cup.tilt));
  return m;
}
// camera basis (right/up) for a forward ray; desktop has no roll
function _camBasis(fwd) {
  let r = V.cross(fwd, [0, 1, 0]);
  if (V.len(r) < 1e-4) r = [1, 0, 0];
  r = V.norm(r);
  return { right: r, up: V.cross(r, fwd) };
}
// desktop carry: the grabbed item is held rigidly in view space (no apparent spin while turning/looking),
// anchored on the exact grab ray point, slides along the ray with grabDist, and matches the rest pose at grab
function desktopCarryModel(o, hand) {
  const fwd = hand.rayD, cb = _camBasis(fwd);
  const Vcur = M4.basis(cb.right[0], cb.right[1], cb.right[2], cb.up[0], cb.up[1], cb.up[2], -fwd[0], -fwd[1], -fwd[2], 0, 0, 0);
  const P = V.add(hand.rayO, V.scale(fwd, hand.grabDist));
  const delta = M4.mul(Vcur, M4.invert(hand.viewBasis));
  const rel = M4.mul(M4.translation(-hand.viewP0[0], -hand.viewP0[1], -hand.viewP0[2]), hand.viewModel);
  let m = M4.mul(M4.translation(P[0], P[1], P[2]), M4.mul(delta, rel));
  if (o.kind === 'kettle') m = M4.mul(m, M4.rotZ(-Game.kettle.tip));
  else if (o.kind === 'cup') m = M4.mul(m, M4.rotX(-Game.cup.tilt));
  return m;
}
function _quatFromM(m) {
  const m00 = m[0], m10 = m[1], m20 = m[2], m01 = m[4], m11 = m[5], m21 = m[6], m02 = m[8], m12 = m[9], m22 = m[10];
  const tr = m00 + m11 + m22;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, 0.25 * s]; }
  if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
  return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}
function _mFromQuat(q, px, py, pz) {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, wx = w * x, wy = w * y, wz = w * z;
  return new Float32Array([1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy), 0, 2 * (xy - wz), 1 - 2 * (xx + zz), 2 * (yz + wx), 0, 2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (xx + yy), 0, px, py, pz, 1]);
}
function lerpRigid(a, b, t) {
  let qa = _quatFromM(a), qb = _quatFromM(b);
  let d = qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3];
  if (d < 0) { qa = qa.map(v => -v); d = -d; }
  let q;
  if (d > 0.9995) {
    q = [lerp(qa[0], qb[0], t), lerp(qa[1], qb[1], t), lerp(qa[2], qb[2], t), lerp(qa[3], qb[3], t)];
    const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; q = q.map(v => v / l);
  } else {
    const th = Math.acos(clamp(d, -1, 1)), st = Math.sin(th);
    const wa = Math.sin((1 - t) * th) / st, wb = Math.sin(t * th) / st;
    q = [qa[0] * wa + qb[0] * wb, qa[1] * wa + qb[1] * wb, qa[2] * wa + qb[2] * wb, qa[3] * wa + qb[3] * wb];
  }
  return _mFromQuat(q, lerp(a[12], b[12], t), lerp(a[13], b[13], t), lerp(a[14], b[14], t));
}
function setHeldModel(o, hand) {
  let m;
  if (hand.tether) {
    if (hand.viewLock) {
      m = desktopCarryModel(o, hand);
      if (hand.raise > 0.001) {
        // desktop SPACE raise: glide rigidly toward the face/hand pose and settle on it at full raise (sip layout)
        let f = M4.mul(hand.mat, M4.translation(o.off[0], o.off[1], o.off[2]));
        if (o.kind === 'kettle') { f = M4.mul(f, M4.translation(0, 0.04, 0)); f = M4.mul(f, M4.rotZ(-Game.kettle.tip)); }
        else if (o.kind === 'cup') f = M4.mul(f, M4.rotX(-Game.cup.tilt));
        m = hand.raise >= 0.998 ? f : lerpRigid(m, f, hand.raise);
      }
    } else m = anchoredModel(o, hand);
  } else {
    // carried in the hand (XR squeeze): follows the grip matrix
    const H = hand.mat;
    m = M4.mul(H, M4.translation(o.off[0], o.off[1], o.off[2]));
    if (o.kind === 'kettle') { m = M4.mul(m, M4.translation(0, 0.04, 0)); m = M4.mul(m, M4.rotZ(-Game.kettle.tip)); }
    else if (o.kind === 'cup') { m = M4.mul(m, M4.rotX(-Game.cup.tilt)); }
  }
  o.model = m;
  o.pos = M4.pos(m);
  o.c = M4.point(m, o.pickOff);
  if (hand.tether) {
    if (hand.viewLock) { const f = M4.dir(m, [0, 0, -1]); o.heldYaw = yawTo(f[0], f[2]); }
    else o.heldYaw = (hand.grabYaw || 0) + (hand.spin || 0);
  } else o.heldYaw = hand.yaw;
}
function restModel(o) {
  if (o.kind === 'log' && o.respawnT > 0) return;
  const m = M4.mul(M4.translation(o.pos[0], o.pos[1], o.pos[2]), M4.rotY(o.yaw));
  o.model = m; objC(o);
}
function dropToFloor(o, hand) {
  let x = clamp(o.pos[0], -25.5, 25.5), z = clamp(o.pos[2], -12.5, 50);
  if (!(x > -0.5 && x < 4.5)) z = Math.min(z, 36.5);
  // stay where it was released: land on the surface below (counter, fuselage floor, snow), never teleport back to the player
  let fy = floorYAt(x, z);
  if (collideHits(x, z, 0.12) && fy <= 0.05) {
    // solid ground-level obstacle (wall, tree, rock): nudge to the nearest free spot around the release point
    let best = null;
    for (let r = 0.2; r <= 1.5 && !best; r += 0.2) {
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU;
        const nx = clamp(x + Math.cos(a) * r, -25.5, 25.5), nz = clamp(z + Math.sin(a) * r, -12.5, 50);
        if (!(nx > -0.5 && nx < 4.5) && nz > 36.5) continue;
        if (collideHits(nx, nz, 0.12)) continue;
        const nfy = floorYAt(nx, nz);
        if (nfy <= 0.05) { best = [nx, nfy, nz]; break; }
      }
    }
    if (best) { x = best[0]; fy = best[1]; z = best[2]; }
  }
  o.pos = [x, fy + (o.lift || 0) + 0.01, z];
  const tumble = o.kind === 'log' ? rand(0, TAU) * 0.2 : 0;
  o.yaw = tumble + (o.heldYaw !== undefined ? o.heldYaw : (hand.yaw || 0));
}
function updateObjects(dt, ctx) {
  const K = Game.kettle, C = Game.cup, F = Game.flash, Gm = Game.gem, head = ctx.headPos;
  // held model transforms
  for (const h of Game.hands) { if (h.held) setHeldModel(h.held, h); }
  // respawn logs
  for (const o of Game.logObjs) {
    if (o.respawnT > 0) { o.respawnT -= dt; if (o.respawnT <= 0) { o.active = true; o.pos = o.home.slice(); o.yaw = o.homeYaw; o.enabled = true; } }
    if (!o.held && o.active) restModel(o);
  }
  for (const o of [Game.kettleObj, Game.cupObj, Game.flashObj, Game.gemObj]) if (!o.held) restModel(o);
  // --- kettle ---
  const ko = Game.kettleObj, kModel = ko.model;
  if (K.onStove && !ko.held && Game.fire.fuel > 0 && K.water > 0) {
    K.boil = Math.min(1, K.boil + dt / 11 * (0.62 + 0.5 * Game.fire.strength));
  } else if (K.onStove && !ko.held && K.water > 0 && Game.fire.fuel > 0) {
    K.boil = Math.min(1, K.boil + dt / 45 * 0.25); // embers keep it creeping
  } else {
    K.boil = Math.max(0, K.boil - dt / 38);
  }
  const whistling = smoothstep(0.82, 1.0, K.boil) * (K.water > 0.01 ? 1 : 0);
  const spout = M4.point(kModel, KETTLE_SPOUT);
  // steam from spout when boiling
  if (whistling > 0.02) {
    emitRate('ksteam', 26 * whistling, dt, () => {
      Game.glow.spawn(spout[0] + rand(-0.015, 0.015), spout[1], spout[2] + rand(-0.015, 0.015), rand(-0.08, 0.08) + 0.12, rand(0.4, 0.85), rand(-0.08, 0.08), rand(0.9, 1.5), 0.035, 0.17, [0.82, 0.88, 0.98], 0.32, -0.2, 0.9);
    });
  }
  // pour check: tipping is manual (primary trigger / left mouse while carrying the kettle); coffee only flows over the filter with the cup underneath
  let pouring = false, tipping = false;
  const slot = L.filterSlot;
  const cupReady = C.underFilter && !Game.cupObj.held && C.fill < 0.995;
  const khand = ko.held;
  const tipHeld = !!(khand && khand.tip);
  if (ko.held && tipHeld && K.water > 0.001) {
    tipping = true;
    const dx = spout[0] - slot[0], dz = spout[2] - slot[2];
    if (K.boil > 0.45 && cupReady && dx * dx + dz * dz < 0.24 * 0.24 && spout[1] > slot[1] + 0.16 && spout[1] < slot[1] + 0.85) {
      pouring = true;
      const flow = Math.min(dt / 3.4, K.water, 1 - C.fill);
      K.water = Math.max(0, K.water - flow);
      C.fill = Math.min(1, C.fill + flow);
      emitRate('psteam', 10, dt, () => {
        Game.glow.spawn(slot[0] + rand(-0.05, 0.05), slot[1] + 0.09, slot[2] + rand(-0.05, 0.05), rand(-0.1, 0.1), rand(0.3, 0.6), rand(-0.1, 0.1), rand(0.8, 1.4), 0.03, 0.15, [0.82, 0.86, 0.95], 0.22, -0.1, 0.8);
      });
      if (K.water <= 0.001) { K.water = 0; K.boil = 0; }
    }
    // visible water stream from the spout whenever the kettle is tipped with water in it
    emitRate('wstream', 52, dt, () => {
      Game.glow.spawn(spout[0] + rand(-0.01, 0.01), spout[1] - 0.008, spout[2] + rand(-0.01, 0.01), rand(-0.05, 0.05), rand(-1.7, -1.0), rand(-0.05, 0.05), rand(0.2, 0.32), rand(0.015, 0.022), 0.01, [0.7, 0.84, 0.97], 0.85, 4.5, 0.06);
    });
  }
  K.pour = pouring ? 1 : 0;
  if (ko.held) K.tip = damp(K.tip, tipping ? 1.05 : 0, 10, dt); else K.tip = 0;
  // --- cup ---
  const co = Game.cupObj, cModel = co.model, rim = M4.point(cModel, CUP_RIM);
  C.sipCd = Math.max(0, C.sipCd - dt);
  const dxh = rim[0] - head[0], dyh = rim[1] - head[1], dzh = rim[2] - head[2];
  const nearHead = co.held && C.fill > 0.001 && (dxh * dxh + dyh * dyh + dzh * dzh) < 0.36 * 0.36 && Game.death.state === 'alive';
  if (nearHead && C.sipCd <= 0) {
    C.sipT += dt;
    if (C.sipT >= 0.75) { C.sipT = 0; C.sipCd = 0.9; C.fill = Math.max(0, C.fill - 0.2); Game.sfx.slurp(); Game.warmFlash = 0.85; if (C.fill < 0.015) C.fill = 0; }
  } else { C.sipT = Math.max(0, C.sipT - dt * 2); if (!nearHead) { /* reset partial sip slowly */ if (C.sipT <= 0) C.sipT = 0; } }
  const sipping = nearHead && C.sipT > 0.05;
  C.tilt = co.held ? damp(C.tilt, sipping ? 0.95 : 0, 8, dt) : 0;
  // cup steam
  if (C.fill > 0.02) {
    emitRate('csteam', 4 + 5 * C.fill, dt, () => {
      Game.glow.spawn(rim[0] + rand(-0.03, 0.03), rim[1] + 0.01, rim[2] + rand(-0.03, 0.03), rand(-0.06, 0.06), rand(0.22, 0.45), rand(-0.06, 0.06), rand(0.9, 1.5), 0.025, 0.11, [0.85, 0.88, 0.96], 0.22 + 0.15 * C.fill, -0.2, 0.8);
    });
  }
  // hot tub steam
  if (Math.hypot(head[0] - L.hotTub[0], head[2] - L.hotTub[2]) < 30) {
    emitRate('tubsteam', 17, dt, () => {
      const a = rand(0, TAU), r = Math.sqrt(Math.random()) * 1.38;
      Game.glow.spawn(L.hotTub[0] + Math.cos(a) * r, 0.9, L.hotTub[2] + Math.sin(a) * r, rand(-0.14, 0.14), rand(0.32, 0.68), rand(-0.14, 0.14), rand(1.5, 2.9), rand(0.09, 0.15), rand(0.3, 0.46), [0.72, 0.84, 0.95], 0.2, -0.08, 0.55);
    });
  }
  // --- flashlight ---
  const fo = Game.flashObj;
  F.on = !!fo.held && Game.death.state === 'alive';
  Game.env.spotOn = F.on ? 1 : 0;
  // --- gem ---
  if (Gm.placed) { Game.gemObj.yaw += dt * 0.9; Game.gemObj.pos[1] = L.standTop[1] + 0.03 + Math.sin(Game.time * 2) * 0.025; }
};
const _spotState = { pos: [0, 0, 0], dir: [0, 0, -1], right: [1, 0, 0] };
Game.getSpot = function () {
  const fo = Game.flashObj;
  if (!fo.held) return _spotState;
  const h = fo.held;
  // beam leaves the visible lens, pointing along the hand's aim ray
  _spotState.pos = M4.point(fo.model, FL_LENS);
  _spotState.dir = h.rayD;
  _spotState.right = h.right;
  return _spotState;
};
// put down everything currently held (used when entering / leaving VR; returnHome restores initial spots)
Game.releaseHands = function (returnHome) {
  for (const o of Game.objs) {
    if (!o.held) continue;
    const hand = o.held; o.held = null;
    if (hand) { hand.held = null; hand.heldMode = null; hand.grabBtn = null; hand.laserOn = false; hand.laserIdle = 0; hand.spin = 0; hand.joyX = 0; hand.joyY = 0; hand.viewLock = false; hand.viewBasis = null; hand.viewP0 = null; hand.viewModel = null; hand.tip = false; }
    if (o.kind === 'kettle') Game.kettle.onStove = false;
    if (o.kind === 'cup') Game.cup.underFilter = false;
    if (returnHome) { o.pos = o.home.slice(); o.yaw = o.homeYaw; o.respawnT = 0; o.active = true; o.enabled = true; restModel(o); }
    else { dropToFloor(o, hand || { pos: o.pos, yaw: 0 }); o.model = M4.mul(M4.translation(o.pos[0], o.pos[1], o.pos[2]), M4.rotY(o.yaw)); objC(o); }
  }
  for (const h of Game.hands) {
    h.held = null; h.heldMode = null; h.grabBtn = null; h.laserOn = false; h.laserIdle = 0; h.grabDist = 0; h.spin = 0; h.grabYaw = 0;
    h.joyX = 0; h.joyY = 0; h.grabInput = false; h.prevGrab = false; h.btnTrig = false; h.btnSq = false; h.prevTrig = false; h.prevSq = false;
    h.tip = false; h.prevTip = false; h._stale = false; h.grace = 0; h.flt = null; h.jointMat = null; h.tether = false; h.grabOff = [0, 0, 0];
    h.viewLock = false; h.viewBasis = null; h.viewP0 = null; h.viewModel = null;
  }
};

// ---------- input actions ----------
Game.pick = function (hand) {
  let best = null, bestT = 4.3;
  for (const o of Game.objs) {
    if (!o.enabled || o.held || !o.active) continue;
    const t = raySphere(hand.rayO, hand.rayD, o.c, o.pickR);
    if (t >= 0 && t < bestT) { bestT = t; best = o; }
  }
  return { obj: best, t: best ? bestT : 4.3 };
};
// what can you currently do with an object? (all existing props are grabbable; clickable is the hook for buttons/levers)
Game.caps = function (o) {
  if (!o) return null;
  const grab = o.draggable !== false;
  const click = !!(o.clickable || o.onClick);
  return (grab || click) ? { grab, click } : null;
};
Game.clickAction = function (hand, o) {
  if (!o || !(o.clickable || o.onClick)) return false;
  if (o.onClick) o.onClick(hand, o);
  if (Game.sfx.click) Game.sfx.click();
  return true;
};
// start carrying an object either tethered on the laser ('laser') or in the hand ('hand')
Game.grabObject = function (hand, o, mode, btn, hitT) {
  if (!o || o.held || hand.held || o.draggable === false) return false;
  o.held = hand; hand.held = o; hand.heldMode = mode; hand.grabBtn = btn || 'squeeze';
  hand.laserOn = false; hand.laserIdle = 0; hand.joyX = 0; hand.joyY = 0;
  if (!hand.xr) {
    // desktop: view-locked carry anchored on the exact ray hit point (zero snap on grab, steady when turning)
    hand.tether = true; hand.viewLock = true;
    hand.grabDist = Math.min(hitT || 0, TETHER_MAX);
    const cb = _camBasis(hand.rayD);
    hand.viewBasis = M4.basis(cb.right[0], cb.right[1], cb.right[2], cb.up[0], cb.up[1], cb.up[2], -hand.rayD[0], -hand.rayD[1], -hand.rayD[2], 0, 0, 0);
    hand.viewP0 = V.add(hand.rayO, V.scale(hand.rayD, hand.grabDist));
    hand.viewModel = M4.mul(M4.translation(o.pos[0], o.pos[1], o.pos[2]), M4.rotY(o.yaw || 0));
    hand.grabOff = [0, 0, 0]; hand.grabYaw = 0; hand.spin = 0;
  } else if (mode === 'laser') {
    // XR laser tether: anchor on the exact point the ray hit; the centre keeps its world offset from that point -> zero snap at grab
    hand.tether = true; hand.viewLock = false;
    hand.grabDist = Math.min(hitT || 0, TETHER_MAX);
    const P = V.add(hand.rayO, V.scale(hand.rayD, hand.grabDist));
    hand.grabOff = V.sub(o.c, P);
    hand.grabYaw = o.kind === 'flash' ? yawTo(hand.rayD[0], hand.rayD[2]) : (o.yaw || 0);
    hand.spin = 0;
    hand.laserOn = true;
  } else {
    hand.tether = false; hand.viewLock = false; hand.viewBasis = null; hand.viewP0 = null; hand.viewModel = null;
  }
  hand.tip = false; hand.prevTip = false;
  if (o.kind === 'kettle') Game.kettle.onStove = false;
  else if (o.kind === 'cup') Game.cup.underFilter = false;
  Game.sfx.grab();
  return true;
};
// squeeze / hand grab: nearest grabbable within reach of the grip (quadratic falloff is fine at this range)
Game.tryGrabHand = function (hand) {
  if (Game.death.state !== 'alive' || hand.held) return false;
  const a = hand.xr ? hand.pos : hand.rayO;
  const gx = a[0], gy = a[1], gz = a[2];
  let best = null, bd = 1e9;
  for (const o of Game.objs) {
    if (!o.enabled || o.held || !o.active || o.draggable === false) continue;
    const c = o.c;
    const d = Math.hypot(c[0] - gx, c[1] - gy, c[2] - gz);
    if (d < HAND_REACH + (o.pickR || 0.2) && d < bd) { bd = d; best = o; }
  }
  return best ? Game.grabObject(hand, best, 'hand', 'squeeze') : false;
};
// desktop / legacy entry points: ray-pick along the aim, carry at the grabbed distance along the crosshair ray
Game.onTriggerDown = function (hand) {
  if (Game.death.state !== 'alive' || hand.held) return false;
  const hit = Game.pick(hand);
  if (!hit.obj) return false;
  const caps = Game.caps(hit.obj);
  if (caps && caps.click && !caps.grab) return Game.clickAction(hand, hit.obj);
  return Game.grabObject(hand, hit.obj, 'hand', 'trigger', hit.t);
};
Game.onTriggerUp = function (hand) { Game.releaseHeld(hand); };
Game.releaseHeld = function (hand) {
  const o = hand.held; if (!o) return;
  hand.held = null; o.held = null;
  hand.heldMode = null; hand.grabBtn = null; hand.tether = false;
  hand.viewLock = false; hand.viewBasis = null; hand.viewP0 = null; hand.viewModel = null;
  hand.tip = false; hand.prevTip = false;
  hand.laserOn = false; hand.laserIdle = 0; hand.spin = 0; hand.joyX = 0; hand.joyY = 0;
  if (Game.death.state !== 'alive') { dropToFloor(o, hand); if (o.kind === 'kettle') Game.kettle.onStove = false; if (o.kind === 'cup') Game.cup.underFilter = false; return; }
  const hp = o.pos;
  if (o.kind === 'log') {
    const fire = L.fire, dx = hp[0] - fire[0], dz = hp[2] - fire[2];
    if (dx * dx + dz * dz < 1.2 * 1.2 && hp[1] > 0.1 && hp[1] < 2.1) {
      Game.fire.fuel = Math.min(6, Game.fire.fuel + 1);
      Game.sfx.placeLog();
      for (let i = 0; i < 26; i++) { const a = rand(0, TAU); Game.glow.spawn(fire[0] + rand(-0.2, 0.2), 0.7 + rand(0, 0.3), fire[2] + rand(-0.15, 0.15), Math.cos(a) * rand(0.4, 1.8), rand(0.8, 2.8), Math.sin(a) * rand(0.3, 1.2), rand(0.5, 1.2), rand(0.02, 0.04), 0.006, [1.0, 0.62, 0.22], 1.0, 1.2, 0.6); }
      o.active = false; o.enabled = false; o.respawnT = 2.2; o.pos = o.home.slice(); o.yaw = o.homeYaw;
      return;
    }
    dropToFloor(o, hand); Game.sfx.drop(); return;
  }
  if (o.kind === 'kettle') {
    const B = L.burner, dx = hp[0] - B[0], dz = hp[2] - B[2];
    if (dx * dx + dz * dz < 0.55 * 0.55 && hp[1] > 0.72 && hp[1] < 1.5) {
      o.pos = [B[0], 0.993, B[2]]; o.yaw = 0; o.model = M4.mul(M4.translation(B[0], 0.993, B[2]), M4.rotY(0)); Game.kettle.onStove = true;
      // an emptied kettle set back on the stove has been refilled from the water jug
      // setting the kettle back on the stove tops it up from the jug (cold water brings the boil down a bit)
      if (Game.kettle.water < 0.995) { Game.kettle.water = 1; Game.kettle.boil = Math.min(Game.kettle.boil, 0.5); }
      Game.sfx.clunk(); return;
    }
    dropToFloor(o, hand); Game.kettle.onStove = false; Game.sfx.drop(); return;
  }
  if (o.kind === 'cup') {
    const S = L.filterSlot, dx = hp[0] - S[0], dz = hp[2] - S[2];
    if (dx * dx + dz * dz < 0.46 * 0.46 && hp[1] > 0.8 && hp[1] < 1.5) {
      o.pos = [S[0], S[1], S[2]]; o.yaw = 0.5; o.model = M4.mul(M4.translation(S[0], S[1], S[2]), M4.rotY(0.5)); Game.cup.underFilter = true; Game.sfx.clunk(); return;
    }
    dropToFloor(o, hand); Game.cup.underFilter = false; Game.sfx.drop(); return;
  }
  if (o.kind === 'flash') { dropToFloor(o, hand); Game.flash.on = false; Game.sfx.drop(); return; }
  if (o.kind === 'gem') {
    const S = L.standTop, d = V.dist(hp, S);
    if (d < 0.62 && !Game.gem.placed) {
      o.pos = [S[0], S[1] + 0.03, S[2]]; o.yaw = 0; o.enabled = false; o.model = M4.mul(M4.translation(o.pos[0], o.pos[1], o.pos[2]), M4.rotY(0));
      Game.gem.placed = 1; startFireworks(); return;
    }
    dropToFloor(o, hand); Game.sfx.drop(); return;
  }
};

// ---------- yeti ----------
function updateYeti(dt, ctx) {
  const Y = Game.yeti, [yx, , yz] = L.yeti;
  const dx0 = 2 - yx, dz0 = 43.5 - yz, yaw = yawTo(dx0, dz0);
  const br = 1 + (Y.state === 'sleep' ? 0.035 * Math.sin(Game.time * 1.35) : 0);
  let m = M4.mul(M4.translation(yx, 0, yz), M4.rotY(yaw));
  m = M4.mul(m, M4.scaling(1, br, 1 + 0.012 * Math.sin(Game.time * 1.35)));
  if (Y.state === 'waking') {
    const t = Y.t;
    m = M4.mul(m, M4.rotZ(Math.sin(t * 38) * 0.025 * Math.min(1, t)));
    m = M4.mul(m, M4.translation(0, Math.min(0.35, t * 0.3), -Math.min(0.5, t * 0.5)));
  }
  Y.model = m;
  const eye = M4.point(m, [0, 1.04, -1.23]);
  Y.eye = eye;
  const spot = Game.getSpot();
  if (Y.state === 'sleep' && Game.death.state === 'alive') {
    let lit = false;
    if (Game.env.spotOn) {
      const to = V.sub(eye, spot.pos), d = V.len(to);
      if (d < 15) {
        const cosA = V.dot(V.scale(to, 1 / (d || 1)), spot.dir);
        if (cosA > 0.966) { Y.wake += dt * (0.62 + 0.85 * (1 - d / 15)); lit = true; }
      }
    }
    if (!lit) Y.wake = Math.max(0, Y.wake - dt * 0.32);
    if (Y.wake >= 1) { Y.state = 'waking'; Y.t = 0; Game.sfx.roar(); }
    Y.lit = lit;
  } else if (Y.state === 'waking') {
    Y.t += dt;
    if (Y.t > 1.55) { Y.state = 'sleep'; Y.t = 0; kill('yeti', 'light'); }
  }
  // wandering too close gets you eaten, asleep or awake
  if (Game.death.state === 'alive') {
    const ddx = ctx.headPos[0] - yx, ddz = ctx.headPos[2] - yz;
    if (ddx * ddx + ddz * ddz < YETI_EAT * YETI_EAT) { Y.state = 'sleep'; Y.wake = 0; Y.t = 0; kill('yeti', 'close'); }
  }
  Y.eyeTint = Y.state === 'waking' ? [1.0, 0.1, 0.05] : mixC([0.22, 0.32, 0.55], [1.0, 0.35, 0.1], clamp(Y.wake * 1.2, 0, 1));
  Y.eyeAmt = Y.state === 'waking' ? 2.2 : 0.55 + 0.9 * Y.wake + (Y.lit ? 0.35 : 0.12 * Math.sin(Game.time * 1.7));
}

// ---------- zombie ----------
function zombieLOS(ax, az, bx, bz) {
  // are there solid box colliders (walls, counters, hull) between these two ground points?
  for (let i = 1; i < 7; i++) {
    const t = i / 7, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    for (const c of World.colliders) if (c.t === 'b' && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) return false;
  }
  return true;
}
function updateZombie(dt, ctx) {
  const Z = Game.zombie, p = ctx.rigPos;
  if (!Z.pos) { Z.pos = [L.zombieSpawn[0], 0, L.zombieSpawn[2]]; Z.wp = 0; }
  if (Z.lastX === undefined) { Z.lastX = Z.pos[0]; Z.lastZ = Z.pos[2]; Z.stuckT = 0; Z.side = 1; Z.sideDir = 0; Z.sideTried = false; }
  Z.t += dt;
  const zone = Game.zone;
  const outside = zone === 'outdoor' || zone === 'cave';
  const dpx = p[0] - Z.pos[0], dpz = p[2] - Z.pos[2], dp = Math.hypot(dpx, dpz);
  let tx, tz, speed = 0.95, chasing = false;
  if (outside && dp < 15 && Game.death.state === 'alive') {
    tx = p[0]; tz = p[2]; speed = 1.5; chasing = true;
    if (dp < 6) speed = 1.85; // closes in, but running (10.0 m/s) still beats him
  } else {
    const wp = ZOMBIE_WP[(Z.wp || 0) % ZOMBIE_WP.length];
    const dwx = wp[0] - Z.pos[0], dwz = wp[1] - Z.pos[2];
    if (dwx * dwx + dwz * dwz < 0.8 * 0.8) Z.wp = ((Z.wp || 0) + 1) % ZOMBIE_WP.length;
    tx = wp[0]; tz = wp[1];
  }
  const dx = tx - Z.pos[0], dz = tz - Z.pos[2], dl = Math.hypot(dx, dz) || 1;
  if (dl > 0.25) {
    slideMove(Z.pos, (dx / dl) * speed * dt, (dz / dl) * speed * dt, 0.36, false);
    Z.yaw = Z.yaw + angleDiff(Z.yaw, yawTo(dx / dl, dz / dl)) * Math.min(1, dt * 5);
  }
  // unstick: if he barely moved while trying to walk, sidestep (chase) or skip this waypoint (patrol)
  const moved = Math.hypot(Z.pos[0] - Z.lastX, Z.pos[2] - Z.lastZ);
  if (moved < speed * dt * 0.3) Z.stuckT += dt; else Z.stuckT = Math.max(0, Z.stuckT - dt * 1.5);
  Z.lastX = Z.pos[0]; Z.lastZ = Z.pos[2];
  if (Z.stuckT > 0.45) {
    // push sideways in ONE consistent direction for a while instead of twitching back and forth
    if (!Z.sideDir) { Z.sideDir = Z.side || 1; Z.sideT = 1.1; }
    slideMove(Z.pos, (-dz / dl) * Z.sideDir * speed * dt * 2.4, (dx / dl) * Z.sideDir * speed * dt * 2.4, 0.36, false);
    Z.sideT -= dt;
    if (Z.sideT <= 0) {
      // still blocked after a full side-step: try the other side once, and skip patrol waypoints as a last resort
      if (!Z.sideTried) { Z.sideTried = true; Z.sideDir = -Z.sideDir; Z.sideT = 1.1; }
      else { Z.sideTried = false; Z.sideDir = 0; if (!chasing) Z.wp = ((Z.wp || 0) + 1) % ZOMBIE_WP.length; }
      Z.stuckT = 0.1;
    }
    Z.lastX = Z.pos[0]; Z.lastZ = Z.pos[2];
  } else { Z.sideDir = 0; Z.sideTried = false; }
  Z.bob = Math.abs(Math.sin(Z.t * 3.4)) * 0.07;
  Z.sway = Math.sin(Z.t * 1.7) * 0.13;
  Z.lean = 0.2 + Math.sin(Z.t * 2.3) * 0.05;
  // catch: needs to be close AND have a clear line (no grabbing through shed walls)
  if (Game.death.state === 'alive' && outside) {
    const dd = Math.hypot(p[0] - Z.pos[0], p[2] - Z.pos[2]);
    if (dd < 1.0 && p[1] < 0.9 && zombieLOS(Z.pos[0], Z.pos[2], p[0], p[2])) kill('zombie');
  }
}
function angleDiff(a, b) { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }

// ---------- fireworks ----------
function startFireworks() {
  const fw = Game.fw;
  fw.active = true; fw.showT = 0; fw.nextT = 0.05; fw.ring = 0; fw.rockets = []; fw.bursts = []; fw.foreverT = 4;
  Game.sfx.chime(); Game.sfx.whooshBig();
  Game.warmFlash = 0.4;
}
function launchRocket(big) {
  const fw = Game.fw, a = (fw.ring / 10) * TAU + 0.31;
  fw.ring++;
  const ox = Math.cos(a), oz = Math.sin(a);
  const x = L.statue[0] + ox * 4.7, z = L.statue[2] + oz * 4.7;
  const out = rand(0.6, 2.6);
  const col = PALETTE_FW[(Math.random() * PALETTE_FW.length) | 0];
  fw.rockets.push({ p: [x, 0.55, z], v: [ox * out + rand(-0.5, 0.5), rand(21, 29) * (big ? 1.1 : 1), oz * out + rand(-0.5, 0.5)], t: 0, ttl: rand(1.15, 1.75), col, big: !!big, sec: pick([[1, 0.5, 0.2], [0.6, 0.85, 1.0], [1, 1, 0.8]]) });
  Game.sfx.launch();
}
function burstRocket(r) {
  const fw = Game.fw, p = r.p, col = r.col, sec = r.sec;
  const n = r.big ? 120 : 72;
  // core flash
  for (let i = 0; i < 6; i++) Game.glow.spawn(p[0], p[1], p[2], rand(-0.5, 0.5), rand(-0.5, 0.5), rand(-0.5, 0.5), rand(0.12, 0.22), 0.75, 0.1, [1, 0.96, 0.86], 1.0, 0, 0.5);
  for (let i = 0; i < n; i++) {
    const u = rand(-1, 1), a = rand(0, TAU), s = Math.sqrt(1 - u * u), c = (i % 3 === 0) ? sec : col;
    const sp = rand(4.5, 9.5) * (r.big ? 1.15 : 1);
    Game.glow.spawn(p[0], p[1], p[2], s * Math.cos(a) * sp, u * sp, s * Math.sin(a) * sp, rand(1.1, 2.0), rand(0.15, 0.24), 0.03, c, 1.0, 2.4, 0.62);
  }
  // glitter
  for (let i = 0; i < 26; i++) {
    const u = rand(-1, 1), a = rand(0, TAU), s = Math.sqrt(1 - u * u), sp = rand(1, 4);
    Game.glow.spawn(p[0], p[1], p[2], s * Math.cos(a) * sp, u * sp, s * Math.sin(a) * sp, rand(1.6, 2.6), 0.055, 0.02, [1, 0.95, 0.8], 0.9, 1.4, 0.5);
  }
  fw.bursts.push({ p: p.slice(), col: col.slice(), t: 0, life: 1.25, power: r.big ? 1.3 : 1.0 });
  if (fw.bursts.length > 6) fw.bursts.shift();
  const d = V.dist(p, Game.headPos);
  Game.sfx.boom(clamp(1.25 - d / 170, 0.4, 1.15), 0, d / 343);
  if (Game.headPos[2] > 5) Game.shake = Math.min(0.5, Game.shake + 0.12);
}
function updateFireworks(dt, ctx) {
  const fw = Game.fw;
  if (fw.active) {
    fw.showT += dt;
    const showing = fw.showT < 62;
    fw.nextT -= dt;
    if (fw.nextT <= 0) {
      if (showing) {
        const finale = fw.showT > 52;
        const n = finale ? (Math.random() < 0.55 ? 2 : 3) : 1;
        for (let i = 0; i < n; i++) launchRocket(finale);
        fw.nextT = finale ? rand(0.16, 0.3) : rand(0.34, 0.72);
      } else {
        launchRocket(true); fw.nextT = rand(6, 10);
      }
      if (showing && fw.showT < 1) fw.nextT = rand(0.2, 0.5);
    }
  }
  for (let i = fw.rockets.length - 1; i >= 0; i--) {
    const r = fw.rockets[i];
    r.t += dt; r.v[1] -= 3.5 * dt;
    r.p[0] += r.v[0] * dt; r.p[1] += r.v[1] * dt; r.p[2] += r.v[2] * dt;
    // trail
    emitRate('rtrail', 110, dt, () => {
      Game.glow.spawn(r.p[0] + rand(-0.06, 0.06), r.p[1] + rand(-0.1, 0.0), r.p[2] + rand(-0.06, 0.06), rand(-0.5, 0.5), rand(-1.5, -0.2), rand(-0.5, 0.5), rand(0.35, 0.8), 0.1, 0.02, [1.0, 0.72, 0.32], 0.8, 0.6, 0.5);
    });
    Game.glow.spawn(r.p[0], r.p[1], r.p[2], 0, 0, 0, 0.06, 0.22, 0.12, [1.0, 0.92, 0.7], 1.0, 0, 0);
    if (r.t >= r.ttl || r.v[1] <= 0) { burstRocket(r); fw.rockets.splice(i, 1); }
  }
  for (let i = fw.bursts.length - 1; i >= 0; i--) { fw.bursts[i].t += dt; if (fw.bursts[i].t > fw.bursts[i].life) fw.bursts.splice(i, 1); }
  if (Game.shake > 0) Game.shake = Math.max(0, Game.shake - dt * 0.9);
  const sparkle = Game.gem.placed ? 0.5 + 0.5 * Math.sin(Game.time * 3.1) : 0;
  Game.gemSpark = sparkle;
};

// ---------- lights ----------
function updateLights() {
  const t = Game.time, zone = Game.zone, head = Game.headPos;
  const Lc = [];
  const add = (p, c, r, bias) => Lc.push({ p, c, r, bias, d: Math.hypot(p[0] - head[0], p[1] - head[1], p[2] - head[2]) });
  const fl = fireFlicker(), fst = Game.fire.strength;
  add([0, 0.95, -4.3], [1.0 * fl * (0.35 + 2.3 * fst), 0.47 * fl * (0.3 + 2.3 * fst), 0.16 * fl * (0.3 + 2.3 * fst)], 6.5 + 5 * fst, 8);
  add([4.2, 2.45, -2.6], [1.0, 0.63, 0.3], 7, 4);
  add([0, 2.3, 6.9], [1.0, 0.6, 0.28], 8, 4);
  add([-11, 1.15, 15], [0.3, 0.72, 0.82], 8.5, 5);
  add([10.2, 2.0, 13.0], [1.0, 0.64, 0.3], 9, 4);
  add([-13.1, 2.0, 9.9], [1.0, 0.6, 0.28], 8.5, 4);
  const cf = 0.86 + 0.09 * Math.sin(t * 10.7) + 0.06 * Math.sin(t * 21.3 + 1);
  add([-12, 1.1, 27], [1.0 * cf, 0.52 * cf, 0.2 * cf], 7.5, 6);
  add([0, 2.8, 21], [0.2 + 0.12 * (Game.gemSpark || 0), 0.38, 0.68], 7.5, 4);
  // rave lights
  const beat = raveBeat();
  const cols = [[1.0, 0.2, 0.78], [0.2, 0.85, 1.0], [1.0, 0.8, 0.2]];
  const bi = Math.floor((Game.time * 126 / 60) / 2) % 3;
  const rc = mixC(cols[bi], cols[(bi + 1) % 3], 0.5 + 0.5 * Math.sin(Game.time * 0.9));
  const rp = [[13.2, 3.3, 21.3], [16.8, 3.5, 28.8], [12.3, 2.4, 26.3]];
  for (let i = 0; i < 3; i++) {
    const k = (0.35 + 2.1 * beat.pulse) * (i === 2 ? 0.8 + 0.4 * Math.sin(t * 3 + 1) : 1);
    add(rp[i], [rc[0] * k, rc[1] * k, rc[2] * k], 12, 16);
  }
  // firework flashes (latest 2)
  const bs = Game.fw.bursts;
  for (let i = Math.max(0, bs.length - 2); i < bs.length; i++) {
    const b = bs[i], k = clamp(1 - b.t / b.life, 0, 1), inten = 3.2 * b.power * (0.25 + k * k * 2.2) * (b.t < 0.06 ? 1.6 : 1);
    add(b.p, [b.col[0] * inten, b.col[1] * inten, b.col[2] * inten], 42, 80);
  }
  // keep only lights that can matter here, then the 10 most relevant (shader handles up to 12)
  const keep = Lc.filter(l => l.bias >= 6 || l.d < 34);
  keep.sort((a, b) => (b.bias - b.d * 0.35) - (a.bias - a.d * 0.35));
  Game.lightsOut = keep.slice(0, 10);
}

// ---------- stories ----------
const TELLER_ANIM = {
  Moth: { phase: 0.0, arm: 'armR', armAmp: 0.82, arm2Amp: 0.11, arm2Rate: 0.83, bodyAmp: 0.055, bobAmp: 0.010, nodAmp: 0.12, speed: 1.70, roll: 0.32 },
  Rusty: { phase: 1.25, arm: 'armL', armAmp: 0.78, arm2Amp: 0.10, arm2Rate: 0.77, bodyAmp: 0.045, bobAmp: 0.009, nodAmp: 0.10, speed: 1.25, roll: 0.30 },
  Pannier: { phase: 2.15, arm: 'armL', armAmp: 0.95, arm2Amp: 0.16, arm2Rate: 0.90, bodyAmp: 0.050, bobAmp: 0.010, nodAmp: 0.11, speed: 1.85, roll: 0.28 },
  Soak: { phase: 3.35, arm: 'both', armAmp: 1.02, arm2Amp: 0.07, arm2Rate: 0.80, bodyAmp: 0.035, bobAmp: 0.009, nodAmp: 0.10, speed: 1.30, roll: 0.25 },
  Mud: { phase: 4.20, arm: 'armR', armAmp: 0.95, arm2Amp: 0.12, arm2Rate: 0.86, bodyAmp: 0.050, bobAmp: 0.011, nodAmp: 0.12, speed: 1.62, roll: 0.30 },
  Bassline: { phase: 0.55, arm: 'armR', armAmp: 0.22, arm2Amp: 0.10, arm2Rate: 0.80, bodyAmp: 0.040, bobAmp: 0.012, nodAmp: 0.10, speed: 1.40, roll: 0.20, beat: 2.1 },
  _default: { phase: 0, arm: 'armR', armAmp: 0.70, arm2Amp: 0.10, arm2Rate: 0.80, bodyAmp: 0.040, bobAmp: 0.009, nodAmp: 0.10, speed: 1.50, roll: 0.28 },
};
function poseTellerArm(t, side, main, bodyM, A, w, p, open, v) {
  const rig = t.rig, sh = rig.shoulders[side], hip = rig.hip, s = side === 'armL' ? -1 : 1;
  let pitch = 0, roll = 0, yaw = 0;
  if (A.beat) {
    const bp = p * A.beat * TAU;
    if (main) {
      const b = Math.sin(bp);
      pitch = w * (0.04 + 0.05 * open + 0.035 * b);
      roll = w * (0.16 * b + s * 0.06 + s * 0.06 * open);
    } else {
      const b = Math.max(0, Math.sin(bp + 1.3));
      pitch = w * (0.04 + 0.10 * b + 0.05 * open);
      roll = s * w * 0.06;
    }
  } else if (A.arm === 'both') {
    const ph = A.phase + (side === 'armL' ? 0 : PI);
    const beat = Math.max(0, Math.sin(p * A.speed + ph));
    pitch = w * A.armAmp * (0.34 + 0.34 * beat + 0.32 * open);
    roll = s * w * A.armAmp * (A.roll || 0.2) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p * A.speed * 0.8 + ph + 0.8)));
    yaw = w * 0.08 * Math.sin(p * A.speed * 0.7 + ph + 1.3);
  } else if (main) {
    const beat = Math.max(0, Math.sin(p * A.speed + A.phase));
    pitch = w * A.armAmp * (0.35 + 0.30 * beat + 0.35 * open) * v;
    roll = s * w * A.armAmp * (A.roll || 0.2) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p * A.speed * 0.8 + A.phase + 0.8)));
    yaw = w * 0.10 * Math.sin(p * A.speed * 0.7 + A.phase + 1.3);
  } else {
    const beat = Math.max(0, Math.sin(p * A.speed * A.arm2Rate + A.phase + 2.1));
    pitch = w * A.arm2Amp * (0.18 + 0.30 * beat + 0.20 * open);
    roll = s * w * A.arm2Amp * 0.5 * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(p * A.speed * A.arm2Rate * 0.8 + A.phase + 0.5)));
  }
  const off = [sh[0] - hip[0], sh[1] - hip[1], sh[2] - hip[2]];
  const delta = M4.mul(M4.mul(M4.rotZ(roll), M4.rotX(pitch)), M4.rotY(yaw));
  M4.copy(M4.mul(M4.mul(bodyM, M4.translation(off[0], off[1], off[2])), delta), t.mats[side]);
}
function poseTeller(t) {
  const rig = t.rig, mats = t.mats, A = TELLER_ANIM[t.name] || TELLER_ANIM._default;
  const w = t.talk || 0, p = t.storyT || 0, ph = A.phase || 0, v = 0.85 + 0.07 * ((t.idx | 0) % 4);
  const open = smoothstep(0.05, 0.7, p) * (1 - smoothstep(2.4, 3.8, p));
  M4.copy(rig.base, mats.lower);
  const hip = rig.hip;
  let lean, roll, bob;
  if (A.beat) {
    const bp = p * A.beat * TAU, b = Math.sin(bp);
    lean = -w * (A.bodyAmp + 0.015 * Math.abs(b));
    roll = w * A.bodyAmp * 0.9 * Math.sin(bp * 0.5 + ph);
    bob = w * A.bobAmp * 2.2 * b;
  } else {
    lean = -w * A.bodyAmp * (0.38 + 0.32 * Math.max(0, Math.sin(p * A.speed + ph + 0.4)) + 0.30 * open);
    roll = w * A.bodyAmp * 0.42 * Math.sin(p * A.speed * 0.55 + ph + 1.15);
    bob = w * A.bobAmp * Math.sin(p * A.speed * 1.9 + ph);
  }
  const hipM = M4.mul(rig.base, M4.translation(hip[0], hip[1] + bob, hip[2]));
  const bodyM = M4.mul(hipM, M4.mul(M4.rotZ(roll), M4.mul(M4.rotX(lean), M4.rotY(w * A.bodyAmp * 0.35 * Math.sin(p * A.speed * 0.7 + ph + 2.0)))));
  M4.copy(bodyM, mats.torso);
  const neckOff = [rig.neck[0] - hip[0], rig.neck[1] - hip[1], rig.neck[2] - hip[2]];
  let nod, turn, tilt;
  if (A.beat) {
    const b = Math.sin(p * A.beat * TAU + 0.4);
    nod = -w * (0.035 + 0.035 * b);
    turn = w * 0.07 * Math.sin(p * A.speed * 0.6 + ph + 1.9);
    tilt = w * 0.045 * Math.sin(p * A.speed * 0.8 + ph + 2.6);
  } else {
    const nodWave = 0.35 + 0.25 * Math.sin(p * A.speed * 1.65 + ph + 0.7) + 0.22 * Math.sin(p * A.speed * 2.85 + ph + 0.1) + 0.35 * open;
    nod = -w * A.nodAmp * nodWave;
    turn = w * 0.10 * Math.sin(p * A.speed * 0.63 + ph + 1.9);
    tilt = w * 0.055 * Math.sin(p * A.speed * 0.9 + ph + 2.6);
  }
  const headM = M4.mul(M4.mul(bodyM, M4.translation(neckOff[0], neckOff[1], neckOff[2])), M4.mul(M4.mul(M4.rotZ(tilt), M4.rotX(nod)), M4.rotY(turn)));
  M4.copy(headM, mats.head);
  t.head = M4.point(headM, rig.bubbleLocal);
  poseTellerArm(t, 'armL', A.arm === 'armL' || A.arm === 'both', bodyM, A, w, p, open, v);
  poseTellerArm(t, 'armR', A.arm === 'armR' || A.arm === 'both', bodyM, A, w, p, open, v);
}
function updateStories(dt, ctx) {
  // only the closest teller in range speaks, so bubbles never pile up on each other or on signs
  let nearest = null, nd = 4.7;
  const canTalk = Game.death.state === 'alive' && Game.zone !== 'cave';
  if (canTalk) {
    for (const tl of World.tellers) {
      const d = V.dist(tl.head, ctx.headPos);
      if (d < nd) { nd = d; nearest = tl; }
    }
  }
  for (const tl of World.tellers) {
    const speaking = tl === nearest;
    if (speaking) {
      tl.timer -= dt;
      if (tl.timer <= 0) {
        tl.idx = (tl.idx + 1) % tl.lines.length;
        const line = tl.lines[tl.idx];
        tl.timer = 6.5 + line.length * 0.05; // long stories stay up long enough to read
        tl.storyT = 0;
        const cv = makeSpeechCanvas(tl.name, line);
        if (tl.tex) Game.renderer.deleteTexture(tl.tex);
        tl.tex = Game.renderer.makeTexture(cv);
        tl.h = tl.w * cv.height / cv.width;
        if (Game.sfx && Game.sfx.speak) Game.sfx.speak(tl.name, line, tl.idx, V.dist(tl.head, ctx.headPos));
      } else tl.storyT = (tl.storyT || 0) + dt;
      tl.talk = damp(tl.talk || 0, 1, 8, dt);
      tl.alpha = damp(tl.alpha, 1, 6, dt);
    } else {
      tl.talk = damp(tl.talk || 0, 0, 7, dt);
      if (tl.talk < 0.004) tl.talk = 0;
      tl.alpha = damp(tl.alpha, 0, 9, dt);
      if (tl.alpha < 0.03) tl.timer = 0; // next visit starts a fresh story
    }
    poseTeller(tl);
    if (tl.alpha > 0.02 && tl.tex) {
      const d = V.dist(tl.head, ctx.headPos);
      const dx = ctx.headPos[0] - tl.head[0], dz = ctx.headPos[2] - tl.head[2];
      const l = Math.hypot(dx, dz) || 1, rx = dz / l, rz = -dx / l;
      const w = tl.w, h = tl.h, cx = tl.head[0], cy = tl.head[1] + 0.34 + h * 0.5, cz = tl.head[2];
      tl.alphaDraw = tl.alpha * clamp((4.9 - d) / 0.9, 0, 1);
      tl.model = new Float32Array([rx * w, 0, rz * w, 0, 0, h, 0, 0, dx / l, 0, dz / l, 0, cx, cy, cz, 1]);
    } else tl.alphaDraw = 0;
  }
}

// ---------- audio state ----------
function updateAudio(dt, ctx, zone, gust) {
  const sfx = Game.sfx; if (!sfx || !sfx.ready) return;
  const st = sfx.state, head = ctx.headPos;
  const outdoor = zone === 'outdoor';
  st.wind = outdoor ? 1 : zone === 'lodge' ? 0.1 : zone === 'rave' ? 0.06 : zone === 'igloo' ? 0.32 : 0.38;
  st.fire = clamp(Game.fire.strength, 0, 1);
  st.fireNear = zone === 'lodge' ? nearFactor([0, 0.8, -4.4], head, 28) : nearFactor([0, 0.8, -4.4], head, 90) * 0.5;
  const kp = M4.point(Game.kettleObj.model, KETTLE_SPOUT);
  const kd = V.dist(kp, head);
  st.kettle = smoothstep(0.82, 1.0, Game.kettle.boil) * (Game.kettle.water > 0.01 ? 1 : 0);
  st.kettleNear = clamp(1.15 / (1 + kd * kd * 0.08), 0, 1);
  st.pour = Game.kettle.pour;
  st.brew = Game.kettle.onStove ? clamp(Game.kettle.boil * 1.2, 0, 1) * clamp(1 / (1 + kd * kd * 0.05), 0, 1) : 0;
  const zp = Game.zombie.pos;
  const dz = zp ? Math.hypot(zp[0] - head[0], zp[2] - head[2]) : 99;
  st.zombieNear = clamp(1 - dz / 17, 0, 1) * (zone === 'lodge' ? 0.2 : 1);
  // rave
  const F = L.fuselage;
  const inside = zone === 'rave';
  const dc = Math.hypot(ctx.rigPos[0] - F.x, ctx.rigPos[2] - 26);
  let far = clamp(1 - (dc - 3.5) / 27, 0, 1); far = far * far * 0.72;
  st.raveIn = inside ? 1 : 0;
  st.raveFar = inside ? 0 : far;
  sfx.update(dt); // drive all continuous gains (music, wind, crackle timers, whistle, zombie groans)
}

// ---------- death & reset ----------
function kill(cause, how) {
  const D = Game.death;
  if (D.state !== 'alive') return;
  D.state = 'dying'; D.t = 0; D.cause = cause; D.how = how || '';
  const dtm = App.xr.active ? Game.deathTex.xr : Game.deathTex.desktop;
  D.tex = cause === 'yeti' ? (how === 'close' ? dtm.yetiClose : dtm.yetiLight) : dtm.zombie;
  D.shown = false;
  const ctxv = Game.viewCtx;
  D.fwd = ctxv.headFwd.slice(); D.pos = V.add(ctxv.headPos, V.scale(ctxv.headFwd, 1.5));
  D.right = ctxv.headRight.slice(); D.up = ctxv.headUp.slice();
  if (Game.sfx && Game.sfx.stopSpeech) Game.sfx.stopSpeech();
  Game.sfx.sting(cause);
  Game.shake = 0.6;
  // drop whatever is held and cancel laser / tether state
  for (const h of Game.hands) {
    if (h.held) { const o = h.held; h.held = null; o.held = null; dropToFloor(o, h); if (o.kind === 'kettle') Game.kettle.onStove = false; if (o.kind === 'cup') Game.cup.underFilter = false; }
    h.heldMode = null; h.grabBtn = null; h.tether = false; h.viewLock = false; h.viewBasis = null; h.viewP0 = null; h.viewModel = null; h.tip = false; h.prevTip = false; h.laserOn = false; h.laserIdle = 0; h.spin = 0; h.joyX = 0; h.joyY = 0;
    h.btnTrig = false; h.btnSq = false; h.prevTrig = false; h.prevSq = false;
  }
}
Game.catching = false;
function updateDeath(dt, ctx) {
  const D = Game.death;
  if (D.state === 'alive') return;
  D.t += dt;
  if (D.state === 'revive' && D.t > REVIVE_TIME) { D.state = 'alive'; D.t = 0; }
}
// the death caption stays up until the player clicks / pulls the trigger
Game.respawn = function () {
  const D = Game.death;
  if (D.state !== 'dying' || D.t < DEATH_FADE) return false;
  resetWorld();
  D.state = 'revive'; D.t = 0;
  if (Game.onRespawn) Game.onRespawn();
  return true;
};
function resetWorld() {
  const K = Game.kettle, C = Game.cup, F = Game.fire, Y = Game.yeti, Z = Game.zombie, fw = Game.fw;
  if (Game.sfx && Game.sfx.stopSpeech) Game.sfx.stopSpeech();
  F.fuel = 2;
  K.boil = 0; K.water = 1; K.onStove = false; K.tip = 0; K.pour = 0;
  C.fill = 0; C.underFilter = false; C.sipT = 0; C.sipCd = 0; C.tilt = 0;
  Game.gem.placed = 0;
  for (const o of Game.objs) {
    o.held = null; o.enabled = true; o.active = true; o.pos = o.home.slice(); o.yaw = o.homeYaw; o.respawnT = 0;
    restModel(o);
  }
  fw.active = false; fw.rockets = []; fw.bursts = []; fw.showT = 0;
  Y.state = 'sleep'; Y.wake = 0; Y.t = 0;
  Z.pos = [L.zombieSpawn[0], 0, L.zombieSpawn[2]]; Z.wp = 0; Z.yaw = 0; Z.t = rand(0, 10);
  Z.lastX = undefined; Z.lastZ = undefined; Z.stuckT = 0; Z.side = 1;
  for (const h of Game.hands) {
    h.held = null; h.heldMode = null; h.grabBtn = null; h.laserOn = false; h.laserIdle = 0; h.grabDist = 0; h.spin = 0; h.grabYaw = 0;
    h.tether = false; h.grabOff = [0, 0, 0]; h.joyX = 0; h.joyY = 0; h.grabInput = false; h.prevGrab = false; h.prevTrig = false; h.prevSq = false; h.btnTrig = false; h.btnSq = false;
    h.viewLock = false; h.viewBasis = null; h.viewP0 = null; h.viewModel = null; h.tip = false; h.prevTip = false;
    h.raise = 0; h.flt = null;
  }
  for (const tl of World.tellers) { tl.timer = 0; tl.alpha = 0; tl.alphaDraw = 0; tl.talk = 0; tl.storyT = 0; poseTeller(tl); }
  if (World.dancer) { const dn = World.dancer; dn.t = 0; dn.puke = 0; dn.puddle = 0; dn.puking = false; dn.phase = 'dance'; dn.sfxT = 0; poseDancer(dn); }
  const D = Game.iglooDream;
  if (D) { D.alpha = 0; D.visible = false; D.near = false; D.phase = 0; D.drawClock = DREAM_FRAME; D.bob = 0; }
  Game.warmFlash = 0; Game.shake = 0; Game.acc = {};
}

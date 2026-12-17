// World layout constants, colliders, and builders part 1: terrain, flora, bikes, lodge, kitchen, hot tub, sheds.
const L = {
  spawn: [0, 0, 3.2], spawnYaw: 0,
  fire: [0, 0.62, -4.5],
  burner: [3.3, 0.995, -4.5],
  filterSlot: [5.18, 0.95, -2.35],
  cupStart: [5.2, 0.95, -1.45],
  kettleStart: [4.6, 0.95, -4.5],
  hotTub: [-11, 0, 15],
  woodShed: [11, 0, 13],
  bikeShed: [-17, 0, 9],
  statue: [0, 0, 21],
  standTop: [3.7, 1.1, 21],
  igloo: [-12, 0, 27],
  fuselage: { x: 15, z0: 16, z1: 36, cy: 2.6, r: 2.9, floorY: 0.45, doorZ0: 23.9, doorZ1: 28.1 },
  raveCenter: [15, 26],
  caveMouth: [2, 0, 38],
  chamber: [2, 0, 46.5],
  table: [-1.7, 0, 35.5],
  flashlightStart: [-1.6, 0.93, 35.5],
  yeti: [3.3, 0, 48.3],
  gem: [5.0, 1.0, 47.9],
  zombieSpawn: [-19, 0, 33.5],
  logSpawns: [[9.62, 0.66, 12.75], [9.62, 0.66, 13.3], [9.62, 0.66, 13.85]],
};

const PAL = {
  snow: [0.62, 0.68, 0.83], snowDim: [0.46, 0.52, 0.68], snowTop: [0.74, 0.80, 0.93],
  wood: [0.27, 0.16, 0.09], woodDark: [0.15, 0.09, 0.055], woodLight: [0.44, 0.30, 0.17], woodWarm: [0.36, 0.22, 0.11],
  floor: [0.28, 0.18, 0.10],
  stone: [0.27, 0.28, 0.33], stoneDark: [0.15, 0.15, 0.18], rock: [0.42, 0.47, 0.62], rockDark: [0.27, 0.32, 0.46],
  pine: [0.04, 0.10, 0.09], pineSnow: [0.36, 0.44, 0.58],
  iron: [0.065, 0.065, 0.075], steel: [0.55, 0.60, 0.68], rubber: [0.035, 0.035, 0.045],
  ice: [0.52, 0.76, 0.94], iceLight: [0.80, 0.92, 1.0], iceDeep: [0.28, 0.52, 0.84],
  window: [1.0, 0.62, 0.26], ember: [1.0, 0.45, 0.12], cream: [0.86, 0.80, 0.68],
  neonCyan: [0.35, 0.9, 1.0], neonPink: [1.0, 0.3, 0.75], neonYellow: [1.0, 0.85, 0.25], neonOrange: [1.0, 0.55, 0.18],
};

const World = {
  colliders: [], signs: [], tellers: [], logSpawns: L.logSpawns.slice(),
  bounds: { x0: -26, x1: 26, z0: -13, z1: 37.0 },
};
function colBox(x0, x1, z0, z1) { World.colliders.push({ t: 'b', x0, x1, z0, z1 }); }
function colCircle(x, z, r) { World.colliders.push({ t: 'c', x, z, r }); }
function colRing(x, z, r, band, gap) { World.colliders.push({ t: 'r', x, z, r, band, gap }); }
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function sh(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }

// ---------- terrain ----------
function buildTerrain(g) {
  const gc = [0.40, 0.46, 0.62];
  g.quad([-75, 0, 90], [75, 0, 90], [75, 0, -30], [-75, 0, -30], gc);
  // packed snow paths
  const pathC = [0.52, 0.57, 0.70];
  const path = (ax, az, bx, bz, w) => {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, y = 0.02;
    g.quad([ax - nx, y, az - nz], [ax + nx, y, az + nz], [bx + nx, y, bz + nz], [bx - nx, y, bz - nz], pathC);
  };
  path(0, 5.5, 0, 19, 2.6);
  path(0, 19, 2, 37.6, 2.6);
  path(-2, 13, -10.2, 15, 2.0);
  path(2, 16, 9.2, 13.4, 2.0);
  path(-3, 10, -13.2, 9.2, 2.0);
  path(1, 21, 11.6, 26, 2.2);
  path(-2, 22, -7.4, 26.8, 2.0);
  // snow drifts (flattened spheres)
  const drifts = [
    [-22, 3, 5, 1.5], [-23, 15, 4.5, 1.3], [-21, 31, 5, 1.6], [-14, 35, 4, 1.2], [-6, 35.8, 3.4, 1.0],
    [8, 35, 4, 1.2], [16, 35.5, 4.5, 1.4], [22, 31, 5, 1.5], [23, 21, 4.5, 1.2], [23, 11, 4, 1.3], [21, 2, 5, 1.5],
    [-8, 7.2, 2.2, 0.7], [7.5, 6.5, 2.4, 0.7], [8.5, 20, 2.6, 0.8], [-6.5, 18, 2.4, 0.7], [6.5, 31.5, 2.8, 0.9],
    [-15, 19.5, 3.2, 0.9], [20, 19, 3.2, 0.9], [-10, 1, 3, 0.8], [10, -6, 4, 1.0], [-14, -5, 4, 1.2],
    [0, -9.5, 6, 1.2], [17, -8, 4.5, 1.2], [-19, 38, 5, 1.6], [10, 38.5, 4, 1.5],
  ];
  for (const [x, z, s, h] of drifts) {
    g.push(); g.translate(x, -0.15, z); g.rotY(hash(x + z * 2.3) * 6); g.scale(s, h, s * 0.7); g.sphere(1, 9, 5, PAL.snow); g.pop();
  }
  // pines
  const pineSpots = [
    [-24, -3, 6.5], [-21, 2, 5.5], [-24.5, 9, 7], [-23.5, 20, 6], [-24, 27, 7.5], [-19, 32.5, 5.5], [-23, 35, 6.5],
    [24, -2, 6.5], [22, 5, 5.5], [24.5, 15, 7], [24, 29, 6.5], [19, 34, 5.5], [23.5, 36, 6.5],
    [-9, -11, 6], [8, -11.5, 7], [-2, -12, 5.5], [15, -10, 6], [-17, -9, 5.5], [21, -8, 6.5], [-23, -8, 7],
    [-17, 22, 4.2], [19.5, 13.5, 4.5], [7.5, 35.8, 4.6], [-5.2, 35.2, 4.4], [26, 22, 6.5], [-10, 38, 6.5],
  ];
  for (let i = 0; i < pineSpots.length; i++) { const [x, z, h] = pineSpots[i]; addPine(g, x, z, h, i); }
  // distant ridge peaks
  const peaks = [[-34, 70, 24, 32], [-12, 86, 30, 40], [20, 88, 32, 44], [46, 72, 26, 36], [-58, 50, 24, 30], [60, 52, 26, 30],
    [-40, -32, 26, 26], [-6, -40, 30, 24], [30, -34, 28, 28], [58, 10, 24, 28], [-60, 8, 24, 26]];
  for (const [x, z, r, h] of peaks) {
    g.push(); g.translate(x, -1, z); g.rotY(hash(x) * 5); g.cone(r, h, 7, PAL.rockDark, { capBot: false }); g.pop();
    g.push(); g.translate(x, h * 0.62 - 1, z); g.rotY(hash(x + 3) * 5); g.cone(r * 0.42, h * 0.42, 7, [0.30, 0.36, 0.50], { capBot: false }); g.pop();
  }
}
function addPine(g, x, z, h, seed) {
  const s = h / 6;
  g.push(); g.translate(x, 0, z); g.rotY(hash(seed * 7.3) * 6);
  const k = 0.8 + hash(seed * 2.1) * 0.4;
  g.cyl(0.16 * s, 0.11 * s, h * 0.26, 6, sh([0.20, 0.12, 0.07], k), { capTop: false });
  const tiers = [[0.20, 1.55, 2.3], [0.42, 1.15, 2.0], [0.62, 0.8, 1.7], [0.80, 0.46, 1.5]];
  for (let i = 0; i < tiers.length; i++) {
    const [f, r, th] = tiers[i];
    g.push(); g.translate(0, h * f, 0);
    g.cyl(r * s, r * 0.08 * s, th * s, 8, i === 3 ? PAL.pineSnow : sh(PAL.pine, k), { capBot: false, topColor: PAL.pineSnow });
    g.pop();
  }
  g.pop();
}

// ---------- bikes ----------
function addWheel(g, R, tire, rim, ice) {
  g.push(); g.rotX(PI / 2);
  g.torus(R - tire, tire, 16, 6, ice ? PAL.ice : PAL.rubber);
  if (!ice) g.torus(R - tire * 2.2, rim * 0.42, 14, 4, PAL.steel);
  g.pop();
  if (!ice) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI;
      g.tube([Math.cos(a) * (R - tire * 1.6), Math.sin(a) * (R - tire * 1.6), 0], [-Math.cos(a) * (R - tire * 1.6), -Math.sin(a) * (R - tire * 1.6), 0], 0.006, [0.5, 0.53, 0.6], 4);
    }
  }
  g.push(); g.rotX(PI / 2); g.cyl(0.028, 0.028, 0.09, 6, ice ? PAL.iceLight : PAL.steel, { y0: -0.045 }); g.pop();
}
function addBike(g, x, y, z, yaw, o) {
  o = o || {};
  const style = o.style || 'fixie', ice = !!o.ice, sc = o.scale || 1;
  const frame = ice ? PAL.ice : (o.frame || [0.75, 0.15, 0.12]);
  const accent = ice ? PAL.iceLight : (o.accent || [0.10, 0.10, 0.12]);
  const metal = ice ? PAL.iceLight : PAL.steel, tubeC = ice ? PAL.ice : metal;
  const R = 0.32, fat = style === 'fat';
  const rear = [-0.50, R + (fat ? 0.02 : 0), 0], front = [0.50, R + (fat ? 0.02 : 0), 0];
  const BB = [-0.06, 0.30, 0], seatTop = [-0.22, 0.92, 0], headTop = [0.36, 0.94, 0], headBot = [0.41, 0.80, 0];
  g.push(); g.translate(x, y, z); g.rotY(yaw); g.scale(sc, sc, sc); if (o.lean) g.rotZ(o.lean);
  // wheels
  g.push(); g.translate(rear[0], rear[1], 0); addWheel(g, R, fat ? 0.062 : 0.032, 0.02, ice); g.pop();
  g.push(); g.translate(front[0], front[1], 0); addWheel(g, R, fat ? 0.062 : 0.032, 0.02, ice); g.pop();
  // frame
  const fr = 0.024, seg = ice ? 6 : 7;
  g.tube(BB, seatTop, fr, frame, seg);
  g.tube(seatTop, headTop, fr, frame, seg);
  g.tube(BB, headBot, fr + 0.004, frame, seg);
  g.tube(headBot, headTop, fr + 0.004, frame, seg);
  g.tube([0.46, 0.6, 0], front, fr * 0.85, frame, seg);
  g.tube(headBot, [0.46, 0.6, 0], fr * 0.9, frame, seg);
  g.tube(seatTop, rear, fr * 0.75, frame, seg);
  g.tube(BB, rear, fr * 0.8, frame, seg);
  if (style === 'tourer' || fat) { g.tube([seatTop[0], seatTop[1], 0.05], [rear[0], rear[1], 0.05], fr * 0.6, frame, seg); g.tube([seatTop[0], seatTop[1], -0.05], [rear[0], rear[1], -0.05], fr * 0.6, frame, seg); }
  // seatpost + saddle
  g.tube(seatTop, [-0.25, 1.0, 0], 0.018, tubeC, 6);
  g.push(); g.translate(-0.26, 1.02, 0); g.box(0.26, 0.05, 0.13, ice ? PAL.ice : accent); g.pop();
  // stem + bars
  g.tube(headTop, [0.37, 1.03, 0], 0.02, tubeC, 6);
  if (style === 'tourer') {
    g.tube([0.37, 1.03, -0.21], [0.37, 1.03, 0.21], 0.016, ice ? PAL.ice : accent, 6);
    for (const s of [-1, 1]) {
      const zz = s * 0.21;
      g.tube([0.37, 1.03, zz], [0.46, 1.02, zz], 0.016, ice ? PAL.ice : accent, 6);
      g.tube([0.46, 1.02, zz], [0.51, 0.95, zz], 0.016, ice ? PAL.ice : accent, 6);
      g.tube([0.51, 0.95, zz], [0.49, 0.88, zz], 0.016, ice ? PAL.ice : accent, 6);
      g.tube([0.49, 0.88, zz], [0.41, 0.86, zz], 0.016, ice ? PAL.ice : accent, 6);
    }
  } else {
    const hw = fat ? 0.30 : 0.25;
    g.tube([0.37, 1.03, -hw], [0.37, 1.03, hw], 0.017, ice ? PAL.ice : accent, 6);
    if (!ice) {
      g.push(); g.translate(0.37, 1.03, -hw + 0.05); g.rotX(PI / 2); g.cyl(0.024, 0.024, 0.1, 6, [0.08, 0.08, 0.09]); g.pop();
      g.push(); g.translate(0.37, 1.03, hw - 0.05); g.rotX(PI / 2); g.cyl(0.024, 0.024, 0.1, 6, [0.08, 0.08, 0.09]); g.pop();
    }
  }
  // chainring, cranks, pedals, chain
  g.push(); g.translate(BB[0], BB[1], 0.055); g.rotX(PI / 2); g.cyl(0.095, 0.095, 0.012, 12, ice ? PAL.iceLight : metal); g.pop();
  if (!ice) {
    g.push(); g.translate(BB[0], BB[1], 0.075); g.rotX(PI / 2); g.cyl(0.04, 0.04, 0.025, 8, metal); g.pop();
    g.tube([BB[0], BB[1], 0.045], [-0.06 + 0.155, 0.30 - 0.105, 0.085], 0.014, metal, 5);
    g.tube([BB[0], BB[1], 0.045], [-0.06 - 0.155, 0.30 + 0.105, -0.085], 0.014, metal, 5);
    g.push(); g.translate(-0.06 + 0.155, 0.30 - 0.105, 0.13); g.box(0.09, 0.025, 0.085, accent); g.pop();
    g.push(); g.translate(-0.06 - 0.155, 0.30 + 0.105, -0.13); g.box(0.09, 0.025, 0.085, accent); g.pop();
    g.tube([BB[0], BB[1] + 0.095, 0.06], [rear[0], rear[1] + 0.045, 0.06], 0.008, [0.2, 0.2, 0.22], 4);
    g.tube([BB[0], BB[1] - 0.095, 0.06], [rear[0], rear[1] - 0.045, 0.06], 0.008, [0.2, 0.2, 0.22], 4);
    g.push(); g.translate(rear[0], rear[1], 0.065); g.rotX(PI / 2); g.cyl(0.045, 0.045, 0.02, 8, metal); g.pop();
  } else {
    // ice rider
    const hip = [-0.14, 1.0, 0], sho = [0.17, 1.32, 0], headC = [0.30, 1.50, 0];
    g.tube(hip, sho, 0.115, PAL.ice, 6, 0.13);
    g.push(); g.translate(headC[0], headC[1], headC[2]); g.sphere(0.13, 9, 6, PAL.iceLight); g.pop();
    for (const s of [-1, 1]) {
      g.tube([sho[0], sho[1], s * 0.15], [0.34, 1.12, s * 0.2], 0.06, PAL.ice, 6, 0.052);
      g.tube([0.34, 1.12, s * 0.2], [0.37, 1.04, s * 0.23], 0.05, PAL.ice, 6, 0.045);
      g.tube([hip[0], hip[1] - 0.02, s * 0.08], [0.14, 0.74, s * 0.09], 0.075, PAL.ice, 6, 0.06);
      g.tube([0.14, 0.74, s * 0.09], s > 0 ? [0.10, 0.20, s * 0.1] : [-0.22, 0.40, s * 0.1], 0.055, PAL.ice, 6, 0.045);
    }
    g.push(); g.translate(0.31, 1.53, 0); g.rotZ(-0.3); g.cyl(0.14, 0.11, 0.1, 9, PAL.iceLight, { capBot: true }); g.pop();
  }
  // accessories
  if (style === 'tourer' && !ice) {
    const bag = o.bag || [0.78, 0.52, 0.12], bag2 = o.bag2 || [0.10, 0.42, 0.44];
    g.push(); g.translate(-0.60, 0.50, 0.18); g.box(0.32, 0.36, 0.13, bag); g.pop();
    g.push(); g.translate(-0.60, 0.50, -0.18); g.box(0.32, 0.36, 0.13, bag2); g.pop();
    g.push(); g.rotX(PI / 2); g.cyl(0.065, 0.065, 0.3, 8, sh(bag, 0.8), { y0: -0.15 }); g.pop();
    g.push(); g.rotX(PI / 2); g.translate(-0.60, 0.70, 0.18); g.pop();
    g.push(); g.translate(0.52, 0.94, 0); g.box(0.2, 0.2, 0.3, bag); g.pop();
    g.push(); g.translate(0.08, 0.64, 0); g.box(0.4, 0.2, 0.07, [0.16, 0.16, 0.18]); g.pop();
    g.tube([-0.50, 0.34, 0], [-0.52, 0.70, 0], 0.014, metal, 5);
    g.tube([-0.52, 0.70, 0], [-0.40, 0.70, 0], 0.014, metal, 5);
    g.push(); g.translate(-0.60, 0.71, 0); g.box(0.40, 0.025, 0.16, metal); g.pop();
    g.push(); g.translate(-0.36, 0.72, 0); g.box(0.08, 0.09, 0.12, [1.0, 0.25, 0.15]); g.pop();
    // fenders
    g.push(); g.translate(rear[0], rear[1], 0); g.rotX(PI / 2); g.torus(R + 0.018, 0.02, 10, 4, accent, { arc: 2.3, start: -1.9 }); g.pop();
    g.push(); g.translate(front[0], front[1], 0); g.rotX(PI / 2); g.torus(R + 0.018, 0.02, 8, 4, accent, { arc: 1.9, start: 0.2 }); g.pop();
    g.push(); g.translate(0.05, 0.62, 0.05); g.rotZ(0.2); g.cyl(0.04, 0.04, 0.2, 7, [0.2, 0.55, 0.75]); g.pop();
    g.tube([0.0, 0.42, 0.05], [0.09, 0.80, 0.05], 0.02, [0.3, 0.3, 0.33], 5);
  }
  if (fat && !ice) {
    g.push(); g.translate(front[0] + 0.1, front[1] + 0.44, 0.12); g.box(0.3, 0.24, 0.18, o.frame); g.pop();
    g.push(); g.translate(front[0] + 0.1, front[1] + 0.44, -0.12); g.box(0.3, 0.24, 0.18, o.frame); g.pop();
  }
  g.pop();
}

// ---------- generic props ----------
function addLantern(g, glow, x, z, h) {
  g.tube([x, 0, z], [x, h, z], 0.07, PAL.woodDark, 6);
  g.push(); g.translate(x, h + 0.06, z); g.box(0.34, 0.1, 0.34, PAL.woodDark); g.pop();
  g.push(); g.translate(x, h + 0.26, z); g.box(0.28, 0.06, 0.28, PAL.iron); g.pop();
  g.push(); g.translate(x, h + 0.34, z); g.cone(0.26, 0.16, 4, PAL.iron, { capBot: false }); g.pop();
  glow.push(); glow.translate(x, h + 0.19, z); glow.box(0.17, 0.22, 0.17, [1.0, 0.72, 0.35]); glow.pop();
  g.push(); g.translate(x, -0.05, z); g.box(0.3, 0.14, 0.3, PAL.snowDim, { top: PAL.snow }); g.pop();
}
function addStump(g, x, z, r, h) {
  g.push(); g.translate(x, 0, z);
  g.cyl(r, r * 0.92, h, 9, [0.22, 0.14, 0.09], { topColor: [0.52, 0.38, 0.22] });
  g.pop();
}
function addCandle(g, flameGeo, x, y, z, h) {
  g.push(); g.translate(x, y, z); g.cyl(0.038, 0.034, h, 7, PAL.cream, { topColor: [0.95, 0.9, 0.8] }); g.pop();
  flameGeo.push(); flameGeo.translate(x, y + h + 0.035, z); flameGeo.scale(1, 1.6, 1); flameGeo.sphere(0.032, 6, 4, [1.0, 0.62, 0.22]); flameGeo.pop();
}

// ---------- cyclists (NPC) ----------
function buildCyclistParts(x, z, yaw, pose, o) {
  o = o || {};
  const skin = o.skin || [0.72, 0.52, 0.40], top = o.top || [0.7, 0.2, 0.15], bottom = o.bottom || [0.08, 0.09, 0.12];
  const hat = o.hat || [0.15, 0.15, 0.18], shoe = o.shoe || [0.1, 0.1, 0.11];
  const y0 = pose === 'soak' ? -0.42 : 0, oy = o.yOffset || 0;
  const seated = pose === 'sit';
  const hipY = (seated ? 0.52 : 0.90) + y0, hipZ = seated ? 0.06 : 0;
  const shoY = hipY + (seated ? 0.50 : 0.54), shoZ = 0;
  const headY = shoY + 0.22 + 0.02, headZ = seated ? -0.03 : 0.0;
  const lean = o.lean || 0;
  const hip = [0, hipY, hipZ];
  // torso, pivoted at the hips
  const torso = new Geo();
  torso.translate(-hip[0], -hip[1], -hip[2]);
  torso.tube([0, hipY, hipZ + (o.lean ? -lean * 0.3 : 0)], [0, shoY, shoZ - (lean ? lean * 0.3 : 0)], 0.16, top, 8, 0.195, false);
  if (!seated) { torso.push(); torso.translate(0, hipY - 0.02, 0); torso.scale(1.05, 0.5, 0.82); torso.sphere(0.2, 8, 5, bottom); torso.pop(); }
  // head, pivoted at the neck
  const neck = [0, shoY + 0.14, shoZ];
  const head = new Geo();
  head.translate(-neck[0], -neck[1], -neck[2]);
  head.push(); head.translate(0, headY, headZ); head.sphere(0.115, 9, 6, skin); head.pop();
  if (o.hair) {
    const hairC = o.hair, hairD = sh(hairC, 0.72);
    head.push(); head.translate(0, headY + 0.012, headZ + 0.018); head.scale(1.03, 0.96, 1.0); head.sphere(0.119, 9, 5, hairC); head.pop();
    if (o.hairStyle === 'ponytail') {
      head.push(); head.translate(0, headY - 0.005, headZ + 0.125); head.sphere(0.052, 7, 4, hairD); head.pop();
      head.push(); head.translate(0, headY - 0.02, headZ + 0.145); head.rotX(PI / 2); head.torus(0.036, 0.012, 8, 4, [0.12, 0.1, 0.09]); head.pop();
      head.tube([0, headY - 0.02, headZ + 0.14], [0.01, headY - 0.12, headZ + 0.20], 0.045, hairC, 7, 0.04, false);
      head.tube([0.01, headY - 0.12, headZ + 0.20], [0.02, headY - 0.24, headZ + 0.185], 0.04, hairC, 7, 0.028, true);
    } else if (o.hairStyle === 'braid') {
      const segs = [[0, headY - 0.01, headZ + 0.125, 0.052], [0.012, headY - 0.085, headZ + 0.155, 0.047], [-0.004, headY - 0.155, headZ + 0.17, 0.043], [0.014, headY - 0.225, headZ + 0.165, 0.038], [0, headY - 0.29, headZ + 0.15, 0.033], [0.01, headY - 0.345, headZ + 0.135, 0.028]];
      for (let i = 0; i < segs.length; i++) { const q = segs[i]; head.push(); head.translate(q[0], q[1], q[2]); head.sphere(q[3], 7, 4, i % 2 ? hairD : hairC); head.pop(); }
      head.push(); head.translate(0.01, headY - 0.375, headZ + 0.13); head.rotX(PI / 2); head.torus(0.026, 0.010, 8, 4, [0.14, 0.12, 0.1]); head.pop();
    } else if (o.hairStyle === 'wetbun') {
      head.push(); head.translate(0, headY - 0.02, headZ + 0.125); head.sphere(0.055, 8, 5, hairD); head.pop();
      head.tube([-0.07, headY - 0.04, headZ + 0.09], [-0.09, headY - 0.18, headZ + 0.12], 0.026, hairD, 6, 0.014, true);
      head.tube([0.06, headY - 0.02, headZ + 0.09], [0.08, headY - 0.15, headZ + 0.13], 0.024, hairD, 6, 0.012, true);
      head.push(); head.translate(0, headY - 0.075, headZ + 0.03); head.rotZ(0.15); head.sphere(0.08, 8, 4, hairC); head.pop();
    }
  }
  if (o.beard) { head.push(); head.translate(0, headY - 0.075, headZ - 0.075); head.scale(1.0, 0.85, 0.75); head.sphere(0.085, 7, 5, o.beard); head.pop(); }
  if (o.hatType === 'cap') {
    head.push(); head.translate(0, headY + 0.06, headZ); head.scale(1.06, 0.6, 1.06); head.sphere(0.115, 8, 4, hat); head.pop();
    head.push(); head.translate(0, headY + 0.055, headZ - 0.15); head.box(0.16, 0.022, 0.13, hat); head.pop();
  } else if (o.hatType === 'helmet') {
    head.push(); head.translate(0, headY + 0.045, headZ); head.scale(1.12, 0.72, 1.18); head.sphere(0.12, 9, 5, hat); head.pop();
    head.push(); head.translate(0, headY + 0.075, headZ); head.box(0.05, 0.13, 0.28, o.hat2 || [0.9, 0.85, 0.7]); head.pop();
  } else if (o.hatType === 'beanie') {
    head.push(); head.translate(0, headY + 0.055, headZ); head.scale(1.05, 0.8, 1.05); head.sphere(0.115, 8, 4, hat); head.pop();
    head.push(); head.translate(0, headY + 0.03, headZ); head.torus(0.115, 0.022, 10, 4, sh(hat, 0.75)); head.pop();
  } else if (o.hatType === 'towel') {
    head.push(); head.translate(0, headY + 0.08, headZ); head.box(0.2, 0.12, 0.2, [0.88, 0.84, 0.72]); head.pop();
    head.push(); head.translate(0.1, headY + 0.02, headZ); head.box(0.1, 0.2, 0.06, [0.88, 0.84, 0.72]); head.pop();
  } else if (o.hatType === 'shades') {
    head.push(); head.translate(0, headY + 0.02, headZ - 0.108); head.box(0.19, 0.035, 0.03, [0.03, 0.03, 0.04]); head.pop();
  }
  // each arm is its own mesh pivoted at the shoulder, so it can gesture while holding its prop
  const makeArm = (s, elbow, hand, colSleeve, colFore, propFn) => {
    const shp = [s * 0.195, shoY - 0.04, shoZ];
    const el = [s * elbow[0], elbow[1] + y0, elbow[2]], hd = [s * hand[0], hand[1] + y0, hand[2]];
    const g = new Geo();
    g.translate(-shp[0], -shp[1], -shp[2]);
    g.push(); g.translate(shp[0], shp[1], shp[2]); g.sphere(0.075, 7, 4, colSleeve); g.pop();
    g.tube(shp, el, 0.062, colSleeve, 6, 0.052, false);
    g.tube(el, hd, 0.048, colFore, 6, 0.042, false);
    g.push(); g.translate(hd[0], hd[1], hd[2]); g.sphere(0.05, 6, 4, skin); g.pop();
    if (propFn) propFn(g);
    return { geo: g, shoulder: shp };
  };
  const sleeve = o.longSleeve ? top : skin;
  let armL, armR;
  if (seated) {
    armL = makeArm(-1, [0.27, 0.76, -0.10], [0.13, 0.62, -0.32], top, skin);
    armR = makeArm(1, [0.27, 0.76, -0.10], [0.13, 0.62, -0.32], top, skin);
  } else if (pose === 'soak') {
    armL = makeArm(-1, [0.32, 1.02, -0.05], [0.24, 0.84, -0.3], top, skin);
    armR = makeArm(1, [0.32, 1.02, -0.05], [0.24, 0.84, -0.3], top, skin);
  } else if (pose === 'dj') {
    armL = makeArm(-1, [0.34, 1.3, -0.12], [0.12, 1.08, -0.42], top, sleeve);
    armR = makeArm(1, [0.36, 1.62, -0.04], [0.30, 1.86, -0.02], top, sleeve, (g) => {
      g.push(); g.translate(0.30, 1.92, -0.02); g.rotZ(0.3); g.torus(0.1, 0.028, 10, 4, [0.9, 0.3, 0.7]); g.pop();
      g.push(); g.translate(0.30, 1.92, -0.02); g.box(0.22, 0.05, 0.05, [0.12, 0.12, 0.14]); g.pop();
    });
  } else if (pose === 'fix') {
    armL = makeArm(-1, [0.32, 1.12, -0.10], [0.20, 0.95, -0.36], top, skin);
    armR = makeArm(1, [0.32, 1.14, -0.14], [0.26, 0.98, -0.40], top, skin, (g) => {
      g.tube([0.26, 0.98, -0.42], [0.34, 1.06, -0.5], 0.018, PAL.steel, 5, 0.01, true);
    });
  } else {
    // stand: one hand holds a bottle
    armL = makeArm(-1, [0.30, 1.12, 0.02], [0.26, 0.92, -0.08], top, sleeve);
    armR = makeArm(1, [0.30, 1.12, 0.02], [0.20, 1.0, -0.26], top, sleeve, (g) => {
      if (o.bottle) { g.push(); g.translate(0.20, 1.06, -0.32); g.rotX(-0.5); g.cyl(0.04, 0.035, 0.2, 7, o.bottle); g.pop(); }
    });
  }
  // legs/shoes stay in the root frame so feet do not slide while the torso gestures
  const lower = new Geo();
  if (seated) {
    for (const s of [-1, 1]) {
      lower.tube([s * 0.09, hipY, hipZ - 0.02], [s * 0.115, 0.54, -0.38], 0.085, bottom, 7, 0.07, false);
      lower.tube([s * 0.115, 0.54, -0.38], [s * 0.115, 0.10, -0.44], 0.062, bottom, 7, 0.05, false);
      lower.push(); lower.translate(s * 0.115, 0.06, -0.48); lower.box(0.095, 0.09, 0.26, shoe); lower.pop();
    }
  } else if (pose !== 'soak') {
    for (const s of [-1, 1]) {
      const step = (pose === 'dj') ? s * 0.12 : 0;
      lower.tube([s * 0.095, hipY - 0.03, 0], [s * 0.11, hipY * 0.5, -0.03 + step], 0.085, bottom, 7, 0.068, false);
      lower.tube([s * 0.11, hipY * 0.5, -0.03 + step], [s * 0.11, 0.10, 0.0 - step], 0.06, bottom, 7, 0.05, false);
      lower.push(); lower.translate(s * 0.11, 0.05, -0.05 - step); lower.box(0.095, 0.09, 0.26, shoe); lower.pop();
    }
  }
  const wallLean = o.wallLean || 0;
  const rootM = M4.mul(M4.mul(M4.translation(x, oy, z), M4.rotY(yaw)), M4.rotX(wallLean));
  return {
    base: rootM,
    hip, neck,
    shoulders: { armL: armL.shoulder, armR: armR.shoulder },
    bubbleLocal: [0, headY + 0.42 - neck[1], headZ - neck[2]],
    geo: { lower, torso, head, armL: armL.geo, armR: armR.geo },
  };
}

// ---------- mounted handlebar trophy ----------
function addHandlebarTrophy(g, x, y, z) {
  g.push(); g.translate(x, y, z);
  const wood = [0.30, 0.18, 0.085], woodD = [0.15, 0.085, 0.04], woodL = [0.41, 0.26, 0.12], brass = [0.78, 0.58, 0.24];
  const steel = [0.55, 0.60, 0.68], black = [0.055, 0.055, 0.06], tape = [0.13, 0.085, 0.055], tapeHi = [0.22, 0.14, 0.085];
  // oval wooden crest mounted on the wall; front faces -Z into the room
  g.push(); g.rotX(PI / 2); g.cyl(0.50, 0.50, 0.06, 20, woodD); g.pop();
  g.push(); g.translate(0, 0, -0.018); g.rotX(PI / 2); g.cyl(0.468, 0.45, 0.035, 20, woodL, { topColor: wood }); g.pop();
  g.push(); g.translate(0, 0, -0.036); g.rotX(PI / 2); g.torus(0.485, 0.022, 22, 5, brass); g.pop();
  for (const [nx, ny] of [[-0.38, 0.29], [0.38, 0.29], [-0.38, -0.29], [0.38, -0.29]]) {
    g.push(); g.translate(nx, ny, -0.042); g.rotX(PI / 2); g.cyl(0.018, 0.018, 0.015, 8, brass); g.pop();
  }
  // stem boss and clamp
  g.push(); g.translate(0, 0.05, -0.055); g.rotX(PI / 2); g.cyl(0.060, 0.068, 0.07, 10, steel); g.pop();
  g.push(); g.translate(0, 0.05, -0.10); g.box(0.145, 0.105, 0.095, black); g.pop();
  // drop bars flipped upward/outward like antlers/horns
  for (const s of [-1, 1]) {
    const pts = [
      [s * 0.055, 0.09, -0.125], [s * 0.22, 0.12, -0.165], [s * 0.39, 0.185, -0.155],
      [s * 0.515, 0.31, -0.115], [s * 0.585, 0.465, -0.075], [s * 0.545, 0.605, -0.095], [s * 0.455, 0.695, -0.12],
    ];
    const rad = [0.030, 0.028, 0.027, 0.026, 0.025, 0.023, 0.020];
    for (let i = 0; i < pts.length - 1; i++) {
      const col = i === 0 ? steel : (i === 5 ? black : (i % 2 ? tape : tapeHi));
      g.tube(pts[i], pts[i + 1], rad[i], col, 8, rad[i + 1], i === 0 || i === 5);
      if (i >= 1 && i < 5) g.sphere(pts[i][0], pts[i][1], pts[i][2], rad[i] * 1.04, 7, 4, col);
    }
    g.sphere(pts[6][0], pts[6][1], pts[6][2], rad[6] * 1.05, 7, 4, black);
    // rubber brake hood + steel lever tine near each horn tip
    g.tube([s * 0.57, 0.45, -0.09], [s * 0.595, 0.555, -0.19], 0.035, black, 7, 0.030, true);
    g.tube([s * 0.595, 0.555, -0.19], [s * 0.52, 0.43, -0.27], 0.014, steel, 6, 0.010, true);
    for (const [px, py, pz, rr] of [[s * 0.25, 0.132, -0.163, 0.031], [s * 0.35, 0.17, -0.157, 0.031]]) {
      g.push(); g.translate(px, py, pz); g.rotX(PI / 2); g.torus(rr, 0.007, 10, 4, tapeHi); g.pop();
    }
  }
  // brass caption plate below the crest
  g.push(); g.translate(0, -0.64, -0.045); g.box(0.72, 0.14, 0.035, brass, { topColor: [0.9, 0.72, 0.36] }); g.pop();
  for (const s of [-1, 1]) { g.push(); g.translate(s * 0.31, -0.64, -0.066); g.rotX(PI / 2); g.cyl(0.012, 0.012, 0.012, 6, [0.2, 0.16, 0.1]); g.pop(); }
  g.pop();
  World.handlebarTrophy = { pos: [x, y, z], type: 'drop-handlebars', bars: 2, plaqueRadius: 0.52, captionY: y - 0.64 };
}

// ---------- lodge ----------
function buildLodge(g, glow, warmGlow) {
  const W = { x: 6, z: 5, h: 3.6 };
  // floor + rug
  g.push(); g.translate(0, 0.0, 0); g.box(12.3, 0.06, 10.3, PAL.floor, { top: [0.33, 0.21, 0.12] }); g.pop();
  for (let i = -4; i <= 4; i++) { g.push(); g.translate(0, 0.036, i * 1.1); g.box(11.9, 0.01, 0.03, [0.22, 0.14, 0.08]); g.pop(); }
  g.push(); g.translate(0, 0.045, 0.6); g.box(4.8, 0.03, 3.2, [0.34, 0.10, 0.09], { top: [0.42, 0.14, 0.11] }); g.pop();
  g.push(); g.translate(0, 0.047, 0.6); g.box(4.0, 0.03, 2.4, [0.42, 0.26, 0.14], { top: [0.50, 0.34, 0.18] }); g.pop();
  // log walls
  const log = (x0, z0, x1, z1, y, k) => g.tube([x0, y, z0], [x1, y, z1], 0.165, sh(PAL.wood, k), 7, 0.165, true);
  for (let i = 0; i < 11; i++) {
    const y = 0.18 + i * 0.33;
    const k = 0.85 + hash(i * 3.7) * 0.3;
    log(-6.3, 5.15, -1.3, 5.15, y, k); log(1.3, 5.15, 6.3, 5.15, y, k * 1.04);
    if (y > 2.25) log(-1.3, 5.15, 1.3, 5.15, y, k);
    log(-6.15, -5.15, 6.15, -5.15, y, k * 0.96);
    log(-6.15, -5.0, -6.15, 5.0, y, k * 1.02); log(6.15, -5.0, 6.15, 5.0, y, k * 0.92);
  }
  for (const [cx, cz] of [[-6.15, -5.05], [6.15, -5.05], [-6.15, 5.05], [6.15, 5.05], [-1.32, 5.15], [1.32, 5.15]]) {
    g.tube([cx, 0, cz], [cx, 3.64, cz], 0.2, PAL.woodDark, 8, 0.2, true);
  }
  // gable ends
  for (const s of [-1, 1]) {
    const x = s * 6.18, n = [s, 0, 0];
    g.tri([x, 3.6, 5.2], [x, 3.6, -5.2], [x, 5.55, 0], sh(PAL.wood, 0.8), n);
    g.tri([x, 3.6, 5.2], [x, 3.6, -5.2], [x, 5.55, 0], sh(PAL.wood, 0.8), V.scale(n, -1));
    for (let i = 0; i < 4; i++) {
      const yy = 3.78 + i * 0.36, zz = 4.6 * (1 - (yy - 3.6) / 1.95);
      g.tube([x + s * 0.12, yy, -zz], [x + s * 0.12, yy, zz], 0.15, sh(PAL.wood, 0.9), 6);
    }
  }
  // roof slabs with snow
  const ra = Math.atan2(5.55 - 3.45, 6.05);
  g.push(); g.translate(0, 4.62, 3.02); g.rotX(ra); g.box(14.7, 0.22, 6.6, PAL.woodDark, { top: PAL.snowTop }); g.pop();
  g.push(); g.translate(0, 4.62, -3.02); g.rotX(-ra); g.box(14.7, 0.22, 6.6, PAL.woodDark, { top: PAL.snowTop }); g.pop();
  g.push(); g.translate(0, 5.66, 0); g.box(14.8, 0.2, 0.55, PAL.woodDark, { top: PAL.snow }); g.pop();
  // door frame / header
  g.push(); g.translate(0, 2.36, 5.15); g.box(3.0, 0.24, 0.46, PAL.woodDark); g.pop();
  // warm windows on south wall
  for (const s of [-1, 1]) {
    glow.push(); glow.translate(s * 3.7, 1.95, 5.34); glow.box(1.25, 1.15, 0.06, [1.0, 0.66, 0.30]); glow.pop();
    g.push(); g.translate(s * 3.7, 1.95, 5.36); g.box(0.08, 1.25, 0.08, PAL.woodDark); g.box(1.35, 0.08, 0.08, PAL.woodDark); g.pop();
    g.push(); g.translate(s * 3.7, 1.36, 5.42); g.box(1.45, 0.1, 0.16, PAL.woodDark, { top: PAL.snow }); g.pop();
  }
  // porch
  g.push(); g.translate(0, 0.0, 6.3); g.box(4.8, 0.14, 2.0, PAL.woodDark, { top: PAL.woodLight }); g.pop();
  for (const s of [-1, 1]) {
    g.tube([s * 2.2, 0, 7.1], [s * 2.2, 2.55, 7.1], 0.1, PAL.wood, 7, 0.09, true);
    glow.push(); glow.translate(s * 2.2, 2.35, 7.22); glow.box(0.14, 0.2, 0.14, [1.0, 0.72, 0.32]); glow.pop();
    g.push(); g.translate(s * 2.2, 2.48, 7.22); g.box(0.22, 0.05, 0.22, PAL.iron); g.pop();
    g.push(); g.translate(s * 2.2, 2.2, 7.22); g.box(0.2, 0.04, 0.2, PAL.iron); g.pop();
  }
  g.push(); g.translate(0, 2.5, 6.68); g.rotX(0.13); g.box(5.2, 0.14, 1.9, PAL.woodDark, { top: PAL.snowTop }); g.pop();
  // rooftop neon board riding above the porch roof
  g.push(); g.translate(0, 3.06, 7.47); g.box(4.06, 1.16, 0.12, PAL.woodDark); g.pop();
  g.push(); g.translate(0, 3.69, 7.47); g.box(4.18, 0.09, 0.24, PAL.woodDark, { top: PAL.snowTop }); g.pop();
  for (const s of [-1.55, 1.55]) { g.push(); g.translate(s, 2.36, 7.42); g.box(0.2, 0.3, 0.66, PAL.woodDark); g.pop(); }
  // snow bank against walls
  for (const s of [-1, 1]) {
    g.push(); g.translate(s * 6.7, -0.1, 0); g.scale(0.9, 0.55, 5.4); g.sphere(1, 9, 5, PAL.snow); g.pop();
    g.push(); g.translate(s * 3.2, -0.1, 5.6); g.scale(2.2, 0.5, 0.7); g.sphere(1, 9, 5, PAL.snow); g.pop();
  }
  // colliders: walls, fireplace furniture handled elsewhere
  colBox(-6.4, 6.4, -5.4, -4.95); colBox(-6.4, -5.95, -5.4, 5.4); colBox(5.95, 6.4, -5.4, 5.4);
  colBox(-6.4, -1.3, 5.0, 5.45); colBox(1.3, 6.4, 5.0, 5.45);
  // porch step snow ramp visuals none

  buildFireplace(g, glow, warmGlow);
  buildKitchen(g, glow, warmGlow);
  buildLodgeFurniture(g, glow);
  addHandlebarTrophy(g, -3.95, 2.12, 4.93);
}

function buildFireplace(g, glow, warmGlow) {
  const S = PAL.stone, SD = PAL.stoneDark;
  // hearth slab
  g.push(); g.translate(0, 0.19, -4.55); g.box(3.4, 0.38, 1.35, S, { top: SD }); g.pop();
  // pillars
  for (const s of [-1, 1]) {
    g.push(); g.translate(s * 1.42, 1.5, -4.76); g.box(0.62, 3.0, 0.78, sh(S, 0.92 + hash(s) * 0.15)); g.pop();
    for (let i = 0; i < 4; i++) { g.push(); g.translate(s * 1.42 + (hash(i + s) - 0.5) * 0.3, 0.45 + i * 0.65, -4.35); g.box(0.42, 0.28, 0.16, sh(S, 0.8 + hash(i * 2 + s) * 0.35)); g.pop(); }
  }
  // lintel + chimney breast
  g.push(); g.translate(0, 2.72, -4.78); g.box(3.5, 0.6, 0.82, S); g.pop();
  g.push(); g.translate(0, 4.35, -4.95); g.box(2.5, 2.6, 0.62, sh(S, 0.9)); g.pop();
  g.push(); g.translate(0, 2.1, -4.93); g.box(2.25, 2.85, 0.2, [0.045, 0.038, 0.035]); g.pop();
  // firebox opening: warm glow back plane handled by fire light
  // mantel
  g.push(); g.translate(0, 2.5, -4.5); g.box(3.2, 0.13, 0.62, PAL.woodDark, { top: PAL.woodLight }); g.pop();
  // mantel pieces: bottles, bell, framed photo, candle
  const bottles = [[-1.15, [0.15, 0.4, 0.2]], [-0.92, [0.45, 0.12, 0.1]], [0.95, [0.2, 0.25, 0.45]], [1.2, [0.55, 0.4, 0.12]]];
  for (const [bx, col] of bottles) {
    g.push(); g.translate(bx, 2.565, -4.52); g.cyl(0.05, 0.05, 0.2, 7, col); g.cyl(0.02, 0.022, 0.11, 6, col, { y0: 0.2 }); g.pop();
  }
  g.push(); g.translate(-0.55, 2.6, -4.5); g.box(0.34, 0.42, 0.05, PAL.woodLight); g.pop();
  g.push(); g.translate(-0.55, 2.6, -4.53); g.box(0.26, 0.34, 0.05, [0.12, 0.2, 0.3]); g.pop();
  g.push(); g.translate(-0.55, 2.6, -4.47); g.box(0.26, 0.34, 0.05, [0.12, 0.2, 0.3]); g.pop();
  g.push(); g.translate(0.42, 2.62, -4.5); g.sphere(0.07, 8, 5, [0.75, 0.62, 0.25]); g.pop();
  // grate + charred logs
  for (const s of [-1, 1]) g.tube([s * 0.45, 0.4, -4.95], [s * 0.45, 0.4, -4.15], 0.035, PAL.iron, 6);
  g.tube([-0.3, 0.45, -4.55], [0.3, 0.5, -4.4], 0.07, [0.11, 0.07, 0.05], 6, 0.06, true);
  g.tube([-0.28, 0.47, -4.35], [0.26, 0.44, -4.6], 0.07, [0.09, 0.06, 0.045], 6, 0.06, true);
  g.tube([-0.05, 0.45, -4.25], [0.1, 0.56, -4.62], 0.06, [0.13, 0.08, 0.05], 6, 0.05, true);
  // kettle hook arm
  g.tube([0.0, 2.0, -4.72], [0.0, 2.0, -4.35], 0.028, PAL.iron, 6);
  g.tube([0.0, 1.92, -4.36], [0.0, 2.0, -4.35], 0.02, PAL.iron, 5);
  // collider
  colBox(-1.85, 1.85, -5.4, -3.95);
  // warm glow: embers bed
  glow.push(); glow.translate(0, 0.425, -4.5); glow.box(0.52, 0.035, 0.42, [0.5, 0.16, 0.045]); glow.pop();
}

function buildKitchen(g, glow, warmGlow) {
  // back leg
  g.push(); g.translate(4.0, 0.45, -4.55); g.box(3.6, 0.9, 0.82, PAL.wood); g.pop();
  g.push(); g.translate(4.0, 0.925, -4.55); g.box(3.72, 0.05, 0.92, PAL.woodLight, { top: [0.50, 0.36, 0.21] }); g.pop();
  // east leg
  g.push(); g.translate(5.4, 0.45, -2.75); g.box(0.82, 0.9, 2.7, PAL.wood); g.pop();
  g.push(); g.translate(5.4, 0.925, -2.75); g.box(0.92, 0.05, 2.86, PAL.woodLight, { top: [0.50, 0.36, 0.21] }); g.pop();
  // cabinet doors & drawer lines (dark insets)
  for (let i = 0; i < 3; i++) { g.push(); g.translate(2.95 + i * 1.0, 0.5, -4.13); g.box(0.72, 0.62, 0.03, [0.20, 0.12, 0.07]); g.pop(); g.push(); g.translate(2.95 + i * 1.0, 0.78, -4.1); g.box(0.1, 0.04, 0.05, PAL.steel); g.pop(); }
  for (let i = 0; i < 2; i++) { g.push(); g.translate(4.98, 0.5, -3.4 + i * 1.15); g.box(0.03, 0.62, 0.85, [0.20, 0.12, 0.07]); g.pop(); }
  // cast-iron range top
  g.push(); g.translate(3.3, 0.972, -4.5); g.box(1.56, 0.045, 0.82, PAL.iron, { top: [0.05, 0.05, 0.06] }); g.pop();
  g.push(); g.translate(3.3, 0.998, -4.5); g.torus(0.175, 0.016, 16, 5, [0.32, 0.2, 0.14]); g.pop();
  g.push(); g.translate(3.3, 0.998, -4.5); g.torus(0.26, 0.012, 16, 4, [0.22, 0.16, 0.12]); g.pop();
  // second cold burner plate
  g.push(); g.translate(3.95, 0.998, -4.3); g.cyl(0.11, 0.11, 0.02, 12, [0.10, 0.10, 0.11]); g.pop();
  // stovepipe
  g.tube([3.3, 0.99, -4.82], [3.3, 3.55, -4.82], 0.085, PAL.iron, 8, 0.085, true);
  g.tube([3.3, 3.3, -4.82], [3.3, 3.3, -4.99], 0.085, PAL.iron, 8);
  // firebox door (animated warm glow)
  g.push(); g.translate(3.3, 0.52, -4.12); g.box(0.76, 0.46, 0.04, PAL.iron); g.pop();
  warmGlow.push(); warmGlow.translate(3.3, 0.52, -4.088); warmGlow.box(0.58, 0.3, 0.02, [1.0, 0.48, 0.14]); warmGlow.pop();
  for (const by of [0.43, 0.52, 0.61]) { g.push(); g.translate(3.3, by, -4.07); g.box(0.6, 0.028, 0.03, PAL.iron); g.pop(); }
  g.push(); g.translate(3.66, 0.52, -4.07); g.box(0.05, 0.2, 0.05, PAL.steel); g.pop();
  // kettle start marker ring (subtle)
  glow.push(); glow.translate(4.6, 0.955, -4.5); glow.torus(0.15, 0.012, 14, 4, [0.5, 0.38, 0.22]); glow.pop();
  // filter stand: tripod ring + cone filter + grounds
  const fx = L.filterSlot[0], fz = L.filterSlot[2], fy = 0.95;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    g.tube([fx + Math.cos(a) * 0.19, fy, fz + Math.sin(a) * 0.19], [fx + Math.cos(a) * 0.13, fy + 0.36, fz + Math.sin(a) * 0.13], 0.012, PAL.steel, 5);
  }
  g.push(); g.translate(fx, fy + 0.36, fz); g.torus(0.135, 0.014, 18, 5, PAL.steel); g.pop();
  // paper filter (cone) and grounds
  g.push(); g.translate(fx, fy + 0.2, fz); g.lathe([[0.012, 0], [0.10, 0.08], [0.14, 0.16]], 14, [0.90, 0.86, 0.78], { inward: false }); g.pop();
  g.push(); g.translate(fx, fy + 0.2, fz); g.lathe([[0.012, 0], [0.10, 0.08]], 14, [0.90, 0.86, 0.78], { inward: true }); g.pop();
  g.push(); g.translate(fx, fy + 0.275, fz); g.cyl(0.085, 0.095, 0.035, 12, [0.17, 0.10, 0.055], { topColor: [0.21, 0.13, 0.07] }); g.pop();
  // slot ring for cup placement
  glow.push(); glow.translate(fx, fy + 0.006, fz); glow.torus(0.075, 0.01, 14, 4, [0.55, 0.42, 0.26]); glow.pop();
  // cup start ring
  glow.push(); glow.translate(L.cupStart[0], 0.956, L.cupStart[2]); glow.torus(0.075, 0.01, 14, 4, [0.55, 0.42, 0.26]); glow.pop();
  // shelves & jars on wall above counter
  g.push(); g.translate(4.6, 2.25, -4.9); g.box(2.2, 0.07, 0.34, PAL.woodDark, { top: PAL.woodLight }); g.pop();
  const jars = [[3.7, 0.16, [0.72, 0.42, 0.16]], [4.05, 0.2, [0.25, 0.42, 0.2]], [4.45, 0.13, [0.8, 0.68, 0.4]], [4.85, 0.2, [0.5, 0.2, 0.15]], [5.3, 0.17, [0.8, 0.72, 0.42]]];
  for (const [jx, jr, jc] of jars) { g.push(); g.translate(jx, 2.285, -4.78); g.cyl(jr * 0.55, jr * 0.55, jr * 1.9, 8, jc); g.cyl(jr * 0.42, jr * 0.46, 0.05, 8, PAL.iron, { y0: jr * 1.9 }); g.pop(); }
  // hanging mugs under shelf
  for (let i = 0; i < 4; i++) { g.push(); g.translate(3.85 + i * 0.32, 1.98, -4.84); g.cyl(0.05, 0.045, 0.1, 8, [0.82, 0.78, 0.7]); g.pop(); }
  // coffee grinder + tin on counter
  g.push(); g.translate(4.95, 0.95, -4.35); g.box(0.2, 0.24, 0.2, PAL.woodDark); g.cyl(0.07, 0.09, 0.12, 8, PAL.iron, { y0: 0.24 }); g.pop();
  g.push(); g.translate(5.4, 0.95, -3.9); g.box(0.26, 0.02, 0.2, PAL.steel, { top: PAL.steel }); g.pop();
  // pendant lamp
  g.tube([4.2, 3.6, -2.6], [4.2, 2.92, -2.6], 0.018, PAL.iron, 5);
  g.push(); g.translate(4.2, 2.62, -2.6); g.cone(0.3, 0.28, 12, [0.16, 0.1, 0.07], { capBot: false }); g.pop();
  glow.push(); glow.translate(4.2, 2.64, -2.6); glow.scale(1, 0.5, 1); glow.sphere(0.11, 8, 5, [1.0, 0.74, 0.36]); glow.pop();
  // collider: counters
  colBox(2.1, 5.95, -5.0, -4.05); colBox(4.98, 5.95, -4.1, -1.25);
}

function addArmchair(g, x, z, yaw, color, extra) {
  g.push(); g.translate(x, 0, z); g.rotY(yaw);
  const dark = sh(color, 0.72), light = sh(color, 1.12);
  g.push(); g.translate(0, 0.2, 0); g.box(1.02, 0.3, 0.92, dark); g.pop();
  g.push(); g.translate(0, 0.44, -0.02); g.box(0.86, 0.2, 0.82, light); g.pop();
  g.push(); g.translate(0, 0.86, 0.38); g.rotX(-0.14); g.box(0.98, 0.92, 0.22, color); g.pop();
  for (const s of [-1, 1]) {
    g.push(); g.translate(s * 0.55, 0.6, 0.02); g.box(0.2, 0.4, 0.92, color); g.pop();
    g.push(); g.translate(s * 0.55, 0.82, 0.02); g.box(0.24, 0.08, 0.96, light); g.pop();
  }
  if (extra) { g.push(); g.translate(0.62, 0.9, 0.05); g.rotZ(0.1); g.box(0.3, 0.05, 0.8, extra); g.pop(); }
  g.pop();
  colCircle(x, z, 0.62);
}
function buildLodgeFurniture(g, glow) {
  // armchairs
  addArmchair(g, -3.9, -2.7, -1.18, [0.40, 0.12, 0.08], [0.62, 0.48, 0.18]);
  addArmchair(g, -1.0, -0.5, -0.245, [0.10, 0.26, 0.17], [0.55, 0.2, 0.14]);
  addArmchair(g, 1.75, -2.15, 0.5, [0.11, 0.17, 0.30], [0.7, 0.55, 0.2]);
  // crate coffee table with clutter
  g.push(); g.translate(0.2, 0.21, -2.55); g.box(1.05, 0.42, 0.62, [0.30, 0.19, 0.10], { top: [0.38, 0.25, 0.13] }); g.pop();
  for (const s of [-1, 1]) { g.push(); g.translate(0.2 + s * 0.42, 0.21, -2.55); g.box(0.07, 0.44, 0.68, PAL.woodDark); g.pop(); }
  g.push(); g.translate(0.0, 0.445, -2.5); g.rotY(0.3); g.box(0.32, 0.035, 0.24, [0.8, 0.72, 0.55]); g.pop();
  g.push(); g.translate(0.45, 0.46, -2.6); g.rotY(-0.4); g.box(0.3, 0.05, 0.22, [0.25, 0.4, 0.5]); g.pop();
  g.push(); g.translate(-0.05, 0.5, -2.65); g.sphere(0.11, 8, 5, [0.8, 0.15, 0.1]); g.pop();
  g.push(); g.translate(-0.05, 0.47, -2.65); g.scale(1.25, 0.5, 1.3); g.sphere(0.1, 8, 4, [0.1, 0.1, 0.11]); g.pop();
  colCircle(0.2, -2.55, 0.62);
  // coat rack by the door
  g.tube([-2.6, 0, 4.5], [-2.6, 1.85, 4.5], 0.05, PAL.woodDark, 6);
  g.tube([-2.95, 1.7, 4.5], [-2.25, 1.7, 4.5], 0.035, PAL.woodDark, 6);
  // wet rain jackets hanging
  const jackets = [[-2.85, [0.95, 0.72, 0.1]], [-2.55, [0.75, 0.16, 0.12]], [-2.3, [0.12, 0.5, 0.55]]];
  for (const [jx, jc] of jackets) { g.push(); g.translate(jx, 1.22, 4.5); g.box(0.3, 0.85, 0.16, jc); g.push(); g.translate(0, 0.1, 0.02); g.box(0.52, 0.16, 0.13, jc); g.pop(); g.pop(); }
  // coat rack base snow puddle (water drips)
  g.push(); g.translate(-2.6, 0.045, 4.45); g.scale(0.5, 0.02, 0.35); g.sphere(1, 8, 4, [0.14, 0.22, 0.3]); g.pop();
  // bookshelf against west wall
  g.push(); g.translate(-5.6, 1.05, 0.4); g.box(0.42, 2.1, 2.4, PAL.woodDark); g.pop();
  for (let s = 0; s < 4; s++) {
    g.push(); g.translate(-5.36, 0.35 + s * 0.48, 0.4); g.box(0.06, 0.05, 2.3, PAL.woodLight); g.pop();
    for (let b = 0; b < 9; b++) {
      const bh = 0.22 + hash(s * 9 + b) * 0.14, col = [[0.5, 0.16, 0.12], [0.14, 0.3, 0.36], [0.62, 0.5, 0.2], [0.3, 0.2, 0.4], [0.7, 0.66, 0.55]][(hash(s * 5 + b * 3) * 5) | 0];
      if (hash(s * 13 + b) < 0.82) { g.push(); g.translate(-5.32, 0.38 + s * 0.48 + bh / 2, -0.62 + b * 0.25); g.box(0.24, bh, 0.16, col); g.pop(); }
    }
  }
  colBox(-6.0, -5.3, -0.9, 1.7);
  // banner / map on north-east wall? keep simple.
}

// World builders part 2: hot tub, woodshed, bike shed, plaza, igloo, rave fuselage, mountain/cave, assembly.
function buildHotTub(g, glow) {
  const [tx, , tz] = L.hotTub;
  g.push(); g.translate(tx, 0, tz);
  g.cyl(2.8, 2.8, 0.14, 20, [0.25, 0.16, 0.10], { topColor: [0.34, 0.23, 0.14] });
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI; g.push(); g.translate(0, 0.145, 0); g.rotY(a); g.box(5.3, 0.012, 0.03, [0.16, 0.10, 0.06]); g.pop(); }
  // staves
  g.push(); g.translate(0, 0, 0); g.lathe([[1.88, 0.1], [1.8, 0.55], [1.86, 0.95]], 20, [0.33, 0.21, 0.12], { capTop: false, capBot: false, flat: true }); g.pop();
  g.lathe([[1.52, 0.4], [1.56, 0.95]], 20, [0.22, 0.13, 0.08], { inward: true });
  // rim
  g.push(); g.translate(0, 0.96, 0); g.scale(1, 0.42, 1); g.torus(1.7, 0.19, 20, 6, [0.44, 0.30, 0.17]); g.pop();
  // iron hoops
  for (const y of [0.36, 0.8]) { g.push(); g.translate(0, y, 0); g.torus(1.835, 0.028, 20, 4, PAL.iron); g.pop(); }
  // steps on +x side
  g.push(); g.translate(2.7, 0.2, 0.2); g.box(0.8, 0.42, 1.2, [0.30, 0.2, 0.12], { top: [0.40, 0.28, 0.16] }); g.pop();
  g.push(); g.translate(3.35, 0.1, 0.2); g.box(0.75, 0.22, 1.4, [0.28, 0.18, 0.11], { top: [0.38, 0.26, 0.15] }); g.pop();
  // water surface (static glow, soft teal)
  glow.push(); glow.translate(tx, 0.83, tz); glow.cyl(1.56, 1.56, 0.02, 20, [0.06, 0.33, 0.40], { capBot: false }); glow.pop();
  // towel + bottle on rim
  g.push(); g.translate(1.0, 1.03, 1.42); g.rotY(0.7); g.box(0.5, 0.06, 0.3, [0.82, 0.78, 0.66]); g.pop();
  g.push(); g.translate(-1.3, 1.1, 1.0); g.cyl(0.045, 0.045, 0.24, 7, [0.15, 0.35, 0.2]); g.pop();
  g.pop();
  colCircle(tx, tz, 2.1);
  addLantern(g, glow, tx + 3.1, tz + 1.7, 2.3);
}

function buildWoodShed(g, glow) {
  const [sx, , sz] = L.woodShed;
  g.push(); g.translate(sx, 0, sz);
  for (const [lx, lz] of [[-1.7, -2.1], [1.7, -2.1], [-1.7, 2.1], [1.7, 2.1]]) g.tube([lx, 0, lz], [lx, 2.7, lz], 0.095, PAL.woodDark, 7, 0.09, true);
  // back + side walls
  g.push(); g.translate(1.74, 1.25, 0); g.box(0.1, 2.5, 4.44, [0.20, 0.13, 0.08]); g.pop();
  for (let i = -1; i <= 1; i++) { g.push(); g.translate(1.74, 1.3, i * 1.45); g.box(0.16, 2.6, 0.14, PAL.woodDark); g.pop(); }
  for (const s of [-1, 1]) { g.push(); g.translate(0, 1.2, s * 2.15); g.box(3.5, 2.3, 0.1, [0.22, 0.14, 0.09]); g.pop(); }
  // roof (higher at the open front)
  g.push(); g.translate(0.05, 2.86, 0); g.rotZ(-0.15); g.box(4.7, 0.16, 5.3, PAL.woodDark, { top: PAL.snowTop }); g.pop();
  g.tube([-1.7, 2.56, -2.15], [-1.7, 2.56, 2.15], 0.075, PAL.woodDark, 6);
  // stacked log wall (ends face the front)
  for (let r = 0; r < 5; r++) {
    for (let zc = 0; zc < 17; zc++) {
      const z = -1.98 + zc * 0.245 + (r % 2) * 0.12 + (hash(r * 31 + zc) - 0.5) * 0.03;
      if (z > 2.02) continue;
      const col = sh([0.37, 0.24, 0.13], 0.7 + hash(r * 7 + zc * 3) * 0.55);
      const len = 1.05 + hash(r + zc * 5) * 0.12;
      for (let c = 0; c < 3; c++) {
        const xEnd = 1.6 - c * 0.26 + (c === 2 ? 0.12 : 0);
        g.push(); g.translate(xEnd, 0.17 + r * 0.205, z); g.rotZ(PI / 2 + (hash(r + zc + c * 9) - 0.5) * 0.05);
        g.cyl(0.105, 0.1, len, 6, sh(col, 0.9 + c * 0.06), { topColor: [0.58, 0.44, 0.27], capBot: false }); g.pop();
      }
    }
  }
  // loose-log crate
  g.push(); g.translate(-1.32, 0.26, 0.3); g.box(0.94, 0.5, 1.86, [0.26, 0.17, 0.10], { top: [0.14, 0.09, 0.06] }); g.pop();
  for (const s of [-1, 1]) { g.push(); g.translate(-1.8, 0.42, 0.3 + s * 0.93); g.box(0.1, 0.36, 0.1, PAL.woodDark); g.pop(); g.push(); g.translate(-0.84, 0.42, 0.3 + s * 0.93); g.box(0.1, 0.36, 0.1, PAL.woodDark); g.pop(); }
  // chopping block + axe
  addStump(g, -1.0, -1.6, 0.33, 0.5);
  g.push(); g.translate(-1.0, 0.62, -1.6); g.rotZ(0.75); g.rotY(0.4);
  g.tube([0, 0, 0], [0, 0.62, 0], 0.022, [0.5, 0.36, 0.2], 6);
  g.box(0.2, 0.12, 0.035, PAL.iron); g.translate(0, 0.56, 0); g.box(0.24, 0.13, 0.04, PAL.iron); g.pop();
  // kindling box on side wall
  g.push(); g.translate(0.6, 1.9, -2.28); g.box(0.9, 0.3, 0.2, [0.28, 0.19, 0.11]); g.pop();
  for (let i = 0; i < 5; i++) { g.push(); g.translate(0.25 + i * 0.16, 1.9, -2.4); g.rotZ(0.5 + hash(i) * 0.5); g.tube([0, 0, 0], [0, 0.3, 0], 0.03, [0.5, 0.36, 0.2], 5); g.pop(); }
  // hanging bulb
  g.tube([0.2, 2.72, 0], [0.2, 2.25, 0], 0.015, PAL.iron, 4);
  glow.push(); glow.translate(sx + 0.2, 2.18, sz); glow.sphere(0.075, 8, 5, [1.0, 0.72, 0.36]); glow.pop();
  g.pop();
  // world-space sign & colliders
  colBox(sx + 1.45, sx + 2.0, sz - 2.3, sz + 2.3);
  colBox(sx - 1.9, sx + 1.9, sz - 2.42, sz - 2.02); colBox(sx - 1.9, sx + 1.9, sz + 2.02, sz + 2.42);
  colBox(sx - 1.86, sx - 0.78, sz - 0.72, sz + 1.32);
  colCircle(sx - 1.0, sz - 1.6, 0.42);
  for (const cs of [-1, 1]) g.tube([sx - 1.72, 2.5, sz + cs * 0.5], [sx - 1.98, 2.38, sz + cs * 0.5], 0.014, PAL.iron, 4);
  World.signs.push({ id: 'wood', pos: [sx - 2.0, 2.13, sz], yaw: -PI / 2, w: 1.5, h: 0.48 });
}

function buildBikeShed(g, glow) {
  const [sx, , sz] = L.bikeShed;
  g.push(); g.translate(sx, 0, sz);
  // floor
  g.push(); g.translate(0.1, 0.03, 0); g.box(8.0, 0.05, 5.1, [0.24, 0.15, 0.09], { top: [0.29, 0.19, 0.11] }); g.pop();
  // posts & walls
  for (const [lx, lz] of [[-4.05, -2.5], [-4.05, 2.5], [4.05, -2.5], [4.05, 2.5]]) g.tube([lx, 0, lz], [lx, 2.8, lz], 0.1, PAL.woodDark, 7, 0.095, true);
  // back wall with vertical planks
  for (let i = 0; i < 15; i++) { g.push(); g.translate(-4.1, 1.3, -2.45 + i * 0.35); g.box(0.07, 2.6, 0.33, sh([0.22, 0.14, 0.085], 0.82 + hash(i * 2.7) * 0.36)); g.pop(); }
  // side walls horizontal planks
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { g.push(); g.translate(0, 0.24 + i * 0.44, s * 2.55); g.box(8.1, 0.4, 0.07, sh([0.21, 0.135, 0.08], 0.84 + hash(i * 3 + s) * 0.32)); g.pop(); }
  // roof
  g.push(); g.translate(0, 2.94, 0); g.rotZ(0.12); g.box(8.9, 0.18, 6.0, PAL.woodDark, { top: PAL.snowTop }); g.pop();
  g.tube([4.05, 2.62, -2.55], [4.05, 2.62, 2.55], 0.085, PAL.woodDark, 7);
  // bikes in a row
  const bikes = [
    { style: 'tourer', frame: [0.12, 0.30, 0.55], accent: [0.1, 0.1, 0.12], bag: [0.85, 0.62, 0.14], bag2: [0.85, 0.62, 0.14] },
    { style: 'fixie', frame: [0.72, 0.13, 0.11], accent: [0.08, 0.08, 0.1] },
    { style: 'fixie', frame: [0.06, 0.06, 0.07], accent: [0.9, 0.7, 0.2] },
    { style: 'tourer', frame: [0.16, 0.38, 0.20], accent: [0.08, 0.08, 0.1], bag: [0.75, 0.28, 0.12], bag2: [0.25, 0.42, 0.5] },
    { style: 'fat', frame: [0.10, 0.48, 0.50], accent: [0.08, 0.08, 0.1] },
    { style: 'fixie', frame: [0.82, 0.80, 0.74], accent: [1.0, 0.25, 0.55] },
  ];
  for (let i = 0; i < bikes.length; i++) {
    const bz = -1.85 + i * 0.74;
    addBike(g, -1.15 + (hash(i * 5.1) - 0.5) * 0.25, 0.06, bz, (hash(i * 3.3) - 0.5) * 0.22, Object.assign({ lean: (i % 2 ? -1 : 1) * 0.07 }, bikes[i]));
  }
  // two more bikes leaning outside by the front-right post
  addBike(g, 4.65, 0, 2.2, 0.45, { style: 'fixie', frame: [0.55, 0.16, 0.5], accent: [0.9, 0.9, 0.85], lean: -0.16 });
  addBike(g, 4.5, 0, -2.35, -0.3, { style: 'tourer', frame: [0.6, 0.35, 0.12], accent: [0.1, 0.1, 0.12], bag: [0.2, 0.45, 0.3], bag2: [0.2, 0.45, 0.3], lean: 0.2 });
  // repair stand with a bike up in the air
  g.tube([1.7, 0.05, -1.55], [1.7, 1.35, -1.55], 0.045, PAL.steel, 6);
  g.tube([1.7, 1.35, -1.55], [1.7, 1.55, -1.35], 0.035, PAL.steel, 6);
  g.push(); g.translate(1.7, 0.78, -1.05); g.rotY(-PI / 2); g.rotZ(0.1); addBike(g, 0, 0, 0, 0, { style: 'fixie', frame: [0.85, 0.55, 0.1], accent: [0.07, 0.07, 0.08] }); g.pop();
  // toolboard on back wall
  g.push(); g.translate(-4.02, 1.75, 0.1); g.box(0.06, 0.9, 2.2, [0.30, 0.20, 0.11]); g.pop();
  for (let i = 0; i < 7; i++) {
    const tz = -0.85 + i * 0.29, tl = 0.22 + hash(i * 4.2) * 0.2;
    g.push(); g.translate(-3.95, 1.82, tz); g.box(0.025, tl, 0.045, PAL.steel); g.pop();
    if (i % 2 === 0) { g.push(); g.translate(-3.95, 1.82 + tl / 2, tz); g.box(0.03, 0.07, 0.11, PAL.steel); g.pop(); }
  }
  g.push(); g.translate(-3.9, 1.82, 0.75); g.rotX(1.2); g.cyl(0.075, 0.075, 0.05, 12, [0.3, 0.3, 0.33]); g.pop();
  // workbench with parts
  g.push(); g.translate(-3.45, 0.45, 1.15); g.box(0.75, 0.9, 1.95, [0.25, 0.16, 0.09], { top: [0.36, 0.25, 0.14] }); g.pop();
  g.push(); g.translate(-3.4, 0.96, 0.6); g.box(0.4, 0.12, 0.5, [0.1, 0.1, 0.11]); g.pop();
  g.push(); g.translate(-3.4, 0.97, 1.3); g.torus(0.16, 0.025, 12, 5, PAL.steel); g.pop();
  for (let i = 0; i < 3; i++) { g.push(); g.translate(-3.4, 0.94 + i * 0.09, 1.75); g.torus(0.22, 0.045, 12, 5, i === 2 ? [0.5, 0.5, 0.55] : PAL.rubber); g.pop(); }
  // shelf with helmets on side wall
  g.push(); g.translate(-2.2, 2.05, 2.28); g.box(2.0, 0.06, 0.34, PAL.woodDark, { top: PAL.woodLight }); g.pop();
  const hcols = [[0.8, 0.2, 0.15], [0.9, 0.82, 0.7], [0.15, 0.5, 0.6], [0.9, 0.7, 0.15]];
  for (let i = 0; i < 4; i++) { g.push(); g.translate(-2.95 + i * 0.5, 2.16, 2.28); g.scale(1.0, 0.72, 1.15); g.sphere(0.125, 9, 5, hcols[i]); g.pop(); }
  // tire heap in back corner
  for (let i = 0; i < 4; i++) { g.push(); g.translate(-3.2, 0.1 + i * 0.1, -2.0); g.rotX(0.12 * (i - 1.5)); g.torus(0.30, 0.045, 14, 5, PAL.rubber); g.pop(); }
  // hanging lantern
  g.tube([3.95, 2.55, 0.9], [3.95, 2.2, 0.9], 0.015, PAL.iron, 4);
  glow.push(); glow.translate(sx + 3.95, 2.12, sz + 0.9); glow.sphere(0.075, 8, 5, [1.0, 0.72, 0.36]); glow.pop();
  g.pop();
  // colliders
  colBox(sx - 4.3, sx - 3.95, sz - 2.7, sz + 2.7);
  colBox(sx - 4.3, sx + 4.3, sz - 2.72, sz - 2.42); colBox(sx - 4.3, sx + 4.3, sz + 2.42, sz + 2.72);
  colBox(sx - 2.1, sx - 0.3, sz - 2.15, sz + 2.1);
  colBox(sx - 3.95, sx - 3.0, sz + 0.1, sz + 2.1);
  World.signs.push({ id: 'bikes', pos: [sx + 4.34, 2.2, sz], yaw: PI / 2, w: 2.9, h: 0.66 });
}

// ---------- plaza + ice statue ----------
function buildPlaza(g, glow) {
  const [px, , pz] = L.statue;
  g.push(); g.translate(px, 0.02, pz); g.cyl(6.6, 6.6, 0.09, 24, [0.22, 0.24, 0.31], { topColor: [0.29, 0.32, 0.42] }); g.pop();
  g.push(); g.translate(px, 0.33, pz); g.box(2.8, 0.62, 2.8, [0.27, 0.31, 0.42], { top: PAL.iceDeep }); g.pop();
  g.push(); g.translate(px, 0.68, pz); g.box(3.05, 0.12, 3.05, [0.46, 0.70, 0.9], { top: PAL.iceLight }); g.pop();
  // ice sculpture of a cyclist on a fixie
  const ic = (x, y, z, r, len, tone) => {
    g.push(); g.translate(x, y, z); g.rotX(PI);
    g.cone(r, len, 6, sh(mixC(PAL.ice, PAL.iceLight, 0.65), tone), { capBot: false });
    g.pop();
  };
  g.push(); g.translate(px, 0.74, pz); g.rotY(2.3); g.scale(1.42, 1.42, 1.42);
  addBike(g, 0, 0, 0, 0, { style: 'fixie', ice: true });
  // icicles hanging off the frozen bike and rider
  // handlebar ends & grips
  ic(0.37, 1.012, 0.22, 0.028, 0.36, 1.0); ic(0.37, 1.012, 0.15, 0.020, 0.20, 0.93); ic(0.37, 1.012, 0.05, 0.018, 0.13, 0.9);
  ic(0.37, 1.012, -0.07, 0.020, 0.17, 0.95); ic(0.37, 1.012, -0.16, 0.024, 0.27, 0.97); ic(0.37, 1.012, -0.22, 0.030, 0.40, 1.02);
  // saddle underside
  ic(-0.335, 0.996, 0.04, 0.022, 0.18, 0.94); ic(-0.275, 0.996, -0.035, 0.028, 0.31, 0.98); ic(-0.215, 0.996, 0.035, 0.020, 0.15, 0.92);
  // frame tubes
  ic(-0.02, 0.905, 0, 0.022, 0.25, 0.96); ic(0.19, 0.91, 0, 0.018, 0.18, 0.93);
  ic(0.22, 0.568, 0, 0.018, 0.15, 0.92); ic(-0.30, 0.292, 0, 0.019, 0.18, 0.94);
  ic(-0.36, 0.602, 0, 0.017, 0.15, 0.9); ic(-0.06, 0.205, 0.06, 0.018, 0.10, 0.95);
  // rider: elbows, forearms, knees, shins
  ic(0.315, 1.075, 0.185, 0.027, 0.26, 0.98); ic(0.32, 1.07, -0.18, 0.024, 0.20, 0.94);
  ic(0.35, 1.067, 0.21, 0.018, 0.14, 0.92); ic(0.35, 1.067, -0.21, 0.018, 0.11, 0.9);
  ic(0.135, 0.682, 0.09, 0.026, 0.22, 0.96); ic(0.135, 0.682, -0.09, 0.026, 0.26, 0.94);
  ic(0.118, 0.42, 0.095, 0.016, 0.10, 0.9); ic(-0.02, 0.56, -0.095, 0.017, 0.12, 0.92);
  // chin & back of the head
  ic(0.335, 1.39, 0.05, 0.017, 0.14, 0.96); ic(0.335, 1.39, -0.05, 0.020, 0.20, 0.98); ic(0.22, 1.42, 0, 0.018, 0.17, 0.93);
  g.pop();
  glow.push(); glow.translate(px, 0.76, pz); glow.scale(1.5, 0.03, 1.5); glow.sphere(1, 12, 4, [0.3, 0.5, 0.75]); glow.pop();
  colCircle(px, pz, 1.95);
  // fireworks launchers
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.31, lx = px + Math.cos(a) * 4.7, lz = pz + Math.sin(a) * 4.7;
    g.push(); g.translate(lx, 0.04, lz); g.rotY(PI - a); g.rotZ(0.3); g.cyl(0.09, 0.08, 0.55, 8, [0.11, 0.11, 0.15], { topColor: [0.04, 0.04, 0.05] }); g.pop();
    g.push(); g.translate(lx, 0.03, lz); g.scale(0.36, 0.16, 0.36); g.sphere(1, 7, 4, PAL.snow); g.pop();
  }
  // gem stand
  const [sx, sy, sz] = L.standTop;
  g.push(); g.translate(sx, 0.45, sz); g.box(0.56, 0.9, 0.56, [0.28, 0.32, 0.42]); g.pop();
  g.push(); g.translate(sx, 0.94, sz); g.box(0.72, 0.09, 0.72, [0.33, 0.38, 0.5]); g.pop();
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; g.tube([sx + Math.cos(a) * 0.17, sy - 0.08, sz + Math.sin(a) * 0.17], [sx + Math.cos(a) * 0.085, sy + 0.08, sz + Math.sin(a) * 0.085], 0.022, PAL.steel, 5, 0.012, true); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; glow.push(); glow.translate(sx + Math.cos(a) * 0.285, 0.5, sz + Math.sin(a) * 0.285); glow.rotY(-a); glow.box(0.03, 0.5, 0.04, [0.10, 0.28, 0.34]); glow.pop(); }
  colCircle(sx, sz, 0.45);
  // log bench facing the statue
  const bx = -3.6, bz = 25.6, byaw = Math.atan2(3.6, 4.6);
  g.push(); g.translate(bx, 0, bz); g.rotY(-byaw + PI);
  g.push(); g.translate(-0.85, 0.16, 0); g.cyl(0.2, 0.18, 0.42, 8, [0.24, 0.15, 0.09], { topColor: [0.5, 0.36, 0.2] }); g.pop();
  g.push(); g.translate(0.85, 0.16, 0); g.cyl(0.2, 0.18, 0.42, 8, [0.24, 0.15, 0.09], { topColor: [0.5, 0.36, 0.2] }); g.pop();
  g.push(); g.translate(0, 0.4, 0); g.box(2.5, 0.11, 0.56, [0.34, 0.22, 0.12], { top: PAL.snow }); g.pop();
  g.pop();
  colCircle(bx, bz, 1.1);
}

// ---------- igloo ----------
function addIglooSleeper(g, cx, cz) {
  const skin = [0.76, 0.58, 0.45], hair = [0.42, 0.22, 0.10], hairD = [0.30, 0.14, 0.06];
  const flannel = [0.48, 0.16, 0.12], flannel2 = [0.68, 0.34, 0.22], bag = [0.16, 0.30, 0.38], bagTop = [0.22, 0.38, 0.46], bagDark = [0.10, 0.20, 0.27];
  const pillow = [0.80, 0.76, 0.66], pillowTop = [0.88, 0.84, 0.75], mat = [0.24, 0.15, 0.10];
  g.push();
  // rolled mat on the fur rug
  g.push(); g.translate(cx, 0.14, cz + 0.08); g.box(0.84, 0.035, 1.92, mat, { top: [0.32, 0.2, 0.13] }); g.pop();
  // quilted sleeping bag with rounded foot end
  g.push(); g.translate(cx, 0.225, cz + 0.37); g.box(0.64, 0.17, 1.44, bag, { top: bagTop }); g.pop();
  g.ellipsoid(cx, 0.23, cz + 1.08, 0.32, 0.105, 0.14, 9, 5, bagTop);
  for (let i = 0; i < 5; i++) { g.push(); g.translate(cx, 0.314, cz - 0.18 + i * 0.29); g.box(0.60, 0.008, 0.022, bagDark); g.pop(); }
  g.tube([cx + 0.325, 0.27, cz - 0.28], [cx + 0.325, 0.27, cz + 0.95], 0.010, [0.56, 0.58, 0.6], 5);
  // plaid pillow and folded flannel blanket edge
  g.push(); g.translate(cx, 0.185, cz - 0.57); g.box(0.48, 0.12, 0.36, pillow, { top: pillowTop }); g.pop();
  g.push(); g.translate(cx, 0.29, cz - 0.15); g.rotX(-0.12); g.box(0.68, 0.13, 0.24, flannel2, { top: [0.78, 0.44, 0.28] }); g.pop();
  // sleeping woman's face-up head, closed eyes, nose, mouth
  g.ellipsoid(cx, 0.355, cz - 0.51, 0.112, 0.097, 0.118, 10, 6, skin);
  g.ellipsoid(cx, 0.345, cz - 0.575, 0.122, 0.105, 0.092, 10, 5, hair);
  const br = [[cx + 0.095, 0.345, cz - 0.575, 0.044], [cx + 0.118, 0.33, cz - 0.50, 0.039], [cx + 0.13, 0.315, cz - 0.43, 0.034], [cx + 0.142, 0.30, cz - 0.36, 0.030], [cx + 0.15, 0.285, cz - 0.295, 0.026]];
  for (let i = 0; i < br.length; i++) { const q = br[i]; g.push(); g.translate(q[0], q[1], q[2]); g.sphere(q[3], 7, 4, i % 2 ? hairD : hair); g.pop(); }
  g.push(); g.translate(cx + 0.153, 0.276, cz - 0.266); g.rotX(PI / 2); g.torus(0.022, 0.009, 8, 4, [0.14, 0.12, 0.1]); g.pop();
  for (const s of [-1, 1]) { g.push(); g.translate(cx + s * 0.044, 0.442, cz - 0.50); g.box(0.028, 0.008, 0.010, [0.12, 0.08, 0.06]); g.pop(); }
  g.ellipsoid(cx, 0.447, cz - 0.475, 0.018, 0.022, 0.02, 6, 4, skin);
  g.push(); g.translate(cx, 0.432, cz - 0.447); g.box(0.050, 0.009, 0.010, [0.28, 0.12, 0.10]); g.pop();
  // flannel shoulders and arms folded on top of the bag
  g.ellipsoid(cx, 0.30, cz - 0.18, 0.22, 0.105, 0.16, 8, 5, flannel);
  for (const s of [-1, 1]) {
    const sh = [cx + s * 0.185, 0.30, cz - 0.18], el = [cx + s * 0.245, 0.315, cz + 0.01], hd = [cx + s * 0.075, 0.35, cz + 0.075];
    g.tube(sh, el, 0.058, flannel, 7, 0.050, false); g.tube(el, hd, 0.048, flannel2, 7, 0.042, false);
    g.push(); g.translate(hd[0], hd[1], hd[2]); g.sphere(0.045, 7, 4, skin); g.pop();
  }
  // feet bumps under the bag and a folded jacket beside the mat
  g.ellipsoid(cx - 0.17, 0.235, cz + 1.04, 0.16, 0.085, 0.12, 7, 4, bag);
  g.ellipsoid(cx + 0.17, 0.235, cz + 1.04, 0.16, 0.085, 0.12, 7, 4, bag);
  g.push(); g.translate(cx + 0.52, 0.14, cz - 0.32); g.rotY(0.4); g.box(0.28, 0.16, 0.34, [0.20, 0.28, 0.22], { top: [0.28, 0.38, 0.30] }); g.pop();
  g.pop();
}
function buildIgloo(g, glow, dWarm) {
  const [ix, , iz] = L.igloo;
  const seg = 20;
  g.push(); g.translate(ix, 0, iz);
  g.cyl(4.7, 4.7, 0.05, 22, [0.58, 0.66, 0.84], { topColor: [0.64, 0.72, 0.88] });
  const profile = [[4.2, 0.04], [4.2, 0.62], [3.85, 0.66], [3.85, 1.27], [3.4, 1.31], [3.4, 1.87], [2.85, 1.91], [2.85, 2.42], [2.15, 2.46], [2.15, 2.92], [1.35, 2.96], [1.35, 3.36], [0.6, 3.4], [0.45, 3.75]];
  const colors = [];
  for (let j = 0; j < profile.length - 1; j++) colors.push(j % 2 === 0 ? [0.62, 0.70, 0.88] : [0.48, 0.57, 0.80]);
  const skip = (i, j) => (j <= 7 && (i === 0 || i === seg - 1));
  g.lathe(profile, seg, PAL.snow, { flat: true, colors, skip, capTop: true, capColor: [0.70, 0.78, 0.93] });
  const innerCols = colors.map((c, j) => j % 2 === 0 ? [0.76, 0.78, 0.9] : [0.6, 0.66, 0.84]);
  g.lathe(profile.map(p => [p[0] * 0.985, p[1]]), seg, PAL.snow, { flat: true, colors: innerCols, skip, inward: true });
  // tunnel
  for (const s of [-1, 1]) {
    g.push(); g.translate(4.5, 1.15, s * 0.99); g.box(1.9, 2.3, 0.38, [0.56, 0.65, 0.85]); g.pop();
    for (let i = 0; i < 3; i++) { g.push(); g.translate(3.85 + i * 0.62, 1.15, s * 0.8); g.box(0.05, 2.3, 0.05, [0.38, 0.47, 0.7]); g.pop(); }
    g.push(); g.translate(4.5, 1.52, s * 0.99); g.box(1.94, 0.06, 0.4, [0.38, 0.47, 0.7]); g.pop();
  }
  g.push(); g.translate(4.5, 2.48, 0); g.box(2.0, 0.38, 2.5, [0.62, 0.70, 0.88], { top: PAL.snowTop }); g.pop();
  g.push(); g.translate(4.5, 2.3, 0); g.box(1.86, 0.05, 1.66, [0.42, 0.5, 0.72]); g.pop();
  for (let i = 0; i < 3; i++) { g.push(); g.translate(3.85 + i * 0.62, 2.66, 0); g.box(0.05, 0.05, 2.5, [0.4, 0.48, 0.7]); g.pop(); }
  // interior: fur rugs
  g.push(); g.translate(-0.3, 0.075, 0.1); g.box(2.2, 0.05, 1.8, [0.34, 0.22, 0.14]); g.pop();
  g.push(); g.translate(-0.3, 0.1, 0.1); g.rotY(0.2); g.box(1.6, 0.04, 1.2, [0.55, 0.45, 0.34]); g.pop();
  // someone asleep on the rug
  addIglooSleeper(g, -0.32, 0.10);
  // ice shelves around the back with candles
  const shelf = (lx, lz, w, ry) => { g.push(); g.translate(lx, 0.3, lz); g.rotY(ry); g.box(w, 0.6, 0.8, [0.52, 0.62, 0.84], { top: [0.74, 0.84, 0.96] }); g.pop(); };
  shelf(-2.3, 0.0, 1.2, 0.0); shelf(-1.75, 1.65, 1.1, 0.75); shelf(-1.75, -1.65, 1.1, -0.75); shelf(0.6, 2.35, 1.1, 1.35); shelf(0.6, -2.35, 1.1, -1.35);
  const cands = [[-2.25, 0.6, 0.32, 0.2], [-2.5, 0.6, -0.18, 0.14], [-2.0, 0.6, -0.3, 0.24], [-1.72, 0.6, 1.55, 0.18], [-1.95, 0.6, 1.95, 0.24], [-1.72, 0.6, -1.5, 0.2], [-1.95, 0.6, -1.98, 0.15], [0.55, 0.6, 2.3, 0.2], [0.9, 0.6, 2.45, 0.16], [0.55, 0.6, -2.3, 0.22], [0.9, 0.6, -2.45, 0.15],
    [1.7, 0.07, 1.3, 0.26], [1.85, 0.07, 1.05, 0.16], [1.65, 0.07, -1.3, 0.2], [0.2, 0.07, -1.9, 0.22], [0.0, 0.07, 1.9, 0.18]];
  g.pop();
  for (const [lx, ly, lz, h] of cands) addCandle(g, dWarm, ix + lx, ly, iz + lz, h);
  colRing(ix, iz, 4.2, 0.7, { x0: ix + 2.1, x1: ix + 7, z0: iz - 0.82, z1: iz + 0.82 });
  colBox(ix + 3.5, ix + 5.6, iz - 1.22, iz - 0.82); colBox(ix + 3.5, ix + 5.6, iz + 0.82, iz + 1.22);
  colBox(ix - 2.9, ix - 1.7, iz - 0.6, iz + 0.6);
  World.iglooSleeper = { name: 'Wren', pos: [ix - 0.32, 0.15, iz + 0.10], head: [ix - 0.32, 0.41, iz - 0.41], sleeping: true };
}

// ---------- rave fuselage ----------
function buildFuselage(g, glow, dRings, dTiles, dDisco) {
  const F = L.fuselage, FX = F.x, FZ = 26, FR = F.r, IR = 2.72, FCY = F.cy;
  const N = 28, step = TAU / N;
  const zS = [16, 18, 20, 22, 23.95, 26, 28.05, 30, 32, 34, 36];
  const rowCols = [C('#0d1424'), [0.64, 0.68, 0.77], [0.70, 0.74, 0.83], [0.93, 0.71, 0.15], [0.09, 0.48, 0.54], [0.70, 0.74, 0.83], [0.64, 0.68, 0.77], C('#0d1424')];
  // the door is the lower-west quadrant (angles pi..pi+0.9 rad) between z 23.95 and 28.05
  const inDoor = (i, k) => (i >= 14 && i <= 17) && (k === 4 || k === 5);
  // outer skin (tube along Z, circle in X/Y around (FX, FCY))
  for (let i = 0; i < N; i++) {
    const a0 = i * step, a1 = (i + 1) * step, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const n0 = [c0, s0, 0], n1 = [c1, s1, 0];
    const y0 = FCY + FR * s0, y1 = FCY + FR * s1, x0 = FX + FR * c0, x1 = FX + FR * c1;
    const am = (a0 + a1) / 2, row = Math.min(7, Math.max(0, Math.floor(clamp(((FCY + FR * Math.sin(am)) + 0.3) / 5.8, 0, 0.999) * 8)));
    for (let k = 0; k < zS.length - 1; k++) {
      if (inDoor(i, k)) continue;
      const z0 = zS[k], z1 = zS[k + 1];
      const col = sh(rowCols[row], 0.84 + hash(i * 5.3 + k * 7.1) * 0.32);
      g.quadN([x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], col, n0, n0, n1, n1);
    }
  }
  // inner liner
  for (let i = 0; i < N; i++) {
    const a0 = i * step, a1 = (i + 1) * step, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const n0 = [-c0, -s0, 0], n1 = [-c1, -s1, 0];
    const y0 = FCY + IR * s0, y1 = FCY + IR * s1, x0 = FX + IR * c0, x1 = FX + IR * c1;
    const am = (a0 + a1) / 2, row = Math.min(7, Math.max(0, Math.floor(clamp(((FCY + FR * Math.sin(am)) + 0.3) / 5.8, 0, 0.999) * 8)));
    for (let k = 0; k < zS.length - 1; k++) {
      if (inDoor(i, k)) continue;
      const z0 = zS[k], z1 = zS[k + 1];
      const col = sh(row % 2 ? [0.07, 0.06, 0.125] : [0.095, 0.072, 0.165], 0.85 + hash(i * 3.1 + k * 2.7) * 0.3);
      g.quadN([x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], col, n0, n0, n1, n1);
    }
  }
  // door trim: header bar along the hatch + step
  g.tube([FX - 2.86, 2.63, 23.85], [FX - 2.86, 2.63, 28.15], 0.085, [0.93, 0.71, 0.15], 7);
  g.tube([FX - 2.82, 2.63, 23.95], [FX - 3.0, 0.42, 23.95], 0.06, [0.1, 0.1, 0.13], 6);
  g.tube([FX - 2.82, 2.63, 28.05], [FX - 3.0, 0.42, 28.05], 0.06, [0.1, 0.1, 0.13], 6);
  g.push(); g.translate(FX - 2.25, 0.37, 26); g.box(0.8, 0.12, 4.0, [0.13, 0.12, 0.17], { top: [0.2, 0.19, 0.24] }); g.pop();
  // snow banked against the belly
  for (const s of [-1, 1]) { g.push(); g.translate(FX, -0.25, s > 0 ? 36.6 : 15.4); g.scale(2.6, 0.8, 1.6); g.sphere(1, 10, 5, PAL.snow); g.pop(); }
  // floor
  g.push(); g.translate(FX, 0.4, 26); g.box(3.3, 0.1, 19.7, [0.07, 0.06, 0.11], { top: [0.10, 0.085, 0.16] }); g.pop();
  // nose, tail, fin, stabs
  g.push(); g.translate(FX, FCY, 16); g.scale(1, 1, 0.72); g.sphere(FR + 0.01, 24, 9, [0.68, 0.72, 0.81]); g.pop();
  glow.push(); glow.translate(FX, 4.68, 14.72); glow.rotX(-0.9); glow.box(1.7, 0.08, 0.95, [0.07, 0.13, 0.24]); glow.pop();
  g.push(); g.translate(FX, FCY, 36); g.mul(M4.alignY([0, 0, 1])); g.cyl(2.4, 0.45, 4.6, 24, [0.64, 0.68, 0.77], { capBot: false, y0: -0.4 }); g.pop();
  g.push(); g.translate(FX, 6.1, 38.4); g.rotX(0.2); g.box(0.16, 3.2, 2.3, [0.93, 0.71, 0.15]); g.pop();
  g.push(); g.translate(FX, 6.2, 38.35); g.rotX(0.2); g.box(0.2, 0.5, 2.34, [0.09, 0.1, 0.2]); g.pop();
  g.push(); g.translate(FX, 2.95, 39.2); g.box(4.4, 0.12, 1.5, [0.68, 0.72, 0.81], { top: PAL.snow }); g.pop();
  // broken stub wing on the east side, snow-buried
  g.push(); g.translate(FX + 4.4, 0.85, 30.6); g.rotZ(0.13); g.rotY(-0.12); g.box(4.2, 0.24, 2.6, [0.66, 0.70, 0.8], { top: PAL.snowTop }); g.pop();
  g.push(); g.translate(FX + 4.4, 0.6, 30.6); g.box(2.2, 0.8, 2.8, PAL.snow); g.pop();
  // landing gear struts + wheels
  for (const s of [-1, 1]) {
    g.tube([FX + s * 1.5, 0.5, 22.2], [FX + s * 1.7, 0.22, 22.2], 0.09, PAL.steel, 6);
    g.push(); g.translate(FX + s * 1.75, 0.2, 22.2); g.rotX(PI / 2); g.cyl(0.3, 0.3, 0.2, 12, PAL.rubber, { y0: -0.1 }); g.pop();
    g.tube([FX + s * 1.5, 0.5, 29.6], [FX + s * 1.7, 0.22, 29.6], 0.09, PAL.steel, 6);
    g.push(); g.translate(FX + s * 1.75, 0.2, 29.6); g.rotX(PI / 2); g.cyl(0.3, 0.3, 0.2, 12, PAL.rubber, { y0: -0.1 }); g.pop();
  }
  // speakers (static)
  const stacks = [[FX - 1.72, 20.3], [FX + 1.72, 20.3], [FX - 1.72, 31.4], [FX + 1.72, 31.4]];
  for (const [sxp, szp] of stacks) {
    g.push(); g.translate(sxp, 1.36, szp); g.box(0.72, 1.8, 0.85, [0.045, 0.045, 0.06], { top: [0.09, 0.09, 0.11] }); g.pop();
    g.push(); g.translate(sxp, 1.7, szp); g.box(0.7, 0.36, 0.80, [0.07, 0.07, 0.09]); g.pop();
    const dir = sxp < FX ? 1 : -1;
    for (const [yo, r] of [[1.75, 0.2], [1.2, 0.24]]) { glow.push(); glow.translate(sxp + dir * 0.37, yo, szp); glow.rotZ(dir * PI / 2); glow.cyl(r, r * 0.8, 0.03, 12, [0.33, 0.12, 0.5]); glow.pop(); }
    colBox(sxp - 0.45, sxp + 0.45, szp - 0.5, szp + 0.5);
  }
  // DJ booth
  g.push(); g.translate(FX, 0.72, 34.35); g.box(3.3, 0.52, 2.0, [0.06, 0.055, 0.09]); g.pop();
  g.push(); g.translate(FX, 1.36, 33.75); g.box(2.6, 0.86, 0.65, [0.08, 0.07, 0.12], { top: [0.13, 0.11, 0.2] }); g.pop();
  for (const s of [-1, 1]) { glow.push(); glow.translate(FX + s * 0.65, 1.8, 33.72); glow.cyl(0.17, 0.17, 0.035, 14, [0.15, 0.5, 0.62]); glow.pop(); g.push(); g.translate(FX + s * 0.65, 1.78, 33.72); g.cyl(0.2, 0.2, 0.035, 14, PAL.iron); g.pop(); }
  glow.push(); glow.translate(FX, 1.82, 33.66); glow.box(0.36, 0.3, 0.025, [0.2, 0.42, 0.55]); glow.pop();
  colBox(FX - 1.7, FX + 1.7, 33.35, 35.45);
  // LED rings + dance tiles (dynamic glow meshes, white base → tinted per frame)
  for (const z of [19.2, 21.6, 24, 26, 28, 30.4, 32.8]) {
    dRings.push(); dRings.translate(FX, FCY, z); dRings.rotX(PI / 2); dRings.torus(IR - 0.1, 0.05, 28, 5, [1, 1, 1]); dRings.pop();
  }
  for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) {
    const kk = (r + k) % 2 ? 1.0 : 0.55;
    dTiles.push(); dTiles.translate(FX + (r ? 0.62 : -0.62), 0.466, 19.9 + k * 1.5); dTiles.box(0.52, 0.03, 0.92, [kk, kk, kk]); dTiles.pop();
  }
  // disco ball
  // model transform places & spins the ball at (FX, 4.55, 26.2): keep its geometry centred on its own origin
  dDisco.sphere(0.46, 12, 7, [0.86, 0.82, 0.98]);
  g.tube([FX, 4.55, 26.2], [FX, 5.75, 26.2], 0.03, PAL.steel, 5);
  // livery board above the door; interior "EMB AIR" neon floats above the DJ booth facing the dance floor
  g.push(); g.translate(FX - 2.72, 3.62, 26); g.box(0.14, 1.02, 4.1, [0.93, 0.71, 0.15]); g.pop();
  g.push(); g.translate(FX - 2.64, 3.62, 26); g.box(0.06, 1.1, 0.16, C('#0d1424')); g.pop();
  g.push(); g.translate(FX - 2.64, 3.62, 25.1); g.box(0.06, 1.1, 0.06, C('#0d1424')); g.pop();
  g.push(); g.translate(FX - 2.64, 3.62, 26.9); g.box(0.06, 1.1, 0.06, C('#0d1424')); g.pop();
  colBox(FX - 2.28, FX - 1.94, 16, F.doorZ0); colBox(FX - 2.28, FX - 1.94, F.doorZ1, 36);
  colBox(FX + 1.94, FX + 2.28, 16, 36);
  colBox(FX - 1.94, FX + 1.94, 15.6, 16.0); colBox(FX - 1.94, FX + 1.94, 36.0, 36.4);
  World.signs.push({ id: 'raveOut', pos: [FX - 2.82, 3.62, 26], yaw: -PI / 2, w: 3.7, h: 0.86 });
  World.signs.push({ id: 'raveIn', pos: [FX, 3.85, 35.45], yaw: PI, w: 2.6, h: 0.65 });
}

// ---------- mountain + cave ----------
function buildCave(g, glow) {
  const R = (x, h, z, w, d, ry) => {
    g.push(); g.translate(x, h / 2, z); g.rotY(ry); g.box(w, h, d, sh(PAL.rock, 0.8 + hash(x * 1.7 + z) * 0.35), { top: PAL.snowTop }); g.pop();
    // a couple of ledges for craggy silhouette
    g.push(); g.translate(x + 0.6 * Math.sign(x || 1), h * 0.62, z - d * 0.18); g.rotY(ry * 1.7); g.box(w * 0.72, h * 0.3, d * 0.8, sh(PAL.rock, 0.95), { top: PAL.snow }); g.pop();
  };
  R(-3.9, 5.4, 39.8, 6.7, 4.2, 0.04); R(-8.8, 8.9, 40.9, 6.0, 5.2, -0.08); R(-14.6, 6.6, 40.1, 6.4, 4.6, 0.07);
  R(-20.7, 9.6, 41.2, 6.4, 5.0, -0.05); R(-26.6, 7.0, 40.2, 6.0, 4.4, 0.06);
  R(7.3, 5.9, 39.9, 6.0, 4.2, -0.05); R(12.6, 9.2, 40.9, 6.0, 5.2, 0.07); R(18.3, 7.4, 40.2, 6.2, 4.6, -0.06);
  R(24.2, 9.9, 41.2, 6.2, 5.0, 0.05); R(29.8, 6.8, 40.0, 5.6, 4.2, -0.04);
  // lintel over the cave mouth
  g.push(); g.translate(1.9, 5.42, 39.5); g.box(5.6, 4.44, 4.8, sh(PAL.rock, 0.9), { top: PAL.snowTop }); g.pop();
  g.push(); g.translate(1.9, 9.0, 42.5); g.box(7.4, 3.0, 5.6, sh(PAL.rock, 1.05), { top: PAL.snowTop }); g.pop();
  // big massif cones behind (kept clear of the cave tunnel & chamber in front)
  const mass = [[4, 83, 30, 38], [-24, 61, 24, 24], [30, 63, 26, 29], [-44, 52, 24, 22], [50, 54, 24, 24]];
  for (const [x, z, r, h] of mass) {
    g.push(); g.translate(x, 0, z); g.rotY(hash(x) * 4); g.cone(r, h, 9, sh(PAL.rockDark, 0.9 + hash(z) * 0.25), { capBot: false }); g.pop();
    g.push(); g.translate(x, h * 0.6, z); g.rotY(hash(x + 2) * 4); g.cone(r * 0.44, h * 0.42, 9, [0.34, 0.4, 0.55], { capBot: false }); g.pop();
  }
  // icicles under the lintel lip + snow framing the mouth
  for (const [x, y, z, len] of [[0.2, 3.24, 37.05, 0.7], [0.9, 3.24, 36.98, 0.45], [1.8, 3.24, 37.02, 0.95], [2.7, 3.24, 36.96, 0.5], [3.5, 3.24, 37.04, 0.8], [0.5, 3.24, 37.0, 0.55], [3.2, 3.24, 37.0, 0.85], [1.3, 3.24, 36.97, 0.4], [2.3, 3.24, 36.99, 0.6]]) {
    g.push(); g.translate(x, y, z); g.rotX(PI); g.cone(0.08, len, 6, [0.62, 0.82, 0.97], { capBot: false }); g.pop();
  }
  g.ellipsoid(1.9, 7.74, 37.55, 3.1, 0.5, 1.0, 10, 5, PAL.snow);
  g.ellipsoid(1.9, 3.7, 37.12, 2.85, 0.42, 0.34, 12, 5, PAL.snowTop);
  g.ellipsoid(-0.55, 3.55, 37.08, 1.15, 0.72, 0.5, 9, 5, PAL.snow);
  g.ellipsoid(4.35, 3.55, 37.08, 1.15, 0.72, 0.5, 9, 5, PAL.snow);
  g.ellipsoid(-4.2, 0.4, 37.1, 3.4, 0.75, 1.5, 9, 5, PAL.snow);
  g.ellipsoid(8.2, 0.4, 37.1, 3.4, 0.75, 1.5, 9, 5, PAL.snow);
  g.ellipsoid(1.9, 0.25, 36.9, 4.6, 0.35, 0.8, 10, 5, PAL.snowDim);
  // tunnel interior (inward-facing)
  const rc = [0.215, 0.205, 0.24];
  const zs = [38.0, 39.3, 40.6, 41.9, 43.3];
  for (let k = 0; k < zs.length - 1; k++) {
    const za = zs[k], zb = zs[k + 1];
    const j1 = (hash(k * 3.3) - 0.5) * 0.25, j2 = (hash(k * 5.1 + 2) - 0.5) * 0.25;
    const colW = sh(rc, 0.8 + hash(k * 2.2) * 0.4), colF = sh(rc, 0.7 + hash(k * 4.4) * 0.2), colC = sh(rc, 0.6 + hash(k * 1.3) * 0.2);
    // left wall (x=0.3, normal +x)
    g.quadN([0.3, 0, zb], [0.3, 0, za], [0.3 + j1, 3.2, za], [0.3 + j2, 3.2, zb], colW, [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0]);
    // right wall (x=3.7, normal -x)
    g.quadN([3.7, 0, za], [3.7, 0, zb], [3.7 - j2, 3.2, zb], [3.7 - j1, 3.2, za], colW, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
    // ceiling (normal -y)
    g.quadN([0.3 + j1, 3.2, za], [3.7 - j1, 3.2, za], [3.7 - j2, 3.2, zb], [0.3 + j2, 3.2, zb], colC, [0, -1, 0], [0, -1, 0], [0, -1, 0], [0, -1, 0]);
    // floor (normal +y)
    g.quadN([0.3, 0.03, za], [3.7, 0.03, za], [3.7, 0.03, zb], [0.3, 0.03, zb], colF, [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]);
  }
  // tunnel mouth rock jambs framing the opening
  g.push(); g.translate(0.1, 1.7, 38.2); g.rotY(0.08); g.box(0.9, 3.6, 0.9, sh(PAL.rock, 1.1), { top: PAL.snow }); g.pop();
  g.push(); g.translate(3.9, 1.7, 38.2); g.rotY(-0.06); g.box(0.9, 3.6, 0.9, sh(PAL.rock, 1.0), { top: PAL.snow }); g.pop();
  // chamber (inward-facing lathe)
  const cx = 2, cz = 46.5;
  const prof = [[4.9, 0.0], [4.6, 2.1], [3.6, 3.6], [1.9, 4.8], [0.25, 5.2]];
  const cols = [[0.20, 0.19, 0.235], [0.16, 0.15, 0.19], [0.19, 0.18, 0.215], [0.14, 0.13, 0.17]];
  g.push(); g.translate(cx, 0, cz); g.lathe(prof, 13, rc, { flat: true, inward: true, colors: cols, skip: (i, j) => (j <= 2 && (i === 9 || i === 10)) }); g.pop();
  // chamber floor
  { const n = [0, 1, 0], seg = 16; for (let i = 0; i < seg; i++) { const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU; g.tri([cx, 0.03, cz], [cx + 4.8 * Math.cos(a0), 0.03, cz + 4.8 * Math.sin(a0)], [cx + 4.8 * Math.cos(a1), 0.03, cz + 4.8 * Math.sin(a1)], [0.20, 0.19, 0.23], n); } }
  // boulders & stalagmites
  const boulders = [[-1.0, 0.35, 48.1, 1.0, 0.7], [5.4, 0.45, 45.0, 1.1, 0.85], [0.0, 0.3, 49.6, 0.9, 0.65], [5.0, 0.3, 49.5, 0.8, 0.6], [1.1, 1.0, 44.7, 0.8, 0.6], [4.2, 0.2, 43.9, 0.5, 0.4]];
  for (const [bx, by, bz, s, h] of boulders) { g.push(); g.translate(bx, by, bz); g.rotY(hash(bx + bz) * 5); g.scale(s, h, s * 0.85); g.sphere(1, 8, 5, sh(PAL.rock, 0.9 + hash(bx * 3 + bz) * 0.35)); g.pop(); }
  for (const [sx2, sz2, r, h] of [[0.1, 44.9, 0.28, 0.9], [3.9, 45.2, 0.22, 0.7], [0.4, 48.9, 0.3, 1.2], [4.0, 50.0, 0.25, 0.8]]) {
    g.push(); g.translate(sx2, 0, sz2); g.cyl(r, 0.03, h, 7, sh(PAL.rock, 1.1), { capTop: true }); g.pop();
  }
  // gem ledge
  g.push(); g.translate(5.0, 0.42, 47.9); g.rotY(0.3); g.box(1.0, 0.86, 0.9, sh(PAL.rock, 1.15), { top: [0.3, 0.3, 0.36] }); g.pop();
  // yeti nest drift
  g.push(); g.translate(3.3, 0.05, 48.3); g.scale(1.7, 0.33, 1.5); g.sphere(1, 10, 5, [0.30, 0.34, 0.46]); g.pop();
  // dark mouth overlay corner rocks tiny snow at threshold
  glow.push(); glow.translate(2, 0.0, 38.0); glow.box(3.4, 0.02, 0.25, [0.03, 0.03, 0.05]); glow.pop();
  colBox(-32, 0.3, 37.0, 72); colBox(3.7, 32, 37.0, 72);
  colRing(cx, cz, 4.0, 0.75, { x0: 0.3, x1: 3.7, z0: 40, z1: 44.7 });
  // table outside with flashlight
  const [tx, , tz] = L.table;
  g.push(); g.translate(tx, 0.86, tz); g.box(1.15, 0.07, 0.72, [0.36, 0.23, 0.12], { top: [0.46, 0.32, 0.18] }); g.pop();
  for (const [lx, lz] of [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]]) { g.push(); g.translate(tx + lx, 0.42, tz + lz); g.box(0.08, 0.84, 0.08, PAL.woodDark); g.pop(); }
  g.push(); g.translate(tx + 0.38, 0.95, tz + 0.12); g.rotY(0.5); g.cyl(0.045, 0.04, 0.16, 8, [0.7, 0.66, 0.55]); g.pop();
  colCircle(tx, tz, 0.55);
}

// ---------- assembly ----------
function buildWorld(renderer) {
  const g = new Geo(), glow = new Geo(), dWarm = new Geo(), dRings = new Geo(), dTiles = new Geo(), dDisco = new Geo();
  buildTerrain(g);
  buildLodge(g, glow, dWarm);
  buildHotTub(g, glow);
  buildWoodShed(g, glow);
  buildBikeShed(g, glow);
  buildPlaza(g, glow);
  buildIgloo(g, glow, dWarm);
  buildFuselage(g, glow, dRings, dTiles, dDisco);
  buildCave(g, glow);
  // lanterns around the courtyard & plaza
  for (const [lx, lz] of [[-5.4, 10.9], [5.6, 9.6], [6.2, 20.6], [-6.4, 22.6], [8.6, 31.8], [3.6, 34.6]]) addLantern(g, glow, lx, lz, 2.25);
  colCircle(-5.4, 10.9, 0.2); colCircle(5.6, 9.6, 0.2); colCircle(6.2, 20.6, 0.2); colCircle(-6.4, 22.6, 0.2); colCircle(8.6, 31.8, 0.2); colCircle(3.6, 34.6, 0.2);
  // NPCs (war-story tellers)
  const teller = (name, x, z, yaw, pose, o) => {
    const rig = buildCyclistParts(x, z, yaw, pose, o);
    const parts = {};
    for (const k of ['lower', 'torso', 'head', 'armL', 'armR']) {
      const geo = rig.geo[k];
      parts[k] = geo.pos.length ? renderer.createMesh(geo.data()) : null;
    }
    World.tellers.push({ name, head: [x, 1.6, z], pos: [x, 0, z], yaw, pose, rig, parts, woman: !!o.woman });
    if (pose !== 'sit' && pose !== 'soak') colCircle(x, z, 0.42);
  };
  teller('Moth', -3.9, -2.7, -1.18, 'sit', { top: [0.55, 0.30, 0.12], bottom: [0.10, 0.11, 0.14], hatType: 'cap', hat: [0.12, 0.2, 0.16], skin: [0.66, 0.46, 0.34], hair: [0.26, 0.14, 0.08], hairStyle: 'ponytail', longSleeve: true, woman: true });
  teller('Rusty', -1.0, -0.5, -0.245, 'sit', { top: [0.36, 0.12, 0.32], bottom: [0.14, 0.13, 0.12], hatType: 'beanie', hat: [0.85, 0.45, 0.12], skin: [0.78, 0.60, 0.48], shoe: [0.35, 0.3, 0.22], hair: [0.48, 0.21, 0.09], hairStyle: 'braid', woman: true });
  teller('Pannier', -5.50, 3.85, -PI / 2, 'stand', { top: [0.12, 0.38, 0.30], bottom: [0.09, 0.09, 0.11], hatType: 'cap', hat: [0.85, 0.74, 0.2], beard: [0.5, 0.42, 0.34], bottle: [0.4, 0.2, 0.08], skin: [0.7, 0.5, 0.38], wallLean: 0.20 });
  teller('Soak', -11.2, 15, -PI / 2, 'soak', { top: [0.62, 0.28, 0.1], bottom: [0.1, 0.1, 0.1], hatType: 'towel', skin: [0.8, 0.62, 0.5], longSleeve: false, hair: [0.22, 0.13, 0.09], hairStyle: 'wetbun', woman: true });
  teller('Mud', -13.6, 12.25, -0.7, 'fix', { top: [0.5, 0.16, 0.12], bottom: [0.12, 0.14, 0.2], hatType: 'helmet', hat: [0.9, 0.86, 0.75], hat2: [0.15, 0.15, 0.18], skin: [0.55, 0.38, 0.28] });
  teller('Bassline', L.fuselage.x, 34.55, 0, 'dj', { top: [0.92, 0.25, 0.65], bottom: [0.07, 0.07, 0.1], hatType: 'shades', skin: [0.45, 0.3, 0.24], longSleeve: true, yOffset: 0.98 });
  const dj = World.tellers[5]; dj.pos[1] = 0.98;

  // lone NICHE-shirt dancer at the forward/nose end, opposite the DJ booth, facing back toward the entrance
  {
    const dpos = [L.fuselage.x + 0.62, 0.481, 19.9], dyaw = 2.70;
    const drig = buildCyclistParts(dpos[0], dpos[2], dyaw, 'dance', {
      yOffset: dpos[1], top: [0.86, 0.84, 0.78], bottom: [0.08, 0.08, 0.11], shoe: [0.82, 0.32, 0.28],
      skin: [0.76, 0.58, 0.45], hair: [0.48, 0.20, 0.12], hairStyle: 'ponytail', woman: true,
    });
    const dparts = {};
    for (const k of ['lower', 'torso', 'head', 'armL', 'armR']) {
      const geo = drig.geo[k];
      dparts[k] = geo.pos.length ? renderer.createMesh(geo.data()) : null;
    }
    World.dancer = { name: 'Niche Dancer', pos: dpos, yaw: dyaw, rig: drig, parts: dparts };
    colCircle(dpos[0], dpos[2], 0.30);
  }

  // signs
  World.signs.push({ id: 'lodge', pos: [0, 3.06, 7.57], yaw: 0, w: 3.95, h: 1.11 });
  World.signs.push({ id: 'trophy', pos: [-3.95, 1.48, 4.855], yaw: PI, w: 0.68, h: 0.68 * 88 / 512 });
  World.signs.push({ id: 'coffee', pos: [5.86, 2.55, -2.5], yaw: -PI / 2, w: 1.25, h: 0.46 });
  World.signs.push({ id: 'vrHelp', pos: [5.93, 2.67, 1.75], yaw: -PI / 2, w: 2.6, h: 2.6 * 560 / 1024, xrOnly: true });
  World.signs.push({ id: 'desktopHelp', pos: [5.93, 1.28, 1.75], yaw: -PI / 2, w: 2.3, h: 2.3 * 560 / 1024, desktopOnly: true });

  return {
    world: renderer.createMesh(g.data()),
    glow: renderer.createMesh(glow.data()),
    warm: renderer.createMesh(dWarm.data()),
    rings: renderer.createMesh(dRings.data()),
    tiles: renderer.createMesh(dTiles.data()),
    disco: renderer.createMesh(dDisco.data()),
  };
}

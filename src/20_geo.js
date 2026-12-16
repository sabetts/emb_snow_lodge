// Procedural low-poly geometry builder. All primitives append into one indexed mesh under a transform stack.
class Geo {
  constructor() {
    this.pos = []; this.nrm = []; this.col = []; this.idx = []; this.count = 0;
    this.m = M4.create(); this.stack = [];
  }
  reset() { this.pos.length = 0; this.nrm.length = 0; this.col.length = 0; this.idx.length = 0; this.count = 0; this.m = M4.create(); this.stack.length = 0; }
  push() { this.stack.push(M4.copy(this.m, new Float32Array(16))); return this; }
  pop() { this.m = this.stack.pop(); return this; }
  mul(mat) { this.m = M4.mul(this.m, mat); return this; }
  translate(x, y, z) { return this.mul(M4.translation(x, y, z)); }
  rotX(a) { return this.mul(M4.rotX(a)); }
  rotY(a) { return this.mul(M4.rotY(a)); }
  rotZ(a) { return this.mul(M4.rotZ(a)); }
  scale(x, y, z) { return this.mul(M4.scaling(x, y, z)); }
  _emit(p, n, c) {
    const m = this.m;
    const x = p[0], y = p[1], z = p[2];
    const wx = m[0] * x + m[4] * y + m[8] * z + m[12];
    const wy = m[1] * x + m[5] * y + m[9] * z + m[13];
    const wz = m[2] * x + m[6] * y + m[10] * z + m[14];
    // normal matrix = cofactor matrix of upper 3x3 (handles non-uniform scale)
    const ax = m[0], ay = m[1], az = m[2], bx = m[4], by = m[5], bz = m[6], cx = m[8], cy = m[9], cz = m[10];
    const nx = (by * cz - bz * cy) * n[0] + (bz * cx - bx * cz) * n[1] + (bx * cy - by * cx) * n[2];
    const ny = (cy * az - cz * ay) * n[0] + (cz * ax - cx * az) * n[1] + (cx * ay - cy * ax) * n[2];
    const nz = (ay * bz - az * by) * n[0] + (az * bx - ax * bz) * n[1] + (ax * by - ay * bx) * n[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    this.pos.push(wx, wy, wz);
    this.nrm.push(nx / l, ny / l, nz / l);
    this.col.push(c[0], c[1], c[2]);
    return this.count++;
  }
  tri(a, b, c, color, n) {
    if (!n) n = V.norm(V.cross(V.sub(b, a), V.sub(c, a)));
    const i0 = this._emit(a, n, color), i1 = this._emit(b, n, color), i2 = this._emit(c, n, color);
    this.idx.push(i0, i1, i2);
  }
  quadN(a, b, c, d, color, na, nb, nc, nd) {
    const i0 = this._emit(a, na, color), i1 = this._emit(b, nb, color), i2 = this._emit(c, nc, color), i3 = this._emit(d, nd, color);
    this.idx.push(i0, i1, i2, i0, i2, i3);
  }
  quad(a, b, c, d, color) {
    const n = V.norm(V.cross(V.sub(b, a), V.sub(c, a)));
    this.quadN(a, b, c, d, color, n, n, n, n);
  }
  // axis-aligned box centered at origin
  box(w, h, d, color, opts) {
    const hx = w / 2, hy = h / 2, hz = d / 2, ct = (opts && opts.top) || color;
    this.quad([hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], color);
    this.quad([-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], color);
    this.quad([-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz], ct);
    this.quad([-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz], color);
    this.quad([-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz], color);
    this.quad([hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz], color);
    return this;
  }
  // box with its base at y=0
  boxUp(w, h, d, color, opts) {
    this.translate(0, h / 2, 0); this.box(w, h, d, color, opts); this.translate(0, -h / 2, 0); return this;
  }
  // cylinder/cone along +Y from y0 to y0+h
  cyl(r0, r1, h, seg, color, opts) {
    opts = opts || {};
    const y0 = opts.y0 || 0, capTop = opts.capTop !== false, capBot = opts.capBot !== false, ct = opts.topColor || color;
    const ny = (r0 - r1), nl = Math.hypot(h, ny) || 1, nyN = ny / nl, nrN = h / nl;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * TAU, a1 = ((i + 1) / seg) * TAU;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const p00 = [r0 * c0, y0, r0 * s0], p01 = [r0 * c1, y0, r0 * s1];
      const p10 = [r1 * c0, y0 + h, r1 * s0], p11 = [r1 * c1, y0 + h, r1 * s1];
      const n0 = V.norm([nrN * c0, nyN, nrN * s0]), n1 = V.norm([nrN * c1, nyN, nrN * s1]);
      this.quadN(p00, p10, p11, p01, color, n0, n0, n1, n1);
    }
    if (capTop && r1 > 0.0001) {
      const n = [0, 1, 0], cy = y0 + h, col = ct;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * TAU, a1 = ((i + 1) / seg) * TAU;
        this.tri([0, cy, 0], [r1 * Math.cos(a0), cy, r1 * Math.sin(a0)], [r1 * Math.cos(a1), cy, r1 * Math.sin(a1)], col, n);
      }
    }
    if (capBot && r0 > 0.0001) {
      const n = [0, -1, 0];
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * TAU, a1 = ((i + 1) / seg) * TAU;
        this.tri([0, y0, 0], [r0 * Math.cos(a1), y0, r0 * Math.sin(a1)], [r0 * Math.cos(a0), y0, r0 * Math.sin(a0)], color, n);
      }
    }
    return this;
  }
  cone(r, h, seg, color, opts) { return this.cyl(r, 0, h, seg, color, opts); }
  sphere(r, seg, rings, color, opts) {
    opts = opts || {};
    const y0 = opts.y0 || 0;
    for (let j = 0; j < rings; j++) {
      const t0 = (j / rings) * PI, t1 = ((j + 1) / rings) * PI;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * TAU, a1 = ((i + 1) / seg) * TAU;
        const pt = (t, a) => [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)];
        const p00 = pt(t0, a0), p01 = pt(t0, a1), p10 = pt(t1, a0), p11 = pt(t1, a1);
        const m = (t, a, p) => V.norm([Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]);
        this.quadN(V.scale(p00, r), V.scale(p10, r), V.scale(p11, r), V.scale(p01, r), color,
          m(t0, a0), m(t1, a0), m(t1, a1), m(t0, a1));
      }
    }
    if (y0) { /* caller composes translate; y0 kept for API symmetry */ }
    return this;
  }
  // surface of revolution around Y from a [[r,y],...] profile
  lathe(profile, seg, color, opts) {
    opts = opts || {};
    const flat = !!opts.flat, flip = opts.inward ? -1 : 1;
    const nrm2 = (i) => {
      const a = profile[Math.max(0, i - 1)], b = profile[Math.min(profile.length - 1, i + 1)];
      const dr = b[0] - a[0], dy = b[1] - a[1];
      const l = Math.hypot(dr, dy) || 1;
      return [dy / l, -dr / l];
    };
    for (let j = 0; j < profile.length - 1; j++) {
      const A = profile[j], B = profile[j + 1];
      const nA = nrm2(j), nB = nrm2(j + 1);
      const col = (opts.colors && opts.colors[j]) || color;
      for (let i = 0; i < seg; i++) {
        if (opts.skip && opts.skip(i, j, seg)) continue;
        const a0 = (i / seg) * TAU, a1 = ((i + 1) / seg) * TAU;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const p00 = [A[0] * c0, A[1], A[0] * s0], p01 = [A[0] * c1, A[1], A[0] * s1];
        const p10 = [B[0] * c0, B[1], B[0] * s0], p11 = [B[0] * c1, B[1], B[0] * s1];
        if (flat) {
          let n = V.norm(V.cross(V.sub(p10, p00), V.sub(p11, p00)));
          if (flip < 0) n = V.scale(n, -1);
          this.quadN(p00, p10, p11, p01, col, n, n, n, n);
        } else {
          const n0 = V.scale(V.norm([nA[0] * c0, nA[1], nA[0] * s0]), flip), n1 = V.scale(V.norm([nA[0] * c1, nA[1], nA[0] * s1]), flip);
          const m0 = V.scale(V.norm([nB[0] * c0, nB[1], nB[0] * s0]), flip), m1 = V.scale(V.norm([nB[0] * c1, nB[1], nB[0] * s1]), flip);
          this.quadN(p00, p10, p11, p01, col, n0, m0, m1, n1);
        }
      }
    }
    if (opts.capBot && profile[0][0] > 0.0001) {
      const A = profile[0], n = [0, -1, 0];
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * TAU, a1 = ((i + 1) / seg) * TAU;
        this.tri([0, A[1], 0], [A[0] * Math.cos(a1), A[1], A[0] * Math.sin(a1)], [A[0] * Math.cos(a0), A[1], A[0] * Math.sin(a0)], opts.capColor || color, n);
      }
    }
    if (opts.capTop && profile[profile.length - 1][0] > 0.0001) {
      const B = profile[profile.length - 1], n = [0, 1, 0];
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * TAU, a1 = ((i + 1) / seg) * TAU;
        this.tri([0, B[1], 0], [B[0] * Math.cos(a0), B[1], B[0] * Math.sin(a0)], [B[0] * Math.cos(a1), B[1], B[0] * Math.sin(a1)], opts.capColor || color, n);
      }
    }
    return this;
  }
  // torus in XZ plane around Y (use rotX(PI/2) to stand it up)
  torus(R, r, segR, segr, color, opts) {
    opts = opts || {};
    const arc = opts.arc || TAU, start = opts.start || 0;
    const pt = (u, v) => {
      const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v);
      return { p: [(R + r * cv) * cu, r * sv, (R + r * cv) * su], n: [cv * cu, sv, cv * su] };
    };
    for (let i = 0; i < segR; i++) {
      const u0 = start + (i / segR) * arc, u1 = start + ((i + 1) / segR) * arc;
      for (let j = 0; j < segr; j++) {
        const v0 = (j / segr) * TAU, v1 = ((j + 1) / segr) * TAU;
        const a = pt(u0, v0), b = pt(u1, v0), c = pt(u1, v1), d = pt(u0, v1);
        this.quadN(a.p, b.p, c.p, d.p, color, a.n, b.n, c.n, d.n);
      }
    }
    return this;
  }
  // tube from p1 to p2
  tube(p1, p2, r, color, seg, r2, caps) {
    const d = V.sub(p2, p1), len = V.len(d);
    if (len < 1e-5) return this;
    this.push();
    this.mul(M4.mul(M4.translation(p1[0], p1[1], p1[2]), M4.alignY(d)));
    this.cyl(r, r2 === undefined ? r : r2, len, seg || 6, color, { capTop: !!caps, capBot: !!caps });
    this.pop();
    return this;
  }
  // ellipsoid helper (scaled sphere at a point)
  ellipsoid(x, y, z, rx, ry, rz, seg, rings, color) {
    this.push(); this.translate(x, y, z); this.scale(rx, ry, rz); this.sphere(1, seg || 8, rings || 5, color); this.pop(); return this;
  }
  // faceted gem / octahedron along Y
  gem(r, color, sides, c2) {
    const n = sides || 6, ring = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; ring.push([r * 0.85 * Math.cos(a), 0, r * 0.85 * Math.sin(a)]); }
    const top = [0, r, 0], bot = [0, -r, 0];
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n];
      this.tri(top, a, b, color);
      this.tri(bot, b, a, c2 || color);
    }
    return this;
  }
  // extrude-free double sided panel: draws quad both ways with normals both ways (for thin shells)
  panel(a, b, c, d, color) {
    this.quad(a, b, c, d, color);
    this.quad(d, c, b, a, color);
    return this;
  }
  data() { return { pos: this.pos, nrm: this.nrm, col: this.col, idx: this.idx }; }
}

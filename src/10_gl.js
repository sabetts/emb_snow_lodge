// Minimal WebGL2 renderer: lit meshes, unlit glow meshes, textured sprites, instanced billboard particles, fade overlay.
const MAIN_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec3 aColor;
uniform mat4 uViewProj;
uniform mat4 uModel;
out vec3 vNormal; out vec3 vColor; out vec3 vWorld;
void main(){
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorld = wp.xyz;
  vNormal = mat3(uModel) * aNormal;
  vColor = aColor;
  gl_Position = uViewProj * wp;
}`;

const MAIN_FS = `#version 300 es
precision highp float;
in vec3 vNormal; in vec3 vColor; in vec3 vWorld;
uniform vec3 uCamPos;
uniform vec3 uAmbSky; uniform vec3 uAmbGround;
uniform vec3 uSunDir; uniform vec3 uSunCol;
uniform vec3 uCaveAmbSky; uniform vec3 uCaveAmbGround;
uniform vec3 uCaveFogColor; uniform vec3 uCaveFogParams;
uniform vec4 uLightPos[12]; uniform vec3 uLightCol[12]; uniform int uNumLights;
uniform vec3 uSpotPos; uniform vec3 uSpotDir; uniform vec3 uSpotCol; uniform vec3 uSpotParams;
uniform vec3 uFogColor; uniform vec3 uFogParams;
uniform vec3 uTint; uniform vec3 uEmissive; uniform float uUnlit;
out vec4 outColor;
float fogAmt(float dist, vec3 p){
  return clamp((dist - p.x) / max(0.001, p.y - p.x), 0.0, 1.0) * p.z;
}
void main(){
  vec3 base = vColor * uTint;
  float dist = length(vWorld - uCamPos);
  // cave interior keeps its own dark ambient/fog wherever the viewer stands (tunnel + chamber volumes)
  bool inCave = (vWorld.z > 37.9 && vWorld.z < 43.4 && vWorld.x > 0.2 && vWorld.x < 3.8 && vWorld.y < 3.3)
             || (distance(vWorld.xz, vec2(2.0, 46.5)) < 5.0 && vWorld.y < 5.4);
  vec3 ambSky = inCave ? uCaveAmbSky : uAmbSky;
  vec3 ambGround = inCave ? uCaveAmbGround : uAmbGround;
  vec3 sunCol = inCave ? vec3(0.0) : uSunCol;
  vec3 fogColor = inCave ? uCaveFogColor : uFogColor;
  vec3 fogParams = inCave ? uCaveFogParams : uFogParams;
  float fog = fogAmt(dist, fogParams);
  if (uUnlit > 0.5) {
    outColor = vec4(mix(base, fogColor, fog), 1.0);
    return;
  }
  vec3 N = normalize(vNormal);
  vec3 col = mix(ambGround, ambSky, N.y * 0.5 + 0.5);
  col += sunCol * max(dot(N, uSunDir), 0.0);
  for (int i = 0; i < 12; i++) {
    if (i >= uNumLights) break;
    vec3 L = uLightPos[i].xyz - vWorld;
    float d = length(L);
    float a = clamp(1.0 - d / uLightPos[i].w, 0.0, 1.0); a *= a;
    vec3 Ld = L / max(d, 1e-4);
    col += uLightCol[i] * a * (max(dot(N, Ld), 0.0) * 0.85 + 0.15);
  }
  {
    vec3 L = uSpotPos - vWorld; float d = length(L); vec3 Ld = L / max(d, 1e-4);
    float ang = smoothstep(uSpotParams.y, uSpotParams.x, dot(-Ld, uSpotDir));
    float a = clamp(1.0 - d / uSpotParams.z, 0.0, 1.0); a *= a;
    col += uSpotCol * ang * a * (max(dot(N, Ld), 0.0) * 0.9 + 0.1);
  }
  col = col * base + vColor * uEmissive;
  outColor = vec4(mix(col, fogColor, fog), 1.0);
}`;

const SPRITE_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUV;
uniform mat4 uViewProj; uniform mat4 uModel;
out vec2 vUV;
void main(){ vUV = aUV; gl_Position = uViewProj * uModel * vec4(aPos, 1.0); }`;

const SPRITE_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform float uAlpha;
in vec2 vUV; out vec4 outColor;
void main(){
  vec4 c = texture(uTex, vUV);
  float a = c.a * uAlpha;
  if (a < 0.004) discard;
  outColor = vec4(c.rgb, a);
}`;

const PART_VS = `#version 300 es
layout(location=0) in vec2 aCorner;
layout(location=1) in vec4 aPosSize;
layout(location=2) in vec4 aColor;
uniform mat4 uViewProj; uniform vec3 uCamRight; uniform vec3 uCamUp;
out vec2 vUV; out vec4 vColor;
void main(){
  vUV = aCorner; vColor = aColor;
  vec3 wp = aPosSize.xyz + (uCamRight * aCorner.x + uCamUp * aCorner.y) * aPosSize.w;
  gl_Position = uViewProj * vec4(wp, 1.0);
}`;

const PART_FS = `#version 300 es
precision highp float;
uniform float uMode;
in vec2 vUV; in vec4 vColor; out vec4 outColor;
void main(){
  float d = length(vUV);
  float a = clamp(1.0 - d, 0.0, 1.0); a = a * a * (3.0 - 2.0 * a);
  if (uMode > 0.5) outColor = vec4(vColor.rgb, a * vColor.a);
  else outColor = vec4(vColor.rgb * a * vColor.a, a * vColor.a);
}`;

const FADE_VS = `#version 300 es
layout(location=0) in vec2 aPos;
out vec2 vP;
void main(){ vP = aPos; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FADE_FS = `#version 300 es
precision highp float;
uniform vec4 uColor; uniform float uVignette;
in vec2 vP; out vec4 outColor;
void main(){
  float v = 1.0 - uVignette * smoothstep(0.35, 1.3, length(vP));
  outColor = vec4(uColor.rgb * uColor.a * v, uColor.a * v);
}`;

const PARTICLE_CAP = 4200; // shared instance buffer capacity (see ParticlePool cap in 60_entities)
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true, stencil: false, xrCompatible: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is not available in this browser.');
    this.emptyVAO = gl.createVertexArray();
    this.main = this._prog(MAIN_VS, MAIN_FS);
    this.sprite = this._prog(SPRITE_VS, SPRITE_FS);
    this.part = this._prog(PART_VS, PART_FS);
    this.fade = this._prog(FADE_VS, FADE_FS);
    // sprite quad
    const q = [-0.5, -0.5, 0, 0, 0,  0.5, -0.5, 0, 1, 0,  -0.5, 0.5, 0, 0, 1,  0.5, 0.5, 0, 1, 1];
    this.quadVAO = gl.createVertexArray();
    gl.bindVertexArray(this.quadVAO);
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    // particle corner quad + shared instance buffer (reused per draw via vertexAttribPointer)
    this.partVAO = gl.createVertexArray();
    gl.bindVertexArray(this.partVAO);
    const cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.partInstBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.partInstBuf);
    // 4200 instances x 8 floats x 4 bytes: must cover ParticlePool(cap 4200) and SnowField(1500)
    gl.bufferData(gl.ARRAY_BUFFER, PARTICLE_CAP * 32, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(2, 1);
    const inst = this.partInstBuf;
    // per-system VAOs sharing the same instance buffer binding pattern is unsafe; instead bind buffer each draw.
    // fade quad
    this.fadeVAO = gl.createVertexArray();
    gl.bindVertexArray(this.fadeVAO);
    const fb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    this._inst = inst; this.part.inst = inst; this.part.vao = this.partVAO;
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    this.boundTex = null;
  }
  _prog(vsSrc, fsSrc) {
    const gl = this.gl;
    const mk = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vsSrc)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      const name = info.name.replace(/\[0\]$/, '');
      u[name] = { loc: gl.getUniformLocation(p, info.name), type: info.type, size: info.size, name: info.name };
    }
    return { p, u };
  }
  use(prog) { this.gl.useProgram(prog.p); this.cur = prog; return prog; }
  set(name, v) {
    const gl = this.gl, inf = this.cur.u[name];
    if (!inf) return;
    switch (inf.type) {
      case gl.FLOAT: inf.size > 1 ? gl.uniform1fv(inf.loc, v) : gl.uniform1f(inf.loc, v); break;
      case gl.FLOAT_VEC2: gl.uniform2fv(inf.loc, v); break;
      case gl.FLOAT_VEC3: gl.uniform3fv(inf.loc, v); break;
      case gl.FLOAT_VEC4: gl.uniform4fv(inf.loc, v); break;
      case gl.FLOAT_MAT4: gl.uniformMatrix4fv(inf.loc, false, v); break;
      case gl.INT: case gl.SAMPLER_2D: gl.uniform1i(inf.loc, v); break;
    }
  }
  // mesh from raw arrays {pos, nrm, col, idx}
  createMesh(d) {
    const gl = this.gl;
    const n = d.pos.length / 3;
    const buf = new Float32Array(n * 9);
    for (let i = 0; i < n; i++) {
      const o = i * 9, a = i * 3;
      buf[o] = d.pos[a]; buf[o + 1] = d.pos[a + 1]; buf[o + 2] = d.pos[a + 2];
      buf[o + 3] = d.nrm[a]; buf[o + 4] = d.nrm[a + 1]; buf[o + 5] = d.nrm[a + 2];
      buf[o + 6] = d.col[a]; buf[o + 7] = d.col[a + 1]; buf[o + 8] = d.col[a + 2];
    }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 36, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 36, 24);
    const ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    const idx = n > 65535 ? new Uint32Array(d.idx) : new Uint16Array(d.idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, vbo, ibo, count: d.idx.length, idxType: n > 65535 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
  }
  drawMesh(mesh, model, o) {
    const gl = this.gl, u = this.cur.u;
    gl.bindVertexArray(mesh.vao);
    if (u.uModel) gl.uniformMatrix4fv(u.uModel.loc, false, model || M4_IDENTITY);
    if (u.uTint) gl.uniform3fv(u.uTint.loc, (o && o.tint) || ONE3);
    if (u.uEmissive) gl.uniform3fv(u.uEmissive.loc, (o && o.emissive) || ZERO3);
    if (u.uUnlit) gl.uniform1f(u.uUnlit.loc, o && o.unlit ? 1 : 0);
    gl.drawElements(gl.TRIANGLES, mesh.count, mesh.idxType, 0);
  }
  makeTexture(canvas) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  updateTexture(tex, canvas) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  deleteTexture(tex) { if (tex) this.gl.deleteTexture(tex); }
  drawSprite(tex, model, alpha) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    this.set('uTex', 0);
    this.set('uAlpha', alpha === undefined ? 1 : alpha);
    this.set('uModel', model);
    gl.bindVertexArray(this.quadVAO);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
const M4_IDENTITY = M4.create(), ONE3 = [1, 1, 1], ZERO3 = [0, 0, 0];

// Instanced camera-facing particles. mode 0 = additive glow, mode 1 = alpha-blended (snow).
class ParticlePool {
  constructor(gl, cap, mode) {
    this.gl = gl; this.cap = cap; this.mode = mode; this.n = 0;
    const F = Float32Array;
    this.x = new F(cap); this.y = new F(cap); this.z = new F(cap);
    this.vx = new F(cap); this.vy = new F(cap); this.vz = new F(cap);
    this.life = new F(cap); this.max = new F(cap);
    this.s0 = new F(cap); this.s1 = new F(cap);
    this.r = new F(cap); this.g = new F(cap); this.b = new F(cap); this.a = new F(cap);
    this.gr = new F(cap); this.dr = new F(cap);
    this.inst = new Float32Array(cap * 8);
    this.buf = gl.createBuffer();
  }
  spawn(x, y, z, vx, vy, vz, life, size0, size1, color, alpha, gravity, drag) {
    if (this.n >= this.cap) return;
    const i = this.n++;
    this.x[i] = x; this.y[i] = y; this.z[i] = z; this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz;
    this.life[i] = life; this.max[i] = life; this.s0[i] = size0; this.s1[i] = size1 === undefined ? 0 : size1;
    this.r[i] = color[0]; this.g[i] = color[1]; this.b[i] = color[2]; this.a[i] = alpha === undefined ? 1 : alpha;
    this.gr[i] = gravity || 0; this.dr[i] = drag || 0;
  }
  update(dt) {
    let i = 0;
    while (i < this.n) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        const j = --this.n;
        if (j !== i) {
          this.x[i] = this.x[j]; this.y[i] = this.y[j]; this.z[i] = this.z[j];
          this.vx[i] = this.vx[j]; this.vy[i] = this.vy[j]; this.vz[i] = this.vz[j];
          this.life[i] = this.life[j]; this.max[i] = this.max[j]; this.s0[i] = this.s0[j]; this.s1[i] = this.s1[j];
          this.r[i] = this.r[j]; this.g[i] = this.g[j]; this.b[i] = this.b[j]; this.a[i] = this.a[j];
          this.gr[i] = this.gr[j]; this.dr[i] = this.dr[j];
        }
        continue;
      }
      const d = Math.exp(-this.dr[i] * dt);
      this.vx[i] *= d; this.vz[i] *= d; this.vy[i] = this.vy[i] * d - this.gr[i] * dt;
      this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt; this.z[i] += this.vz[i] * dt;
      i++;
    }
  }
  render(prog, gl) {
    if (!this.n) return;
    const d = this.inst;
    for (let i = 0; i < this.n; i++) {
      const t = 1 - this.life[i] / this.max[i];
      const o = i * 8;
      d[o] = this.x[i]; d[o + 1] = this.y[i]; d[o + 2] = this.z[i];
      d[o + 3] = this.s0[i] + (this.s1[i] - this.s0[i]) * t;
      const fade = Math.min(1, (1 - t) * 3) * Math.min(1, t * 12 + 0.25);
      d[o + 4] = this.r[i]; d[o + 5] = this.g[i]; d[o + 6] = this.b[i]; d[o + 7] = this.a[i] * fade;
    }
    gl.bindVertexArray(prog.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, prog._inst);
    bindInstAttribs(gl, prog.inst);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.subarray(0, this.n * 8));
    gl.uniform1f(prog.u.uMode.loc, this.mode);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n);
  }
}
function bindInstAttribs(gl, buf) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(2, 1);
}

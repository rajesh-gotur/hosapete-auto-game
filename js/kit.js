/* Building kit: compact geometry, materials, textures, road graph, colliders. */
const T = THREE;
const OX = CFG.origin[0], OZ = CFG.origin[1];
const W = p => [p[0] - OX, p[1] - OZ];

let seed = 20261;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rr = (a, b) => a + (b - a) * rnd();
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));

/* Picture quality. Chosen once at start, then the resolution adapts to the device. */
const QUALITY = {
  smooth: { dpr: 1.1, shadow: 1024, area: 38, post: false, far: 240, crowd: 10, traffic: 9, tex: 1024, trees: .5, aniso: 2, step: 2, lite: true },
  high: { dpr: 1.6, shadow: 2048, area: 50, post: false, far: 380, crowd: 20, traffic: 14, tex: 2048, trees: .8, aniso: 8, step: 1 },
  ultra: { dpr: 2, shadow: 4096, area: 66, post: true, far: 560, crowd: 36, traffic: 20, tex: 2048, trees: 1, aniso: 16, step: 1 }
};
let Q = QUALITY.high;

/* ---------- geometry buffer: 32 bytes a vertex ---------- */
const hexCache = {};
const rgb = c => {
  if (Array.isArray(c)) return c;
  if (hexCache[c]) return hexCache[c];
  let h = c.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&');
  return hexCache[c] = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
/* surface = [roughness, metalness, night glow, grain], each 0 to 1 */
const S = { matt: [.88, 0, 0, .55], stone: [.92, 0, 0, 1], plain: [.8, 0, 0, .25], paint: [.32, .12, 0, 0], gloss: [.16, .05, 0, 0], chrome: [.22, .95, 0, 0], metal: [.45, .7, 0, .15], rubber: [.95, 0, 0, .1], glass: [.06, .35, 0, 0], skin: [.62, 0, 0, 0], cloth: [.93, 0, 0, .12], lamp: [.4, 0, 1, 0], gold: [.3, .85, 0, 0], bronze: [.42, .8, 0, .2], wall: [1, 1, 0, .5], leaf: [.75, 0, 0, .2], granite: [.28, .1, 0, .2] };

class Buf {
  constructor() { this.n = 0; this.m = 0; this.cap = 0; this.icap = 0; this.grow(256, 512); }
  grow(v, i) {
    if (v > this.cap) { const c = Math.max(v, this.cap * 2), f = (o, k, C) => { const a = new C(c * k); if (o) a.set(o); return a; }; this.p = f(this.p, 3, Float32Array); this.q = f(this.q, 4, Int8Array); this.c = f(this.c, 4, Uint8Array); this.s = f(this.s, 4, Uint8Array); this.u = f(this.u, 2, Float32Array); this.cap = c; }
    if (i > this.icap) { const c = Math.max(i, this.icap * 2), a = new Uint32Array(c); if (this.ix) a.set(this.ix); this.ix = a; this.icap = c; }
  }
  vert(x, y, z, a, b, c, col, sf, u = 0, v = 0) {
    const n = this.n++, i = n * 3, j = n * 4; this.p[i] = x; this.p[i + 1] = y; this.p[i + 2] = z; this.q[j] = a * 127; this.q[j + 1] = b * 127; this.q[j + 2] = c * 127;
    this.c[j] = col[0]; this.c[j + 1] = col[1]; this.c[j + 2] = col[2]; this.c[j + 3] = 255; this.s[j] = sf[0] * 255; this.s[j + 1] = sf[1] * 255; this.s[j + 2] = sf[2] * 255; this.s[j + 3] = sf[3] * 255; this.u[n * 2] = u; this.u[n * 2 + 1] = v; return n;
  }
  geo(g, m, color, sf = S.matt, shade = 0) {
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, X = g.index, c = rgb(color), v = Buf.v, nm = Buf.nm.getNormalMatrix(m), b = this.n, cnt = X ? X.count : P.count; this.grow(b + P.count, this.m + cnt);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); const a = v.x, h = v.y, d = v.z; v.fromBufferAttribute(P, i).applyMatrix4(m);
      let k = c; if (shade) { const s = 1 + shade * (rnd() - .5); k = [clamp(c[0] * s, 0, 255), clamp(c[1] * s, 0, 255), clamp(c[2] * s, 0, 255)]; } this.vert(v.x, v.y, v.z, a, h, d, k, sf, U ? U.getX(i) : 0, U ? U.getY(i) : 0);
    }
    const flip = m.determinant() < 0; for (let i = 0; i < cnt; i += 3) { const f = k => b + (X ? X.getX(k) : k); this.ix[this.m++] = f(i); this.ix[this.m++] = f(flip ? i + 2 : i + 1); this.ix[this.m++] = f(flip ? i + 1 : i + 2); }
  }
  quad(a, b, c, d, uv, color, sf = S.wall) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    this.grow(this.n + 4, this.m + 6); const k = rgb(color), i = this.vert(...a, ...n, k, sf, uv[0], uv[1]); this.vert(...b, ...n, k, sf, uv[2], uv[1]); this.vert(...c, ...n, k, sf, uv[2], uv[3]); this.vert(...d, ...n, k, sf, uv[0], uv[3]); [i, i + 1, i + 2, i, i + 2, i + 3].forEach(x => this.ix[this.m++] = x);
  }
  build() {
    const g = new T.BufferGeometry(), n = this.n; g.setAttribute('position', new T.BufferAttribute(this.p.slice(0, n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(this.q.slice(0, n * 4), 4, true)); g.setAttribute('color', new T.BufferAttribute(this.c.slice(0, n * 4), 4, true)); g.setAttribute('surf', new T.BufferAttribute(this.s.slice(0, n * 4), 4, true)); g.setAttribute('uv', new T.BufferAttribute(this.u.slice(0, n * 2), 2));
    g.setIndex(new T.BufferAttribute(n > 65535 ? this.ix.slice(0, this.m) : new Uint16Array(this.ix.subarray(0, this.m)), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
Buf.v = new T.Vector3(); Buf.nm = new T.Matrix3();

/* ---------- shapes ---------- */
let lodSeg = n => n;
const crease = (g, a = .7) => T.mergeVertices(T.toCreasedNormals(g.index ? g.toNonIndexed() : g, a));
const lathe = (pts, seg = 20, a = .7) => crease(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), lodSeg(seg)), a);
const G = {
  box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 18), cyl8: crease(new T.CylinderGeometry(1, 1, 1, 8), .3), cone: new T.ConeGeometry(1, 1, 14), pyr: crease(new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4), .2),
  sph: new T.SphereGeometry(1, 16, 12), sph8: new T.SphereGeometry(1, 9, 7), sph5: new T.SphereGeometry(1, 6, 4), dome: new T.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), rock: (() => { const g = new T.IcosahedronGeometry(1, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + .13 * Math.sin(x * 3.1 + y * 2.3) + .09 * Math.sin(z * 4.7 - y * 3.3) + .05 * Math.sin(x * 9 + z * 7); P.setXYZ(i, x * k, y * k, z * k); } return T.mergeVertices((g.deleteAttribute('normal'), g.deleteAttribute('uv'), g)); })(),
  half: new T.CylinderGeometry(1, 1, 1, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), wheel: crease(new T.CylinderGeometry(1, 1, 1, 26).rotateZ(Math.PI / 2), .4), ring: new T.TorusGeometry(1, .16, 10, 28).rotateY(Math.PI / 2), tyre: new T.TorusGeometry(.78, .24, 12, 26).rotateY(Math.PI / 2),
  kalash: lathe([[0, 0], [.55, 0], [.6, .08], [.34, .14], [.3, .2], [.72, .34], [.78, .46], [.56, .6], [.24, .66], [.34, .72], [.16, .8], [.1, .92], [0, 1.12]], 14), ribdome: (() => { const g = new T.SphereGeometry(1, 48, 10, 0, Math.PI * 2, 0, Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 - .07 * Math.pow(Math.abs(Math.sin(a * 8)), .6) * (1 - P.getY(i) * .6); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); return g; })()
};
G.rock.computeVertexNormals(); G.rock.setAttribute('uv', new T.BufferAttribute(new Float32Array(G.rock.attributes.position.count * 2), 2));

{ const lo = (n, g) => G[n].low = g; lo('sph', new T.SphereGeometry(1, 9, 6)); lo('sph8', new T.SphereGeometry(1, 5, 4)); lo('sph5', (() => { const g = new T.OctahedronGeometry(1, 0); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const m = T.mergeVertices(g); m.computeVertexNormals(); return m; })()); lo('tyre', new T.TorusGeometry(.78, .24, 5, 13).rotateY(Math.PI / 2)); lo('ring', new T.TorusGeometry(1, .16, 4, 13).rotateY(Math.PI / 2)); lo('wheel', crease(new T.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2), .4)); lo('cyl', new T.CylinderGeometry(1, 1, 1, 9)); lo('cyl8', crease(new T.CylinderGeometry(1, 1, 1, 5, 1, true), .9)); }
let LOD = 1; lodSeg = n => LOD < 1 ? Math.max(5, Math.round(n * LOD)) : n;                             // below 1 the models are built with fewer triangles

/* Chamfered box: the edges catch the light. */
const boxCache = {};
const bevelBox = (w, h, d, b) => {
  if (LOD < .75) { const q = 'b' + [w, h, d].map(x => x.toFixed(2)).join(); return boxCache[q] || (boxCache[q] = new T.BoxGeometry(w, h, d)); }
  const key = [w, h, d, b].map(x => x.toFixed(2)).join(); if (boxCache[key]) return boxCache[key];
  const p = [], ix = [], X = w / 2, Y = h / 2, Z = d / 2, id = {}, V = (x, y, z) => { const k = x + '|' + y + '|' + z; if (id[k] === undefined) { id[k] = p.length / 3; p.push(x, y, z); } return id[k]; }, add = (...q) => { const c = q.length === 4 ? [q[0], q[1], q[2], q[0], q[2], q[3]] : q; for (let i = 0; i < c.length; i += 3) { const [a, e, f] = [c[i], c[i + 1], c[i + 2]].map(k => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]]), n = [(e[1] - a[1]) * (f[2] - a[2]) - (e[2] - a[2]) * (f[1] - a[1]), (e[2] - a[2]) * (f[0] - a[0]) - (e[0] - a[0]) * (f[2] - a[2]), (e[0] - a[0]) * (f[1] - a[1]) - (e[1] - a[1]) * (f[0] - a[0])]; ix.push(...(n[0] * (a[0] + e[0] + f[0]) + n[1] * (a[1] + e[1] + f[1]) + n[2] * (a[2] + e[2] + f[2]) > 0 ? [c[i], c[i + 1], c[i + 2]] : [c[i], c[i + 2], c[i + 1]])); } };
  const s = [-1, 1], fx = (i, j, k) => V(i * X, j * (Y - b), k * (Z - b)), fy = (i, j, k) => V(i * (X - b), j * Y, k * (Z - b)), fz = (i, j, k) => V(i * (X - b), j * (Y - b), k * Z);
  s.forEach(i => { add(fx(i, -1, -1), fx(i, 1, -1), fx(i, 1, 1), fx(i, -1, 1)); add(fy(-1, i, -1), fy(1, i, -1), fy(1, i, 1), fy(-1, i, 1)); add(fz(-1, -1, i), fz(1, -1, i), fz(1, 1, i), fz(-1, 1, i)); s.forEach(j => { add(fx(i, j, -1), fx(i, j, 1), fy(i, j, 1), fy(i, j, -1)); add(fx(i, -1, j), fx(i, 1, j), fz(i, 1, j), fz(i, -1, j)); add(fy(-1, i, j), fy(1, i, j), fz(1, i, j), fz(-1, i, j)); s.forEach(k => add(fx(i, j, k), fy(i, j, k), fz(i, j, k))); }); });
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals(); return boxCache[key] = T.mergeVertices(g);
};
const extrude = (pts, depth, holes, bevel = 0) => {
  const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); (holes || []).forEach(h => s.holes.push(new T.Path(h.map(p => new T.Vector2(p[0], p[1]))))); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 10 }); return crease(g, .5);
};
/* arch outline. lobes > 0 gives the cusped arch of Lotus Mahal. */
const archPts = (cx, y0, w, h, point, lobes = 0) => {
  const out = [[cx - w / 2, y0], [cx - w / 2, y0 + h * .55]], N = lobes ? lobes * 6 : 14; for (let i = 1; i < N; i++) { const a = Math.PI - Math.PI * i / N, py = Math.sin(a); let x = Math.cos(a) * w / 2, y = Math.pow(py, point ? 1.35 : 1) * h * .45; if (lobes) { const k = 1 - .13 * Math.abs(Math.cos(a * lobes)); x *= k; y *= k; } out.push([cx + x, y0 + h * .55 + y]); } out.push([cx + w / 2, y0 + h * .55], [cx + w / 2, y0]); return out;
};
/* Surface through a grid of points. at(u, v) returns [x, y, z]. */
const sheet = (nu, nv, at, two = false) => {
  if (LOD < 1) { nu = Math.max(1, Math.round(nu * LOD)); nv = Math.max(3, Math.round(nv * LOD)); }
  const p = [], uv = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...at(i / nu, j / nv)); uv.push(j / nv, i / nu); } const k = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * k + j; ix.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (two) { const n = p.length / 3, N = g.attributes.normal, q = [...p], m = []; for (let i = 0; i < n; i++) m.push(N.getX(i), N.getY(i), N.getZ(i)); const m2 = m.map(x => -x), t = typeof two === 'number' ? two : .012; for (let i = 0; i < n * 3; i++) q.push(p[i] + m2[i] * t); const ix2 = [...ix]; for (let i = 0; i < ix.length; i += 3) ix2.push(ix[i] + n, ix[i + 2] + n, ix[i + 1] + n); g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.setAttribute('normal', new T.Float32BufferAttribute([...m, ...m2], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([...uv, ...uv], 2)); g.setIndex(ix2); }
  return g;
};
/* Smooth line through points, for profiles. */
const curve = pts => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0)), false, 'centripetal'); return u => c.getPoint(clamp(u, 0, 1)); };
/* Body shape: stations [z, half width, bottom, top, squareness]. */
const loft = (st, seg = 28, len = 26, caps = true) => {
  if (LOD < 1) { seg = Math.round(seg * LOD); len = Math.round(len * LOD); }
  const c = st[0].map((_, k) => { const f = curve(st.map(s => [s[0], s[k]])); return u => f(u).y; }), z = curve(st.map((s, i) => [i, s[0]])), at = (u, v) => { const w = c[1](u), a = c[2](u), b = c[3](u), n = 2 / c[4](u), t = v * Math.PI * 2 + Math.PI / 2, C = Math.cos(t), D = Math.sin(t); return [Math.sign(C) * Math.pow(Math.abs(C), n) * w, (a + b) / 2 + Math.sign(D) * Math.pow(Math.abs(D), n) * (b - a) / 2, z(u).y]; };
  const g = sheet(len, seg, (u, v) => at(u, v)); if (!caps) return g; const P = [], X = []; [0, 1].forEach(e => { const b = P.length / 3; let cy = 0; for (let j = 0; j < seg; j++) { const q = at(e, j / seg); P.push(...q); cy += q[1] / seg; } P.push(0, cy, at(e, 0)[2]); for (let j = 0; j < seg; j++) X.push(b + seg, ...(e ? [b + (j + 1) % seg, b + j] : [b + j, b + (j + 1) % seg])); }); const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(P, 3)); h.setIndex(X); h.computeVertexNormals(); return merge([g, h]);
};
const merge = list => { const b = new Buf(), I = new T.Matrix4(); list.forEach(g => b.geo(g, I, '#ffffff')); const g = b.build(); g.deleteAttribute('color'); g.deleteAttribute('surf'); return g; };

/* Places shapes in a turned local frame. target(mat, x, z) returns the Buf to write to. */
class Placer {
  constructor(target, x = 0, z = 0, rot = 0, y = 0, s = 1) { this.target = target; this.sf = S.matt; this.base = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), rot), new T.Vector3(s, s, s)); this.k = s; }
  use(sf) { this.sf = sf; return this; }
  put(g, x, y, z, sx, sy, sz, color, r, sf, mat = 'solid', shade = 0) {
    if (LOD < .85 && g.low) g = g.low;
    Placer.q.setFromEuler(Placer.e.set(...(Array.isArray(r) ? r : [0, r || 0, 0]))); Placer.m.compose(Placer.p.set(x, y, z), Placer.q, Placer.s.set(sx, sy, sz)).premultiply(this.base); const o = Placer.o.set(x, y, z).applyMatrix4(this.base); this.target(mat, o.x, o.z).geo(g, Placer.m, color, sf || this.sf, shade); return this;
  }
  box(x, y, z, w, h, d, c, r, sf) { const m = Math.min(w, h, d); if (m < .14 || (sf && sf[2])) return this.put(G.box, x, y + h / 2, z, w, h, d, c, r, sf); return this.put(bevelBox(w, h, d, Math.min(.09, m * .16)), x, y + h / 2, z, 1, 1, 1, c, r, sf); }
  raw(x, y, z, w, h, d, c, r, sf) { return this.put(G.box, x, y + h / 2, z, w, h, d, c, r, sf); }
  cyl(x, y, z, rad, h, c, r, sf) { return this.put(rad < .35 ? G.cyl8 : G.cyl, x, y + h / 2, z, rad, h, rad, c, r, sf); }
  cone(x, y, z, rad, h, c, sf) { return this.put(G.cone, x, y + h / 2, z, rad, h, rad, c, 0, sf); }
  pyr(x, y, z, w, h, d, c, sf) { return this.put(G.pyr, x, y + h / 2, z, w, h, d, c, 0, sf); }
  world(x, y, z) { const v = new T.Vector3(x, y, z).applyMatrix4(this.base); return [v.x, v.y, v.z]; }
  quad(a, b, c, d, uv, color, mat, sf) { const w = [a, b, c, d].map(p => this.world(...p)); this.target(mat, w[0][0], w[0][2]).quad(...w, uv, color, sf); return this; }
  walls(x, y, z, w, h, d, color, tile = 3.2, sides = 15) {
    const o = Math.floor(rnd() * 4) / 4, v0 = Math.floor(rnd() * 4) / 4, u = l => o + Math.max(1, Math.round(l / tile)) / 4, V = v0 + Math.max(1, Math.round(h / 3.2)) / 4, a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, t = y + h;
    if (sides & 1) this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], [o, v0, u(w), V], color, 'wall'); if (sides & 2) this.quad([b, y, f], [b, y, k], [b, t, k], [b, t, f], [o, v0, u(d), V], color, 'wall'); if (sides & 4) this.quad([b, y, k], [a, y, k], [a, t, k], [b, t, k], [o, v0, u(w), V], color, 'wall'); if (sides & 8) this.quad([a, y, k], [a, y, f], [a, t, f], [a, t, k], [o, v0, u(d), V], color, 'wall'); return this;
  }
}
Placer.m = new T.Matrix4(); Placer.q = new T.Quaternion(); Placer.e = new T.Euler(); Placer.p = new T.Vector3(); Placer.s = new T.Vector3(); Placer.o = new T.Vector3();
const model = fn => { const b = new Buf(); fn(new Placer(() => b)); return b.build(); };

/* ---------- textures ---------- */
const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const tex = (c, rep, data) => { const t = new T.CanvasTexture(c); if (!data) t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Q.aniso; return t; };
const FONT = '"Baloo Tamma 2","Noto Sans Kannada","Kannada Sangam MN",Tunga,sans-serif';
const fitText = (g, s, x, y, max, size, weight = 800) => { do { g.font = `${weight} ${size}px ${FONT}`; size -= 2; } while (g.measureText(s).width > max && size > 8); g.fillText(s, x, y); };

/* Seamless noise, three independent channels. */
const noiseData = (N, oct, sd) => {
  let s = sd; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, out = new Float32Array(N * N); let amp = 1, tot = 0; for (let f = oct[0]; f <= oct[1]; f *= 2) { const g = new Float32Array(f * f).map(r); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * f, v = y / N * f, a = Math.floor(u), b = Math.floor(v), p = smooth(u - a), q = smooth(v - b), i = (a % f), j = (b % f), i2 = (i + 1) % f, j2 = (j + 1) % f; out[y * N + x] += amp * lerp(lerp(g[j * f + i], g[j * f + i2], p), lerp(g[j2 * f + i], g[j2 * f + i2], p), q); } tot += amp; amp *= .62; } let lo = 9, hi = -9; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; } return out.map(v => (v - lo) / (hi - lo));
};
const Tex = {
  init() {
    const N = 256, a = noiseData(N, [4, 128], 11), b = noiseData(N, [8, 128], 77), c = noiseData(N, [2, 64], 501); const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { d[i * 4] = a[i] * 255; d[i * 4 + 1] = b[i] * 255; d[i * 4 + 2] = c[i] * 255; d[i * 4 + 3] = 255; }
    const t = this.noise = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Q.aniso; t.needsUpdate = true; this.h = [a, b, c]; this.N = N;
  },
  /* normal map from a height function sampled on a wrapping grid */
  normals(N, f, k) { const d = new Uint8Array(N * N * 4), h = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = f(x, y); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N]) * k, Y = (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) * k, l = Math.hypot(X, Y, 1), i = (y * N + x) * 4; d[i] = (-X / l * .5 + .5) * 255; d[i + 1] = (-Y / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255; } const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Q.aniso; t.needsUpdate = true; return t; },
  windows() {
    const R = Q.tex, k = R / 1024, lit = [], C = 256; const base = canvas(R, R, g => {
      g.scale(k, k); g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = i * C, y = j * C, t = (i * 3 + j * 5) % 4; g.fillStyle = 'rgba(70,45,30,.10)'; g.fillRect(x, y + 246, C, 10); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, y + 243, C, 3);
        const wx = x + 58, wy = y + 52, ww = 140, wh = 130; g.fillStyle = 'rgba(60,40,30,.20)'; g.fillRect(wx - 12, wy + wh + 12, ww + 24, 10); g.fillStyle = '#efe9dc'; g.fillRect(wx - 10, wy - 10, ww + 20, wh + 20); g.fillStyle = ['#6b4a2e', '#8a8f94', '#3f6b4a', '#5a4032'][t]; g.fillRect(wx, wy, ww, wh);
        for (let q = 0; q < 2; q++) { const px = wx + 7 + q * 66, gr = g.createLinearGradient(px, wy, px + 60, wy + wh); gr.addColorStop(0, '#5d7884'); gr.addColorStop(.45, '#2b3b45'); gr.addColorStop(1, '#1c272e'); g.fillStyle = gr; g.fillRect(px, wy + 7, 60, wh - 14); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(px, wy + 7); g.lineTo(px + 34, wy + 7); g.lineTo(px, wy + 70); g.fill(); g.fillStyle = ['rgba(214,170,110,.55)', 'rgba(170,60,50,.45)', 'rgba(90,130,170,.45)', 'rgba(230,220,200,.5)'][(t + q) % 4]; if ((i + j + q) % 2) g.fillRect(px, wy + 7, 18, wh - 14); g.fillStyle = 'rgba(30,24,20,.75)'; for (let b = 0; b < 6; b++) g.fillRect(px + 5 + b * 10, wy + 7, 2, wh - 14); g.fillRect(px, wy + 48, 60, 3); g.fillRect(px, wy + 90, 60, 3); }
        g.fillStyle = '#e4dccb'; g.fillRect(wx - 16, wy + wh + 6, ww + 32, 9); if ((i * 7 + j * 3) % 5 < 2) lit.push([wx, wy]);
        g.strokeStyle = 'rgba(90,70,50,.10)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 24 + j * 9, y); g.lineTo(x + 20 + j * 9, y + 40 + i * 22); g.stroke();
      }
    });
    const E = R / 2, night = canvas(E, E, g => { g.scale(E / 1024, E / 1024); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); lit.forEach(([x, y], i) => { const gr = g.createLinearGradient(0, y, 0, y + 130); const c = i % 3 ? ['#ffd48a', '#c98a3a'] : ['#e4f0ff', '#8fa8c4']; gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(x + 7, y + 7, 60, 116); g.fillRect(x + 73, y + 7, 60, 116); }); });
    const rough = canvas(E, E, g => { g.scale(E / 1024, E / 1024); g.fillStyle = 'rgb(0,226,0)'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = 'rgb(0,26,70)'; g.fillRect(i * C + 65, j * C + 59, 60, 116); g.fillRect(i * C + 131, j * C + 59, 60, 116); } });
    return [tex(base, true), tex(night, true), tex(rough, true, true)];
  },
  shops() {
    const R = Q.tex, k = R / 2048, S0 = 512, C = [['#c8102e', '#fff', '#8d0a1f'], ['#ffc400', '#1b1b1b', '#c78f00'], ['#0b6b42', '#fff', '#064429'], ['#0a4a8f', '#fff', '#062f5e'], ['#fff8ec', '#b3122a', '#d9cdb8'], ['#5b1e6e', '#ffe27a', '#3a0f48'], ['#e4600f', '#fff', '#a84105'], ['#12343b', '#8ff5e0', '#081d22']];
    const draw = night => canvas(night ? R / 2 : R, night ? R / 2 : R, g => {
      const z = night ? k / 2 : k; g.scale(z, z); CFG.signs.forEach((s, i) => {
        const x = (i % 4) * S0, y = Math.floor(i / 4) * S0, [bg, fg, dk] = C[i % 8], [a, b] = s.split('|'); g.save(); g.beginPath(); g.rect(x, y, S0, S0); g.clip();
        g.fillStyle = night ? '#6b4520' : '#3a2a1f'; g.fillRect(x, y, S0, S0); const gr = g.createLinearGradient(0, y + 170, 0, y + S0); gr.addColorStop(0, night ? '#ffd9a0' : '#8a6a48'); gr.addColorStop(1, night ? '#8a5a2a' : '#4a3626'); g.fillStyle = gr; g.fillRect(x, y + 160, S0, S0 - 160);
        const sg = g.createLinearGradient(0, y, 0, y + 160); sg.addColorStop(0, bg); sg.addColorStop(1, dk); g.fillStyle = sg; if (night) g.globalAlpha = .8; g.fillRect(x, y, S0, 158); g.globalAlpha = 1; g.strokeStyle = fg; g.lineWidth = 4; g.globalAlpha = .85; g.strokeRect(x + 9, y + 9, S0 - 18, 140); g.globalAlpha = 1;
        g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, a, x + S0 / 2, y + 66, S0 - 56, 78); fitText(g, b, x + S0 / 2, y + 122, S0 - 60, 36, 500);
        const P = ['#e9b949', '#d95d39', '#7fb069', '#f1ead6', '#4f86c6', '#c44569', '#f08a1d', '#8fd0c8']; for (let r = 0; r < 4; r++) { const sy = y + 186 + r * 58; g.fillStyle = night ? '#a87840' : '#6b4f36'; g.fillRect(x + 14, sy + 48, S0 - 28, 6); for (let c = 0; c < 15; c++) { const w = 22 + (c * 7 + r * 5 + i) % 9, h = 30 + (c * 5 + i * 3 + r) % 16, px = x + 20 + c * 32, col = P[(c * 3 + r * 5 + i) % 8]; g.fillStyle = col; if (night) g.globalAlpha = .75; g.fillRect(px, sy + 48 - h, w, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(px + 3, sy + 48 - h + 6, w - 6, h * .3); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(px + w - 4, sy + 48 - h, 4, h); g.globalAlpha = 1; } }
        if (i % 3 === 0) for (let c = 0; c < 9; c++) { g.fillStyle = P[(c + i) % 8]; g.fillRect(x + 30 + c * 52, y + 162, 12, 44 + (c % 3) * 12); }
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 158, S0, 14); g.fillStyle = night ? '#7a4d22' : '#8a6238'; g.fillRect(x, y + 424, S0, 88); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x, y + 424, S0, 6); g.restore();
      });
    }); return [tex(draw(false)), tex(draw(true))];
  },
  road() { const N = 512, R = 1024; return tex(canvas(R, R, g => { const d = g.createImageData(R, R), h = this.h, M = this.N; for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const u = x / R, a = h[0][(y % M) * M + x % M], b = h[2][((y >> 2) % M) * M + ((x >> 2) % M)], sp = Math.random(); let v = 62 + a * 16 + b * 16 + (sp > .93 ? 26 : sp < .06 ? -20 : 0) * .8; const w = Math.min(Math.abs(u - .2), Math.abs(u - .36), Math.abs(u - .64), Math.abs(u - .8)); v -= Math.max(0, 1 - w / .05) * 9; const e = Math.min(u, 1 - u), k = smooth(1 - e / (.035 + b * .03)), i = (y * R + x) * 4; d.data[i] = lerp(v + 1, 171 + a * 22, k); d.data[i + 1] = lerp(v, 138 + a * 18, k); d.data[i + 2] = lerp(v + 2, 98 + a * 14, k); d.data[i + 3] = 255; } g.putImageData(d, 0, 0); g.fillStyle = 'rgba(238,232,214,.92)'; [[40, 430], [552, 430]].forEach(([y, l]) => { g.fillRect(R / 2 - 9, y, 18, l); }); g.fillStyle = 'rgba(238,232,214,.8)'; g.fillRect(R * .062, 0, 11, R); g.fillRect(R * .938 - 11, 0, 11, R); g.globalCompositeOperation = 'multiply'; for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(70,68,70,${Math.random() * .35})`; g.fillRect(Math.random() * R, Math.random() * R, 2 + Math.random() * 5, 2 + Math.random() * 5); } g.strokeStyle = 'rgba(30,28,30,.5)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { let x = Math.random() * R, y = Math.random() * R; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (Math.random() - .5) * 60; y += Math.random() * 40; g.lineTo(x, y); } g.stroke(); } }), true); },
  tiled(c, kind) { const R = 512; return tex(canvas(R, R, g => { const d = g.createImageData(R, R), h = this.h, M = this.N, k = rgb(c); for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const a = h[0][(y % M) * M + x % M], b = h[2][((y >> 1) % M) * M + ((x >> 1) % M)], f = .82 + a * .2 + b * .16 + (Math.random() - .5) * .06, i = (y * R + x) * 4; d.data[i] = clamp(k[0] * f, 0, 255); d.data[i + 1] = clamp(k[1] * f, 0, 255); d.data[i + 2] = clamp(k[2] * f, 0, 255); d.data[i + 3] = 255; } g.putImageData(d, 0, 0); if (kind === 'paver') { for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + (j % 2) * 64, y = j * 64; g.fillStyle = `rgba(${rnd() < .5 ? '150,70,50' : '255,240,220'},${rnd() * .16})`; g.fillRect(x % R, y, 126, 62); } g.strokeStyle = 'rgba(70,50,36,.55)'; g.lineWidth = 3; for (let j = 0; j < 8; j++) { g.beginPath(); g.moveTo(0, j * 64); g.lineTo(R, j * 64); g.stroke(); for (let i = 0; i < 5; i++) { const x = i * 128 + (j % 2) * 64; g.beginPath(); g.moveTo(x, j * 64); g.lineTo(x, j * 64 + 64); g.stroke(); } } } if (kind === 'grass') for (let i = 0; i < 9000; i++) { const x = Math.random() * R, y = Math.random() * R, v = Math.random(); g.strokeStyle = v < .5 ? 'rgba(40,80,20,.35)' : 'rgba(170,200,90,.3)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 6, y - 5 - Math.random() * 7); g.stroke(); } if (kind === 'gravel') for (let i = 0; i < 1500; i++) { const v = Math.random(); g.fillStyle = v < .5 ? 'rgba(255,235,205,.35)' : 'rgba(70,45,28,.3)'; g.beginPath(); g.ellipse(Math.random() * R, Math.random() * R, 1 + Math.random() * 3, 1 + Math.random() * 2, Math.random() * 3, 0, 7); g.fill(); } }), true); },
  label(a, b, bg, fg, w = 1024, h = 384) { return tex(canvas(w, h, g => { const q = g.createLinearGradient(0, 0, 0, h), c = rgb(bg); q.addColorStop(0, `rgb(${c.map(v => Math.min(255, v * 1.12 + 8) | 0)})`); q.addColorStop(1, `rgb(${c.map(v => v * .84 | 0)})`); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = Math.max(4, h * .02); g.strokeRect(h * .05, h * .05, w - h * .1, h * .9); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, a, w / 2, b ? h * .39 : h * .54, w - h * .24, h * .46); if (b) fitText(g, b, w / 2, h * .76, w - h * .24, h * .25, 500); })); },
  glow() { return this._g || (this._g = tex(canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 1, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(.6, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }))); }
};

/* ---------- materials ---------- */
const U = { night: { value: 0 }, wet: { value: 0 }, time: { value: 0 }, noise: { value: null }, wind: { value: 1 } };
const HEAD = 'uniform float uNight,uWet,uTime;uniform sampler2D uNoise;varying vec3 vWp;varying vec3 vWn;varying vec4 vSurf;';
/* Adds packed surface values, world grain, soft ground shadow and rain wetness to a standard material. */
function surfaced(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNight: U.night, uWet: U.wet, uTime: U.time, uNoise: U.noise }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;' + (o.surf === false ? '' : 'attribute vec4 surf;') + 'varying vec3 vWp;varying vec3 vWn;varying vec4 vSurf;' + (o.vhead || '')).replace('#include <color_vertex>', '#include <color_vertex>\n' + (o.surf === false ? `vSurf=vec4(${(o.fix || S.matt).map(x => x.toFixed(3)).join()});` : 'vSurf=surf;vColor.rgb=pow(vColor.rgb,vec3(2.2));') + (o.vcolor || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vert || '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vnormal || '')).replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;\n#endif\nvWp=(modelMatrix*wq).xyz;vWn=normalize(mat3(modelMatrix)*wn);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + (o.fhead || '')).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 gan=abs(vWn);vec2 guv=gan.y>.6?vWp.xz:(gan.x>gan.z?vWp.zy:vWp.xy);float gw=vSurf.w;
      vec2 gr=vec2(guv.x*.8-guv.y*.6,guv.x*.6+guv.y*.8);vec3 gn1=texture2D(uNoise,guv*.071).rgb;vec3 gn2=texture2D(uNoise,gr*.173).rgb;
      diffuseColor.rgb*=1.+((gn1.b-.5)*.42+(gn2.g-.5)*.34)*gw;
      float side=1.-smoothstep(.3,.75,gan.y);
      ${o.stone === false ? '' : 'if(gw>.9&&gan.y<.5){float row=vWp.y/.78;float rf=fract(row);float jo=smoothstep(.0,.035,rf)*smoothstep(.0,.035,1.-rf);float cx=fract(guv.x/1.55+floor(row)*.5);jo*=smoothstep(.0,.02,cx)*smoothstep(.0,.02,1.-cx);diffuseColor.rgb*=mix(.72,1.,jo);diffuseColor.rgb*=.93+.14*fract(sin(floor(row)*12.9+floor(guv.x/1.55+floor(row)*.5)*78.2)*437.5);}'}
      ${o.ao === false ? '' : 'diffuseColor.rgb*=mix(1.,mix(.52,1.,smoothstep(-.2,2.4,vWp.y)),side*step(.2,gw+.2));'}
      diffuseColor.rgb*=1.-uWet*.32*step(.5,vWn.y);${o.color || ''}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=vSurf.x;roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.34),uWet*step(.5,vWn.y));' + (o.rough || '')).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=vSurf.y;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (Q.lite ? '' : 'if(gw>.05)normal=normalize(normal+((texture2D(uNoise,gr*.21).rgb-.5)+(texture2D(uNoise,guv*.093).gbr-.5)*.6)*.3*gw);') + (o.normal || '')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=uNight;totalEmissiveRadiance+=diffuseColor.rgb*vSurf.z*(.12+uNight*2.4);' + (o.emit || ''));
  }; m.customProgramCacheKey = () => o.key || 'surf'; return m;
}
const Mat = {
  init() {
    U.noise.value = Tex.noise; const std = o => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: .9 }, o)), [wd, wn, wr] = Tex.windows(), [sd, sn] = Tex.shops();
    this.solid = surfaced(std({})); this.wall = surfaced(std({ map: wd, emissiveMap: wn, emissive: 0xffffff, roughnessMap: wr, metalnessMap: wr }), { key: 'wall' }); this.shop = surfaced(std({ map: sd, emissiveMap: sn, emissive: 0xffffff }), { key: 'shop', ao: false }); this.car = surfaced(std({ envMapIntensity: 1.25 }), { key: 'car', ao: false });
  },
  ground(map, o = {}) { return surfaced(new T.MeshStandardMaterial({ map, color: o.color || '#ffffff', depthWrite: false, transparent: !!o.alpha, side: T.DoubleSide, roughness: 1, metalness: 0, normalMap: o.nm || null, normalScale: new T.Vector2(o.ns || .5, o.ns || .5) }), { surf: false, fix: [o.r || .95, 0, 0, o.w === undefined ? .7 : o.w], ao: false, stone: false, key: 'g' + (o.key || '') + (o.w === undefined ? .7 : o.w) + (o.r || ''), color: o.code || '', rough: o.rough || '' }); }
};

/* ---------- roads ---------- */
const Roads = {
  lines: [], nodes: [], segs: [], hash: new Map(), HC: 30,
  init() {
    const key = p => p[0] + ',' + p[1], idx = {}, node = (x, z, w) => { this.nodes.push({ x, z, w, e: [], i: this.nodes.length }); return this.nodes.length - 1; };
    CFG.roads.forEach((r, ri) => {
      const P = r.p.map(W), out = [], ids = [];
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i], b = P[i + 1], pa = P[i - 1] || a, nb = P[i + 2] || b, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 6));
        for (let k = 0; k < n; k++) {
          const t = k / n, t2 = t * t, t3 = t2 * t, q = .3;
          const f = j => (2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * (b[j] - pa[j]) * q + (-2 * t3 + 3 * t2) * b[j] + (t3 - t2) * (nb[j] - a[j]) * q;
          out.push([f(0), f(1)]);
          if (k === 0) { const kk = key(r.p[i]); if (idx[kk] === undefined) idx[kk] = node(a[0], a[1], r.w); ids.push(idx[kk]); } else ids.push(node(f(0), f(1), r.w));
        }
      }
      const l = P.length - 1, kk = key(r.p[l]); out.push(P[l]); if (idx[kk] === undefined) idx[kk] = node(P[l][0], P[l][1], r.w); ids.push(idx[kk]);
      this.lines.push({ r, pts: out, ids });
      for (let i = 0; i < out.length - 1; i++) {
        const a = out[i], b = out[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const s = { a, b, d, dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d, w: r.w, r, ri, ia: ids[i], ib: ids[i + 1] };
        this.segs.push(s); this.nodes[ids[i]].e.push({ to: ids[i + 1], d, s }); this.nodes[ids[i + 1]].e.push({ to: ids[i], d, s });
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, H = this.HC;
        for (let x = Math.floor((mx - 22) / H); x <= Math.floor((mx + 22) / H); x++) for (let z = Math.floor((mz - 22) / H); z <= Math.floor((mz + 22) / H); z++) {
          const h = x + ',' + z; if (!this.hash.has(h)) this.hash.set(h, []); this.hash.get(h).push(s);
        }
      }
    });
  },
  near(x, z) {                          // closest road within about 20 units
    const list = this.hash.get(Math.floor(x / this.HC) + ',' + Math.floor(z / this.HC)); let best = null, bd = 1e9;
    if (list) for (const s of list) {
      const t = clamp((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz, 0, s.d), px = s.a[0] + s.dx * t, pz = s.a[1] + s.dz * t, d = Math.hypot(x - px, z - pz) - s.w / 2;
      if (d < bd) { bd = d; best = { gap: d, s, t, px, pz }; }
    }
    return best;
  },
  snap(x, z) {                          // closest road anywhere
    let best = null, bd = 1e9;
    for (const s of this.segs) { const t = clamp((x - s.a[0]) * s.dx + (z - s.a[1]) * s.dz, 0, s.d), px = s.a[0] + s.dx * t, pz = s.a[1] + s.dz * t, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; best = { s, t, px, pz, d }; } }
    return best;
  },
  path(from, to) {                      // Dijkstra from a snapped point to a snapped point
    const N = this.nodes, D = new Float64Array(N.length).fill(1e9), prev = new Int32Array(N.length).fill(-1), heap = [];
    const push = (d, i) => { let k = heap.push([d, i]) - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break;[heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let k = 0; for (; ;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break;[heap[c], heap[k]] = [heap[k], heap[c]]; k = c; } } return top; };
    if (from.s === to.s) return { d: Math.abs(from.t - to.t), pts: [[from.px, from.pz], [to.px, to.pz]] };
    D[from.s.ia] = from.t; push(from.t, from.s.ia); D[from.s.ib] = from.s.d - from.t; push(from.s.d - from.t, from.s.ib);
    while (heap.length) { const [d, i] = pop(); if (d > D[i]) continue; if (d > D[to.s.ia] && d > D[to.s.ib]) break; for (const e of N[i].e) { const nd = d + e.d; if (nd < D[e.to]) { D[e.to] = nd; prev[e.to] = i; push(nd, e.to); } } }
    const da = D[to.s.ia] + to.t, db = D[to.s.ib] + to.s.d - to.t; let i = da < db ? to.s.ia : to.s.ib; const pts = [[to.px, to.pz]];
    while (i >= 0) { pts.push([N[i].x, N[i].z]); i = prev[i]; }
    pts.push([from.px, from.pz]); return { d: Math.min(da, db), pts: pts.reverse() };
  }
};

/* ---------- colliders ---------- */
const Solid = {
  hash: new Map(), HC: 40, list: [],
  add(x, z, w, d, rot = 0, h = 10) {
    const o = { x, z, hw: w / 2, hd: d / 2, c: Math.cos(rot), s: Math.sin(rot), h, r: Math.hypot(w, d) / 2 + 1.5 }; this.list.push(o);
    for (let i = Math.floor((x - o.r) / this.HC); i <= Math.floor((x + o.r) / this.HC); i++) for (let j = Math.floor((z - o.r) / this.HC); j <= Math.floor((z + o.r) / this.HC); j++) { const k = i + ',' + j; if (!this.hash.has(k)) this.hash.set(k, []); this.hash.get(k).push(o); }
    return o;
  },
  at(x, z) { return this.hash.get(Math.floor(x / this.HC) + ',' + Math.floor(z / this.HC)) || []; },
  local(o, x, z) { const dx = x - o.x, dz = z - o.z; return [dx * o.c - dz * o.s, dx * o.s + dz * o.c]; },
  hit(x, z, pad = 0, y = 0) { for (const o of this.at(x, z)) { if (y > o.h) continue; const [u, v] = this.local(o, x, z); if (Math.abs(u) < o.hw + pad && Math.abs(v) < o.hd + pad) return o; } return null; },
  push(x, z, r) {                       // push a circle out, returns [x, z, nx, nz] or null
    let out = null;
    for (const o of this.at(x, z)) {
      const [u, v] = this.local(o, x, z), qx = clamp(u, -o.hw, o.hw), qz = clamp(v, -o.hd, o.hd); let dx = u - qx, dz = v - qz, d = Math.hypot(dx, dz);
      if (d >= r) continue; let nx, nz, p;
      if (d > 1e-5) { nx = dx / d; nz = dz / d; p = r - d; } else { const ax = o.hw - Math.abs(u), az = o.hd - Math.abs(v); if (ax < az) { nx = Math.sign(u) || 1; nz = 0; p = ax + r; } else { nx = 0; nz = Math.sign(v) || 1; p = az + r; } }
      const wx = nx * o.c + nz * o.s, wz = -nx * o.s + nz * o.c; x += wx * p; z += wz * p; out = [x, z, wx, wz];
    }
    return out;
  }
};
const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const Water = {
  polys: CFG.waters.map(w => w.p.map(W)), canals: CFG.canals.map(c => ({ w: c.w, p: c.p.map(W) })),
  at(x, z, pad = 0) {
    for (const p of this.polys) if (inPoly(x, z, p)) return true;
    for (const c of this.canals) for (let i = 0; i < c.p.length - 1; i++) if (segDist(x, z, c.p[i], c.p[i + 1]) < c.w / 2 + pad) return true;
    if (pad) for (const p of this.polys) for (let i = 0; i < p.length; i++) if (segDist(x, z, p[i], p[(i + 1) % p.length]) < pad) return true;
    return false;
  }
};

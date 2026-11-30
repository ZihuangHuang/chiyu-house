// Geometry builder. All model code calls into this. Geometry is collected into buckets keyed by
// (variant, level, category, material) and merged at the end, so the full house renders in a
// small number of draw calls. Coordinates: X = plan east, Y = elevation (m, ±0.000 = ground floor),
// Z = plan south. Plan origin = intersection of the north-west structural grid lines.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const UP = new THREE.Vector3(0, 1, 0);
const ONE = new THREE.Vector3(1, 1, 1);
const KEEP = new Set(['position', 'normal', 'uv']);

// Box-projected UVs in metres (local space), scaled by the material's texture coverage.
function boxUV(g, s) {
  const p = g.attributes.position, n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    let u, v;
    if (ny >= nx && ny >= nz) { u = p.getX(i); v = p.getZ(i); }
    else if (nx >= nz) { u = p.getZ(i); v = p.getY(i); }
    else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u * s; uv[i * 2 + 1] = v * s;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export class Builder {
  constructor(lib) {
    this.lib = lib;
    this.buckets = new Map();
    this.variant = 'new';     // 'new' | 'old' | 'both'
    this.level = 'SITE';
    this.cat = 'struct';      // struct | finish | furn | glass | roof | site | light
    this.matrix = new THREE.Matrix4();
    this.stack = [];
    this.colliders = [];      // {min:[x,y,z], max:[x,y,z], variant}
    this.walk = [];           // walkable surfaces
    this.labels = [];
    this.lamps = [];          // night point-light candidates
    this.count = 0;
  }

  // ---- transform stack -------------------------------------------------------
  push(m) { this.stack.push(this.matrix.clone()); this.matrix = this.matrix.clone().multiply(m); }
  pop() { this.matrix = this.stack.pop(); }
  at(x, y, z, rotY, fn) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, rotY || 0), ONE);
    this.push(m); fn(); this.pop();
  }
  scope(opts, fn) {
    const prev = { level: this.level, cat: this.cat, variant: this.variant };
    Object.assign(this, opts);
    fn();
    Object.assign(this, prev);
  }

  // ---- core add ----------------------------------------------------------------
  add(geom, matKey, opts = {}) {
    const entry = this.lib.get(matKey);
    let g = geom.index ? geom.toNonIndexed() : geom;
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!entry.own && opts.uv !== 'keep') boxUV(g, entry.uvScale * (opts.uvMul || 1));
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    for (const name of Object.keys(g.attributes)) if (!KEEP.has(name)) g.deleteAttribute(name);
    g.morphAttributes = {};
    let local = null;
    if (opts.collide) { g.computeBoundingBox(); local = g.boundingBox.clone(); }
    g.applyMatrix4(this.matrix);
    const variant = opts.variant ?? this.variant;
    const level = opts.level ?? this.level;
    const cat = opts.cat ?? this.cat;
    const key = `${variant}|${level}|${cat}|${matKey}`;
    let b = this.buckets.get(key);
    if (!b) { b = { variant, level, cat, matKey, geoms: [] }; this.buckets.set(key, b); }
    b.geoms.push(g);
    if (opts.collide) this.addCollider(local, variant);
    this.count++;
    return g;
  }

  // ---- primitives --------------------------------------------------------------
  box(x0, x1, y0, y1, z0, z1, mat, opts) {
    const sx = Math.abs(x1 - x0), sy = Math.abs(y1 - y0), sz = Math.abs(z1 - z0);
    if (sx < 1e-4 || sy < 1e-4 || sz < 1e-4) return null;
    const g = new THREE.BoxGeometry(sx, sy, sz);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return this.add(g, mat, opts);
  }
  // centred box with size
  boxc(cx, cy, cz, sx, sy, sz, mat, opts) {
    return this.box(cx - sx / 2, cx + sx / 2, cy - sy / 2, cy + sy / 2, cz - sz / 2, cz + sz / 2, mat, opts);
  }
  rbox(cx, cy, cz, sx, sy, sz, r, mat, opts) {
    const g = new RoundedBoxGeometry(sx, sy, sz, 2, Math.min(r, sx / 2 - 1e-3, sy / 2 - 1e-3, sz / 2 - 1e-3));
    g.translate(cx, cy, cz);
    return this.add(g, mat, opts);
  }
  cyl(cx, cz, y0, y1, r, mat, opts = {}) {
    const g = new THREE.CylinderGeometry(opts.r2 ?? r, r, y1 - y0, opts.seg ?? 20, 1, false);
    g.translate(cx, (y0 + y1) / 2, cz);
    return this.add(g, mat, opts);
  }
  // cylinder between two arbitrary points (rails, rods)
  rod(a, b, r, mat, opts = {}) {
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b);
    const len = A.distanceTo(Bv);
    const g = new THREE.CylinderGeometry(r, r, len, opts.seg ?? 10, 1, false);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, Bv.clone().sub(A).normalize());
    const m = new THREE.Matrix4().compose(A.clone().add(Bv).multiplyScalar(0.5), q, ONE);
    g.applyMatrix4(m);
    return this.add(g, mat, opts);
  }
  sphere(cx, cy, cz, r, mat, opts = {}) {
    const g = new THREE.SphereGeometry(r, opts.seg ?? 16, opts.seg2 ?? 12);
    if (opts.scale) g.scale(...opts.scale);
    g.translate(cx, cy, cz);
    return this.add(g, mat, opts);
  }
  // Lathe around the Y axis from [r, y] pairs
  lathe(cx, cy, cz, pts, mat, opts = {}) {
    const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), opts.seg ?? 24);
    g.translate(cx, cy, cz);
    return this.add(g, mat, opts);
  }
  torus(cx, cy, cz, R, r, mat, opts = {}) {
    const g = new THREE.TorusGeometry(R, r, opts.seg2 ?? 8, opts.seg ?? 48, opts.arc ?? Math.PI * 2);
    g.rotateX(Math.PI / 2);
    g.translate(cx, cy, cz);
    return this.add(g, mat, opts);
  }
  // Extrude a 2D plan polygon (array of [x, z]) between y0 and y1.
  prism(pts, y0, y1, mat, opts = {}) {
    const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    if (opts.holes) for (const h of opts.holes) shape.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
    const g = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: opts.curve ?? 12 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y0, 0);
    return this.add(g, mat, opts);
  }
  // Slab that is also registered as walkable.
  slab(x0, x1, z0, z1, top, thick, mat, opts = {}) {
    const g = this.box(x0, x1, top - thick, top, z0, z1, mat, opts);
    if (opts.walk !== false) this.walkFlat(x0, x1, z0, z1, top, opts.variant);
    return g;
  }
  // Walk colliders are axis-aligned boxes. A box turned off the axes (the slanted boundary walls,
  // turned furniture) is cut into 40 cm slices first, so the boxes hug it instead of blocking the
  // whole triangle of ground beside it.
  addCollider(local, variant) {
    const e = this.matrix.elements;
    const skew = Math.abs(e[0]) > 0.02 && Math.abs(e[2]) > 0.02;
    const lenX = local.max.x - local.min.x, lenZ = local.max.z - local.min.z;
    const alongX = lenX >= lenZ;
    const n = skew ? Math.max(1, Math.ceil((alongX ? lenX : lenZ) / 0.4)) : 1;
    const box = new THREE.Box3(), v = new THREE.Vector3(), s = new THREE.Box3();
    for (let i = 0; i < n; i++) {
      s.copy(local);
      if (alongX) { s.min.x = local.min.x + (lenX * i) / n; s.max.x = local.min.x + (lenX * (i + 1)) / n; }
      else { s.min.z = local.min.z + (lenZ * i) / n; s.max.z = local.min.z + (lenZ * (i + 1)) / n; }
      box.makeEmpty();
      for (let k = 0; k < 8; k++) box.expandByPoint(v.set(k & 1 ? s.max.x : s.min.x, k & 2 ? s.max.y : s.min.y, k & 4 ? s.max.z : s.min.z).applyMatrix4(this.matrix));
      this.colliders.push({ min: box.min.toArray(), max: box.max.toArray(), variant });
    }
  }
  walkFlat(x0, x1, z0, z1, y, variant) {
    this.walk.push({ t: 'flat', x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y, variant: variant ?? this.variant });
  }
  // Ramp rising from y0 at coordinate a0 to y1 at a1 along axis 'x' or 'z'
  walkRamp(x0, x1, z0, z1, axis, a0, a1, y0, y1, variant) {
    this.walk.push({ t: 'ramp', x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), axis, a0, a1, y0, y1, variant: variant ?? this.variant });
  }
  collider(x0, x1, y0, y1, z0, z1, variant) {
    this.colliders.push({ min: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], max: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], variant: variant ?? this.variant });
  }
  label(level, x, y, z, en, zh, opts = {}) {
    this.labels.push({ level, pos: [x, y, z], en, zh, variant: opts.variant ?? 'new', spawn: opts.spawn ?? null });
  }
  lamp(level, x, y, z, power = 1, opts = {}) {
    this.lamps.push({ level, pos: [x, y, z], power, variant: opts.variant ?? this.variant, tag: opts.tag ?? null });
  }

  // ---- finalise -------------------------------------------------------------------
  build() {
    const root = new THREE.Group();
    root.name = 'model';
    const meshes = [];
    for (const b of this.buckets.values()) {
      const merged = b.geoms.length === 1 ? b.geoms[0] : mergeGeometries(b.geoms, false);
      if (!merged) { console.warn('merge failed', b.matKey); continue; }
      merged.computeBoundingSphere();
      const entry = this.lib.get(b.matKey);
      const mesh = new THREE.Mesh(merged, b.level === 'SITE' ? entry.siteMaterial : entry.material);
      mesh.name = `${b.variant}:${b.level}:${b.cat}:${b.matKey}`;
      mesh.userData = { variant: b.variant, level: b.level, cat: b.cat, mat: b.matKey };
      const transparent = entry.material.transparent;
      mesh.castShadow = !transparent && b.cat !== 'light' && b.matKey !== 'water' && b.cat !== 'ground';
      mesh.receiveShadow = true;
      if (transparent) mesh.renderOrder = 2;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      root.add(mesh);
      meshes.push(mesh);
    }
    this.buckets.clear();
    return { root, meshes };
  }
}

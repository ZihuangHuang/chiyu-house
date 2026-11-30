// Axis-aligned walls with openings (windows, doors, sliding doors, voids).
//
// wall(B, {
//   axis: 'x' | 'z',         // 'x': wall runs along X at Z = at; 'z': runs along Z at X = at
//   at, a0, a1, y0, y1,      // position and extents
//   t = 0.2,                 // total thickness (centred on `at`)
//   core = 'plaster',        // interior material
//   skin: { mat, side: ±1, t }  // optional exterior cladding on one face
//   openings: [{ a, b, y0, y1, kind, ... }]
// })
export function wall(B, o) {
  const t = o.t ?? 0.2;
  const ops = (o.openings || []).map((op) => ({ ...op, a: Math.max(op.a, o.a0), b: Math.min(op.b, o.a1) })).filter((op) => op.b > op.a);
  const pts = new Set([o.a0, o.a1]);
  for (const op of ops) { pts.add(op.a); pts.add(op.b); }
  const xs = [...pts].sort((p, q) => p - q);
  for (let i = 0; i < xs.length - 1; i++) {
    const p = xs[i], q = xs[i + 1];
    if (q - p < 1e-4) continue;
    const covering = ops.filter((op) => op.a <= p + 1e-6 && op.b >= q - 1e-6);
    // solid y-intervals = [y0,y1] minus union of opening y ranges
    let solids = [[o.y0, o.y1]];
    for (const op of covering) {
      const next = [];
      for (const [s0, s1] of solids) {
        const c0 = Math.max(s0, op.y0), c1 = Math.min(s1, op.y1);
        if (c1 <= c0) { next.push([s0, s1]); continue; }
        if (c0 > s0) next.push([s0, c0]);
        if (c1 < s1) next.push([c1, s1]);
      }
      solids = next;
    }
    for (const [s0, s1] of solids) piece(B, o, t, p, q, s0, s1);
  }
  for (const op of ops) fill(B, o, t, op);
}

// Convert along-wall coordinates to an XZ box
function rect(o, a, b, d0, d1) {
  // d0, d1: offsets across the wall thickness relative to `at`
  return o.axis === 'x' ? [a, b, o.at + d0, o.at + d1] : [o.at + d0, o.at + d1, a, b];
}

function piece(B, o, t, a, b, y0, y1) {
  const core = o.core ?? 'plaster';
  const collide = o.collide !== false;
  if (o.skin) {
    const st = o.skin.t ?? 0.04;
    const s = o.skin.side;
    const [c0, c1] = s < 0 ? [-t / 2 + st, t / 2] : [-t / 2, t / 2 - st];
    const [k0, k1] = s < 0 ? [-t / 2, -t / 2 + st] : [t / 2 - st, t / 2];
    const ta = o.trimA && Math.abs(a - o.a0) < 1e-6 ? o.trimA : 0;
    const tb = o.trimB && Math.abs(b - o.a1) < 1e-6 ? o.trimB : 0;
    let [x0, x1, z0, z1] = rect(o, a + ta, b - tb, c0, c1);
    B.box(x0, x1, y0, y1, z0, z1, core, { collide, cat: o.cat });
    // skin may be split vertically into a base (plinth) and an upper material
    const bands = o.skin.bands || [[y0, y1, o.skin.mat]];
    // extend skin past wall ends to wrap the corners cleanly
    const ea = o.skin.extA && Math.abs(a - o.a0) < 1e-6 ? o.skin.extA : 0;
    const eb = o.skin.extB && Math.abs(b - o.a1) < 1e-6 ? o.skin.extB : 0;
    for (const [b0, b1, m] of bands) {
      const yy0 = Math.max(y0, b0), yy1 = Math.min(y1, b1);
      if (yy1 - yy0 < 1e-4) continue;
      [x0, x1, z0, z1] = rect(o, a - ea, b + eb, k0, k1);
      B.box(x0, x1, yy0, yy1, z0, z1, m, { cat: o.cat });
    }
  } else {
    const [x0, x1, z0, z1] = rect(o, a, b, -t / 2, t / 2);
    B.box(x0, x1, y0, y1, z0, z1, core, { collide, cat: o.cat });
  }
}

function fill(B, o, t, op) {
  const kind = op.kind || 'void';
  if (kind === 'void' || op.fill === false) return;
  const fw = op.fw ?? 0.05;
  const frame = op.frame ?? 'bronze_dark';
  const y0 = op.y0, y1 = op.y1;
  const d = (t + 0.02) / 2;
  const R = (a, b, d0, d1) => rect(o, a, b, d0, d1);
  const bx = (a, b, yy0, yy1, d0, d1, m, opts) => { const [x0, x1, z0, z1] = R(a, b, d0, d1); return B.box(x0, x1, yy0, yy1, z0, z1, m, opts); };
  const glassCat = { cat: 'glass' };

  if (kind === 'window' || kind === 'fixed') {
    // reveal liners (deep metal-lined reveals)
    bx(op.a, op.a + fw, y0, y1, -d, d, frame);
    bx(op.b - fw, op.b, y0, y1, -d, d, frame);
    bx(op.a, op.b, y1 - fw, y1, -d, d, frame);
    bx(op.a, op.b, y0, y0 + fw, -d, d, frame);
    const go = op.glassOff ?? 0;
    bx(op.a + fw, op.b - fw, y0 + fw, y1 - fw, go - 0.012, go + 0.012, op.glass ?? 'glass', { ...glassCat, collide: true });
    const mull = op.mull || 0;
    for (let i = 1; i < mull; i++) {
      const c = op.a + ((op.b - op.a) * i) / mull;
      bx(c - 0.022, c + 0.022, y0 + fw, y1 - fw, go - 0.04, go + 0.04, frame);
    }
    for (const ty of op.transoms || []) bx(op.a + fw, op.b - fw, ty - 0.022, ty + 0.022, go - 0.04, go + 0.04, frame);
    if (op.surround && o.skin) {
      const s = o.skin.side, w = op.surround;
      const f0 = s * (t / 2), f1 = s * (t / 2 + 0.07);
      const lo = Math.min(f0, f1), hi = Math.max(f0, f1);
      bx(op.a - w, op.a, y0 - w, y1 + w, lo, hi, frame);
      bx(op.b, op.b + w, y0 - w, y1 + w, lo, hi, frame);
      bx(op.a, op.b, y1, y1 + w, lo, hi, frame);
      bx(op.a, op.b, y0 - w, y0, lo, hi, frame);
    }
    return;
  }

  if (kind === 'door' || kind === 'frame') {
    const cas = op.casing ?? 'walnut';
    bx(op.a, op.a + fw, y0, y1, -d, d, cas);
    bx(op.b - fw, op.b, y0, y1, -d, d, cas);
    bx(op.a, op.b, y1 - fw, y1, -d, d, cas);
    if (kind === 'frame' || op.leaf === false) return;
    // leaf swung open against the wall on side `swing` (±1), hinged at the a-end unless hinge:'b'
    const w = op.b - op.a - 2 * fw, h = y1 - y0 - fw - 0.01, lt = 0.045;
    const s = op.swing ?? 1;
    const hingeA = op.hinge !== 'b';
    const hx = hingeA ? op.a + fw : op.b - fw;
    const dirA = hingeA ? 1 : -1;
    // open leaf perpendicular to the wall
    const off0 = s * (t / 2 + 0.005), off1 = s * (t / 2 + 0.005 + w);
    const along0 = hx + (hingeA ? 0 : -lt), along1 = hx + (hingeA ? lt : 0);
    void dirA;
    const [x0, x1, z0, z1] = R(along0, along1, Math.min(off0, off1), Math.max(off0, off1));
    B.box(x0, x1, y0, y0 + h, z0, z1, op.leafMat ?? 'oak');
    return;
  }

  if (kind === 'glassdoor') {
    // n leaves, each bronze-framed glass. `open`: array of leaf indices swung out on side `swing`.
    const n = op.leaves ?? 2;
    const lw = (op.b - op.a) / n;
    const top = op.transom ?? y1;
    if (op.transom) {
      bx(op.a, op.b, op.transom - 0.03, op.transom + 0.03, -0.05, 0.05, frame);
      bx(op.a + fw, op.b - fw, op.transom + 0.03, y1 - fw, -0.012, 0.012, 'glass', glassCat);
    }
    bx(op.a, op.a + fw, y0, y1, -d, d, frame);
    bx(op.b - fw, op.b, y0, y1, -d, d, frame);
    bx(op.a, op.b, y1 - fw, y1, -d, d, frame);
    const open = new Set(op.open || []);
    for (let i = 0; i < n; i++) {
      const a = op.a + i * lw, b = a + lw;
      if (!open.has(i)) {
        leafPanel(B, o, a + 0.01, b - 0.01, y0, top - 0.03, 0, frame, true);
      } else {
        // swung 90° outward; hinge at the outer edge of each pair
        const s = op.swing ?? 1;
        const hingeAtA = i < n / 2;
        const hx = hingeAtA ? a : b;
        const along0 = hingeAtA ? hx : hx - 0.05, along1 = hingeAtA ? hx + 0.05 : hx;
        const off0 = s * (t / 2), off1 = s * (t / 2 + lw - 0.02);
        const [x0, x1, z0, z1] = R(along0 + 0.012, along1 - 0.012, Math.min(off0, off1) + 0.01, Math.max(off0, off1) - 0.01);
        // open leaf: glass slab inside a bronze top and bottom rail
        B.box(x0, x1, y0 + 0.13, top - 0.09, z0, z1, 'glass', glassCat);
        const [fx0, fx1, fz0, fz1] = R(along0, along1, Math.min(off0, off1), Math.min(off0, off1) + 0.0001 + Math.abs(off1 - off0));
        B.box(fx0, fx1, top - 0.08, top - 0.03, fz0, fz1, frame);
        B.box(fx0, fx1, y0, y0 + 0.12, fz0, fz1, frame);
      }
    }
    return;
  }

  if (kind === 'slide') {
    const n = op.panels ?? 3;
    const pw = (op.b - op.a) / n;
    bx(op.a, op.a + fw, y0, y1, -d, d, frame);
    bx(op.b - fw, op.b, y0, y1, -d, d, frame);
    bx(op.a, op.b, y1 - fw, y1, -d, d, frame);
    bx(op.a, op.b, y0, y0 + 0.02, -d, d, frame);
    const openIdx = op.openIdx ?? -1;
    for (let i = 0; i < n; i++) {
      let a = op.a + i * pw, b = a + pw + 0.04;
      let track = i % 2 ? 0.04 : -0.04;
      if (i === openIdx) { const shift = (i < n / 2 ? 1 : -1) * pw * 0.92; a += shift; b += shift; track = -track * 2; }
      leafPanel(B, o, a, b, y0 + 0.02, y1 - fw, track, frame, true);
    }
    return;
  }

  if (kind === 'garage') {
    const [x0, x1, z0, z1] = R(op.a, op.b, -0.02 + (op.inset ?? 0), 0.02 + (op.inset ?? 0));
    B.box(x0, x1, y0, y1, z0, z1, op.panel ?? 'teak', { collide: true });
    bx(op.a - 0.06, op.a, y0, y1 + 0.06, -d, d, frame);
    bx(op.b, op.b + 0.06, y0, y1 + 0.06, -d, d, frame);
    bx(op.a, op.b, y1, y1 + 0.06, -d, d, frame);
  }
}

function leafPanel(B, o, a, b, y0, y1, off, frame, collide) {
  const f = 0.045;
  const R = (aa, bb, d0, d1) => rect(o, aa, bb, d0, d1);
  // glass sits 1 cm inside the frame so no glass face lies in a frame face's plane
  let [x0, x1, z0, z1] = R(a + 0.01, b - 0.01, off - 0.01, off + 0.01);
  B.box(x0, x1, y0 + 0.01, y1 - 0.01, z0, z1, 'glass', { cat: 'glass', collide });
  const parts = [[a, a + f, y0, y1], [b - f, b, y0, y1], [a, b, y1 - f, y1], [a, b, y0, y0 + 0.1]];
  for (const [aa, bb, yy0, yy1] of parts) {
    [x0, x1, z0, z1] = R(aa, bb, off - 0.025, off + 0.025);
    B.box(x0, x1, yy0, yy1, z0, z1, frame);
  }
}

// Convenience: guard rail along a polyline of [x, z] points (glass + bronze cap)
export function glassRail(B, pts, y, h = 1.1, opts = {}) {
  const cap = opts.cap ?? 'bronze';
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 1e-3) continue;
    if (Math.abs(az - bz) < 1e-6 || Math.abs(ax - bx) < 1e-6) {
      const along = Math.abs(az - bz) < 1e-6 ? 'x' : 'z';
      const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), z0 = Math.min(az, bz), z1 = Math.max(az, bz);
      if (along === 'x') {
        B.box(x0, x1, y + 0.05, y + h - 0.05, az - 0.01, az + 0.01, 'glass_rail', { cat: 'glass', collide: true });
        B.box(x0, x1, y + h - 0.05, y + h, az - 0.03, az + 0.03, cap);
        B.box(x0, x1, y, y + 0.06, az - 0.03, az + 0.03, cap);
      } else {
        B.box(ax - 0.01, ax + 0.01, y + 0.05, y + h - 0.05, z0, z1, 'glass_rail', { cat: 'glass', collide: true });
        B.box(ax - 0.03, ax + 0.03, y + h - 0.05, y + h, z0, z1, cap);
        B.box(ax - 0.03, ax + 0.03, y, y + 0.06, z0, z1, cap);
      }
    } else {
      // diagonal / curved segment: approximate with rotated pieces
      const ang = Math.atan2(bz - az, bx - ax);
      B.at((ax + bx) / 2, 0, (az + bz) / 2, -ang, () => {
        B.box(-len / 2, len / 2, y + 0.05, y + h - 0.05, -0.01, 0.01, 'glass_rail', { cat: 'glass' });
        B.box(-len / 2 - 0.01, len / 2 + 0.01, y + h - 0.05, y + h, -0.03, 0.03, cap);
      });
      B.collider(Math.min(ax, bx) - 0.02, Math.max(ax, bx) + 0.02, y, y + h, Math.min(az, bz) - 0.02, Math.max(az, bz) + 0.02);
    }
  }
}

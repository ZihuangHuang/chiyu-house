// Procedural furniture & fixtures. Every function builds in LOCAL coordinates:
// origin on the floor at the piece's centre, front facing +Z. Place with B.at(x, y, z, rot, fn).
// Rotation helpers: FACE.S (front to +Z), FACE.N, FACE.E, FACE.W.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const FACE = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };
const F = { cat: 'furn' };
const FC = { cat: 'furn', collide: true };

// --------------------------------------------------------------------------- seating
export function sofa(B, o = {}) {
  const w = o.w ?? 2.4, d = o.d ?? 0.95, m = o.mat ?? 'fabric_sand', seats = o.seats ?? 3;
  B.box(-w / 2 + 0.04, w / 2 - 0.04, 0, 0.06, -d / 2 + 0.06, d / 2 - 0.06, 'bronze_dark', F);
  B.rbox(0, 0.22, 0, w, 0.24, d, 0.04, m, FC);
  const sw = (w - 0.3) / seats;
  for (let i = 0; i < seats; i++) B.rbox(-w / 2 + 0.15 + sw * (i + 0.5), 0.41, 0.06, sw - 0.02, 0.14, d - 0.24, 0.05, m, F);
  B.rbox(0, 0.6, -d / 2 + 0.12, w - 0.06, 0.5, 0.22, 0.06, m, F);
  for (let i = 0; i < seats; i++) B.rbox(-w / 2 + 0.15 + sw * (i + 0.5), 0.66, -d / 2 + 0.3, sw - 0.06, 0.4, 0.16, 0.07, m, F);
  if (o.arms !== false) {
    B.rbox(-w / 2 + 0.08, 0.42, 0, 0.16, 0.36, d, 0.05, m, F);
    B.rbox(w / 2 - 0.08, 0.42, 0, 0.16, 0.36, d, 0.05, m, F);
  }
  if (o.throw) B.rbox(w / 2 - 0.5, 0.49, 0.05, 0.45, 0.03, d - 0.3, 0.01, o.throw, F);
  for (const x of o.pillows ?? [-w / 2 + 0.45, w / 2 - 0.45]) B.rbox(x, 0.66, -d / 2 + 0.42, 0.42, 0.38, 0.13, 0.06, o.pillow ?? 'fabric_rust', F);
}

export function armchair(B, o = {}) {
  const m = o.mat ?? 'fabric_charcoal', w = o.w ?? 0.78, d = o.d ?? 0.82;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.cyl(x * (w / 2 - 0.06), z * (d / 2 - 0.06), 0, 0.16, 0.018, 'bronze', { ...F, seg: 8 });
  B.rbox(0, 0.27, 0, w, 0.22, d, 0.05, m, FC);
  B.rbox(0, 0.42, 0.06, w - 0.2, 0.1, d - 0.2, 0.04, m, F);
  B.rbox(0, 0.62, -d / 2 + 0.1, w, 0.48, 0.18, 0.06, m, F);
  B.rbox(-w / 2 + 0.07, 0.5, 0.02, 0.13, 0.24, d - 0.06, 0.05, m, F);
  B.rbox(w / 2 - 0.07, 0.5, 0.02, 0.13, 0.24, d - 0.06, 0.05, m, F);
}

// Ming-inspired armchair (圈椅) in walnut with a curved crest rail
export function quanyi(B, o = {}) {
  const m = o.mat ?? 'walnut';
  const w = 0.62, d = 0.55;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(x * w / 2 - 0.02, x * w / 2 + 0.02, 0, 0.46, z * d / 2 - 0.02, z * d / 2 + 0.02, m, F);
  B.box(-w / 2, w / 2, 0.42, 0.47, -d / 2, d / 2, m, FC);
  B.rbox(0, 0.49, 0, w - 0.08, 0.04, d - 0.08, 0.015, o.cushion ?? 'fabric_ink', F);
  B.box(-0.12, 0.12, 0.47, 0.95, -d / 2, -d / 2 + 0.025, m, F);
  // crest rail: half torus
  B.at(0, 0.72, 0.02, Math.PI, () => B.torus(0, 0, 0, w / 2, 0.018, m, { ...F, arc: Math.PI, seg: 20 }));
  B.at(0, 0, 0, 0, () => {
    B.box(-w / 2 - 0.01, -w / 2 + 0.02, 0.47, 0.72, 0.0, 0.03, m, F);
    B.box(w / 2 - 0.02, w / 2 + 0.01, 0.47, 0.72, 0.0, 0.03, m, F);
  });
}

export function diningChair(B, o = {}) {
  const m = o.mat ?? 'walnut';
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(x * 0.2 - 0.018, x * 0.2 + 0.018, 0, 0.45, z * 0.2 - 0.018, z * 0.2 + 0.018, m, F);
  B.rbox(0, 0.47, 0, 0.46, 0.05, 0.46, 0.015, o.seat ?? 'leather', F);
  B.rbox(0, 0.72, -0.21, 0.44, 0.34, 0.035, 0.012, m, F);
}

export function stool(B, o = {}) {
  const h = o.h ?? 0.75;
  B.cyl(0, 0, 0, 0.02, 0.18, 'bronze_dark', { ...F, seg: 16 });
  B.cyl(0, 0, 0.02, h - 0.05, 0.025, 'bronze_dark', { ...F, seg: 8 });
  B.cyl(0, 0, h - 0.05, h, 0.19, o.mat ?? 'leather', { ...F, seg: 20 });
  B.torus(0, h * 0.35, 0, 0.16, 0.01, 'bronze_dark', { ...F, seg: 20 });
}

export function bench(B, o = {}) {
  const w = o.w ?? 1.6, d = o.d ?? 0.42, h = o.h ?? 0.45;
  B.box(-w / 2, w / 2, h - 0.06, h, -d / 2, d / 2, o.mat ?? 'walnut', FC);
  B.box(-w / 2 + 0.05, -w / 2 + 0.11, 0, h - 0.06, -d / 2 + 0.03, d / 2 - 0.03, o.leg ?? 'walnut', F);
  B.box(w / 2 - 0.11, w / 2 - 0.05, 0, h - 0.06, -d / 2 + 0.03, d / 2 - 0.03, o.leg ?? 'walnut', F);
  if (o.cushion) B.rbox(0, h + 0.04, 0, w - 0.06, 0.08, d - 0.04, 0.03, o.cushion, F);
}

// --------------------------------------------------------------------------- tables
export function coffeeTable(B, o = {}) {
  const w = o.w ?? 1.2, d = o.d ?? 0.7, h = o.h ?? 0.36;
  B.box(-w / 2, w / 2, h - 0.05, h, -d / 2, d / 2, o.top ?? 'stone_dark', FC);
  B.box(-w / 2 + 0.08, w / 2 - 0.08, 0, h - 0.05, -d / 2 + 0.08, d / 2 - 0.08, o.base ?? 'walnut', F);
  if (o.decor !== false) {
    B.lathe(-w * 0.2, h, 0, [[0, 0], [0.06, 0], [0.08, 0.06], [0.05, 0.2], [0.03, 0.24], [0.035, 0.26], [0, 0.26]], 'celadon', F);
    B.box(w * 0.1, w * 0.1 + 0.28, h, h + 0.05, -0.12, 0.1, 'linen', F);
  }
}

export function roundTable(B, o = {}) {
  const r = o.r ?? 0.3, h = o.h ?? 0.55;
  B.cyl(0, 0, h - 0.035, h, r, o.top ?? 'walnut', { ...FC, seg: 32 });
  B.cyl(0, 0, 0, h - 0.035, o.stem ?? 0.05, o.base ?? 'bronze_dark', { ...F, seg: 12, r2: o.stem ?? 0.05 });
  B.cyl(0, 0, 0, 0.02, r * 0.55, o.base ?? 'bronze_dark', { ...F, seg: 24 });
}

export function rectTable(B, o = {}) {
  const w = o.w ?? 1.8, d = o.d ?? 0.9, h = o.h ?? 0.75, m = o.mat ?? 'walnut', t = o.t ?? 0.05;
  B.box(-w / 2, w / 2, h - t, h, -d / 2, d / 2, o.top ?? m, FC);
  const lx = w / 2 - 0.12, lz = d / 2 - 0.1;
  if (o.slab) {
    B.box(-lx - 0.04, -lx + 0.04, 0, h - t, -lz, lz, m, F);
    B.box(lx - 0.04, lx + 0.04, 0, h - t, -lz, lz, m, F);
  } else {
    for (const [x, z] of [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]]) B.box(x - 0.03, x + 0.03, 0, h - t, z - 0.03, z + 0.03, o.leg ?? m, F);
  }
}

export function diningRound(B, o = {}) {
  const r = o.r ?? 0.9, n = o.chairs ?? 10;
  B.cyl(0, 0, 0.72, 0.76, r, o.top ?? 'walnut', { ...FC, seg: 48 });
  B.cyl(0, 0, 0.76, 0.785, r * 0.55, 'glass', { cat: 'glass', seg: 40 });
  B.cyl(0, 0, 0, 0.72, 0.16, 'walnut', { ...F, seg: 20, r2: 0.12 });
  B.cyl(0, 0, 0, 0.04, 0.45, 'bronze_dark', { ...F, seg: 24 });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const R = r + 0.3;
    B.at(Math.sin(a) * R, 0, Math.cos(a) * R, a + Math.PI, () => diningChair(B, { seat: o.seat ?? 'leather' }));
  }
  // centrepiece
  B.lathe(0, 0.785, 0, [[0, 0], [0.1, 0], [0.12, 0.04], [0.06, 0.18], [0.07, 0.22], [0, 0.22]], 'celadon', F);
}

// --------------------------------------------------------------------------- beds & storage
export function bed(B, o = {}) {
  const w = o.w ?? 1.8, l = o.l ?? 2.1;
  B.box(-w / 2 + 0.1, w / 2 - 0.1, 0, 0.1, -l / 2 + 0.1, l / 2 - 0.1, 'lacquer_black', F);
  B.box(-w / 2 - 0.05, w / 2 + 0.05, 0.1, 0.3, -l / 2, l / 2 + 0.03, o.frame ?? 'walnut', FC);
  B.rbox(0, 0.42, 0.02, w - 0.04, 0.24, l - 0.06, 0.06, 'bedding', F);
  B.rbox(0, 0.555, 0.25, w + 0.02, 0.07, l * 0.62, 0.03, o.duvet ?? 'bedding', F);
  B.rbox(0, 0.6, l / 2 - 0.35, w + 0.06, 0.035, 0.5, 0.015, o.throw ?? 'fabric_sand', F);
  const pw = (w - 0.2) / 2;
  for (const s of [-1, 1]) {
    B.rbox(s * (pw / 2 + 0.04), 0.64, -l / 2 + 0.24, pw, 0.17, 0.32, 0.07, 'bedding', F);
    B.rbox(s * (pw / 2 + 0.04) * 0.9, 0.66, -l / 2 + 0.42, pw * 0.7, 0.15, 0.14, 0.06, o.accent ?? 'fabric_olive', F);
  }
  // upholstered headboard with walnut surround
  const hw = w + (o.headExtra ?? 0.5), hh = o.headH ?? 1.15;
  B.box(-hw / 2, hw / 2, 0, hh, -l / 2 - 0.1, -l / 2 - 0.02, o.frame ?? 'walnut', F);
  const ch = 6;
  for (let i = 0; i < ch; i++) {
    const x = -w / 2 + (w / ch) * (i + 0.5);
    B.rbox(x, 0.45 + (hh - 0.55) / 2, -l / 2 - 0.0, w / ch - 0.02, hh - 0.55, 0.06, 0.025, o.head ?? 'linen', F);
  }
  if (o.bench !== false) B.at(0, 0, l / 2 + 0.33, 0, () => bench(B, { w: w - 0.3, d: 0.4, h: 0.44, cushion: o.benchCushion ?? 'fabric_charcoal', mat: 'walnut' }));
}

export function nightstand(B, o = {}) {
  B.box(-0.26, 0.26, 0.12, 0.5, -0.22, 0.22, o.mat ?? 'walnut', FC);
  B.box(-0.22, 0.22, 0, 0.12, -0.18, 0.18, 'lacquer_black', F);
  B.box(-0.2, 0.2, 0.3, 0.31, 0.215, 0.225, 'brass', F);
  if (o.lamp !== false) tableLamp(B, 0.02, 0.5, -0.02, o.lampScale ?? 1);
}

export function tableLamp(B, x, y, z, s = 1) {
  B.lathe(x, y, z, [[0, 0], [0.07 * s, 0], [0.09 * s, 0.05 * s], [0.06 * s, 0.25 * s], [0.015 * s, 0.3 * s], [0, 0.3 * s]], 'ceramic', F);
  B.cyl(x, z, y + 0.3 * s, y + 0.52 * s, 0.15 * s, 'lampshade', { cat: 'light', seg: 24, r2: 0.12 * s });
}

export function wardrobe(B, o = {}) {
  const w = o.w ?? 2.0, d = o.d ?? 0.6, h = o.h ?? 2.4, m = o.mat ?? 'oak';
  B.box(-w / 2, w / 2, 0, h, -d / 2, d / 2, m, FC);
  const n = Math.max(1, Math.round(w / 0.55));
  const dw = w / n;
  for (let i = 1; i < n; i++) B.box(-w / 2 + i * dw - 0.003, -w / 2 + i * dw + 0.003, 0.05, h - 0.02, d / 2, d / 2 + 0.004, 'lacquer_black', F);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * dw + (i % 2 ? -1 : 1) * (dw / 2 - 0.06);
    B.box(x - 0.008, x + 0.008, 0.9, 1.4, d / 2, d / 2 + 0.025, 'bronze', F);
  }
  B.box(-w / 2, w / 2, 0, 0.06, d / 2 - 0.04, d / 2 + 0.002, 'lacquer_black', F);
}

// Open shelving with books & objects
export function shelving(B, o = {}) {
  const w = o.w ?? 1.6, d = o.d ?? 0.35, h = o.h ?? 2.2, m = o.mat ?? 'walnut', rows = o.rows ?? 5;
  B.box(-w / 2, -w / 2 + 0.03, 0, h, -d / 2, d / 2, m, FC);
  B.box(w / 2 - 0.03, w / 2, 0, h, -d / 2, d / 2, m, F);
  B.box(-w / 2, w / 2, 0, h, -d / 2, -d / 2 + 0.02, m, F);
  const cols = ['fabric_ink', 'fabric_rust', 'linen', 'fabric_olive', 'fabric_sand', 'lacquer_black'];
  let seed = o.seed ?? 3;
  const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i <= rows; i++) {
    const y = (h / rows) * i;
    B.box(-w / 2, w / 2, Math.min(y, h - 0.03), Math.min(y, h - 0.03) + 0.03, -d / 2, d / 2, m, F);
    if (i === rows) continue;
    let x = -w / 2 + 0.06;
    while (x < w / 2 - 0.2) {
      if (r() < 0.25) {
        B.lathe(x + 0.08, y + 0.03, 0, [[0, 0], [0.06, 0], [0.07, 0.1], [0.03, 0.2], [0, 0.2]], r() < 0.5 ? 'celadon' : 'ceramic', F);
        x += 0.22;
      } else {
        const bw = 0.03 + r() * 0.03, bh = 0.2 + r() * 0.12;
        B.box(x, x + bw, y + 0.03, y + 0.03 + bh, -d / 2 + 0.04, d / 2 - 0.06, cols[Math.floor(r() * cols.length)], F);
        x += bw + 0.004;
      }
    }
  }
}

export function tvWall(B, o = {}) {
  const w = o.w ?? 3.2;
  B.box(-w / 2, w / 2, 0.15, 0.55, -0.22, 0.22, o.console ?? 'walnut', FC);
  B.box(-w / 2 + 0.02, w / 2 - 0.02, 0, 0.15, -0.18, 0.18, 'lacquer_black', F);
  const sw = o.screen ?? 1.9;
  B.box(-sw / 2, sw / 2, 0.95, 0.95 + sw * 0.5625, -0.24, -0.2, 'screen', F);
}

export function desk(B, o = {}) {
  const w = o.w ?? 1.4, d = o.d ?? 0.6;
  B.box(-w / 2, w / 2, 0.72, 0.75, -d / 2, d / 2, o.mat ?? 'walnut', FC);
  B.box(-w / 2, -w / 2 + 0.04, 0, 0.72, -d / 2, d / 2, o.mat ?? 'walnut', F);
  B.box(w / 2 - 0.45, w / 2, 0, 0.72, -d / 2, d / 2, o.mat ?? 'walnut', F);
  tableLamp(B, w / 2 - 0.2, 0.75, -0.1, 0.8);
  B.at(-0.2, 0, d / 2 + 0.25, Math.PI, () => diningChair(B, { seat: 'fabric_charcoal' }));
}

// --------------------------------------------------------------------------- kitchen
export function counterRun(B, o = {}) {
  // runs along local X, back against -Z
  const w = o.w ?? 3, d = o.d ?? 0.62, top = o.top ?? 'marble', fr = o.front ?? 'oak';
  B.box(-w / 2, w / 2, 0, 0.1, -d / 2, d / 2 - 0.06, 'lacquer_black', F);
  B.box(-w / 2, w / 2, 0.1, 0.88, -d / 2, d / 2, fr, FC);
  const n = Math.max(1, Math.round(w / 0.6));
  for (let i = 1; i < n; i++) { const x = -w / 2 + (w / n) * i; B.box(x - 0.003, x + 0.003, 0.12, 0.86, d / 2, d / 2 + 0.003, 'lacquer_black', F); }
  B.box(-w / 2 - 0.01, w / 2 + 0.01, 0.88, 0.92, -d / 2, d / 2 + 0.02, top, F);
  if (o.backsplash !== false) B.box(-w / 2, w / 2, 0.92, 1.5, -d / 2, -d / 2 + 0.015, top, F);
  if (o.sink != null) {
    B.box(o.sink - 0.4, o.sink + 0.4, 0.86, 0.925, -0.2, 0.18, 'steel_dark', F);
    B.rod([o.sink, 0.92, -d / 2 + 0.06], [o.sink, 1.25, -d / 2 + 0.06], 0.012, 'brass', F);
    B.rod([o.sink, 1.25, -d / 2 + 0.06], [o.sink, 1.25, -0.05], 0.012, 'brass', F);
  }
  if (o.hob != null) {
    B.box(o.hob - 0.42, o.hob + 0.42, 0.92, 0.93, -0.25, 0.22, 'lacquer_black', F);
    for (const [x, z] of [[-0.2, -0.1], [0.2, -0.1], [-0.2, 0.12], [0.2, 0.12]]) B.torus(o.hob + x, 0.935, z, 0.08, 0.006, 'steel_dark', { ...F, seg: 20 });
  }
  if (o.uppers) {
    B.box(-w / 2, w / 2, 1.5, 2.3, -d / 2, -d / 2 + 0.36, fr, F);
    B.box(-w / 2, w / 2, 1.49, 1.5, -d / 2 + 0.02, -d / 2 + 0.34, 'led_strip', { cat: 'light' });
  }
}

export function island(B, o = {}) {
  const w = o.w ?? 2.2, d = o.d ?? 1.0;
  B.box(-w / 2 + 0.05, w / 2 - 0.05, 0, 0.88, -d / 2 + 0.05, d / 2 - 0.2, o.front ?? 'walnut', FC);
  B.box(-w / 2, w / 2, 0.88, 0.94, -d / 2, d / 2, o.top ?? 'marble_green', F);
  for (let i = 0; i < (o.stools ?? 3); i++) B.at(-w / 2 + (w / (o.stools ?? 3)) * (i + 0.5), 0, d / 2 + 0.35, 0, () => stool(B, { h: 0.66 }));
}

export function tallUnit(B, o = {}) {
  const w = o.w ?? 1.2, d = o.d ?? 0.65, h = o.h ?? 2.4;
  B.box(-w / 2, w / 2, 0, h, -d / 2, d / 2, o.mat ?? 'oak', FC);
  const n = Math.max(1, Math.round(w / 0.6));
  for (let i = 1; i < n; i++) { const x = -w / 2 + (w / n) * i; B.box(x - 0.003, x + 0.003, 0.05, h - 0.02, d / 2, d / 2 + 0.003, 'lacquer_black', F); }
  for (let i = 0; i < n; i++) { const x = -w / 2 + (w / n) * (i + 0.5) + (w / n / 2 - 0.06) * (i % 2 ? -1 : 1); B.box(x - 0.008, x + 0.008, 0.8, 1.6, d / 2, d / 2 + 0.025, 'bronze', F); }
}

// --------------------------------------------------------------------------- bathroom
export function vanity(B, o = {}) {
  const w = o.w ?? 1.2, d = o.d ?? 0.5;
  B.box(-w / 2, w / 2, 0.35, 0.85, -d / 2, d / 2, o.mat ?? 'walnut', FC);
  B.box(-w / 2 - 0.01, w / 2 + 0.01, 0.85, 0.88, -d / 2, d / 2 + 0.01, o.top ?? 'marble', F);
  B.lathe(0, 0.88, 0.02, [[0, 0], [0.2, 0], [0.22, 0.12], [0.205, 0.13], [0.18, 0.02], [0, 0.02]], 'ceramic', F);
  B.rod([0, 0.88, -d / 2 + 0.06], [0, 1.12, -d / 2 + 0.06], 0.012, 'brass', F);
  B.rod([0, 1.12, -d / 2 + 0.06], [0, 1.1, -d / 2 + 0.18], 0.01, 'brass', F);
  if (o.mirror !== false) {
    B.box(-w / 2 + 0.05, w / 2 - 0.05, 1.1, 2.0, -d / 2, -d / 2 + 0.02, 'mirror', F);
    B.box(-w / 2 + 0.03, w / 2 - 0.03, 2.02, 2.05, -d / 2, -d / 2 + 0.06, 'led_strip', { cat: 'light' });
  }
}

export function toilet(B) {
  B.box(-0.2, 0.2, 0, 1.1, -0.24, -0.18, 'marble', F);
  B.rbox(0, 0.36, 0.04, 0.38, 0.32, 0.52, 0.12, 'ceramic', FC);
  B.rbox(0, 0.53, 0.06, 0.38, 0.03, 0.48, 0.012, 'ceramic', F);
  B.box(-0.09, 0.09, 0.95, 0.96, -0.18, -0.17, 'brass', F);
}

export function shower(B, o = {}) {
  // fills a w × d rectangle; glass screen on the +Z side (front)
  const w = o.w ?? 1.0, d = o.d ?? 0.9;
  B.box(-w / 2, w / 2, 0, 0.03, -d / 2, d / 2, 'terrazzo', F);
  B.box(-w / 2, w / 2 - 0.6, 0.03, 2.05, d / 2 - 0.01, d / 2 + 0.01, 'glass', { cat: 'glass', collide: true });
  B.box(-w / 2, w / 2, 2.05, 2.08, d / 2 - 0.015, d / 2 + 0.015, 'bronze', F);
  B.cyl(0, -d / 2 + 0.3, 2.2, 2.22, 0.15, 'brass', { ...F, seg: 24 });
  B.rod([0, 2.22, -d / 2 + 0.3], [0, 2.22, -d / 2 + 0.02], 0.012, 'brass', F);
  B.box(-0.15, 0.15, 1.0, 1.2, -d / 2 + 0.005, -d / 2 + 0.02, 'brass', F);
}

export function bathtub(B, o = {}) {
  const w = o.w ?? 0.85, l = o.l ?? 1.75;
  B.rbox(0, 0.29, 0, w, 0.58, l, 0.3, 'ceramic', FC);
  B.rbox(0, 0.58, 0, w - 0.14, 0.04, l - 0.14, 0.2, 'water', F);
  B.rod([w / 2 + 0.18, 0, -l / 2 + 0.25], [w / 2 + 0.18, 0.95, -l / 2 + 0.25], 0.018, 'brass', F);
  B.rod([w / 2 + 0.18, 0.95, -l / 2 + 0.25], [w / 2 - 0.05, 0.95, -l / 2 + 0.25], 0.014, 'brass', F);
}

export function towelLadder(B) {
  B.rod([-0.25, 0, 0], [-0.25, 1.6, -0.12], 0.012, 'brass', F);
  B.rod([0.25, 0, 0], [0.25, 1.6, -0.12], 0.012, 'brass', F);
  for (let i = 1; i < 5; i++) B.rod([-0.25, i * 0.32, -i * 0.024], [0.25, i * 0.32, -i * 0.024], 0.008, 'brass', F);
  B.box(-0.22, 0.22, 0.9, 1.25, -0.06, -0.04, 'linen', F);
}

// --------------------------------------------------------------------------- lighting
export function floorLamp(B, o = {}) {
  B.cyl(0, 0, 0, 0.03, 0.16, 'bronze_dark', { ...F, seg: 20 });
  B.rod([0, 0, 0], [0, 1.45, 0], 0.012, 'bronze_dark', F);
  B.cyl(0, 0, 1.35, 1.62, 0.22, 'lampshade', { cat: 'light', seg: 28, r2: 0.2 });
}

export function pendant(B, x, y, z, o = {}) {
  const drop = o.drop ?? 0.9;
  B.rod([x, y, z], [x, y - drop, z], 0.004, 'bronze_dark', F);
  if (o.kind === 'globe') B.sphere(x, y - drop - 0.14, z, o.r ?? 0.16, 'lampshade', { cat: 'light', seg: 20 });
  else if (o.kind === 'disc') {
    B.cyl(x, z, y - drop - 0.03, y - drop, o.r ?? 0.35, 'bronze', { ...F, seg: 32 });
    B.cyl(x, z, y - drop - 0.035, y - drop - 0.03, (o.r ?? 0.35) - 0.02, 'light', { cat: 'light', seg: 32 });
  } else {
    B.cyl(x, z, y - drop - 0.3, y - drop, o.r ?? 0.22, 'lampshade', { cat: 'light', seg: 24, r2: (o.r ?? 0.22) * 0.85 });
  }
}

// Large ring chandelier for the double-height hall
export function ringChandelier(B, x, y, z, o = {}) {
  const rings = o.rings ?? [[1.4, 0], [1.0, -0.55], [0.6, -1.0]];
  for (const [r, dy] of rings) {
    B.torus(x, y + dy, z, r, 0.035, 'brass', { cat: 'furn', seg: 64, seg2: 8 });
    B.torus(x, y + dy - 0.04, z, r, 0.02, 'light', { cat: 'light', seg: 64, seg2: 6 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.3;
      B.rod([x + Math.cos(a) * r, y + dy, z + Math.sin(a) * r], [x + Math.cos(a) * r * 0.3, o.top ?? y + 3, z + Math.sin(a) * r * 0.3], 0.003, 'bronze_dark', F);
    }
  }
}

export function downlights(B, x0, x1, z0, z1, y, sp = 1.4) {
  const nx = Math.max(1, Math.round((x1 - x0) / sp)), nz = Math.max(1, Math.round((z1 - z0) / sp));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (j + 0.5) / nz;
    B.cyl(x, z, y - 0.006, y, 0.055, 'light', { cat: 'light', seg: 14 });
  }
}

// --------------------------------------------------------------------------- decor
// Floor finishes are 12 mm boxes on the slab; a rug must sit clearly above them or the two
// surfaces share a plane and flicker (z-fighting) as the camera moves.
export const FINISH = 0.012;
export function rug(B, w, d, mat) {
  // top at 27.5 mm: clear of the finish (12 mm) and of lamp and stool bases (20 / 30 mm)
  const g = new THREE.BoxGeometry(w, 0.0145, d);
  g.translate(0, FINISH + 0.001 + 0.00725, 0);
  B.add(g, mat, { cat: 'furn', uv: 'keep' });
}

export function plant(B, o = {}) {
  const h = o.h ?? 1.6, s = o.s ?? 1;
  B.lathe(0, 0, 0, [[0, 0], [0.2 * s, 0], [0.24 * s, 0.38 * s], [0.22 * s, 0.4 * s], [0, 0.4 * s]], o.pot ?? 'stone_dark', FC);
  B.rod([0, 0.35 * s, 0], [0.04, h * 0.7, 0.02], 0.02, 'bark', F);
  const leaf = o.leaf ?? 'leaf_mid';
  const pts = [[0, h * 0.85, 0, 0.32], [0.18, h * 0.72, 0.08, 0.24], [-0.15, h * 0.68, -0.08, 0.26], [0.05, h * 0.98, -0.1, 0.2], [-0.1, h * 0.6, 0.14, 0.18]];
  for (const [x, y, z, r] of pts) blob(B, x * s, y, z * s, r * s, leaf);
}

export function blob(B, x, y, z, r, mat, opts = {}) {
  // smooth, gently lumpy canopy: shared vertices are displaced with a cheap 3D noise
  let g = new THREE.IcosahedronGeometry(r, opts.detail ?? 2);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  const p = g.attributes.position;
  const sx = Math.sin(x * 12.9 + z * 78.2) * 43758.5;
  const ph = sx - Math.floor(sx);
  const sy = opts.sy ?? 0.8;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i) / r, vy = p.getY(i) / r, vz = p.getZ(i) / r;
    const n = Math.sin(vx * 3.1 + ph * 6) * Math.sin(vy * 2.7 + ph * 4) * Math.sin(vz * 3.3 + ph * 9);
    const k = 0.93 + n * 0.14 + Math.sin((vx + vz) * 7 + ph * 3) * 0.025;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * sy, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  g.translate(x, y, z);
  return B.add(g, mat, { cat: opts.cat ?? 'furn' });
}

export function vase(B, x, y, z, s = 1, mat = 'celadon') {
  B.lathe(x, y, z, [[0, 0], [0.06 * s, 0], [0.11 * s, 0.12 * s], [0.07 * s, 0.3 * s], [0.04 * s, 0.36 * s], [0.05 * s, 0.4 * s], [0, 0.4 * s]], mat, F);
}

export function teaSet(B, x, y, z) {
  B.box(x - 0.3, x + 0.3, y, y + 0.03, z - 0.18, z + 0.18, 'walnut', F);
  B.lathe(x - 0.12, y + 0.03, z, [[0, 0], [0.06, 0], [0.075, 0.05], [0.05, 0.1], [0.02, 0.11], [0, 0.12]], 'lacquer_black', F);
  for (let i = 0; i < 4; i++) B.lathe(x + 0.04 + (i % 2) * 0.1, y + 0.03, z - 0.06 + Math.floor(i / 2) * 0.12, [[0, 0], [0.025, 0], [0.035, 0.045], [0, 0.045]], 'celadon', F);
}

// Long altar table (条案) with everted ends
export function altarTable(B, o = {}) {
  const w = o.w ?? 2.4, d = o.d ?? 0.45, h = o.h ?? 0.92, m = o.mat ?? 'walnut';
  B.box(-w / 2, w / 2, h - 0.06, h, -d / 2, d / 2, m, FC);
  B.box(-w / 2 - 0.08, -w / 2 + 0.06, h - 0.02, h + 0.05, -d / 2, d / 2, m, F);
  B.box(w / 2 - 0.06, w / 2 + 0.08, h - 0.02, h + 0.05, -d / 2, d / 2, m, F);
  for (const sx of [-1, 1]) {
    B.box(sx * (w / 2 - 0.2) - 0.035, sx * (w / 2 - 0.2) + 0.035, 0, h - 0.06, -d / 2 + 0.03, -d / 2 + 0.1, m, F);
    B.box(sx * (w / 2 - 0.2) - 0.035, sx * (w / 2 - 0.2) + 0.035, 0, h - 0.06, d / 2 - 0.1, d / 2 - 0.03, m, F);
    B.box(sx * (w / 2 - 0.2) - 0.02, sx * (w / 2 - 0.2) + 0.02, 0.1, h - 0.15, -d / 2 + 0.06, d / 2 - 0.06, m, F);
  }
  B.box(-w / 2 + 0.2, w / 2 - 0.2, h - 0.16, h - 0.06, d / 2 - 0.04, d / 2 - 0.02, m, F);
}

// --------------------------------------------------------------------------- shrine
export function buddha(B, x, y, z, s = 1) {
  // abstracted seated figure on a lotus base, in gilded bronze
  B.lathe(x, y, z, [[0, 0], [0.42 * s, 0], [0.45 * s, 0.06 * s], [0.38 * s, 0.14 * s], [0.42 * s, 0.2 * s], [0.0, 0.2 * s]], 'gold', F);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    B.sphere(x + Math.cos(a) * 0.38 * s, y + 0.17 * s, z + Math.sin(a) * 0.38 * s, 0.09 * s, 'gold', { ...F, seg: 10, seg2: 6, scale: [1, 0.6, 1.4] });
  }
  B.sphere(x, y + 0.36 * s, z, 0.34 * s, 'gold', { ...F, scale: [1.15, 0.45, 0.8] });
  B.lathe(x, y + 0.38 * s, z, [[0, 0], [0.2 * s, 0], [0.22 * s, 0.2 * s], [0.18 * s, 0.42 * s], [0.1 * s, 0.5 * s], [0, 0.5 * s]], 'gold', F);
  B.sphere(x, y + 0.98 * s, z, 0.13 * s, 'gold', { ...F, seg: 16 });
  B.sphere(x, y + 1.12 * s, z, 0.05 * s, 'gold', { ...F, seg: 10 });
  // halo
  B.at(x, y + 0.95 * s, z - 0.2 * s, 0, () => {
    const g = new THREE.TorusGeometry(0.42 * s, 0.012 * s, 6, 48);
    B.add(g, 'brass', F);
  });
}

export function zafu(B, x, z, mat = 'fabric_ink') {
  B.cyl(x, z, 0, 0.16, 0.21, mat, { ...F, seg: 20 });
  B.rbox(x, 0.03, z, 0.8, 0.06, 0.8, 0.03, 'linen', F);
}

export function lantern(B, x, y, z, h = 0.5) {
  B.box(x - 0.13, x + 0.13, y, y + 0.03, z - 0.13, z + 0.13, 'walnut', F);
  B.box(x - 0.11, x + 0.11, y + 0.03, y + h - 0.03, z - 0.11, z + 0.11, 'lampshade', { cat: 'light' });
  B.box(x - 0.13, x + 0.13, y + h - 0.03, y + h, z - 0.13, z + 0.13, 'walnut', F);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(x + dx * 0.12 - 0.012, x + dx * 0.12 + 0.012, y, y + h, z + dz * 0.12 - 0.012, z + dz * 0.12 + 0.012, 'walnut', F);
}

// --------------------------------------------------------------------------- leisure
export function mahjong(B) {
  rectTable(B, { w: 0.95, d: 0.95, h: 0.78, mat: 'walnut', top: 'fabric_olive' });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    B.at(Math.sin(a) * 0.75, 0, Math.cos(a) * 0.75, a + Math.PI, () => diningChair(B, { seat: 'fabric_charcoal' }));
  }
}

export function billiards(B) {
  B.box(-1.35, 1.35, 0.6, 0.78, -0.75, 0.75, 'walnut', FC);
  B.box(-1.27, 1.27, 0.78, 0.8, -0.67, 0.67, 'fabric_olive', F);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box(sx * 1.1 - 0.1, sx * 1.1 + 0.1, 0, 0.6, sz * 0.55 - 0.1, sz * 0.55 + 0.1, 'walnut', F);
  B.box(-1.35, 1.35, 0.78, 0.84, -0.75, -0.67, 'walnut', F);
  B.box(-1.35, 1.35, 0.78, 0.84, 0.67, 0.75, 'walnut', F);
  B.box(-1.35, -1.27, 0.78, 0.84, -0.67, 0.67, 'walnut', F);
  B.box(1.27, 1.35, 0.78, 0.84, -0.67, 0.67, 'walnut', F);
  const balls = [[0.6, 0], [0.66, 0.035], [0.66, -0.035], [0.72, 0.07], [0.72, 0], [0.72, -0.07], [-0.6, 0.1]];
  balls.forEach(([x, z], i) => B.sphere(x, 0.83, z, 0.028, i === 6 ? 'ceramic' : i % 2 ? 'lacquer_red' : 'fabric_ink', { ...F, seg: 10, seg2: 8 }));
}

export function treadmill(B) {
  B.box(-0.4, 0.4, 0, 0.2, -0.9, 0.9, 'lacquer_black', FC);
  B.box(-0.3, 0.3, 0.2, 0.22, -0.8, 0.8, 'rubber', F);
  B.rod([-0.35, 0.2, -0.8], [-0.35, 1.3, -0.9], 0.025, 'steel_dark', F);
  B.rod([0.35, 0.2, -0.8], [0.35, 1.3, -0.9], 0.025, 'steel_dark', F);
  B.box(-0.38, 0.38, 1.25, 1.45, -1.0, -0.85, 'screen', F);
}

export function weightRack(B) {
  for (const x of [-0.6, 0.6]) for (const z of [-0.5, 0.5]) B.box(x - 0.04, x + 0.04, 0, 2.2, z - 0.04, z + 0.04, 'steel_dark', F);
  B.box(-0.65, 0.65, 2.15, 2.2, -0.55, 0.55, 'steel_dark', FC);
  B.rod([-1.0, 1.4, 0.45], [1.0, 1.4, 0.45], 0.015, 'chrome', F);
  for (const x of [-0.85, 0.85]) B.at(x, 1.4, 0.45, 0, () => { const g = new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24); g.rotateZ(Math.PI / 2); B.add(g, 'lacquer_black', F); });
  B.box(-0.3, 0.3, 0, 0.45, 1.0, 1.4, 'leather_dark', FC);
}

export function dumbbells(B) {
  B.box(-0.9, 0.9, 0, 0.55, -0.2, 0.2, 'steel_dark', FC);
  for (let i = 0; i < 8; i++) {
    const x = -0.8 + i * 0.22;
    for (const y of [0.25, 0.55]) B.at(x, y + 0.06, 0, 0, () => { const g = new THREE.CylinderGeometry(0.05 + i * 0.004, 0.05 + i * 0.004, 0.24, 12); g.rotateX(Math.PI / 2); B.add(g, 'lacquer_black', F); });
  }
}

export function wineWall(B, o = {}) {
  // wall-mounted bronze rack with bottles, w along X, against -Z
  const w = o.w ?? 3, h = o.h ?? 2.3, rows = o.rows ?? 9;
  B.box(-w / 2, w / 2, 0, h, -0.32, -0.3, 'walnut', F);
  const cols = Math.floor(w / 0.11);
  for (let r = 0; r < rows; r++) {
    const y = 0.2 + r * (h - 0.3) / rows;
    B.box(-w / 2, w / 2, y - 0.01, y, -0.3, 0.02, 'bronze_dark', F);
    for (let c = 0; c < cols; c++) {
      if ((r * 7 + c * 3) % 11 === 0) continue;
      const x = -w / 2 + 0.06 + c * 0.11;
      B.at(x, y + 0.045, -0.14, 0, () => { const g = new THREE.CylinderGeometry(0.037, 0.037, 0.3, 8); g.rotateX(Math.PI / 2); B.add(g, (r + c) % 3 ? 'lacquer_black' : 'celadon', F); });
    }
  }
  B.box(-w / 2, w / 2, h - 0.02, h, -0.3, 0.02, 'led_strip', { cat: 'light' });
}

// --------------------------------------------------------------------------- vehicles
export function car(B, o = {}) {
  // stylised sedan, length along local Z (front at +Z)
  const paint = o.paint ?? 'car_paint';
  const L = o.l ?? 4.15, W = 1.8, wb = L * 0.31;
  B.rbox(0, 0.55, 0, W, 0.62, L, 0.22, paint, FC);
  B.rbox(0, 1.05, -0.15, W - 0.22, 0.5, L * 0.5, 0.22, 'glass_blue', { cat: 'glass' });
  B.rbox(0, 1.29, -0.2, W - 0.34, 0.04, L * 0.4, 0.02, paint, F);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    B.at(x * (W / 2 - 0.13), 0.34, z * wb, 0, () => { const g = new THREE.CylinderGeometry(0.34, 0.34, 0.22, 20); g.rotateZ(Math.PI / 2); B.add(g, 'tyre', F); });
    B.at(x * (W / 2 - 0.0), 0.34, z * wb, 0, () => { const g = new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16); g.rotateZ(Math.PI / 2); B.add(g, 'alu', F); });
  }
  B.box(-0.7, 0.7, 0.6, 0.66, L / 2 - 0.01, L / 2 + 0.005, 'light', { cat: 'light' });
  B.box(-0.8, 0.8, 0.7, 0.74, -L / 2 - 0.005, -L / 2 + 0.01, 'lacquer_red', F);
}

// --------------------------------------------------------------------------- landscape
export function tree(B, x, y, z, o = {}) {
  const h = o.h ?? 5, r = o.r ?? 2, kind = o.kind ?? 'round';
  const leaf = o.leaf ?? 'leaf_mid';
  let s = Math.floor(Math.abs(x * 131 + z * 71 + h * 17)) + 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cat = o.cat ?? 'site';
  if (kind === 'pine') {
    // garden pine (罗汉松/黑松 style): leaning trunk with layered cloud pads
    const lean = o.lean ?? 0.6;
    const top = [x + lean, y + h, z + lean * 0.4];
    B.rod([x, y, z], [x + lean * 0.4, y + h * 0.5, z + lean * 0.1], 0.14 * (h / 5), 'bark', { cat, seg: 8 });
    B.rod([x + lean * 0.4, y + h * 0.5, z + lean * 0.1], top, 0.1 * (h / 5), 'bark', { cat, seg: 8 });
    const pads = o.pads ?? 6;
    for (let i = 0; i < pads; i++) {
      const t = 0.35 + (i / pads) * 0.65;
      const a = rnd() * Math.PI * 2;
      const rr = r * (1 - t * 0.55) * (0.7 + rnd() * 0.4);
      const cx = x + lean * t + Math.cos(a) * rr * 0.6, cz = z + lean * 0.4 * t + Math.sin(a) * rr * 0.6, cy = y + h * t;
      B.rod([x + lean * t * 0.9, cy - 0.2, z + lean * 0.4 * t * 0.9], [cx, cy - 0.05, cz], 0.04, 'bark', { cat, seg: 6 });
      blob(B, cx, cy, cz, rr * 0.55, leaf === 'leaf_mid' ? 'pine' : leaf, { cat, sy: 0.32 });
      blob(B, cx + 0.2, cy + 0.08, cz - 0.15, rr * 0.38, 'pine', { cat, sy: 0.35 });
    }
    return;
  }
  if (kind === 'bamboo') {
    const n = o.n ?? 9;
    for (let i = 0; i < n; i++) {
      const bx = x + (rnd() - 0.5) * r, bz = z + (rnd() - 0.5) * r * 0.6;
      const hh = h * (0.75 + rnd() * 0.3);
      const tx = bx + (rnd() - 0.5) * 0.5, tz = bz + (rnd() - 0.5) * 0.5;
      B.rod([bx, y, bz], [tx, y + hh, tz], 0.025, 'bamboo', { cat, seg: 6 });
      for (let k = 0; k < 3; k++) blob(B, tx + (rnd() - 0.5) * 0.5, y + hh * (0.7 + k * 0.12), tz + (rnd() - 0.5) * 0.5, 0.35 + rnd() * 0.2, rnd() < 0.5 ? 'leaf_light' : 'leaf_mid', { cat, sy: 1.3, detail: 0 });
    }
    return;
  }
  // round broadleaf (osmanthus, magnolia, maple)
  const trunkH = h * 0.42;
  B.rod([x, y, z], [x + 0.1, y + trunkH, z], 0.12 * (h / 5), 'bark', { cat, seg: 8 });
  const n = o.clusters ?? 7;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, rr = r * 0.5 * rnd();
    const cy = y + trunkH + (h - trunkH) * (0.3 + rnd() * 0.55);
    const cx = x + Math.cos(a) * rr, cz = z + Math.sin(a) * rr;
    if (i < 3) B.rod([x + 0.1, y + trunkH, z], [cx, cy - 0.3, cz], 0.05, 'bark', { cat, seg: 6 });
    blob(B, cx, cy, cz, r * (0.42 + rnd() * 0.18), i % 3 === 0 ? (o.leaf2 ?? 'leaf_light') : leaf, { cat, sy: 0.8 });
  }
}

export function shrub(B, x, y, z, r = 0.5, mat = 'leaf_dark', cat = 'site') {
  blob(B, x, y + r * 0.7, z, r, mat, { cat, sy: 0.75 });
}

export function boulder(B, x, y, z, r = 0.6, cat = 'site') {
  blob(B, x, y + r * 0.25, z, r, 'boulder', { cat, sy: 0.55, detail: 1 });
}

export function grasses(B, x, y, z, r = 0.4, cat = 'site') {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    B.rod([x, y, z], [x + Math.cos(a) * r, y + 0.55 + (i % 3) * 0.1, z + Math.sin(a) * r], 0.015, 'leaf_light', { cat, seg: 4 });
  }
}

export function bollard(B, x, y, z) {
  B.box(x - 0.07, x + 0.07, y, y + 0.55, z - 0.07, z + 0.07, 'bronze_dark', { cat: 'site' });
  B.box(x - 0.071, x + 0.071, y + 0.42, y + 0.5, z - 0.071, z + 0.071, 'light', { cat: 'light' });
}

export function outdoorLounge(B, o = {}) {
  B.box(-1.1, 1.1, 0, 0.32, -0.45, 0.45, 'teak', FC);
  B.rbox(0, 0.4, 0.05, 2.1, 0.14, 0.8, 0.05, 'linen', F);
  B.rbox(0, 0.62, -0.38, 2.1, 0.4, 0.16, 0.06, 'linen', F);
  if (o.table !== false) B.at(0, 0, 1.1, 0, () => coffeeTable(B, { w: 1.0, d: 0.6, h: 0.34, top: 'teak', base: 'teak', decor: false }));
}

export function planter(B, x0, x1, z0, z1, y, h = 0.5, mat = 'ext_base') {
  B.box(x0, x1, y, y + h, z0, z0 + 0.06, mat, { cat: 'site', collide: true });
  B.box(x0, x1, y, y + h, z1 - 0.06, z1, mat, { cat: 'site', collide: true });
  B.box(x0, x0 + 0.06, y, y + h, z0, z1, mat, { cat: 'site', collide: true });
  B.box(x1 - 0.06, x1, y, y + h, z0, z1, mat, { cat: 'site', collide: true });
  B.box(x0 + 0.06, x1 - 0.06, y, y + h - 0.06, z0 + 0.06, z1 - 0.06, 'soil', { cat: 'site' });
}

// Renovated house — reconstructed from drawings pp.2–4 (半地下室 / 一层 / 车库夹层 / 二层 / 三层 / 屋面层).
// Plan grid (m): X axes 0 · 4.5 · 8.9 · 12.3 (south-west wing steps out to −0.3), Z axes 0 · 3.4 · 6.1 · 12.6.
// Levels (m): B1 −3.20 · garage −1.60 · stair landing −1.50 · 1F ±0.00 · mezzanine +1.50 · 2F +4.50 · 3F +8.00 · roof +11.50.
import * as THREE from 'three';
import { wall, glassRail } from '../core/walls.js';
import { flight, landing } from './stairs.js';
import * as F from './furniture.js';

export const LV = { B1: -3.2, GAR: -1.6, L1: 0, MZ: 1.5, L2: 4.5, L3: 8.0, RF: 11.5, PH: 15.1 };
const GRADE = -1.6;
const FACE = F.FACE;

export function buildProposed(B) {
  B.variant = 'new';
  shells(B);
  belts(B);
  slabs(B);
  stairCore(B);
  basement(B);
  ground(B);
  mezzanine(B);
  second(B);
  third(B);
  roofLevel(B);
  porch(B);
  facadeDetails(B);
  labels(B);
}

// ---------------------------------------------------------------------------- exterior shell
function shellLevel(B, level, y0, y1, bands, ops) {
  B.scope({ level, cat: 'struct' }, () => {
    const sk = (side, extA = 0, extB = 0) => ({ side, t: 0.04, bands, extA, extB });
    wall(B, { axis: 'x', at: 0, a0: -0.1, a1: 12.4, y0, y1, skin: sk(-1), trimA: 0.04, trimB: 0.04, openings: ops.N });
    wall(B, { axis: 'x', at: 12.6, a0: -0.4, a1: 12.4, y0, y1, skin: sk(1), trimA: 0.04, trimB: 0.04, openings: ops.S });
    wall(B, { axis: 'z', at: 12.3, a0: 0.1, a1: 12.5, y0, y1, skin: sk(1, 0.16, 0.16), openings: ops.E });
    wall(B, { axis: 'z', at: 0, a0: 0.1, a1: 6.2, y0, y1, skin: sk(-1, 0.16, -0.16), openings: ops.WN });
    wall(B, { axis: 'x', at: 6.1, a0: -0.36, a1: -0.06, y0, y1, skin: sk(-1, 0.04, -0.04) });
    wall(B, { axis: 'z', at: -0.3, a0: 6.2, a1: 12.5, y0, y1, skin: sk(-1, 0.16, 0.16), openings: ops.WS });
  });
}

const win = (a, b, y0, y1, extra = {}) => ({ a, b, y0, y1, kind: 'window', ...extra });

function shells(B) {
  const base = [[-1.75, 0, 'ext_base']];
  const stone = (a, b) => [[a, b, 'ext_stone']];
  // Half-basement: clerestory windows sit just above grade (−1.60) behind light wells
  shellLevel(B, 'B1', LV.B1, 0, base, {
    N: [win(4.8, 8.5, -1.35, 0, { mull: 4 }), win(9.4, 11.5, -1.35, -0.35, { mull: 2 })],
    S: [win(0.6, 2.7, -1.35, -0.35, { mull: 2 }), win(4.85, 8.4, -1.35, -0.3, { mull: 4 }), win(9.3, 11.4, -1.35, -0.35, { mull: 2 })],
    E: [win(3.8, 5.9, -1.35, -0.35, { mull: 2 }), win(6.7, 8.9, -1.35, -0.35, { mull: 2 }), win(9.7, 11.6, -1.35, -0.35, { mull: 2 })],
    WN: [{ a: 0.4, b: 5.6, y0: GRADE, y1: 0, kind: 'void' }],
    WS: [win(6.3, 7.0, -1.35, -0.5)],
  });
  shellLevel(B, 'L1', 0, LV.L2, stone(0, 4.5), {
    N: [win(0.8, 2.9, 0.1, 1.1, { mull: 2 }), win(0.8, 2.9, 2.3, 4.0, { mull: 2, surround: 0.08 }), win(4.8, 8.5, 0, LV.L2, { mull: 4, transoms: [1.5, 3.0] }), win(9.4, 11.5, 1.05, 2.6, { mull: 2, surround: 0.08 })],
    S: [
      win(0.5, 2.6, 0.45, 2.9, { mull: 2, surround: 0.08 }),
      { a: 4.8, b: 8.5, y0: 0, y1: 4.2, kind: 'glassdoor', leaves: 4, transom: 3.0, open: [1, 2], swing: 1, frame: 'bronze' },
      win(9.4, 11.5, 0.3, 4.2, { mull: 2, transoms: [3.0], surround: 0.08 }),
    ],
    E: [],
    WN: [{ a: 0.4, b: 5.6, y0: 0, y1: 0.85, kind: 'void' }, win(0.75, 2.9, 2.3, 4.0, { mull: 2 }), win(4.95, 5.8, 3.2, 4.0)],
    WS: [win(6.3, 7.0, 1.6, 2.6)],
  });
  shellLevel(B, 'L2', LV.L2, LV.L3, stone(4.5, 8), {
    N: [win(0.8, 2.9, 5.0, 7.4, { mull: 2, surround: 0.08 }), win(4.8, 8.5, LV.L2, LV.L3, { mull: 4, transoms: [6.25] }), win(9.4, 11.5, 5.0, 7.4, { mull: 2, surround: 0.08 })],
    S: [
      win(0.5, 2.6, 5.0, 7.4, { mull: 2, surround: 0.08 }),
      { a: 3.2, b: 4.0, y0: 4.5, y1: 6.9, kind: 'glassdoor', leaves: 1, open: [0], swing: 1, frame: 'bronze' },
      win(4.8, 8.5, 4.6, 7.7, { mull: 4, frame: 'bronze' }),
      win(9.4, 11.5, 4.8, 7.7, { mull: 2, surround: 0.08 }),
    ],
    E: [],
    WN: [win(5.0, 5.6, 5.7, 7.1)],
    WS: [win(6.3, 7.0, 5.7, 7.1)],
  });
  shellLevel(B, 'L3', LV.L3, LV.RF, stone(8, 11.5), {
    N: [win(0.8, 2.9, 8.5, 10.9, { mull: 2, surround: 0.08 }), win(4.8, 8.5, LV.L3, LV.RF, { mull: 4, transoms: [9.75] }), win(9.4, 11.5, 8.5, 10.9, { mull: 2, surround: 0.08 })],
    S: [
      win(0.5, 2.6, 8.5, 10.9, { mull: 2, surround: 0.08 }),
      { a: 3.2, b: 4.0, y0: 8.0, y1: 10.4, kind: 'glassdoor', leaves: 1, open: [0], swing: 1, frame: 'bronze' },
      { a: 4.8, b: 8.5, y0: 8.0, y1: 10.7, kind: 'slide', panels: 3, openIdx: 1, frame: 'bronze' },
      win(9.4, 11.5, 8.5, 10.9, { mull: 2, surround: 0.08 }),
    ],
    E: [win(4.95, 5.6, 9.2, 10.6), win(6.3, 7.0, 9.2, 10.6)],
    WN: [win(4.95, 5.6, 9.2, 10.6)],
    WS: [win(6.3, 7.0, 9.2, 10.6)],
  });

  // Garage: timber sectional door on the west façade (road side), spans grade to +0.85
  B.scope({ level: 'B1', cat: 'struct' }, () => {
    wall(B, { axis: 'z', at: -0.02, a0: 0.4, a1: 5.6, y0: GRADE, y1: 0.85, t: 0.02, openings: [{ a: 0.4, b: 5.6, y0: GRADE, y1: 0.85, kind: 'garage', panel: 'teak', inset: 0.04 }], collide: false });
  });

  // Roof penthouse (佛堂) — timber-clad pavilion
  B.scope({ level: 'RF', cat: 'struct' }, () => {
    const bands = [[LV.RF, LV.PH, 'teak']];
    const sk = (side, extA = 0, extB = 0) => ({ side, t: 0.04, bands, extA, extB });
    const y0 = LV.RF, y1 = LV.PH;
    wall(B, { axis: 'x', at: 0, a0: -0.1, a1: 12.4, y0, y1, skin: sk(-1), trimA: 0.04, trimB: 0.04, openings: [win(0.8, 2.9, 12.1, 14.5, { mull: 2, surround: 0.08 }), win(4.8, 8.5, LV.RF, 14.8, { mull: 4, transoms: [13.25] }), win(9.4, 11.5, 12.1, 14.5, { mull: 2, surround: 0.08 })] });
    wall(B, { axis: 'x', at: 6.2, a0: -0.1, a1: 12.4, y0, y1, skin: sk(1), trimA: 0.04, trimB: 0.04, openings: [
      { a: 0.8, b: 2.9, y0: 11.5, y1: 14.3, kind: 'glassdoor', leaves: 2, transom: 13.9, open: [], frame: 'bronze' },
      { a: 4.8, b: 8.5, y0: 11.5, y1: 14.3, kind: 'slide', panels: 4, openIdx: 1, frame: 'bronze' },
      { a: 9.4, b: 11.5, y0: 11.5, y1: 14.3, kind: 'glassdoor', leaves: 2, transom: 13.9, open: [], frame: 'bronze' },
    ] });
    wall(B, { axis: 'z', at: 12.3, a0: 0.1, a1: 6.1, y0, y1, skin: sk(1, 0.16, 0.16), openings: [win(5.0, 5.9, 12.0, 14.5)] });
    wall(B, { axis: 'z', at: 0, a0: 0.1, a1: 6.1, y0, y1, skin: sk(-1, 0.16, 0.16), openings: [win(5.0, 5.9, 12.0, 14.5)] });
  });
}

// String courses at floor lines + parapet coping, projecting slightly from the façade
function ring(B, y0, y1, p, mat, level, opts = {}) {
  B.scope({ level, cat: 'struct' }, () => {
    const o = 0.1 + p;
    B.box(-0.1 - p, 12.4 + p, y0, y1, -o, -0.1, mat);
    B.box(12.4, 12.4 + p, y0, y1, -o, 12.7 + p, mat);
    if (!opts.noSouth) B.box(-0.4 - p, 12.4 + p, y0, y1, 12.7, 12.7 + p, mat);
    B.box(-0.1 - p, -0.1, y0, y1, -o, 6.0, mat);
    B.box(-0.4 - p, -0.1, y0, y1, 6.0 - p, 6.0, mat);
    B.box(-0.4 - p, -0.4, y0, y1, 6.0 - p, 12.7 + p, mat);
  });
}
function belts(B) {
  ring(B, -0.06, 0.06, 0.03, 'bronze_dark', 'L1');
  ring(B, 4.3, 4.55, 0.04, 'ext_stone', 'L2');
  ring(B, 7.8, 8.05, 0.04, 'ext_stone', 'L3');
}

// ---------------------------------------------------------------------------- slabs & floor finishes
function fin(B, x0, x1, z0, z1, y, mat) { B.box(x0, x1, y, y + 0.012, z0, z1, mat, { cat: 'finish' }); }

function slabs(B) {
  // B1 base slab and the solid ground under the garage (garage floor at −1.60)
  B.scope({ level: 'B1', cat: 'struct' }, () => {
    B.slab(4.5, 12.3, 0, 6.1, LV.B1, 0.3, 'concrete');
    B.slab(-0.3, 12.3, 6.1, 12.6, LV.B1, 0.3, 'concrete');
    B.box(0.1, 4.4, LV.B1 - 0.3, GRADE, 0.1, 5.9, 'concrete');
    B.walkFlat(0.1, 4.4, 0.1, 5.9, GRADE);
  });
  B.scope({ level: 'L1', cat: 'struct' }, () => {
    B.slab(8.9, 12.3, 0, 6.1, 0, 0.3, 'ceiling');
    B.slab(4.5, 8.9, 3.4, 6.1, 0, 0.3, 'ceiling');
    B.slab(-0.3, 12.3, 6.1, 12.6, 0, 0.3, 'ceiling');
  });
  B.scope({ level: 'MZ', cat: 'struct' }, () => B.slab(0, 4.5, 0, 6.0, LV.MZ, 0.15, 'ceiling'));
  // door thresholds from the stair landings into the mezzanine and the garage (through the 200 mm wall)
  B.walkFlat(4.4, 4.65, 0.3, 1.1, LV.MZ);
  B.walkFlat(4.35, 4.65, 0.3, 1.1, LV.GAR);
  B.scope({ level: 'L2', cat: 'struct' }, () => {
    B.slab(0, 4.5, 0, 6.1, LV.L2, 0.25, 'ceiling');
    B.slab(-0.3, 4.5, 6.1, 12.6, LV.L2, 0.25, 'ceiling');
    B.slab(4.5, 8.9, 3.4, 6.05, LV.L2, 0.25, 'ceiling');
    B.slab(8.9, 12.3, 0, 6.05, LV.L2, 0.25, 'ceiling');
    // gallery bump over the double-height hall, with a rounded corner (as drawn)
    const sh = [[4.5, 6.05], [8.9, 6.05], [8.9, 6.5]];
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; sh.push([8.5 + Math.cos(a) * 0.4, 6.5 + Math.sin(a) * 0.4]); }
    sh.push([4.5, 6.9]);
    B.prism(sh, LV.L2 - 0.25, LV.L2, 'ceiling');
    B.walkFlat(4.5, 8.5, 6.05, 6.9, LV.L2);
    B.walkFlat(8.5, 8.9, 6.05, 6.5, LV.L2);
  });
  B.scope({ level: 'L3', cat: 'struct' }, () => {
    B.slab(0, 4.5, 0, 6.1, LV.L3, 0.25, 'ceiling');
    B.slab(-0.3, 4.5, 6.1, 12.6, LV.L3, 0.25, 'ceiling');
    B.slab(4.5, 8.9, 3.4, 12.6, LV.L3, 0.25, 'ceiling');
    B.slab(8.9, 12.3, 0, 12.6, LV.L3, 0.25, 'ceiling');
  });
  B.scope({ level: 'RF', cat: 'struct' }, () => {
    B.slab(0, 4.5, 0, 6.1, LV.RF, 0.25, 'ceiling');
    B.slab(-0.3, 4.5, 6.1, 12.6, LV.RF, 0.25, 'ceiling');
    B.slab(4.5, 8.9, 3.4, 12.6, LV.RF, 0.25, 'ceiling');
    B.slab(8.9, 12.3, 0, 12.6, LV.RF, 0.25, 'ceiling');
  });
  // Balconies (2F, 3F) and the roof over the 3F balcony: stone fascia, teak soffit, glass rail
  for (const [lvl, top] of [['L2', LV.L2], ['L3', LV.L3], ['RF', LV.RF]]) {
    B.scope({ level: lvl, cat: 'struct' }, () => {
      B.slab(3.05, 9.0, 12.6, 14.8, top, 0.22, 'ceiling');
      B.box(3.0, 9.05, top - 0.3, top + 0.045, 14.8, 14.86, 'ext_stone');
      B.box(3.0, 3.05, top - 0.3, top + 0.045, 12.7, 14.86, 'ext_stone');
      B.box(9.0, 9.05, top - 0.3, top + 0.045, 12.7, 14.86, 'ext_stone');
      B.box(3.05, 9.0, top - 0.25, top - 0.22, 12.7, 14.8, 'teak', { cat: 'finish' });
      F.downlights(B, 3.3, 8.8, 13.0, 14.6, top - 0.25, 1.5);
      if (lvl !== 'RF') {
        fin(B, 3.05, 9.0, 12.7, 14.8, top, 'deck');
        glassRail(B, [[3.08, 12.72], [3.08, 14.78], [8.97, 14.78], [8.97, 12.72]], top, 1.1);
      }
    });
  }
}

// ---------------------------------------------------------------------------- stair & lift core
function stairCore(B) {
  const X0 = 4.6, XW = 5.7, XE = 7.8, X1 = 8.75, ZN = 1.15, ZS = 3.4;
  const rw = [X0 + 0.06], re = [X1 - 0.06];
  B.scope({ level: 'B1', cat: 'struct' }, () => {
    flight(B, { x0: X0, x1: XW, z0: ZN, z1: 3.85, dir: '-z', y0: LV.B1, y1: -1.5, n: 10, rails: rw });
    landing(B, X0, X1, 0.1, ZN, -1.5);
    flight(B, { x0: XE, x1: X1, z0: ZN, z1: ZS, dir: '+z', y0: -1.5, y1: 0, n: 9, rails: re });
  });
  const upper = (lvl, y0, y1) => {
    const n = y1 - y0 > 4 ? 9 : 7;
    const third = (y1 - y0) / 3;
    B.scope({ level: lvl, cat: 'struct' }, () => {
      flight(B, { x0: X0, x1: XW, z0: ZN, z1: ZS, dir: '-z', y0, y1: y0 + third, n, rails: rw });
      landing(B, X0, XW, 0.1, ZN, y0 + third);
      flight(B, { x0: XW, x1: XE, z0: 0.1, z1: ZN, dir: '+x', y0: y0 + third, y1: y0 + 2 * third, n, rails: [0.16] });
      landing(B, XE, X1, 0.1, ZN, y0 + 2 * third);
      flight(B, { x0: XE, x1: X1, z0: ZN, z1: ZS, dir: '+z', y0: y0 + 2 * third, y1, n, rails: re });
    });
  };
  upper('L1', 0, LV.L2);
  upper('L2', LV.L2, LV.L3);
  upper('L3', LV.L3, LV.RF);

  // Lift shaft clad in walnut, bronze doors at each stop
  const shaft = (lvl, y0, y1, stop) => B.scope({ level: lvl, cat: 'struct' }, () => {
    B.box(5.75, 5.95, y0, y1, 1.2, 3.4, 'walnut', { collide: true });
    B.box(7.55, 7.75, y0, y1, 1.2, 3.4, 'walnut', { collide: true });
    B.box(5.95, 7.55, y0, y1, 1.2, 1.4, 'walnut', { collide: true });
    B.box(5.95, 7.55, y0, y1, 3.2, 3.4, 'walnut', { collide: true });
    if (stop != null) {
      B.box(6.33, 7.17, stop, stop + 2.15, 3.4, 3.425, 'bronze');
      B.box(6.748, 6.752, stop, stop + 2.15, 3.425, 3.43, 'lacquer_black');
      B.box(7.3, 7.38, stop + 1.0, stop + 1.25, 3.4, 3.42, 'brass');
    }
  });
  shaft('B1', LV.B1, 0, LV.B1);
  shaft('L1', 0, LV.L2, 0);
  shaft('L2', LV.L2, LV.L3, LV.L2);
  shaft('L3', LV.L3, LV.RF, LV.L3);
  shaft('RF', LV.RF, LV.PH + 0.6, LV.RF);
}

// ---------------------------------------------------------------------------- helpers
const door = (a, b, y0, extra = {}) => ({ a, b, y0, y1: y0 + 2.15, kind: 'door', ...extra });
function pw(B, axis, at, a0, a1, y0, y1, openings = [], t = 0.12, core = 'plaster') {
  wall(B, { axis, at, a0, a1, y0, y1, t, core, openings });
}
function lightsIn(B, x0, x1, z0, z1, ceil, sp) { F.downlights(B, x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3, ceil, sp); }

// ---------------------------------------------------------------------------- B1 half-basement
function basement(B) {
  const y0 = LV.B1, c = -0.3;
  B.scope({ level: 'B1', cat: 'struct' }, () => {
    pw(B, 'z', 4.5, 0.1, 6.1, y0, 0, [door(0.3, 1.1, -1.5, { y1: 0.6, swing: 1, casing: 'bronze_dark' })], 0.2);
    pw(B, 'x', 6.0, 0.1, 4.4, y0, 0, [], 0.2);
    pw(B, 'z', 8.85, 0.1, 3.4, y0, c, [], 0.2);
    pw(B, 'x', 3.4, 7.75, 8.8, y0, c, [door(7.85, 8.65, y0, { swing: -1 })], 0.1);
    pw(B, 'x', 3.4, 8.95, 12.2, y0, c, [door(9.05, 9.95, y0, { swing: -1, leafMat: 'walnut' })], 0.15);
    pw(B, 'z', 2.75, 6.1, 8.0, y0, c, [door(7.0, 7.85, y0, { swing: -1 })]);
    pw(B, 'x', 8.0, -0.2, 4.4, y0, c, [door(3.6, 4.4, y0, { swing: 1, leafMat: 'walnut' })], 0.15);
    pw(B, 'z', 4.5, 8.0, 12.5, y0, c, [], 0.2, 'acoustic');
  });
  B.scope({ level: 'B1', cat: 'finish' }, () => {
    fin(B, 8.9, 12.2, 3.5, 12.5, y0, 'rubber');
    fin(B, 4.6, 8.9, 3.5, 12.5, y0, 'oak_floor');
    fin(B, 2.8, 4.4, 6.1, 8.0, y0, 'oak_floor');
    fin(B, -0.2, 4.4, 8.05, 12.5, y0, 'carpet');
    fin(B, -0.2, 2.7, 6.1, 7.95, y0, 'terrazzo');
    fin(B, 8.95, 12.2, 0.1, 3.35, y0, 'stone_floor');
    fin(B, 0.1, 4.4, 0.1, 5.9, GRADE, 'concrete');
    // KTV: acoustic walls and LED cove
    B.box(-0.2, -0.17, y0, c, 8.1, 12.45, 'acoustic');
    B.box(-0.2, 4.4, y0, c, 12.47, 12.5, 'acoustic');
    for (const [x0, x1, z0, z1] of [[-0.15, 4.35, 8.12, 8.2], [-0.15, 4.35, 12.37, 12.45], [-0.15, -0.07, 8.2, 12.37], [4.27, 4.35, 8.2, 12.37]]) {
      B.box(x0, x1, c - 0.12, c - 0.1, z0, z1, 'led_strip', { cat: 'light' });
    }
    B.box(8.95, 12.2, y0, c, 0.1, 0.13, 'walnut');
    B.box(11.95, 12.2, y0, -1.45, 3.5, 12.5, 'mirror');
  });
  B.scope({ level: 'B1', cat: 'furn' }, () => {
    // Garage: two cars, tool wall (a 55 cm walkway along the north wall from the stair door)
    B.at(2.28, GRADE, 1.7, FACE.W, () => F.car(B, { paint: 'car_paint' }));
    B.at(2.28, GRADE, 4.6, FACE.W, () => F.car(B, { paint: 'car_paint2' }));
    B.box(0.15, 4.3, GRADE, GRADE + 2.2, 5.75, 5.9, 'oak');
    // Gym (east, along the mirror wall)
    B.at(11.3, y0, 4.9, FACE.N, () => F.treadmill(B));
    B.at(11.3, y0, 7.0, FACE.W, () => F.weightRack(B));
    B.at(11.75, y0, 9.4, FACE.W, () => F.dumbbells(B));
    B.at(10.0, y0, 11.3, 0, () => F.rug(B, 2.2, 1.6, 'rug_grey'));
    // Entertainment: billiards & lounge
    B.at(6.8, y0, 7.2, FACE.E, () => F.billiards(B));
    B.at(6.6, y0, 10.6, 0, () => F.rug(B, 3.4, 2.6, 'rug_warm'));
    B.at(6.6, y0, 11.75, FACE.N, () => F.sofa(B, { w: 2.6, mat: 'fabric_charcoal' }));
    B.at(6.6, y0, 10.4, 0, () => F.coffeeTable(B, { w: 1.2, d: 0.7 }));
    B.at(5.2, y0, 10.3, FACE.E, () => F.armchair(B, { mat: 'leather' }));
    B.at(8.15, y0, 5.6, FACE.S, () => F.shelving(B, { w: 1.2, h: 2.4, d: 0.4 }));
    // KTV room
    B.at(2.1, y0, 10.4, 0, () => F.rug(B, 3.2, 2.8, 'rug_grey'));
    B.at(2.1, y0, 12.0, FACE.N, () => F.sofa(B, { w: 3.0, mat: 'leather_dark', pillow: 'fabric_rust' }));
    B.at(0.45, y0, 10.3, FACE.E, () => F.sofa(B, { w: 1.9, mat: 'leather_dark', seats: 2, pillow: 'fabric_rust' }));
    B.at(2.1, y0, 10.6, 0, () => F.coffeeTable(B, { w: 1.4, d: 0.8, top: 'marble_green' }));
    B.at(2.1, y0, 8.25, 0, () => F.tvWall(B, { w: 3.4, screen: 2.6 }));
    // Wine cellar
    B.at(10.6, y0, 0.45, 0, () => F.wineWall(B, { w: 3.2, h: 2.6 }));
    B.at(11.88, y0, 1.85, FACE.W, () => F.wineWall(B, { w: 2.6, h: 2.6, rows: 9 }));
    B.at(10.2, y0, 2.2, 0, () => F.rectTable(B, { w: 1.2, d: 0.7, h: 1.0, mat: 'walnut', top: 'stone_dark' }));
    B.at(9.6, y0, 2.2, FACE.E, () => F.stool(B, { h: 0.72 }));
    // Basement WC
    B.at(0.42, y0, 6.42, FACE.S, () => F.toilet(B));
    B.at(2.2, y0, 6.38, FACE.S, () => F.vanity(B, { w: 0.9 }));
    // storage shelving
    B.at(8.3, y0, 2.3, FACE.W, () => F.shelving(B, { w: 1.8, h: 1.6, d: 0.4, rows: 3 }));
  });
  B.scope({ level: 'B1', cat: 'light' }, () => {
    lightsIn(B, 8.9, 12.2, 3.5, 12.5, c, 1.6);
    lightsIn(B, 4.6, 8.9, 3.5, 12.5, c, 1.6);
    lightsIn(B, -0.2, 4.4, 8.05, 12.5, c, 1.4);
    lightsIn(B, 8.95, 12.2, 0.1, 3.35, c, 1.2);
    lightsIn(B, 0.1, 4.4, 0.1, 5.9, 1.35, 1.8);
    F.pendant(B, 6.8, c, 6.75, { kind: 'disc', r: 0.25, drop: 1.0 });
    F.pendant(B, 6.8, c, 7.65, { kind: 'disc', r: 0.25, drop: 1.0 });
  });
  B.lamp('B1', 9.0, -1.0, 8.0, 0.8); B.lamp('B1', 2.1, -1.0, 10.3, 0.6); B.lamp('B1', 10.6, -1.0, 1.7, 0.4);
}

// ---------------------------------------------------------------------------- 1F
function ground(B) {
  const c = 4.25;
  B.scope({ level: 'L1', cat: 'struct' }, () => {
    pw(B, 'z', 4.5, 0.1, 6.5, 0, c, [{ a: 0.3, b: 1.1, y0: 0, y1: 0.6, kind: 'void' }, door(0.3, 1.1, LV.MZ, { swing: -1, casing: 'bronze_dark' })], 0.2);
    pw(B, 'x', 6.0, 0.1, 4.4, 0, c, [], 0.2);
    pw(B, 'z', 8.85, 0.1, 3.4, 0, c, [], 0.2);
    pw(B, 'x', 3.4, 8.95, 12.2, 0, c, [{ a: 8.95, b: 11.5, y0: 0, y1: 2.6, kind: 'slide', panels: 3, openIdx: 1, frame: 'bronze' }]);
    // elder's suite & guest WC
    pw(B, 'z', 1.45, 6.1, 8.6, 0, c);
    pw(B, 'x', 8.6, -0.2, 1.5, 0, c, [door(0.7, 1.4, 0, { swing: -1 })]);
    pw(B, 'z', 3.0, 6.1, 7.7, 0, c, [door(6.9, 7.6, 0, { swing: -1 })]);
    pw(B, 'x', 7.7, 1.5, 4.15, 0, c, [door(3.1, 4.0, 0, { swing: 1 })]);
    pw(B, 'z', 4.15, 7.7, 12.5, 0, c);
    // main-hall screen (中堂): two stone piers, walnut panel with ink-wash painting, lintel
    B.box(5.5, 5.65, 0, 3.6, 5.4, 6.6, 'ext_stone', { collide: true });
    B.box(7.0, 7.15, 0, 3.6, 5.4, 6.6, 'ext_stone', { collide: true });
    B.box(5.65, 7.0, 0, 3.6, 5.95, 6.1, 'walnut', { collide: true });
    B.box(5.42, 7.23, 3.6, 3.74, 5.36, 6.64, 'walnut');
  });
  B.scope({ level: 'L1', cat: 'finish' }, () => {
    fin(B, 4.6, 12.2, 3.4, 12.5, 0, 'stone_floor');
    fin(B, 8.95, 12.2, 0.1, 3.35, 0, 'stone_floor');
    fin(B, 3.05, 4.15, 6.1, 7.7, 0, 'stone_floor');
    fin(B, -0.2, 4.1, 8.6, 12.5, 0, 'oak_floor');
    fin(B, 1.5, 4.1, 7.75, 8.6, 0, 'oak_floor');
    fin(B, -0.2, 1.4, 6.1, 8.55, 0, 'terrazzo');
    fin(B, 1.5, 2.95, 6.1, 7.65, 0, 'terrazzo');
    // painting on the screen
    const g = new THREE.BoxGeometry(1.15, 2.3, 0.012); g.translate(6.325, 2.1, 6.106);
    B.add(g, 'painting', { cat: 'finish' });
    // bathroom marble feature walls
    B.box(-0.2, 1.4, 0, 2.4, 6.1, 6.12, 'marble');
    B.box(1.5, 2.95, 0, 2.4, 6.1, 6.12, 'marble');
    B.box(3.05, 4.15, 0.9, 2.4, 6.1, 6.12, 'marble');
    // kitchen splash / tall stone wall behind the living-room TV
    B.box(11.92, 12.2, 0, 4.25, 7.9, 11.6, 'ext_stone');
    // walnut lattice screen rising through the double-height hall (west wall of 堂屋)
    for (let z = 6.66; z < 12.45; z += 0.12) {
      const y0 = z < 7.72 ? 2.4 : 2.75;
      B.box(4.61, 4.65, y0, 7.7, z, z + 0.045, 'walnut');
    }
    // display cabinetry under the lattice, with a stone-lined niche
    B.box(4.2, 4.58, 0, 2.75, 7.75, 9.4, 'walnut', { collide: true });
    B.box(4.2, 4.58, 0, 2.75, 11.3, 12.48, 'walnut', { collide: true });
    B.box(4.2, 4.25, 0.02, 2.73, 9.4, 11.3, 'stone_dark');
    B.box(4.2, 4.58, 0, 0.45, 9.4, 11.3, 'walnut');
    B.box(4.2, 4.58, 2.55, 2.75, 9.4, 11.3, 'walnut');
    for (const z of [8.2, 8.95, 11.7]) B.box(4.58, 4.6, 0.2, 2.6, z - 0.002, z + 0.002, 'lacquer_black');
  });
  B.scope({ level: 'L1', cat: 'furn' }, () => {
    // 堂屋 — formal reception, re-read for today: paired armchairs facing across a long stone table
    B.at(6.45, 0, 9.5, 0, () => F.rug(B, 3.0, 5.0, 'rug_hall'));
    B.at(6.45, 0, 9.5, FACE.E, () => F.coffeeTable(B, { w: 2.0, d: 0.9, h: 0.4, top: 'stone_dark', base: 'walnut' }));
    for (const z of [8.3, 9.5, 10.7]) {
      B.at(5.3, 0, z, FACE.E, () => F.quanyi(B));
      B.at(7.6, 0, z, FACE.W, () => F.quanyi(B));
    }
    for (const z of [8.9, 10.1]) {
      B.at(5.3, 0, z, 0, () => F.roundTable(B, { r: 0.2, h: 0.5 }));
      B.at(7.6, 0, z, 0, () => F.roundTable(B, { r: 0.2, h: 0.5 }));
    }
    B.at(6.325, 0, 6.4, 0, () => F.altarTable(B, { w: 1.3, d: 0.4, h: 0.92 }));
    F.vase(B, 5.85, 0.97, 6.4, 0.9); F.vase(B, 6.8, 0.97, 6.4, 0.9, 'ceramic');
    B.lathe(6.325, 0.97, 6.4, [[0, 0], [0.12, 0], [0.13, 0.08], [0.1, 0.14], [0, 0.14]], 'bronze', {});
    B.cyl(6.1, 6.4, 0.97, 1.2, 0.025, 'candle', { cat: 'light', seg: 10 });
    B.cyl(6.55, 6.4, 0.97, 1.2, 0.025, 'candle', { cat: 'light', seg: 10 });
    B.at(6.325, 0, 5.62, FACE.N, () => F.rectTable(B, { w: 1.25, d: 0.38, h: 0.8, mat: 'walnut', slab: true }));
    F.vase(B, 6.325, 0.8, 5.62, 0.7, 'lacquer_black');
    B.at(4.95, 0, 12.0, 0, () => F.plant(B, { h: 2.4, s: 1.3 }));
    B.at(8.1, 0, 12.05, 0, () => F.plant(B, { h: 2.1, s: 1.1, leaf: 'leaf_dark' }));
    // 客厅 — living room facing a stone feature wall
    B.at(10.5, 0, 9.75, 0, () => F.rug(B, 3.0, 4.1, 'rug_grey'));
    B.at(8.9, 0, 9.75, FACE.E, () => F.sofa(B, { w: 2.9, d: 1.0, mat: 'fabric_sand', pillow: 'fabric_rust', throw: 'fabric_charcoal' }));
    B.at(10.75, 0, 9.2, 0, () => F.coffeeTable(B, { w: 1.1, d: 0.95, h: 0.38, top: 'ext_stone', base: 'walnut' }));
    B.at(10.75, 0, 10.3, 0, () => F.coffeeTable(B, { w: 1.1, d: 0.95, h: 0.32, top: 'walnut', base: 'walnut', decor: false }));
    B.at(10.7, 0, 7.75, FACE.S, () => F.armchair(B, { mat: 'fabric_charcoal' }));
    B.at(10.7, 0, 11.8, FACE.N, () => F.armchair(B, { mat: 'fabric_charcoal' }));
    B.at(9.15, 0, 7.85, 0, () => F.roundTable(B, { r: 0.25, h: 0.5, top: 'stone_dark' }));
    B.at(9.15, 0, 11.8, 0, () => F.roundTable(B, { r: 0.25, h: 0.5, top: 'stone_dark' }));
    F.tableLamp(B, 9.15, 0.5, 11.8, 1.1);
    B.at(11.85, 0, 9.75, FACE.W, () => F.tvWall(B, { w: 3.0, screen: 2.1 }));
    B.at(8.2, 0, 9.75, FACE.W, () => F.rectTable(B, { w: 2.2, d: 0.38, h: 0.75, mat: 'walnut', slab: true }));
    B.at(11.6, 0, 12.05, 0, () => F.floorLamp(B));
    // 餐厅 — round table for ten (family gatherings)
    B.at(10.6, 0, 5.2, 0, () => F.diningRound(B, { r: 0.9, chairs: 10 }));
    // 厨房 — kitchen behind a glass sliding screen
    B.at(10.6, 0, 0.42, FACE.S, () => F.counterRun(B, { w: 3.2, d: 0.62, sink: -0.5, uppers: false, top: 'marble' }));
    B.at(11.88, 0, 2.05, FACE.W, () => F.counterRun(B, { w: 2.4, d: 0.62, hob: 0, top: 'marble' }));
    B.box(11.7, 12.2, 2.6, 4.25, 1.55, 2.55, 'oak');
    B.at(9.3, 0, 2.25, FACE.E, () => F.tallUnit(B, { w: 2.0, d: 0.62, h: 2.5 }));
    B.at(10.55, 0, 2.0, 0, () => F.island(B, { w: 1.7, d: 0.9, stools: 2 }));
    // elder's bedroom
    B.at(0.97, 0, 10.9, FACE.E, () => F.bed(B, { w: 1.8, l: 2.0, bench: false, accent: 'fabric_olive' }));
    B.at(0.07, 0, 9.67, FACE.E, () => F.nightstand(B));
    B.at(0.07, 0, 12.13, FACE.E, () => F.nightstand(B));
    B.at(3.82, 0, 10.9, FACE.W, () => F.tvWall(B, { w: 1.8, screen: 1.3 }));
    B.at(3.2, 0, 12.0, -2.4, () => F.armchair(B, { mat: 'linen' }));
    B.at(2.75, 0, 8.55, FACE.W, () => F.wardrobe(B, { w: 1.5, d: 0.6, h: 2.4 }));
    B.box(-0.2, 1.45, 2.15, 2.6, 8.68, 9.28, 'oak');
    // en-suite and guest WC
    B.at(0.6, 0, 6.58, FACE.S, () => F.shower(B, { w: 1.55, d: 0.85 }));
    B.at(0.1, 0, 7.45, FACE.E, () => F.toilet(B));
    B.at(0.05, 0, 8.15, FACE.E, () => F.vanity(B, { w: 0.75 }));
    B.at(2.05, 0, 6.38, FACE.S, () => F.toilet(B));
    B.at(3.55, 0, 6.38, FACE.S, () => F.vanity(B, { w: 0.9 }));
    // stair-hall console
    B.at(6.1, 0, 3.95, FACE.N, () => F.plant(B, { h: 1.2, s: 0.8, leaf: 'leaf_light' }));
  });
  B.scope({ level: 'L1', cat: 'light' }, () => {
    F.ringChandelier(B, 6.45, 6.2, 9.5, { rings: [[1.5, 0], [1.05, -0.5], [0.6, -0.95]], top: 7.75 });
    F.pendant(B, 10.6, c, 5.2, { kind: 'disc', r: 0.65, drop: 2.2 });
    lightsIn(B, 8.95, 12.2, 0.1, 3.35, c, 1.1);
    lightsIn(B, -0.2, 4.1, 8.6, 12.5, c, 1.3);
    lightsIn(B, 4.6, 8.85, 3.4, 5.3, c, 1.4);
    F.downlights(B, 0.2, 1.3, 6.4, 8.3, c, 1);
    F.downlights(B, 1.7, 2.8, 6.3, 7.5, c, 1);
    F.downlights(B, 9.2, 11.8, 7.5, 12.2, 7.75, 1.6);
  });
  B.lamp('L1', 6.45, 5.2, 9.5, 1.4, { tag: 'hall' }); B.lamp('L1', 10.6, 2.8, 9.6, 0.9, { tag: 'living' });
  B.lamp('L1', 10.6, 2.6, 5.2, 0.8); B.lamp('L1', 10.6, 2.8, 1.8, 0.6); B.lamp('L1', 2.0, 2.6, 10.8, 0.6); B.lamp('L1', 6.6, 3.0, 4.6, 0.5);
}

// ---------------------------------------------------------------------------- mezzanine (+1.5) over the garage
function mezzanine(B) {
  const y0 = LV.MZ, c = 4.25;
  B.scope({ level: 'MZ', cat: 'struct' }, () => {
    pw(B, 'x', 4.15, 0.1, 2.8, y0, c, [], 0.1);
    pw(B, 'z', 2.0, 4.2, 5.9, y0, c, [door(4.4, 5.1, y0, { swing: -1, y1: y0 + 2.1 })], 0.1);
  });
  B.scope({ level: 'MZ', cat: 'finish' }, () => {
    fin(B, 0.1, 4.4, 0.1, 4.1, y0, 'oak_floor');
    fin(B, 2.05, 4.4, 4.1, 5.9, y0, 'oak_floor');
    fin(B, 0.1, 1.95, 4.2, 5.9, y0, 'terrazzo');
  });
  B.scope({ level: 'MZ', cat: 'furn' }, () => {
    B.at(1.5, y0, 2.0, 0, () => F.rug(B, 2.6, 2.6, 'rug_warm'));
    B.at(1.5, y0, 2.0, 0, () => F.mahjong(B));
    B.at(0.65, y0, 3.55, FACE.N, () => F.armchair(B, { mat: 'fabric_olive' }));
    B.at(2.3, y0, 3.55, FACE.N, () => F.armchair(B, { mat: 'fabric_olive' }));
    B.at(1.47, y0, 3.6, 0, () => F.roundTable(B, { r: 0.24, h: 0.5 }));
    B.at(3.2, y0, 5.6, FACE.N, () => F.counterRun(B, { w: 2.3, d: 0.6, sink: -0.55, uppers: true }));
    B.at(4.1, y0, 4.8, FACE.W, () => F.tallUnit(B, { w: 0.9, d: 0.5, h: 2.4 }));
    B.at(4.15, y0, 1.85, FACE.W, () => F.shelving(B, { w: 1.3, d: 0.4, h: 2.2, seed: 9 }));
    F.teaSet(B, 3.0, y0 + 0.92, 5.55);
    B.at(0.55, y0, 5.55, FACE.N, () => F.toilet(B));
    B.at(1.45, y0, 5.6, FACE.N, () => F.vanity(B, { w: 0.6, d: 0.42 }));
  });
  B.scope({ level: 'MZ', cat: 'light' }, () => {
    F.pendant(B, 1.5, c, 2.0, { kind: 'disc', r: 0.45, drop: 1.0 });
    F.downlights(B, 2.4, 4.0, 4.5, 5.5, c, 0.8);
  });
  B.lamp('MZ', 1.8, 3.4, 2.4, 0.6);
}

// ---------------------------------------------------------------------------- 2F
function second(B) {
  const y0 = LV.L2, c = 7.75;
  B.scope({ level: 'L2', cat: 'struct' }, () => {
    pw(B, 'z', 4.5, 0.1, 4.15, y0, c, [], 0.2);
    pw(B, 'z', 4.5, 6.3, 12.5, y0, c, [], 0.2);
    pw(B, 'x', 4.1, 0.1, 3.9, y0, c, [door(2.95, 3.8, y0, { swing: -1, hinge: 'b' })]);
    pw(B, 'z', 2.8, 4.15, 6.0, y0, c, [door(4.2, 4.95, y0, { swing: -1 })]);
    pw(B, 'x', 6.0, -0.2, 4.4, y0, c, [door(2.95, 3.8, y0, { swing: 1, hinge: 'b' })]);
    pw(B, 'z', 2.8, 6.05, 7.9, y0, c, [door(6.9, 7.7, y0, { swing: -1 })]);
    pw(B, 'x', 7.9, -0.2, 2.85, y0, c);
    pw(B, 'z', 8.85, 0.1, 4.2, y0, c, [], 0.2);
  });
  B.scope({ level: 'L2', cat: 'finish' }, () => {
    fin(B, 0.1, 3.9, 0.1, 4.05, y0, 'oak_floor');
    fin(B, 2.85, 4.45, 4.15, 7.9, y0, 'oak_floor');
    fin(B, -0.2, 4.45, 7.95, 12.5, y0, 'oak_floor');
    fin(B, 4.6, 8.85, 3.4, 6.05, y0, 'oak_floor');
    fin(B, 4.6, 8.5, 6.05, 6.88, y0, 'oak_floor');
    fin(B, 8.95, 12.2, 0.1, 6.05, y0, 'oak_floor');
    fin(B, 0.1, 2.75, 4.15, 5.95, y0, 'marble');
    fin(B, -0.2, 2.75, 6.05, 7.85, y0, 'marble');
    B.box(0.1, 2.75, y0, y0 + 2.4, 5.93, 5.95, 'marble');
    B.box(-0.2, 2.75, y0, y0 + 2.4, 6.07, 6.09, 'marble');
    // void edge: glass guard rail following the curved gallery
    const rail = [[4.62, 6.9], [8.5, 6.9]];
    for (let i = 8; i >= 0; i--) { const a = (i / 8) * Math.PI / 2; rail.push([8.5 + Math.cos(a) * 0.4, 6.5 + Math.sin(a) * 0.4]); }
    rail.push([8.9, 6.05], [12.18, 6.05]);
    glassRail(B, rail, y0, 1.1);
  });
  B.scope({ level: 'L2', cat: 'furn' }, () => {
    // bedroom
    B.at(1.22, y0, 1.8, FACE.E, () => F.bed(B, { w: 1.8, l: 2.0, bench: false, accent: 'fabric_rust' }));
    B.at(0.35, y0, 0.67, FACE.E, () => F.nightstand(B));
    B.at(0.35, y0, 2.93, FACE.E, () => F.nightstand(B));
    B.at(2.78, y0, 1.8, FACE.W, () => F.tvWall(B, { w: 1.4, screen: 1.1 }));
    B.at(4.15, y0, 2.1, FACE.W, () => F.wardrobe(B, { w: 3.9, d: 0.5, h: 2.6 }));
    B.at(1.1, y0, 3.75, FACE.N, () => F.desk(B, { w: 1.6, d: 0.55 }));
    // shared bath
    B.at(0.55, y0, 5.05, FACE.E, () => F.shower(B, { w: 1.7, d: 0.85 }));
    B.at(1.5, y0, 5.62, FACE.N, () => F.toilet(B));
    B.at(2.25, y0, 5.68, FACE.N, () => F.vanity(B, { w: 0.8 }));
    // master en-suite
    B.at(0.25, y0, 6.95, FACE.E, () => F.shower(B, { w: 1.75, d: 0.85 }));
    B.at(1.2, y0, 6.38, FACE.S, () => F.toilet(B));
    B.at(2.1, y0, 6.35, FACE.S, () => F.vanity(B, { w: 1.0 }));
    // master bedroom with free-standing tub, as drawn
    B.at(0.97, y0, 9.62, FACE.E, () => F.bed(B, { w: 1.8, l: 2.0, bench: false }));
    B.at(0.07, y0, 8.42, FACE.E, () => F.nightstand(B));
    B.at(0.07, y0, 10.82, FACE.E, () => F.nightstand(B));
    B.at(2.45, y0, 9.62, 0, () => F.bathtub(B));
    B.at(3.0, y0, 10.3, 0, () => F.stool(B, { h: 0.45, mat: 'walnut' }));
    B.at(4.18, y0, 8.35, FACE.W, () => F.wardrobe(B, { w: 4.1, d: 0.45, h: 2.6 }));
    B.at(1.75, y0, 11.6, 0, () => F.rug(B, 2.8, 1.6, 'rug_warm'));
    B.at(0.95, y0, 11.85, FACE.E, () => F.armchair(B, { mat: 'linen' }));
    B.at(2.55, y0, 11.85, FACE.W, () => F.armchair(B, { mat: 'linen' }));
    B.at(1.75, y0, 11.85, 0, () => F.roundTable(B, { r: 0.25, h: 0.5 }));
    B.at(0.2, y0, 12.25, 0, () => F.floorLamp(B));
    // tea room overlooking the hall
    B.at(10.6, y0, 2.5, 0, () => F.rug(B, 2.6, 3.6, 'rug_warm'));
    B.at(10.6, y0, 2.5, FACE.E, () => F.rectTable(B, { w: 2.6, d: 0.8, h: 0.7, mat: 'walnut', slab: true, t: 0.08 }));
    F.teaSet(B, 10.6, y0 + 0.7, 2.5);
    B.at(11.4, y0, 2.5, FACE.W, () => F.quanyi(B));
    B.at(9.85, y0, 2.0, FACE.E, () => F.stool(B, { h: 0.46, mat: 'walnut' }));
    B.at(9.85, y0, 3.0, FACE.E, () => F.stool(B, { h: 0.46, mat: 'walnut' }));
    B.at(10.75, y0, 0.32, FACE.S, () => F.rectTable(B, { w: 1.8, d: 0.4, h: 0.85, mat: 'walnut', slab: true }));
    F.vase(B, 10.2, y0 + 0.85, 0.32, 0.8); F.vase(B, 11.3, y0 + 0.85, 0.32, 0.6, 'ceramic');
    B.at(9.8, y0, 5.35, FACE.E, () => F.armchair(B, { mat: 'fabric_sand' }));
    B.at(11.4, y0, 5.35, FACE.W, () => F.armchair(B, { mat: 'fabric_sand' }));
    B.at(10.6, y0, 5.35, 0, () => F.roundTable(B, { r: 0.28, h: 0.5 }));
    B.at(12.0, y0, 0.45, 0, () => F.plant(B, { h: 1.8 }));
    // gallery
    B.at(6.4, y0, 4.9, 0, () => F.bench(B, { w: 1.8, d: 0.42, cushion: 'fabric_ink' }));
    // balcony
    B.at(5.0, y0, 13.9, FACE.S, () => F.armchair(B, { mat: 'linen' }));
    B.at(6.5, y0, 13.9, FACE.S, () => F.armchair(B, { mat: 'linen' }));
    B.at(5.75, y0, 13.95, 0, () => F.roundTable(B, { r: 0.24, h: 0.48, top: 'teak' }));
    F.planter(B, 7.6, 8.9, 14.1, 14.7, y0, 0.45);
    F.shrub(B, 8.25, y0 + 0.4, 14.4, 0.4, 'leaf_mid', 'furn');
  });
  B.scope({ level: 'L2', cat: 'light' }, () => {
    lightsIn(B, 0.1, 3.9, 0.1, 4.05, c, 1.3);
    lightsIn(B, -0.2, 3.9, 7.95, 12.5, c, 1.4);
    lightsIn(B, 8.95, 12.2, 0.1, 6.05, c, 1.4);
    lightsIn(B, 4.6, 8.85, 3.4, 6.05, c, 1.4);
    F.downlights(B, 3.2, 4.2, 4.4, 7.6, c, 1);
    F.pendant(B, 10.6, c, 2.5, { kind: 'cone', r: 0.2, drop: 1.6 });
  });
  B.lamp('L2', 10.6, 6.9, 2.8, 0.7); B.lamp('L2', 1.8, 6.8, 10.0, 0.6); B.lamp('L2', 1.6, 6.8, 2.0, 0.5); B.lamp('L2', 6.6, 6.8, 5.0, 0.4);
}

// ---------------------------------------------------------------------------- 3F
function third(B) {
  const y0 = LV.L3, c = 11.25;
  B.scope({ level: 'L3', cat: 'struct' }, () => {
    pw(B, 'z', 4.5, 0.1, 4.6, y0, c, [], 0.2);
    pw(B, 'x', 3.6, 0.1, 2.85, y0, c);
    pw(B, 'x', 4.6, 2.85, 3.9, y0, c, [door(2.9, 3.8, y0, { swing: -1, hinge: 'b' })], 0.1);
    pw(B, 'z', 2.8, 3.65, 6.0, y0, c, [door(3.7, 4.5, y0, { swing: -1 })]);
    pw(B, 'x', 6.0, -0.2, 4.15, y0, c, [door(2.95, 3.8, y0, { swing: 1, hinge: 'b' })]);
    pw(B, 'z', 2.8, 6.05, 7.95, y0, c, [door(6.9, 7.7, y0, { swing: -1 })]);
    pw(B, 'x', 7.95, -0.2, 2.85, y0, c);
    pw(B, 'z', 4.1, 6.05, 12.5, y0, c);
    pw(B, 'z', 8.9, 0.1, 4.65, y0, c, [], 0.2);
    pw(B, 'z', 8.9, 6.0, 12.5, y0, c, [], 0.2);
    pw(B, 'x', 4.65, 9.0, 9.95, y0, c, [door(9.05, 9.9, y0, { swing: -1 })], 0.1);
    pw(B, 'x', 6.0, 9.0, 9.95, y0, c, [door(9.05, 9.9, y0, { swing: 1 })], 0.1);
    pw(B, 'x', 3.65, 9.95, 12.2, y0, c);
    pw(B, 'z', 9.95, 3.65, 6.0, y0, c, [door(3.75, 4.55, y0, { swing: 1 })]);
    pw(B, 'x', 6.0, 9.95, 12.2, y0, c);
    pw(B, 'z', 9.95, 6.05, 8.05, y0, c, [door(7.1, 7.9, y0, { swing: 1 })]);
    pw(B, 'x', 8.05, 9.95, 12.2, y0, c);
    // family-room hearth wall in travertine with a linear fire
    B.box(4.16, 4.55, y0, c, 6.9, 12.0, 'ext_stone', { collide: true });
  });
  B.scope({ level: 'L3', cat: 'finish' }, () => {
    fin(B, 0.1, 4.45, 0.1, 3.6, y0, 'oak_floor');
    fin(B, 2.85, 4.45, 3.65, 7.95, y0, 'oak_floor');
    fin(B, -0.2, 4.05, 7.95, 12.5, y0, 'oak_floor');
    fin(B, 4.6, 8.85, 3.4, 12.5, y0, 'oak_floor');
    fin(B, 8.95, 12.2, 0.1, 3.6, y0, 'oak_floor');
    fin(B, 9.0, 9.95, 3.65, 8.05, y0, 'oak_floor');
    fin(B, 8.95, 12.2, 8.05, 12.5, y0, 'oak_floor');
    fin(B, 0.1, 2.75, 3.65, 5.95, y0, 'marble');
    fin(B, -0.2, 2.75, 6.05, 7.9, y0, 'marble');
    fin(B, 10.0, 12.2, 3.7, 5.95, y0, 'marble');
    fin(B, 10.0, 12.2, 6.05, 8.0, y0, 'marble');
    B.box(4.55, 4.57, y0 + 0.35, y0 + 0.75, 8.3, 10.7, 'lacquer_black');
    B.box(4.57, 4.6, y0 + 0.45, y0 + 0.62, 8.4, 10.6, 'candle', { cat: 'light' });
    B.box(4.55, 4.6, y0 + 1.35, y0 + 2.45, 8.55, 10.45, 'screen');
  });
  B.scope({ level: 'L3', cat: 'furn' }, () => {
    // north-west bedroom suite
    B.at(1.22, y0, 1.7, FACE.E, () => F.bed(B, { w: 1.8, l: 2.0, bench: false, accent: 'fabric_ink' }));
    B.at(0.35, y0, 0.57, FACE.E, () => F.nightstand(B));
    B.at(0.35, y0, 2.83, FACE.E, () => F.nightstand(B));
    B.at(2.78, y0, 1.7, FACE.W, () => F.tvWall(B, { w: 1.4, screen: 1.1 }));
    B.at(4.15, y0, 2.35, FACE.W, () => F.wardrobe(B, { w: 4.3, d: 0.5, h: 2.6 }));
    B.at(0.4, y0, 4.2, FACE.E, () => F.vanity(B, { w: 0.9 }));
    B.at(0.8, y0, 5.42, FACE.N, () => F.shower(B, { w: 1.4, d: 1.0 }));
    B.at(2.2, y0, 5.62, FACE.N, () => F.toilet(B));
    // master suite
    B.at(0.25, y0, 6.97, FACE.E, () => F.shower(B, { w: 1.75, d: 0.85 }));
    B.at(1.2, y0, 6.38, FACE.S, () => F.toilet(B));
    B.at(2.1, y0, 6.35, FACE.S, () => F.vanity(B, { w: 1.0 }));
    B.at(0.07, y0, 8.6, FACE.E, () => F.wardrobe(B, { w: 1.25, d: 0.55, h: 2.6, mat: 'walnut' }));
    B.at(2.52, y0, 8.6, FACE.W, () => F.wardrobe(B, { w: 1.25, d: 0.55, h: 2.6, mat: 'walnut' }));
    B.at(1.3, y0, 8.6, 0, () => F.rug(B, 1.4, 1.0, 'rug_warm'));
    B.rbox(1.3, y0 + 0.22, 8.6, 0.9, 0.44, 0.6, 0.08, 'leather', { cat: 'furn' });
    B.at(0.97, y0, 10.8, FACE.E, () => F.bed(B, { w: 1.8, l: 2.0, bench: false }));
    B.at(0.07, y0, 9.62, FACE.E, () => F.nightstand(B));
    B.at(0.07, y0, 11.98, FACE.E, () => F.nightstand(B));
    B.at(2.45, y0, 10.8, 0, () => F.bathtub(B));
    B.at(3.35, y0, 12.0, -2.6, () => F.armchair(B, { mat: 'linen' }));
    // family room & bar
    B.at(6.9, y0, 9.8, 0, () => F.rug(B, 3.4, 4.0, 'rug_warm'));
    B.at(8.3, y0, 9.85, FACE.W, () => F.sofa(B, { w: 2.9, d: 0.95, mat: 'fabric_olive', pillow: 'fabric_sand' }));
    B.at(6.6, y0, 9.35, 0, () => F.coffeeTable(B, { w: 1.0, d: 0.9, h: 0.38, top: 'stone_dark' }));
    B.at(6.6, y0, 10.4, 0, () => F.coffeeTable(B, { w: 1.0, d: 0.9, h: 0.34, top: 'walnut', decor: false }));
    B.at(6.5, y0, 11.95, 0, () => F.bench(B, { w: 1.9, d: 0.7, h: 0.42, cushion: 'linen' }));
    B.at(5.2, y0, 9.85, FACE.E, () => F.armchair(B, { mat: 'leather' }));
    B.at(8.3, y0, 8.05, 0, () => F.floorLamp(B));
    B.at(8.3, y0, 11.9, 0, () => F.floorLamp(B));
    B.box(6.3, 8.4, y0, y0 + 1.02, 5.95, 6.6, 'walnut', { collide: true });
    B.box(6.25, 8.45, y0 + 1.02, y0 + 1.07, 5.9, 6.65, 'marble_green');
    for (const x of [6.6, 7.35, 8.1]) {
      B.at(x, y0, 5.6, FACE.S, () => F.stool(B, { h: 0.72 }));
      B.at(x, y0, 6.95, FACE.N, () => F.stool(B, { h: 0.72 }));
    }
    B.at(5.2, y0, 3.95, FACE.S, () => F.shelving(B, { w: 1.1, h: 2.2, d: 0.35, seed: 5 }));
    // north-east bedroom suite
    B.at(11.03, y0, 1.55, FACE.W, () => F.bed(B, { w: 1.6, l: 2.0, bench: false, accent: 'fabric_sand' }));
    B.at(11.95, y0, 0.5, FACE.W, () => F.nightstand(B));
    B.at(11.95, y0, 2.6, FACE.W, () => F.nightstand(B));
    B.at(11.08, y0, 3.32, FACE.N, () => F.wardrobe(B, { w: 2.2, d: 0.55, h: 2.5 }));
    B.at(11.95, y0, 4.2, FACE.W, () => F.vanity(B, { w: 0.9 }));
    B.at(11.6, y0, 5.42, FACE.N, () => F.shower(B, { w: 1.1, d: 1.0 }));
    B.at(10.55, y0, 5.62, FACE.N, () => F.toilet(B));
    // guest suite
    B.at(11.6, y0, 6.62, FACE.S, () => F.shower(B, { w: 1.1, d: 1.0 }));
    B.at(10.55, y0, 6.38, FACE.S, () => F.toilet(B));
    B.at(11.95, y0, 7.55, FACE.W, () => F.vanity(B, { w: 0.8 }));
    B.at(11.08, y0, 8.35, FACE.S, () => F.wardrobe(B, { w: 2.2, d: 0.5, h: 2.5 }));
    B.at(11.03, y0, 10.25, FACE.W, () => F.bed(B, { w: 1.6, l: 2.0, bench: false, accent: 'fabric_olive' }));
    B.at(11.95, y0, 9.2, FACE.W, () => F.nightstand(B));
    B.at(11.95, y0, 11.3, FACE.W, () => F.nightstand(B));
    B.at(9.6, y0, 11.9, 2.4, () => F.armchair(B, { mat: 'fabric_sand' }));
    // balcony lounge
    B.at(6.0, y0, 13.3, FACE.S, () => F.outdoorLounge(B));
    F.planter(B, 3.15, 4.4, 14.1, 14.7, y0, 0.5);
    F.planter(B, 7.6, 8.9, 14.1, 14.7, y0, 0.5);
    F.grasses(B, 3.8, y0 + 0.45, 14.4, 0.35, 'furn'); F.shrub(B, 8.25, y0 + 0.45, 14.4, 0.42, 'leaf_mid', 'furn');
  });
  B.scope({ level: 'L3', cat: 'light' }, () => {
    lightsIn(B, 0.1, 3.9, 0.1, 3.6, c, 1.3);
    lightsIn(B, -0.2, 4.05, 9.2, 12.5, c, 1.4);
    lightsIn(B, 4.6, 8.85, 7.0, 12.5, c, 1.5);
    lightsIn(B, 9.0, 12.2, 0.1, 3.6, c, 1.3);
    lightsIn(B, 9.0, 12.2, 8.05, 12.5, c, 1.4);
    for (const x of [6.7, 7.35, 8.0]) F.pendant(B, x, c, 6.28, { kind: 'globe', r: 0.12, drop: 1.4 });
    F.downlights(B, 4.8, 8.6, 3.6, 5.6, c, 1.3);
  });
  B.lamp('L3', 6.6, 10.4, 9.6, 0.8); B.lamp('L3', 1.8, 10.3, 10.8, 0.5); B.lamp('L3', 1.5, 10.3, 1.8, 0.5);
  B.lamp('L3', 10.8, 10.3, 1.8, 0.5); B.lamp('L3', 10.8, 10.3, 10.4, 0.5);
}

// ---------------------------------------------------------------------------- roof level: shrine pavilion & terrace
function roofLevel(B) {
  const y0 = LV.RF, c = 14.85;
  B.scope({ level: 'RF', cat: 'struct' }, () => {
    pw(B, 'z', 4.5, 0.1, 3.4, y0, c, [], 0.12);
    pw(B, 'z', 8.85, 0.1, 3.4, y0, c, [], 0.2);
    // parapets around the terrace; glass over the front bay
    const P = 0.2, top = 12.6;
    B.box(-0.4, -0.2, y0, top, 6.3, 12.7, 'ext_stone', { collide: true });
    B.box(-0.4, 3.05, y0, top, 12.5, 12.7, 'ext_stone', { collide: true });
    B.box(9.0, 12.4, y0, top, 12.5, 12.7, 'ext_stone', { collide: true });
    B.box(12.2, 12.4, y0, top, 6.3, 12.7, 'ext_stone', { collide: true });
    B.box(-0.45, -0.15, top, top + 0.05, 6.25, 12.75, 'bronze_dark');
    B.box(-0.45, 3.05, top, top + 0.05, 12.45, 12.75, 'bronze_dark');
    B.box(9.0, 12.45, top, top + 0.05, 12.45, 12.75, 'bronze_dark');
    B.box(12.15, 12.45, top, top + 0.05, 6.25, 12.75, 'bronze_dark');
    void P;
    B.box(3.0, 9.05, y0, y0 + 0.25, 14.66, 14.86, 'ext_stone');
    B.box(3.0, 3.2, y0, y0 + 0.25, 12.7, 14.86, 'ext_stone');
    B.box(8.85, 9.05, y0, y0 + 0.25, 12.7, 14.86, 'ext_stone');
  });
  B.scope({ level: 'RF', cat: 'finish' }, () => {
    glassRail(B, [[3.1, 12.7], [3.1, 14.76], [8.95, 14.76], [8.95, 12.7]], y0 + 0.25, 0.85);
    glassRail(B, [[4.62, 3.4], [5.7, 3.4]], y0, 1.1);
    fin(B, 0.1, 4.4, 0.1, 6.1, y0, 'oak_floor');
    fin(B, 4.6, 8.85, 3.4, 6.1, y0, 'oak_floor');
    fin(B, 8.95, 12.2, 0.1, 6.1, y0, 'oak_floor');
    fin(B, -0.2, 12.2, 6.3, 12.5, y0, 'deck');
    fin(B, 3.2, 8.85, 12.5, 14.66, y0, 'deck');
    B.walkFlat(3.2, 8.85, 12.5, 14.66, y0 + 0.012);
    // calligraphy wall on the east, shrine wall on the west (both solid in the drawings)
    B.box(0.1, 0.13, y0 + 0.4, y0 + 3.2, 0.6, 4.6, 'walnut');
    B.box(12.17, 12.2, y0 + 0.6, y0 + 2.9, 2.0, 3.8, 'painting');
  });
  B.scope({ level: 'RF', cat: 'furn' }, () => {
    // shrine (佛堂): altar platform against the solid west wall, facing east
    B.box(0.13, 0.85, y0, y0 + 0.85, 1.4, 4.2, 'walnut', { collide: true });
    B.box(0.13, 0.9, y0 + 0.85, y0 + 0.9, 1.35, 4.25, 'walnut');
    F.buddha(B, 0.5, y0 + 0.9, 2.8, 0.85);
    F.lantern(B, 0.5, y0 + 0.9, 1.7, 0.45); F.lantern(B, 0.5, y0 + 0.9, 3.9, 0.45);
    B.at(1.35, y0, 2.8, FACE.E, () => F.altarTable(B, { w: 1.4, d: 0.38, h: 0.75 }));
    F.vase(B, 1.35, y0 + 0.75, 2.3, 0.6, 'celadon'); F.vase(B, 1.35, y0 + 0.75, 3.3, 0.6, 'celadon');
    B.lathe(1.35, y0 + 0.75, 2.8, [[0, 0], [0.1, 0], [0.12, 0.07], [0.09, 0.12], [0, 0.12]], 'bronze', { cat: 'furn' });
    B.at(2.7, y0, 2.8, 0, () => F.rug(B, 2.4, 3.0, 'rug_warm'));
    for (const z of [2.2, 2.8, 3.4]) F.zafu(B, 2.4, z);
    // sutra reading corner (east)
    B.at(10.6, y0, 2.6, 0, () => F.rug(B, 2.4, 2.4, 'rug_grey'));
    B.at(10.6, y0, 2.6, 0, () => F.rectTable(B, { w: 1.4, d: 0.7, h: 0.35, mat: 'walnut', slab: true }));
    F.zafu(B, 10.6, 3.35, 'fabric_sand'); F.zafu(B, 10.6, 1.85, 'fabric_sand');
    B.at(11.95, y0, 0.9, FACE.W, () => F.shelving(B, { w: 1.4, h: 2.0, d: 0.35, seed: 13 }));
    B.at(9.2, y0, 5.6, 0, () => F.plant(B, { h: 1.4, s: 0.9 }));
    // terrace: pergola with dining, lounge, planted edges
    for (const [x, z] of [[4.7, 6.6], [8.8, 6.6], [4.7, 9.4], [8.8, 9.4]]) B.box(x - 0.06, x + 0.06, y0, y0 + 2.75, z - 0.06, z + 0.06, 'bronze_dark', { collide: true });
    B.box(4.6, 8.9, y0 + 2.75, y0 + 2.9, 6.54, 6.66, 'bronze_dark');
    B.box(4.6, 8.9, y0 + 2.75, y0 + 2.9, 9.34, 9.46, 'bronze_dark');
    for (let x = 4.75; x < 8.8; x += 0.3) B.box(x, x + 0.06, y0 + 2.9, y0 + 3.05, 6.5, 9.5, 'teak');
    B.at(6.75, y0, 8.0, 0, () => F.rectTable(B, { w: 2.4, d: 1.0, h: 0.75, mat: 'teak' }));
    for (const x of [5.95, 6.75, 7.55]) {
      B.at(x, y0, 7.15, 0, () => F.diningChair(B, { mat: 'teak', seat: 'linen' }));
      B.at(x, y0, 8.85, Math.PI, () => F.diningChair(B, { mat: 'teak', seat: 'linen' }));
    }
    B.at(2.2, y0, 10.2, FACE.E, () => F.outdoorLounge(B));
    B.at(10.6, y0, 10.6, FACE.W, () => F.outdoorLounge(B, { table: false }));
    F.planter(B, -0.15, 0.8, 6.5, 12.3, y0, 0.55);
    F.planter(B, 11.2, 12.15, 6.5, 12.3, y0, 0.55);
    F.planter(B, 0.8, 2.9, 11.75, 12.45, y0, 0.55);
    F.planter(B, 9.1, 11.2, 11.75, 12.45, y0, 0.55);
    F.tree(B, 0.35, y0 + 0.5, 7.4, { kind: 'pine', h: 2.0, r: 1.2, lean: 0.4, cat: 'furn', pads: 4 });
    F.tree(B, 11.7, y0 + 0.5, 11.4, { kind: 'pine', h: 2.2, r: 1.2, lean: -0.5, cat: 'furn', pads: 4 });
    for (let z = 8.5; z < 12; z += 0.9) F.grasses(B, 0.35, y0 + 0.5, z, 0.3, 'furn');
    for (let z = 6.9; z < 10.8; z += 0.9) F.shrub(B, 11.7, y0 + 0.5, z, 0.35, 'leaf_mid', 'furn');
    for (let x = 1.2; x < 2.9; x += 0.6) F.grasses(B, x, y0 + 0.5, 12.1, 0.3, 'furn');
    for (let x = 9.5; x < 11.2; x += 0.6) F.shrub(B, x, y0 + 0.5, 12.1, 0.3, 'leaf_light', 'furn');
  });
  B.scope({ level: 'RF', cat: 'light' }, () => {
    lightsIn(B, 0.1, 4.4, 0.1, 6.1, c, 1.4);
    lightsIn(B, 8.95, 12.2, 0.1, 6.1, c, 1.4);
    lightsIn(B, 4.6, 8.85, 3.6, 6.1, c, 1.4);
    F.pendant(B, 6.75, y0 + 2.75, 8.0, { kind: 'globe', r: 0.18, drop: 0.6 });
  });
  B.lamp('RF', 2.2, 13.8, 2.8, 0.7, { tag: 'shrine' }); B.lamp('RF', 10.6, 13.8, 2.6, 0.5); B.lamp('RF', 6.75, 13.3, 8.0, 0.6);

  // Pavilion roof: low hipped roof in dark standing-seam metal over a teak soffit
  B.scope({ level: 'RF', cat: 'roof' }, () => {
    B.slab(-0.06, 12.36, -0.06, 6.26, LV.PH, 0.25, 'ceiling', { walk: false });
    hipRoof(B, -1.1, 13.4, -1.1, 7.3, LV.PH + 0.15, 1.55, 0.22);
  });
}

function hipRoof(B, x0, x1, z0, z1, yE, rise, th) {
  const zc = (z0 + z1) / 2, d = (z1 - z0) / 2;
  const r0 = x0 + d, r1 = x1 - d, yR = yE + rise;
  const top = [];
  const quad = (a, b, c2, d2) => top.push(a, b, c2, a, c2, d2);
  const A = [x0, yE, z0], Bp = [x1, yE, z0], C = [x1, yE, z1], D = [x0, yE, z1];
  const R0 = [r0, yR, zc], R1 = [r1, yR, zc];
  quad(A, R0, R1, Bp);              // north slope
  quad(C, R1, R0, D);               // south slope
  top.push(Bp, R1, C);              // east hip
  top.push(D, R0, A);               // west hip
  const g = triGeom(top);
  B.add(g, 'roof');
  // fascia band
  const fascia = [];
  const e0 = yE - th;
  const band = (p, q) => {
    const p0 = [p[0], e0, p[2]], q0 = [q[0], e0, q[2]];
    fascia.push(p0, q0, q, p0, q, p);
  };
  band(Bp, A); band(C, Bp); band(D, C); band(A, D);
  B.add(triGeom(fascia), 'bronze_dark');
  // soffit (underside)
  const s = [[x0, e0, z0], [x1, e0, z0], [x1, e0, z1], [x0, e0, z1]];
  B.add(triGeom([s[0], s[1], s[2], s[0], s[2], s[3]]), 'teak');
  F.downlights(B, x0 + 0.5, x1 - 0.5, z1 - 0.6, z1 - 0.4, e0, 1.6);
  // ridge cap
  B.box(r0 - 0.05, r1 + 0.05, yR - 0.02, yR + 0.06, zc - 0.08, zc + 0.08, 'bronze_dark');
}

function triGeom(tris) {
  const pos = new Float32Array(tris.length * 3);
  tris.forEach((p, i) => pos.set(p, i * 3));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // make normals face outward/up consistently (flip if pointing down for top surfaces)
  return g;
}

// ---------------------------------------------------------------------------- porch, light well & front steps
function porch(B) {
  B.scope({ level: 'L1', cat: 'struct' }, () => {
    // podium
    B.box(3.1, 8.9, GRADE, -0.05, 13.25, 14.8, 'ext_base', { collide: false });
    B.box(3.05, 8.95, -0.05, 0, 13.2, 14.85, 'stone_floor');
    B.walkFlat(3.05, 8.95, 13.2, 14.85, 0);
    // light well to the half-basement, bridged by a bronze grating
    B.box(3.1, 8.9, GRADE - 0.15, GRADE - 0.05, 12.7, 13.25, 'gravel');
    for (let x = 3.12; x < 8.9; x += 0.08) B.box(x, x + 0.025, -0.06, -0.002, 12.71, 13.19, 'bronze_dark');
    B.box(3.1, 8.9, -0.08, -0.06, 12.7, 12.74, 'bronze_dark');
    B.box(3.1, 8.9, -0.08, -0.06, 13.16, 13.2, 'bronze_dark');
    B.walkFlat(3.1, 8.9, 12.5, 13.25, 0); // overlaps the hall floor: no gap at the front door
    // steps down to the courtyard on both sides (as drawn)
    flight(B, { x0: 0.4, x1: 3.1, z0: 13.3, z1: 14.8, dir: '+x', y0: GRADE, y1: 0, n: 9, tread: 'stone_floor', body: 'ext_base' });
    flight(B, { x0: 8.9, x1: 11.6, z0: 13.3, z1: 14.8, dir: '-x', y0: GRADE, y1: 0, n: 9, tread: 'stone_floor', body: 'ext_base' });
    // low cheek walls
    B.box(0.4, 3.1, GRADE, -0.6, 14.8, 15.0, 'ext_base');
    B.box(8.9, 11.6, GRADE, -0.6, 14.8, 15.0, 'ext_base');
    B.box(3.1, 3.15, -0.2, 0.0, 12.7, 13.25, 'ext_base');
  });
}

// ---------------------------------------------------------------------------- façade details
function facadeDetails(B) {
  // Stair "lantern" on the north façade: full-height glazing screened by vertical bronze fins
  const finSpans = [['B1', -1.4, 0], ['L1', 0, LV.L2], ['L2', LV.L2, LV.L3], ['L3', LV.L3, LV.RF], ['RF', LV.RF, 14.95]];
  for (const [lvl, a, b] of finSpans) {
    B.scope({ level: lvl, cat: 'struct' }, () => {
      for (let x = 4.95; x < 8.5; x += 0.45) B.box(x - 0.025, x + 0.025, a, b, -0.38, -0.1, 'bronze');
      if (lvl === 'RF') B.box(4.8, 8.5, 14.95, 15.0, -0.4, -0.1, 'bronze_dark');
    });
  }
  // Teak lattice in front of the upper hall glazing (south) — dappled light into the 堂屋
  B.scope({ level: 'L2', cat: 'struct' }, () => {
    for (let x = 4.86; x < 8.48; x += 0.15) B.box(x, x + 0.05, 4.6, 7.75, 12.74, 12.8, 'teak');
    B.box(4.8, 8.5, 7.7, 7.8, 12.7, 12.82, 'bronze_dark');
  });
}

// ---------------------------------------------------------------------------- room labels & walk spawn points
function labels(B) {
  const L = (lvl, x, y, z, en, zh, spawn) => B.label(lvl, x, y, z, en, zh, { spawn });
  L('B1', 10.6, -2.0, 8.0, 'Gym', '健身房', [9.2, -3.2, 11.6, -0.45]);
  L('B1', 6.6, -2.0, 9.2, 'Games lounge', '娱乐室', [6.6, -3.2, 9.0, 0]);
  L('B1', 2.1, -2.0, 10.3, 'KTV', 'KTV', [2.1, -3.2, 9.0, Math.PI]);
  L('B1', 10.6, -2.0, 1.7, 'Wine cellar', '酒水储藏室', [10.6, -3.2, 2.8, 0]);
  L('B1', 1.3, -2.2, 7.0, 'WC', '卫生间');
  L('B1', 2.3, -0.2, 3.0, 'Garage', '车库', [4.2, -1.6, 0.42, 1.87]);
  L('B1', 8.3, -2.0, 2.2, 'Store', '储藏间');
  L('L1', 6.45, 1.6, 9.5, 'Main hall', '堂屋', [6.45, 0, 11.9, 0]);
  L('L1', 10.6, 1.6, 9.6, 'Living room', '客厅', [10.7, 0, 6.85, Math.PI]);
  L('L1', 10.6, 1.6, 4.6, 'Dining', '餐厅', [9.2, 0, 3.9, -2.4]);
  L('L1', 10.6, 1.6, 1.8, 'Kitchen', '厨房', [10.6, 0, 2.85, 0]);
  L('L1', 2.0, 1.6, 10.8, 'Elder’s bedroom', '老人房', [3.2, 0, 10.0, 1.6]);
  L('L1', 1.6, 1.6, 8.95, 'Dressing', '更衣间');
  L('L1', 0.6, 1.6, 7.4, 'Bath', '卫');
  L('L1', 2.2, 1.6, 6.9, 'WC', '卫');
  L('L1', 6.6, 1.6, 4.4, 'Stair hall', '楼梯厅', [6.6, 0, 4.7, 0]);
  L('MZ', 1.5, 3.1, 2.0, 'Card room', '棋牌室', [3.4, 1.5, 3.0, 1.0]);
  L('MZ', 3.2, 3.1, 4.9, 'Tea counter', '茶水台');
  L('MZ', 1.0, 3.1, 5.1, 'WC', '卫');
  L('L2', 1.6, 6.1, 2.0, 'Bedroom', '卧室', [2.3, 4.5, 3.4, 0.6]);
  L('L2', 1.8, 6.1, 10.3, 'Master bedroom', '主卧', [3.3, 4.5, 11.0, 1.4]);
  L('L2', 10.6, 6.1, 2.8, 'Tea room', '茶室', [9.6, 4.5, 4.6, -2.6]);
  L('L2', 1.3, 6.1, 5.05, 'Bath', '卫');
  L('L2', 1.3, 6.1, 7.0, 'En-suite', '卫');
  L('L2', 8.5, 6.1, 9.5, 'Void over hall', '上空');
  L('L2', 6.0, 6.0, 13.8, 'Balcony', '阳台', [4.2, 4.5, 13.2, Math.PI + 0.45]);
  L('L3', 6.9, 9.6, 9.6, 'Family room', '家庭厅', [5.3, 8.0, 11.8, 0.8]);
  L('L3', 7.35, 9.6, 6.3, 'Bar', '吧台');
  L('L3', 1.5, 9.6, 1.8, 'West bedroom', '西卧室', [2.3, 8.0, 3.2, 0.6]);
  L('L3', 1.8, 9.6, 11.0, 'Master bedroom', '主卧', [3.4, 8.0, 10.9, 1.4]);
  L('L3', 1.3, 9.6, 8.6, 'Dressing', '更衣间');
  L('L3', 10.8, 9.6, 1.6, 'East bedroom', '东卧室', [9.5, 8.0, 2.5, -1.6]);
  L('L3', 10.8, 9.6, 10.5, 'Guest room', '客房', [9.5, 8.0, 9.5, -1.6]);
  L('L3', 6.0, 9.5, 13.9, 'Balcony', '阳台');
  L('RF', 2.4, 13.2, 2.8, 'Shrine', '佛堂', [3.6, 11.5, 2.8, -Math.PI / 2]);
  L('RF', 10.6, 13.2, 2.6, 'Reading room', '经书阅读', [9.4, 11.5, 4.5, -2.4]);
  L('RF', 6.6, 13.0, 10.5, 'Roof terrace', '屋顶露台', [6.6, 11.5, 11.5, Math.PI]);
}

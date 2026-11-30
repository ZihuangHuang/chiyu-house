// Site, landscape and the existing (pre-renovation) condition, from drawing p.1 (site plan with
// 原始建筑轮廓线 original building outline and 原始围墙轮廓线 original enclosure wall).
import { wall } from '../core/walls.js';
import { flight } from './stairs.js';
import * as F from './furniture.js';

const GRADE = -1.6;
const FACE = F.FACE;

// Property lines traced from p.1 (metres, plan grid origin)
export const YARD = [[12.4, -0.25], [14.0, -0.35], [14.9, 14.5], [14.9, 17.3], [11.1, 18.0], [0.15, 20.1], [-0.75, 12.75], [12.4, 12.75]];
export const OLD_OUTLINE = [[-0.1, -0.1], [12.4, -0.1], [12.3, 12.8], [-0.8, 12.65]];
const zSouth = (x) => (x <= 11.1 ? 20.1 - (x - 0.15) * (2.1 / 10.95) : 18.0 - (x - 11.1) * (0.7 / 3.8));

// A straight wall between two plan points (arbitrary angle) using the axis-aligned wall builder.
function segWall(B, p, q, o) {
  const dx = q[0] - p[0], dz = q[1] - p[1];
  const len = Math.hypot(dx, dz), ang = Math.atan2(dz, dx);
  B.at(p[0], 0, p[1], -ang, () => wall(B, { axis: 'x', at: o.at ?? 0, a0: o.trimA ?? 0, a1: len - (o.trimB ?? 0), y0: o.y0, y1: o.y1, t: o.t ?? 0.24, core: o.core, skin: o.skin, openings: (o.openings || []).map((op) => ({ ...op })), collide: o.collide }));
  return len;
}

// ---------------------------------------------------------------------------- shared context
export function buildContext(B) {
  B.scope({ variant: 'both', level: 'SITE', cat: 'ground' }, () => {
    const bot = -6, top = GRADE, R = 220;
    const g = (x0, x1, z0, z1) => B.box(x0, x1, bot, top, z0, z1, 'field');
    g(-R, R, -R, -0.1);
    g(-R, 3.1, 12.7, 13.25);
    g(8.9, R, 12.7, 13.25);
    g(-R, R, 13.25, R);
    g(-R, -0.4, -0.1, 12.7);
    g(-0.4, -0.1, -0.1, 6.0);
    g(12.4, R, -0.1, 12.7);
    // walkable ground follows the field: never under the house, or the garage-level plane would
    // hold the walker in mid-air over the basement stair
    const w = (x0, x1, z0, z1) => B.walkFlat(x0, x1, z0, z1, GRADE, 'both');
    w(-60, 60, -60, -0.1);
    w(-60, 3.1, 12.7, 13.25);
    w(8.9, 60, 12.7, 13.25);
    w(-60, 60, 13.25, 60);
    w(-60, -0.4, -0.1, 12.7);
    w(-0.4, -0.1, -0.1, 6.0);
    w(12.4, 60, -0.1, 12.7);
  });
  B.scope({ variant: 'both', level: 'SITE', cat: 'site' }, () => {
    const road = [[-7.4, -40], [-6.7, -3.6], [-3.5, 21], [-3.1, 45], [-0.3, 45], [0.15, 20.1], [-0.75, 12.75], [-0.45, 12.7], [-0.45, 6.0], [-0.15, 6.0], [-0.15, -0.2], [14.0, -0.35], [16.4, -1.2], [13.3, -4.3], [-2.3, -2.95], [-3.4, -40]];
    B.prism(road, GRADE, GRADE + 0.04, 'asphalt');
    // continuation of the lane along the north-east boundary (p.1 diagonal line)
    B.prism([[13.3, -4.3], [16.4, -1.2], [30, 12.6], [33.2, 9.6]], GRADE, GRADE + 0.04, 'asphalt');
    // context massing in pale "model" finish
    // neighbouring houses: pale massing, hidden while a vertical section is shown
    const house = (x0, x1, z0, z1, h) => {
      B.box(x0, x1, GRADE, GRADE + h, z0, z1, 'context', { collide: true, cat: 'context' });
      B.box(x0 - 0.05, x1 + 0.05, GRADE + h, GRADE + h + 0.6, z0 - 0.05, z0 + 0.2, 'context', { cat: 'context' });
      B.box(x0 - 0.05, x1 + 0.05, GRADE + h, GRADE + h + 0.6, z1 - 0.2, z1 + 0.05, 'context', { cat: 'context' });
      for (let y = GRADE + 1.2; y < GRADE + h - 1.5; y += 3.3) {
        B.box(x0 + 1.2, x1 - 1.2, y, y + 1.5, z1, z1 + 0.02, 'paint_warm', { cat: 'context' });
        B.box(x0 + 1.2, x1 - 1.2, y, y + 1.5, z0 - 0.02, z0, 'paint_warm', { cat: 'context' });
      }
    };
    house(0.5, 10.5, -14.0, -5.4, 10.2);
    house(-16, -7.2, 1.5, 12.5, 10.5);
    house(-19, -9.5, -17, -5.2, 7.4);
    house(16.2, 25.5, 1.0, 12.0, 10.8);
    house(18.5, 27.5, -15, -5.5, 9.2);
    house(-16, -8, 16, 25, 7.0);
    house(17, 26, 16, 24, 7.6);
    const trees = [[-5.0, 26], [-10, -2], [-12, 14.5], [14.5, 21.5], [20, 14], [6, -16.5], [-4.6, -12], [28, 2], [-20, 4], [19, 34], [15, 30]];
    for (const [x, z] of trees) F.tree(B, x, GRADE, z, { h: 5 + ((x * 7 + z) % 3), r: 2.2, leaf: 'leaf_mid', cat: 'context', clusters: 6 });
  });
}

// ---------------------------------------------------------------------------- renovated landscape
export function buildLandscape(B) {
  B.scope({ variant: 'new', level: 'SITE', cat: 'site' }, () => {
    const y = GRADE;
    B.prism(YARD, y, y + 0.02, 'gravel');
    // boundary walls: basalt base, warm render, bronze coping
    const skinBands = [[y, y + 0.45, 'ext_base'], [y + 0.45, y + 2.1, 'plaster_warm']];
    const W = (p, q, ops, side = 1) => segWall(B, p, q, { y0: y, y1: y + 2.1, t: 0.24, at: 0, core: 'plaster_warm', skin: { side, t: 0.04, bands: skinBands }, openings: ops });
    W([12.4, -0.25], [14.0, -0.35], [{ a: 0.25, b: 1.35, y0: y, y1: y + 2.1, kind: 'void' }], -1);
    W([14.0, -0.35], [14.9, 14.5], [], 1);
    W([14.9, 14.5], [14.9, 17.3], [], 1);
    W([14.9, 17.3], [11.1, 18.0], [], 1);
    W([11.1, 18.0], [0.15, 20.1], [], 1);
    const gw = W([0.15, 20.1], [-0.75, 12.75], [{ a: 3.45, b: 4.95, y0: y, y1: y + 2.1, kind: 'void' }], 1);
    void gw;
    // copings
    const coping = (p, q) => segWall(B, p, q, { y0: y + 2.1, y1: y + 2.15, t: 0.3, core: 'bronze_dark', collide: false });
    coping([14.0, -0.35], [14.9, 14.5]); coping([14.9, 14.5], [14.9, 17.3]); coping([14.9, 17.3], [11.1, 18.0]); coping([11.1, 18.0], [0.15, 20.1]);
    // entrance gate (west, toward the road): teak slatted pivot door under a slim canopy
    const gz0 = 15.25, gz1 = 16.7;
    const gx = (z) => -0.75 + (z - 12.75) * (0.9 / 7.35);
    const xg = gx((gz0 + gz1) / 2);
    for (let z = gz0 + 0.06; z < gz1 - 0.05; z += 0.11) B.box(xg - 0.03 + 0.35, xg + 0.03 + 0.35, y + 0.05, y + 2.0, z, z + 0.07, 'teak');
    B.box(xg + 0.3, xg + 0.42, y + 2.0, y + 2.08, gz0, gz1, 'bronze_dark');
    B.box(xg - 0.55, xg + 0.75, y + 2.6, y + 2.68, gz0 - 0.3, gz1 + 0.3, 'teak');
    B.box(xg - 0.56, xg + 0.76, y + 2.68, y + 2.71, gz0 - 0.31, gz1 + 0.31, 'bronze_dark');
    B.box(xg - 0.1, xg + 0.1, y, y + 2.6, gz0 - 0.2, gz0 - 0.05, 'ext_base');
    B.box(xg - 0.1, xg + 0.1, y, y + 2.6, gz1 + 0.05, gz1 + 0.2, 'ext_base');
    B.box(xg - 0.06, xg + 0.06, y + 2.2, y + 2.4, gz1 + 0.21, gz1 + 0.3, 'light', { cat: 'light' });

    // paving: entry court, path, east landing, front of the elder's room
    const pave = (pts) => B.prism(pts, y + 0.02, y + 0.035, 'paving');
    pave([[-0.6, 12.8], [3.3, 12.8], [3.3, 17.6], [-0.2, 17.6]]);
    pave([[3.3, 17.0], [12.2, 17.0], [12.2, 17.6], [3.3, 17.6]]);
    pave([[8.9, 12.8], [12.4, 12.8], [12.4, 15.0], [8.9, 15.0]]);
    pave([[12.4, 12.8], [14.6, 12.8], [14.6, 15.0], [12.4, 15.0]]);
    // planting beds in front of the house
    B.box(-0.4, 0.4, y + 0.02, y + 0.06, 12.8, 13.25, 'soil');
    B.box(0.4, 3.1, y + 0.02, y + 0.35, 12.8, 13.25, 'ext_base');
    for (let x = 0.7; x < 3.1; x += 0.55) F.shrub(B, x, y + 0.35, 13.03, 0.28, 'leaf_dark');
    B.box(8.9, 11.6, y + 0.02, y + 0.35, 12.8, 13.25, 'ext_base');
    for (let x = 9.2; x < 11.6; x += 0.55) F.shrub(B, x, y + 0.35, 13.03, 0.28, 'leaf_dark');
    // reflecting pool on the axis of the main hall
    // raised basin: basalt rim 36 cm high (a seat edge), water 6 cm below the rim
    const rim = y + 0.36;
    B.box(3.1, 8.9, y, rim, 14.85, 15.15, 'ext_base');
    B.box(3.1, 8.9, y, rim, 16.85, 17.15, 'ext_base');
    B.box(3.1, 3.4, y, rim, 15.15, 16.85, 'ext_base');
    B.box(8.6, 8.9, y, rim, 15.15, 16.85, 'ext_base');
    B.box(3.4, 8.6, y + 0.03, rim - 0.06, 15.15, 16.85, 'water');
    B.collider(3.4, 8.6, y, y + 1.2, 15.15, 16.85);
    B.walkFlat(3.1, 8.9, 14.85, 15.15, rim); B.walkFlat(3.1, 8.9, 16.85, 17.15, rim);
    // stone island with a sculptural pine at the pool's west end
    B.cyl(4.35, 16.0, y + 0.03, rim + 0.04, 0.55, 'boulder', { seg: 9 });
    F.tree(B, 4.35, rim + 0.02, 16.0, { kind: 'pine', h: 3.6, r: 1.9, lean: 1.0, pads: 7 });
    // moss garden (south-west) with boulders
    B.prism([[-0.2, 17.6], [3.3, 17.6], [3.3, zSouth(3.3) - 0.15], [0.12, zSouth(0.12) - 0.15]], y + 0.02, y + 0.06, 'moss');
    F.boulder(B, 1.1, y, 18.6, 0.75); F.boulder(B, 2.2, y, 18.9, 0.5); F.boulder(B, 0.5, y, 19.3, 0.4);
    F.tree(B, 2.6, y, 18.5, { kind: 'round', h: 4.2, r: 1.8, leaf: 'leaf_autumn', leaf2: 'leaf_light', clusters: 6 });
    for (const [x, z] of [[0.3, 18.0], [1.8, 18.0], [3.0, 19.2]]) F.grasses(B, x, y + 0.05, z, 0.35);
    // bamboo screen along the south wall
    B.prism([[3.3, 17.6], [10.8, 17.6], [10.8, zSouth(10.8) - 0.15], [3.3, zSouth(3.3) - 0.15]], y + 0.02, y + 0.06, 'soil');
    for (let x = 3.8; x < 10.8; x += 1.25) F.tree(B, x, y, (17.6 + zSouth(x)) / 2, { kind: 'bamboo', h: 5.5, r: 0.9, n: 7 });
    // east lawn with an osmanthus (桂花) tree
    B.prism([[8.9, 15.0], [14.65, 15.0], [14.65, 17.25], [12.2, 17.6], [12.2, 17.0], [8.9, 17.0]], y + 0.02, y + 0.045, 'grass');
    F.tree(B, 12.6, y, 16.1, { kind: 'round', h: 5.2, r: 2.3, leaf: 'leaf_dark', leaf2: 'leaf_mid', clusters: 8 });
    F.boulder(B, 10.4, y, 16.2, 0.45);
    // east service passage: gravel, stepping stones, bamboo against the boundary
    for (let z = 0.6; z < 12.5; z += 0.85) B.box(12.9, 13.6, y + 0.02, y + 0.06, z, z + 0.5, 'paving');
    for (let z = 1.0; z < 12.5; z += 1.6) F.tree(B, 14.25, y, z, { kind: 'bamboo', h: 5.0, r: 0.5, n: 5 });
    // driveway setts in front of the garage
    B.box(-3.3, -0.15, y + 0.04, y + 0.055, 0.25, 5.85, 'setts');
    // lighting: bollards along the path, uplights on the façade piers
    for (const x of [4.5, 6.6, 8.6, 10.6]) F.bollard(B, x, y + 0.035, 17.45);
    for (const x of [0.15, 4.35, 9.1, 12.15]) B.cyl(x, 12.95, y + 0.035, y + 0.05, 0.07, 'light', { cat: 'light', seg: 12 });
  });
  B.lamp('SITE', 6.0, 3.9, 13.8, 0.6, { variant: 'new', tag: 'porch' });
  B.lamp('SITE', 4.4, -0.6, 16.6, 0.5, { variant: 'new', tag: 'yard' });
}

// ---------------------------------------------------------------------------- existing condition
export function buildExisting(B) {
  B.scope({ variant: 'old', level: 'SITE', cat: 'site' }, () => {
    const y = GRADE;
    B.prism(YARD, y, y + 0.03, 'old_concrete');
    const W = (p, q, ops, side = 1) => segWall(B, p, q, { y0: y, y1: y + 2.0, t: 0.24, core: 'old_paint', skin: { side, t: 0.03, bands: [[y, y + 2.0, 'old_paint']] }, openings: ops });
    W([12.4, -0.25], [14.0, -0.35], [], -1);
    W([14.0, -0.35], [14.9, 14.5], [], 1);
    W([14.9, 14.5], [14.9, 17.3], [], 1);
    W([14.9, 17.3], [11.1, 18.0], [], 1);
    W([11.1, 18.0], [0.15, 20.1], [], 1);
    W([0.15, 20.1], [-0.75, 12.75], [{ a: 3.45, b: 4.95, y0: y, y1: y + 2.0, kind: 'void' }], 1);
    // old steel gate
    const gx = -0.75 + (15.97 - 12.75) * (0.9 / 7.35);
    B.box(gx + 0.05, gx + 0.1, y + 0.05, y + 1.85, 15.25, 16.7, 'steel_dark', { collide: true });
    // original NW planter (green outline on p.1)
    const arc = [[-0.1, 0.0], [-0.9, 0.05], [-1.35, 0.35], [-1.6, 0.9], [-1.62, 1.6], [-1.55, 2.3], [-1.2, 2.75], [-0.6, 2.9], [-0.1, 2.9]];
    B.prism(arc, y, y + 0.55, 'old_concrete');
    for (const z of [0.6, 1.45, 2.3]) F.shrub(B, -0.8, y + 0.5, z, 0.45, 'leaf_mid');
    // untended trees
    F.tree(B, 12.6, y, 16.1, { kind: 'round', h: 4.6, r: 1.9, leaf: 'leaf_mid', clusters: 6 });
    F.tree(B, 1.2, y, 18.4, { kind: 'round', h: 3.8, r: 1.6, leaf: 'leaf_light', clusters: 5 });
  });

  // Existing house massing: original outline, assumed same storey heights (structure retained)
  const levels = [['B1', GRADE, 0, [[GRADE, 0, 'old_concrete']]], ['L1', 0, 4.5, [[0, 4.5, 'tile_white']]], ['L2', 4.5, 8.0, [[4.5, 8, 'tile_white']]], ['L3', 8.0, 11.5, [[8, 11.5, 'tile_white']]]];
  const [A, Bq, C, D] = OLD_OUTLINE;
  for (const [lvl, y0, y1, bands] of levels) {
    B.scope({ variant: 'old', level: lvl, cat: 'struct' }, () => {
      const r = (y0 + y1) / 2 > 0;
      const rel = (a, b) => [y0 + a, y0 + b];
      const winOld = (a, b, h0 = 1.0, h1 = 2.5) => { const [p, q] = rel(h0, h1); return { a, b, y0: p, y1: q, kind: 'window', frame: 'alu', glass: 'glass_blue', fw: 0.04, mull: 2 }; };
      const sk = (side) => ({ side, t: 0.03, bands });
      const opts = (ops) => ({ y0, y1, t: 0.24, at: 0.12, core: 'old_paint', skin: sk(-1), openings: r ? ops : [] });
      // north
      segWall(B, A, Bq, { ...opts([winOld(1.2, 2.6), winOld(5.2, 8.2, 0.9, 2.7), winOld(9.8, 11.2)]), trimA: 0.24, trimB: 0.24 });
      // east
      segWall(B, Bq, C, { ...opts(lvl === 'L1' ? [] : [winOld(4.2, 5.4, 1.1, 2.3)]) });
      // south: entrance doors on 1F, windows above
      const southOps = lvl === 'L1'
        ? [winOld(1.0, 2.9, 0.6, 2.6), { a: 4.0, b: 7.6, y0: 0, y1: 2.8, kind: 'glassdoor', leaves: 4, frame: 'alu' }, winOld(9.8, 11.7, 0.6, 2.6)]
        : [winOld(1.0, 2.9), winOld(4.6, 7.0, 0, 2.5), winOld(9.8, 11.7)];
      segWall(B, C, D, { ...opts(southOps), trimA: 0.24, trimB: 0.24 });
      // west (slanted): garage roller shutter at grade, small windows above
      const westOps = lvl === 'B1'
        ? [{ a: 7.0, b: 12.3, y0: GRADE, y1: 0, kind: 'void' }]
        : lvl === 'L1' ? [{ a: 7.0, b: 12.3, y0: 0, y1: 0.8, kind: 'void' }, winOld(2.0, 3.2, 1.2, 2.4)] : [winOld(2.0, 3.2), winOld(8.6, 10.0)];
      segWall(B, D, A, { ...opts(westOps), openings: westOps });
    });
  }
  B.scope({ variant: 'old', level: 'B1', cat: 'struct' }, () => {
    // roller shutter
    const len = Math.hypot(A[0] - D[0], A[1] - D[1]), ang = Math.atan2(A[1] - D[1], A[0] - D[0]);
    B.at(D[0], 0, D[1], -ang, () => B.box(7.0, 12.3, GRADE, 0.8, 0.1, 0.14, 'roller', { collide: true }));
    void len;
  });
  // floors & roof (polygon inset from the outline)
  const inset = [[0.14, 0.14], [12.16, 0.14], [12.06, 12.56], [-0.54, 12.42]];
  const slab = (lvl, top, th, mat, cat = 'struct') => B.scope({ variant: 'old', level: lvl, cat }, () => {
    B.prism(inset, top - th, top, mat);
    B.walkFlat(0.2, 12.0, 0.2, 12.4, top, 'old');
  });
  slab('B1', GRADE + 0.02, 0.1, 'old_concrete');
  slab('L1', 0, 0.25, 'old_concrete');
  slab('L2', 4.5, 0.22, 'old_concrete');
  slab('L3', 8.0, 0.22, 'old_concrete');
  slab('L3', 11.5, 0.22, 'old_concrete', 'roof');
  B.scope({ variant: 'old', level: 'L3', cat: 'roof' }, () => {
    const pts = OLD_OUTLINE;
    for (let i = 0; i < 4; i++) segWall(B, pts[i], pts[(i + 1) % 4], { y0: 11.5, y1: 12.4, t: 0.2, at: 0.1, core: 'old_paint', skin: { side: -1, t: 0.03, bands: [[11.5, 12.4, 'tile_white']] } });
    // stair housing, water tank and solar heater typical of the period
    B.box(4.5, 8.9, 11.5, 14.3, -0.1, 3.4, 'old_paint');
    B.box(4.45, 8.95, 14.3, 14.45, -0.15, 3.45, 'old_concrete');
    B.box(6.2, 7.1, 11.5, 13.6, 3.38, 3.42, 'steel_dark');
    B.at(10.6, 0, 2.0, 0, () => { B.cyl(0, 0, 12.3, 13.4, 0.55, 'chrome', { seg: 20 }); B.box(-0.6, 0.6, 11.5, 12.3, -0.4, 0.4, 'steel_dark'); });
    for (let i = 0; i < 6; i++) B.at(1.0 + i * 0.5, 12.3, 1.5, 0, () => { B.box(-0.2, 0.2, 0, 0.04, -1.0, 1.0, 'glass_blue', { cat: 'glass' }); });
  });
  // old balconies with stainless rod railings
  for (const [lvl, top] of [['L2', 4.5], ['L3', 8.0]]) {
    B.scope({ variant: 'old', level: lvl, cat: 'struct' }, () => {
      B.slab(3.1, 8.9, 12.7, 14.3, top, 0.16, 'old_concrete');
      B.box(3.1, 8.9, top, top + 0.15, 14.15, 14.3, 'tile_white');
      for (let x = 3.2; x < 8.85; x += 0.14) B.box(x, x + 0.02, top + 0.15, top + 1.05, 14.21, 14.23, 'chrome');
      B.box(3.1, 8.9, top + 1.05, top + 1.1, 14.18, 14.26, 'chrome');
      B.collider(3.1, 8.9, top, top + 1.1, 14.15, 14.3, 'old');
    });
  }
  // old porch & steps (same layout as p.1)
  B.scope({ variant: 'old', level: 'L1', cat: 'struct' }, () => {
    B.box(3.1, 8.9, GRADE, 0, 12.7, 14.8, 'old_concrete');
    B.walkFlat(3.1, 8.9, 12.7, 14.8, 0, 'old');
    flight(B, { x0: 0.4, x1: 3.1, z0: 13.3, z1: 14.8, dir: '+x', y0: GRADE, y1: 0, n: 9, tread: 'old_concrete', body: 'old_concrete' });
    flight(B, { x0: 8.9, x1: 11.6, z0: 13.3, z1: 14.8, dir: '-x', y0: GRADE, y1: 0, n: 9, tread: 'old_concrete', body: 'old_concrete' });
  });
  B.lamp('L1', 6.0, 2.5, 8.0, 0.6, { variant: 'old' });
  B.lamp('L2', 6.0, 6.5, 8.0, 0.5, { variant: 'old' });
  B.label('L1', 6.0, 2.0, 7.0, 'Existing house — massing only', '原始建筑（体量）', { variant: 'old', spawn: [6.0, 0, 11.0, 0] });
  void FACE;
}

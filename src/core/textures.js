// Procedural, tileable canvas textures. No external image assets are needed,
// which keeps the app small, offline-capable and fast to load on phones.
import * as THREE from 'three';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tileable value noise. Coordinates are in "cells"; the pattern repeats every `period` cells.
class Noise {
  constructor(seed, period = 32) {
    const r = rng(seed);
    this.p = period;
    this.v = new Float32Array(period * period);
    for (let i = 0; i < this.v.length; i++) this.v[i] = r();
  }
  at(x, y) {
    const p = this.p;
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const x0 = ((xi % p) + p) % p, y0 = ((yi % p) + p) % p;
    const x1 = (x0 + 1) % p, y1 = (y0 + 1) % p;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = this.v[y0 * p + x0], b = this.v[y0 * p + x1];
    const c = this.v[y1 * p + x0], d = this.v[y1 * p + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  fbm(x, y, oct = 4) {
    let s = 0, amp = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) {
      s += amp * this.at(x * f, y * f);
      n += amp; amp *= 0.5; f *= 2;
    }
    return s / n;
  }
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Fill a canvas pixel-by-pixel. fn(u, v, x, y) returns [r, g, b] in 0..255 and an optional height in 0..1.
function paint(size, fn, wantHeight = false, h = size) {
  const c = canvas(size, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, h);
  const d = img.data;
  let hc = null, hd = null, himg = null;
  if (wantHeight) {
    hc = canvas(size, h);
    const hctx = hc.getContext('2d');
    himg = hctx.createImageData(size, h);
    hd = himg.data;
  }
  const out = [0, 0, 0, 0.5];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < size; x++) {
      out[3] = 0.5;
      fn(x / size, y / h, x, y, out);
      const i = (y * size + x) * 4;
      d[i] = out[0]; d[i + 1] = out[1]; d[i + 2] = out[2]; d[i + 3] = 255;
      if (hd) {
        const g = Math.max(0, Math.min(255, out[3] * 255));
        hd[i] = hd[i + 1] = hd[i + 2] = g; hd[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  if (hc) hc.getContext('2d').putImageData(himg, 0, 0);
  return { color: c, height: hc };
}

const clamp = (v, a = 0, b = 255) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;

function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function pair(p) {
  return { map: tex(p.color, true), bump: p.height ? tex(p.height, false) : null };
}

// ---------------------------------------------------------------------------
// Generators. Each returns { map, bump } where map is sRGB colour.
// `S` is the resolution (power of two). Mobile passes a smaller S.
// ---------------------------------------------------------------------------

export function plaster(S, base = [236, 231, 223], seed = 3) {
  const n = new Noise(seed, 16);
  const n2 = new Noise(seed + 7, 64);
  return pair(paint(S, (u, v, x, y, o) => {
    const f = n.fbm(u * 16, v * 16, 4);
    const g = n2.at(u * 64, v * 64);
    const k = (f - 0.5) * 10 + (g - 0.5) * 4;
    o[0] = clamp(base[0] + k); o[1] = clamp(base[1] + k); o[2] = clamp(base[2] + k * 0.95);
    o[3] = 0.5 + (f - 0.5) * 0.6 + (g - 0.5) * 0.3;
  }, true));
}

// Travertine. joints: {w, h} in fractions of the tile (e.g. 0.25 = 4 courses), stagger boolean.
export function travertine(S, opts = {}) {
  const { base = [214, 203, 186], courses = 4, cols = 2, stagger = true, joint = 0.004, seed = 11, jointShade = 0.72 } = opts;
  const n = new Noise(seed, 16), pores = new Noise(seed + 3, 128), band = new Noise(seed + 5, 8);
  const r = rng(seed);
  const tint = Array.from({ length: courses * cols * 2 }, () => (r() - 0.5) * 14);
  return pair(paint(S, (u, v, x, y, o) => {
    const row = Math.floor(v * courses);
    const off = stagger && row % 2 ? 0.5 / cols : 0;
    const uu = (u + off) % 1;
    const col = Math.floor(uu * cols);
    const fu = uu * cols - col, fv = v * courses - row;
    const ju = Math.min(fu, 1 - fu) / cols, jv = Math.min(fv, 1 - fv) / courses;
    const isJoint = ju < joint || jv < joint;
    // horizontal vein bands typical of vein-cut travertine
    const bands = Math.sin((v * courses * 9 + band.fbm(u * 8, v * 8, 3) * 5) * Math.PI) * 0.5 + 0.5;
    const f = n.fbm(u * 16, v * 16, 4);
    const p = pores.at(u * 128, v * 128);
    let k = (f - 0.5) * 18 + (bands - 0.5) * 12 + tint[(row * cols + col) % tint.length];
    let hgt = 0.6 + (f - 0.5) * 0.2;
    if (p > 0.83) { k -= 34 * (p - 0.83) / 0.17; hgt -= 0.35; }
    if (isJoint) { o[0] = base[0] * jointShade; o[1] = base[1] * jointShade; o[2] = base[2] * jointShade; o[3] = 0.1; return; }
    o[0] = clamp(base[0] + k); o[1] = clamp(base[1] + k * 0.95); o[2] = clamp(base[2] + k * 0.85);
    o[3] = hgt;
  }, true));
}

export function basalt(S, opts = {}) {
  const { base = [62, 60, 57], courses = 6, seed = 21 } = opts;
  const n = new Noise(seed, 32), sp = new Noise(seed + 1, 256);
  return pair(paint(S, (u, v, x, y, o) => {
    const fv = v * courses - Math.floor(v * courses);
    const row = Math.floor(v * courses);
    const uu = (u + (row % 2 ? 0.37 : 0)) % 1;
    const fu = uu * 2 - Math.floor(uu * 2);
    const joint = Math.min(fv, 1 - fv) < 0.012 * courses / 6 || Math.min(fu, 1 - fu) < 0.006;
    const f = n.fbm(u * 32, v * 32, 4);
    const s = sp.at(u * 256, v * 256);
    let k = (f - 0.5) * 16 + (s > 0.78 ? 14 : 0) - (s < 0.1 ? 8 : 0);
    if (joint) { o[0] = 34; o[1] = 33; o[2] = 31; o[3] = 0.15; return; }
    o[0] = clamp(base[0] + k); o[1] = clamp(base[1] + k); o[2] = clamp(base[2] + k);
    o[3] = 0.55 + (f - 0.5) * 0.5;
  }, true));
}

// Wood planks. planks: number of planks across `u`; lengthDiv: number of segments along v.
export function wood(S, opts = {}) {
  const { base = [176, 136, 94], dark = [128, 92, 60], planks = 8, lengthDiv = 2, seed = 31, gap = 0.003, grain = 1, vertical = false } = opts;
  const n = new Noise(seed, 16), g = new Noise(seed + 9, 64), r = rng(seed);
  const tints = Array.from({ length: planks * lengthDiv * 2 }, () => (r() - 0.5) * 0.28);
  const offs = Array.from({ length: planks }, () => r());
  return pair(paint(S, (u0, v0, x, y, o) => {
    const u = vertical ? v0 : u0, v = vertical ? u0 : v0;
    const p = Math.floor(u * planks);
    const fu = u * planks - p;
    const vv = (v + offs[p]) % 1;
    const seg = Math.floor(vv * lengthDiv);
    const fv = vv * lengthDiv - seg;
    const t = tints[(p * lengthDiv + seg) % tints.length];
    const edge = Math.min(fu, 1 - fu) / planks < gap || (lengthDiv > 1 && Math.min(fv, 1 - fv) / lengthDiv < gap * 0.6);
    // grain: stretched noise along v with ring-like bands
    const w = g.fbm(fu * 6 + p * 3.1, vv * 1.2 * grain, 3);
    const rings = Math.sin((fu * 22 + w * 9 + p) * Math.PI) * 0.5 + 0.5;
    const fine = n.at(fu * 40 + p * 7, vv * 3);
    let m = clamp(0.5 + t + (rings - 0.5) * 0.45 * grain + (fine - 0.5) * 0.25, 0, 1);
    if (edge) { o[0] = dark[0] * 0.6; o[1] = dark[1] * 0.6; o[2] = dark[2] * 0.6; o[3] = 0.1; return; }
    o[0] = clamp(mix(dark[0], base[0], m)); o[1] = clamp(mix(dark[1], base[1], m)); o[2] = clamp(mix(dark[2], base[2], m));
    o[3] = 0.55 + (rings - 0.5) * 0.15;
  }, true));
}

export function marble(S, opts = {}) {
  const { base = [238, 235, 230], vein = [150, 146, 140], seed = 41, scale = 3, strength = 1 } = opts;
  const n = new Noise(seed, 16);
  return pair(paint(S, (u, v, x, y, o) => {
    const t = n.fbm(u * 4 * scale / 3, v * 4 * scale / 3, 5);
    const s = Math.abs(Math.sin((u * 2 + v * 3 + t * 6) * Math.PI));
    const vv = Math.pow(1 - s, 10) * strength;
    const cloud = (n.fbm(u * 8 + 3, v * 8 + 1, 3) - 0.5) * 10;
    o[0] = clamp(mix(base[0] + cloud, vein[0], vv)); o[1] = clamp(mix(base[1] + cloud, vein[1], vv)); o[2] = clamp(mix(base[2] + cloud, vein[2], vv));
    o[3] = 0.5;
  }, false));
}

export function terrazzo(S, opts = {}) {
  const { base = [224, 219, 211], chips = [[160, 150, 140], [120, 112, 104], [240, 238, 232], [196, 168, 140]], seed = 51, density = 900 } = opts;
  const c = canvas(S, S); const ctx = c.getContext('2d');
  ctx.fillStyle = `rgb(${base.join(',')})`; ctx.fillRect(0, 0, S, S);
  const r = rng(seed);
  const k = S / 512;
  for (let i = 0; i < density; i++) {
    const col = chips[Math.floor(r() * chips.length)];
    ctx.fillStyle = `rgb(${col.join(',')})`;
    const x = r() * S, y = r() * S, s = (1 + r() * 4) * k;
    ctx.beginPath();
    for (let j = 0; j < 5; j++) {
      const a = (j / 5) * Math.PI * 2 + r();
      const rr = s * (0.6 + r() * 0.6);
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      j ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  return { map: tex(c), bump: null };
}

// Generic speckle/mottle used for concrete, granite, gravel, asphalt, rubber.
export function speckle(S, opts = {}) {
  const { base = [160, 156, 150], amp = 18, speck = 0.12, speckAmp = 40, seed = 61, cells = 32, joints = null } = opts;
  const n = new Noise(seed, cells), sp = new Noise(seed + 2, 256);
  return pair(paint(S, (u, v, x, y, o) => {
    if (joints) {
      const fu = u * joints[0] - Math.floor(u * joints[0]);
      const row = Math.floor(v * joints[1]);
      const fv = v * joints[1] - row;
      const fu2 = (u * joints[0] + (row % 2 ? 0.5 : 0)) % 1;
      const ju = joints[2] ? Math.min(fu2, 1 - fu2) : Math.min(fu, 1 - fu);
      if (ju < 0.012 * joints[0] / 2 || Math.min(fv, 1 - fv) < 0.012 * joints[1] / 2) {
        o[0] = base[0] * 0.55; o[1] = base[1] * 0.55; o[2] = base[2] * 0.55; o[3] = 0.1; return;
      }
    }
    const f = n.fbm(u * cells, v * cells, 4);
    const s = sp.at(u * 256, v * 256);
    let k = (f - 0.5) * amp * 2;
    if (s > 1 - speck) k += speckAmp * ((s - (1 - speck)) / speck);
    if (s < speck * 0.5) k -= speckAmp * 0.6;
    o[0] = clamp(base[0] + k); o[1] = clamp(base[1] + k); o[2] = clamp(base[2] + k);
    o[3] = 0.5 + (f - 0.5) * 0.6 + (s - 0.5) * 0.3;
  }, true));
}

export function grass(S, seed = 71) {
  const n = new Noise(seed, 32), b = new Noise(seed + 4, 256);
  return pair(paint(S, (u, v, x, y, o) => {
    const f = n.fbm(u * 32, v * 32, 4);
    const bl = b.at(u * 256, v * 128);
    const k = (f - 0.5) * 50 + (bl - 0.5) * 34;
    o[0] = clamp(86 + k * 0.6); o[1] = clamp(110 + k); o[2] = clamp(62 + k * 0.4);
    o[3] = 0.5 + (bl - 0.5) * 0.7;
  }, true));
}

export function fabric(S, opts = {}) {
  const { base = [235, 230, 222], weave = 128, amp = 14, seed = 81 } = opts;
  const n = new Noise(seed, 16);
  return pair(paint(S, (u, v, x, y, o) => {
    const a = Math.sin(u * weave * Math.PI * 2) * Math.sin(v * weave * Math.PI * 2);
    const slub = n.fbm(u * 16, v * 64, 3);
    const k = a * amp * 0.5 + (slub - 0.5) * amp;
    o[0] = clamp(base[0] + k); o[1] = clamp(base[1] + k); o[2] = clamp(base[2] + k);
    o[3] = 0.5 + a * 0.3;
  }, true));
}

// Hand-knotted rug: border + softly mottled field. Uses its own 0..1 UVs.
export function rug(S, field, border, seed = 91) {
  const n = new Noise(seed, 8), w = new Noise(seed + 1, 256);
  return { map: tex(paint(S, (u, v, x, y, o) => {
    const e = Math.min(u, 1 - u, v, 1 - v);
    const f = n.fbm(u * 8, v * 8, 4);
    const k = (f - 0.5) * 22 + (w.at(u * 256, v * 256) - 0.5) * 10;
    let c = field;
    if (e < 0.045) c = border;
    else if (e < 0.055) c = field.map((x) => x * 0.86);
    o[0] = clamp(c[0] + k); o[1] = clamp(c[1] + k); o[2] = clamp(c[2] + k);
  }).color), bump: null };
}

export function seamRoof(S, seed = 101) {
  const n = new Noise(seed, 16);
  return pair(paint(S, (u, v, x, y, o) => {
    const fu = u * 4 - Math.floor(u * 4);
    const seam = Math.min(fu, 1 - fu) < 0.018;
    const f = n.fbm(u * 8, v * 8, 3);
    const k = (f - 0.5) * 8;
    if (seam) { o[0] = 88; o[1] = 90; o[2] = 92; o[3] = 1; return; }
    o[0] = clamp(60 + k); o[1] = clamp(63 + k); o[2] = clamp(66 + k);
    o[3] = 0.3;
  }, true));
}

export function mosaic(S, seed = 111) {
  const r = rng(seed);
  const N = 24;
  const tints = Array.from({ length: N * N }, () => (r() - 0.5) * 16);
  return pair(paint(S, (u, v, x, y, o) => {
    const cx = Math.floor(u * N), cy = Math.floor(v * N);
    const fu = u * N - cx, fv = v * N - cy;
    if (fu < 0.08 || fv < 0.08) { o[0] = 170; o[1] = 168; o[2] = 160; o[3] = 0.2; return; }
    const t = tints[cy * N + cx];
    o[0] = clamp(226 + t); o[1] = clamp(224 + t); o[2] = clamp(216 + t); o[3] = 0.6;
  }, true));
}

export function acoustic(S) {
  return pair(paint(S, (u, v, x, y, o) => {
    const fu = u * 16 - Math.floor(u * 16);
    const slot = fu > 0.8;
    const k = slot ? -60 : 0;
    o[0] = clamp(96 + k); o[1] = clamp(78 + k); o[2] = clamp(64 + k);
    o[3] = slot ? 0.05 : 0.6;
  }, true));
}

// Ink-wash landscape painting for the main-hall screen (中堂). Uses its own UVs.
export function inkPainting(W, H, seed = 7) {
  const c = canvas(W, H); const ctx = c.getContext('2d');
  // aged xuan paper
  const n = new Noise(seed, 16);
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = n.fbm(x / W * 12, y / H * 24, 3);
    const i = (y * W + x) * 4;
    img.data[i] = 236 + (f - 0.5) * 12; img.data[i + 1] = 228 + (f - 0.5) * 12; img.data[i + 2] = 210 + (f - 0.5) * 10; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const rn = new Noise(seed + 9, 32);
  const r = rng(seed);
  // mountain ranges, far to near
  const layers = [
    { y: 0.42, amp: 0.22, a: 0.18, f: 2.2 },
    { y: 0.55, amp: 0.2, a: 0.3, f: 3.1 },
    { y: 0.7, amp: 0.16, a: 0.5, f: 4.3 },
    { y: 0.84, amp: 0.1, a: 0.78, f: 6.0 },
  ];
  layers.forEach((L, li) => {
    const off = r() * 20;
    for (let x = 0; x < W; x++) {
      const t = x / W;
      const ridge = L.y * H - (rn.fbm(t * L.f + off, li * 3.3, 5) - 0.35) * L.amp * H * 1.6;
      // fade to mist below the ridge
      const grad = ctx.createLinearGradient(0, ridge, 0, ridge + H * 0.22);
      grad.addColorStop(0, `rgba(28,28,30,${L.a})`);
      grad.addColorStop(1, 'rgba(28,28,30,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, ridge, 1, H * 0.22);
    }
  });
  // a few pine silhouettes on the nearest ridge
  ctx.fillStyle = 'rgba(25,25,27,0.85)';
  for (let i = 0; i < 5; i++) {
    const x = W * (0.12 + r() * 0.3), y = H * (0.66 + r() * 0.08), s = W * (0.02 + r() * 0.02);
    ctx.fillRect(x, y - s * 3, s * 0.12, s * 3);
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + (r() - 0.5) * s, y - s * (1 + k * 0.6), s * (1 - k * 0.18), s * 0.18, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // moon and seal
  ctx.fillStyle = 'rgba(180,60,40,0.85)';
  ctx.fillRect(W * 0.82, H * 0.16, W * 0.06, W * 0.06);
  ctx.fillStyle = 'rgba(40,40,40,0.75)';
  for (let i = 0; i < 6; i++) ctx.fillRect(W * 0.86, H * (0.24 + i * 0.03), W * 0.012, H * 0.018);
  ctx.strokeStyle = 'rgba(30,30,30,0.18)'; ctx.lineWidth = W * 0.004;
  ctx.beginPath(); ctx.arc(W * 0.3, H * 0.2, W * 0.07, 0, Math.PI * 2); ctx.stroke();
  return { map: tex(c), bump: null };
}

// A simple vertical-board timber texture for exterior cladding & screens.
export function boards(S, opts = {}) {
  return wood(S, { planks: 6, lengthDiv: 1, gap: 0.004, ...opts });
}

// Pale "model-making" texture for context buildings.
export function paper(S) {
  const n = new Noise(5, 16);
  return pair(paint(S, (u, v, x, y, o) => {
    const f = n.fbm(u * 16, v * 16, 3);
    const k = (f - 0.5) * 8;
    o[0] = clamp(232 + k); o[1] = clamp(230 + k); o[2] = clamp(226 + k); o[3] = 0.5;
  }, true));
}

// Starry night gradient is handled by the sky; water ripples:
export function ripples(S, seed = 121) {
  const n = new Noise(seed, 16);
  return pair(paint(S, (u, v, x, y, o) => {
    const f = n.fbm(u * 16, v * 16, 4);
    o[0] = o[1] = o[2] = clamp(f * 255);
    o[3] = f;
  }, true)).bump;
}

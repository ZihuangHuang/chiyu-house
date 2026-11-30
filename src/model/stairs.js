// Parametric stair flights and landings. A flight ascends in direction `dir` across the rectangle
// [x0,x1]×[z0,z1] from height y0 (at the starting edge) to y1 (at the far edge) with `n` risers.
export function flight(B, o) {
  const { x0, x1, z0, z1, dir, y0, y1, n } = o;
  const tread = o.tread ?? 'oak';
  const body = o.body ?? 'plaster';
  const h = (y1 - y0) / n;
  const along = dir[1];             // 'x' or 'z'
  const sgn = dir[0] === '+' ? 1 : -1;
  const L = along === 'x' ? x1 - x0 : z1 - z0;
  const d = L / (n - 1);
  const start = sgn > 0 ? (along === 'x' ? x0 : z0) : (along === 'x' ? x1 : z1);
  for (let i = 1; i < n; i++) {
    const top = y0 + i * h;
    const s0 = start + sgn * (i - 1) * d, s1 = start + sgn * i * d;
    const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
    const nose = 0.025;
    const bottom = top - h - 0.22;
    if (along === 'x') {
      B.box(lo, hi, bottom, top - 0.035, z0, z1, body);
      B.box(lo - (sgn < 0 ? nose : 0), hi + (sgn > 0 ? 0 : 0) + (sgn < 0 ? 0 : 0), top - 0.035, top, z0, z1, tread);
    } else {
      B.box(x0, x1, bottom, top - 0.035, lo, hi, body);
      B.box(x0, x1, top - 0.035, top, lo - (sgn > 0 ? nose : 0) + (sgn > 0 ? nose : 0), hi + (sgn < 0 ? nose : 0) - (sgn < 0 ? nose : 0), tread);
    }
  }
  // walk ramp
  const a0 = start, a1 = start + sgn * L;
  B.walkRamp(x0, x1, z0, z1, along, a0, a1, y0, y1);
  // handrails: list of fixed cross-axis coordinates
  for (const c of o.rails || []) {
    const ra = [along === 'x' ? a0 : c, y0 + 0.9, along === 'x' ? c : a0];
    const rb = [along === 'x' ? a1 : c, y1 + 0.9, along === 'x' ? c : a1];
    B.rod(ra, rb, 0.02, 'bronze', { seg: 8, cat: 'furn' });
  }
}

export function landing(B, x0, x1, z0, z1, y, opts = {}) {
  B.box(x0, x1, y - 0.25, y - 0.035, z0, z1, opts.body ?? 'plaster');
  B.box(x0, x1, y - 0.035, y, z0, z1, opts.tread ?? 'oak');
  B.walkFlat(x0, x1, z0, z1, y);
}

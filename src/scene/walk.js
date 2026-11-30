// First-person walkthrough: keyboard + mouse (pointer lock or drag) on desktop,
// virtual joystick + drag-to-look on touch screens. Collides with walls, glass and large
// furniture; follows floors, ramps and stairs.
import * as THREE from 'three';

// RADIUS 0.2: a 40 cm body passes the 43–45 cm gaps between chairs, tables and walls
const EYE = 1.6, RADIUS = 0.2, STEP_UP = 0.45, STEP_DOWN = 0.65;

export class Walker {
  constructor(camera, dom, hud) {
    this.camera = camera; this.dom = dom; this.hud = hud;
    this.active = false;
    this.pos = new THREE.Vector3();
    this.yaw = 0; this.pitch = 0;
    this.keys = new Set();
    this.move = new THREE.Vector2();
    this.joy = null; this.look = null;
    this.colliders = []; this.walk = [];
    this.feetTarget = 0;
    this._bind();
  }

  setWorld(colliders, walk, variant) {
    const ok = (v) => v === 'both' || v === variant;
    this.colliders = colliders.filter((c) => ok(c.variant));
    this.walk = walk.filter((w) => ok(w.variant));
    // spatial hash of colliders (2 m cells)
    this.grid = new Map();
    for (const c of this.colliders) {
      for (let gx = Math.floor(c.min[0] / 2); gx <= Math.floor(c.max[0] / 2); gx++)
        for (let gz = Math.floor(c.min[2] / 2); gz <= Math.floor(c.max[2] / 2); gz++) {
          const k = gx + ',' + gz;
          if (!this.grid.has(k)) this.grid.set(k, []);
          this.grid.get(k).push(c);
        }
    }
  }

  enter(spawn) {
    const [x, y, z, yaw] = spawn;
    this.pos.set(x, y, z);
    this.feetTarget = y;
    this.yaw = yaw ?? 0; this.pitch = -0.05;
    this.active = true;
    this.keys.clear(); this.move.set(0, 0);
    this.camera.near = 0.05;
    this.fitLens();
    this._apply();
  }
  // About 70° tall, and wider on narrow screens: an upright phone would otherwise see a 37° slot
  // across, so the lens opens (up to 88° tall) to keep about 52° across.
  fitLens() {
    const base = matchMedia('(pointer: coarse)').matches ? 72 : 68;
    const across = Math.tan(THREE.MathUtils.degToRad(26));
    const fit = THREE.MathUtils.radToDeg(2 * Math.atan(across / this.camera.aspect));
    this.camera.fov = Math.min(88, Math.max(base, fit));
    this.camera.updateProjectionMatrix();
  }
  exit() {
    this.active = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
  }

  heightAt(x, z, feet) {
    let best = -Infinity;
    for (const w of this.walk) {
      if (x < w.x0 - 0.02 || x > w.x1 + 0.02 || z < w.z0 - 0.02 || z > w.z1 + 0.02) continue;
      let h;
      if (w.t === 'flat') h = w.y;
      else {
        const a = w.axis === 'x' ? x : z;
        const t = THREE.MathUtils.clamp((a - w.a0) / (w.a1 - w.a0), 0, 1);
        h = w.y0 + (w.y1 - w.y0) * t;
      }
      if (h <= feet + STEP_UP && h >= feet - STEP_DOWN && h > best) best = h;
    }
    return best;
  }

  blocked(x, z, feet) {
    const lo = feet + 0.3, hi = feet + 1.75;
    const k = Math.floor(x / 2) + ',' + Math.floor(z / 2);
    const list = this.grid.get(k);
    if (!list) return null;
    for (const c of list) {
      if (c.max[1] < lo || c.min[1] > hi) continue;
      const cx = Math.max(c.min[0], Math.min(x, c.max[0]));
      const cz = Math.max(c.min[2], Math.min(z, c.max[2]));
      const dx = x - cx, dz = z - cz;
      if (dx * dx + dz * dz < RADIUS * RADIUS) return c;
    }
    return null;
  }

  // Try to move to (x, z); returns true if accepted
  tryMove(x, z) {
    const h = this.heightAt(x, z, this.feetTarget);
    if (h === -Infinity) return false;
    // check the four probe points around the body circle against nearby cells
    for (const [ox, oz] of [[0, 0], [RADIUS, 0], [-RADIUS, 0], [0, RADIUS], [0, -RADIUS]]) {
      const k = Math.floor((x + ox) / 2) + ',' + Math.floor((z + oz) / 2);
      const list = this.grid.get(k);
      if (!list) continue;
      const lo = h + 0.3, hi = h + 1.7;
      for (const c of list) {
        if (c.max[1] < lo || c.min[1] > hi) continue;
        const cx = Math.max(c.min[0], Math.min(x, c.max[0]));
        const cz = Math.max(c.min[2], Math.min(z, c.max[2]));
        const dx = x - cx, dz = z - cz;
        if (dx * dx + dz * dz < RADIUS * RADIUS) return false;
      }
    }
    this.pos.x = x; this.pos.z = z; this.feetTarget = h;
    return true;
  }

  update(dt) {
    if (!this.active) return false;
    dt = Math.min(dt, 0.05);
    let fx = 0, fz = 0;
    const k = this.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) fz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) fz -= 1;
    if (k.has('KeyA')) fx -= 1;
    if (k.has('KeyD')) fx += 1;
    if (k.has('ArrowLeft')) this.yaw += 1.8 * dt;
    if (k.has('ArrowRight')) this.yaw -= 1.8 * dt;
    fx += this.move.x; fz += this.move.y;
    const len = Math.hypot(fx, fz);
    let moved = k.has('ArrowLeft') || k.has('ArrowRight');
    if (len > 0.01) {
      if (len > 1) { fx /= len; fz /= len; }
      const speed = (k.has('ShiftLeft') || k.has('ShiftRight') ? 3.4 : 1.6);
      const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
      // forward = (-sin yaw, -cos yaw)
      const dx = (-s * fz + c * fx) * speed * dt;
      const dz = (-c * fz - s * fx) * speed * dt;
      if (!this.tryMove(this.pos.x + dx, this.pos.z + dz)) {
        if (!this.tryMove(this.pos.x + dx, this.pos.z)) this.tryMove(this.pos.x, this.pos.z + dz);
      }
      moved = true;
    }
    const dy = this.feetTarget - this.pos.y;
    if (Math.abs(dy) > 0.002) { this.pos.y += dy * Math.min(1, dt * 12); moved = true; }
    this._apply();
    return moved;
  }

  _apply() {
    this.camera.position.set(this.pos.x, this.pos.y + EYE, this.pos.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }

  _bind() {
    const dom = this.dom;
    addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      this.keys.add(e.code);
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      this.onInput?.();
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    addEventListener('blur', () => this.keys.clear());

    // mouse look (pointer lock when available, otherwise drag)
    let dragging = false, lx = 0, ly = 0;
    dom.addEventListener('mousedown', (e) => {
      if (!this.active || e.button !== 0) return;
      if (!document.pointerLockElement && dom.requestPointerLock && !matchMedia('(pointer: coarse)').matches) {
        try { const p = dom.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch { /* optional */ }
      }
      dragging = true; lx = e.clientX; ly = e.clientY;
    });
    addEventListener('mouseup', () => { dragging = false; });
    addEventListener('mousemove', (e) => {
      if (!this.active) return;
      let mx = 0, my = 0;
      if (document.pointerLockElement === dom) { mx = e.movementX; my = e.movementY; }
      else if (dragging) { mx = e.clientX - lx; my = e.clientY - ly; lx = e.clientX; ly = e.clientY; }
      else return;
      this.yaw -= mx * 0.0024; this.pitch -= my * 0.0024;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -1.3, 1.3);
      this._apply(); this.onInput?.();
    });

    // touch: left-bottom joystick, elsewhere look
    const joyEl = this.hud.joy, knob = this.hud.knob;
    dom.addEventListener('touchstart', (e) => {
      if (!this.active) return;
      for (const t of e.changedTouches) {
        const leftZone = t.clientX < innerWidth * 0.45 && t.clientY > innerHeight * 0.35;
        if (leftZone && !this.joy) {
          this.joy = { id: t.identifier, x: t.clientX, y: t.clientY };
          joyEl.style.left = t.clientX - 60 + 'px'; joyEl.style.top = t.clientY - 60 + 'px';
          joyEl.classList.add('on'); knob.style.transform = 'translate(0px,0px)';
        } else if (!this.look) {
          this.look = { id: t.identifier, x: t.clientX, y: t.clientY };
        }
      }
      e.preventDefault();
    }, { passive: false });
    dom.addEventListener('touchmove', (e) => {
      if (!this.active) return;
      for (const t of e.changedTouches) {
        if (this.joy && t.identifier === this.joy.id) {
          let dx = t.clientX - this.joy.x, dy = t.clientY - this.joy.y;
          const d = Math.hypot(dx, dy), m = 50;
          if (d > m) { dx *= m / d; dy *= m / d; }
          knob.style.transform = `translate(${dx}px,${dy}px)`;
          this.move.set(dx / m, -dy / m);
        } else if (this.look && t.identifier === this.look.id) {
          const dx = t.clientX - this.look.x, dy = t.clientY - this.look.y;
          this.look.x = t.clientX; this.look.y = t.clientY;
          this.yaw -= dx * 0.005; this.pitch -= dy * 0.005;
          this.pitch = THREE.MathUtils.clamp(this.pitch, -1.3, 1.3);
          this._apply();
        }
      }
      this.onInput?.();
      e.preventDefault();
    }, { passive: false });
    const end = (e) => {
      for (const t of e.changedTouches) {
        if (this.joy && t.identifier === this.joy.id) { this.joy = null; this.move.set(0, 0); joyEl.classList.remove('on'); }
        if (this.look && t.identifier === this.look.id) this.look = null;
      }
    };
    dom.addEventListener('touchend', end);
    dom.addEventListener('touchcancel', end);
  }
}

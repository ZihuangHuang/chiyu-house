// Sky, sun path, image-based lighting, time of day and night lighting.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';

const LAT = THREE.MathUtils.degToRad(25.5);   // coastal south-east China (assumed)
const DECL = THREE.MathUtils.degToRad(-12);    // early November sun
export const CENTER = new THREE.Vector3(6.2, 2, 8.5);

export class Environment {
  constructor(renderer, scene, lib, quality, lamps) {
    this.renderer = renderer; this.scene = scene; this.lib = lib; this.q = quality;
    this.lampDefs = lamps;
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.sky = new Sky();
    this.sky.scale.setScalar(2500);
    const u = this.sky.material.uniforms;
    u.turbidity.value = 5.5; u.rayleigh.value = 1.4; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.82;
    scene.add(this.sky);
    this.skyScene = new THREE.Scene();
    this.skyForEnv = new Sky();
    this.skyForEnv.scale.setScalar(1000);
    this.skyScene.add(this.skyForEnv);

    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    const s = this.sun.shadow;
    s.mapSize.set(quality.shadow, quality.shadow);
    const ext = 21;
    Object.assign(s.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 140 });
    s.bias = -0.0004; s.normalBias = 0.035;
    s.radius = 2;
    scene.add(this.sun, this.sun.target);
    this.sun.target.position.copy(CENTER);

    this.hemi = new THREE.HemisphereLight(0xdfe8f2, 0x6d6152, 0.4);
    scene.add(this.hemi);

    this.pool = [];
    for (let i = 0; i < quality.lamps; i++) {
      const l = new THREE.PointLight(0xffc98f, 0, 11, 1.6);
      l.castShadow = false;
      scene.add(l);
      this.pool.push(l);
    }
    scene.fog = new THREE.Fog(0xcfd8de, 90, 420);
    this.hour = 10.4;
    this.night = 0;
    this._envTimer = null;
    this.envRT = null;
  }

  sunDir(hour) {
    const H = THREE.MathUtils.degToRad((hour - 12) * 15);
    const east = -Math.cos(DECL) * Math.sin(H);
    const north = Math.sin(DECL) * Math.cos(LAT) - Math.cos(DECL) * Math.sin(LAT) * Math.cos(H);
    const up = Math.sin(DECL) * Math.sin(LAT) + Math.cos(DECL) * Math.cos(LAT) * Math.cos(H);
    return new THREE.Vector3(east, up, -north).normalize();
  }

  setTime(hour, { immediateEnv = false } = {}) {
    this.hour = hour;
    const d = this.sunDir(hour);
    const alt = Math.asin(d.y);
    const altDeg = THREE.MathUtils.radToDeg(alt);
    const night = THREE.MathUtils.smoothstep(-altDeg, -1, 7);       // 0 day → 1 night
    const golden = 1 - THREE.MathUtils.smoothstep(altDeg, 4, 26);    // warm low sun
    this.night = night;
    for (const sky of [this.sky, this.skyForEnv]) sky.material.uniforms.sunPosition.value.copy(d);
    const u = this.sky.material.uniforms;
    u.rayleigh.value = THREE.MathUtils.lerp(1.2, 2.6, golden);
    u.turbidity.value = THREE.MathUtils.lerp(5, 9, golden);
    this.skyForEnv.material.uniforms.rayleigh.value = u.rayleigh.value;
    this.skyForEnv.material.uniforms.turbidity.value = u.turbidity.value;

    // sun (or moon at night)
    if (altDeg > -2) {
      this.sun.position.copy(CENTER).addScaledVector(d, 70);
      const warm = new THREE.Color().setHSL(0.08, 0.75, 0.62);
      this.sun.color.set(0xfff6ea).lerp(warm, golden * 0.85);
      this.sun.intensity = 4.0 * THREE.MathUtils.smoothstep(altDeg, -2, 8);
    } else {
      const m = new THREE.Vector3(-0.4, 0.75, -0.5).normalize();
      this.sun.position.copy(CENTER).addScaledVector(m, 70);
      this.sun.color.set(0x9fb4d8);
      this.sun.intensity = 0.22;
    }
    this.hemi.intensity = THREE.MathUtils.lerp(0.28, 0.07, night);
    this.hemi.color.set(0xdfe8f2).lerp(new THREE.Color(0x3a4a6a), night);
    this.hemi.groundColor.set(0x6d6152).lerp(new THREE.Color(0x1a1612), night);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(0.84, 1.2, night) + golden * 0.06;
    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.62, 0.2, night);
    this.scene.fog.color.set(0xcfd8de).lerp(new THREE.Color(0xe8c9a6), golden * 0.6).lerp(new THREE.Color(0x0c1220), night);
    this.lib.setNight(night);
    this.updateLamps();
    clearTimeout(this._envTimer);
    if (immediateEnv) this.updateEnvMap();
    else this._envTimer = setTimeout(() => { this.updateEnvMap(); this.onChange?.(); }, 120);
  }

  updateEnvMap() {
    const old = this.envRT;
    this.envRT = this.pmrem.fromScene(this.skyScene, 0, 0.1, 1000);
    this.scene.environment = this.envRT.texture;
    if (old) old.dispose();
  }

  // Choose which night lamps to light given the current view.
  setLampContext({ variant, floor }) {
    this.ctx = { variant, floor };
    this.updateLamps();
  }
  // While walking, the few lights follow the walker: the lamps nearest to them, on their own floor
  // first (otherwise rooms away from the ground floor stay dark at night).
  setLampFocus(pos) {
    this.focus = pos ? pos.clone() : null;
    this.updateLamps();
  }
  updateLamps() {
    const ctx = this.ctx || { variant: 'new', floor: 'ALL' };
    let cands = this.lampDefs.filter((l) => (l.variant === ctx.variant || l.variant === 'both'));
    if (this.focus) {
      const f = this.focus;
      const cost = (l) => Math.hypot(l.pos[0] - f.x, l.pos[2] - f.z) + 6 * Math.max(0, Math.abs(l.pos[1] - f.y - 1.2) - 1.6);
      cands = cands.slice().sort((a, b) => cost(a) - cost(b));
    } else if (ctx.floor !== 'ALL') {
      cands = cands.filter((l) => l.level === ctx.floor || (l.level === 'SITE')).sort((a, b) => (b.level === ctx.floor) - (a.level === ctx.floor) || b.power - a.power);
    } else {
      const pri = (l) => (l.tag ? 10 : 0) + l.power + (l.level === 'L1' ? 0.5 : 0);
      cands = cands.slice().sort((a, b) => pri(b) - pri(a));
    }
    this.pool.forEach((pl, i) => {
      const c = cands[i];
      // keep lights in the scene at all times (changing the light count recompiles shaders)
      if (!c || this.night < 0.02) { pl.intensity = 0; return; }
      pl.position.set(...c.pos);
      pl.intensity = 26 * c.power * this.night;
      pl.distance = 9 + c.power * 5;
    });
  }
}

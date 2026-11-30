// Material library. Every surface in the model references one of these keys, which lets the
// builder merge geometry per material (few draw calls — important for phones).
import * as THREE from 'three';
import * as T from './textures.js';

// Section "poché": when a clipping plane cuts a closed solid, its back faces become visible.
// We paint those back faces a flat colour so cut walls and slabs read as solid, like a drawing.
export const POCHE = new THREE.Color('#3a2f2a');
function addPoche(mat) {
  mat.side = THREE.DoubleSide;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPoche = { value: POCHE };
    shader.fragmentShader = 'uniform vec3 uPoche;\n' + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      '#include <dithering_fragment>\n  if (!gl_FrontFacing) gl_FragColor = vec4(uPoche, 1.0);'
    );
  };
  mat.customProgramCacheKey = () => 'poche';
}

// Two clipping planes: one for the house, one for the site. Plan cuts move only the house plane;
// vertical sections move both (so the ground is cut too). "Off" parks a plane far away, which avoids
// shader recompiles when sections are toggled.
export const FAR = 1e6;
export function createLibrary(quality) {
  const S = quality.tex;            // texture resolution (512 desktop / 256 low)
  const S2 = Math.max(256, S >> 1);
  const lib = new Map();
  const planes = {
    house: new THREE.Plane(new THREE.Vector3(0, -1, 0), FAR),
    site: new THREE.Plane(new THREE.Vector3(0, -1, 0), FAR),
  };

  const def = (key, params, extra = {}) => {
    const { uv = 1, own = false, night = 0, poche = true, physical = false, nightColor = null } = extra;
    const m = physical ? new THREE.MeshPhysicalMaterial(params) : new THREE.MeshStandardMaterial(params);
    m.name = key;
    m.clipShadows = true;
    const sm = m.clone();
    sm.name = key + ':site';
    if (!m.transparent && poche) { addPoche(m); addPoche(sm); }
    m.clippingPlanes = [planes.house];
    sm.clippingPlanes = [planes.site];
    lib.set(key, { key, material: m, siteMaterial: sm, uvScale: uv, own, night, nightColor });
    return m;
  };
  const t = (p) => ({ map: p.map, bumpMap: p.bump || null });

  // ---- Stone & masonry ---------------------------------------------------
  const trav = T.travertine(S, { courses: 4, cols: 2, stagger: true });
  def('ext_stone', { ...t(trav), color: 0xffffff, roughness: 0.78, bumpScale: 1.2 }, { uv: 1 / 2.4 });
  const travF = T.travertine(S, { courses: 2, cols: 2, stagger: false, base: [222, 212, 196], joint: 0.0025, seed: 12, jointShade: 0.82 });
  def('stone_floor', { ...t(travF), roughness: 0.42, bumpScale: 0.6 }, { uv: 1 / 2.4 });
  const bas = T.basalt(S, { courses: 6 });
  def('ext_base', { ...t(bas), roughness: 0.82, bumpScale: 1.5 }, { uv: 1 / 1.8 });
  const bas2 = T.basalt(S2, { courses: 1, base: [70, 68, 64], seed: 23 });
  def('stone_dark', { ...t(bas2), roughness: 0.4, bumpScale: 0.4 }, { uv: 1 / 1.2 });
  const mar = T.marble(S, { seed: 41 });
  def('marble', { map: mar.map, roughness: 0.18 }, { uv: 1 / 1.6 });
  const marG = T.marble(S2, { base: [86, 98, 88], vein: [196, 204, 196], seed: 43, scale: 4 });
  def('marble_green', { map: marG.map, roughness: 0.15 }, { uv: 1 / 1.2 });
  const terr = T.terrazzo(S);
  def('terrazzo', { map: terr.map, roughness: 0.35 }, { uv: 1 / 1.2 });
  const pav = T.speckle(S, { base: [190, 186, 178], amp: 10, speck: 0.1, speckAmp: 26, joints: [3, 4, true], seed: 63 });
  def('paving', { ...t(pav), roughness: 0.8, bumpScale: 1 }, { uv: 1 / 2.4 });
  const sett = T.speckle(S2, { base: [104, 102, 98], amp: 12, joints: [6, 6, true], seed: 64 });
  def('setts', { ...t(sett), roughness: 0.85, bumpScale: 1.4 }, { uv: 1 / 1.2 });
  const conc = T.speckle(S2, { base: [168, 164, 157], amp: 12, speck: 0.05, speckAmp: 20, seed: 65 });
  def('concrete', { ...t(conc), roughness: 0.55, bumpScale: 0.3 }, { uv: 1 / 3 });

  // ---- Plaster -------------------------------------------------------------
  const pl = T.plaster(S, [229, 223, 213]);
  def('plaster', { ...t(pl), roughness: 0.92, bumpScale: 0.25 }, { uv: 1 / 2.5 });
  const plC = T.plaster(S2, [236, 232, 224], 9);
  def('ceiling', { ...t(plC), roughness: 0.95, bumpScale: 0.1 }, { uv: 1 / 3 });
  const plW = T.plaster(S2, [226, 219, 207], 5);
  def('plaster_warm', { ...t(plW), roughness: 0.95, bumpScale: 0.35 }, { uv: 1 / 2.5 });

  // ---- Timber ----------------------------------------------------------------
  const oak = T.wood(S, { base: [196, 160, 118], dark: [150, 112, 76], planks: 8, lengthDiv: 2, seed: 31 });
  def('oak', { ...t(oak), roughness: 0.55, bumpScale: 0.35 }, { uv: 1 / 1.6 });
  const oakF = T.wood(S, { base: [184, 146, 104], dark: [138, 100, 66], planks: 8, lengthDiv: 2, seed: 33 });
  def('oak_floor', { ...t(oakF), roughness: 0.5, bumpScale: 0.35 }, { uv: 1 / 1.6 });
  const wal = T.wood(S, { base: [118, 82, 56], dark: [70, 46, 30], planks: 4, lengthDiv: 1, gap: 0, seed: 35 });
  def('walnut', { ...t(wal), roughness: 0.45, bumpScale: 0.2 }, { uv: 1 / 1.0 });
  const teak = T.boards(S2, { base: [150, 104, 68], dark: [104, 68, 42], seed: 37, vertical: false });
  def('teak', { ...t(teak), roughness: 0.65, bumpScale: 0.5 }, { uv: 1 / 1.2 });
  const deck = T.wood(S, { base: [160, 118, 80], dark: [110, 76, 50], planks: 10, lengthDiv: 1, gap: 0.006, seed: 39 });
  def('deck', { ...t(deck), roughness: 0.7, bumpScale: 0.8 }, { uv: 1 / 1.4 });
  const ash = T.wood(S2, { base: [214, 190, 156], dark: [176, 148, 112], planks: 4, lengthDiv: 1, gap: 0, seed: 36 });
  def('ash', { ...t(ash), roughness: 0.55, bumpScale: 0.2 }, { uv: 1 / 1.0 });

  // ---- Soft goods ------------------------------------------------------------
  const fab = T.fabric(S2, { base: [240, 238, 234] });
  def('linen', { ...t(fab), color: 0xe9e3d8, roughness: 0.95, bumpScale: 0.4 }, { uv: 1 / 0.5 });
  def('fabric_sand', { ...t(fab), color: 0xcbb89c, roughness: 0.95, bumpScale: 0.4 }, { uv: 1 / 0.5 });
  def('fabric_charcoal', { ...t(fab), color: 0x5a5753, roughness: 0.95, bumpScale: 0.4 }, { uv: 1 / 0.5 });
  def('fabric_olive', { ...t(fab), color: 0x7c7b5c, roughness: 0.95, bumpScale: 0.4 }, { uv: 1 / 0.5 });
  def('fabric_rust', { ...t(fab), color: 0x9a5a3c, roughness: 0.95, bumpScale: 0.4 }, { uv: 1 / 0.5 });
  def('fabric_ink', { ...t(fab), color: 0x2f3a44, roughness: 0.95, bumpScale: 0.4 }, { uv: 1 / 0.5 });
  def('bedding', { ...t(fab), color: 0xf4f1ea, roughness: 0.98, bumpScale: 0.3 }, { uv: 1 / 0.4 });
  def('carpet', { ...t(T.fabric(S2, { base: [255, 255, 255], weave: 220, amp: 24, seed: 82 })), color: 0x4a4440, roughness: 1, bumpScale: 0.6 }, { uv: 1 / 0.8 });
  def('leather', { color: 0x8a5634, roughness: 0.48 });
  def('leather_dark', { color: 0x3b2a22, roughness: 0.45 });
  def('acoustic', { ...t(T.acoustic(S2)), roughness: 0.9, bumpScale: 1 }, { uv: 1 / 1.6 });
  const rugA = T.rug(S2, [214, 204, 186], [120, 100, 80], 91);
  def('rug_hall', { map: rugA.map, roughness: 1 }, { own: true });
  const rugB = T.rug(S2, [150, 140, 128], [96, 86, 76], 92);
  def('rug_grey', { map: rugB.map, roughness: 1 }, { own: true });
  const rugC = T.rug(S2, [192, 160, 128], [150, 110, 80], 93);
  def('rug_warm', { map: rugC.map, roughness: 1 }, { own: true });
  const ink = T.inkPainting(S, S * 2, 7);
  def('painting', { map: ink.map, roughness: 0.9 }, { own: true });

  // ---- Metals ----------------------------------------------------------------
  def('bronze', { color: 0x7a5a3e, metalness: 0.9, roughness: 0.38 });
  def('bronze_dark', { color: 0x3a3029, metalness: 0.85, roughness: 0.42 });
  def('steel_dark', { color: 0x2a2928, metalness: 0.6, roughness: 0.5 });
  def('chrome', { color: 0xd8d8d8, metalness: 1, roughness: 0.12 });
  def('brass', { color: 0xb99358, metalness: 1, roughness: 0.28 });
  def('gold', { color: 0xc9a050, metalness: 1, roughness: 0.25 });
  def('alu', { color: 0xb8bcbf, metalness: 0.8, roughness: 0.35 });

  // ---- Glass & water -----------------------------------------------------------
  def('glass', { color: 0xbcd3d6, transparent: true, opacity: 0.16, roughness: 0.03, metalness: 0.1, depthWrite: false, envMapIntensity: 1.6, side: THREE.DoubleSide }, { poche: false });
  def('glass_rail', { color: 0xd4e2e0, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false, envMapIntensity: 1.4, side: THREE.DoubleSide }, { poche: false });
  def('glass_frost', { color: 0xf1f0ea, transparent: true, opacity: 0.78, roughness: 0.6, depthWrite: true }, { poche: false });
  def('glass_blue', { color: 0x5f8ea6, transparent: true, opacity: 0.62, roughness: 0.1, metalness: 0.4, depthWrite: false }, { poche: false });
  def('mirror', { color: 0xcfd6d8, metalness: 1, roughness: 0.04 });
  const rip = T.ripples(S2);
  def('water', { color: 0x1b2626, roughness: 0.04, metalness: 0.2, bumpMap: rip, bumpScale: 0.6, envMapIntensity: 1.3, emissive: 0x6fb2c4, emissiveIntensity: 0 }, { uv: 1 / 2, night: 0.25 });

  // ---- Ceramics, paint, plastics ---------------------------------------------
  def('ceramic', { color: 0xf3f1ec, roughness: 0.12 });
  def('paint_white', { color: 0xeeebe5, roughness: 0.6 });
  def('paint_warm', { color: 0xd9d0c2, roughness: 0.7 });
  def('lacquer_black', { color: 0x1c1a18, roughness: 0.3 });
  def('lacquer_red', { color: 0x7d2a1e, roughness: 0.35 });
  def('celadon', { color: 0x9fb39d, roughness: 0.18 });
  def('screen', { color: 0x0b0d10, roughness: 0.12, metalness: 0.3 });
  def('rubber', { ...t(T.speckle(S2, { base: [52, 52, 54], amp: 6, speck: 0.08, speckAmp: 30, seed: 66 })), roughness: 0.9 }, { uv: 1 / 1 });
  def('car_paint', { color: 0x2b3236, metalness: 0.6, roughness: 0.22 });
  def('car_paint2', { color: 0xcfcac0, metalness: 0.5, roughness: 0.25 });
  def('tyre', { color: 0x1a1a1a, roughness: 0.85 });

  // ---- Light sources (emissive at night) ----------------------------------------
  def('light', { color: 0xfdfbf6, roughness: 0.4, emissive: 0xffd7a3, emissiveIntensity: 0 }, { night: 3.0 });
  def('lampshade', { color: 0xf1e7d6, roughness: 0.9, emissive: 0xffc98a, emissiveIntensity: 0 }, { night: 1.6 });
  def('led_strip', { color: 0x8c8780, roughness: 0.5, emissive: 0xffcf96, emissiveIntensity: 0 }, { night: 4.0 });
  def('candle', { color: 0xf4efe6, roughness: 0.6, emissive: 0xffb060, emissiveIntensity: 0.4 }, { night: 2.5 });

  // ---- Landscape ---------------------------------------------------------------
  def('grass', { ...t(T.grass(S)), roughness: 0.95, bumpScale: 1 }, { uv: 1 / 3 });
  def('gravel', { ...t(T.speckle(S2, { base: [176, 170, 160], amp: 16, speck: 0.3, speckAmp: 40, cells: 64, seed: 67 })), roughness: 0.95, bumpScale: 2 }, { uv: 1 / 1.2 });
  def('soil', { ...t(T.speckle(S2, { base: [88, 72, 58], amp: 14, speck: 0.2, speckAmp: 20, seed: 68 })), roughness: 1, bumpScale: 1.5 }, { uv: 1 / 2 });
  def('moss', { ...t(T.speckle(S2, { base: [86, 104, 60], amp: 20, speck: 0.2, speckAmp: 18, seed: 69 })), roughness: 1, bumpScale: 1.5 }, { uv: 1 / 1.5 });
  def('asphalt', { ...t(T.speckle(S2, { base: [74, 74, 76], amp: 8, speck: 0.15, speckAmp: 26, seed: 70 })), roughness: 0.92, bumpScale: 0.8 }, { uv: 1 / 3 });
  def('field', { ...t(T.grass(S2, 72)), color: 0xc4c7b0, roughness: 1, bumpScale: 0.5 }, { uv: 1 / 6 });
  def('leaf_dark', { color: 0x34502f, roughness: 0.85 });
  def('leaf_mid', { color: 0x557236, roughness: 0.85 });
  def('leaf_light', { color: 0x7b9447, roughness: 0.85 });
  def('leaf_autumn', { color: 0xa8703a, roughness: 0.85 });
  def('pine', { color: 0x2c4430, roughness: 0.9 });
  def('bark', { color: 0x4a3c31, roughness: 0.95 });
  def('bamboo', { color: 0x8a9a55, roughness: 0.55 });
  def('boulder', { ...t(T.speckle(S2, { base: [120, 116, 108], amp: 22, speck: 0.1, speckAmp: 24, seed: 71 })), roughness: 0.9, bumpScale: 2 }, { uv: 1 / 1.5 });
  def('roof', { ...t(T.seamRoof(S2)), roughness: 0.45, metalness: 0.55, bumpScale: 1 }, { uv: 1 / 1.8 });

  // ---- Context & existing condition ---------------------------------------------
  def('context', { ...t(T.paper(S2)), color: 0xcdc9c1, roughness: 0.95, bumpScale: 0.2 }, { uv: 1 / 4 });
  def('tile_white', { ...t(T.mosaic(S2)), roughness: 0.35, bumpScale: 0.4 }, { uv: 1 / 1.0 });
  def('old_paint', { ...t(T.plaster(S2, [204, 198, 186], 13)), roughness: 0.95, bumpScale: 0.6 }, { uv: 1 / 2 });
  def('old_concrete', { ...t(T.speckle(S2, { base: [150, 146, 138], amp: 20, speck: 0.08, speckAmp: 24, seed: 74 })), roughness: 0.95, bumpScale: 0.8 }, { uv: 1 / 3 });
  def('roller', { ...t(T.boards(S2, { base: [170, 172, 170], dark: [130, 132, 130], planks: 16, seed: 75, vertical: true })), roughness: 0.6, metalness: 0.3 }, { uv: 1 / 1.6 });

  return {
    planes,
    get(key) {
      const e = lib.get(key);
      if (!e) throw new Error('Unknown material ' + key);
      return e;
    },
    entries: () => lib.values(),
    setNight(amount) {
      for (const e of lib.values()) {
        if (e.night) e.material.emissiveIntensity = e.siteMaterial.emissiveIntensity = e.night * amount;
      }
      const g = lib.get('glass');
      for (const m of [g.material, g.siteMaterial]) { m.emissive.set(0xffc27a); m.emissiveIntensity = amount * 0.32; }
    },
    setAnisotropy(a) {
      for (const e of lib.values()) {
        const m = e.material;
        for (const k of ['map', 'bumpMap']) if (m[k]) { m[k].anisotropy = a; m[k].needsUpdate = true; }
      }
    },
  };
}

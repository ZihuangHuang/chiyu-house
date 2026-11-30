import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createLibrary, FAR } from './core/materials.js';
import { Builder } from './core/builder.js';
import { buildProposed, LV } from './model/proposed.js';
import { buildContext, buildLandscape, buildExisting, OLD_OUTLINE } from './model/site.js';
import { Environment, CENTER } from './scene/environment.js';
import { Walker } from './scene/walk.js';
import { t, tx, getLang, setLang, onLang, detectLang } from './i18n.js';

setLang(detectLang(), { remember: false });

// ------------------------------------------------------------------ device tier
const coarse = matchMedia('(pointer: coarse)').matches;
const smallScreen = Math.min(screen.width, screen.height) < 820;
const mem = navigator.deviceMemory || 4;
const cores = navigator.hardwareConcurrency || 4;
const params = new URLSearchParams(location.search);
let tier = coarse || smallScreen ? (mem <= 3 || cores <= 4 ? 'low' : 'mid') : 'high';
if (params.get('q')) tier = params.get('q');
const DPR = window.devicePixelRatio || 1;
const TIERS = {
  high: { tier: 'high', tex: 512, shadow: 4096, dpr: Math.min(DPR, 2), lamps: 6, aa: true, minDpr: 1, ao: true },
  mid: { tier: 'mid', tex: 512, shadow: 2048, dpr: Math.min(DPR, 1.6), lamps: 4, aa: true, minDpr: 0.85 },
  low: { tier: 'low', tex: 256, shadow: 1024, dpr: Math.min(DPR, 1.25), lamps: 3, aa: false, minDpr: 0.75 },
};
const Q = TIERS[tier] || TIERS.mid;

const $ = (s) => document.querySelector(s);
const ORDER = ['B1', 'L1', 'MZ', 'L2', 'L3', 'RF'];
const FLOORS = [
  { id: 'ALL', code: { en: 'All', zh: '全部' }, name: { en: 'Whole house', zh: '整栋房屋' }, alt: '全部', elev: null },
  { id: 'RF', code: { en: 'R', zh: '顶' }, name: { en: 'Roof · shrine', zh: '屋面 · 佛堂' }, elev: LV.RF },
  { id: 'L3', code: '3F', name: { en: 'Third floor', zh: '三层' }, elev: LV.L3 },
  { id: 'L2', code: '2F', name: { en: 'Second floor', zh: '二层' }, elev: LV.L2 },
  { id: 'MZ', code: { en: 'M', zh: '夹' }, name: { en: 'Mezzanine', zh: '车库夹层' }, elev: LV.MZ },
  { id: 'L1', code: '1F', name: { en: 'Ground floor', zh: '一层' }, elev: LV.L1 },
  { id: 'B1', code: 'B1', name: { en: 'Basement', zh: '半地下室' }, elev: LV.B1 },
];
const fmtElev = (e) => (e === 0 ? '±0.00' : (e > 0 ? '+' : '−') + Math.abs(e).toFixed(2));

const state = {
  variant: 'new', floor: 'ALL', roof: true, labels: true, outline: false,
  section: { mode: 'off', t: 0.5, flip: false }, hour: 10.4, walk: false, ao: !!Q.ao,
};

const setLoad = (p, key) => { $('#load-bar').style.width = `${Math.round(p * 100)}%`; if (key) $('#load-status').textContent = t(key); };
// yield to the browser so the loader can paint; falls back to a timer when the tab is hidden
const frame = () => new Promise((r) => {
  let done = false;
  const go = () => { if (!done) { done = true; r(); } };
  requestAnimationFrame(() => setTimeout(go, 0));
  setTimeout(go, 80);
});

function fail(msg) {
  $('#load-status').textContent = msg;
  $('#load-bar').style.background = '#c56b5a';
}

// ------------------------------------------------------------------ renderer
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: Q.aa, powerPreference: 'high-performance' });
} catch (e) {
  fail(t('load.webgl'));
  throw e;
}
let dpr = Q.dpr;
renderer.setPixelRatio(dpr);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;
$('#stage').replaceChildren(renderer.domElement);
// a page saved with "Save Page As" keeps the finished state; show the loader again
$('#loader').hidden = false;
$('#loader').classList.remove('done');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfd8de);
const camera = new THREE.PerspectiveCamera(coarse ? 48 : 40, innerWidth / innerHeight, 0.1, 3000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 2.5;
controls.maxDistance = 140;
// allow a modest upward look (eye-level views of the façades); the camera is kept above ground in the loop
controls.maxPolarAngle = Math.PI * 0.6;
const MIN_CAMERA_Y = -1.25; // 35 cm above the courtyard
controls.screenSpacePanning = true;
controls.zoomToCursor = !coarse;
controls.rotateSpeed = coarse ? 0.7 : 0.9;
controls.target.copy(CENTER);

let needsRender = true;
let shadowDirty = true;
const requestRender = () => { needsRender = true; };
const dirtyShadows = () => { shadowDirty = true; needsRender = true; };
controls.addEventListener('change', requestRender);

// ------------------------------------------------------------------ build model
let lib, env, meshes = [], model, walker, outlineLine;
async function build() {
  setLoad(0.06, 'load.materials');
  await frame();
  lib = createLibrary(Q);
  lib.setAnisotropy(Math.min(Q.tier === 'high' ? 8 : 4, renderer.capabilities.getMaxAnisotropy()));
  setLoad(0.32, 'load.site');
  await frame();
  const B = new Builder(lib);
  buildContext(B);
  setLoad(0.42, 'load.walls');
  await frame();
  buildProposed(B);
  setLoad(0.66, 'load.garden');
  await frame();
  buildLandscape(B);
  setLoad(0.74, 'load.existing');
  await frame();
  buildExisting(B);
  setLoad(0.82, 'load.merge');
  await frame();
  const built = B.build();
  meshes = built.meshes;
  scene.add(built.root);
  model = { colliders: B.colliders, walk: B.walk, labels: B.labels, lamps: B.lamps };

  // original outline (red dashed, as drawn on p.1)
  const pts = [...OLD_OUTLINE, OLD_OUTLINE[0]].map(([x, z]) => new THREE.Vector3(x, -1.53, z));
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  outlineLine = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xd8483a, dashSize: 0.45, gapSize: 0.28, depthTest: false, transparent: true }));
  outlineLine.computeLineDistances();
  outlineLine.renderOrder = 10;
  outlineLine.visible = false;
  scene.add(outlineLine);

  setLoad(0.88, 'load.light');
  await frame();
  env = new Environment(renderer, scene, lib, Q, model.lamps);
  env.onChange = dirtyShadows;
  env.setTime(state.hour, { immediateEnv: true });
  scene.background = null;

  walker = new Walker(camera, renderer.domElement, { joy: $('#joy'), knob: $('#knob') });
  walker.onInput = requestRender;

  setLoad(0.94, 'load.shaders');
  await frame();
  applyVisibility();
  renderer.compile(scene, camera);
  setLoad(1, 'load.ready');
}

// ------------------------------------------------------------------ visibility
function applyVisibility() {
  const fi = state.floor === 'ALL' ? 99 : ORDER.indexOf(state.floor);
  for (const m of meshes) {
    const u = m.userData;
    let v = u.variant === 'both' || u.variant === state.variant;
    if (v && u.level !== 'SITE' && ORDER.indexOf(u.level) > fi) v = false;
    if (v && u.cat === 'roof' && (!state.roof || (state.floor !== 'ALL' && state.variant === 'old'))) v = false;
    if (v && u.cat === 'context' && (state.section.mode === 'x' || state.section.mode === 'z')) v = false;
    m.visible = v;
  }
  if (outlineLine) outlineLine.visible = state.outline;
  env?.setLampContext({ variant: state.variant, floor: state.floor });
  rebuildLabels();
  dirtyShadows();
}

// ------------------------------------------------------------------ labels
let labelEls = [];
function rebuildLabels() {
  const root = $('#labels');
  root.textContent = '';
  labelEls = [];
  if (!model) return;
  for (const l of model.labels) {
    if (l.variant !== state.variant) continue;
    const el = document.createElement('div');
    el.className = 'lbl';
    el.innerHTML = `<b></b><span class="alt"></span>`;
    el.querySelector('b').textContent = getLang() === 'zh' ? l.zh : l.en;
    el.querySelector('span').textContent = l.zh;
    root.appendChild(el);
    labelEls.push({ l, el, v: new THREE.Vector3(...l.pos) });
  }
}
const _p = new THREE.Vector3();
function updateLabels() {
  const show = state.labels && !state.walk;
  const plane = lib.planes.house;
  const w = innerWidth, h = innerHeight;
  for (const { l, el, v } of labelEls) {
    let vis = show && (state.floor === l.level || (state.variant === 'old' && state.floor === 'ALL'));
    if (vis && plane.distanceToPoint(v) < 0) vis = false;
    if (vis) {
      _p.copy(v).project(camera);
      if (_p.z > 1 || Math.abs(_p.x) > 1.1 || Math.abs(_p.y) > 1.1) vis = false;
      else el.style.transform = `translate(${((_p.x + 1) / 2) * w}px, ${((1 - _p.y) / 2) * h}px) translate(-50%, -50%)`;
    }
    el.style.opacity = vis ? '1' : '0';
  }
}

// ------------------------------------------------------------------ camera tweening
let tween = null;
function flyTo(pos, target, dur = 1.1, fov) {
  tween = {
    t: 0, dur,
    p0: camera.position.clone(), p1: new THREE.Vector3(...pos),
    t0: controls.target.clone(), t1: new THREE.Vector3(...target),
    f0: camera.fov, f1: fov ?? camera.fov,
  };
  requestRender();
}
function stepTween(dt) {
  if (!tween) return false;
  tween.t = Math.min(1, tween.t + dt / tween.dur);
  const k = tween.t < 0.5 ? 4 * tween.t ** 3 : 1 - (-2 * tween.t + 2) ** 3 / 2;
  camera.position.lerpVectors(tween.p0, tween.p1, k);
  controls.target.lerpVectors(tween.t0, tween.t1, k);
  if (tween.f0 !== tween.f1) { camera.fov = THREE.MathUtils.lerp(tween.f0, tween.f1, k); camera.updateProjectionMatrix(); }
  if (tween.t >= 1) tween = null;
  return true;
}
function portraitBoost() { return innerHeight > innerWidth ? 1.45 : 1; }

function focusFloor(id) {
  const f = FLOORS.find((x) => x.id === id);
  const az = controls.getAzimuthalAngle();
  const pol = id === 'ALL' ? 1.0 : 0.82;
  const dist = (id === 'ALL' ? 40 : 27) * portraitBoost();
  const ty = id === 'ALL' ? 3 : f.elev + 0.8;
  const tgt = new THREE.Vector3(6.2, ty, id === 'ALL' ? 9 : 7.2);
  const off = new THREE.Vector3().setFromSphericalCoords(dist, pol, az);
  flyTo(tgt.clone().add(off).toArray(), tgt.toArray(), 1.0);
}

// Viewpoints are composed for a landscape screen. For narrower screens (an upright phone):
// - w: the width in metres, at the target, that must stay in frame (see frameView);
// - tall: a separate upright composition for views with no room to step back.
const VIEWS = [
  { en: 'Aerial', zh: '鸟瞰', pos: [-17, 22, 35], tgt: [6.2, 4.6, 8.5], w: 26 },
  { en: 'Courtyard', zh: '庭院', pos: [0.9, 0.3, 17.5], tgt: [7.6, 2.2, 12.0], fov: 62,
    tall: { pos: [0.9, 0.3, 17.5], tgt: [7.3, 1.9, 14.65], fov: 80 } },
  { en: 'Street corner', zh: '路口街景', pos: [-5.6, -0.1, -7.2], tgt: [6.0, 4.0, 4.0],
    tall: { pos: [-5.6, -0.1, -7.2], tgt: [6.0, 5.6, 4.0], w: 17, maxFov: 68 } },
  { en: 'Front elevation', zh: '南立面', pos: [6.2, 6.0, 52], tgt: [6.2, 6.0, 8.0], fov: 30, w: 15.5 },
  { en: 'Plan view', zh: '俯视平面', pos: [6.2, 62, 8.4], tgt: [6.2, 0, 8.3], w: 22 },
  { en: 'Main hall', zh: '堂屋', pos: [6.4, 1.55, 12.2], tgt: [6.4, 3.2, 6.0],
    tall: { pos: [6.4, 1.55, 12.2], tgt: [6.4, 3.4, 6.0], fov: 80 } },
  { en: 'Roof terrace', zh: '屋顶露台', pos: [1.2, 13.3, 12.1], tgt: [6.8, 12.6, 4.5],
    tall: { pos: [1.2, 13.3, 12.1], tgt: [7.2, 12.9, 5.0], fov: 78 } },
  // seen from above the lane: the neighbour across it leaves no room to stand back at street level
  { en: 'North lantern', zh: '北立面灯笼', pos: [23.5, 17.5, -17.5], tgt: [6.4, 5.2, 1.5], fov: 44, w: 18 },
];

// Fits a viewpoint to the screen's shape. An upright phone sees far less from side to side
// through the same lens, so the lens widens (up to 60°, or the view's maxFov) until w fits;
// if that is not enough the camera steps back along its line of sight (level, when it looks
// up), stopping short of anything in the way such as a neighbour's house.
const _ray = new THREE.Ray(), _box = new THREE.Box3(), _hit = new THREE.Vector3();
function frameView(v) {
  const a = camera.aspect;
  const src = a < 1 && v.tall ? v.tall : v;
  const pos = new THREE.Vector3(...src.pos), tgt = new THREE.Vector3(...src.tgt);
  let fov = src.fov ?? (coarse ? 48 : 40);
  const across = (f) => Math.tan(THREE.MathUtils.degToRad(f / 2)) * a; // tan of half the width angle
  const need = src.w ? src.w / 2 / pos.distanceTo(tgt) : 0;
  if (need > across(fov)) {
    fov = Math.min(src.maxFov ?? 60, THREE.MathUtils.radToDeg(2 * Math.atan(need / a)));
    let step = (need / across(fov) - 1) * pos.distanceTo(tgt);
    if (step > 0.01) {
      const dir = pos.clone().sub(tgt);
      if (dir.y < 0) dir.y = 0;
      dir.normalize();
      _ray.set(pos, dir);
      for (const c of model.colliders) {
        if (c.variant !== 'both' && c.variant !== state.variant) continue;
        _box.min.fromArray(c.min); _box.max.fromArray(c.max); _box.expandByScalar(0.6);
        if (_box.containsPoint(pos)) continue;
        if (_ray.intersectBox(_box, _hit)) step = Math.min(step, _hit.distanceTo(pos));
      }
      pos.addScaledVector(dir, step);
    }
  }
  return { pos: pos.toArray(), tgt: tgt.toArray(), fov };
}

// ------------------------------------------------------------------ section planes
const plane = new THREE.Plane();
const DOWN = new THREE.Vector3(0, -1, 0);
const CUT = { B1: -0.15, L1: 2.5, MZ: 4.0, L2: 6.95, L3: 10.45, RF: 14.65 };
function sectionRange(mode) {
  if (mode === 'x') return [-1.5, 13.5];
  if (mode === 'z') return [-1.0, 15.5];
  return [-3.0, 16.5];
}
function applySection() {
  const s = state.section;
  const pos = $('#sec-pos'), out = $('#sec-out'), flip = $('#sec-flip'), help = $('#sec-help'), lab = $('#sec-label');
  if (s.mode === 'off') {
    // When a single floor is isolated, cut it like an architectural plan model (walls sliced
    // ~2.5 m above the floor) so rooms and furniture read clearly from above.
    const cut = !state.walk && state.floor !== 'ALL' ? CUT[state.floor] : null;
    lib.planes.house.set(DOWN, cut != null ? cut : FAR);
    lib.planes.site.set(DOWN, FAR);
    pos.disabled = true; flip.disabled = true; out.textContent = '—';
    help.textContent = t(cut != null ? 'sec.helpFloor' : 'sec.helpOff');
    lab.textContent = t('sec.pos');
  } else {
    const [a, b] = sectionRange(s.mode);
    const v = a + (b - a) * s.t;
    const sg = s.flip ? -1 : 1;
    if (s.mode === 'x') plane.set(new THREE.Vector3(-sg, 0, 0), sg * v);
    if (s.mode === 'z') plane.set(new THREE.Vector3(0, 0, -sg), sg * v);
    if (s.mode === 'y') plane.set(DOWN, v);
    lib.planes.house.copy(plane);
    if (s.mode === 'y') lib.planes.site.set(DOWN, FAR); else lib.planes.site.copy(plane);
    pos.disabled = false; flip.disabled = s.mode === 'y';
    lab.textContent = t(s.mode === 'y' ? 'sec.height' : s.mode === 'x' ? 'sec.lineX' : 'sec.lineZ');
    out.textContent = (s.mode === 'y' ? (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2) : v.toFixed(2)) + ' m';
    help.textContent = t(s.mode === 'y' ? 'sec.helpY' : s.mode === 'x' ? 'sec.helpX' : 'sec.helpZ');
  }
  for (const m of meshes) if (m.userData.cat === 'context') m.visible = (s.mode !== 'x' && s.mode !== 'z');
  for (const b of document.querySelectorAll('#sec-mode button')) b.classList.toggle('on', b.dataset.m === s.mode);
  pos.value = s.t;
  $('#t-section').classList.toggle('on', s.mode !== 'off');
  dirtyShadows();
}
function setPlanCutForFloor() {
  if (state.section.mode !== 'y') return;
  const f = FLOORS.find((x) => x.id === state.floor);
  const h = f.elev == null ? 13.5 : f.elev + 1.45;
  const [a, b] = sectionRange('y');
  state.section.t = (h - a) / (b - a);
  applySection();
}

// ------------------------------------------------------------------ UI
function toast(msg, ms = 3800) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), ms);
}
function setHint() {
  const h = $('#hint');
  if (state.walk) h.textContent = t(coarse ? 'hint.walkTouch' : 'hint.walkMouse');
  else h.textContent = t(coarse ? 'hint.orbitTouch' : 'hint.orbitMouse');
}

function buildFloorRail() {
  const nav = $('#floors');
  nav.textContent = '';
  FLOORS.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.f = f.id;
    b.innerHTML = `<b></b><span></span><em></em>`;
    const zh = getLang() === 'zh';
    b.querySelector('b').textContent = tx(f.code);
    b.querySelector('span').textContent = f.elev == null ? tx(f.name) : fmtElev(f.elev);
    b.querySelector('em').textContent = f.elev == null ? (zh ? '' : f.alt) : f.name.zh;
    b.title = `${tx(f.name)} ${f.elev == null ? '' : fmtElev(f.elev)}`;
    b.addEventListener('click', () => setFloor(f.id));
    nav.appendChild(b);
    if (i === 0) { const r = document.createElement('div'); r.className = 'rule'; nav.appendChild(r); }
  });
  syncFloorRail();
}
function syncFloorRail() {
  for (const b of document.querySelectorAll('#floors button')) {
    b.classList.toggle('on', b.dataset.f === state.floor);
    b.disabled = state.variant === 'old' && (b.dataset.f === 'MZ' || b.dataset.f === 'RF');
  }
}
function setFloor(id, { fly = true } = {}) {
  if (state.walk) exitWalk();
  state.floor = id;
  syncFloorRail();
  applyVisibility();
  if (state.section.mode === 'y') setPlanCutForFloor(); else applySection();
  if (fly) focusFloor(id);
}

function setVariant(v) {
  if (state.variant === v) return;
  state.variant = v;
  for (const b of document.querySelectorAll('#mode button')) b.classList.toggle('on', b.dataset.v === v);
  if (v === 'old' && (state.floor === 'MZ' || state.floor === 'RF')) state.floor = 'L3';
  $('#note').hidden = v !== 'old';
  syncFloorRail();
  applyVisibility();
  if (state.walk) {
    walker.setWorld(model.colliders, model.walk, state.variant);
    fillWalkMenu(0);
    // the existing house is modelled without an interior: from inside, go back to the courtyard
    const p = walker.pos, inside = p.x > -1 && p.x < 12.6 && p.z > -0.5 && p.z < 12.8;
    if ((v === 'old' && inside) || !walker.tryMove(p.x, p.z)) walker.enter(walkSpawns()[0].spawn);
    lampFocus.copy(walker.pos); env.setLampFocus(lampFocus);
    requestRender();
  }
  toast(t(v === 'old' ? 'toast.old' : 'toast.new'), 1800);
}

let openPop = null;
function togglePop(id, btn) {
  const el = $(id);
  const willOpen = el.hidden;
  closePops();
  if (willOpen) { el.hidden = false; btn.classList.add('open'); openPop = { el, btn }; document.body.classList.add('pop-open'); }
}
function closePops() {
  if (openPop) { openPop.el.hidden = true; openPop.btn.classList.remove('open'); openPop = null; }
  document.body.classList.remove('pop-open');
}

function hourLabel(h) {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  const clock = `${String(hh).padStart(2, '0')}:${String(mm === 60 ? 0 : mm).padStart(2, '0')}`;
  const part = h < 7 ? 'dawn' : h < 11 ? 'morning' : h < 14 ? 'midday' : h < 16.5 ? 'afternoon' : h < 17.6 ? 'golden' : h < 18.4 ? 'dusk' : 'evening';
  return `${clock} · ${t('part.' + part)}`;
}
function setHour(h) {
  state.hour = h;
  $('#sun-time').value = h;
  $('#sun-out').textContent = hourLabel(h);
  env.setTime(h);
  dirtyShadows();
}

function bindUI() {
  for (const b of document.querySelectorAll('#mode button')) b.addEventListener('click', () => setVariant(b.dataset.v));
  $('#t-orbit').addEventListener('click', () => { if (state.walk) exitWalk(); });
  $('#t-walk').addEventListener('click', () => { if (!state.walk) enterWalk(); });
  $('#t-section').addEventListener('click', (e) => togglePop('#pop-section', e.currentTarget));
  $('#t-sun').addEventListener('click', (e) => togglePop('#pop-sun', e.currentTarget));
  $('#t-views').addEventListener('click', (e) => togglePop('#pop-views', e.currentTarget));
  $('#t-info').addEventListener('click', () => { closePops(); $('#info').hidden = !$('#info').hidden; $('#t-info').classList.toggle('on', !$('#info').hidden); });
  $('#info-close').addEventListener('click', () => { $('#info').hidden = true; $('#t-info').classList.remove('on'); });
  $('#t-roof').addEventListener('click', (e) => {
    state.roof = !state.roof; e.currentTarget.classList.toggle('on', state.roof); applyVisibility();
    toast(t(state.roof ? 'toast.roofOn' : 'toast.roofOff'), 2200);
  });
  $('#t-labels').addEventListener('click', (e) => {
    state.labels = !state.labels; e.currentTarget.classList.toggle('on', state.labels); requestRender();
    if (state.labels && state.floor === 'ALL' && state.variant === 'new') toast(t('toast.labels'), 2600);
  });
  for (const b of document.querySelectorAll('#sec-mode button')) b.addEventListener('click', () => {
    state.section.mode = b.dataset.m;
    if (b.dataset.m === 'x') state.section.t = 0.52;
    if (b.dataset.m === 'z') state.section.t = 0.52;
    if (b.dataset.m === 'y') { applySection(); setPlanCutForFloor(); return; }
    applySection();
  });
  $('#sec-pos').addEventListener('input', (e) => { state.section.t = +e.target.value; applySection(); });
  $('#sec-flip').addEventListener('click', () => { state.section.flip = !state.section.flip; applySection(); });
  $('#sun-time').addEventListener('input', (e) => setHour(+e.target.value));
  for (const b of document.querySelectorAll('#sun-chips button')) b.addEventListener('click', () => setHour(+b.dataset.h));
  buildViewList();
  for (const b of document.querySelectorAll('#lang button')) b.addEventListener('click', () => {
    if (b.dataset.l === getLang()) return;
    setLang(b.dataset.l);
    toast(t('toast.lang'), 1400);
  });
  addEventListener('hashchange', () => {
    const h = location.hash.slice(1);
    if ((h === 'zh' || h === 'en') && h !== getLang()) setLang(h);
  });
  $('#opt-outline').addEventListener('change', (e) => { state.outline = e.target.checked; applyVisibility(); });
  $('#opt-ao').addEventListener('change', (e) => setAO(e.target.checked));
  $('#walk-exit').addEventListener('click', exitWalk);
  $('#walk-go').addEventListener('change', (e) => {
    const s = walkSpawns()[+e.target.value];
    if (s) { walker.enter(s.spawn); requestRender(); }
  });
  renderer.domElement.addEventListener('pointerdown', () => { if (openPop && innerWidth < 720) closePops(); });
  addEventListener('keydown', (e) => {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'Escape') { if (state.walk && !document.pointerLockElement) exitWalk(); closePops(); }
    if (!state.walk) {
      const idx = { '0': 'ALL', '1': 'L1', '2': 'L2', '3': 'L3', '4': 'RF', b: 'B1', m: 'MZ' }[e.key.toLowerCase()];
      if (idx && !document.querySelector(`#floors button[data-f="${idx}"]`)?.disabled) setFloor(idx);
    }
  });
}

function buildViewList() {
  const list = $('#view-list');
  list.textContent = '';
  for (const v of VIEWS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<b></b><span class="alt"></span>';
    b.querySelector('b').textContent = tx(v); b.querySelector('span').textContent = v.zh;
    b.addEventListener('click', () => {
      if (state.walk) exitWalk();
      if (state.floor !== 'ALL') setFloor('ALL', { fly: false });
      const f = frameView(v);
      flyTo(f.pos, f.tgt, 1.3, f.fov);
      if (innerWidth < 720) closePops();
    });
    list.appendChild(b);
  }
}

// Re-render every piece of generated text when the language changes
function onLanguageChange() {
  buildFloorRail();
  buildViewList();
  rebuildLabels();
  applySection();
  setHint();
  $('#sun-out').textContent = hourLabel(state.hour);
  if (state.walk) fillWalkMenu($('#walk-go').value);
  requestRender();
}

// ------------------------------------------------------------------ walk mode
let saved = null;
const SHORT = { B1: { en: 'B1', zh: '负一层' }, L1: { en: '1F', zh: '一层' }, MZ: { en: 'M', zh: '夹层' }, L2: { en: '2F', zh: '二层' }, L3: { en: '3F', zh: '三层' }, RF: { en: 'Roof', zh: '屋顶' } };
function walkSpawns() {
  const zh = getLang() === 'zh';
  // south-east corner of the yard: the pool, the pine and the porch ahead
  const list = [{ name: t('walk.courtyard'), spawn: [11.3, -1.6, 17.35, 1.12] }];
  for (const l of model.labels) {
    if (!l.spawn || l.variant !== state.variant) continue;
    const fl = SHORT[l.level] ? tx(SHORT[l.level]) + ' · ' : '';
    list.push({ name: fl + (zh ? l.zh : l.en), spawn: l.spawn, level: l.level });
  }
  if (state.variant === 'old') list.splice(1);
  return list;
}
function fillWalkMenu(selected = 0) {
  const sel = $('#walk-go');
  sel.textContent = '';
  walkSpawns().forEach((s, i) => { const o = document.createElement('option'); o.value = i; o.textContent = s.name; sel.appendChild(o); });
  sel.value = selected;
}
function enterWalk() {
  closePops();
  saved = { pos: camera.position.clone(), tgt: controls.target.clone(), fov: camera.fov, floor: state.floor, section: { ...state.section }, roof: state.roof };
  state.walk = true;
  tween = null;
  controls.enabled = false;
  state.section.mode = 'off'; applySection();
  const fromFloor = state.floor;
  state.floor = 'ALL'; state.roof = true;
  $('#t-roof').classList.add('on');
  syncFloorRail(); applyVisibility();
  walker.setWorld(model.colliders, model.walk, state.variant);
  const spawns = walkSpawns();
  let idx = 0;
  if (fromFloor !== 'ALL') { const j = spawns.findIndex((s) => s.level === fromFloor); if (j > 0) idx = j; }
  fillWalkMenu(idx);
  walker.enter(spawns[idx].spawn);
  lampFocus.copy(walker.pos); env.setLampFocus(lampFocus);
  $('#walkhud').hidden = false;
  document.body.classList.add('walking');
  $('#t-walk').classList.add('on'); $('#t-orbit').classList.remove('on');
  setHint();
  toast(t(coarse ? 'toast.walkTouch' : 'toast.walkMouse'), 3200);
  requestRender();
}
function exitWalk() {
  if (!state.walk) return;
  walker.exit();
  env.setLampFocus(null); lampFocus.set(1e6, 0, 0);
  state.walk = false;
  controls.enabled = true;
  $('#walkhud').hidden = true;
  document.body.classList.remove('walking');
  $('#t-walk').classList.remove('on'); $('#t-orbit').classList.add('on');
  camera.near = 0.1;
  if (saved) {
    camera.position.copy(saved.pos); controls.target.copy(saved.tgt);
    camera.fov = saved.fov; camera.updateProjectionMatrix();
    state.roof = saved.roof; $('#t-roof').classList.toggle('on', state.roof);
    state.floor = saved.floor; state.section = saved.section;
    syncFloorRail(); applyVisibility(); applySection();
  }
  controls.update();
  setHint();
  requestRender();
}

// ------------------------------------------------------------------ loop
const clock = new THREE.Clock();
const lampFocus = new THREE.Vector3(1e6, 0, 0);
const compass = $('#compass .needle');
let frameTimes = [], lastAdjust = 0;
// Ambient occlusion (GTAO) — on by default on desktop, optional elsewhere
let composer = null, gtao = null;
function setupAO() {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  gtao = new GTAOPass(scene, camera, size.x, size.y);
  gtao.normalMaterial.side = THREE.DoubleSide;
  gtao.normalMaterial.clippingPlanes = [lib.planes.house];
  gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 10, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 10 });
  gtao.blendIntensity = 0.9;
  composer.addPass(gtao);
  composer.addPass(new OutputPass());
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(innerWidth, innerHeight);
}
function setAO(on) {
  state.ao = on;
  if (on && !composer) setupAO();
  const box = document.querySelector('#opt-ao');
  if (box) box.checked = on;
  requestRender();
}
function render() {
  if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
  if (state.ao && composer) composer.render(); else renderer.render(scene, camera);
  updateLabels();
  const yaw = state.walk ? walker.yaw : controls.getAzimuthalAngle();
  compass.style.transform = `rotate(${THREE.MathUtils.radToDeg(yaw)}deg)`;
}
function loop() {
  requestAnimationFrame(loop);
  const dt = clock.getDelta();
  let active = false;
  if (stepTween(dt)) active = true;
  if (state.walk) {
    if (walker.update(dt)) active = true;
    if (env.night > 0.02 && walker.pos.distanceTo(lampFocus) > 1) { lampFocus.copy(walker.pos); env.setLampFocus(lampFocus); }
  } else {
    if (controls.update()) active = true;
    if (camera.position.y < MIN_CAMERA_Y) { camera.position.y = MIN_CAMERA_Y; active = true; }
  }
  if (needsRender || active) {
    const t0 = performance.now();
    render();
    needsRender = false;
    adapt(performance.now() - t0, dt);
  }
}
// Adaptive resolution: if frames are slow while moving, lower the pixel ratio a little.
function adapt(cpuMs, dt) {
  frameTimes.push(dt * 1000);
  if (frameTimes.length < 40) return;
  const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
  frameTimes = [];
  const now = performance.now();
  if (now - lastAdjust < 2500) return;
  if (avg > 42 && dpr > Q.minDpr) { dpr = Math.max(Q.minDpr, dpr - 0.2); applyDpr(); lastAdjust = now; }
  else if (avg < 20 && dpr < Q.dpr) { dpr = Math.min(Q.dpr, dpr + 0.1); applyDpr(); lastAdjust = now; }
  void cpuMs;
}

function applyDpr() {
  renderer.setPixelRatio(dpr);
  if (composer) { composer.setPixelRatio(dpr); composer.setSize(innerWidth, innerHeight); }
  requestRender();
}
function onResize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  if (state.walk) walker.fitLens(); // e.g. the phone was turned
  renderer.setSize(innerWidth, innerHeight);
  if (composer) composer.setSize(innerWidth, innerHeight);
  requestRender();
}
addEventListener('resize', onResize);
addEventListener('orientationchange', () => setTimeout(onResize, 250));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { clock.getDelta(); requestRender(); } });
renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); toast(t('toast.lost'), 8000); });
// iOS may drop the GPU context while the home-screen app sits in the background; start fresh
renderer.domElement.addEventListener('webglcontextrestored', () => location.reload());

// ------------------------------------------------------------------ installable app (PWA)
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap';
function loadFont() {
  // optional; added from script so it never blocks the first paint (Google is blocked in mainland China)
  if (document.querySelector(`link[href="${FONT_URL}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = FONT_URL;
  document.head.appendChild(l);
}
const isStandalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
// iPadOS reports itself as a Mac with touch; exclude Android so emulators and Android tablets don't match
const isIOS = !/Android/i.test(navigator.userAgent) && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const inWeChat = /MicroMessenger/i.test(navigator.userAgent);
let deferredPrompt = null;
function registerServiceWorker() {
  // only on the hosted build: not in development, not from disk, not inside an embedding page
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || location.protocol !== 'https:' && location.hostname !== 'localhost') return;
  if (!document.querySelector('link[rel="manifest"]')) return;
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
function installDismissed() {
  try { return Date.now() - Number(localStorage.getItem('chiyu.installDismissed') || 0) < 14 * 864e5; } catch { return false; }
}
function showInstall(kind) {
  const card = $('#install');
  $('#install-msg').textContent = t('install.' + kind);
  $('#install-go').hidden = kind !== 'prompt';
  card.hidden = false;
  card.dataset.kind = kind;
}
function maybeOfferInstall() {
  if (!document.querySelector('link[rel="manifest"]') || isStandalone() || installDismissed() || !coarse) return;
  if (inWeChat) showInstall('wechat');
  else if (isIOS) showInstall('ios');
  else if (deferredPrompt) showInstall('prompt');
}
function bindInstall() {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (loaded) setTimeout(maybeOfferInstall, 1500);
  });
  addEventListener('appinstalled', () => { $('#install').hidden = true; toast(t('toast.installed'), 3000); });
  $('#install-close').addEventListener('click', () => {
    $('#install').hidden = true;
    try { localStorage.setItem('chiyu.installDismissed', String(Date.now())); } catch { /* optional */ }
  });
  $('#install-go').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    $('#install').hidden = true;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch { /* ignore */ }
    deferredPrompt = null;
  });
  onLang(() => { const k = $('#install').dataset.kind; if (k && !$('#install').hidden) showInstall(k); });
  // iOS Safari zooms the whole page on pinch even with maximum-scale; the 3D view handles pinch itself
  document.addEventListener('gesturestart', (e) => e.preventDefault());
}
let loaded = false;

// Offer the single-file copy for offline use, only where the site actually hosts it
function offerDownload() {
  if (!/^https?:$/.test(location.protocol)) return;
  fetch('./chiyu-house.html', { method: 'HEAD' })
    .then((r) => { if (r.ok && /html/.test(r.headers.get('content-type') || '')) for (const el of document.querySelectorAll('.offline')) el.hidden = false; })
    .catch(() => {});
}

// ------------------------------------------------------------------ start
(async () => {
  loadFont();
  try {
    await build();
  } catch (e) {
    console.error(e);
    fail(t('load.error') + (e.message || e));
    return;
  }
  buildFloorRail();
  bindUI();
  bindInstall();
  onLang(onLanguageChange);
  if (state.ao) setAO(true);
  setHint();
  $('#sun-out').textContent = hourLabel(state.hour);
  // opening move: drift in from a high, wide view
  camera.position.set(-30, 34, 58);
  controls.target.set(6.2, 2.5, 8.5);
  controls.update();
  const f = frameView(VIEWS[0]);
  flyTo(f.pos, f.tgt, 2.2, f.fov);
  offerDownload();
  loaded = true;
  registerServiceWorker();
  setTimeout(maybeOfferInstall, 2500);
  $('#loader').classList.add('done');
  setTimeout(() => { $('#loader').hidden = true; }, 900);
  loop();
  // debugging / automation hook (also renders synchronously when the tab is in the background)
  window.__chiyu = {
    state, scene, camera, controls, renderer, setFloor, setVariant, enterWalk, exitWalk, setHour, flyTo, applySection, requestRender, plane, walker,
    meshes: () => meshes, model: () => model, showInstall,
    snap() { if (tween) stepTween(99); if (state.walk) walker.update(0.016); else { controls.update(); camera.position.y = Math.max(camera.position.y, MIN_CAMERA_Y); } render(); },
  };
})();

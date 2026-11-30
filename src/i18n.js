// English / 中文 interface text. The language is picked from the link (#zh or #en), then a saved
// choice, then the device language, and can be switched at any time from the top bar.
const STR = {
  en: {
    'brand.name': 'Chiyu House',
    'compass.n': 'N',
    'brand.sub': 'Family house renovation · interactive model',
    'doc.title': 'Chiyu House',
    'lang.aria': 'Language',
    'mode.aria': 'Show existing or renovated',
    'mode.old': 'Existing',
    'mode.new': 'Renovated',
    'floors.aria': 'Floors',
    'dock.aria': 'Tools',
    'dock.orbit': 'Orbit', 'dock.walk': 'Walk', 'dock.section': 'Section', 'dock.roof': 'Roof',
    'dock.labels': 'Labels', 'dock.light': 'Light', 'dock.views': 'Views', 'dock.notes': 'Notes',
    'tip.orbit': 'Orbit', 'tip.walk': 'Walk through', 'tip.section': 'Sections', 'tip.roof': 'Show / hide roof',
    'tip.labels': 'Room labels', 'tip.light': 'Time of day', 'tip.views': 'Viewpoints', 'tip.notes': 'Design notes',
    'sec.title': 'Section', 'sec.off': 'Off', 'sec.long': 'Long', 'sec.cross': 'Cross', 'sec.plan': 'Plan',
    'sec.pos': 'Cut position', 'sec.height': 'Cut height', 'sec.lineX': 'Cut line (west → east)', 'sec.lineZ': 'Cut line (north → south)',
    'sec.flip': 'Flip side',
    'sec.helpOff': 'Choose a cut to slice the house.',
    'sec.helpFloor': 'The selected floor is shown as a plan model, cut 2.5 m above its floor.',
    'sec.helpY': 'Horizontal cut, like a floor plan.',
    'sec.helpX': 'Long section through the house.',
    'sec.helpZ': 'Cross section, east to west.',
    'sun.title': 'Light', 'sun.time': 'Time of day',
    'sun.morning': 'Morning', 'sun.noon': 'Noon', 'sun.golden': 'Golden hour', 'sun.evening': 'Evening',
    'sun.ao': 'Ambient occlusion (contact shadows; heavier on phones)',
    'sun.note': 'Sun path for latitude 25.5° N in early November. Plan north is taken as the top of the drawings.',
    'part.dawn': 'dawn', 'part.morning': 'morning', 'part.midday': 'midday', 'part.afternoon': 'afternoon',
    'part.golden': 'golden hour', 'part.dusk': 'dusk', 'part.evening': 'evening',
    'views.title': 'Viewpoints',
    'views.outline': 'Show original outline (red dashed, from p.1)',
    'notes.aria': 'Design notes', 'notes.eyebrow': 'Design notes', 'notes.title': 'Stone, timber and light', 'notes.close': 'Close notes',
    'note.oldTitle': 'Existing condition',
    'note.oldText': 'A massing study from the original outline on p.1. Heights, openings and finishes are assumed, and the interior was not documented.',
    'walk.go': 'Go to room', 'walk.exit': 'Exit walk', 'walk.courtyard': 'Courtyard',
    'hint.orbitTouch': 'Drag to orbit · pinch to zoom · two fingers to pan',
    'hint.orbitMouse': 'Drag to orbit · right-drag to pan · scroll to zoom',
    'hint.walkTouch': 'Left thumb: move · drag elsewhere: look',
    'hint.walkMouse': 'Drag or click to look · WASD / arrows to move · Shift to run · Esc to release',
    'toast.old': 'Existing condition', 'toast.new': 'Renovated design',
    'toast.roofOn': 'Roof shown', 'toast.roofOff': 'Roof hidden: look into the shrine pavilion',
    'toast.labels': 'Pick a floor on the left to see its room labels',
    'toast.walkTouch': 'Walk mode · use the left thumb pad to move',
    'toast.walkMouse': 'Walk mode · click and drag to look, WASD to move',
    'toast.lost': 'Graphics context lost. Reload the page to continue.',
    'toast.lang': 'English',
    'load.materials': 'Preparing materials…', 'load.site': 'Laying out the site and roads…',
    'load.walls': 'Raising the walls, floors and stair…', 'load.garden': 'Planting the courtyard…',
    'load.existing': 'Reconstructing the existing house…', 'load.merge': 'Merging geometry…',
    'load.light': 'Lighting the scene…', 'load.shaders': 'Compiling shaders…', 'load.ready': 'Ready',
    'load.webgl': 'This browser could not start WebGL. Try a recent Chrome, Safari or Edge.',
    'install.title': 'Install as an app',
    'install.go': 'Install',
    'install.close': 'Close',
    'install.ios': 'Tap the Share button, then “Add to Home Screen”.',
    'install.wechat': 'Open in your browser first: tap ··· at the top right, then “Open in Safari” (Android: “Open in browser”).',
    'install.prompt': 'Add it to your home screen and open it like an app, full screen and offline.',
    'toast.installed': 'Installed. Open it from your home screen.',
    'load.error': 'Something went wrong while building the model: ',
  },
  zh: {
    'brand.name': '赤屿老宅',
    'compass.n': '北',
    'brand.sub': '老宅改造 · 三维互动模型',
    'doc.title': '赤屿老宅',
    'lang.aria': '语言',
    'mode.aria': '切换现状与改造方案',
    'mode.old': '现状',
    'mode.new': '改造后',
    'floors.aria': '楼层',
    'dock.aria': '工具',
    'dock.orbit': '环视', 'dock.walk': '漫游', 'dock.section': '剖切', 'dock.roof': '屋顶',
    'dock.labels': '标注', 'dock.light': '光照', 'dock.views': '视角', 'dock.notes': '说明',
    'tip.orbit': '环视', 'tip.walk': '室内漫游', 'tip.section': '剖面', 'tip.roof': '显示 / 隐藏屋顶',
    'tip.labels': '房间名称', 'tip.light': '时间与光照', 'tip.views': '预设视角', 'tip.notes': '设计说明',
    'sec.title': '剖面', 'sec.off': '关闭', 'sec.long': '纵剖', 'sec.cross': '横剖', 'sec.plan': '平切',
    'sec.pos': '剖切位置', 'sec.height': '剖切高度', 'sec.lineX': '剖切位置（西 → 东）', 'sec.lineZ': '剖切位置（北 → 南）',
    'sec.flip': '翻转方向',
    'sec.helpOff': '选择一种剖切方式，查看房屋内部。',
    'sec.helpFloor': '所选楼层以平面模型显示，在楼面以上 2.5 米处剖切。',
    'sec.helpY': '水平剖切，如同平面图。',
    'sec.helpX': '沿南北方向纵向剖开房屋。',
    'sec.helpZ': '沿东西方向横向剖开房屋。',
    'sun.title': '光照', 'sun.time': '时间',
    'sun.morning': '上午', 'sun.noon': '正午', 'sun.golden': '夕照', 'sun.evening': '夜景',
    'sun.ao': '环境光遮蔽（接触阴影，手机上较耗电）',
    'sun.note': '日照按北纬 25.5°、十一月上旬计算。以图纸上方为北。',
    'part.dawn': '清晨', 'part.morning': '上午', 'part.midday': '中午', 'part.afternoon': '下午',
    'part.golden': '夕照', 'part.dusk': '黄昏', 'part.evening': '夜晚',
    'views.title': '视角',
    'views.outline': '显示原始建筑轮廓（红色虚线，见第 1 页）',
    'notes.aria': '设计说明', 'notes.eyebrow': '设计说明', 'notes.title': '石 · 木 · 光', 'notes.close': '关闭说明',
    'note.oldTitle': '现状',
    'note.oldText': '根据第 1 页原始轮廓生成的体量示意。层高、门窗和饰面均为假定，原有室内没有资料。',
    'walk.go': '前往房间', 'walk.exit': '退出漫游', 'walk.courtyard': '庭院',
    'hint.orbitTouch': '单指拖动旋转 · 双指捏合缩放 · 双指拖动平移',
    'hint.orbitMouse': '拖动旋转 · 右键拖动平移 · 滚轮缩放',
    'hint.walkTouch': '左下圆盘：移动 · 其他位置拖动：转视角',
    'hint.walkMouse': '拖动或点击转视角 · WASD / 方向键移动 · Shift 加速 · Esc 退出',
    'toast.old': '现状', 'toast.new': '改造方案',
    'toast.roofOn': '已显示屋顶', 'toast.roofOff': '已隐藏屋顶，可看到佛堂内部',
    'toast.labels': '在左侧选择楼层，即可看到房间名称',
    'toast.walkTouch': '漫游模式 · 用左下圆盘移动',
    'toast.walkMouse': '漫游模式 · 拖动转视角，WASD 移动',
    'toast.lost': '图形渲染中断，请刷新页面。',
    'toast.lang': '中文',
    'load.materials': '正在准备材质…', 'load.site': '正在布置场地和道路…',
    'load.walls': '正在搭建墙体、楼板和楼梯…', 'load.garden': '正在布置庭院…',
    'load.existing': '正在重建原有房屋…', 'load.merge': '正在合并模型…',
    'load.light': '正在布置灯光…', 'load.shaders': '正在编译着色器…', 'load.ready': '就绪',
    'load.webgl': '此浏览器无法启动 WebGL，请使用较新的 Chrome、Safari 或 Edge。',
    'install.title': '添加到主屏幕',
    'install.go': '安装',
    'install.close': '关闭',
    'install.ios': '点击“分享”按钮，再选择“添加到主屏幕”。',
    'install.wechat': '请先用浏览器打开：点右上角“···”，选择“在 Safari 中打开”（安卓为“在浏览器打开”）。',
    'install.prompt': '添加到主屏幕后，可以像应用一样全屏打开，没有网络也能看。',
    'toast.installed': '已安装，可从主屏幕打开。',
    'load.error': '生成模型时出错：',
  },
};

let lang = 'en';
const listeners = [];

export function detectLang() {
  const h = (location.hash || '').replace('#', '').toLowerCase();
  if (h === 'zh' || h === 'en') return h;
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'zh' || q === 'en') return q;
  try { const s = localStorage.getItem('chiyu.lang'); if (s === 'zh' || s === 'en') return s; } catch { /* storage may be blocked */ }
  const langs = navigator.languages || [navigator.language || 'en'];
  return langs.some((l) => /^zh/i.test(l)) ? 'zh' : 'en';
}

export const getLang = () => lang;
export const t = (key) => STR[lang][key] ?? STR.en[key] ?? key;
// pick from an { en, zh } pair
export const tx = (o) => (o == null ? '' : typeof o === 'string' ? o : o[lang] ?? o.en);
export const onLang = (fn) => listeners.push(fn);

export function setLang(l, { remember = true } = {}) {
  lang = l === 'zh' ? 'zh' : 'en';
  if (remember) {
    try { localStorage.setItem('chiyu.lang', lang); } catch { /* optional */ }
    try { history.replaceState(null, '', location.pathname + location.search + '#' + lang); } catch { /* optional */ }
  }
  apply();
  for (const fn of listeners) fn(lang);
}

export function apply(root = document) {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.dataset.lang = lang;
  document.title = t('doc.title');
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle);
  for (const el of root.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  for (const el of root.querySelectorAll('[data-lang-block]')) el.hidden = el.dataset.langBlock !== lang;
  for (const b of root.querySelectorAll('#lang button')) {
    b.classList.toggle('on', b.dataset.l === lang);
    b.setAttribute('aria-pressed', String(b.dataset.l === lang));
  }
}

// 藏域 · 馆藏语义地形
// 4,312 件文物按六维类别特征的 MCA 投影落在同一片纸上；类别锚点可悬停、锁定，
// 圆点可逐个打开标本抽屉。界面遵循首页（暖纸、满幅有机画布、超大字题）与陶瓷形谱（无卡片、下划线文字控件、标本式详情）。
import {buildWeaveModel, dateSpan, precisionLabel, museumShort} from './weave-model.js';
import {TAGS} from './viz-lib.js';
import {ObjectDrawer} from './object-drawer.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmt = n => Number(n).toLocaleString('en-US');
const pct = (n, d) => (d ? `${((n / d) * 100).toFixed(1)}%` : '0.0%');
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const DESIGN_W = 1540, DESIGN_H = 800;

const DIM_COLORS = {
  museum: '#b08042',
  material: '#b5553d',
  technique: '#4d7f69',
  motif: '#806594',
  origin: '#487796',
  era: '#8c7a45',
};

const COLOR_DIMS = ['material', 'museum', 'technique', 'motif', 'origin', 'era'];

const COLOR_PALETTES = {
  material: {
    '纺织': '#b85c3f', '陶瓷': '#38758d', '纸本': '#b08c45', '金属': '#5a8672', '玉石骨角': '#86a366',
    '木竹漆': '#8a5b40', '复合及其他': '#8a6f9c', '玻璃': '#5a9fa7', '未标注': '#999486',
  },
  museum: {
    'the V&A': '#b08042', '卢浮宫博物馆': '#4f80a1', '北京故宫博物院（故宫专题）': '#af563f',
    '大都会艺术博物馆': '#5f8b6f', '京都国立博物馆': '#876fa1', '台北故宫博物馆': '#b79954',
    '澳大利亚国家博物馆': '#ac6e88', '正仓院': '#7b8f9e',
  },
  technique: {
    '织绣': '#b7593f', '烧造施釉': '#3f7d9b', '彩绘印刷': '#b08a44', '雕刻镶嵌': '#5c8b72',
    '铸锻': '#8a6a4d', '其他工艺': '#8d6f9e', '未标注': '#9d9990',
  },
  motif: {
    '山水':'#438584','草木':'#778941','兽类':'#8a5a40','虫蝶':'#8d67a1',
    '纹章':'#a97121','水族':'#346b93','云纹':'#718497','未识别': '#9b9283', '花卉': '#b55b6b', '人物': '#b27a42', '龙凤': '#a8472f', '莲花': '#a76591',
    '鸟禽': '#4f8d7f', '多重母题': '#7f669c', '几何': '#5d718d', '海浪': '#477fa3', '葡萄': '#765283',
  },
  origin: {
    '中国': '#b3523b', '埃及': '#b58a42', '法国': '#4f7fa3', '英国': '#4d806c', '伊朗': '#3f8d90',
    '德国': '#7a6b8e', '其他 16 国': '#8b8b58', '多国家': '#91617b', '未标注': '#9c9588',
  },
  era: {
    '前3500—前1': '#b65a3d', '1—999': '#c3904a', '1000—1499': '#8c9850', '1500—1799': '#4c8982',
    '1800—1999': '#466c8e', '2000—2099': '#7c5d8d', '无年代': '#aaa397',
  },
};

// 手工排布的锚点标签：每个类别相对其重心锚点的方位（s）与间距（g，px；dx/dy 为像素微调）。
// 仅面向桌面视口；只显示当前着色维度的标签。
const LABEL_MANUAL = {
  // 材料（9）
  'material:陶瓷': {s: 'dr', g: 12},
  'material:纺织': {s: 'l', g: 12},
  'material:纸本': {s: 'l', g: 12},
  'material:金属': {s: 'r', g: 12},
  'material:玉石骨角': {s: 'l', g: 12},
  'material:木竹漆': {s: 'ul', g: 10},
  'material:复合及其他': {s: 'r', g: 12},
  'material:玻璃': {s: 'l', g: 30},
  'material:未标注': {s: 'l', g: 12},
  // 机构（8）
  'museum:the V&A': {s: 'd', g: 12},
  'museum:卢浮宫博物馆': {s: 'l', g: 12},
  'museum:北京故宫博物院（故宫专题）': {s: 'l', g: 12},
  'museum:大都会艺术博物馆': {s: 'r', g: 14},
  'museum:京都国立博物馆': {s: 'r', g: 14, dy: 6},
  'museum:台北故宫博物馆': {s: 'r', g: 12},
  'museum:澳大利亚国家博物馆': {s: 'l', g: 14},
  'museum:正仓院': {s: 'r', g: 12},
  // 工艺（7）
  'technique:织绣': {s: 'l', g: 12},
  'technique:烧造施釉': {s: 'd', g: 32},
  'technique:未标注': {s: 'r', g: 12},
  'technique:彩绘印刷': {s: 'l', g: 12},
  'technique:雕刻镶嵌': {s: 'l', g: 12},
  'technique:铸锻': {s: 'l', g: 12},
  'technique:其他工艺': {s: 'r', g: 12},
  // 纹样（10）
  'motif:未识别': {s: 'l', g: 24},
  'motif:花卉': {s: 'r', g: 12},
  'motif:人物': {s: 'r', g: 12},
  'motif:几何': {s: 'r', g: 12},
  'motif:葡萄': {s: 'r', g: 12},
  'motif:鸟禽': {s: 'u', g: 24},
  'motif:龙凤': {s: 'l', g: 12},
  'motif:多重母题': {s: 'l', g: 12},
  'motif:海浪': {s: 'r', g: 12},
  'motif:莲花': {s: 'l', g: 12},
  // 来源（9）
  'origin:中国': {s: 'd', g: 12},
  'origin:其他 16 国': {s: 'd', g: 12},
  'origin:伊朗': {s: 'r', g: 12},
  'origin:英国': {s: 'l', g: 14, dy: 16},
  'origin:埃及': {s: 'u', g: 34},
  'origin:多国家': {s: 'r', g: 12},
  'origin:未标注': {s: 'l', g: 12},
  'origin:德国': {s: 'l', g: 12},
  'origin:法国': {s: 'l', g: 12},
  // 年代（7）
  'era:前3500—前1': {s: 'd', g: 12},
  'era:1800—1999': {s: 'r', g: 12},
  'era:1000—1499': {s: 'r', g: 12},
  'era:2000—2099': {s: 'l', g: 12},
  'era:1—999': {s: 'l', g: 12},
  'era:1500—1799': {s: 'l', g: 12},
  'era:无年代': {s: 'r', g: 12},
};


const ROLE_ZH = {
  made: '制作', manufactured: '制造', produced: '制作', designed: '设计', discovered: '发现',
  found: '出土', excavated: '出土', decorated: '装饰', photographed: '拍摄', woven: '织造',
  printed: '印刷', embroidered: '刺绣', painted: '绘制', published: '出版', carved: '雕刻',
  retailed: '零售', sold: '交易', assembled: '组装', assayed: '检测',
};
const ORIGIN_STATUS_ZH = {mapped: '已匹配', missing: '未标注', unmatched: '未匹配'};

const state = {
  ready: false,
  model: null,
  projections: null,
  projection: null,
  terrains: {},
  terrain: null,
  anchors: [],
  anchorByKey: new Map(),
  profiles: [],
  maxProfileCount: 0,
  colorDim: 'material',
  layers: {density: true, anchors: true, labels: true},
  filters: {},
  baseMask: null,
  baseList: null,
  baseCount: 0,
  matchedCounts: null,
  hoverAnchor: null,
  hoverAnchorEl: null,
  hoverProfile: -1,
  tipKind: null,
  pointer: {x: -9999, y: -9999, cx: -9999, cy: -9999, inside: false, type: 'mouse'},
  map: null,
  labelEls: new Map(),
  labelParts: new Map(),
  labelPos: new Map(),
  hiddenLabels: new Set(),
  legendButtons: [],
  W: 0, H: 0, dpr: 1,
  footH: 0,
  drawerOpen: false,
  drawerIndex: -1,
  drawerList: [],
  drawerPos: -1,
  layoutRaf: 0,
  drawRaf: 0,
  lastFocus: null,
  legacyResultsOpen: false,
  legacyResultsProfile: null,
  legacyResultsLimit: 60,
  legacyResultsLastFocus: null,
  legacyDrawer: null,
  recordLookup: null,
  reduced: false,
};

let els = {};
let ctx = null;

function cacheElements() {
  els = {
    shell: $('#cy-main'),
    canvas: $('#cy-canvas'),
    head: $('#cy-head'),
    labels: $('#cy-labels'),
    tip: $('#cy-tip'),
    foot: $('#cy-foot'),
    status: $('#cy-status'),
    legend: $('#cy-legend'),
    legendTitle: $('#cy-legend-title'),
    colorTabs: $('#cy-color'),
    layerTabs: $('#cy-layers'),
    edgeNote: $('.cy-edge-note'),
    loading: $('#cy-loading'),
    loadingText: $('#cy-loading-text'),
    scrim: $('#cy-scrim'),
    drawer: $('#cy-drawer'),
    drawerClose: $('#cy-drawer-close'),
    drawerKicker: $('#cy-d-kicker'),
    dKicker: $('#cy-d-kicker'),
    dFigure: $('#cy-d-figure'),
    dImg: $('#cy-d-img'),
    dBody: $('#cy-d-body'),
    dEyebrow: $('#cy-d-eyebrow'),
    dTitle: $('#cy-d-title'),
    dDate: $('#cy-d-date'),
    dFields: $('#cy-d-fields'),
    dTags: $('#cy-d-tags'),
    dPrev: $('#cy-d-prev'),
    dNext: $('#cy-d-next'),
    dPos: $('#cy-d-pos'),
    dLink: $('#cy-d-link'),
    legacyResults: $('#cy-results'),
    legacyResultsKicker: $('#cy-results-kicker'),
    legacyResultsTitle: $('#cy-results-title'),
    legacyResultsSummary: $('#cy-results-summary'),
    legacyResultsList: $('#cy-results-list'),
    legacyResultsMore: $('#cy-results-more'),
    legacyResultsClose: $('#cy-results-close'),
    live: $('#cy-live'),
  };
  ctx = els.canvas.getContext('2d');
}

/* ---------- data ---------- */

function buildAnchors() {
  const model = state.model;
  state.anchors = [];
  state.anchorByKey = new Map();
  for (const axis of model.axes) {
    for (const cat of axis.categories) {
      const key = `${axis.key}:${cat.id}`;
      const anchor = {
        key,
        axisKey: axis.key,
        axisLabel: axis.label,
        axisIndex: axis.axisIndex,
        catId: cat.id,
        catIndex: model.catIndex[axis.key].get(cat.id),
        label: axis.key === 'museum' ? museumShort(cat.id) : cat.label,
        count: cat.count,
        dx: 0, dy: 0,
        sx: 0, sy: 0,
        dimColor: DIM_COLORS[axis.key],
      };
      state.anchors.push(anchor);
      state.anchorByKey.set(key, anchor);
    }
  }
}

// 同一六维类别组合的记录在 MCA 中坐标完全相同（4,312 条 → 590 个唯一组合）。
// 按组合聚合为加权圆圈：位置不变，圆面积随件数增大，避免 495 条记录叠成一个点。
function buildProfiles() {
  const model = state.model;
  const byKey = new Map();
  const profiles = [];
  for (let i = 0; i < model.records.length; i++) {
    const cats = model.records[i].cats;
    const key = cats.join('|');
    let p = byKey.get(key);
    if (!p) {
      p = {
        key, cats: cats.slice(), members: [], count: 0,
        dx: 0, dy: 0, sx: 0, sy: 0, r: 2,
        color: {}, rank: 0, index: profiles.length,
      };
      byKey.set(key, p);
      profiles.push(p);
    }
    p.members.push(i);
    p.count++;
  }
  profiles.sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
  profiles.forEach((p, idx) => { p.rank = idx; p.index = idx; });
  for (const dim of COLOR_DIMS) {
    const axisIndex = model.axisIndex[dim];
    const axis = model.axes[axisIndex];
    const palette = COLOR_PALETTES[dim];
    for (const p of profiles) p.color[dim] = palette[axis.categories[p.cats[axisIndex]].id] || '#8a877b';
  }
  state.profiles = profiles;
  state.maxProfileCount = profiles[0]?.count || 0;
  state.hoverProfile = -1;
}

function profileMatches(profile, checks) {
  for (const [axisIndex, catIndex] of checks) {
    if (profile.cats[axisIndex] !== catIndex) return false;
  }
  return true;
}

function activeChecks() {
  const model = state.model;
  return Object.entries(state.filters).map(([key, catId]) => [model.axisIndex[key], model.catIndex[key].get(catId)]);
}

function anchorPinRadius(anchor, labeled) {
  return labeled ? 3.6 + 1.4 * Math.sqrt(anchor.count / 3520) : 2.0;
}

// 当前着色维度对应的锚点；只绘制这一个维度的类别重心。
function activeDimAnchors() {
  return state.anchors.filter(a => a.axisKey === state.colorDim);
}

// 选中（锁定）当前着色维度的一个锚点时，其余锚点隐藏；用 activeDim 区分其他维度已有的锁定条件。
function selectedAnchorKey() {
  const catId = state.filters[state.colorDim];
  return catId ? `${state.colorDim}:${catId}` : null;
}

function visibleAnchors() {
  if (!state.ready || !state.layers.anchors) return [];
  const anchors = activeDimAnchors();
  const sel = selectedAnchorKey();
  return sel ? anchors.filter(a => a.key === sel) : anchors;
}

function anchorTint(anchor) {
  const pal = COLOR_PALETTES[anchor.axisKey];
  return (anchor.axisKey === state.colorDim && pal && pal[anchor.catId]) || anchor.dimColor;
}

// 把 6,924 个点与 50 个类别重心切换到「主着色维度加权 3×」的那套投影（同时切换等高线底图）。
function applyProjection(dim) {
  const proj = state.projections && state.projections[dim];
  if (!proj) throw new Error(`missing weighted projection: ${dim}`);
  state.projection = proj;
  state.terrain = state.terrains[dim] || null;
  for (const p of state.profiles) {
    const coord = proj.points[p.members[0]];
    p.dx = coord[0]; p.dy = coord[1];
  }
  for (const a of state.anchors) {
    const coord = proj.anchors[a.key];
    if (!coord) throw new Error(`missing anchor coordinate: ${a.key} (${dim})`);
    a.dx = coord[0]; a.dy = coord[1];
  }
}

function anchorIsProminent(anchor) {
  if (!state.layers.labels) return true;
  return state.labelParts.has(anchor.key) && !state.hiddenLabels.has(anchor.key);
}

/* ---------- geometry / layout ---------- */

function layout() {
  if (!state.ready) return;
  const shellR = els.shell.getBoundingClientRect();
  const W = Math.max(160, Math.round(shellR.width));
  const H = Math.max(180, Math.round(shellR.height));
  state.W = W; state.H = H;
  state.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  els.canvas.width = Math.round(W * state.dpr);
  els.canvas.height = Math.round(H * state.dpr);
  els.canvas.style.width = `${W}px`;
  els.canvas.style.height = `${H}px`;

  const headR = els.head.getBoundingClientRect();
  const footR = els.foot.getBoundingClientRect();
  state.footH = footR.height;
  const mobile = W < 720;
  const padX = mobile ? 10 : Math.max(24, Math.min(46, W * 0.028));
  const headBottom = headR.bottom - shellR.top;
  els.shell.style.setProperty('--cy-head-h', `${Math.round(headBottom)}px`);
  document.body.style.setProperty('--cy-head-h', `${Math.round(headBottom)}px`);
  const noteR = els.edgeNote && els.edgeNote.getClientRects().length ? els.edgeNote.getBoundingClientRect() : null;
  const noteBottom = noteR ? noteR.bottom - shellR.top : headBottom;
  const footTop = footR.top - shellR.top;
  const top = Math.min(H * 0.62, Math.max(headBottom, noteBottom) + (mobile ? 4 : 10));
  const bottom = Math.max(top + 170, footTop - (mobile ? 2 : 4));
  state.map = {
    x0: padX, y0: top, w: Math.max(120, W - padX * 2), h: Math.max(160, bottom - top), mobile,
  };
  const map = state.map;
  const space = Math.sqrt((map.w / DESIGN_W) * (map.h / DESIGN_H));
  const k = 0.84 * clamp(space, 0.6, 1);
  const minR = mobile ? 1.7 : 1.9;
  for (const p of state.profiles) {
    p.sx = map.x0 + (p.dx / DESIGN_W) * map.w;
    p.sy = map.y0 + (p.dy / DESIGN_H) * map.h;
    p.r = Math.max(minR, Math.sqrt(p.count) * k);
  }
  for (const a of state.anchors) {
    a.sx = map.x0 + (a.dx / DESIGN_W) * map.w;
    a.sy = map.y0 + (a.dy / DESIGN_H) * map.h;
  }
  layoutLabels();
  draw();
}

function labelAvailableCount(anchor) {
  return state.baseMask ? anchorMatched(anchor) : anchor.count;
}

// 锚点标签采用手工方位表（LABEL_MANUAL）；这里只负责把方位换算成像素位置、
// 夹在视口安全区内、按当前筛选/悬停状态做冲突保护（万一相撞才隐藏）。
function labelOffset(anchor, el, spec) {
  const w = el.offsetWidth || 56, h = el.offsetHeight || 17;
  const g = spec.g ?? 11;
  let x = 0, y = 0;
  switch (spec.s) {
    case 'l': x = -(w / 2 + g); break;
    case 'u': y = -(h / 2 + g); break;
    case 'd': y = h / 2 + g; break;
    case 'ur': x = w / 2 + g * 0.72; y = -(h / 2 + g * 0.72); break;
    case 'ul': x = -(w / 2 + g * 0.72); y = -(h / 2 + g * 0.72); break;
    case 'dr': x = w / 2 + g * 0.72; y = h / 2 + g * 0.72; break;
    case 'dl': x = -(w / 2 + g * 0.72); y = h / 2 + g * 0.72; break;
    default: x = w / 2 + g; break;
  }
  return {x: anchor.sx + x + (spec.dx || 0), y: anchor.sy + y + (spec.dy || 0), w, h};
}

function layoutLabels() {
  if (!state.ready || !state.map) return;
  const map = state.map;
  const showLabels = state.layers.anchors && state.layers.labels;
  els.labels.classList.toggle('is-hidden', !showLabels);
  state.hiddenLabels = new Set();
  state.labelPos = new Map();
  const shownKeys = new Set(visibleAnchors().map(a => a.key));
  for (const [key, el] of state.labelEls) {
    el.classList.remove('is-overlap');
    if (!showLabels || !shownKeys.has(key)) {
      el.style.display = 'none';
      continue;
    }
    el.style.display = '';
    el.style.left = '0px';
    el.style.top = '0px';
  }
  if (!showLabels) return;

  const anchors = visibleAnchors().filter(a => state.labelEls.has(a.key));
  anchors.sort((a, b) => labelAvailableCount(b) - labelAvailableCount(a) || b.count - a.count || a.key.localeCompare(b.key));

  const placed = [];
  const checks = activeChecks();
  const hoverAnchor = state.hoverAnchor ? state.anchorByKey.get(state.hoverAnchor) : null;
  // 只避让「圆内写有件数」的较大圆（桌面 r≥5.9），小圆点可被标签纸色晕边压住
  const obstacles = state.profiles.filter(p => {
    if (p.r < 5.9) return false;
    if (checks.length && !profileMatches(p, checks)) return false;
    if (hoverAnchor && p.cats[hoverAnchor.axisIndex] !== hoverAnchor.catIndex) return false;
    return true;
  }).map(p => ({x: p.sx, y: p.sy, r: p.r + 0.5}));

  const footTop = els.foot.getBoundingClientRect().top - els.shell.getBoundingClientRect().top;
  const boundL = 6, boundR = state.W - 6;
  const boundT = map.y0 - 4, boundB = Math.min(footTop - 4, map.y0 + map.h + 10);

  for (const a of anchors) {
    const el = state.labelEls.get(a.key);
    const cfg = LABEL_MANUAL[a.key];
    if (!cfg) { el.style.display = 'none'; state.hiddenLabels.add(a.key); continue; }
    const pos = labelOffset(a, el, cfg);
    const hw = pos.w / 2, hh = pos.h / 2;
    const x = clamp(pos.x, boundL + hw, Math.max(boundL + hw, boundR - hw));
    const y = clamp(pos.y, boundT + hh, Math.max(boundT + hh, boundB - hh));
    const rect = {l: x - hw, r: x + hw, t: y - hh, b: y + hh};
    const padded = {l: rect.l - 4, r: rect.r + 4, t: rect.t - 2, b: rect.b + 2};
    let clash = placed.some(o => padded.l < o.r && o.l < padded.r && padded.t < o.b && o.t < padded.b);
    if (!clash) {
      for (const o of obstacles) {
        const nx = clamp(o.x, rect.l, rect.r), ny = clamp(o.y, rect.t, rect.b);
        if ((nx - o.x) ** 2 + (ny - o.y) ** 2 < o.r * o.r) { clash = true; break; }
      }
    }
    if (clash) {
      el.style.display = 'none';
      el.classList.add('is-overlap');
      state.hiddenLabels.add(a.key);
      continue;
    }
    el.style.left = `${x.toFixed(1)}px`;
    el.style.top = `${y.toFixed(1)}px`;
    state.labelPos.set(a.key, {x, y});
    placed.push(padded);
  }
}

function scheduleLayout() {
  cancelAnimationFrame(state.layoutRaf);
  state.layoutRaf = requestAnimationFrame(() => { state.layoutRaf = 0; layout(); });
}

/* ---------- filters / base subset ---------- */

function rebuildBase() {
  const model = state.model;
  const keys = Object.keys(state.filters);
  const n = model.records.length;
  if (!keys.length) {
    state.baseMask = null;
    state.baseList = null;
    state.baseCount = n;
    state.matchedCounts = null;
    return;
  }
  const checks = keys.map(k => [model.axisIndex[k], model.catIndex[k].get(state.filters[k])]);
  const mask = new Uint8Array(n);
  const list = [];
  const matched = model.axes.map(a => new Array(a.categories.length).fill(0));
  let count = 0;
  for (let i = 0; i < n; i++) {
    const cats = model.records[i].cats;
    let ok = true;
    for (const [a, c] of checks) { if (cats[a] !== c) { ok = false; break; } }
    if (!ok) continue;
    mask[i] = 1; list.push(i); count++;
    for (let a = 0; a < cats.length; a++) matched[a][cats[a]]++;
  }
  state.baseMask = mask;
  state.baseList = list;
  state.baseCount = count;
  state.matchedCounts = matched;
}

function countWithFilters(filters) {
  const model = state.model;
  const keys = Object.keys(filters);
  if (!keys.length) return model.records.length;
  const checks = keys.map(k => [model.axisIndex[k], model.catIndex[k].get(filters[k])]);
  let count = 0;
  for (let i = 0; i < model.records.length; i++) {
    const cats = model.records[i].cats;
    let ok = true;
    for (const [a, c] of checks) { if (cats[a] !== c) { ok = false; break; } }
    if (ok) count++;
  }
  return count;
}

function anchorMatched(anchor) {
  return state.baseMask ? state.matchedCounts[anchor.axisIndex][anchor.catIndex] : anchor.count;
}

function isAnchorDisabled(anchor) {
  return !!state.baseMask && anchorMatched(anchor) === 0 && state.filters[anchor.axisKey] !== anchor.catId;
}

function applyFilterChange() {
  rebuildBase();
  syncFilterUI();
  const fh = els.foot.getBoundingClientRect().height;
  if (Math.abs(fh - state.footH) > 1) layout(); else { layoutLabels(); scheduleDraw(); }
}

function toggleFilter(axisKey, catId) {
  if (!state.ready) return;
  closeLegacySidebar();
  const next = {...state.filters};
  if (next[axisKey] === catId) delete next[axisKey];
  else {
    next[axisKey] = catId;
    if (Object.keys(state.filters).length > 0 && countWithFilters(next) === 0) return;
  }
  clearHoverAnchor();
  clearHoverProfile();
  hideTip();
  state.filters = next;
  applyFilterChange();
}

function clearFilters() {
  closeLegacySidebar();
  if (!Object.keys(state.filters).length) return;
  clearHoverAnchor();
  clearHoverProfile();
  hideTip();
  state.filters = {};
  applyFilterChange();
}

function syncFilterUI() {
  const model = state.model;
  const active = !!state.baseMask;
  // labels（只存在当前着色维度的锚点标签）
  for (const [key, el] of state.labelEls) {
    const anchor = state.labelParts.get(key);
    if (!el || !anchor) continue;
    const matched = active ? state.matchedCounts[anchor.axisIndex][anchor.catIndex] : anchor.count;
    const isActive = state.filters[anchor.axisKey] === anchor.catId;
    const zero = active && matched === 0 && !isActive;
    const ct = el.querySelector('.ct');
    if (ct) ct.textContent = fmt(matched);
    el.classList.toggle('is-active', isActive);
    el.classList.toggle('is-zero', zero);
    el.setAttribute('aria-pressed', String(isActive));
    el.setAttribute('aria-label', `${anchor.axisLabel} · ${anchor.label}：${fmt(matched)} 枚${isActive ? '，已锁定' : '，点击锁定'}`);
  }
  // legend (current color dim)
  const colorAxisKey = state.colorDim;
  const colorAxis = model.axes[model.axisIndex[colorAxisKey]];
  state.legendButtons.forEach((btn, ci) => {
    const cat = colorAxis.categories[ci];
    if (!cat) return;
    const anchor = state.anchorByKey.get(`${colorAxisKey}:${cat.id}`);
    if (!anchor) return;
    const matched = active ? state.matchedCounts[anchor.axisIndex][anchor.catIndex] : anchor.count;
    const isActive = state.filters[anchor.axisKey] === anchor.catId;
    const zero = active && matched === 0 && !isActive;
    btn.classList.toggle('is-zero', zero);
    btn.setAttribute('aria-pressed', String(isActive));
    btn.title = active ? `${cat.label}：当前 ${fmt(matched)} 枚 / 全库 ${fmt(cat.count)} 枚` : `${cat.label}：${fmt(cat.count)} 枚`;
  });
  // status / chips
  const filterKeys = Object.keys(state.filters);
  if (!filterKeys.length) {
    els.status.innerHTML = '';
  } else {
    const chips = model.axes.filter(axis => axis.key in state.filters).map(axis => {
      const catId = state.filters[axis.key];
      const cat = axis.categories.find(c => c.id === catId);
      if (!cat) return '';
      const label = axis.key === 'museum' ? museumShort(cat.id) : cat.label;
      return `<button type="button" class="cy-chip" data-remove-axis="${esc(axis.key)}"><span>${esc(axis.label)} · ${esc(label)}</span><small>${fmt(cat.count)}</small><i aria-hidden="true">×</i></button>`;
    }).join('');
    els.status.innerHTML = `<span class="cy-lock">锁定 <b>${fmt(state.baseCount)}</b> / ${fmt(model.total)} 件</span>${chips}<button type="button" class="cy-clear" data-cy-clear="1">清除</button>`;
  }
  // labels preview classes
  for (const [key, el] of state.labelEls) el.classList.toggle('is-preview', state.hoverAnchor === key);
}

/* ---------- color / layers ---------- */

function renderLegend() {
  const model = state.model;
  const axis = model.axes[model.axisIndex[state.colorDim]];
  const palette = COLOR_PALETTES[state.colorDim] || {};
  els.legendTitle.textContent = axis.key === 'motif' ? '纹样 · 两类及以上归入多重母题' : `点色 · ${axis.label}`;
  if (axis.key === 'motif') {
    const select = document.createElement('select');
    select.className = 'cy-ceramic-index';
    select.setAttribute('aria-label', '按题材查全部陶瓷，含多重母题');
    const groups = new Map([...TAGS, '未识别'].map(tag => [tag, []]));
    let total = 0;
    model.records.forEach(({item}, index) => {
      if (item.material !== '陶瓷') return;
      total++;
      for (const tag of item.motifs.length ? item.motifs : ['未识别']) groups.get(tag)?.push(index);
    });
    select.add(new Option('陶瓷纹样名录', ''));
    for (const [tag, members] of groups) select.add(new Option(tag+' · '+members.length+' 条', tag));
    select.onchange = () => {
      const tag = select.value;
      if (!tag) return;
      openLegacyResults({members:groups.get(tag), label:'全部陶瓷 '+fmt(total)+' 条　/　'+tag});
      select.value = '';
    };
    els.legendTitle.prepend(select);
  }
  els.legend.setAttribute('aria-label', `点色图例：${axis.label}，点击锁定类别`);
  els.legend.innerHTML = '';
  state.legendButtons = [];
  axis.categories.forEach((cat, ci) => {
    const p = palette[cat.id] || '#9a9488';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cy-leg';
    btn.style.setProperty('--c', p);
    btn.dataset.axis = axis.key;
    btn.dataset.cat = cat.id;
    btn.innerHTML = `<i aria-hidden="true"></i><span>${esc(cat.label)}</span>`;
    const anchorKey = `${axis.key}:${cat.id}`;
    btn.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || btn.classList.contains('is-zero')) return;
      const anchor = state.anchorByKey.get(anchorKey);
      if (anchor) hoverAnchor(anchor, btn, true);
    });
    btn.addEventListener('pointerleave', () => leaveAnchor(anchorKey));
    btn.addEventListener('focus', () => {
      if (btn.classList.contains('is-zero')) return;
      const anchor = state.anchorByKey.get(anchorKey);
      if (anchor) hoverAnchor(anchor, btn, true);
    });
    btn.addEventListener('blur', () => leaveAnchor(anchorKey));
    btn.addEventListener('click', () => toggleFilter(axis.key, cat.id));
    els.legend.append(btn);
    state.legendButtons.push(btn);
  });
}

function syncColorButtons() {
  $$('button[data-color]', els.colorTabs).forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.color === state.colorDim)));
}

function syncLayerButtons() {
  $$('button[data-layer]', els.layerTabs).forEach(btn => btn.setAttribute('aria-pressed', String(!!state.layers[btn.dataset.layer])));
  els.labels.classList.toggle('is-hidden', !(state.layers.anchors && state.layers.labels));
}

function setColorDim(dim) {
  if (!state.ready || dim === state.colorDim || !COLOR_PALETTES[dim]) return;
  clearHoverAnchor();
  clearHoverProfile();
  hideTip();
  state.colorDim = dim;
  applyProjection(dim);
  buildLabelsDOM();
  renderLegend();
  syncColorButtons();
  syncFilterUI();
  layout();
}

function toggleLayer(layer) {
  if (!state.ready || !(layer in state.layers)) return;
  state.layers[layer] = !state.layers[layer];
  if (!state.layers.anchors) clearHoverAnchor();
  syncLayerButtons();
  if (!state.layers.anchors || !state.layers.labels) {
    /* DOM labels hidden via CSS class; keep hover states clean */
    if (state.tipKind === 'anchor') { clearHoverAnchor(); hideTip(); }
  }
  layoutLabels();
  scheduleDraw();
}

/* ---------- canvas drawing ---------- */

function scheduleDraw() {
  if (state.drawRaf) return;
  state.drawRaf = requestAnimationFrame(() => {
    state.drawRaf = 0;
    draw();
  });
}

function draw() {
  if (!state.ready || !state.map) return;
  const W = state.W, H = state.H;
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const map = state.map;
  const model = state.model;

  // 1. terrain contours (organic, transparent edge; no frame / card)
  if (state.layers.density && state.terrain) {
    ctx.save();
    ctx.globalAlpha = 0.94;
    ctx.drawImage(state.terrain, map.x0, map.y0, map.w, map.h);
    ctx.restore();
  }

  const profiles = state.profiles;
  const dim = state.colorDim;
  const checks = activeChecks();
  const filtering = checks.length > 0;
  const hoverAnchor = state.hoverAnchor ? state.anchorByKey.get(state.hoverAnchor) : null;
  const pointer = state.pointer;
  const hv = state.hoverProfile;
  const magOn = pointer.inside && pointer.type !== 'touch' && !state.drawerOpen && hv < 0 && !hoverAnchor;
  const magRadius = map.mobile ? 54 : 86;
  const isFocus = p => {
    if (filtering && !profileMatches(p, checks)) return false;
    if (hoverAnchor && p.cats[hoverAnchor.axisIndex] !== hoverAnchor.catIndex) return false;
    return true;
  };

  // 2. 引导线画在圆圈下方：即使锚点重心落在圆圈内部，线也不会横穿圆内件数
  if (state.layers.anchors && state.layers.labels) {
    ctx.save();
    for (const anchor of visibleAnchors()) {
      const lp = state.labelPos.get(anchor.key);
      if (!lp) continue;
      const active = state.filters[anchor.axisKey] === anchor.catId;
      const hot = active || state.hoverAnchor === anchor.key;
      ctx.strokeStyle = hot ? 'rgba(165,76,55,.66)' : (anchorTint(anchor) + '66');
      ctx.lineWidth = hot ? 1.25 : 0.9;
      ctx.beginPath();
      ctx.moveTo(anchor.sx, anchor.sy);
      ctx.lineTo(lp.x, lp.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. 同一六维组合的加权圆圈：先画未命中的淡出层，再把命中组合叠在上面；
  //    每层内按件数从大到小绘制，大圆在下、小圆在上，避免小聚落被完全盖住。
  ctx.save();
  for (const wantFocus of [false, true]) {
    for (const p of profiles) {
      const focus = isFocus(p);
      if (focus !== wantFocus) continue;
      let r = p.r;
      let alpha = focus ? 0.86 : 0.09;
      if (hv === p.index) r *= 1.08;
      if (magOn && focus) {
        const d = Math.hypot(p.sx - pointer.x, p.sy - pointer.y);
        if (d < magRadius) {
          const e = 1 - d / magRadius;
          r *= 1 + 0.3 * e * e * (3 - 2 * e);
          alpha = Math.min(1, alpha + 0.1 * e);
        }
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color[dim];
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, TAU);
      ctx.fill();
      if (r >= 3.4) {
        ctx.globalAlpha = focus ? 0.9 : 0.25;
        ctx.strokeStyle = 'rgba(251,248,241,.9)';
        ctx.lineWidth = clamp(r * 0.085, 0.8, 1.5);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // 4. 当前着色维度的类别重心锚点（选中一个锚点时只剩它）：类别色空心圆环 + 中心点
  if (state.layers.anchors) {
    for (const a of visibleAnchors()) {
      const prominent = anchorIsProminent(a);
      const active = state.filters[a.axisKey] === a.catId;
      const hot = state.hoverAnchor === a.key;
      const disabled = isAnchorDisabled(a);
      const r = anchorPinRadius(a, prominent);
      const tint = anchorTint(a);
      ctx.save();
      ctx.globalAlpha = disabled ? 0.25 : 1;
      if (prominent) {
        ctx.fillStyle = 'rgba(251,248,241,.88)';
        ctx.beginPath(); ctx.arc(a.sx, a.sy, r + 1.9, 0, TAU); ctx.fill();
        ctx.strokeStyle = tint;
        ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.arc(a.sx, a.sy, r, 0, TAU); ctx.stroke();
        ctx.fillStyle = tint;
        ctx.beginPath(); ctx.arc(a.sx, a.sy, Math.max(1.3, r * 0.42), 0, TAU); ctx.fill();
      } else {
        // 标签放不下时的退让：只留小圆环，悬停/点击仍是同一锚点
        ctx.strokeStyle = tint;
        ctx.lineWidth = 1.05;
        ctx.globalAlpha *= 0.58 + 0.22 * Math.min(1, a.count / 400);
        ctx.beginPath(); ctx.arc(a.sx, a.sy, r, 0, TAU); ctx.stroke();
        if (a.count >= 250) {
          ctx.fillStyle = tint;
          ctx.globalAlpha *= 0.7;
          ctx.beginPath(); ctx.arc(a.sx, a.sy, r * 0.45, 0, TAU); ctx.fill();
        }
      }
      if (active || hot) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = active ? '#20362f' : '#8f6a42';
        ctx.lineWidth = active ? 1.75 : 1.25;
        ctx.beginPath(); ctx.arc(a.sx, a.sy, r + (active ? 4 : 3.2), 0, TAU); ctx.stroke();
        if (hot) {
          ctx.fillStyle = 'rgba(251,248,241,.32)';
          ctx.beginPath(); ctx.arc(a.sx, a.sy, r + 7.5, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  // 5. 较大圆圈内直接写件数（画在锚点之上，随「标签」图层开关）
  if (state.layers.labels) {
    const minLabelR = map.mobile ? 5.3 : 5.8;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const p of profiles) {
      if (!isFocus(p)) continue;
      const isHover = hv === p.index;
      if (p.r < minLabelR && !(isHover && p.r >= 4.2)) continue;
      const size = clamp(p.r * 0.82, 7.4, 12);
      ctx.font = `600 ${size.toFixed(1)}px Georgia, "Times New Roman", serif`;
      ctx.lineWidth = Math.max(1.5, size * 0.2);
      ctx.strokeStyle = 'rgba(22,37,31,.46)';
      ctx.fillStyle = '#fffdf8';
      ctx.globalAlpha = 0.95;
      const label = fmt(p.count);
      ctx.strokeText(label, p.sx, p.sy + 0.4);
      ctx.fillText(label, p.sx, p.sy + 0.4);
    }
    ctx.restore();
  }

  // 6. hovered profile ring on top of bubbles
  if (hv >= 0 && hv < profiles.length) {
    const p = profiles[hv];
    ctx.save();
    ctx.strokeStyle = 'rgba(251,248,241,.95)';
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, p.r + 2.4, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#20362f';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, p.r + 2.2, 0, TAU); ctx.stroke();
    ctx.restore();
  }
}

/* ---------- labels DOM ---------- */

function buildLabelsDOM() {
  els.labels.innerHTML = '';
  state.labelEls = new Map();
  state.labelParts = new Map();
  state.labelPos = new Map();
  state.hiddenLabels = new Set();
  for (const anchor of activeDimAnchors()) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cy-label';
    btn.style.setProperty('--c', anchorTint(anchor));
    btn.dataset.anchor = anchor.key;
    btn.innerHTML = `<i aria-hidden="true"></i><span class="nm">${esc(anchor.label)}</span><span class="ct">${fmt(anchor.count)}</span>`;
    btn.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || btn.classList.contains('is-zero')) return;
      hoverAnchor(anchor, btn, true);
    });
    btn.addEventListener('pointerleave', () => leaveAnchor(anchor.key));
    btn.addEventListener('focus', () => {
      if (btn.classList.contains('is-zero')) return;
      hoverAnchor(anchor, btn, true);
    });
    btn.addEventListener('blur', () => leaveAnchor(anchor.key));
    btn.addEventListener('click', () => toggleFilter(anchor.axisKey, anchor.catId));
    els.labels.append(btn);
    state.labelEls.set(anchor.key, btn);
    state.labelParts.set(anchor.key, anchor);
  }
}

/* ---------- hover & tooltip ---------- */

function hideTip() {
  els.tip.hidden = true;
  els.tip.innerHTML = '';
  state.tipKind = null;
}

function showTip(html, kind) {
  state.tipKind = kind;
  els.tip.innerHTML = html;
  els.tip.hidden = false;
}

function placeTipAtPointer(clientX, clientY) {
  if (els.tip.hidden) return;
  const tw = els.tip.offsetWidth, th = els.tip.offsetHeight;
  let x = clientX + 18;
  if (x + tw > window.innerWidth - 10) x = clientX - tw - 16;
  x = clamp(x, 8, Math.max(8, window.innerWidth - tw - 8));
  let y = clientY + 18;
  if (y + th > window.innerHeight - 10) y = clientY - th - 16;
  y = clamp(y, 8, Math.max(8, window.innerHeight - th - 8));
  els.tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

function placeTipAtEl(el) {
  if (els.tip.hidden || !el) return;
  const r = el.getBoundingClientRect();
  const tw = els.tip.offsetWidth, th = els.tip.offsetHeight;
  let x = r.left + r.width / 2 - tw / 2;
  x = clamp(x, 8, Math.max(8, window.innerWidth - tw - 8));
  let y = r.top - th - 10;
  if (y < 8) y = r.bottom + 10;
  y = clamp(y, 8, Math.max(8, window.innerHeight - th - 8));
  els.tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

function topPartners(anchor, mask) {
  const model = state.model;
  const tallies = new Map();
  const ownAxis = anchor.axisIndex;
  for (let i = 0; i < model.records.length; i++) {
    if (mask && !mask[i]) continue;
    const cats = model.records[i].cats;
    if (cats[ownAxis] !== anchor.catIndex) continue;
    for (let a = 0; a < model.axes.length; a++) {
      if (a === ownAxis) continue;
      const c = cats[a];
      const key = `${a}:${c}`;
      tallies.set(key, (tallies.get(key) || 0) + 1);
    }
  }
  return [...tallies.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([key, count]) => {
      const [a, c] = key.split(':').map(Number);
      const axis = model.axes[a];
      const cat = axis.categories[c];
      const label = axis.key === 'museum' ? museumShort(cat.id) : cat.label;
      return {label, count, dimColor: DIM_COLORS[axis.key]};
    });
}

function anchorTipHtml(anchor) {
  const baseActive = !!state.baseMask;
  const matched = anchorMatched(anchor);
  const count = baseActive ? matched : anchor.count;
  const denom = baseActive ? state.baseCount : state.model.total;
  const isActive = state.filters[anchor.axisKey] === anchor.catId;
  const partners = topPartners(anchor, baseActive ? state.baseMask : null);
  const parts = [];
  parts.push(`<p class="tip-eyebrow">${esc(anchor.axisLabel)} · 类别重心</p>`);
  parts.push(`<p class="tip-title"><i style="--c:${anchorTint(anchor)}"></i>${esc(anchor.label)}</p>`);
  const small = isActive ? '已锁定' : baseActive ? `占当前 ${pct(count, denom)} · 全库 ${fmt(anchor.count)}` : `占全库 ${pct(anchor.count, denom)}`;
  parts.push(`<p class="tip-value">${fmt(count)} 枚<small>${small}</small></p>`);
  if (partners.length) parts.push(`<p class="tip-meta">主要共现：${partners.map(p => `${esc(p.label)} ${fmt(p.count)}`).join(' · ')}</p>`);
  parts.push(`<p class="tip-hint">${isActive ? '再次点击解除锁定' : '点击锁定此类别'}</p>`);
  return parts.join('');
}

function profileTipHtml(profile) {
  const model = state.model;
  const rows = model.axes.map(axis => {
    const cat = axis.categories[profile.cats[axis.axisIndex]];
    const label = axis.key === 'museum' ? museumShort(cat.id) : cat.label;
    return `<dt>${esc(axis.label)}</dt><dd>${esc(label)}</dd>`;
  }).join('');
  const rankText = profile.rank === 0 ? '最大聚落' : `第 ${profile.rank + 1} 大聚落`;
  return `<p class="tip-eyebrow">六维类别组合 · ${rankText}</p>
    <p class="tip-value"><i class="tip-dot" style="--c:${profile.color[state.colorDim]}"></i>${fmt(profile.count)} 枚<small>占全库 ${pct(profile.count, model.total)}</small></p>
    <dl class="tip-profile">${rows}</dl>
    <p class="tip-hint">点击打开这一组合的 ${fmt(profile.count)} 件标本</p>`;
}

function clearHoverAnchor() {
  if (!state.hoverAnchor) return;
  const key = state.hoverAnchor;
  state.hoverAnchor = null;
  state.hoverAnchorEl = null;
  for (const [k, el] of state.labelEls) el.classList.toggle('is-preview', false);
  if (state.tipKind === 'anchor') hideTip();
  els.shell.classList.remove('has-anchor');
  scheduleDraw();
}

function leaveAnchor(key) {
  if (state.hoverAnchor !== key) return;
  clearHoverAnchor();
}

function hoverAnchor(anchor, el, fromLabel) {
  if (isAnchorDisabled(anchor)) return;
  clearHoverProfile();
  if (state.hoverAnchor === anchor.key && state.tipKind === 'anchor') {
    if (el) placeTipAtEl(el);
    return;
  }
  state.hoverAnchor = anchor.key;
  state.hoverAnchorEl = el || null;
  for (const [k, btn] of state.labelEls) btn.classList.toggle('is-preview', k === anchor.key);
  els.shell.classList.add('has-anchor');
  els.shell.classList.remove('has-point');
  showTip(anchorTipHtml(anchor), 'anchor');
  if (el) placeTipAtEl(el);
  else placeTipAtPointer(state.pointer.cx ?? state.pointer.x, state.pointer.cy ?? state.pointer.y);
  scheduleDraw();
  els.live.textContent = `${anchor.axisLabel} ${anchor.label}，${anchor.count} 枚`;
}

function clearHoverProfile() {
  if (state.hoverProfile < 0) return;
  state.hoverProfile = -1;
  if (state.tipKind === 'profile') hideTip();
  els.shell.classList.remove('has-point');
  scheduleDraw();
}

function hoverProfileAt(index, clientX, clientY) {
  if (state.hoverProfile === index && state.tipKind === 'profile') {
    placeTipAtPointer(clientX, clientY);
    return;
  }
  state.hoverProfile = index;
  els.shell.classList.add('has-point');
  showTip(profileTipHtml(state.profiles[index]), 'profile');
  placeTipAtPointer(clientX, clientY);
  scheduleDraw();
  const p = state.profiles[index];
  els.live.textContent = `六维组合 ${fmt(p.count)} 枚，占全库 ${pct(p.count, state.model.total)}`;
}

/* ---------- hit testing ---------- */

// 统一命中：权重圆与类别重心都按「指针到中心距离 / (半径 + 容差)」打分，分低者优先。
// 这样重心落在 495 大圆内部时，悬停圆心仍先选中圆圈；靠近重心标记时才切换到类别重心。
function pickAt(x, y, {bubblePad = 4, anchorPad = 4} = {}) {
  let kind = null, target = null, bestScore = Infinity;
  if (state.layers.anchors) {
    for (const a of visibleAnchors()) {
      if (isAnchorDisabled(a)) continue;
      const prominent = anchorIsProminent(a);
      const reach = anchorPinRadius(a, prominent) + anchorPad;
      const d = Math.hypot(a.sx - x, a.sy - y);
      if (d > reach) continue;
      const score = d / reach;
      if (score < bestScore) { bestScore = score; kind = 'anchor'; target = a; }
    }
  }
  const checks = activeChecks();
  for (const p of state.profiles) {
    if (checks.length && !profileMatches(p, checks)) continue;
    const reach = p.r + bubblePad;
    const d = Math.hypot(p.sx - x, p.sy - y);
    if (d > reach) continue;
    const score = d / reach;
    if (score < bestScore) { bestScore = score; kind = 'profile'; target = p; }
  }
  return kind ? {kind, target, score: bestScore} : null;
}

/* ---------- canvas events ---------- */

function localPoint(e) {
  const r = els.canvas.getBoundingClientRect();
  return {x: e.clientX - r.left, y: e.clientY - r.top};
}

function onCanvasMove(e) {
  if (!state.ready || state.drawerOpen) return;
  const p = localPoint(e);
  state.pointer = {x: p.x, y: p.y, cx: e.clientX, cy: e.clientY, inside: true, type: e.pointerType || 'mouse'};
  if (e.pointerType === 'touch') { scheduleDraw(); return; }
  const hit = pickAt(p.x, p.y, state.map.mobile ? {bubblePad: 8, anchorPad: 5} : {bubblePad: 4, anchorPad: 4});
  if (hit && hit.kind === 'anchor') {
    clearHoverProfile();
    hoverAnchor(hit.target, null, false);
    placeTipAtPointer(e.clientX, e.clientY);
    scheduleDraw();
    return;
  }
  if (state.hoverAnchor) clearHoverAnchor();
  if (hit && hit.kind === 'profile') hoverProfileAt(hit.target.index, e.clientX, e.clientY);
  else {
    clearHoverProfile();
    els.shell.classList.remove('has-anchor');
  }
  scheduleDraw();
}

function onCanvasLeave() {
  state.pointer = {x: -9999, y: -9999, cx: -9999, cy: -9999, inside: false, type: 'mouse'};
  if (state.hoverAnchor) clearHoverAnchor();
  clearHoverProfile();
  scheduleDraw();
}

function onCanvasClick(e) {
  if (!state.ready || state.drawerOpen) return;
  const down = state.press;
  state.press = null;
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
  const p = localPoint(e);
  const touch = down && down.pointerType === 'touch';
  const hit = pickAt(p.x, p.y, state.map.mobile || touch ? {bubblePad: 9, anchorPad: 6} : {bubblePad: 4, anchorPad: 4});
  if (hit && hit.kind === 'anchor') {
    hideTip();
    clearHoverAnchor();
    toggleFilter(hit.target.axisKey, hit.target.catId);
    return;
  }
  if (hit && hit.kind === 'profile') {
    hideTip();
    if (els.legacyResults) openLegacyResults(hit.target);
    else openRecord(hit.target.members[0], hit.target.members);
    return;
  }
  if (els.legacyResults && state.legacyResultsOpen) { closeLegacyResults(); return; }
  if (Object.keys(state.filters).length) clearFilters();
}

/* ---------- specimen drawer ---------- */

function originLine(item) {
  const roles = item.countryRoles || [];
  if (roles.length) {
    return roles.map(r => {
      const rs = (r.roles || []).map(role => ROLE_ZH[role] || role).join('/');
      return `${r.country}${rs ? `（${rs}）` : ''}`;
    }).join(' · ');
  }
  const cs = item.countries || [];
  return cs.length ? cs.join(' · ') : '未标注';
}

function fillDrawer(index, position, total) {
  const item = state.model.records[index].item;
  state.drawerIndex = index;
  state.drawerPos = position;
  const imgSrc = item.image || item.thumbnail || '';
  els.dFigure.classList.remove('is-missing');
  if (imgSrc) els.dImg.src = imgSrc;
  else els.dImg.removeAttribute('src');
  els.dImg.alt = item.title ? `${item.title} 的器物图片` : '器物图片';
  if (!imgSrc) els.dFigure.classList.add('is-missing');

  const materialLabel = String(item.materialLabel || '').replace(/[;；]/g, '、').trim();
  const mat = materialLabel && materialLabel !== item.material
    ? `${item.material || '未标注'}（${materialLabel}）`
    : `${item.material || '未标注'}`;
  const tech = item.techniqueAll && item.techniqueAll.length > 1
    ? item.techniqueAll.join(' · ')
    : (item.technique || '未标注');
  const motifs = item.motifs && item.motifs.length ? item.motifs.join(' · ') : '未识别';
  const rows = [
    ['收藏机构', item.museum || '未标注'],
    ['主材料', mat],
    ['主工艺', tech],
    ['纹样母题', motifs],
    ['来源国', originLine(item)],
    ['馆藏号', item.accession || '未标注'],
  ];
  els.dKicker.textContent = `馆藏标本 · ${String(position + 1).padStart(2, '0')} / ${fmt(total)}`;
  els.dEyebrow.textContent = `馆藏器物 · ${item.museum || '未标注'}`;
  els.dTitle.textContent = item.title || '未命名器物';
  els.dDate.textContent = `${dateSpan(item)} · ${precisionLabel(item)}`;
  els.dFields.innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  const tags = [
    `年代精度 · ${precisionLabel(item)}`,
    `材质记录 · ${item.materialStatus || '原字段'}`,
    `来源状态 · ${ORIGIN_STATUS_ZH[item.originStatus] || item.originStatus || '未标注'}`,
  ];
  els.dTags.innerHTML = tags.map(t => `<span>${esc(t)}</span>`).join('');
  const href = item.source || item.museumRecord?.sourceUrl || '';
  if (els.dLink) { els.dLink.hidden = !href; if (href) els.dLink.href = href; }
  els.dPos.textContent = `${position + 1} / ${fmt(total)}`;
  els.dPrev.disabled = total <= 1;
  els.dNext.disabled = total <= 1;
  els.dBody.scrollTop = 0;
}

function openRecord(index, listOverride = null) {
  if (!state.ready) return;
  const list = listOverride || (state.baseMask ? state.baseList : null);
  const len = list ? list.length : state.model.records.length;
  let listIndices;
  if (list) listIndices = list;
  else {
    listIndices = new Array(len);
    for (let i = 0; i < len; i++) listIndices[i] = i;
  }
  const pos = listIndices.indexOf(index);
  if (pos < 0) return;
  state.drawerList = listIndices;
  state.drawerOpen = true;
  state.lastFocus = document.activeElement;
  clearHoverAnchor();
  clearHoverProfile();
  hideTip();
  els.shell.classList.remove('has-point', 'has-anchor');
  fillDrawer(index, pos, listIndices.length);
  els.scrim.hidden = false;
  els.drawer.inert = false;
  els.shell.inert = true;
  els.drawer.classList.add('is-open');
  els.drawer.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => els.drawerClose.focus());
}

function closeRecord() {
  if (!state.drawerOpen) return;
  state.drawerOpen = false;
  const idx = state.drawerIndex;
  els.drawer.classList.remove('is-open');
  els.drawer.setAttribute('aria-hidden', 'true');
  els.drawer.inert = true;
  els.shell.inert = false;
  els.scrim.hidden = true;
  state.drawerIndex = -1;
  if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
    try { state.lastFocus.focus({preventScroll: true}); } catch { /* ignore */ }
  } else if (idx >= 0) {
    els.canvas.focus?.();
  }
}

function stepRecord(delta) {
  if (!state.drawerOpen || state.drawerList.length <= 1) return;
  const len = state.drawerList.length;
  const pos = (state.drawerPos + delta + len) % len;
  fillDrawer(state.drawerList[pos], pos, len);
}

/* ---------- legacy overview sidebars (overview.html only) ---------- */

function legacyRankText(profile) {
  return profile.rank === 0 ? '最大聚落' : `第 ${profile.rank + 1} 大聚落`;
}

function ensureLegacyDrawer() {
  if (!state.legacyDrawer) {
    state.legacyDrawer = new ObjectDrawer({lookup: id => state.recordLookup?.get(id)});
    state.legacyDrawer.el.classList.add('cy-legacy-detail');
    state.legacyDrawer.tray.classList.add('cy-legacy-tray');
    state.legacyDrawer.comparison.classList.add('cy-legacy-compare');
  }
  return state.legacyDrawer;
}

function renderLegacyResults() {
  const profile = state.legacyResultsProfile;
  if (!profile || !els.legacyResultsList) return;
  const members = profile.members;
  const rows = members.slice(0, state.legacyResultsLimit);
  els.legacyResultsKicker.textContent = '馆藏总览　/　' + (profile.label || legacyRankText(profile));
  els.legacyResultsTitle.textContent = `器物名录 · ${fmt(members.length)} 条`;
  els.legacyResultsSummary.textContent = members.length===1?'点击图片，查看馆藏详情':'选择一件藏品，查看馆藏详情';
  if (!rows.length) {
    els.legacyResultsList.innerHTML = '<p class="cy-results-empty">当前聚落没有匹配记录。</p>';
    els.legacyResultsMore.hidden = true;
    return;
  }
  els.legacyResultsList.innerHTML = rows.map((idx, i) => {
    const item = state.model.records[idx].item;
    const img = (members.length===1 && item.image) || item.thumbnail || item.image || '';
    const countries = item.countries?.length ? item.countries.join('、') : '';
    return `<button type="button" class="cy-result" data-cy-result="${esc(item.id)}"><span class="cy-result-idx">${String(i + 1).padStart(2, '0')}</span><span class="cy-result-thumb">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : '<i></i>'}</span><span class="cy-result-copy"><strong>${esc(item.title || '未命名器物')}</strong><small>${esc(museumShort(item.museum || '未标注'))} · ${esc(dateSpan(item))}</small><em>${esc(item.materialLabel || item.material || '未标注')}${countries ? ` · ${esc(countries)}` : ''}</em></span></button>`;
  }).join('');
  const rest = members.length - rows.length;
  els.legacyResultsMore.hidden = rest <= 0;
  els.legacyResultsMore.textContent = `显示更多（还有 ${fmt(rest)} 条）`;
}

function openLegacyResults(profile) {
  if (!els.legacyResults || !state.ready) return;
  if (state.legacyDrawer && !state.legacyDrawer.el.hidden) state.legacyDrawer.close();
  if (state.drawerOpen) closeRecord();
  clearHoverAnchor();
  clearHoverProfile();
  hideTip();
  els.shell.classList.remove('has-point', 'has-anchor');
  state.legacyResultsOpen = true;
  state.legacyResultsProfile = profile;
  state.legacyResultsLimit = 60;
  state.legacyResultsLastFocus = document.activeElement;
  els.legacyResults.hidden = false;
  renderLegacyResults();
  els.legacyResultsList.scrollTop = 0;
  requestAnimationFrame(() => els.legacyResultsClose?.focus({preventScroll: true}));
}

function closeLegacyResults(restoreFocus = true) {
  if (!els.legacyResults) return;
  if (state.legacyDrawer && !state.legacyDrawer.el.hidden) state.legacyDrawer.close();
  if (!state.legacyResultsOpen && els.legacyResults.hidden) return;
  state.legacyResultsOpen = false;
  state.legacyResultsProfile = null;
  els.legacyResults.hidden = true;
  const last = state.legacyResultsLastFocus;
  state.legacyResultsLastFocus = null;
  if (restoreFocus && last && last.isConnected && typeof last.focus === 'function') {
    try { last.focus({preventScroll: true}); } catch { /* ignore */ }
  }
}

function closeLegacySidebar() {
  if (!els.legacyResults) return;
  if (state.legacyDrawer && !state.legacyDrawer.el.hidden) state.legacyDrawer.close();
  closeLegacyResults(false);
}

function openLegacyDetail(id) {
  const profile = state.legacyResultsProfile;
  if (!profile) return;
  const members = profile.members;
  const pos = members.findIndex(idx => state.model.records[idx].item.id === id);
  if (pos < 0) return;
  const drawer = ensureLegacyDrawer();
  drawer.setSequence(members.map(idx => state.model.records[idx].item));
  drawer.open(id);
}

/* ---------- events ---------- */

function bindStaticEvents() {
  els.canvas.addEventListener('pointermove', onCanvasMove);
  els.canvas.addEventListener('pointerleave', onCanvasLeave);
  els.canvas.addEventListener('pointerdown', e => { state.press = {x: e.clientX, y: e.clientY, pointerType: e.pointerType || 'mouse'}; });
  els.canvas.addEventListener('click', onCanvasClick);

  els.colorTabs.addEventListener('click', e => {
    const btn = e.target.closest('button[data-color]');
    if (btn) setColorDim(btn.dataset.color);
  });
  els.layerTabs.addEventListener('click', e => {
    const btn = e.target.closest('button[data-layer]');
    if (btn) toggleLayer(btn.dataset.layer);
  });
  els.status.addEventListener('click', e => {
    const chip = e.target.closest('[data-remove-axis]');
    if (chip) { toggleFilter(chip.dataset.removeAxis, state.filters[chip.dataset.removeAxis]); return; }
    if (e.target.closest('[data-cy-clear]')) clearFilters();
  });

  els.scrim.addEventListener('click', closeRecord);
  els.drawerClose.addEventListener('click', closeRecord);
  els.dPrev.addEventListener('click', () => stepRecord(-1));
  els.dNext.addEventListener('click', () => stepRecord(1));
  els.dImg.addEventListener('error', () => els.dFigure.classList.add('is-missing'));

  if (els.legacyResults) {
    els.legacyResults.addEventListener('click', e => {
      if (e.target.closest('#cy-results-close')) { closeLegacyResults(); return; }
      if (e.target.closest('#cy-results-more')) {
        state.legacyResultsLimit += 60;
        renderLegacyResults();
        if (els.legacyResultsList) els.legacyResultsList.scrollTop = els.legacyResultsList.scrollHeight;
        return;
      }
      const row = e.target.closest('[data-cy-result]');
      if (row) openLegacyDetail(row.dataset.cyResult);
    });
  }

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (e.defaultPrevented) return;
      if (state.legacyDrawer && !state.legacyDrawer.el.hidden) { state.legacyDrawer.close(); return; }
      if (state.legacyResultsOpen) { closeLegacyResults(); return; }
      if (state.drawerOpen) { closeRecord(); return; }
      if (Object.keys(state.filters).length) { clearFilters(); return; }
      if (state.hoverAnchor) { clearHoverAnchor(); return; }
      if (state.hoverProfile >= 0) { clearHoverProfile(); return; }
    } else if (state.drawerOpen && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.activeElement && !document.activeElement.closest('.cy-d-fields')) {
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') { stepRecord(-1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { stepRecord(1); e.preventDefault(); }
    }
  });

  window.addEventListener('resize', scheduleLayout);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { state.pointer.inside = false; if (state.hoverProfile >= 0) clearHoverProfile(); if (state.hoverAnchor) clearHoverAnchor(); }
  });
}

/* ---------- boot ---------- */

async function boot() {
  cacheElements();
  state.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  bindStaticEvents();
  try {
    const [itemsRes, projRes] = await Promise.all([
      fetch('data/official-collection.json'),
      fetch('data/cangyu-projection.json'),
    ]);
    if (!itemsRes.ok) throw new Error(`HTTP ${itemsRes.status}`);
    if (!projRes.ok) throw new Error(`HTTP ${projRes.status}`);
    const [items, payload] = await Promise.all([itemsRes.json(), projRes.json()]);
    const projections = payload.projections;
    if (!projections) throw new Error('weighted projections are missing');
    for (const dim of COLOR_DIMS) {
      const p = projections[dim];
      if (!p || !Array.isArray(p.points) || p.points.length !== items.length) {
        throw new Error(`projection ${dim} does not match collection`);
      }
      if (!p.anchors || !p.terrain) throw new Error(`projection ${dim} lacks anchors or terrain`);
    }
    state.model = buildWeaveModel(items);
    state.recordLookup = new Map(state.model.records.map(rec => [rec.item.id, rec.item]));
    state.projections = projections;
    const loadImage = src => new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    const loaded = await Promise.all(COLOR_DIMS.map(async dim => [dim, await loadImage(projections[dim].terrain)]));
    state.terrains = Object.fromEntries(loaded);
    buildAnchors();
    buildProfiles();
    applyProjection(state.colorDim);
    buildLabelsDOM();
    renderLegend();
    state.ready = true;
    state.filters = {};
    rebuildBase();
    syncFilterUI();
    syncColorButtons();
    syncLayerButtons();
    layout();
    // terrain/labels settle after fonts are ready
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (state.ready) layout(); });
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
  } catch (err) {
    console.error(err);
    if (els.loading) els.loading.classList.add('is-error');
    if (els.loadingText) els.loadingText.textContent = '馆藏地形未能加载，请通过本地服务打开本页后重试。';
  }
}

boot();

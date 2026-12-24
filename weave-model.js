// 「经纬」界面探索的纯数据层：把既有馆藏记录归入六个可解释维度，
// 不新增事实，也不修改原始字段；同时提供确定性的线程排序，供 Canvas 绘制使用。

export const WEAVE_AXES = [
  {key: 'museum', label: '收藏机构', en: 'MUSEUM', partner: 'material'},
  {key: 'material', label: '主材料', en: 'MATERIAL', partner: 'technique'},
  {key: 'technique', label: '主工艺', en: 'TECHNIQUE', partner: 'material'},
  {key: 'motif', label: '纹样母题', en: 'MOTIF', partner: 'material'},
  {key: 'origin', label: '来源国', en: 'ORIGIN', partner: 'museum'},
  {key: 'era', label: '年代', en: 'ERA', partner: 'material'},
];

export const WEAVE_COLOR_DIMS = [
  {key: 'material', label: '材料'},
  {key: 'museum', label: '机构'},
  {key: 'technique', label: '工艺'},
  {key: 'era', label: '年代'},
];

const MUSEUM_ORDER = [
  'the V&A',
  '卢浮宫博物馆',
  '北京故宫博物院（故宫专题）',
  '大都会艺术博物馆',
  '京都国立博物馆',
  '台北故宫博物馆',
  '澳大利亚国家博物馆',
  '正仓院',
];
const MUSEUM_SHORT = {
  'the V&A': 'V&A',
  '卢浮宫博物馆': '卢浮宫',
  '北京故宫博物院（故宫专题）': '故宫专题',
  '大都会艺术博物馆': 'The Met',
  '京都国立博物馆': '京都国立',
  '台北故宫博物馆': '台北故宫',
  '澳大利亚国家博物馆': '澳洲国博',
  '正仓院': '正仓院',
};
const MATERIAL_ORDER = ['纺织', '陶瓷', '纸本', '金属', '玉石骨角', '木竹漆', '复合及其他', '玻璃', '未标注'];
const TECHNIQUE_ORDER = ['织绣', '烧造施釉', '彩绘印刷', '雕刻镶嵌', '铸锻', '其他工艺', '未标注'];
const MOTIF_ORDER = ['无纹样', '花卉', '人物', '龙凤', '莲花', '鸟禽', '多重母题', '几何', '海浪', '葡萄'];
const ERA_ORDER = ['前3500—前1', '1—999', '1000—1499', '1500—1799', '1800—1999', '2000—2099', '无年代'];
const TOP_COUNTRIES = ['中国', '埃及', '法国', '英国', '伊朗', '德国'];

export const WEAVE_PALETTES = {
  material: {
    '纺织': '#e18b70',
    '陶瓷': '#72a9cd',
    '纸本': '#e0c17c',
    '金属': '#7fb8a0',
    '玉石骨角': '#b3d49b',
    '木竹漆': '#c6885f',
    '复合及其他': '#b992c8',
    '玻璃': '#7fd2db',
    '未标注': '#a3a59f',
  },
  museum: {
    'the V&A': '#e2aa62',
    '卢浮宫博物馆': '#74b3cf',
    '北京故宫博物院（故宫专题）': '#df7e67',
    '大都会艺术博物馆': '#8ec99b',
    '京都国立博物馆': '#b99bd6',
    '台北故宫博物馆': '#ecd78f',
    '澳大利亚国家博物馆': '#e59ab4',
    '正仓院': '#a7b9d1',
  },
  technique: {
    '织绣': '#e18b70',
    '烧造施釉': '#72a9cd',
    '彩绘印刷': '#e0c17c',
    '雕刻镶嵌': '#7fb8a0',
    '铸锻': '#c6885f',
    '其他工艺': '#b992c8',
    '未标注': '#a3a59f',
  },
  era: {
    '前3500—前1': '#c98f60',
    '1—999': '#d8b272',
    '1000—1499': '#b5c994',
    '1500—1799': '#7fbcb4',
    '1800—1999': '#76a4c8',
    '2000—2099': '#ad98cd',
    '无年代': '#8f928d',
  },
};

export function museumShort(name) {
  return MUSEUM_SHORT[name] || name || '未标注';
}

export function yearText(y) {
  if (!Number.isFinite(y)) return '未标注';
  return y < 0 ? `前${Math.abs(y)}` : `${y}`;
}

export function dateSpan(item) {
  const {start, end} = item || {};
  if (!Number.isFinite(start) || !Number.isFinite(end)) return '无年代';
  return start === end ? yearText(start) : `${yearText(start)}—${yearText(end)}`;
}

const PRECISION_LABEL = {
  year: '年份',
  century: '世纪',
  range: '区间',
  unknown: '无年代',
};
export function precisionLabel(item) {
  return PRECISION_LABEL[item?.datePrecision] || '未标注';
}

export function eraOf(item) {
  const {start, end} = item || {};
  if (!Number.isFinite(start) || !Number.isFinite(end)) return '无年代';
  const mid = (start + end) / 2;
  if (mid < 1) return '前3500—前1';
  if (mid < 1000) return '1—999';
  if (mid < 1500) return '1000—1499';
  if (mid < 1800) return '1500—1799';
  if (mid < 2000) return '1800—1999';
  return '2000—2099';
}

export function motifOf(item) {
  const motifs = (item?.motifs || []).filter(Boolean);
  if (!motifs.length) return '无纹样';
  if (motifs.length > 1) return '多重母题';
  return MOTIF_ORDER.includes(motifs[0]) ? motifs[0] : '多重母题';
}

export function countryOf(item, restLabel = '其他') {
  const list = item?.countries || [];
  if (!list.length) return '未标注';
  if (list.length > 1) return '多国家';
  const c = list[0];
  return TOP_COUNTRIES.includes(c) ? c : restLabel;
}

export function weaveCategory(item, axisKey, originRestLabel = '其他') {
  switch (axisKey) {
    case 'museum': return item?.museum || '未标注';
    case 'material': return item?.material || '未标注';
    case 'technique': return item?.technique || '未标注';
    case 'motif': return motifOf(item);
    case 'origin': return countryOf(item, originRestLabel);
    case 'era': return eraOf(item);
    default: return '未标注';
  }
}

export function buildWeaveModel(items) {
  const list = Array.isArray(items) ? items : [];
  const total = list.length;

  // 单国记录的长尾合为一类，并保留成员国家明细用于提示；多国家记录单独成类，不重复计数。
  const singleCountryCounts = new Map();
  const restCountries = new Map();
  for (const item of list) {
    const cs = item?.countries || [];
    if (cs.length === 1) singleCountryCounts.set(cs[0], (singleCountryCounts.get(cs[0]) || 0) + 1);
  }
  for (const [country, n] of singleCountryCounts) {
    if (!TOP_COUNTRIES.includes(country)) restCountries.set(country, n);
  }
  const restMembers = [...restCountries.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
    .map(([name, count]) => ({name, count}));
  const originRestLabel = `其他 ${restMembers.length} 国`;

  const defsByAxis = {
    museum: MUSEUM_ORDER.map(raw => ({id: raw, label: museumShort(raw)})),
    material: MATERIAL_ORDER.map(m => ({id: m, label: m})),
    technique: TECHNIQUE_ORDER.map(t => ({id: t, label: t})),
    motif: MOTIF_ORDER.map(m => ({id: m, label: m})),
    origin: [
      ...TOP_COUNTRIES.map(c => ({id: c, label: c})),
      {id: originRestLabel, label: originRestLabel, members: restMembers},
      {id: '多国家', label: '多国家'},
      {id: '未标注', label: '未标注'},
    ],
    era: ERA_ORDER.map(e => ({id: e, label: e})),
  };

  const counts = Object.fromEntries(WEAVE_AXES.map(a => [a.key, new Map()]));
  const records = list.map(item => {
    const idCats = WEAVE_AXES.map(axis => {
      const id = weaveCategory(item, axis.key, originRestLabel);
      const map = counts[axis.key];
      map.set(id, (map.get(id) || 0) + 1);
      return id;
    });
    return {item, idCats};
  });

  const axes = WEAVE_AXES.map((meta, axisOrdinal) => {
    const defs = defsByAxis[meta.key];
    const candidates = defs.filter(d => (counts[meta.key].get(d.id) || 0) > 0);
    // 落入兜底分类（理论上不会发生）时也保留，避免丢记录。
    for (const [id, n] of counts[meta.key]) {
      if (n > 0 && !candidates.some(d => d.id === id)) candidates.push({id, label: id});
    }
    let acc = 0;
    const categories = candidates.map(def => {
      const count = counts[meta.key].get(def.id) || 0;
      const start = total ? acc / total : 0;
      acc += count;
      return {
        ...def,
        count,
        share: total ? count / total : 0,
        start,
        height: total ? count / total : 0,
      };
    });
    return {...meta, axisIndex: axisOrdinal, partnerIndex: -1, categories};
  });
  for (const axis of axes) {
    axis.partnerIndex = axes.findIndex(a => a.key === axis.partner);
  }

  // 记录 → 各轴类别索引，便于 UI 与筛选快速访问。
  const catIndex = {};
  for (const axis of axes) catIndex[axis.key] = new Map(axis.categories.map((c, i) => [c.id, i]));
  for (const rec of records) {
    rec.cats = rec.idCats.map((id, a) => catIndex[WEAVE_AXES[a].key].get(id));
    delete rec.idCats;
  }

  return {
    total,
    records,
    axes,
    axisIndex: Object.fromEntries(axes.map(a => [a.key, a.axisIndex])),
    catIndex,
    originRestLabel,
    restMembers,
    palettes: WEAVE_PALETTES,
    colorDims: WEAVE_COLOR_DIMS,
  };
}

// 在各类别内部按相邻轴的归一化位置做迭代重心排序，减少交叉，使同一路径的线程自然成束。
export function orderThreads(model, passes = 10) {
  const A = model.axes.length;
  const n = model.records.length;
  const ranks = Array.from({length: A}, () => new Int32Array(n));
  const frac = Array.from({length: A}, () => new Float32Array(n));
  const catLists = model.axes.map(axis => axis.categories.map(() => []));
  for (let a = 0; a < A; a++) {
    const cats = model.axes[a].categories;
    for (let i = 0; i < n; i++) {
      const c = model.records[i].cats[a];
      const cat = cats[c];
      const rank = catLists[a][c].length;
      catLists[a][c].push(i);
      ranks[a][i] = rank;
      frac[a][i] = cat.start + ((rank + 0.5) / cat.count) * cat.height;
    }
  }
  const judge = (a, i) => {
    if (a === 0) return frac[1] ? frac[1][i] : 0;
    if (a === A - 1) return frac[A - 2][i];
    return (frac[a - 1][i] + frac[a + 1][i]) * 0.5;
  };
  for (let pass = 0; pass < passes; pass++) {
    const forward = pass % 2 === 0;
    for (let step = 0; step < A; step++) {
      const a = forward ? step : A - 1 - step;
      const cats = model.axes[a].categories;
      for (let c = 0; c < cats.length; c++) {
        const group = catLists[a][c];
        if (group.length <= 1) continue;
        group.sort((i, j) => judge(a, i) - judge(a, j) || i - j);
        const cat = cats[c];
        for (let k = 0; k < group.length; k++) {
          const r = group[k];
          ranks[a][r] = k;
          frac[a][r] = cat.start + ((k + 0.5) / cat.count) * cat.height;
        }
      }
    }
  }
  return {ranks, fractions: frac};
}

export function emptyCounts(model) {
  return model.axes.map(axis => new Array(axis.categories.length).fill(0));
}

// 返回当前锁定条件命中的记录与各轴条件计数；filters 为 {axisKey: categoryId}。
export function applyWeaveFilters(model, filters) {
  const active = Object.entries(filters || {}).filter(([key, cat]) => key in model.axisIndex && cat);
  if (!active.length) return {active: false, count: model.total, mask: null, counts: null, has: () => true};
  const checks = active.map(([key, cat]) => [model.axisIndex[key], model.catIndex[key].get(cat)]).filter(([, c]) => c !== undefined);
  const mask = new Uint8Array(model.records.length);
  const counts = emptyCounts(model);
  let count = 0;
  for (let i = 0; i < model.records.length; i++) {
    const cats = model.records[i].cats;
    let ok = true;
    for (const [a, c] of checks) {
      if (cats[a] !== c) { ok = false; break; }
    }
    if (!ok) continue;
    mask[i] = 1;
    count++;
    for (let a = 0; a < model.axes.length; a++) counts[a][cats[a]]++;
  }
  return {active: true, count, mask, counts, has: i => mask[i] === 1};
}

export function topPartners(model, axisKey, catId, mask = null, limit = 3) {
  const axis = model.axes[model.axisIndex[axisKey]];
  if (!axis) return [];
  const partner = model.axes[axis.partnerIndex];
  const cIdx = model.catIndex[axisKey].get(catId);
  const tally = new Map();
  for (let i = 0; i < model.records.length; i++) {
    if (mask && !mask[i]) continue;
    const cats = model.records[i].cats;
    if (cats[axis.axisIndex] !== cIdx) continue;
    const p = cats[partner.axisIndex];
    tally.set(p, (tally.get(p) || 0) + 1);
  }
  return [...tally.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, limit)
    .map(([p, count]) => ({id: partner.categories[p].id, label: partner.categories[p].label, count}));
}

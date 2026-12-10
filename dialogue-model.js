// Shared case rules: views consume the same references and time domain.
export function validateCases(cases, objects = null) {
  if (!Array.isArray(cases) || !cases.length) throw Error('案例列表为空');
  const unique = (items, label) => {
    const ids = items.map(x => x.id);
    if (ids.some(id => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length) throw Error(`${label} ID 缺失或重复`);
    return new Set(ids);
  };
  unique(cases, '案例');
  const objectIds = objects && new Set(objects.map(x => x.id));
  for (const c of cases) {
    for (const key of ['objectIds', 'places', 'relations', 'events', 'sources']) {
      if (!Array.isArray(c[key])) throw Error(`${c.id} 缺少 ${key}`);
    }
    const places = unique(c.places, '地点'), sources = unique(c.sources, '来源');
    unique(c.events, '事件'); unique(c.features || [], '纹样'); unique(c.relations, '关系');
    const requireRef = (ids, id, label) => { if (!ids.has(id)) throw Error(`${c.id} 的${label}引用不存在：${id}`); };
    for (const p of c.places) {
      if (!Number.isFinite(p.lon) || !Number.isFinite(p.lat) || Math.abs(p.lon) > 180 || Math.abs(p.lat) > 90) throw Error(`${c.id} 地点坐标无效`);
    }
    for (const r of c.relations) {
      requireRef(places, r.from, '起点'); requireRef(places, r.to, '终点'); requireRef(sources, r.sourceId, '来源');
    }
    for (const e of c.events) {
      if (!Number.isFinite(e.start) || !Number.isFinite(e.end) || e.start > e.end) throw Error(`${c.id} 事件日期无效`);
      for (const id of e.placeIds || []) requireRef(places, id, '地点');
      for (const id of e.sourceIds || []) requireRef(sources, id, '来源');
      if (objectIds && e.objectId) requireRef(objectIds, e.objectId, '文物');
    }
    for (const f of c.features || []) requireRef(sources, f.sourceId, '来源');
    if (objectIds) for (const id of [...c.objectIds, ...(c.backgroundObjectIds || [])]) requireRef(objectIds, id, '文物');
  }
  return cases;
}

export function eventScale(events) {
  if (!events.length) return null;
  const first = Math.min(...events.map(e => e.start)), last = Math.max(...events.map(e => e.end));
  const span = Math.max(1, last - first);
  const roughStep = span / 5, magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step = Math.max(1, [1, 2, 5, 10].map(n => n * magnitude).find(n => n >= roughStep));
  const padding = Math.max(1, span * .06);
  const min = Math.floor((first - padding) / step) * step;
  const max = Math.ceil((last + padding) / step) * step;
  const ticks = [];
  for (let year = min; year <= max + step / 2; year += step) ticks.push(Number(year.toFixed(6)));
  return {min, max, ticks, position: year => (year - min) / (max - min) * 100};
}

export function featureGroups(features) {
  const groups = new Map();
  for (const feature of features) {
    if (!groups.has(feature.sourceLabel)) groups.set(feature.sourceLabel, []);
    groups.get(feature.sourceLabel).push(feature);
  }
  return [...groups].map(([label, features]) => ({label, features}));
}

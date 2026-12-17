import {escapeHTML as h} from './lib.js';
import {REGION_ANCHORS,PLACE_ANCHORS,aggregateRelations,projectWorld,landPath} from './geo-model.js';

const W=1000,H=560;
const regionLabel=id=>REGION_ANCHORS[id]?.label||PLACE_ANCHORS[id]?.label||id;
const fmt=n=>Number(n).toLocaleString('zh-CN');

// Curated design-borrowing edge (Iznik plates), supported by the three Met records.
// It is a documented motif relationship, not an aggregated place-role count.
const DESIGN_EDGE={key:'design|cn|tr',from:'cn',to:'tr',count:3,curated:true};

export const VOYAGE_TYPES={
  found:{
    id:'found',label:'器物外销',en:'EXPORT & DISCOVERY',color:'#e6b26a',
    headline:'中国瓷器，在远方被留下',
    body:'86 条记录同时记载了“中国制作”与“越南发现或出土”；非洲东海岸 10 条，埃及、马来半岛与伊朗亦有零星记录。它们连成一条从东南沿海出发、经印度洋抵达中东与非洲的瓷器网络。',
    note:'地点角色来自原始字段的“制作—发现”对应，不证明具体运输路线。',
  },
  decoration:{
    id:'decoration',label:'跨境共作',en:'CROSS-BORDER MAKING',color:'#6fb2ae',
    headline:'在中国烧成，在别处完成',
    body:'13 条记录把烧制与加彩分开：荷兰 4 条、英国 5 条，法国、波兰、俄罗斯与土耳其各 1 条。典型的代尔夫特加彩，把一只盘子的生命分成“约 1720—1730 年烧制”与“约 1730—1740 年加彩”两段。',
    note:'“制作—装饰”为地点对应；中间转运与装船时间未载。',
  },
  design:{
    id:'design',label:'纹样远行',en:'MOTIFS TRAVEL',color:'#d38b7d',
    headline:'中国青花，在伊兹尼克换了颜色',
    body:'三件伊兹尼克陶盘记录了同一件事：中国的葡萄、花枝、海浪与莲瓣，被当地工匠重新描绘。钴蓝之外，出现了松石绿、鼠尾草绿与锰紫；郁金香与风信子进入盘面，莲瓣被重组为放射的几何。',
    note:'借鉴关系来自馆方解读；三件作品不构成逐件传承链。',
  },
};

function arcPath(p,q){
  const cx=(p.x+q.x)/2,cy=Math.min(p.y,q.y)-Math.min(95,26+Math.abs(q.x-p.x)*0.10);
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
}

function routeParticles(id,color,p,q){
  const dist=Math.hypot(q.x-p.x,q.y-p.y),dur=Math.max(1.8,Math.min(4.6,dist/210)),n=dist>520?3:2;
  let out='';
  for(let i=0;i<n;i++)out+=`<circle class="voyage-particle" r="${i%2?2:2.7}" fill="${color}"><animateMotion dur="${dur.toFixed(2)}s" begin="${(i*dur/n).toFixed(2)}s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>`;
  return out;
}

function layerHTML(type,links){
  const cfg=VOYAGE_TYPES[type],color=cfg.color;
  const seen=new Set(),nodes=[];
  const routes=links.map((l,i)=>{
    const a=REGION_ANCHORS[l.from],b=REGION_ANCHORS[l.to];if(!a||!b)return null;
    const p=projectWorld(a.lon,a.lat,W,H),q=projectWorld(b.lon,b.lat,W,H),id=`voyage-${type}-${i}`;
    for(const n of [{id:l.to,label:regionLabel(l.to),count:l.count,p:q},{id:l.from,label:regionLabel(l.from),count:l.count,p}]){if(!seen.has(n.id)){seen.add(n.id);nodes.push(n);}else{nodes.find(x=>x.id===n.id).count+=n.count;}}
    const tip=`${a.label} → ${b.label} · ${l.count}条记录`,d=arcPath(p,q);
    return `<g class="voyage-route-g" data-voyage-route="${h(l.key)}" role="button" tabindex="0" aria-label="${h(tip)}"><path d="${d}" class="voyage-route-hit"/><path d="${d}" class="voyage-route-under"/><path id="${id}" d="${d}" class="voyage-route" stroke="${color}"/>${routeParticles(id,color,p,q)}</g>`;
  }).filter(Boolean).join('');
  const china=REGION_ANCHORS.cn,cp=projectWorld(china.lon,china.lat,W,H);
  const nodeHTML=nodes.filter(n=>n.id!=='cn').map(n=>{
    const r=Math.max(4.5,Math.min(12,4+Math.sqrt(n.count)*1.15)),anchor=n.p.x>760?'end':'start',dx=n.p.x>760?-11:11;
    return `<g class="voyage-node"><circle class="voyage-node-halo" cx="${n.p.x.toFixed(1)}" cy="${n.p.y.toFixed(1)}" r="${(r+5).toFixed(1)}" fill="${color}"/><circle cx="${n.p.x.toFixed(1)}" cy="${n.p.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" stroke="#f4ead2" stroke-width="1.2"/><text x="${(n.p.x+dx).toFixed(1)}" y="${(n.p.y+4).toFixed(1)}" text-anchor="${anchor}">${h(n.label)}</text><text x="${(n.p.x+dx).toFixed(1)}" y="${(n.p.y+19).toFixed(1)}" text-anchor="${anchor}" class="voyage-node-count">${n.count}</text></g>`;
  }).join('');
  const origin=`<g class="voyage-origin"><circle class="voyage-origin-halo" cx="${cp.x.toFixed(1)}" cy="${cp.y.toFixed(1)}" r="16" fill="${color}"/><circle cx="${cp.x.toFixed(1)}" cy="${cp.y.toFixed(1)}" r="8.5" fill="#f4ead2" stroke="${color}" stroke-width="2"/><text x="${cp.x.toFixed(1)}" y="${(cp.y+34).toFixed(1)}" text-anchor="middle">中国 · 制作</text></g>`;
  return `<g class="voyage-layer" data-voyage-layer="${type}">${routes}${nodeHTML}${origin}</g>`;
}

function readoutHTML(type,links,selectedKey){
  const cfg=VOYAGE_TYPES[type];
  if(selectedKey){
    const l=links.find(x=>x.key===selectedKey);
    if(l){
      const dir=`${regionLabel(l.from)} → ${regionLabel(l.to)}`;
      const kind=type==='found'?'制作 — 发现':type==='decoration'?'制作 — 装饰':'设计借鉴';
      const body=type==='found'?`这些记录在原始字段中同时记载了“${regionLabel(l.from)}制作”与“${regionLabel(l.to)}发现/出土”，提示器物曾抵达或长期留存于当地。`:type==='decoration'?`这些记录把“${regionLabel(l.from)}烧制”与“${regionLabel(l.to)}加彩”分别列出，显示一件器物由两地接力完成。`:`三件伊兹尼克陶盘，记录了青花设计在当地被重新表达的过程。`;
      const cta=type==='design'?`<a class="voyage-cta" href="#patterns">打开纹样共生页 ↗</a>`:`<button class="voyage-cta" data-relation="${h(l.key)}">筛选这组记录</button>`;
      return `<span class="voyage-eyebrow">${h(kind)}</span><h3>${h(dir)}</h3><p class="voyage-readout-count"><b>${l.count}</b> 条记录</p><p class="voyage-readout-body">${h(body)}</p><div class="voyage-readout-actions">${cta}<button class="voyage-back" data-voyage-back>返回总览</button></div>`;
    }
  }
  const total=links.reduce((n,l)=>n+l.count,0);
  const chips=type==='design'?'':links.slice().sort((a,b)=>b.count-a.count).slice(0,4).map(l=>`<button class="voyage-chip" data-relation="${h(l.key)}"><span>${h(regionLabel(l.from))} → ${h(regionLabel(l.to))}</span><b>${l.count}</b></button>`).join('');
  const actions=type==='design'?`<div class="voyage-readout-actions"><a class="voyage-cta" href="#patterns">打开纹样共生页 ↗</a></div>`:`${chips?`<div class="voyage-chips">${chips}</div>`:''}`;
  return `<span class="voyage-eyebrow">${cfg.en} · ${fmt(total)} 条</span><h3>${cfg.headline}</h3><p class="voyage-readout-body">${cfg.body}</p>${actions}<p class="voyage-note">${cfg.note}</p>`;
}

export function voyageLinks(items,geo){
  const ceramics=(items||[]).filter(x=>x.material==='陶瓷');
  return {ceramics,found:aggregateRelations(ceramics,geo,'found'),decoration:aggregateRelations(ceramics,geo,'decoration'),design:[DESIGN_EDGE]};
}

export function voyageMarkup(w){
  const {ceramics,found,decoration,design}=voyageLinks(w.items,w.geo);
  const linksBy={found,decoration,design};
  const active=VOYAGE_TYPES[w.views?.voyageLayer]?w.views.voyageLayer:'found';
  const landShape=w.land?landPath(w.land,W,H):'';
  const grids=[-120,-60,0,60,120].map(lon=>`<path d="M${projectWorld(lon,0,W,H).x.toFixed(0)} 0V${H}"/>`).join('')+[-40,0,40].map(lat=>`<path d="M0 ${projectWorld(0,lat,W,H).y.toFixed(0)}H${W}"/>`).join('');
  const delft=w.objects?.get?.('cv-175');
  const delftImg=delft?.thumbnail||'assets/official/thumbs/a018fe73b9f0733c6b71.jpg';
  const tabs=Object.values(VOYAGE_TYPES).map(t=>`<button role="tab" data-voyage-tab="${t.id}" aria-selected="${active===t.id}" aria-pressed="${active===t.id}"><i style="background:${t.color}"></i><span>${t.label}</span><em>${fmt(linksBy[t.id].reduce((n,l)=>n+l.count,0))}</em></button>`).join('');
  return `<section class="ceramic-voyage" data-active="${active}" aria-label="陶瓷远行"><div class="voyage-inner"><header class="voyage-header"><div class="voyage-header-copy"><span class="voyage-kicker">PORCELAIN VOYAGE · 陶瓷远行</span><h2>一只盘子，<br>如何走遍世界？</h2><p>沿着制作、外销、加彩与设计借鉴留下的记录，看陶瓷怎样连接不同地区，又在交流中改变了自己的面貌。</p></div><div class="voyage-stat"><b>${fmt(ceramics.length)}</b><span>条陶瓷记录参与本页<br>${found.length} 组外销发现 · ${decoration.length} 组跨地加彩 · 3 件伊兹尼克案例</span></div></header><div class="voyage-stage"><svg class="voyage-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="陶瓷跨地域交流地图，含器物外销、跨境共作与纹样远行三类关系"><defs><radialGradient id="voyage-ocean" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#17404b"/><stop offset=".55" stop-color="#103038"/><stop offset="1" stop-color="#0a2028"/></radialGradient><linearGradient id="voyage-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#31575d"/><stop offset="1" stop-color="#24424a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#voyage-ocean)"/><g class="voyage-grid">${grids}</g><path class="voyage-land" d="${landShape}" fill="url(#voyage-land)"/>${Object.keys(VOYAGE_TYPES).map(t=>layerHTML(t,linksBy[t])).join('')}</svg><div class="voyage-tabs" role="tablist" aria-label="选择一种陶瓷远行的方式">${tabs}</div><div class="voyage-legend"><span><i style="background:#e6b26a"></i>器物外销</span><span><i style="background:#6fb2ae"></i>跨境共作</span><span><i style="background:#d38b7d"></i>纹样远行</span></div><div class="voyage-readout" data-voyage-readout>${readoutHTML(active,linksBy[active],null)}</div></div><section class="voyage-change" aria-label="交流中发生的变化"><div class="voyage-change-head"><h3>交流之中，<br>发生了什么变化？</h3><p>同一个起点，<br>长出不同的面貌。</p></div><div class="voyage-change-grid">${[
    {img:'assets/objects/453599.jpg',title:'颜色的变化',from:'青花的钴蓝',to:'伊兹尼克的松石绿与锰紫',cta:'查看纹样如何改变',href:'#patterns'},
    {img:delftImg,title:'工序的变化',from:'中国烧成的素瓷',to:'代尔夫特的加彩',cta:'打开代尔夫特档案',archive:'delft-dish'},
    {img:'assets/objects/453324.jpg',title:'形态的变化',from:'莲瓣的自然形态',to:'放射的几何秩序',cta:'查看几何化重组',href:'#patterns'},
  ].map(c=>`<article class="voyage-change-card"><div class="voyage-change-img"><img src="${c.img}" alt="${h(c.title)}" loading="lazy"></div><div class="voyage-change-copy"><span class="voyage-eyebrow">${h(c.title)}</span><p class="voyage-change-line"><b>${h(c.from)}</b><span>→</span><b>${h(c.to)}</b></p>${c.href?`<a class="voyage-cta" href="${c.href}">${h(c.cta)} ↗</a>`:`<button class="voyage-cta" data-voyage-archive="${c.archive}">${h(c.cta)}</button>`}</div></article>`).join('')}</div></section></div></section>`;
}

export class CeramicVoyage{
  constructor(root,{views,links,onOpenArchive}={}){
    this.root=root;this.views=views||{};this.links=links||{};this.onOpenArchive=onOpenArchive;this.listeners=[];
    const on=(el,type,fn)=>{el.addEventListener(type,fn);this.listeners.push(()=>el.removeEventListener(type,fn));};
    on(root,'click',e=>this.click(e));
    on(root,'keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('[role="tab"],[data-voyage-route]')){e.preventDefault();this.click(e);}});
    this.setLayer(this.views.voyageLayer||'found',false);
  }
  linksFor(id){return this.links[id]||[];}
  click(e){
    const tab=e.target.closest('[data-voyage-tab]');if(tab){this.setLayer(tab.dataset.voyageTab);return;}
    const back=e.target.closest('[data-voyage-back]');if(back){this.setLayer(this.views.voyageLayer||'found');return;}
    const archive=e.target.closest('[data-voyage-archive]');if(archive){this.onOpenArchive?.(archive.dataset.voyageArchive);return;}
    const route=e.target.closest('[data-voyage-route]');if(route){this.selectRoute(route.dataset.voyageRoute);return;}
  }
  setLayer(id){
    if(!VOYAGE_TYPES[id])return;this.views.voyageLayer=id;
    this.root.setAttribute('data-active',id);
    this.root.querySelectorAll('[data-voyage-tab]').forEach(el=>{const on=el.dataset.voyageTab===id;el.setAttribute('aria-selected',String(on));el.setAttribute('aria-pressed',String(on));});
    this.root.querySelectorAll('.voyage-route-g').forEach(el=>el.classList.remove('is-selected'));
    this.root.querySelector('[data-voyage-readout]').innerHTML=readoutHTML(id,this.linksFor(id),null);
  }
  selectRoute(key){
    const id=this.views.voyageLayer||'found';
    this.root.querySelectorAll('.voyage-route-g').forEach(el=>el.classList.toggle('is-selected',el.dataset.voyageRoute===key));
    this.root.querySelector('[data-voyage-readout]').innerHTML=readoutHTML(id,this.linksFor(id),key);
  }
  destroy(){for(const remove of this.listeners)remove();this.listeners=[];}
}

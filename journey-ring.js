import {escapeHTML as h} from './lib.js';
import {projectWorld,landPath} from './geo-model.js';
import {patternsPageMarkup,PatternExperience} from './patterns-page.js';
import {
  GROUPS,CLUES,CASES,CASE_BY_ID,GROUP_BY_ID,RING_ORDER,FORM_STRIP
} from './voyage-data.js';

// A catalog-like voyage spread: one overview frame and three evidence views.
// All figures are read from the case file; the
// visual apparatus is deliberately close to an engraved atlas plate.

const RING={w:800,h:760,cx:400,cy:380,rTick:[259,272],rBand:234,rMap:223,rNode:313};
const RMAP={w:1140,h:600};
const FORM_CASES=CASES.filter(c=>c.group==='form');
const FORM_PAIRS={
  kendi:{
    left:{photo:'cv-38369',diagram:'kendi',label:'中国 · 景德镇',name:'青花肯迪',meta:'1580—1630 · the V&A'},
    right:{diagram:'hookah',label:'伊朗 · 后世使用',name:'水烟壶底座',meta:'器形保留 · 用途改写（用途示意）'},
    arrowTop:'器形保留',arrowMid:'⇄',arrowBottom:'用途改写',dateLabel:'16—17世纪'
  },
  barber:{
    left:{diagram:'bowl',label:'欧洲 · 金属／木制样本',name:'椭圆浅腹 · 宽平沿 · 半圆凹口',meta:'器形参照 · 轮廓示意'},
    right:{photo:'cv-233',diagram:'barber',label:'中国 · 窑口',name:'粉彩理发碗',meta:'约1720—1740 · the V&A'},
    arrowTop:'器形借鉴',arrowMid:'→',arrowBottom:'粉彩转译',dateLabel:'约1720—1740'
  },
  mount:{
    left:{photo:'cv-240',diagram:'mounted',label:'中国青花瓶 · 土耳其银装配',name:'实物现貌',meta:'瓶：明末清初 · 配件：19世纪'},
    right:{diagram:'exploded',label:'改装关系 · 拆解示意',name:'磨颈 · 银顶 · 银座',meta:'原始颈长未载，不作复原'},
    arrowTop:'磨平长颈',arrowMid:'→',arrowBottom:'加装银配件',dateLabel:'17—19世纪'
  }
};

const landCache=new WeakMap();
function obj(w,id){return w?.objects?.get?.(id)||null;}
function srcOf(w,id,small=false){
  const o=obj(w,id);if(!o)return '';
  return (small?(o.thumbnail||o.image):(o.image||o.thumbnail))||'';
}
function imageTag(w,id,{alt='',small=false,lazy=true,cls=''}={}){
  const src=srcOf(w,id,small);if(!src)return '<span class="img-missing" role="img" aria-label="图像未接入">图像未接入</span>';
  return `<img${cls?` class="${cls}"`:''} src="${h(src)}" alt="${h(alt)}"${lazy?' loading="lazy" decoding="async"':''}>`;
}
function landD(w,width,height){
  if(!w?.land)return '';
  let cache=landCache.get(w);if(!cache){cache=new Map();landCache.set(w,cache);}
  const key=width+'x'+height;
  if(!cache.has(key))cache.set(key,landPath(w.land,width,height));
  return cache.get(key);
}
function mapArt(w,width,height){
  let grid='';
  for(let lon=-150;lon<=150;lon+=30){const x=projectWorld(lon,0,width,height).x;grid+=`<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${height}"/>`;}
  for(let lat=-60;lat<=60;lat+=30){const y=projectWorld(0,lat,width,height).y;grid+=`<line x1="0" y1="${y.toFixed(1)}" x2="${width}" y2="${y.toFixed(1)}"/>`;}
  const d=landD(w,width,height);
  return `<g class="atlas-grid" aria-hidden="true">${grid}</g>${d?`<path class="atlas-land" d="${d}" fill-rule="evenodd"/>`:''}`;
}
function routeGeom(c,width,height){
  const [lon1,lat1]=c.map.from,[lon2,lat2]=c.map.to;
  const a=projectWorld(lon1,lat1,width,height),b=projectWorld(lon2,lat2,width,height);
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const bend=c.map.bend*(width/1000);
  const cx=(a.x+b.x)/2+(-dy/len)*bend,cy=(a.y+b.y)/2+(dx/len)*bend;
  return {a,b,c:{x:cx,y:cy},d:`M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`};
}
function routeLinks(w,width,height,{overview=false}={}){
  return CASES.map(c=>{
    const g=routeGeom(c,width,height);
    return `<g class="route-link group-${c.group}${overview?' overview-link':''}"${overview?` data-ov-link="${c.id}"`:` data-route-case="${c.id}"`} data-label="${h(c.shortTitle)}"><path class="route-arc" d="${g.d}"/>${overview?'':`<path class="route-hit" d="${g.d}" tabindex="-1"/>`}</g>`;
  }).join('');
}
function groupColor(group){return GROUP_BY_ID[group].color;}

// ---------- overview: orbital catalogue + framed case plate ----------

function ovNodePos(i,r=RING.rNode){
  const a=(-90+i*40)*Math.PI/180;
  return {x:RING.cx+Math.cos(a)*r,y:RING.cy+Math.sin(a)*r,a};
}
function overviewRing(w){
  const ticks=[];
  for(let d=0;d<360;d+=3){
    const a=d*Math.PI/180,r1=d%15===0?252:256,r2=268;
    ticks.push(`<line class="${d%15===0?'major':''}" x1="${(RING.cx+Math.cos(a)*r1).toFixed(1)}" y1="${(RING.cy+Math.sin(a)*r1).toFixed(1)}" x2="${(RING.cx+Math.cos(a)*r2).toFixed(1)}" y2="${(RING.cy+Math.sin(a)*r2).toFixed(1)}"/>`);
  }
  const mapSize={x:106,y:236,scale:.6};
  const leaders=RING_ORDER.map((id,i)=>{
    const c=CASE_BY_ID[id],p=ovNodePos(i);
    const a=(-90+i*40)*Math.PI/180,p1={x:RING.cx+Math.cos(a)*275,y:RING.cy+Math.sin(a)*275},p2={x:RING.cx+Math.cos(a)*287,y:RING.cy+Math.sin(a)*287};
    return `<line class="ov-leader" data-ov-leader="${id}" x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"/>`;
  }).join('');
  const nodes=RING_ORDER.map((id,i)=>{
    const c=CASE_BY_ID[id],p=ovNodePos(i),x=p.x/RING.w*100,y=p.y/RING.h*100;
    return `<button type="button" class="ov-node" data-ov-case="${id}" aria-pressed="${id==='belitung'}" aria-label="${h(c.shortTitle+'，'+c.periodLabel+'，查看案例')}" style="left:${x.toFixed(3)}%;top:${y.toFixed(3)}%">${imageTag(w,c.objectId,{alt:c.shortTitle,small:true})}<span class="ov-node-num">${String(i+1).padStart(2,'0')}</span></button>`;
  }).join('');
  return `<div class="ov-ring-stage">
    <svg class="ov-ring-svg" viewBox="0 0 ${RING.w} ${RING.h}" role="img" aria-label="九案互鉴总图：中央为世界地图与放射关系线，九件器物小像环绕，选择右侧目录查看对应案例">
      <defs><clipPath id="ov-ring-clip"><circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.rMap}"/></clipPath>
        <radialGradient id="ov-ring-glow" cx="50%" cy="48%" r="55%"><stop offset="0" stop-color="#f5f1e7" stop-opacity=".85"/><stop offset="1" stop-color="#e5e0d4" stop-opacity=".2"/></radialGradient></defs>
      <circle cx="${RING.cx}" cy="${RING.cy}" r="332" class="ov-halo"/>
      <circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.rTick[1]}" class="ov-ring-outer"/>
      <circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.rTick[0]}" class="ov-ring-inner"/>
      <circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.rBand}" class="ov-ring-band"/>
      <g class="ov-ticks">${ticks.join('')}</g>
      <g clip-path="url(#ov-ring-clip)">
        <circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.rMap}" fill="url(#ov-ring-glow)"/>
        <g class="ov-inner-map" transform="translate(${mapSize.x} ${mapSize.y}) scale(${mapSize.scale})">
          <rect width="1000" height="480" fill="#e4e8e2"/>
          ${mapArt(w,1000,480)}
          ${routeLinks(w,1000,480,{overview:true})}
        </g>
      </g>
      <circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.rBand}" class="ov-ring-band-line"/>
      <circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.rBand-19}" class="ov-ring-inner-line"/>
      ${leaders}
    </svg>
    ${nodes}
    <span class="ov-ring-compass" aria-hidden="true">N</span>
  </div>`;
}

function ovHeroMap(w){
  const W=620,H=300;
  return `<svg class="ov-hero-map" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <rect width="${W}" height="${H}" fill="transparent"/>
    ${mapArt(w,W,H)}
    ${routeLinks(w,W,H,{overview:true})}
  </svg>`;
}

function caseClues(c){return `<span class="clue-list">${c.clues.map(x=>`<span>${h(x)}</span>`).join('')}</span>`;}
function sourceLink(c,index=0){const s=c.sources[index]||c.sources[0];return s?`<a class="inline-source" href="${h(s.url)}" target="_blank" rel="noopener">${h(s.label)} ↗</a>`:'';}

function overviewDetailHTML(c,w){
  return `<article class="ov-case" data-ov-article="${h(c.id)}">
    <div class="ov-case-plate">${imageTag(w,c.objectId,{alt:c.imageAlt})}</div>
    <p class="ov-case-period">${h(c.periodLabel)}</p>
    <h2>${h(c.title)}</h2>
    <p class="ov-case-small">${h(c.smalls||c.shortTitle)}</p>
    <div class="ov-fromto">
      <div><span>出发 / 母题</span><strong>${h(c.impact)}</strong></div>
      <i aria-hidden="true">⇄</i>
      <div><span>抵达 / 回应</span><strong>${h(c.adaptation)}</strong></div>
    </div>
    <div class="ov-steps">${c.steps.map((s,i)=>`<div class="ov-step"><span class="ov-step-marker" aria-hidden="true"></span><div><span class="ov-pill">${h(s.tag)}</span><p>${h(s.text)}</p></div></div>`).join('')}</div>
    <div class="ov-case-foot">
      <button type="button" class="cv-line-btn" data-case-go="${h(c.id)}">进入${h(GROUP_BY_ID[c.group].label)}专题 <span aria-hidden="true">↓</span></button>
      <button type="button" class="cv-mini-btn" data-object="${h(c.objectId)}">查看原器 ↗</button>
    </div>
    <p class="ov-case-note">${h(c.imageNote)} · 证据：${h(c.evidenceKind)}</p>
  </article>`;
}

function clueLegend(){
  return `<div class="clue-legend" aria-label="五类研究线索">${CLUES.map(x=>`<span title="${h(x.text)}"><i aria-hidden="true"></i>${h(x.label)}</span>`).join('')}</div>`;
}
function guideItem(g){
  const icons={
    route:`<svg viewBox="0 0 54 54" aria-hidden="true"><path d="M10 39c9-3 9-21 18-22 7-1 8 13 16 13"/><circle cx="10" cy="39" r="3"/><path d="M25 17l3-4 2 5"/><circle cx="44" cy="30" r="3"/></svg>`,
    form:`<svg viewBox="0 0 54 54" aria-hidden="true"><path d="M18 12h18M21 12c0 8-6 10-6 18 0 7 5 12 12 12s12-5 12-12c0-8-6-10-6-18"/><path d="M18 35h18"/></svg>`,
    motif:`<svg viewBox="0 0 54 54" aria-hidden="true"><path d="M27 42c-6-7-7-15 0-28 7 13 6 21 0 28ZM12 29c8-4 13-9 15-15M42 29c-8-4-13-9-15-15M16 38c5-1 8-3 11-6M38 38c-5-1-8-3-11-6"/></svg>`
  };
  return `<button type="button" class="ov-guide-item" data-cv-go="${g.id}"><span class="ov-guide-no">${g.index}</span><span class="ov-guide-icon">${icons[g.id]}</span><strong>${h(g.short)}</strong><small>${h(g.question)}</small></button>`;
}

function overviewMarkup(w){
  const first=CASE_BY_ID.belitung;
  return `<section id="cv-overview" class="cv-section ov" aria-labelledby="cv-title">
    <div class="ov-layout">
      <div class="ov-copy">
        <span class="ov-sidewords" aria-hidden="true">PORCELAIN VOYAGE</span>
        <h1 id="cv-title">陶瓷远行</h1>
        <p class="ov-tagline">器物跨海，纹样还乡——<br>在跨地域交流中彼此成就</p>
        <p class="ov-lead">一件器物离开窑口，会在异地被加彩、被改造、被重新描画，也会从餐桌走进博物馆。沿着制作、外销、装饰、设计借鉴与收藏流转的线索，看陶瓷怎样连接不同地区，又在交流中发生改变。</p>
        ${clueLegend()}
        ${ovHeroMap(w)}
      </div>
      <div class="ov-center">${overviewRing(w)}</div>
      <aside class="ov-detail" data-ov-detail aria-label="当前案例" aria-live="polite">${overviewDetailHTML(first,w)}</aside>
    </div>
    <div class="ov-bottom">
      <div class="ov-guides">${GROUPS.map(guideItem).join('')}</div>
      <div class="ov-ribbon" role="group" aria-label="九案例器索引">${RING_ORDER.map((id,i)=>{const c=CASE_BY_ID[id];return `<button type="button" class="ov-ribbon-item" data-ov-case="${id}" aria-pressed="${id==='belitung'}" aria-label="${h(c.shortTitle+'，'+c.periodLabel)}">${imageTag(w,c.objectId,{alt:c.shortTitle,small:true})}<span>${String(i+1).padStart(2,'0')}</span></button>`;}).join('')}</div>
      <p class="ov-motto"><span aria-hidden="true">↓</span> 每一件器物，都是一次相遇 <small>PORCELAIN VOYAGE</small></p>
    </div>
  </section>`;
}

// ---------- 01 route map ----------

function routeOverlayMarkup(c,w){
  const g=routeGeom(c,RMAP.w,RMAP.h),W=RMAP.w,H=RMAP.h;
  const color=GROUP_BY_ID[c.group].color;
  const endpoint=(p,main,role,isEnd)=>{
    const right=p.x>W*.68,low=p.y>H-65;
    const tx=right?p.x-15:p.x+15,anchor=right?'end':'start';
    const ty=low?p.y-31:p.y+(isEnd?33:-24);
    return `<g class="route-endpoint"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="14" class="route-halo"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" class="route-dot"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.2" class="route-dot-core"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}" class="route-label-main">${h(main)}</text><text x="${tx.toFixed(1)}" y="${(ty+16).toFixed(1)}" text-anchor="${anchor}" class="route-label-role">${h(role)}</text></g>`;
  };
  return `<g style="--node:${color}">${endpoint(g.a,c.map.fromName,c.map.fromRole,false)}${endpoint(g.b,c.map.toName,c.map.toRole,true)}</g>`;
}

function routeDetailHTML(c,w){
  const g=GROUP_BY_ID[c.group];
  return `<article class="route-case">
    <div class="route-case-pic">${imageTag(w,c.objectId,{alt:c.imageAlt})}</div>
    <span class="route-case-kicker" style="--group:${g.color}">${h(g.mapLabel)} · ${h(c.periodLabel)}</span>
    <h3>${h(c.title)}</h3>
    <p class="route-case-rel"><b>${h(c.from)}</b><span aria-hidden="true">→</span><b>${h(c.to)}</b></p>
    <p class="route-case-text">${h(c.change)}</p>
    <div class="route-case-tags"><span>${h(c.evidenceKind)}</span>${c.clues.map(x=>`<span>${h(x)}</span>`).join('')}</div>
    <div class="route-case-actions"><button type="button" class="cv-line-btn" data-object="${h(c.objectId)}">查看原器 ↗</button><button type="button" class="cv-line-btn" data-ov-jump="${h(c.id)}">九案总览</button></div>
  </article>`;
}

function routeMarkup(w){
  const c=CASE_BY_ID.belitung;
  const ordered=[...CASES].sort((a,b)=>a.sortYear-b.sortYear);
  const ticks=[...ordered].map((x,i)=>{const g=GROUP_BY_ID[x.group];return `<button type="button" class="route-time-node" data-route-pick="${x.id}" aria-pressed="${x.id===c.id}" aria-label="${h(x.shortTitle+'，'+x.periodLabel)}" style="--group:${g.color}"><span class="route-time-dot"></span><span class="route-time-label">${h(x.timeLabel)}</span></button>`;}).join('');
  return `<section id="cv-route" class="cv-section vista flow" aria-labelledby="route-title">
    <header class="vista-heading"><h2 id="route-title"><span>01</span> 流转路线</h2><p>追踪陶瓷的流动轨迹</p></header>
    <div class="flow-board">
      <div class="flow-map-frame">
        <svg class="route-svg" viewBox="0 0 ${RMAP.w} ${RMAP.h}" role="img" aria-label="陶瓷远行关系地图：九个案例按路线、器型、纹样三类着色，连线表示馆藏与文献里的地点关系，不是航海复原">
          <defs><filter id="route-soft-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter></defs>
          <rect width="${RMAP.w}" height="${RMAP.h}" fill="#f3f0e8"/>
          ${mapArt(w,RMAP.w,RMAP.h)}
          <g class="route-links">${routeLinks(w,RMAP.w,RMAP.h)}</g>
          <g class="route-overlay" data-route-overlay>${routeOverlayMarkup(c,w)}</g>
        </svg>
        <div class="route-map-note"><span class="route-map-note-dot" aria-hidden="true"></span> 关系地图：点线表示地点之间的证据联系，不是航海复原；空白即记录未载。</div>
        <div class="route-timeline" role="group" aria-label="按年代先后选择案例">
          <span class="route-time-caption">按年代读 · 九个案例</span>
          <div class="route-time-track">${ticks}</div>
        </div>
      </div>
      <aside class="flow-aside">
        <div class="route-legend">
          <h3>读图例</h3>
          ${GROUPS.map(g=>`<div class="legend-row"><i style="--c:${g.color}" aria-hidden="true"></i><strong>${h(g.mapLabel)}</strong><small>${h(g.lead.split('，')[0])}</small></div>`).join('')}
          <p class="legend-note">同一个案例可能同时落在多条线索里；颜色只标记本页的阅读分组。</p>
        </div>
        <div class="route-panel" data-route-panel aria-live="polite">${routeDetailHTML(c,w)}</div>
      </aside>
    </div>
  </section>`;
}

// ---------- analytical line drawings (clearly labelled as schematics) ----------

function formDiagram(kind){
  const head=`<svg class="sketch-svg" viewBox="0 0 300 310" aria-hidden="true">`;
  if(kind==='kendi')return `${head}<g class="sketch-line"><path d="M133 47c14 0 23 7 23 16 0 6-5 11-12 17l-5 42c29 8 50 25 53 58 4 44-14 83-53 97h-49c-39-14-57-53-53-97 3-33 24-50 53-58l-5-42c-7-6-12-11-12-17 0-9 9-16 23-16Z"/><path d="M86 150c-20-10-36-14-48-9 2 16 10 30 27 41 8 5 15 7 23 8"/><ellipse cx="105" cy="278" rx="49" ry="9"/><path d="M86 174c19 8 35 8 51 0" class="sketch-guide"/><path d="M105 38v250" class="sketch-centerline"/><path d="M39 179h131M31 235h150M86 150h34" class="sketch-guide"/></g><g class="sketch-labels"><text x="235" y="59">口</text><text x="207" y="111">颈</text><text x="240" y="173">肩</text><text x="240" y="234">腹</text><text x="237" y="285">足</text><text x="14" y="210">流</text></g></svg>`;
  if(kind==='hookah')return `${head}<g class="sketch-line"><ellipse cx="150" cy="52" rx="48" ry="12"/><path d="M102 52c3 21 22 25 34 38l8 54M198 52c-3 21-22 25-34 38l-8 54"/><path d="M128 148c-32 12-47 34-44 64 3 32 26 52 66 52s63-20 66-52c3-30-12-52-44-64"/><ellipse cx="150" cy="277" rx="52" ry="9"/><path d="M150 96v186" class="sketch-centerline"/><path d="M82 212h136M91 250h118" class="sketch-guide"/><path d="M181 131c27 15 42 33 46 54" class="sketch-guide"/></g><g class="sketch-labels"><text x="178" y="39">烟碗</text><text x="186" y="116">细颈</text><text x="236" y="206">盛水</text><text x="230" y="263">底座</text></g><text x="150" y="302" text-anchor="middle" class="sketch-caption">水烟壶底座 · 用途示意</text></svg>`;
  if(kind==='bowl'||kind==='barber')return `<svg class="sketch-svg" viewBox="0 0 340 235" aria-hidden="true"><g class="sketch-line"><ellipse cx="170" cy="67" rx="132" ry="31"/><ellipse cx="170" cy="67" rx="114" ry="22" class="sketch-guide"/><path d="M38 67c2 51 27 91 72 110l31 15a35 35 0 0 1 58 0l31-15c45-19 70-59 72-110"/><path d="M58 82c5 27 17 49 36 67M282 82c-5 27-17 49-36 67" class="sketch-guide"/><path d="M170 18v189" class="sketch-centerline"/><path d="M48 67h244" class="sketch-guide"/></g><g class="sketch-labels"><text x="251" y="40">宽平沿</text><text x="257" y="124">浅腹</text><text x="175" y="221">半圆凹口</text><text x="20" y="157">椭圆</text></g><text x="170" y="17" text-anchor="middle" class="sketch-caption">器形轮廓 · 示意，不按比例</text></svg>`;
  if(kind==='mounted')return `${head}<g class="sketch-line"><path d="M128 38h44l5 30h-54Z"/><path d="M139 68h22v38h-22Z"/><path d="M139 106c0 18-20 32-30 53-13 27-15 60-7 90h96c8-30 6-63-7-90-10-21-30-35-30-53"/><ellipse cx="150" cy="269" rx="43" ry="10"/><path d="M150 27v262" class="sketch-centerline"/><path d="M108 132h84M108 218h84" class="sketch-guide"/><path d="M124 68h52" class="sketch-accent"/><path d="M100 262h100" class="sketch-accent"/></g><g class="sketch-labels"><text x="193" y="52">银顶</text><text x="172" y="94">磨平的颈</text><text x="207" y="170">梨形腹</text><text x="215" y="278">19世纪银座</text></g></svg>`;
  if(kind==='exploded')return `${head}<g class="sketch-line"><path d="M125 25h50l6 31h-62Z" class="sketch-accent"/><path d="M132 56h36v18h-36Z"/><path d="M150 85v18" class="sketch-dash"/><path d="M116 111c13 20 21 34 24 54l6 78h8l6-78c3-20 11-34 24-54l-9-11h-50Z"/><path d="M150 100v175" class="sketch-centerline"/><path d="M101 272c12-5 28-7 49-7s37 2 49 7l-6 22h-86Z" class="sketch-accent"/><path d="M49 45h44M49 122h44M49 195h44M49 268h44" class="sketch-guide"/><path d="M60 45v223" class="sketch-guide" stroke-dasharray="3 5"/></g><g class="sketch-labels"><text x="212" y="46">银顶</text><text x="220" y="125">磨短的长颈</text><text x="216" y="198">青花瓶身</text><text x="216" y="277">银座</text></g></svg>`;
  return '';
}
function formSideHTML(side,w,hotspots,sideKey){
  let visual='';
  if(side.photo){
    const hs=hotspots&&sideKey==='photo'?hotspots.map((x,i)=>`<button type="button" class="form-hotspot" data-hotspot="${i}" aria-pressed="false" style="left:${x.x}%;top:${x.y}%" aria-label="图上标注 ${i+1}：${h(x.label)}" title="${h(x.label)}"><span>${i+1}</span></button>`).join(''):'';
    visual=`<div class="form-visual-pair"><figure class="form-photo">${imageTag(w,side.photo,{alt:side.name})}${hs}</figure>${side.diagram?`<div class="form-profile"><span class="profile-label">形制轮廓 · 示意</span>${formDiagram(side.diagram)}</div>`:''}</div>`;
  }else{
    visual=`<div class="form-visual-pair single"><div class="form-diagram-large">${formDiagram(side.diagram)}</div></div>`;
  }
  return `<div class="form-side form-side-${sideKey}">
    <div class="form-side-head"><span>${h(side.label)}</span><h3>${h(side.name)}</h3><p>${h(side.meta)}</p></div>
    ${visual}
  </div>`;
}
function formStageHTML(id,w){
  const c=CASE_BY_ID[id],pair=FORM_PAIRS[id];if(!c||!pair)return '';
  const sideFor=(side,i)=>formSideHTML(side,w,c.hotspots,i===0?'photo':'other');
  // hotspots must attach to the side that contains a photograph
  const leftHasPhoto=!!pair.left.photo;
  let left=sideFor(pair.left,leftHasPhoto?0:1),right=sideFor(pair.right,leftHasPhoto?1:0);
  return `<div class="form-board">
    <div class="form-pair">
      ${left}
      <div class="form-arrow" aria-hidden="true"><span>${h(pair.arrowTop)}</span><div class="form-arrow-date">${h(pair.dateLabel)}</div><b>${h(pair.arrowMid)}</b><span>${h(pair.arrowBottom)}</span></div>
      ${right}
    </div>
    <p class="form-board-caption">${h(c.change)}</p>
  </div>
  <div class="form-reading">
    <div class="form-reading-main"><span class="route-case-kicker" style="--group:#256d77">${h(c.clues.join(' · '))}</span><h3>${h(c.headline)}</h3><p>${h(c.summary)}</p></div>
    <div class="form-steps" aria-label="案例解读">${c.steps.map((s,i)=>`<button type="button" class="form-step" data-form-step="${i}" aria-pressed="false"><span class="form-step-num">${i+1}</span><span><b>${h(s.tag)}</b>${h(s.text)}</span></button>`).join('')}</div>
    <blockquote class="form-quote"><b>${h(c.evidenceKind)}</b>${h(c.evidenceText)}<span>${sourceLink(c,0)}</span></blockquote>
    <div class="case-actions"><button type="button" class="cv-line-btn" data-object="${h(c.objectId)}">打开文物记录 ↗</button><button type="button" class="cv-line-btn" data-ov-jump="${h(c.id)}">回到九案总览</button></div>
  </div>`;
}
function formStripHTML(w){
  return `<div class="form-strip" role="group" aria-label="器型对照带"><span class="form-strip-label">器型对照</span><div class="form-strip-row">${FORM_STRIP.map(x=>{const o=obj(w,x.id);return `<button type="button" class="form-strip-item" data-form-strip="${x.id}" data-case-id="${x.caseId||''}" aria-label="${h(o?.title||x.label)}，${h(x.tag)}，${x.caseId?'切换器型专题':'查看文物'}">${imageTag(w,x.id,{alt:o?.title||x.label,small:false})}<span><b>${h(x.label)}</b><small>${h(x.tag)}</small></span></button>`;}).join('')}</div></div>`;
}
function formMarkup(w){
  const id='kendi',c=CASE_BY_ID[id];
  return `<section id="cv-form" class="cv-section vista form" aria-labelledby="form-title">
    <header class="vista-heading"><h2 id="form-title"><span>02</span> 器型互鉴</h2><p>比较器物形制的变化</p></header>
    <div class="section-picker form-picker" role="group" aria-label="选择器型案例">${FORM_CASES.map(x=>`<button type="button" data-form-case="${x.id}" aria-pressed="${x.id===id}"><span>${h(x.shortTitle)}</span><small>${h(x.periodLabel)}</small></button>`).join('')}</div>
    <div data-form-stage aria-live="polite">${formStageHTML(id,w)}</div>
    ${formStripHTML(w)}
  </section>`;
}

// ---------- 03 motif borrowing · the existing 纹样共生 catalog ----------

function motifMarkup(w){
  return `<section id="cv-motif" class="cv-section vista motif" aria-labelledby="motif-title">
    <header class="vista-heading motif-heading"><h2 id="motif-title"><span>03</span> 纹样借鉴</h2><p>沿用「纹样共生」目录，理解装饰纹样的跨文化借鉴</p></header>
    <div class="motif-embed" data-motif-embed>${patternsPageMarkup(w)}</div>
  </section>`;
}

function guideMarkup(){
  return `<dialog class="cv-guide" id="cv-guide" aria-labelledby="cv-guide-title">
    <div class="cv-guide-top"><span>图例与方法</span><button type="button" class="cv-guide-close" data-guide-close>关闭 ×</button></div>
    <h2 id="cv-guide-title">怎样读这一页</h2>
    <p>瓷器的“远行”不只是跨越海洋：它也会在抵达之后被加彩、被加装、被重新描画。页面把可追踪的变化拆成三种问法，再把九个案例放回同一张关系地图。</p>
    <dl class="cv-guide-list">
      <div><dt>颜色</dt><dd><i style="--c:#ad553a"></i>外销与流转 <i style="--c:#256d77"></i>器型与用途改写 <i style="--c:#ab8845"></i>纹样借鉴。颜色只标记阅读分组。</dd></div>
      <div><dt>地点与连线</dt><dd>地图是“关系地图”，不是航海复原。连线依据馆藏地点字段或馆方叙述；空白的转运与传承阶段不补画。</dd></div>
      <div><dt>证据标签</dt><dd>“馆藏记录”指地点、年代、工艺等字段；“馆方解读”指博物馆对借鉴或用途的具体说明；“主题对照”只比较母题，不证明直接原型。</dd></div>
      <div><dt>器物图像</dt><dd>官方记录 4,312 条与 The Met 研究补充器物分开计数。个别案例（黑石号）使用同窑口参照器物并明确标注，不冒充出水原件；纹样部分原样嵌入「纹样共生」目录，其三件伊兹尼克陶盘单列为补充研究对象。</dd></div>
      <div><dt>操作</dt><dd>总览中点击环形器物小像或底部缩略带，切换右侧案例；顶部“流转路线／器型互鉴／纹样借鉴”会跳到对应专题并保留当前案例语境。</dd></div>
    </dl>
    <div class="cv-guide-foot"><small>每一件器物，都是一次相遇。</small></div>
  </dialog>`;
}

export function journeyRingMarkup(w){
  return `<article class="cv">
    <header class="cv-head">
      <button type="button" class="cv-brand" data-cv-go="overview" aria-label="回到陶瓷远行总览"><svg viewBox="0 0 48 28" aria-hidden="true"><path d="M3 23 16 8l7 10 5-6 17 11M5 25l13-10 10 10M22 25l8-8 13 8"/></svg><span>万象同纹</span></button>
      <strong class="cv-head-title">陶瓷远行</strong>
      <button type="button" class="cv-guide-open" data-cv-guide>图例与方法</button>
    </header>
    <nav class="cv-tabs" aria-label="陶瓷远行专题导航">
      <button type="button" class="cv-tab" data-cv-go="overview" aria-current="location">总览</button>
      ${GROUPS.map(g=>`<button type="button" class="cv-tab" data-cv-go="${g.id}"><span>${g.index}</span>${h(g.label)}</button>`).join('')}
    </nav>
    ${overviewMarkup(w)}
    ${routeMarkup(w)}
    ${formMarkup(w)}
    ${motifMarkup(w)}
    ${guideMarkup()}
  </article>`;
}

// ---------- interaction controller ----------

export class JourneyRing{
  constructor(root,w={}){
    this.root=root;this.w=w;this.listeners=[];
    this.state={overview:'belitung',route:'belitung',form:'kendi',step:null};
    this.ovDetail=root.querySelector('[data-ov-detail]');
    this.routePanel=root.querySelector('[data-route-panel]');
    this.routeOverlay=root.querySelector('[data-route-overlay]');
    this.formStage=root.querySelector('[data-form-stage]');
    this.guide=root.querySelector('#cv-guide');
    const on=(el,type,fn,opts)=>{if(!el)return;el.addEventListener(type,fn,opts);this.listeners.push(()=>el.removeEventListener(type,fn,opts));};
    on(root,'click',e=>this.click(e));
    on(this.guide,'click',e=>{if(e.target===this.guide)this.closeGuide();});
    on(window,'scroll',()=>{
      if(this.scrollScheduled)return;
      const run=()=>{this.scrollScheduled=false;this.syncNav();};
      this.scrollScheduled=true;
      if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(run);else Promise.resolve().then(run);
    },{passive:true});
    this.selectOverview('belitung',false);
    this.selectRoute('belitung');
    this.selectForm('kendi');
    const patternRoot=root.querySelector('[data-motif-embed] .patterns-experience');
    if(patternRoot)this.pattern=new PatternExperience(patternRoot,{views:w.views||(w.views={})});
    this.setNavActive('overview');
  }
  caseOf(id){return CASE_BY_ID[id]||null;}
  reduced(){return typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
  openGuide(){
    if(!this.guide)return;
    if(typeof this.guide.showModal==='function')this.guide.showModal();
    else this.guide.setAttribute('open','');
  }
  closeGuide(){
    if(!this.guide)return;
    if(typeof this.guide.close==='function'&&this.guide.open)this.guide.close();
    else this.guide.removeAttribute('open');
  }
  setNavActive(target){
    this.root.querySelectorAll('.cv-tab[data-cv-go]').forEach(el=>{if(el.dataset.cvGo===target)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');});
  }
  syncNav(){
    const sections=[...this.root.querySelectorAll('#cv-overview,#cv-route,#cv-form,#cv-motif')];
    const probe=Math.max(160,(window.innerHeight||800)*.34);
    let active='overview';
    for(const s of sections){if((s.getBoundingClientRect?.().top||0)<=probe)active=s.id.replace('cv-','');}
    this.setNavActive(active);
  }
  go(target,caseId=null){
    if(!['overview','route','form','motif'].includes(target))return;
    this.closeGuide();
    if(target==='overview'&&caseId)this.selectOverview(caseId);
    else if(target==='route'&&caseId)this.selectRoute(caseId);
    else if(target==='form'){const c=this.caseOf(caseId);if(c&&c.group==='form')this.selectForm(caseId);}
    else if(target==='motif'&&caseId){const c=this.caseOf(caseId);if(c&&c.group==='motif')this.focusPatternCase(caseId);}
    this.setNavActive(target);
    const section=this.root.querySelector('#cv-'+target);
    section?.scrollIntoView?.({behavior:this.reduced()?'auto':'smooth',block:'start'});
  }
  selectOverview(id,announce=true){
    const c=this.caseOf(id);if(!c)return;this.state.overview=id;
    this.root.querySelectorAll('[data-ov-case]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.ovCase===id)));
    this.root.querySelectorAll('.overview-link[data-ov-link]').forEach(el=>el.classList.toggle('is-active',el.dataset.ovLink===id));
    this.root.querySelectorAll('.ov-leader').forEach(el=>el.classList.toggle('is-active',el.dataset.ovLeader===id));
    if(this.ovDetail){this.ovDetail.innerHTML=overviewDetailHTML(c,this.w);}
    if(announce)this.ovDetail?.setAttribute('data-selected',id);
  }
  selectRoute(id){
    const c=this.caseOf(id);if(!c)return;this.state.route=id;
    this.root.querySelectorAll('[data-route-pick]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.routePick===id)));
    this.root.querySelectorAll('.route-link[data-route-case]').forEach(el=>el.classList.toggle('is-active',el.dataset.routeCase===id));
    if(this.routeOverlay)this.routeOverlay.innerHTML=routeOverlayMarkup(c,this.w);
    if(this.routePanel)this.routePanel.innerHTML=routeDetailHTML(c,this.w);
  }
  selectForm(id){
    const c=this.caseOf(id);if(!c||c.group!=='form'||!FORM_PAIRS[id])return;
    this.state.form=id;this.state.step=null;
    this.root.querySelectorAll('[data-form-case]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.formCase===id)));
    if(this.formStage)this.formStage.innerHTML=formStageHTML(id,this.w);
  }
  focusPatternCase(id){
    const c=this.caseOf(id);if(!c||c.group!=='motif'||!this.pattern)return;
    if(this.pattern.item?.id!==c.objectId)this.pattern.selectCase(c.objectId);
    const motif={kaleido:'lotus',grape:'waves',flowers:'garden'}[id];
    if(motif)this.pattern.setMotif(motif);
  }
  activateStep(num){
    if(!Number.isInteger(num)||num<0||num>2)return;
    const next=this.state.step===num?null:num;this.state.step=next;
    this.root.querySelectorAll('.form-step').forEach(el=>el.classList.toggle('is-on',Number(el.dataset.formStep)===next));
    this.root.querySelectorAll('.form-step').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.formStep)===next)));
    this.root.querySelectorAll('.form-hotspot').forEach(el=>el.classList.toggle('is-on',Number(el.dataset.hotspot)===next));
    this.root.querySelectorAll('.form-hotspot').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.hotspot)===next)));
  }
  click(e){
    const routeLink=e.target?.closest?.('.route-link[data-route-case]');
    if(routeLink){this.selectRoute(routeLink.dataset.routeCase);return;}
    const el=e.target?.closest?.('[data-cv-guide],[data-guide-close],[data-cv-go],[data-ov-case],[data-ov-jump],[data-case-go],[data-route-pick],[data-form-case],[data-form-step],[data-hotspot],[data-form-strip],[data-object]');
    if(!el)return;
    if(el.hasAttribute('data-cv-guide')){this.openGuide();return;}
    if(el.hasAttribute('data-guide-close')&&el.dataset.cvGo){ /* navigate + close in go() */ }
    if(el.dataset.cvGo){this.go(el.dataset.cvGo,el.dataset.cvCase||null);return;}
    if(el.hasAttribute('data-guide-close')){this.closeGuide();return;}
    if(el.dataset.ovCase){this.selectOverview(el.dataset.ovCase);return;}
    if(el.dataset.ovJump){const c=this.caseOf(el.dataset.ovJump);if(c)this.go('overview',c.id);return;}
    if(el.dataset.caseGo){const c=this.caseOf(el.dataset.caseGo);if(c)this.go(c.group,c.id);return;}
    if(el.dataset.routePick){this.selectRoute(el.dataset.routePick);return;}
    if(el.dataset.formCase){this.selectForm(el.dataset.formCase);return;}
    if(el.hasAttribute('data-form-step')){this.activateStep(Number(el.dataset.formStep));return;}
    if(el.hasAttribute('data-hotspot')){this.activateStep(Number(el.dataset.hotspot));return;}
    if(el.dataset.formStrip){const id=el.dataset.formStrip,caseId=el.dataset.caseId;if(caseId&&FORM_PAIRS[caseId])this.selectForm(caseId);else this.w?.onObject?.(id);return;}
    if(el.dataset.object)return; // shared drawer listener in app-workspace.js
    return;
  }
  action(target){
    const routeLink=target?.closest?.('.route-link[data-route-case]');
    if(routeLink){this.selectRoute(routeLink.dataset.routeCase);return true;}
    return false;
  }
  destroy(){
    for(const off of this.listeners)try{off();}catch{}
    this.listeners=[];
    this.pattern?.destroy();
    this.closeGuide();
  }
}

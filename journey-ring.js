import {escapeHTML as h} from './lib.js';
import {projectWorld,landPath} from './geo-model.js';
import {patternsPageMarkup,PatternExperience} from './patterns-page.js';
import {
  GROUPS,JOURNEYS,CASES,CASE_BY_ID,GROUP_BY_ID,RING_ORDER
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
    right:{diagram:'hookah',label:'伊朗 · 后世使用',name:'水烟壶底座',meta:'同类肯迪在伊朗的用法示意'},
    arrowTop:'器形保留',arrowMid:'→',arrowBottom:'改作水烟壶',dateLabel:'16—17世纪'
  },
  barber:{
    left:{diagram:'bowl',label:'欧洲 · 金属／木制样本',name:'椭圆浅腹 · 宽平沿 · 半圆凹口',meta:'器形参照 · 轮廓示意'},
    right:{photo:'cv-233',diagram:'barber',label:'中国 · 窑口',name:'粉彩理发碗',meta:'约1720—1740 · the V&A'},
    arrowTop:'器形借鉴',arrowMid:'→',arrowBottom:'瓷胎绘粉彩',dateLabel:'约1720—1740'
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
  if(c.id==='belitung'){
    const port=projectWorld(113.26,23.13,width,height);
    return {a,b,port,d:`M${a.x} ${a.y} L${port.x} ${port.y} Q${port.x+width*.037} ${port.y+height*.095} ${b.x} ${b.y}`};
  }
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const bend=(c.id==='verplanck'?110:c.id==='mount'?50:c.map.bend)*(width/1000);
  const cx=(a.x+b.x)/2+(-dy/len)*bend,cy=(a.y+b.y)/2+(dx/len)*bend;
  return {a,b,c:{x:cx,y:cy},d:`M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`};
}
function routeLinks(w,width,height,{overview=false}={}){
  return CASES.map(c=>{
    const g=routeGeom(c,width,height);
    return `<g class="route-link group-${c.group}${overview?' overview-link':''}"${overview?` data-ov-link="${c.id}"`:` data-route-case="${c.id}" data-kind="${c.group==='route'||c.id==='mount'?'object':'idea'}"`} data-label="${h(c.shortTitle)}"><path class="route-arc" d="${g.d}"/>${overview?'':`<path class="route-hit" d="${g.d}" tabindex="-1"/>`}</g>`;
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

function stops(c){
  const [, ,first,second,last]=JOURNEYS[c.id];
  return `<ol class="travel-stops" style="--accent:${groupColor(c.group)}">${[first,second,last].map(label=>`<li>${h(label)}</li>`).join('')}</ol>`;
}
function sourceLink(c,index=0){const s=c.sources[index]||c.sources[0];return s?`<a class="inline-source" title="${h(s.label)}" href="${h(s.url)}" target="_blank" rel="noopener">馆藏资料 ↗</a>`:'';}

function overviewDetailHTML(c,w){
  return `<article class="ov-case" data-ov-article="${h(c.id)}">
    <div class="ov-case-plate">${imageTag(w,c.objectId,{alt:c.imageAlt})}</div>
    <p class="ov-case-period">${h(c.periodLabel)}</p>
    <h2>${h(c.title)}</h2>
    ${stops(c)}
    <p class="journey-prose">${h(JOURNEYS[c.id][5])}</p>
    <div class="ov-case-foot">
      <button type="button" class="cv-line-btn" data-case-go="${h(c.id)}">${h(GROUP_BY_ID[c.group].label)} <span aria-hidden="true">↓</span></button>
      <button type="button" class="cv-mini-btn" data-object="${h(c.objectId)}">${c.id==='belitung'?'查看同窑器':'查看藏品'} ↗</button>
    </div>
    <p class="ov-case-note">${c.id==='belitung'?'长沙窑双耳罐 · 北京故宫博物院藏':h(c.imageNote)}</p>
  </article>`;
}

function overviewMarkup(w){
  const first=CASE_BY_ID.belitung;
  return `<section id="cv-overview" class="cv-section ov" aria-labelledby="cv-title">
    <div class="ov-layout">
      <div class="ov-copy">
        <span class="ov-sidewords" aria-hidden="true">PORCELAIN VOYAGE</span>
        <h1 id="cv-title">随瓷器远行的，<br>还有什么？</h1>
        <p class="ov-lead">一只盘子在中国烧成，到了荷兰再添彩。另一只盘子烧制于伊兹尼克，盘心却画着中国青花瓷上常见的葡萄纹。</p>
        <div class="story-index">${GROUPS.map((g,i)=>`<button data-cv-go="${g.id}" data-cv-case="${['delft','kendi','grape'][i]}"><span>${g.index}</span>${['瓷器去了哪里？','到了异地，怎样使用？','当地工匠怎样重画？'][i]}<i>↗</i></button>`).join('')}</div>
      </div>
      <div class="ov-center">${overviewRing(w)}</div>
      <aside class="ov-detail" data-ov-detail aria-label="当前案例" aria-live="polite">${overviewDetailHTML(first,w)}</aside>
    </div>
    <div class="ov-bottom">
      <div class="ov-ribbon" role="group" aria-label="九案例器索引">${RING_ORDER.map((id,i)=>{const c=CASE_BY_ID[id];return `<button type="button" class="ov-ribbon-item" data-ov-case="${id}" aria-pressed="${id==='belitung'}" aria-label="${h(c.shortTitle+'，'+c.periodLabel)}">${imageTag(w,c.objectId,{alt:c.shortTitle,small:true})}<span>${String(i+1).padStart(2,'0')}</span></button>`;}).join('')}</div>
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
    const ty=low?p.y-31:p.y+(isEnd&&c.id!=='belitung'?31:-24);
    return `<g class="route-endpoint"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="14" class="route-halo"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" class="route-dot"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.2" class="route-dot-core"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}" class="route-label-main">${h(main)}</text><text x="${tx.toFixed(1)}" y="${(ty+16).toFixed(1)}" text-anchor="${anchor}" class="route-label-role">${h(role)}</text></g>`;
  };
  const stop=g.port?`<g class="route-endpoint"><circle class="route-dot" cx="${g.port.x}" cy="${g.port.y}" r="4"/><text class="route-label-main" x="${g.port.x+16}" y="${g.port.y+5}">广州</text></g>`:'';
  return `<g style="--node:${color}">${stop}${endpoint(g.a,c.map.fromName,c.map.fromRole,false)}${endpoint(g.b,c.map.toName,c.map.toRole,true)}</g>`;
}

function routeDetailHTML(c,w){
  const g=GROUP_BY_ID[c.group];
  return `<article class="route-case">
    <div class="route-case-pic">${imageTag(w,c.objectId,{alt:c.imageAlt})}</div>
    <span class="route-case-kicker" style="--group:${g.color}">${h(g.mapLabel)} · ${h(c.periodLabel)}</span>
    <h3>${h(c.title)}</h3>
    ${stops(c)}
    <p class="journey-prose">${h(JOURNEYS[c.id][5])}</p>
    <div class="route-case-actions"><button type="button" class="cv-line-btn" data-object="${h(c.objectId)}">${c.id==='belitung'?'查看同窑器':'查看藏品'} ↗</button>${sourceLink(c)}</div>
    ${c.group==='route'?`<button class="travel-next" data-cv-go="form" data-cv-case="${c.id==='delft'?'mount':'kendi'}">再看器物到了异地怎样用 →</button>`:`<button class="travel-next" data-case-go="${c.id}">${c.group==='form'?'看这件器物如何改变':'看盘上的纹样从何而来'} →</button>`}
  </article>`;
}

function routeMarkup(w){
  const c=CASE_BY_ID.belitung;
  const ordered=[...CASES].sort((a,b)=>a.sortYear-b.sortYear);
  const ticks=[...ordered].map((x,i)=>{const g=GROUP_BY_ID[x.group];return `<button type="button" class="route-time-node" data-route-pick="${x.id}" aria-pressed="${x.id===c.id}" aria-label="${h(x.shortTitle+'，'+x.periodLabel)}" style="--group:${g.color}"><span class="route-time-dot"></span><span class="route-time-label">${h(x.timeLabel)}</span><span>${h(JOURNEYS[x.id][1])}</span></button>`;}).join('');
  return `<section id="cv-route" class="cv-section vista flow" aria-labelledby="route-title">
    <header class="vista-heading"><h2 id="route-title"><span>01</span> 流转路线</h2><p>从窑口到异地，有时运去的是瓷器，有时传来的是样式。</p></header>
    <div class="flow-board">
      <div class="flow-map-frame">
        <svg class="route-svg" viewBox="402 0 738 388" role="img" aria-label="陶瓷远行关系地图：九个案例按路线、器型、纹样三类着色，连线表示馆藏与文献里的地点关系，不是航海复原">
          <defs><filter id="route-soft-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter></defs>
          <rect width="${RMAP.w}" height="${RMAP.h}" fill="#f3f0e8"/>
          ${mapArt(w,RMAP.w,RMAP.h)}
          <g class="route-links">${routeLinks(w,RMAP.w,RMAP.h)}</g>
          <g class="route-overlay" data-route-overlay>${routeOverlayMarkup(c,w)}</g>
        </svg>
        <button type="button" class="map-scale" data-map-scale aria-pressed="false">世界全图 ⤢</button>
        <div class="map-key"><span>实物流转</span><span>器用与纹样的联系</span></div>
        <div class="route-timeline" role="group" aria-label="按年代先后选择案例">
          <span class="route-time-caption">按年代选择器物</span>
          <div class="route-time-track">${ticks}</div>
        </div>
      </div>
      <aside class="flow-aside">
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
    visual=`<div class="form-visual-pair"><figure class="form-photo"><span class="form-image">${imageTag(w,side.photo,{alt:side.name})}${hs}</span></figure>${side.diagram?`<div class="form-profile"><span class="profile-label">形制轮廓 · 示意</span>${formDiagram(side.diagram)}</div>`:''}</div>`;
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
    <div class="form-steps" aria-label="图中细节">${c.hotspots.map((s,i)=>`<button type="button" class="form-step" data-form-step="${i}" aria-pressed="false"><span class="form-step-num">${i+1}</span><span><b>${h(s.label)}</b>${h(s.text)}</span></button>`).join('')}</div>
  </div>
  <div class="travel-reading">
    <div><h3>${h({kendi:'从饮水到盛水',barber:c.headline,mount:'瓷瓶与银座相隔几代人'}[id])}</h3><p class="journey-prose">${h(JOURNEYS[id][5])}</p></div>
    <div>${stops(c)}<div class="travel-links"><button data-cv-go="route" data-cv-case="${id}">在地图上看 ↗</button><button data-object="${h(c.objectId)}">查看藏品 ↗</button>${sourceLink(c)}</div></div>
  </div>`;
}
function formMarkup(w){
  const id='kendi',c=CASE_BY_ID[id];
  return `<section id="cv-form" class="cv-section vista form" aria-labelledby="form-title">
    <header class="vista-heading"><h2 id="form-title"><span>02</span> 器用之变</h2><p>饮水器怎样成了水烟壶的一部分？一只碗为什么要留个缺口？</p></header>
    <div class="section-picker form-picker" role="group" aria-label="选择器型案例">${FORM_CASES.map(x=>`<button type="button" data-form-case="${x.id}" aria-pressed="${x.id===id}"><span>${h(x.shortTitle)}</span><small>${h(x.periodLabel)}</small></button>`).join('')}</div>
    <div data-form-stage aria-live="polite">${formStageHTML(id,w)}</div>
    <button class="travel-next" data-cv-go="motif" data-cv-case="grape">器形能传到异地，盘上的画呢？ →</button>
  </section>`;
}

// ---------- 03 motif borrowing · the existing 纹样共生 catalog ----------

function motifMarkup(w){
  return `<section id="cv-motif" class="cv-section vista motif" aria-labelledby="motif-title">
    <header class="vista-heading motif-heading"><h2 id="motif-title"><span>03</span> 纹样新绘</h2><p>伊兹尼克的画工从中国瓷器上借来了什么，又添了什么？</p></header>
    <div class="motif-embed" data-motif-embed>${patternsPageMarkup({views:w.views?.voyagePatterns||{}})}</div>
  </section>`;
}

function guideMarkup(){
  return `<dialog class="cv-guide" id="cv-guide" aria-labelledby="cv-guide-title">
    <div class="cv-guide-top"><span>图例与方法</span><button type="button" class="cv-guide-close" data-guide-close>关闭 ×</button></div>
    <h2 id="cv-guide-title">怎样读这一页</h2>
    <p>从圆环上选一件器物，沿着地图找到与它有关的地方。再看当地人怎样使用它，或是怎样借用它的样式。</p>
    <dl class="cv-guide-list">
      <div><dt>地图</dt><dd>实线连接船货、收藏和加工所涉及的地点，虚线连接器用或纹样有联系的地区。弧线省略了途中各站。选择纽约的餐盘时，地图会自动展开。</dd></div>
      <div><dt>年代</dt><dd>时间轴按案例中所选事件排列。纽约餐盘标的是入藏年份，长沙窑标的是沉船年代。</dd></div>
      <div><dt>器物</dt><dd>黑石号一例以故宫收藏的同窑双耳罐作参照。肯迪的两种用法来自馆方对同类器物的介绍。</dd></div>
      <div><dt>纹样</dt><dd>三件伊兹尼克陶盘取自大都会艺术博物馆的补充资料。图中每条色带连接一种纹样和一件陶盘，点选纹样可看局部。</dd></div>
    </dl>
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
    this.world=false;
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
    if(patternRoot){
      // The voyage already supplies the page title and navigation.
      const heading=patternRoot.querySelector('.pattern-hero-heading');
      heading.innerHTML='<h3 id="pattern-title">伊兹尼克的三只陶盘</h3>';
      heading.append(patternRoot.querySelector('.pattern-case-switcher'));
      patternRoot.querySelector('.pattern-hero-bottom').remove();
      patternRoot.querySelector('.pattern-page-brand').remove();
      patternRoot.querySelectorAll('.pattern-orbit').forEach(button=>button.remove());
      patternRoot.querySelector('#lineage-title').textContent='两只盘子，同一道海浪';
      patternRoot.querySelector('.pattern-lineage-heading p').textContent='选中海浪，看看两只盘沿有多相似。再看盘心，一只画葡萄，另一只却换成了棕榈叶饰。';
      const notes=document.createElement('div');
      notes.className='travel-reading motif-reading';
      patternRoot.querySelector('.pattern-hero').after(notes);
      const explain=item=>{
        const c=CASES.find(x=>x.objectId===item.id);
        const [from,to]={
          grape:['元明青花','海浪与葡萄同盘'],
          flowers:['中国花口盘','奥斯曼花园'],
          kaleido:['莲瓣纹','几何构图']
        }[c.id];
        notes.innerHTML=`<div><h3>${from} <span>→</span> ${to}</h3><p class="journey-prose">${h(JOURNEYS[c.id][5])}</p></div><div>${stops(c)}<div class="travel-links"><button data-cv-go="route" data-cv-case="${c.id}">在地图上看 ↗</button><button data-object="${h(c.objectId)}">查看藏品 ↗</button>${sourceLink(c)}</div></div>`;
      };
      const views=w.views??={};
      this.pattern=new PatternExperience(patternRoot,{views:views.voyagePatterns??={},onCase:explain});
      explain(this.pattern.item);
    }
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
    if(announce){
      this.selectRoute(id);
      if(c.group==='form')this.selectForm(id);
      if(c.group==='motif')this.focusPatternCase(id);
    }
    if(announce)this.ovDetail?.setAttribute('data-selected',id);
  }
  updateMap(){
    const svg=this.root.querySelector('.route-svg');
    svg.setAttribute('viewBox',this.world?'0 0 1140 600':this.state.route==='verplanck'?'210 0 820 432':'402 0 738 388');
    svg.classList.toggle('is-world',this.world);
    svg.classList.toggle('is-atlantic',this.state.route==='verplanck');
    const control=this.root.querySelector('[data-map-scale]');
    control.setAttribute('aria-pressed',String(this.world));
    control.textContent=this.world?'聚焦案例 ⊕':'世界全图 ⤢';
  }
  selectRoute(id){
    const c=this.caseOf(id);if(!c)return;this.state.route=id;
    this.world=id==='verplanck';
    this.updateMap();
    this.root.querySelectorAll('[data-route-pick]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.routePick===id)));
    this.root.querySelectorAll('.route-link[data-route-case]').forEach(el=>el.classList.toggle('is-active',el.dataset.routeCase===id));
    const tick=this.root.querySelector('[data-route-pick="'+id+'"]');
    const timeline=tick?.closest('.route-timeline');
    if(timeline)timeline.scrollLeft=tick.offsetLeft+tick.offsetWidth/2-timeline.clientWidth/2;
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
    this.pattern.selectCase(c.objectId,{grape:2,flowers:1,kaleido:1}[id]);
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
    if(e.target.closest('[data-map-scale]')){
      this.world=!this.world;
      this.updateMap();
      return;
    }
    const routeLink=e.target?.closest?.('.route-link[data-route-case]');
    if(routeLink){this.selectRoute(routeLink.dataset.routeCase);return;}
    const el=e.target?.closest?.('[data-cv-guide],[data-guide-close],[data-cv-go],[data-ov-case],[data-ov-jump],[data-case-go],[data-route-pick],[data-form-case],[data-form-step],[data-hotspot],[data-object]');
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

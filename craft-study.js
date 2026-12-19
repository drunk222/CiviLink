import {escapeHTML as h} from './lib.js';
import {CRAFTS,CRAFT_EFFECTS,CRAFT_USES,CRAFT_ROUTES,CRAFT_SOURCES,craftRecords,craftMatrix,filterCraftRecords,withinCraftYears} from './craft-model.js';

const asset=name=>`assets/crafts/${name}.png`;
const byId=id=>CRAFTS.find(c=>c.id===id);
const action=(cmd,label,pressed=false)=>`<button data-craft-act="${cmd}" aria-pressed="${pressed}">${label}</button>`;
const curve=(x,y,u,v)=>`M${x},${y}C${x+(u-x)*.48},${y} ${u-(u-x)*.48},${v} ${u},${v}`;
const date=x=>x.originalDate?.replace(/_x000D_/g,' ').replace(/\(made\)/g,'').trim()||'年代未详';

export class CraftStudy{
 constructor(rows){
  this.records=craftRecords(rows);this.selection=null;this.range=null;this.undated=false;this.page=0;
  const years=this.records.map(r=>r.year).filter(x=>x!==null);
  this.domain=years.length?[Math.floor(Math.min(...years)/100)*100,Math.ceil(Math.max(...years)/100)*100]:[0,2000];
  if(this.domain[0]===this.domain[1])this.domain[1]+=100;
 }
 mount(root,onList){
  this.unmount();this.root=root;this.onList=onList;this.events=new AbortController();
  const listen=(name,fn)=>root.addEventListener(name,fn,{signal:this.events.signal});
  listen('click',e=>{
   const el=e.target.closest('[data-craft-act]');
   if(!el){if(e.target.closest('.craft-detail [data-object]'))root.querySelector('.craft-detail').close();return;}
   e.stopPropagation();this.act(el.dataset.craftAct);
  });
  listen('keydown',e=>{
   if(e.target.matches('g[role="button"]')&&['Enter',' '].includes(e.key)){
    e.preventDefault();e.stopPropagation();this.act(e.target.dataset.craftAct);
   }
   if(e.target.matches('.craft-timeline')&&e.key==='Escape'){this.range=null;this.undated=false;this.page=0;this.draw()}
  });
  listen('pointerover',e=>this.hover(e));
  listen('focusin',e=>this.hover(e));
  listen('pointerout',e=>{
   const hit=e.target.closest('[data-craft-hover]');
   if(hit&&!hit.contains(e.relatedTarget)){this.highlight();root.querySelector('.craft-tooltip').hidden=true;}
  });
  listen('focusout',()=>{this.highlight();root.querySelector('.craft-tooltip').hidden=true;});
  listen('pointerdown',e=>{
   const svg=e.target.closest('.craft-timeline');if(!svg||e.button!==0)return;
   e.preventDefault();svg.setPointerCapture(e.pointerId);
   this.drag={svg,start:this.timeAt(e,svg),end:this.timeAt(e,svg)};
  });
  listen('pointermove',e=>{
   if(!this.drag)return;
   this.drag.end=this.timeAt(e,this.drag.svg);
   const [a,b]=[this.drag.start,this.drag.end].sort((a,b)=>a-b);
   const rect=this.drag.svg.querySelector('.craft-brush');
   rect.setAttribute('x',this.timeX(a));rect.setAttribute('width',Math.max(1,this.timeX(b)-this.timeX(a)));
   rect.hidden=false;this.root.querySelector('.craft-time-label').textContent=`${Math.round(a)}—${Math.round(b)} 年`;
  });
  listen('pointerup',()=>{
   if(!this.drag)return;
   const {start,end}=this.drag;this.drag=null;
   if(Math.abs(this.timeX(start)-this.timeX(end))<3){this.draw();return}
   this.range=[Math.floor(Math.min(start,end)),Math.ceil(Math.max(start,end))];this.undated=false;this.page=0;this.draw();
  });
  listen('pointercancel',()=>{this.drag=null;});
  this.draw();
 }
 unmount(){this.events?.abort();this.drag=null;}
 get activeRoutes(){
  const s=this.selection;if(!s)return CRAFT_ROUTES;
  if(s.kind==='pair')return CRAFT_ROUTES.filter(r=>s.ids.includes(r.craft));
  if(s.kind==='route')return [CRAFT_ROUTES[+s.id]].filter(Boolean);
  return CRAFT_ROUTES.filter(r=>r[s.kind]===s.id);
 }
 get criteria(){
  return {crafts:[...new Set(this.activeRoutes.map(r=>r.craft))],all:this.selection?.kind==='pair',range:this.range,undated:this.undated};
 }
 get matches(){return filterCraftRecords(this.records,this.criteria).map(r=>r.x)}
 act(cmd){
  const [what,id]=cmd.split(':');
  if(['craft','effect','use','route'].includes(what)){
   this.selection=this.selection?.kind===what&&this.selection.id===id?null:{kind:what,id};this.page=0;
  }
  if(what==='pair'){
   const ids=id.split(',');
   this.selection=this.selection?.kind==='pair'&&this.selection.ids.join(',')===id?null:{kind:'pair',ids};this.page=0;
  }
  if(what==='reset'){this.selection=null;this.range=null;this.undated=false;this.page=0;}
  if(what==='time-reset'){this.range=null;this.undated=false;this.page=0;}
  if(what==='undated'){this.undated=!this.undated;this.range=null;this.page=0;}
  if(what==='apply-years'){
   const from=this.root.querySelector('[data-craft-year="from"]').value,to=this.root.querySelector('[data-craft-year="to"]').value;
   if(!from&&!to)this.range=null;
   else {const a=from===''?this.domain[0]:Number(from),b=to===''?this.domain[1]:Number(to);if(!Number.isFinite(a)||!Number.isFinite(b))return;this.range=[Math.min(a,b),Math.max(a,b)];}
   this.undated=false;this.page=0;
  }
  if(what==='page')this.page=Math.max(0,this.page+Number(id));
  if(what==='learn'){this.learn(id||this.activeRoutes[0]?.craft||'paint');return;}
  if(what==='evidence'){this.evidence(id);return;}
  this.draw(cmd);
 }
 draw(focus=''){
  const rows=this.matches,context=filterCraftRecords(this.records,{range:this.range,undated:this.undated});
  this.page=Math.min(this.page,Math.max(0,Math.ceil(rows.length/12)-1));
  const multi=context.filter(r=>r.crafts.length>1).length;
  this.root.innerHTML=`<section class="craft-study" aria-label="工艺解码交互工作台">
   <div class="craft-heading"><div><span class="craft-kicker">CERAMIC CRAFT / 因器施艺</span><h2>工艺解码<span>从一件工具，读懂一种做法</span></h2></div>
   <div class="craft-totals"><span><b>${context.length}</b> 条工艺记录</span><span><b>${multi}</b> 条多艺共现</span>${action('reset','重置选择 ↺')}</div></div>
   <div class="craft-body"><div class="craft-map-panel">
    <div class="craft-map-scroll">${this.graph(context)}</div>
    <div class="craft-map-key"><span><i></i>连线表示工艺适配关系</span><span>点工具、特性或效果，沿线探索</span><button data-craft-act="learn:${this.activeRoutes[0]?.craft||'paint'}">做法与依据 ↗</button></div>
    <div class="craft-reading" aria-live="polite">${this.reading(rows.length)}</div>
   </div><aside class="craft-analysis">
    <section class="craft-matrix-panel"><div class="craft-panel-title"><h3>一器，何以多艺</h3><span>工艺共现 / 条</span></div>${this.matrix(context)}
    <p>对角为本工艺数量，交叉格为共同记载。</p></section>
    <section class="craft-time-panel"><div class="craft-panel-title"><h3>工艺落在何时</h3><button data-craft-act="time-reset">清除时间</button></div>
     <div class="craft-time-label">${this.undated?'年代未详':this.range?this.range.join('—')+' 年':'拖动框选年代'}</div>${this.timeline()}
     <div class="craft-time-foot"><span>每点一条工艺记载</span>${action('undated','年代未详 '+this.records.filter(r=>r.year===null).length,this.undated)}</div></section>
   </aside></div>
   <section class="craft-collection" aria-label="当前工艺藏品"><div class="craft-collection-heading"><div><span class="craft-kicker">落到实物</span><h3>${rows.length}<small> 条匹配记录</small></h3></div>
    <div class="craft-pages">${action('page:-1','‹')}<span>${rows.length?this.page+1:0} / ${Math.ceil(rows.length/12)}</span>${action('page:1','›')}</div></div>
    <div class="craft-objects">${rows.length?rows.slice(this.page*12,this.page*12+12).map(x=>`<button class="craft-object" data-craft-act="evidence:${h(x.id)}" data-craft-hover="object:${h(x.id)}" aria-label="查看${h(x.title)}的工艺依据"><img src="${h(x.thumbnail||x.image)}" alt="${h(x.title)}" loading="lazy"><span>${h(x.mainId)}</span><i>${this.records.find(r=>r.x.id===x.id).crafts.map(id=>`<b style="background:${byId(id).color}"></b>`).join('')}</i></button>`).join(''):'<p class="craft-empty">这个组合与年代范围内暂无匹配记录。可清除时间或重置选择。</p>'}</div>
   </section><dialog class="craft-detail" aria-label="工艺与藏品依据"></dialog><div class="craft-tooltip" role="tooltip" hidden></div>
  </section>`;
  const pages=this.root.querySelectorAll('.craft-pages button');pages[0].disabled=!this.page;pages[1].disabled=(this.page+1)*12>=rows.length;
  this.highlight();this.onList?.(rows);
  if(focus)this.root.querySelector(`[data-craft-act="${CSS.escape(focus)}"]`)?.focus({preventScroll:true});
 }
 graph(context){
  const routeGroups=new Map();
  CRAFT_ROUTES.forEach((r,i)=>{
   for(const [key,from,to] of [[`${r.craft}-${r.effect}`,r.craft,r.effect],[`${r.effect}-${r.use}`,r.effect,r.use]]){
    if(!routeGroups.has(key))routeGroups.set(key,{from,to,indices:[]});routeGroups.get(key).indices.push(i);
   }
  });
  const ys=Object.fromEntries([...CRAFTS.map((c,i)=>[c.id,100+i*120]),...CRAFT_EFFECTS.map(c=>[c.id,c.y]),...CRAFT_USES.map(c=>[c.id,c.y])]);
  const edges=[...routeGroups.values()].map(edge=>{
   const first=!!byId(edge.from),x=first?245:578,u=first?448:742;
   const c=byId(CRAFT_ROUTES[edge.indices[0]].craft),d=curve(x,ys[edge.from],u,ys[edge.to]);
   return `<g class="craft-link" data-route-indices="${edge.indices}" data-craft-hover="route:${edge.indices[0]}"><path class="craft-ribbon" d="${d}" stroke="${c.color}"/><path class="craft-thread" d="${d}" stroke="${c.color}"/><path class="craft-link-hit" d="${d}" data-craft-act="route:${edge.indices[0]}"/></g>`;
  }).join('');
  const tools=CRAFTS.map((c,i)=>{
   const y=100+i*120,n=context.filter(r=>r.crafts.includes(c.id)).length;
   return `<g class="craft-tool craft-node" data-node-crafts="${c.id}" data-craft-act="craft:${c.id}" data-craft-hover="craft:${c.id}" role="button" tabindex="0" aria-label="${c.name}，${n} 条记录" aria-pressed="false" style="--craft-accent:${c.color}">
    <rect class="craft-tool-hit" x="4" y="${y-58}" width="241" height="116" rx="6"/>
    <image href="${asset(c.image)}" x="3" y="${y-66}" width="148" height="132"/>
    <text class="craft-tool-name" x="157" y="${y-13}">${c.name}</text><text class="craft-tool-en" x="157" y="${y+9}">${c.english}</text>
    <text class="craft-tool-count" x="157" y="${y+33}">${n}<tspan> 条记载</tspan></text><path d="M226 ${y}H245" stroke="${c.color}"/><circle class="craft-anchor" cx="245" cy="${y}" r="5" fill="${c.color}"/>
   </g>`;
  }).join('');
  const effects=CRAFT_EFFECTS.map(e=>{
   const ids=[...new Set(CRAFT_ROUTES.filter(r=>r.effect===e.id).map(r=>r.craft))];
   return `<g class="craft-node craft-effect" data-node-crafts="${ids}" data-node-effect="${e.id}" data-craft-act="effect:${e.id}" data-craft-hover="effect:${e.id}" role="button" tabindex="0" aria-label="特性：${e.name}" aria-pressed="false"><rect x="448" y="${e.y-28}" width="130" height="56" rx="28"/><circle cx="448" cy="${e.y}" r="3"/><text x="513" y="${e.y-2}" text-anchor="middle">${e.name}</text><text class="craft-node-sub" x="513" y="${e.y+17}" text-anchor="middle">${e.sub}</text><circle cx="578" cy="${e.y}" r="3"/></g>`;
  }).join('');
  const uses=CRAFT_USES.map(e=>{
   const ids=[...new Set(CRAFT_ROUTES.filter(r=>r.use===e.id).map(r=>r.craft))];
   const record=this.representative(ids,context);
   return `<g class="craft-node craft-use" data-node-crafts="${ids}" data-node-use="${e.id}" data-craft-act="use:${e.id}" data-craft-hover="use:${e.id}" role="button" tabindex="0" aria-label="适用方向：${e.name}" aria-pressed="false"><rect class="craft-use-hit" x="731" y="${e.y-37}" width="205" height="74" rx="5"/><circle cx="742" cy="${e.y}" r="4"/><text x="760" y="${e.y-4}">${e.name}</text><text class="craft-node-sub" x="760" y="${e.y+17}">${e.sub}</text>${record?`<image href="${h(record.x.thumbnail||record.x.image)}" x="864" y="${e.y-31}" width="62" height="62" preserveAspectRatio="xMidYMid meet"/>`:''}</g>`;
  }).join('');
  return `<svg class="craft-graph" viewBox="0 0 950 535" aria-label="工具与工艺、工艺特性、适用方向的关联图"><g class="craft-column-titles"><text x="95" y="19">01 / 工具与做法</text><text x="473" y="19">02 / 特性</text><text x="760" y="19">03 / 适用表达</text></g><path class="craft-guide-rule" d="M245 41V505M513 41V505M742 41V505"/>${edges}${tools}${effects}${uses}</svg>`;
 }
 representative(ids,context=this.records){
  const preferred=ids.flatMap(id=>byId(id)?.examples||[]);
  return context.filter(r=>ids.some(id=>r.crafts.includes(id))).sort((a,b)=>{
   const rank=x=>{const i=preferred.indexOf(x.x.mainId);return i<0?999:i};return rank(a)-rank(b);
  })[0];
 }
 reading(count){
  const s=this.selection;
  if(!s)return `<b>同一件器物，可以有不止一种做法。</b><span>从左侧工具出发，或点击右侧交叉格，查看 ${count} 条馆藏中的工艺组合。</span>`;
  if(s.kind==='pair')return `<b>${s.ids.map(id=>byId(id).name).join(' ＋ ')}</b><span>当前 ${count} 条记录同时明确记载这两种工艺。点击下方器物核对原始字段。</span>`;
  const routes=this.activeRoutes,c=byId(routes[0]?.craft);
  if(s.kind==='craft')return `<b style="color:${c.color}">${c.verb}</b><span>${c.fit}</span>`;
  return `<b>${s.kind==='effect'?CRAFT_EFFECTS.find(e=>e.id===s.id)?.name:s.kind==='use'?CRAFT_USES.find(e=>e.id===s.id)?.name:'沿线解码'}</b><span>${routes.map(r=>r.why).filter((v,i,a)=>a.indexOf(v)===i).join(' ')}</span>`;
 }
 matrix(context){
  const matrix=craftMatrix(context),max=Math.max(1,...matrix.flat());
  return `<svg class="craft-matrix" viewBox="0 0 270 197" aria-label="四种工艺共现矩阵">${CRAFTS.map((c,i)=>`<text x="${77+i*49}" y="17" text-anchor="middle">${c.name}</text><text x="35" y="${48+i*38}" text-anchor="end">${c.name}</text>`).join('')}
   ${matrix.map((row,i)=>row.map((n,j)=>{
    const ids=[...new Set([CRAFTS[i].id,CRAFTS[j].id])],cmd=i===j?'craft:'+ids[0]:'pair:'+ids.join(',');
    const opacity=n?.13+.87*Math.log1p(n)/Math.log1p(max):0;
    const label=i===j?`${CRAFTS[i].name} ${n} 条记录`:`${CRAFTS[i].name}与${CRAFTS[j].name}共同记载 ${n} 条`;
    return `<g class="craft-cell" data-craft-act="${cmd}" data-craft-hover="matrix:${i},${j}" role="button" tabindex="0" aria-label="${label}" aria-pressed="false"><rect class="craft-cell-base" x="${54+j*49}" y="${27+i*38}" width="45" height="34" rx="2"/><rect x="${54+j*49}" y="${27+i*38}" width="45" height="34" rx="2" fill="#356780" fill-opacity="${opacity}"/><text x="${77+j*49}" y="${49+i*38}" text-anchor="middle" style="fill:${opacity>.65?'#fffdf7':'#355361'}">${n||'·'}</text></g>`;
   }).join('')).join('')}</svg>`;
 }
 timeX(year){return 43+(year-this.domain[0])/(this.domain[1]-this.domain[0])*219;}
 timeAt(e,svg){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return Math.max(this.domain[0],Math.min(this.domain[1],this.domain[0]+(p.x-43)/219*(this.domain[1]-this.domain[0])));
 }
 timeline(){
  const ids=new Set(this.criteria.crafts),ticks=Array.from({length:4},(_,i)=>Math.round(this.domain[0]+(this.domain[1]-this.domain[0])*i/3));
  return `<svg class="craft-timeline" viewBox="0 0 275 130" tabindex="0" aria-label="工艺年代分布，可拖动框选，或用下方起止年控件筛选"><g class="craft-time-guides">${ticks.map(t=>`<path d="M${this.timeX(t)} 5V107"/><text x="${this.timeX(t)}" y="124" text-anchor="middle">${t<0?Math.abs(t)+'前':t}</text>`).join('')}</g>
   ${CRAFTS.map((c,i)=>`<text class="craft-time-name" x="32" y="${22+i*26}" text-anchor="end" style="fill:${c.color}">${c.name}</text><path class="craft-time-baseline" d="M43 ${18+i*26}H263"/>`).join('')}
   ${this.records.filter(r=>r.year!==null).map((r,index)=>r.crafts.map(id=>{
    const i=CRAFTS.findIndex(c=>c.id===id),active=ids.has(id)&&withinCraftYears(r,this.range)&&!this.undated;
    return `<circle class="craft-time-dot" cx="${this.timeX(r.year)}" cy="${18+i*26+((index%5)-2)*3}" r="2.3" fill="${byId(id).color}" opacity="${active?.65:.09}" data-record="${h(r.x.id)}" data-craft-hover="object:${h(r.x.id)}"/>`;
   }).join('')).join('')}
   <rect class="craft-brush" x="${this.range?this.timeX(this.range[0]):43}" y="2" width="${this.range?this.timeX(this.range[1])-this.timeX(this.range[0]):0}" height="105" fill="#b18b4d" fill-opacity=".13" stroke="#a77938" pointer-events="none" ${this.range?'':'hidden'}/></svg>
   <div class="craft-year-inputs"><label>起年<input type="number" aria-label="工艺筛选起年" value="${this.range?.[0]??''}" placeholder="${this.domain[0]}" data-craft-year="from"></label><span>—</span><label>止年<input type="number" aria-label="工艺筛选止年" value="${this.range?.[1]??''}" placeholder="${this.domain[1]}" data-craft-year="to"></label><button data-craft-act="apply-years">筛选</button></div>`;
 }
 highlight(hoverRoutes){
  if(!this.root)return;
  const routes=hoverRoutes||this.activeRoutes,indices=new Set(routes.map(r=>CRAFT_ROUTES.indexOf(r))),crafts=new Set(routes.map(r=>r.craft));
  const limited=!!hoverRoutes||!!this.selection;
  this.root.querySelectorAll('.craft-link').forEach(el=>{const active=el.dataset.routeIndices.split(',').some(i=>indices.has(+i));el.classList.toggle('is-dim',limited&&!active);el.classList.toggle('is-lit',limited&&active);});
  this.root.querySelectorAll('.craft-node').forEach(el=>{
   const active=el.dataset.nodeEffect?routes.some(r=>r.effect===el.dataset.nodeEffect):el.dataset.nodeUse?routes.some(r=>r.use===el.dataset.nodeUse):el.dataset.nodeCrafts.split(',').some(id=>crafts.has(id));
   el.classList.toggle('is-dim',limited&&!active);el.classList.toggle('is-lit',limited&&active);
   const cmd=el.dataset.craftAct,s=this.selection;
   el.setAttribute('aria-pressed',String(!!s&&cmd===`${s.kind}:${s.id}`));
  });
  this.root.querySelectorAll('.craft-cell').forEach(el=>{
   const s=this.selection,cmd=el.dataset.craftAct;
   el.setAttribute('aria-pressed',String(!!s&&(cmd===`${s.kind}:${s.id}`||(s.kind==='pair'&&cmd.startsWith('pair:')&&s.ids.every(id=>cmd.split(':')[1].split(',').includes(id))))));
  });
 }
 hover(e){
  const el=e.target.closest('[data-craft-hover]');if(!el||el.contains(e.relatedTarget))return;
  const [kind,id]=el.dataset.craftHover.split(':');let text='',image='';
  let routes;
  if(kind==='route'){routes=[CRAFT_ROUTES[+id]];text=routes[0]?.why;}
  if(['craft','effect','use'].includes(kind)){
   routes=CRAFT_ROUTES.filter(r=>r[kind]===id);
   text=kind==='craft'?byId(id).how:routes.map(r=>r.why).join(' ');
  }
  if(kind==='object'){
   const r=this.records.find(r=>r.x.id===id);if(!r)return;
   routes=CRAFT_ROUTES.filter(p=>r.crafts.includes(p.craft));
   text=`${r.x.title} · ${date(r.x)} · ${r.crafts.map(id=>byId(id).name).join('＋')}`;image=r.x.thumbnail;
  }
  if(kind==='matrix'){
   const [i,j]=id.split(',').map(Number),n=craftMatrix(filterCraftRecords(this.records,{range:this.range,undated:this.undated}))[i][j];
   text=i===j?`${CRAFTS[i].name}：${n} 条记载`:`${CRAFTS[i].name}＋${CRAFTS[j].name}：${n} 条共同记载`;
   routes=CRAFT_ROUTES.filter(r=>[CRAFTS[i].id,CRAFTS[j].id].includes(r.craft));
  }
  if(routes)this.highlight(routes);
  if(!text)return;
  const tip=this.root.querySelector('.craft-tooltip');tip.innerHTML=(image?`<img src="${h(image)}" alt="">`:'')+`<span>${h(text)}</span>`;
  const rect=el.getBoundingClientRect(),x=e.clientX||rect.left+rect.width/2,y=e.clientY||rect.bottom;
  tip.style.left=Math.min(innerWidth-296,Math.max(8,x+14))+'px';tip.style.top=Math.max(8,Math.min(innerHeight-155,y+16))+'px';tip.hidden=false;
 }
 learn(id){
  const c=byId(id),dialog=this.root.querySelector('.craft-detail');
  dialog.innerHTML=`<form method="dialog"><button aria-label="关闭工艺说明">关闭 ×</button></form><div class="craft-detail-heading"><span class="craft-kicker">${c.english} / 工艺原理示意</span><h2>${c.name} · ${c.verb}</h2></div><div class="craft-explain"><figure><img src="${asset(c.scene)}" alt="${c.name}工艺示意插画"><figcaption>生成插画 · 用于解释做法</figcaption></figure><div><h3>怎么做</h3><p>${c.how}</p><h3>适合什么</h3><p>${c.fit}</p><h3>观察条件</h3><p>${c.condition}</p><div class="craft-source-links">${CRAFT_SOURCES.map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.name} ↗</a>`).join('')}</div></div></div><div class="craft-other-tools">${CRAFTS.map(k=>action('learn:'+k.id,k.name,k===c)).join('')}</div>`;
  if(!dialog.open)dialog.showModal();
 }
 evidence(id){
  const r=this.records.find(r=>r.x.id===id);if(!r)return;
  const x=r.x,dialog=this.root.querySelector('.craft-detail');
  dialog.innerHTML=`<form method="dialog"><button aria-label="关闭藏品依据">关闭 ×</button></form><div class="craft-detail-heading"><span class="craft-kicker">CATALOGUE / 原始工艺记载</span><h2>${h(x.title)}</h2></div><div class="craft-explain"><figure><img class="craft-real-image" src="${h(x.image)}" alt="${h(x.title)}"><figcaption>${h(x.museum||'')} · ${h(x.accession||x.mainId)}</figcaption></figure><div><p class="craft-object-date">${h(date(x))}</p><div class="craft-evidence-tags">${r.crafts.map(id=>action('learn:'+id,byId(id).name)).join('')}</div><h3>馆藏技法字段</h3><blockquote>${h(x.originalTechnique)}</blockquote><h3>馆藏地点字段</h3><p>${h(x.place||'未提供')}</p>${x.summary?`<details><summary>查看馆藏摘要</summary><p>${h(x.summary)}</p></details>`:''}<p class="craft-evidence-note">工艺分类来自文字字段；适配关系是工艺原理概括，单件做法以馆藏记录为准。</p><div class="craft-source-links">${x.source?`<a href="${h(x.source)}" target="_blank" rel="noopener noreferrer">原馆藏记录 ↗</a>`:''}<button data-object="${h(x.id)}">完整藏品档案 ↗</button></div></div></div>`;
  if(!dialog.open)dialog.showModal();
 }
}

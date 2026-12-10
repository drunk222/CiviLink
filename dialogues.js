import {escapeHTML as h, formatYears} from './lib.js';
import {validateCases, eventScale, featureGroups} from './dialogue-model.js';
import {ImageAtlas,atlasMarkup} from './image-atlas.js';
import {ObjectDrawer} from './object-drawer.js';

const $ = selector => document.querySelector(selector);
const main = $('#content');
const state = {page:'home', caseId:'iznik', eventId:'dish', featureId:'grapes', transferType:'全部', query:'', recordPage:1};
const pages = {atlas:'万象图卷', home:'主题入口', encounters:'时空交汇', patterns:'纹样互鉴', journeys:'器物迁徙'};
let cases = [], objects = [], official = [], loadErrors = [];
const lookup = new Map();
let atlasView=null;
const atlasPreferences={mode:'color',filters:{},only:false,full:false};
const objectDrawer=new ObjectDrawer({lookup:id=>lookup.get(id),onLocate:(id,navigate)=>{
  if(atlasView)atlasView.select(id);
  else if(navigate){atlasPreferences.selectedId=id;atlasPreferences.pendingLocate=id;atlasPreferences.only=false;location.hash='atlas';}
}});
const caseById = id => cases.find(item => item.id === id);
const currentCase = () => caseById(state.caseId) || cases[0];
const button = (text, action, value='', extra='') => `<button class="button secondary" data-${action}="${h(value)}" ${extra}>${h(text)}</button>`;
const mappings = {
  map:['文明交汇地图','观察地区之间发生了哪种联系。','地点角色、地区坐标、关系类型、文字证据、来源。','位置对应地区；带文字的虚线表示设计关联。后续用线型与颜色共同区分转移方式。','经纬度采用等距圆柱投影；中国按地区定位。现阶段仅绘制点位与有依据的关联，底图轮廓待接入。','区域级位置不代表具体作坊；关联线不等于运输路线。'],
  time:['历史事件时间轴','把背景、设计资源与当地制作放在同一时间参照中。','起止年、日期精度、事件类型、地点与器物引用。','横向位置对应年份，条带长度对应时间范围；选中事件同步突出地点。','使用线性时间比例尺；按事件分行，防止背景区间覆盖制作区间。','朝代区间只表示背景范围；不能解释为持续传播，也不自动构成因果关系。'],
  compare:['纹样变形对照','观察图案中保留与改变的具体部位。','文物图像、局部标注、候选对照、比较说明及来源。','并置全貌与局部，以轮廓提示所选部位。','当前采用人工分区与图像裁切；尚未进行轮廓识别、配准或相似度计算。','此处全貌和局部来自同一件器物。中国原型待补，图像相似本身不证明传播。'],
  fusion:['多源融合关系图','说明一个作品如何组合多个设计来源。','来源概念、作品部位、关系说明、来源引用。','左侧为设计资源，右侧为作品部位；连线表示馆方文字所述关联。','按来源与作品部位进行两列固定布局，不使用力导向距离或带宽编码。','来源节点是设计资源类别，不是假定存在的某一件原型文物；线宽不表示影响强弱。'],
  journey:['器物生命轨迹','追踪单件文物何时、以何种方式更换地点或持有人。','文物ID、转移起止时间、地点、持有人、转移方式、证据及未知阶段。','节点表示已知状态，连接段标记转移方式；缺证阶段显示断点。','预留按时间排序的轨迹与地图联动；当前没有单件流转档案，不生成节点或路线。','制作地与现藏地不能直接拼成完整旅程；背景照片不能替代文物来源记录。']
};

function mapping(key){
  const [title,purpose,data,channels,layout,boundary] = mappings[key];
  return `<details class="mapping"><summary>查看映射与解释边界</summary><dl>${[['视图',title],['设计目的',purpose],['数据字段',data],['视觉通道',channels],['布局与计算',layout],['解释边界',boundary]].map(([a,b])=>`<dt>${a}</dt><dd>${h(b)}</dd>`).join('')}</dl></details>`;
}
function heading(title,desc,action=''){
  return `<div class="page-heading"><div><h1>${title}</h1><p>${desc}</p></div>${action?`<div>${action}</div>`:''}</div>`;
}
function miniObject(id,caption){
  const obj=lookup.get(id); if(!obj)return '';
  return `<figure class="object-mini"><img src="${h(obj.image)}" alt="${h(obj.title)}"><figcaption>${h(caption||obj.title)}</figcaption></figure>${button('查看文物记录','object',id)}`;
}
function home(){
  const photo=lookup.get('cv-2211');
  return `<section class="home-hero atlas-home-hero"><div><p class="eyebrow">ChinaVis 2024 · 数智互鉴</p><h1>万象之间，<br>纹脉相逢。</h1><p class="lead">从 ${official.length.toLocaleString()} 条文物记录出发，近看纹样与色彩，探索跨越地域和时代的联系。</p><div class="button-row"><a class="button" href="#atlas">展开万象图卷 ↗</a><a class="button secondary" href="#encounters">探索文明联系</a></div><div class="home-data-line"><span><strong>${official.length.toLocaleString()}</strong>官方记录</span><span><strong>${new Set(official.map(x=>x.museum)).size}</strong>馆藏来源</span><span><strong>图像 · 时间 · 依据</strong>从全景走进细节</span></div></div><a class="home-mosaic-link" href="#atlas" aria-label="打开全部文物图像总览"><img src="assets/atlas/overview-color.jpg" alt="全部文物图片按图像主色紧密拼接的总览"><div class="home-mosaic-caption"><div><strong>万象图卷</strong><br><span>按颜色与纹样，重新看见全部馆藏</span></div><b aria-hidden="true">↗</b></div></a></section>
  <div class="home-thesis"><strong>从全景，走进细节</strong><p>选择一组纹样、一处地区或一个年代，再回到具体文物与史料，观察借鉴、共作和流动。</p></div>
  <section class="story-entries" aria-label="主题探索入口"><a class="story-entry" href="#patterns"><div><span class="badge">纹样与技艺</span><h2>纹样如何远行？</h2><p>从中国青花到伊兹尼克，观察设计的选择与重组。</p><span class="text-link">探索纹样互鉴</span></div><img src="assets/objects/453599.jpg" alt="伊兹尼克花卉纹多彩盘"></a><a class="story-entry object-entry" href="#journeys"><div><span class="badge pending">器物流转 · 档案待补</span><h2>器物为何离乡？</h2><p>沿着有据可查的节点，理解历史如何改变文物的去向。</p><span class="text-link">进入迁徙档案</span></div>${photo?`<img src="${h(photo.thumbnail)}" alt="圆明园历史照片，仅作背景材料">`:''}</a></section>`;
}
function atlas(){
  return heading('万象图卷','全部图像，铺成一幅可以走近的画卷。',`<span class="atlas-count"><strong>${official.length.toLocaleString()}</strong> 条官方记录</span>`)+atlasMarkup(official,atlasPreferences)+`<details class="mapping atlas-explanation"><summary>关于图像与排列</summary><p>每格对应一条官方记录。颜色来自图像中心区域的主色，受背景与拍摄条件影响；纹样按文字候选分组，未识别记录单独保留。多标签分组优先级：葡萄、莲花、龙凤、鸟禽、人物、海浪、几何、花卉。</p><p>键盘：方向键选择，回车查看详情，＋／−缩放，Home回到全图。<a class="text-link" href="#atlas">也可检索全部文物记录</a>。</p></details>`;
}
function caseTabs(){return `<div class="case-tabs" role="group" aria-label="选择案例">${cases.map(c=>`<button data-case="${h(c.id)}" aria-pressed="${currentCase().id===c.id}">${h(c.title)}</button>`).join('')}</div>`;}
function mapView(c){
  if(!c.places.length)return `<div class="placeholder"><strong>地区联系待补</strong><p>补齐具体器物、地点角色与转移依据后显示。</p></div>`;
  const project=p=>({x:60+(p.lon+10)/140*680,y:36+(65-p.lat)/65*250});
  const active=c.events.find(e=>e.id===state.eventId)?.placeIds||[];
  const grids=[0,30,60,90,120].map(lon=>`<line class="map-grid" x1="${project({lon,lat:0}).x}" x2="${project({lon,lat:0}).x}" y1="36" y2="286"/><text class="map-sub" x="${project({lon,lat:0}).x}" y="322" text-anchor="middle">${lon}°E</text>`).join('');
  const horizontal=[0,20,40,60].map(lat=>`<line class="map-grid" x1="60" x2="740" y1="${project({lon:0,lat}).y}" y2="${project({lon:0,lat}).y}"/><text class="map-sub" x="12" y="${project({lon:0,lat}).y+5}">${lat}°N</text>`).join('');
  const relations=c.relations.map(r=>{const a=project(c.places.find(p=>p.id===r.from)),b=project(c.places.find(p=>p.id===r.to));return `<path class="map-relation" d="M${a.x},${a.y} Q${(a.x+b.x)/2},${Math.min(a.y,b.y)-85} ${b.x},${b.y}"/><text class="map-sub" x="${(a.x+b.x)/2}" y="${Math.min(a.y,b.y)-42}" text-anchor="middle">${h(r.type)}</text>`;}).join('');
  return `<div class="map-stage"><svg viewBox="0 0 800 345" role="img" aria-label="中国与伊兹尼克的设计关联地区示意，不表示运输路线">${grids}${horizontal}${relations}${c.places.map(p=>{const q=project(p);return `<circle class="map-pin ${active.includes(p.id)?'active':''}" cx="${q.x}" cy="${q.y}" r="9"/><text class="map-label" x="${q.x}" y="${q.y+34}" text-anchor="middle">${h(p.label)}</text><text class="map-sub" x="${q.x}" y="${q.y+57}" text-anchor="middle">${h(p.role)}</text>`;}).join('')}</svg><p class="map-note">地区坐标示意 · 底图轮廓待接入 · 中国点位仅表示来源地区</p></div><div class="map-legend"><span><i class="legend-line"></i>纹样借鉴：设计关联</span><span>地点角色直接标注</span></div>`;
}
function timelineView(c){
  if(!c.events.length)return `<div class="placeholder"><strong>历史事件待整理</strong><p>事件需要时间范围、关联地点与可追溯来源。</p></div>`;
  const {min,max,ticks,position}=eventScale(c.events);
  const yearLabel=y=>y<0?`公元前${Math.abs(y)}`:String(y);
  const event=c.events.find(e=>e.id===state.eventId)||c.events[0];
  return `<div class="timeline-scroll"><div class="timeline" style="height:${Math.max(210,c.events.length*51+60)}px"><div class="timeline-axis"></div>${ticks.map(y=>`<span class="time-tick" style="left:${position(y)}%">${yearLabel(y)}</span>`).join('')}${c.events.map((e,i)=>`<button class="time-event" data-event="${e.id}" aria-label="${h(e.label+'，'+e.periodLabel)}" aria-pressed="${e.id===event.id}" style="left:${position(e.start)}%;width:${Math.max(.6,(e.end-e.start)/(max-min)*100)}%;top:${15+i*51}px"><span>${h(e.label)}</span></button>`).join('')}</div></div><div class="event-readout"><strong>${h(event.periodLabel)} · ${h(event.type)}</strong><p>${h(event.note)}</p></div>`;
}
function encounters(){
  const c=currentCase();
  return heading('联系，在何处发生？','把地区关系与时间放在一起，沿着同一个案例探索。',button('查看案例依据','sources',c.id))+caseTabs()+`<div class="workspace"><div class="main-stack"><section class="panel"><div class="section-label"><div><h2>文明交汇地图</h2><p>地点回答“在哪里”，连线说明“什么联系”。</p></div></div>${mapView(c)}<p class="boundary">${h(c.boundary)}</p>${mapping('map')}</section><section class="panel"><div class="section-label"><div><h2>历史事件时间轴</h2><p>选择一个时间段，查看关联地点与背景。</p></div></div>${timelineView(c)}${mapping('time')}</section></div><aside class="context-panel"><span class="badge ${c.track==='object'?'pending':''}">${h(c.status)}</span><h2>${h(c.title)}</h2><p>${h(c.question)}</p>${miniObject(c.objectIds[0]||c.backgroundObjectIds?.[0],c.track==='object'?'圆明园历史照片 · 仅作事件背景':'葡萄纹青花盘 · 当地制作实例')}<div class="button-row"><a class="button" href="#${c.track==='object'?'journeys':'patterns'}">${c.track==='object'?'查看器物迁徙':'查看纹样细节'}</a></div></aside></div>`;
}
function patterns(){
  const c=cases.find(x=>x.id===state.caseId&&x.track==='pattern')||cases.find(x=>x.track==='pattern');
  if(!c?.features?.length)return heading('纹样互鉴','选择有图像和来源的案例后，在这里观察纹样细节。')+'<div class="placeholder"><strong>纹样案例待整理</strong></div>';
  const feature=c.features.find(f=>f.id===state.featureId)||c.features[0], object=lookup.get(c.objectIds[0]);
  const image=object?.image||'';
  const fusion=featureGroups(c.features).map(group=>`<div class="fusion-row"><div class="source-node"><strong>${h(group.label)}</strong></div><span class="fusion-line" aria-hidden="true"></span><div class="fusion-features">${group.features.map(f=>`<button class="fusion-feature" data-feature="${h(f.id)}" aria-pressed="${feature.id===f.id}"><strong>${h(f.label)}</strong><span>${h(f.targetLabel)}</span></button>`).join('')}</div></div>`).join('');
  return heading('借鉴之后，纹样如何变化？','先近看同一件器物的细节，再梳理它组合了哪些设计资源。',button('查看案例依据','sources',c.id))+`<div class="pattern-workspace"><div class="main-stack"><section class="panel"><div class="section-label"><div><h2>纹样变形对照</h2><p>当前展示全貌与局部；跨器物的原型对照待补。</p></div></div><div class="feature-tabs" role="group" aria-label="选择纹样细节">${c.features.map(f=>`<button data-feature="${f.id}" aria-pressed="${feature.id===f.id}">${h(f.label)}</button>`).join('')}</div><div class="comparison"><figure style="margin:0"><div class="image-well"><img src="${h(image)}" alt="${h(object?.title||c.title)}全貌"><span class="image-ring ${feature.crop}" aria-hidden="true"></span></div><figcaption class="image-caption"><strong>当地作品 · 全貌</strong>${h(c.places.find(p=>p.precision==='city')?.label||object?.region)} · ${h(object?.dateLabel)}</figcaption></figure><figure style="margin:0"><div class="image-well detail ${feature.crop}"><img src="${h(image)}" alt="${h(feature.label)}局部放大"></div><figcaption class="image-caption"><strong>${h(feature.label)} · 局部</strong>同一件器物的观察窗口</figcaption></figure></div><p class="boundary">中国原型图片、对应轮廓与改动标注待补。局部裁切仅用于观察，不是图像相似度结果。</p>${mapping('compare')}</section><section class="panel"><h2>多源融合关系图</h2><p class="muted" style="margin-top:10px">不同时间的设计资源，进入同一件当地作品。</p><div class="fusion-diagram" role="group" aria-label="设计来源与作品部位">${fusion}</div><p class="fusion-caption">${h(object?.title||c.title)} · 当地制作与组合</p><p class="small muted">连线表示馆方文字中的设计关联，不表示影响权重。</p>${mapping('fusion')}</section></div><aside class="context-panel"><span class="badge">当前观察</span><h2>${h(feature.label)}</h2><p class="feature-description">${h(feature.description)}</p><p><strong>设计来源</strong><br>${h(feature.sourceLabel)}</p><p><strong>作品部位</strong><br>${h(feature.targetLabel)}</p>${button('打开文物记录','object',c.objectIds[0])}<div class="boundary">${h(c.boundary)}</div><div class="button-row"><a class="text-link" href="#encounters">回到时空背景</a></div></aside></div>`;
}
function journeys(){
  const c=caseById('yuanmingyuan'), photo=lookup.get('cv-2211');
  return heading('一次转移，改变了什么？','按单件器物追踪地点与持有人，保留没有证据的空白。')+`<div class="workspace"><div class="main-stack"><section class="panel"><div class="section-label"><div><h2>器物生命轨迹</h2><p>圆明园文物离散 · 案例框架</p></div><span class="badge pending">待补单件档案</span></div><div class="type-tabs journey-types" role="group" aria-label="筛选转移方式">${['全部','贸易','赠礼','购买','战争掠夺','归还'].map(t=>`<button data-transfer="${t}" aria-pressed="${t===state.transferType}">${t}</button>`).join('')}</div><div class="placeholder"><strong>${state.transferType==='全部'?'尚未选定可追溯的单件文物':h(state.transferType)+' · 尚无已录入档案'}</strong><p>下一步补充每次转移的时间、地点、持有人与来源。</p></div><div class="missing-chain" aria-label="档案字段示意，不是真实流转记录"><div class="chain-slot"><strong>起始状态</strong><span>时间 / 地点 / 持有人</span></div><span class="chain-gap">缺证断点</span><div class="chain-slot"><strong>转移事件</strong><span>方式 / 背景 / 证据</span></div><span class="chain-gap">缺证断点</span><div class="chain-slot"><strong>后续状态</strong><span>地点 / 持有人 / 日期</span></div></div><p class="small muted">上方是字段结构示意，未生成真实节点或流转连接。</p><p class="boundary">战争掠夺与强制转移必须明确标注，不能统一解释为主动交流或文明融合。</p>${mapping('journey')}</section><section class="panel"><h2>流转地图与节点档案</h2><p class="muted" style="margin:12px 0 20px">选中已核实的转移事件后，这里显示相关地点与逐条证据。</p><div class="placeholder"><strong>等待有依据的转移节点</strong><p>仅知道起终点时只表示关联，不补绘中间港口或运输路线。</p></div></section></div><aside class="context-panel"><span class="badge">背景图像</span><h2>历史留下的现场</h2>${photo?`<figure class="background-photo"><img src="${h(photo.image)}" alt="${h(photo.title)}"><figcaption>${h(photo.title)}<br>Main_ID 2211 · ${h(photo.dateLabel)}</figcaption></figure>${button('查看照片记录','object',photo.id)}`:'<p>背景图像尚未加载。</p>'}<p class="boundary">${h(c.boundary)}</p><div class="button-row"><a class="text-link" href="#atlas">检索官方文物数据</a></div></aside></div>`;
}
function renderRecords(){
  const result=$('#record-results');if(!result)return;
  const q=state.query.trim().toLowerCase();
  const filtered=official.filter(x=>!q||[x.title,x.originalTitle,x.mainId,x.accession,x.museum].join(' ').toLowerCase().includes(q));
  const size=12, totalPages=Math.max(1,Math.ceil(filtered.length/size));state.recordPage=Math.min(state.recordPage,totalPages);
  const rows=filtered.slice((state.recordPage-1)*size,state.recordPage*size);
  result.innerHTML=`<p class="muted" style="margin-bottom:18px">${filtered.length.toLocaleString()} 条匹配记录</p>${rows.length?`<div class="record-grid">${rows.map(x=>`<button class="record-card" data-object="${h(x.id)}"><img src="${h(x.thumbnail||x.image)}" alt="" loading="lazy" width="240" height="170"><span class="record-card-copy"><strong>${h(x.title)}</strong><small>Main_ID ${h(x.mainId)} · ${h(x.museum)}</small><small>${h(formatYears(x))}</small></span></button>`).join('')}</div>`:'<div class="placeholder"><strong>未找到匹配记录</strong><p>可尝试 Main_ID 2211 或其他关键词。</p></div>'}<div class="pagination"><span>第 ${state.recordPage} / ${totalPages} 页</span><div>${button('上一页','record-page',state.recordPage-1,state.recordPage===1?'disabled':'')} ${button('下一页','record-page',state.recordPage+1,state.recordPage===totalPages?'disabled':'')}</div></div>`;
}
function render(){
  atlasView?.destroy();atlasView=null;objectDrawer.close();
  state.page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'home';
  document.title=`${pages[state.page]} · 万象同纹`;
  document.body.classList.toggle('atlas-page',state.page==='atlas');
  document.querySelectorAll('[data-page]').forEach(a=>{if(a.dataset.page===state.page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(!cases.length&&state.page!=='atlas'){main.innerHTML=`<div class="error"><h1>案例框架加载失败</h1><p>${h(loadErrors.join('；')||'请检查本地服务与 data/dialogue-cases.json。')}</p><button class="button" data-retry>重新加载</button></div>`;return;}
  main.innerHTML=({home,atlas,encounters,patterns,journeys}[state.page])();
  if(loadErrors.length)main.insertAdjacentHTML('afterbegin',`<div class="boundary" role="status">${h(loadErrors.join('；'))}。${button('重试连接','retry')}</div>`);
  renderRecords();
  if(state.page==='atlas')atlasView=new ImageAtlas($('.atlas-view'),official,openObject,atlasPreferences);
}
function openDialog(title,content){$('#dialog-title').textContent=title;$('#dialog-content').innerHTML=content;if(!$('#detail-dialog').open)$('#detail-dialog').showModal();}
function openObject(id){
  if(!lookup.has(id))return;
  objectDrawer.setSequence(atlasView?.ordered||[...official,...objects]);
  objectDrawer.open(id);
}
function openSources(id){
  const c=caseById(id);if(!c)return;
  openDialog('案例依据',`<h3>${h(c.title)}</h3>${c.sources.length?c.sources.map(s=>`<div class="source-item"><a class="text-link" href="${h(s.url)}" target="_blank" rel="noopener">${h(s.label)}</a><p>${h(s.scope)}</p></div>`).join(''):'<p>具体器物的流转来源待补。</p>'}<p class="boundary">${h(c.boundary)}</p><p class="small muted">完整映射说明可在各图下方展开。</p>`);
}
document.addEventListener('click',event=>{
  const target=event.target.closest('button');if(!target||target.disabled)return;
  if(target.hasAttribute('data-close'))$('#detail-dialog').close();
  else if(target.hasAttribute('data-retry'))init();
  else if(target.hasAttribute('data-atlas-results')){atlasPreferences.filters={query:state.query};atlasPreferences.only=!!state.query;atlasPreferences.selectedId='';atlasPreferences.camera=null;location.hash='atlas';}
  else if(target.dataset.object)openObject(target.dataset.object);
  else if(target.dataset.sources)openSources(target.dataset.sources);
  else if(target.dataset.case){state.caseId=target.dataset.case;state.eventId=currentCase().events[0]?.id;render();}
  else if(target.dataset.event){state.eventId=target.dataset.event;render();document.querySelector(`[data-event="${CSS.escape(state.eventId)}"]`)?.focus({preventScroll:true});}
  else if(target.dataset.feature){const inFusion=target.classList.contains('fusion-feature');state.featureId=target.dataset.feature;render();document.querySelector(`${inFusion?'.fusion-feature':''}[data-feature="${CSS.escape(state.featureId)}"]`)?.focus({preventScroll:true});}
  else if(target.dataset.transfer){state.transferType=target.dataset.transfer;render();}
  else if(target.dataset.recordPage){state.recordPage=Number(target.dataset.recordPage);renderRecords();$('#record-search').focus();}
  else if(target.hasAttribute('data-clear-search')){state.query='';state.recordPage=1;$('#record-search').value='';renderRecords();$('#record-search').focus();}
});
let composing=false;
const search=event=>{if(event.target.id==='record-search'&&!composing){state.query=event.target.value;state.recordPage=1;renderRecords();}};
document.addEventListener('compositionstart',()=>{composing=true;});
document.addEventListener('compositionend',event=>{composing=false;search(event);});
document.addEventListener('input',search);
window.addEventListener('hashchange',()=>{render();main.focus();window.scrollTo(0,0);});
$('#detail-dialog').addEventListener('click',event=>{if(event.target===$('#detail-dialog')){const rect=event.target.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)event.target.close();}});
async function init(){
  main.innerHTML='<p class="loading" role="status">正在连接文物数据…</p>';loadErrors=[];
  const files=['data/dialogue-cases.json','data/collection.json','data/official-collection.json'];
  const results=await Promise.allSettled(files.map(async url=>{const response=await fetch(url);if(!response.ok)throw Error(response.status);return response.json();}));
  cases=results[0].status==='fulfilled'?results[0].value.cases:[];
  objects=results[1].status==='fulfilled'?results[1].value:[];
  official=results[2].status==='fulfilled'?results[2].value:[];
  if(results[1].status==='rejected')loadErrors.push('补充研究器物加载失败');
  if(results[2].status==='rejected')loadErrors.push('官方文物数据加载失败');
  lookup.clear();[...objects,...official].forEach(x=>lookup.set(x.id,x));
  try{validateCases(cases,results.slice(1).every(r=>r.status==='fulfilled')?[...objects,...official]:null);}
  catch(error){cases=[];loadErrors.push(error.message);}
  render();
}
init();

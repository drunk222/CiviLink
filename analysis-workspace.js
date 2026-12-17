import {patternsPageMarkup,PatternExperience} from './patterns-page.js';
import {voyageMarkup,voyageLinks,CeramicVoyage} from './ceramic-voyage.js';
import {escapeHTML as h,formatYears,csv} from './lib.js';
import {MATERIALS,MUSEUMS,SHORT,TAGS,dateKnown} from './viz-lib.js';
import {analysisDefaults,filterAnalysis,ANALYSIS_DOMAIN} from './analysis-model.js';
import {REGION_ANCHORS,RELATION_LABELS,aggregateRelations,projectWorld,landPath} from './geo-model.js';
import {worldMap,relationFlow,matrixSVG,histogram,TimeWeave,regionLabel,labelCentury} from './analysis-charts.js';

const option=(value,label,selected)=>`<option value="${h(value)}" ${String(value)===String(selected)?'selected':''}>${h(label)}</option>`;
export function sharedFiltersMarkup(items,filters,index){
  const active=Object.entries(filters).filter(([k,v])=>v!==null&&v!==''&&!(k==='dates'&&v==='all'));
  const labels={query:'搜索',material:'材料',museum:'机构',motif:'纹样',place:'地区',collection:'馆藏所在地',relation:'联系',from:'起年',to:'止年',century:'年代箱',dates:'年代状态',ids:'相关记录'};
  const valueLabel=(key,value)=>['place','collection'].includes(key)?regionLabel(value):key==='museum'?SHORT[value]||value:key==='relation'?`${RELATION_LABELS[String(value).split('|')[0]]}：${regionLabel(String(value).split('|')[1])} → ${regionLabel(String(value).split('|')[2])}`:key==='ids'?`${value.length}条`:key==='century'?labelCentury(value):key==='dates'?value==='unknown'?'未提供/待核':'年代已知':String(value);
  return `<section class="shared-filters" aria-label="跨视图统一筛选"><form data-global-search class="global-search"><label class="sr-only" for="global-query">搜索全部文物</label><input id="global-query" name="query" type="search" placeholder="搜索文物、Main_ID、地点或描述" value="${h(filters.query)}"><button class="button secondary" type="submit">搜索</button></form><label>材料<select data-shared-filter="material">${option('','全部材料',filters.material)}${MATERIALS.map(x=>option(x,x,filters.material)).join('')}</select></label><label>纹样<select data-shared-filter="motif">${option('','全部纹样',filters.motif)}${[...TAGS,'未识别纹样'].map(x=>option(x,x,filters.motif)).join('')}</select></label><label>机构<select data-shared-filter="museum">${option('','全部机构',filters.museum)}${MUSEUMS.map(x=>option(x,SHORT[x]||x,filters.museum)).join('')}</select></label><label>年代<select data-shared-filter="dates">${[['all','全部记录'],['known','有年代'],['unknown','未提供/待核']].map(([v,l])=>option(v,l,filters.dates)).join('')}</select></label><button class="filter-reset" data-reset-filters>重置</button><div class="shared-chips">${active.length?active.map(([k,v])=>`<button data-clear-filter="${k}" aria-label="移除${labels[k]}条件">${labels[k]}：${h(valueLabel(k,v))}<span>×</span></button>`).join(''):'<span>选择图中的地区、纹样或时段，全部视图会沿用这些条件。</span>'}</div></section>`;
}
export function rangeControls(filters){
  return `<div class="range-controls"><div class="range-presets" role="group" aria-label="年代快捷范围"><button data-time-range="all">全历史</button><button data-time-range="1000,2050">近千年</button><button data-time-range="1500,1899">16—19世纪</button></div><form data-year-form><label>起年<input name="from" type="number" min="-3500" max="2050" placeholder="-3500" value="${filters.from??''}"></label><span>—</span><label>止年<input name="to" type="number" min="-3500" max="2050" placeholder="2050" value="${filters.to??''}"></label><button type="submit">应用年代</button></form><span class="chart-note">在点图或年代条上拖动选择区间。</span></div>`;
}
export function resultStrip(items,page=1){
  const size=16,total=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,total);const rows=items.slice((page-1)*size,page*size);
  return `<section class="analysis-results panel"><div class="section-label"><div><h2>回到文物</h2><p>${items.length.toLocaleString()}条匹配记录 · 图像、详情与来源</p></div><div class="button-row" style="margin:0"><button class="button" data-open-atlas>在图卷中展开</button><button class="button secondary" data-export-records>导出CSV</button></div></div>${rows.length?`<div class="image-results-grid">${rows.map(x=>`<article><button class="image-result" data-object="${h(x.id)}"><img src="${h(x.thumbnail||x.image)}" alt="${h(x.title)}" loading="lazy"><strong>${h(x.title)}</strong><span>${h(formatYears(x))}</span></button><button class="compare-shortcut" data-compare-object="${h(x.id)}" aria-label="将${h(x.title)}加入比较">＋ 比较</button></article>`).join('')}</div>`:'<div class="placeholder"><strong>没有匹配记录</strong><button class="button secondary" data-reset-filters>清除条件</button></div>'}<div class="pagination"><span>第${page} / ${total}页</span><div><button class="button secondary" data-result-page="${page-1}" ${page<=1?'disabled':''}>上一页</button><button class="button secondary" data-result-page="${page+1}" ${page>=total?'disabled':''}>下一页</button></div></div></section>`;
}

function archiveMap(archive,history,land,activeEvent){
  const ids=[...new Set(archive.events.flatMap(e=>[e.placeId,e.from,e.to]).filter(Boolean))],places=ids.map(id=>history.places.find(p=>p.id===id)).filter(Boolean);
  const focus=archive.events.find(e=>e.id===activeEvent),highlight=new Set([focus?.placeId,focus?.from,focus?.to]);
  const routes=archive.events.filter(e=>e.from&&e.to).map(e=>{const a=history.places.find(p=>p.id===e.from),b=history.places.find(p=>p.id===e.to);if(!a||!b)return '';const p=projectWorld(a.lon,a.lat),q=projectWorld(b.lon,b.lat);return `<path d="M${p.x} ${p.y}Q${(p.x+q.x)/2} ${Math.min(p.y,q.y)-55} ${q.x} ${q.y}" class="archive-map-link"/>`;}).join('');
  return `<div class="archive-location-map"><svg viewBox="0 0 1000 480" role="img" aria-label="档案明确记载的地点，未知阶段不绘制路线"><rect width="1000" height="480" fill="#eaf0ed"/><path d="${land?landPath(land):''}" fill="#c9d8cc" stroke="#a1b5a9" stroke-width=".5"/>${routes}${places.map((p,i)=>{const point=projectWorld(p.lon,p.lat),labelY=point.y+24+i*18;return `<g><circle cx="${point.x}" cy="${point.y}" r="${highlight.has(p.id)?7:5}" fill="${highlight.has(p.id)?'#a24d37':'#2b6974'}"/><path d="M${point.x} ${point.y+5}V${labelY-5}" stroke="#547a7c"/><text x="${point.x+10}" y="${labelY}" fill="#214c54" font-size="14">${h(p.label)}</text></g>`;}).join('')}</svg></div><p class="chart-note">仅显示来源明确的地点；没有确切起终点的事件不连成运输路线。</p>`;
}
function archiveFits(archive,objects,filters,index){
  const object=objects.get(archive.objectId);if(!object)return false;
  const other={...filters,from:null,to:null,century:null,dates:'all'};
  if(!filterAnalysis([object],other,index).length)return false;
  const hasRange=filters.from!==null||filters.to!==null;
  if(hasRange&&!archive.events.some(e=>Number.isFinite(e.start)&&e.start<=(filters.to??2050)&&e.end>=(filters.from??-3500)))return false;
  if(filters.century!==null&&!archive.events.some(e=>Number.isFinite(e.start)&&Math.floor((e.start+e.end)/2/100)*100===filters.century))return false;
  if(filters.dates==='unknown'&&!archive.events.some(e=>e.start===null))return false;
  return true;
}

export class AnalysisWorkspace{
  constructor(root,config){
    Object.assign(this,config);this.root=root;this.filtered=filterAnalysis(this.items,this.filters,this.geo);this.abort=new AbortController();
    this.views.resultPage??=1;this.views.geoLayer??='design';this.views.flowType??='design';this.views.matrixAxis??='museum';this.views.matrixMode??='count';this.views.timeGroup??='material';this.views.archiveId??=this.history.archives[0]?.id;
    this.root.innerHTML=this.markup();this.tooltip=document.createElement('div');this.tooltip.className='analysis-tooltip';this.tooltip.hidden=true;this.root.append(this.tooltip);
    const on=(el,event,fn,opts={})=>el.addEventListener(event,fn,{...opts,signal:this.abort.signal});
    on(root,'pointermove',e=>{const target=e.target.closest('[data-tip]');if(target)this.showTip(target.dataset.tip,e.clientX,e.clientY);else if(!e.target.matches('.time-weave'))this.tooltip.hidden=true;});
    on(root,'focusin',e=>{const target=e.target.closest('[data-tip]');if(target){const r=target.getBoundingClientRect();this.showTip(target.dataset.tip,r.left+r.width/2,r.top+r.height);}});
    on(root,'pointerleave',()=>this.tooltip.hidden=true);
    on(root,'keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role="button"]')){e.preventDefault();this.action(e.target);}});
    const canvas=root.querySelector('.time-weave');
    if(canvas)this.weave=new TimeWeave(canvas,this.filtered,{group:this.views.timeGroup,interval:!!this.views.timeInterval,focus:!!this.views.timeFocus,events:this.page==='journeys'&&this.views.contextEvents!==false?this.history.events:[],onContextEvent:id=>this.onView({contextEvent:id}),onContextHover:(event,p)=>{const r=canvas.getBoundingClientRect();this.showTip(`${event.periodLabel} · ${event.label}（独立背景事件）`,r.left+p.x,r.top+p.y);},onRange:(from,to)=>this.onFilters({from,to,century:null,dates:'all'},{fromBrush:true}),onOpen:this.onObject,onSelect:(item,p)=>{if(!item){this.tooltip.hidden=true;return;}const r=canvas.getBoundingClientRect();this.showTip(`${item.title} · ${formatYears(item)} · ${item.museum}`,r.left+p.x,r.top+p.y);}});
    this.bindMap(on);this.bindHistogram(on);
    if(this.page==='patterns')this.patternExperience=new PatternExperience(root,{views:this.views});
    if(this.page==='journeys'){
      const {found,decoration,design}=voyageLinks(this.items,this.geo);
      const voyageRoot=root.querySelector('.ceramic-voyage');
      if(voyageRoot)this.voyage=new CeramicVoyage(voyageRoot,{views:this.views,links:{found,decoration,design},onOpenArchive:id=>{this.onView({archiveId:id,archiveEvent:null});requestAnimationFrame(()=>this.root.querySelector('.archive-panel')?.scrollIntoView({behavior:'smooth',block:'start'}));}});
    }
  }
  get heading(){return {encounters:['地理交汇','哪些地方共同参与了器物的形成？从设计、制作与装饰的地点出发，观察地区之间的联系与各自承担的角色。'],patterns:['纹样共生','相似的纹样，如何在不同地方被重新表达？比较器物的纹样、形制与工艺，结合图像与文字证据，观察保留、改造与组合。'],journeys:['历史流动','一件文物如何从制作之初走到今天？沿着有依据的事件记录，追溯它的经历，理解历史如何改变器物的去向。']}[this.page];}
  markup(){
    if(this.page==='patterns')return patternsPageMarkup(this);
    const [title,desc]=this.heading;
    return `<div class="page-heading"><div><p class="workbench-eyebrow">CIVILIZATION IN DIALOGUE</p><h1>${title}</h1><p>${desc}</p></div><span class="workbench-count"><strong>${this.filtered.length.toLocaleString()}</strong> / ${this.items.length.toLocaleString()} 条记录</span></div>${this.page==='journeys'?voyageMarkup(this):''}${sharedFiltersMarkup(this.items,this.filters,this.geo)}${this.page==='encounters'?this.geography():this.historyPage()}${resultStrip(this.filtered,this.views.resultPage)}`;
  }
  geography(){
    const layer=this.views.geoLayer,type=['design','decoration','found'].includes(layer)?layer:this.views.flowType,links=aggregateRelations(this.filtered,this.geo,type),coverage=this.filtered.filter(x=>this.geo.byId.get(x.id)?.refs.length).length;
    const eligibleArchives=this.history.archives.filter(a=>archiveFits(a,this.objects,this.filters,this.geo));
    const chosenArchive=eligibleArchives.find(a=>a.id===this.views.archiveId)||eligibleArchives[0];
    const mapHTML=layer==='archives'?(chosenArchive?archiveMap(chosenArchive,this.history,this.land,this.views.archiveEvent):'<div class="placeholder">当前筛选没有匹配档案。<button data-reset-filters>清除条件</button></div>'):worldMap(this.filtered,this.geo,this.land,this.views,this.filters);
    return `<div class="geography-layout"><section class="panel geo-main-panel"><div class="section-label"><div><h2>文明交汇地图</h2><p>地区角色、规模与联系</p></div><label class="view-select">图层<select data-view="geoLayer">${[['distribution','地区分布'],['design','设计与制作'],['decoration','制作与装饰'],['found','制作与发现'],['collection','馆藏所在地'],['archives','档案已知地点']].map(([v,l])=>option(v,l,layer)).join('')}</select></label></div>${layer==='distribution'?`<div class="map-role-controls"><label>地点角色<select data-view="geoRole">${[['all','全部角色'],['production','制作'],['design','设计'],['decoration','装饰加工'],['found','发现/出土'],['origin','地点原文']].map(([v,l])=>option(v,l,this.views.geoRole||'all')).join('')}</select></label><label>聚合层级<select data-view="geoPrecision">${[['country','国家 / 区域'],['locality','地方（缺失时保留国家）']].map(([v,l])=>option(v,l,this.views.geoPrecision||'country')).join('')}</select></label><label><input type="checkbox" data-view-check="geoUncertain" ${this.views.geoUncertain!==false?'checked':''}>含候选地点</label></div>`:''}${mapHTML}</section><aside class="panel geo-insights"><span class="eyebrow">${h(RELATION_LABELS[type])}</span><h2>沿一组联系探索</h2><p class="muted">点击后，时间、纹样与图卷沿用同一组记录。</p><div class="relation-ranking">${links.slice(0,this.views.expandRelations?links.length:8).map(l=>`<button data-relation="${h(l.key)}" aria-pressed="${this.filters.relation===l.key}"><span>${regionLabel(l.from)}<b>→</b>${regionLabel(l.to)}</span><strong>${l.count}</strong><i style="width:${Math.max(4,l.count/(links[0]?.count||1)*100)}%"></i></button>`).join('')||'<p class="muted">当前条件没有该类关系。</p>'}</div>${links.length>8?`<button class="text-button" data-expand-relations>${this.views.expandRelations?'收起':'查看全部'+links.length+'组'}</button>`:''}<div class="coverage-note"><strong>${coverage.toLocaleString()}</strong> 条可解析地区<br><span>${this.filtered.length-coverage}条地点缺失或暂未解析</span></div><p class="chart-note">多地点、多个制作国可能是产地备选；这些记录不自动生成流转连线。</p>${layer==='archives'?'<a class="text-link" href="#journeys">打开完整历史档案</a>':''}</aside></div>
      <section class="panel temporal-strip"><div class="section-label"><div><h2>在时间中选择</h2><p>拖动年代条刷选，或点击世纪箱。</p></div></div>${histogram(filterAnalysis(this.items,this.filters,this.geo,['from','to','century','dates']),this.filters)}${rangeControls(this.filters)}</section>
      <section class="panel"><div class="section-label"><div><h2>地区 · 角色 · 材料</h2><p>同一批记录，怎样构成共同参与的网络？</p></div><label class="view-select">联系<select data-view="flowType">${Object.entries(RELATION_LABELS).map(([v,l])=>option(v,l,this.views.flowType)).join('')}</select></label></div>${relationFlow(this.filtered,this.geo,this.views.flowType)}</section>
      <details class="mapping"><summary>数据映射与解释依据</summary><p>地图以Natural Earth大陆轮廓为底，地区点为示意中心。点面积、线宽来自支撑记录数。角色来自原始地点字段；制作—发现表示地点对应，不证明运输路线。馆藏所在地单独展示。部分记录有多个地点，地区计数不能直接相加作为文物总数。</p><a class="text-link" href="data/geo-audit.json" target="_blank" rel="noopener">地点关系解析审计</a></details>`;
  }
  weavePanel(title='历史时间织图'){
    const unknown=this.filtered.filter(x=>!dateKnown(x)).length;
    return `<section class="panel weave-panel"><div class="section-label"><div><h2>${title}</h2><p>每点一条记录 · 拖动选择时段 · 点击点查看文物</p></div><div class="chart-settings"><label>分带<select data-view="timeGroup">${[['material','材料'],['museum','机构']].map(([v,l])=>option(v,l,this.views.timeGroup)).join('')}</select></label><label><input type="checkbox" data-view-check="timeInterval" ${this.views.timeInterval?'checked':''}>年代区间</label><label><input type="checkbox" data-view-check="timeFocus" ${this.views.timeFocus?'checked':''}>聚焦当前记录</label>${this.page==='journeys'?`<label><input type="checkbox" data-view-check="contextEvents" ${this.views.contextEvents!==false?'checked':''}>背景事件</label>`:''}</div></div><div class="weave-shell"><canvas class="time-weave" tabindex="0" role="img" aria-label="文物年代与材料或机构分带点图，拖动刷选，方向键选择，回车打开详情。"></canvas></div><div class="chart-foot"><span>${this.filtered.length-unknown}条有年代 · ${unknown}条未提供或待核${this.page==='journeys'&&this.views.contextEvents!==false?' · 虚线为独立背景事件':''}</span><button class="text-button" data-unknown-dates>${this.filters.dates==='unknown'?'查看全部年代状态':'查看未提供/待核记录'}</button></div>${rangeControls(this.filters)}<details class="mapping"><summary>年代的映射方式</summary><p>点位置取原始年代区间中点；区间模式展示起止范围。点的纵向错位只用于排布。同一条记录只计一次，记录密度不表示历史生产量或交流强度。</p></details></section>`;
  }
  historyPage(){
    const events=this.history.events,archives=this.history.archives.filter(a=>archiveFits(a,this.objects,this.filters,this.geo));
    const current=archives.find(a=>a.id===this.views.archiveId)||archives[0];
    return `${this.weavePanel()}<section class="panel history-context"><div class="section-label"><div><h2>历史事件与交流背景</h2><p>事件与馆藏样本分别记录，有明确关联才筛选相关文物。</p></div></div>${this.historyTimeline(events)}${this.views.contextEvent?this.eventReadout(events.find(e=>e.id===this.views.contextEvent)):''}</section><section class="panel archive-panel"><div class="section-label"><div><h2>器物生命轨迹</h2><p>${archives.length}件匹配档案 / 已录入${this.history.archives.length}件 · 独立研究档案，不代表全库流转规模</p></div><label class="view-select">事件方式<select data-view="transferType">${['全部','制作','跨地加工','贸易','购买','赠礼','战争掠夺','归还','收藏','展出','缺证阶段'].map(v=>option(v,v,this.views.transferType||'全部')).join('')}</select></label></div>${archives.length?`<div class="archive-tabs">${archives.map(a=>`<button data-archive="${a.id}" aria-pressed="${current.id===a.id}">${h(this.objects.get(a.objectId)?.title||a.title)}</button>`).join('')}</div>${this.archiveDetail(current)}`:'<div class="placeholder"><strong>当前筛选下没有档案</strong><p>可清除条件，查看全部已录入档案。</p><button class="button secondary" data-reset-filters>清除条件</button></div>'}</section>`;
  }
  sourceLink(source){
    if(!source)return '';
    const m=/^data\/records\/(cv-\d+)\.json$/.exec(source.url||'');
    const localId=m?m[1]:(this.objects.has(source.id)?source.id:null);
    return localId?`<button class="text-link" data-object="${localId}">${h(source.label)} ↗</button>`:`<a class="text-link" href="${h(source.url)}" target="_blank" rel="noopener">${h(source.label)} ↗</a>`;
  }
  historyTimeline(events){
    const dated=events.filter(e=>Number.isFinite(e.start)&&Number.isFinite(e.end));
    if(!dated.length)return '<div class="placeholder">暂无已录入的历史事件。</div>';
    const lo=Math.min(...dated.map(e=>e.start)),hi=Math.max(...dated.map(e=>e.end)),span=Math.max(1,hi-lo);
    const cls={艺术交流:'art',贸易背景:'trade',战争背景:'war',返还与展示:'return',战争掠夺:'war'};
    const ordered=[...events].sort((a,b)=>(a.start??0)-(b.start??0));
    const pct=e=>e.start===null?8:8+(e.start-lo)/span*84;
    const spine=ordered.map(e=>`<i class="history-spine-dot ${cls[e.type]||'art'}" style="left:${pct(e).toFixed(2)}%" title="${h(e.periodLabel)}"></i>`).join('');
    const cards=ordered.map(e=>`<button class="history-event-card ${cls[e.type]||'art'}" data-history-event="${e.id}" aria-pressed="${this.views.contextEvent===e.id}"><span class="history-card-top"><i></i>${h(e.type)}</span><span class="history-card-year">${h(e.periodLabel)}</span><strong>${h(e.label)}</strong><small>${e.objectIds.length?`${e.objectIds.length}条相关官方记录`:'独立背景事件'}</small></button>`).join('');
    return `<div class="history-timeline"><div class="history-spine" aria-hidden="true"><span class="history-spine-year start">${lo}</span><span class="history-spine-year end">${hi}</span><span class="history-spine-axis"></span>${spine}</div><div class="history-event-cards">${cards}</div></div>`;
  }
  eventReadout(event){
    if(!event)return '';const source=this.history.sources.find(s=>s.id===event.sourceId);
    return `<div class="event-evidence"><strong>${event.periodLabel} · ${event.type}</strong><p>${h(event.note)}</p><div class="button-row">${event.objectIds.length?`<button class="button secondary" data-event-records="${event.id}">查看${event.objectIds.length}条相关记录</button>`:''}${this.sourceLink(source)}</div></div>`;
  }
  archiveDetail(archive){
    const type=this.views.transferType||'全部',highlight=archive.events.filter(e=>type==='全部'||e.type===type),event=archive.events.find(e=>e.id===this.views.archiveEvent)||highlight[0],item=this.objects.get(archive.objectId),source=event&&this.history.sources.find(s=>s.id===event.sourceId),background=archive.backgroundObjectId&&this.objects.get(archive.backgroundObjectId);
    return `<h3 class="archive-title">${h(archive.title)}</h3><p class="chart-note">按档案顺序排布，节点间距不表示时间。${highlight.length}个阶段符合“${h(type)}”。</p><div class="life-scroll"><div class="life-chain">${archive.events.map((e,i)=>`${i?`<span class="life-connector ${e.start===null||archive.events[i-1].start===null?'gap':''}" aria-hidden="true"></span>`:''}<button data-archive-event="${e.id}" class="life-event ${e.type==='战争掠夺'?'war':''} ${e.start===null?'unknown':''} ${highlight.includes(e)?'matches':'dim'} ${event?.id===e.id?'active':''}"><span>${h(e.periodLabel)}</span><strong>${h(e.label)}</strong><small>${e.type}</small></button>`).join('')}</div></div><div class="archive-workspace"><div>${archiveMap(archive,this.history,this.land,event?.id)}${background?`<figure class="archive-background"><img src="${h(background.image||background.thumbnail)}" alt="${h(background.title)}（历史现场背景照片）"><figcaption>历史现场背景照片 · Main_ID ${h(background.mainId)} · ${h(background.title)}，用于观看器物原址，并非器物本身图像</figcaption></figure>`:''}</div><aside class="event-evidence">${event?`<span class="badge ${event.type==='战争掠夺'?'war':''}">${event.type}</span><h3>${h(event.label)}</h3><p>${h(event.note)}</p>${this.sourceLink(source)}`:'<h3>暂无该方式的已录入事件</h3><p>保留全部轨迹背景，切换方式可继续查看。</p>'}<div class="button-row"><button class="button secondary" data-object="${item.id}">打开文物完整档案</button></div></aside></div>`;
  }
  action(target){
    if(performance.now()<(this.ignoreClickUntil||0))return true;
    const d=target.dataset;
    if(d.ring!==undefined||d.patternPart!==undefined||d.lineageMotif)return true;
    if(d.relation){this.onFilters({relation:this.filters.relation===d.relation?'':d.relation,...(d.flowMaterial?{material:d.flowMaterial}:{})});return true;}
    if(d.collection){this.onFilters({collection:this.filters.collection===d.collection?'':d.collection});return true;}
    if(d.place){this.onFilters({place:this.filters.place===d.place?'':d.place});return true;}
    if(d.material){this.onFilters({material:this.filters.material===d.material?'':d.material});return true;}
    if(d.matrixCell){const [motif,column]=JSON.parse(d.matrixCell),key=this.views.matrixAxis==='museum'?'museum':this.views.matrixAxis==='century'?'century':this.views.matrixAxis==='material'?'material':'place',same=this.filters.motif===motif&&this.filters[key]===column;this.onFilters({motif:same?'':motif,[key]:same?(key==='century'?null:''):column});return true;}
    if(d.century!==undefined){this.onFilters({century:this.filters.century===Number(d.century)?null:Number(d.century)});return true;}
    if(d.timeRange){const range=d.timeRange==='all'?[null,null]:d.timeRange.split(',').map(Number);this.onFilters({from:range[0],to:range[1],century:null,dates:'all'});return true;}
    if(target.hasAttribute('data-unknown-dates')){this.onFilters({dates:this.filters.dates==='unknown'?'all':'unknown',from:null,to:null,century:null});return true;}
    if(d.mapZoom){this.mapZoom(d.mapZoom);return true;}
    if(target.hasAttribute('data-expand-relations')){this.onView({expandRelations:!this.views.expandRelations});return true;}
    if(d.historyEvent){this.onView({contextEvent:this.views.contextEvent===d.historyEvent?null:d.historyEvent});return true;}
    if(d.eventRecords){const e=this.history.events.find(x=>x.id===d.eventRecords);this.onFilters({ids:e.objectIds,from:null,to:null,century:null,query:''});return true;}
    if(d.archive){this.onView({archiveId:d.archive,archiveEvent:null});return true;}
    if(d.archiveEvent){this.onView({archiveEvent:d.archiveEvent});return true;}
    if(d.resultPage){this.onView({resultPage:Number(d.resultPage)},true);return true;}
    if(target.hasAttribute('data-open-atlas')){this.onAtlas();return true;}
    if(target.hasAttribute('data-export-records')){const blob=new Blob([csv(this.filtered)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='civilink-selected-records.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;}
    return false;
  }
  showTip(text,x,y){this.tooltip.textContent=text;this.tooltip.hidden=false;this.tooltip.style.left=Math.max(10,Math.min(innerWidth-340,x+12))+'px';this.tooltip.style.top=Math.max(10,Math.min(innerHeight-95,y+12))+'px';}
  bindMap(on){
    const svg=this.root.querySelector('[data-worldmap]');if(!svg)return;
    const update=()=>{const z=this.views.mapZoom||1,p=this.views.mapPan||{x:0,y:0};svg.querySelector('[data-map-world]').setAttribute('transform',`translate(${500+p.x} ${240+p.y}) scale(${z}) translate(-500 -240)`);};
    on(svg,'pointerdown',e=>{if(e.button!==0||e.target.closest('[role="button"]'))return;this.mapDrag={x:e.clientX,y:e.clientY,pan:{...(this.views.mapPan||{x:0,y:0})}};svg.setPointerCapture(e.pointerId);});
    on(svg,'pointermove',e=>{if(!this.mapDrag)return;const r=svg.getBoundingClientRect(),d=this.mapDrag;this.views.mapPan={x:d.pan.x+(e.clientX-d.x)/r.width*1000,y:d.pan.y+(e.clientY-d.y)/r.height*480};this.boundMap();update();});
    on(svg,'pointerup',()=>this.mapDrag=null);on(svg,'pointercancel',()=>this.mapDrag=null);
    on(svg,'wheel',e=>{e.preventDefault();this.mapZoom(e.deltaY<0?'in':'out');},{passive:false});
  }
  boundMap(){const z=this.views.mapZoom||1,p=this.views.mapPan||{x:0,y:0};this.views.mapPan={x:Math.max(-500*(z-1),Math.min(500*(z-1),p.x)),y:Math.max(-240*(z-1),Math.min(240*(z-1),p.y))};}
  mapZoom(direction){this.views.mapZoom=direction==='reset'?1:Math.max(1,Math.min(5,(this.views.mapZoom||1)*(direction==='in'?1.4:1/1.4)));if(direction==='reset')this.views.mapPan={x:0,y:0};this.boundMap();const z=this.views.mapZoom,p=this.views.mapPan,g=this.root.querySelector('[data-map-world]');g?.setAttribute('transform',`translate(${500+p.x} ${240+p.y}) scale(${z}) translate(-500 -240)`);}
  bindHistogram(on){
    for(const svg of this.root.querySelectorAll('.time-histogram')){
      const xInPlot=(x,box)=>Math.max(12,Math.min(988,(x-box.left)/box.width*1000));
      const clear=()=>{this.histBrush?.overlay.remove();this.histBrush=null;};
      on(svg,'pointerdown',e=>{if(e.button!==0)return;const box=svg.getBoundingClientRect();if(!box.width)return;const overlay=document.createElementNS('http://www.w3.org/2000/svg','rect');overlay.setAttribute('fill','#235d7724');overlay.setAttribute('stroke','#235d77');overlay.setAttribute('pointer-events','none');overlay.setAttribute('y','1');overlay.setAttribute('height','59');overlay.setAttribute('width','0');svg.append(overlay);this.histBrush={start:e.clientX,box,overlay};svg.setPointerCapture(e.pointerId);});
      on(svg,'pointermove',e=>{const b=this.histBrush;if(!b)return;const start=xInPlot(b.start,b.box),end=xInPlot(e.clientX,b.box);b.overlay.setAttribute('x',Math.min(start,end));b.overlay.setAttribute('width',Math.abs(end-start));});
      on(svg,'pointerup',e=>{const b=this.histBrush;clear();if(!b||Math.abs(e.clientX-b.start)<8)return;this.ignoreClickUntil=performance.now()+400;const year=x=>ANALYSIS_DOMAIN[0]+(xInPlot(x,b.box)-12)/976*(ANALYSIS_DOMAIN[1]-ANALYSIS_DOMAIN[0]);this.onFilters({from:Math.floor(year(Math.min(e.clientX,b.start))),to:Math.ceil(year(Math.max(e.clientX,b.start))),century:null,dates:'all'},{fromBrush:true});});
      on(svg,'pointercancel',clear);
    }
  }
  destroy(){this.patternExperience?.destroy();this.voyage?.destroy();this.abort.abort();this.weave?.destroy();this.tooltip?.remove();}
}

import {mountSpectrum} from './ceramic-spectrum.js';
import {fan,fanSector,MotifWheel,workshops} from './ceramic-graphics.js';
import {CraftStudy} from './craft-study.js';
import {forms,parts,range,formEra,eras,eraYears,distance,quantile,metricSummary} from './form-model.js';
import {metricNames,formDescription,readingText} from './form-reading.js';
import {measureTitles,measureUnits,measureValue,compareMeasurement,dimensionMarkup} from './form-measurements.js';
import data from './ceramic-data.js';
import {escapeHTML as esc} from './lib.js';
const blue='#20597b',rust='#aa5637';
const pct=v=>Math.round(v)+'%';
const metrics=metricNames;
const year=p=>p.x.originalDate.split(/_x000D_|[\r\n]/)[0].replace(/\(made\)/ig,'');
const button=(cmd,label,on=false)=>`<button data-f="${cmd}" aria-pressed="${on}">${label}</button>`;
const shape=(w,l=0,h=100)=>'M'+w.slice(l,h+1).map((v,i)=>v.toFixed(2)+','+(i+l)).join('L')+'L'+w.slice(l,h+1).reverse().map((v,i)=>(-v).toFixed(2)+','+(h-i)).join('L')+'Z';
function vessel(p,color,k,mode='线',key='',drawDimensions=false){
 const d=shape(p.w),id='v'+key+p.id,scale=100/p.height;
 return `<svg viewBox="${drawDimensions?'-64 -9 128 116':'-54 -4 108 109'}" aria-hidden="true">
 ${mode==='实物'?`<clipPath id="${id}"><path d="${d}"/></clipPath><image clip-path="url(#${id})" href="${p.x.image}" x="${-50*scale}" y="${-p.top*scale}" width="${100*scale}" height="${120*scale}"/>`:''}
 <path d="${d}" stroke="${color}" stroke-width=".55" fill="${color}" fill-opacity="${mode==='剪影' ? .85:mode==='实物'?0:.08}"/>
 ${k?`<path d="${shape(p.w,...range(p,k))}" fill="${color}" fill-opacity=".4" stroke="${color}" stroke-width=".6"/>`:''}
 ${drawDimensions?dimensionMarkup(p,k):''}
 </svg>`
}
const describe=formDescription;
const cases=[
 ['同纹异器','莲花从瓶腹延伸到碗壁','瓶上的花朵占据腹部最宽的一段，碗上的枝叶横向连缀。沿着器壁转一圈，花与叶各占多大位置？',
 [22771,'莲花纹瓶','中国',50,54,29,78],[14600,'青花莲纹碗','景德镇',48,57,42,70]],
 ['同形异纹','都是长颈，花枝从哪里开始？','左瓶将叶片和花枝分成几层，右瓶有大片素白的瓶颈。看装饰与肩部转折相接的位置。',
 [9305,'长颈瓶','中国',50,59,43,78],[11735,'长颈瓶','中国',50,62,46,82]],
 ['跨地域对读','一枝花与一面花','景德镇的花叶沿着瓶腹展开，德比的枝叶向上生长。观察花朵周围的空白，以及纹饰到口沿的距离。',
 [28433,'花卉纹瓶','景德镇',50,60,47,74],[115104,'花卉纹筒形瓶','英国 · 德比',43,48,20,83]],
 ['同形异纹','两件盘子的中心与边缘','青花盘从盘心到口沿层层分区，彩绘盘的花枝越过中心向四周舒展。沿盘沿移动放大镜，比较边饰。',
 [37020,'青花盘','景德镇',50,27,15,84],[58988,'花卉纹盘','景德镇',54,42,16,87]]
];
export class FormStudy{
 constructor(el,rows){
  this.el=el;this.rows=rows;this.by=new Map(rows.map(x=>[+x.mainId,x]));
  this.all=forms.filter(p=>this.by.has(p.id)).map(p=>{const x=this.by.get(p.id);return {...p,x,group:formEra(x),cm:data[p.id][1]}});
  this.find=id=>this.all.find(p=>p.id===+id);
  this.wheel=new MotifWheel(rows);this.workshop=0;this.view=0;
  this.craft=new CraftStudy(rows);
  Object.assign(this,{tab:1,k:0,pairK:0,a:this.find(5434),b:this.find(7915),pos:50,groups:[],story:0,real:false,scale:2.5,comparing:false,sampleSide:'a'});
  this.selectRepresentatives();
  el.addEventListener('error',e=>{
   const img=e.target;if(!img.matches?.('[data-catalogue]'))return;
   if(!img.dataset.retried){img.dataset.retried='true';img.src=img.dataset.remote;return}
   img.hidden=true;img.nextElementSibling.hidden=false;
  },true);
  el.onclick=e=>{const b=e.target.closest('[data-f]');if(b)this.act(...b.dataset.f.split(':'))};
  el.onchange=e=>{const t=e.target;if(t.matches('select'))this.act(t.name,t.value)};
  el.oninput=e=>{const t=e.target;if(t.name==='line')this.measure(+t.value);if(t.name==='zoom'){this.scale=+t.value;this.zoom()}};
  el.onpointermove=e=>{
   const study=e.target.closest('.mw-study');
   if(study){
    const r=study.querySelector('img').getBoundingClientRect();

    study.querySelector('.mw-crop img').style.transformOrigin=Math.min(100,Math.max(0,(e.clientX-r.left)/r.width*100))+'% '+Math.min(100,Math.max(0,(e.clientY-r.top)/r.height*100))+'%';
   }
   if(this.drag){this.brush(e);return}
   const box=e.target.closest('[data-scan],.fs-original');
   if(!box||e.pointerType==='touch'&&!e.buttons)return;
   const r=box.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
   if(box.dataset.scan!==undefined){if(!this.locked)this.measure(Math.round(box.classList.contains('fs-pot')?116*v-9:109*v-4))}
   else this.lens(box,u*100,v*100);
  };
  el.onpointerup=el.onpointercancel=()=>{this.drag=null};
  el.onpointerdown=e=>{
   if(e.target.closest('.fs-analysis .fs-map')&&!e.target.closest('circle')){
    const map=e.target.closest('svg');map.setPointerCapture(e.pointerId);
    this.drag={map,origin:new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse())};
    return
   }
   const box=e.target.closest('.fs-original');if(box){const r=box.getBoundingClientRect();this.lens(box,100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)}};
  this.el.onkeydown=e=>{
   if(e.target.matches('svg [data-f],svg [data-object]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
   if(e.target.matches('.fs-original')&&e.key.startsWith('Arrow')){
    e.preventDefault();const t=e.target;this.lens(t,+t.dataset.x+({ArrowRight:3,ArrowLeft:-3}[e.key]||0),+t.dataset.y+({ArrowDown:3,ArrowUp:-3}[e.key]||0))
   }
  };
  el.onpointerover=el.onfocusin=e=>{
   if(e.target.matches('.fs-map circle')){
    const tip=el.querySelector('.fs-tip');tip.textContent=e.target.getAttribute('aria-label');tip.hidden=false;
   }
  };
  el.onpointerout=el.onfocusout=e=>{const tip=el.querySelector('.fs-tip');if(tip)tip.hidden=true};
  this.observer=new ResizeObserver(()=>{if(this.tab===2&&this.view===2)this.zoom();if(this.tab===1)this.fitLotus()});this.observer.observe(el);
  this.onViewportResize=()=>{if(this.tab===1)this.fitLotus()};window.addEventListener('resize',this.onViewportResize);
  this.render();
 }
 brush(e){
  const {map,origin}=this.drag;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse());
  const x=Math.min(origin.x,p.x),y=Math.min(origin.y,p.y),w=Math.abs(origin.x-p.x),h=Math.abs(origin.y-p.y);
  const rect=map.querySelector('rect');
  for(const [key,value] of Object.entries({x,y,width:w,height:h}))rect.setAttribute(key,value);
  const ids=new Set();
  map.querySelectorAll('circle').forEach(c=>{
   const u=+c.getAttribute('cx'),v=+c.getAttribute('cy'),inside=u>=x&&u<=x+w&&v>=y&&v<=y+h;
   c.style.opacity=inside?1:.15;if(inside)ids.add(c.dataset.f)
  });
  this.el.querySelectorAll('.fs-results button').forEach(b=>b.hidden=!ids.has(b.dataset.f));
  this.el.querySelector('.fs-total').textContent=ids.size;this.el.querySelector('.fs-empty').hidden=!!ids.size;
 }
 act(cmd,v){
  const n=+v;
  if(['theme','kind','leaf','shared'].includes(cmd)){
   this.wheel.select(cmd,v);
   this.el.querySelector('.mw').outerHTML=this.wheel.html();
   this.matches=this.wheel.list;
   this.el.querySelector('[data-f="'+cmd+':'+v+'"]')?.focus({preventScroll:true});
   return
  }
  if(cmd==='view')this.view=n;
  if(cmd==='workshop')this.workshop=n;
  if(cmd==='casepair'||cmd==='compare')this.classic=true;
  if(cmd==='tab'){this.classic=false;this.view=0;this.tab=n||1;this.explore=false;window.scrollTo?.(0,0)}
  if(cmd==='explore'||cmd==='statistics'){
   const dialog=this.el.querySelector('.form-extra');
   this.explore=cmd==='explore';
   dialog.querySelector('.form-extra-content').innerHTML=this.explore?this.evolution():this.statistics();
   dialog.showModal();return;
  }
  if(cmd==='close-extra'){this.el.querySelector('.form-extra').close();return}
  if(cmd==='sample-side'){this.sampleSide=v;this.render();return}
  if(cmd==='sample'){cmd=this.sampleSide;v=String(v)}
  if(cmd==='overview'){this.comparing=false;this.groups=[this.a.group];this.sampleSide='a'}
  if(cmd==='size'){this.size=this.size===v?'':v;this.el.querySelector('.form-extra-content').innerHTML=this.statistics();return}
  if(cmd==='clear'){this.drag=null;this.el.querySelector('.form-extra-content').innerHTML=this.evolution();return}
  if(cmd==='guide'){this.el.querySelector('.cf-guide').showModal();return}
  if(cmd==='part'||cmd==='pair-part'){this.k=n;this.pairK=n;this.filter='';this.pos=Math.round(range(this.a,n).reduce((a,b)=>a+b)/2)}
  if(cmd==='filter'){this.filter=this.filter===v?'':v;this.tab=1}
  if(cmd==='group'){this.groups=(this.groups.includes(n)?this.groups.filter(g=>g!==n):[...this.groups,n].slice(-2)).sort((a,b)=>a-b)}
  if(cmd==='all'){this.groups=[];this.filter='';this.comparing=false;this.sampleSide='a'}
  if(['group','filter','all'].includes(cmd))this.selectRepresentatives();
  if(cmd==='readpair'){
   const candidates=this.all.filter(p=>p!==this.a&&(!this.filter||describe(p,this.k)===this.filter)&&(!this.groups.length||this.groups.includes(p.group)));
   this.b=(candidates.length?candidates:this.all.filter(p=>p!==this.a)).sort((a,b)=>distance(this.a,a,this.k)-distance(this.a,b,this.k))[0];
   this.pairK=this.k;this.comparing=true;this.sampleSide='b';
  }

  if(cmd==='real')this.real=!this.real;
  if(cmd==='story')this.story=n;
  if(cmd==='casepair'){
   this.a=this.find(9305);this.b=this.find(11735);this.k=this.pairK=2;this.filter='';this.groups=[...new Set([this.a.group,this.b.group])];this.tab=1;this.comparing=true;
  }
  if(cmd==='pattern'){this.tab=2;this.view=2;this.story=1;this.el.scrollIntoView()}
  if(cmd==='swap'){[this.a,this.b]=[this.b,this.a];this.sampleSide=this.sampleSide==='a'?'b':'a'}
  if(cmd==='pin'){this.locked=!this.locked;this.measure(this.pos);return}
  if(cmd==='max'){this.locked=true;this.measure(this.delta);return}
  if(['a','b','compare'].includes(cmd)){
   const side=cmd==='a'?'a':'b',other=side==='a'?'b':'a';
   if(this[other].id===n)this[other]=this[side];
   this[side]=this.find(n);
   if(cmd==='b')this.comparing=true;
   if(cmd==='compare'){this.tab=1;this.pairK=this.k;this.comparing=true;this.explore=false}
  }
  if(!this.a.cm||!this.b.cm)this.real=false;
  if(cmd!=='group')this.locked=false;
  this.drag=null;
  this.render();
 } 
 render(){
  this.craft.unmount();
  const {tab,k}=this;
  const circular=(tab===1&&!this.classic)||(tab===2&&this.view===0);
  const ribbonOffset=this.el.querySelector('.sample-ribbon')?.scrollLeft||0;
  this.matches=this.rows;
  this.el.innerHTML=`<nav aria-label="陶瓷形谱专题">${['器形千年','异域同纹','工艺解码'].map((s,i)=>button('tab:'+(i+1),i===0&&tab===1&&!circular?'← 返回瓶器五部':'0'+(i+1)+' '+s,(tab||1)===i+1)).join('')}</nav>
  ${circular?'<div class="rv-root"></div>':tab===3?'<div class="craft-root"></div>':tab===2?this.motifs():this.workbench()}
  <dialog class="cf-guide" aria-label="图例与方法"><form method="dialog"><button>关闭 ×</button></form>
  <h2>图例与方法</h2><h3>器类与部位</h3><p>瓶器采用七点轮廓测量。碗、盘碟与壶罐选取能辨认局部的照片，结合著录作观察性初标。分类依据见悬停提示。碗足比较可见足宽与口宽，盘碟的折沿观察盘壁至口边的转折，盘心按图案布局分组，壶罐的未见耳仅描述当前视角。受透视、遮挡及灯光影响，这些标注仍需复核。未辨部位不参与该部位占比和相邻连线，其他可辨部位照常计入。</p><h3>形纹双谱</h3><p>六条彩弧由内向外依次对应六个时期，填满的比例为该期内具备这项特征的记录数占比。瓶器五部保留各类样本总数，选中年代后高亮匹配的连线和实物。点连线选两个特征，点外圈图案可叠加选择。短柱在每组内按顺时针排列。</p><p>瓶器五部中，每个部位任选一项，跨部位可组合。图标示意各部位的形态差别。打开实物，点选部位，可看到本件和同一分组中最相近的另一件。将两段轮廓等分为100段，按器高归一化后比较各截面的半宽，取平均绝对差最小的一件。</p><p>纹样页外缘每一点记录一次主题匹配，同一件可进入多组。纹饰章为主题示意，旁边是对应实物。工艺短柱依次为烧造施釉、彩绘印刷、雕刻镶嵌、其他工艺、未标注，按主工艺分组。点短柱可同时筛选主题和类别。</p><h3>器形千年 · 瓶影</h3><p>从左向右依次为宋以前、宋、元、明、清、民国及以后。点击一片莲瓣，在右侧观察本期样本；选两片，原位对读两期代表器物。底部样本可替换观察器或左右参照器。部位选择同步作用于莲花、尺寸标注和两器对读。赭色细线连接中位数，深色范围带表示中间 50% 样本；带越宽，组内差异越大。下方淡色面是连接莲花与中位线的衬底，不代表统计范围。少于五件只显示逐件读数，不绘统计带。各时期共用同一比例尺。</p><p>瓣内实物接近该组中位轮廓。深蓝线为中位轮廓，青色带为中间 50%，少于五件只绘单件。右侧默认取当前部位指标接近本期中位数的一件，底部可替换为其他样本；单件读数与整组统计分别标注。</p><p>从 172 条瓶类记录中选取 ${this.all.length} 件侧面轮廓清楚的样本。照片标记口沿、口下、颈肩交界、肩下、腹部最宽处、近足和底部，以中轴对称拟合，沿高度取 101 个截面。部位边界是观察估计。口部指标为口沿宽 / 口下宽，超过 100% 表示口沿相对外展，并非占比超出总量。形态简称的分档依次为腹宽比 42/60%、口部宽比 120/160%、颈长比 10/24%、肩高比 12/20%、腹部最宽位置 45/65%、足高比 8/13%。</p><p>时期是便于对照的时间窗口：宋窗口含辽金同期记录，宋元交叠区不强行改写馆藏断代。一般按起止年中点归组；同时记录制作与后期装配的，优先采用制作时间。原始日期保留在藏品详情中。</p>
  <h3>馆藏尺寸</h3><p>从瓶、碗、盘碟、壶罐中选取同时记载 Height 与 Diameter 的厘米数据。圆点为单条记录，虚线表示高与直径相等。时期筛选同步作用于尺寸图，瓶身部位与比例筛选仅影响瓶器样本。</p>
  <h3>异域同纹 · 八纹图鉴</h3><p>1,211 条陶瓷中，361 条的馆藏文字提到八种主题之一，63 条含多个主题。圆瓣按主题等分，短柱顺时针对应瓶、碗、盘碟、壶罐和其余器类在本主题的占比。金色线描为主题示意，局部照片保留原始纹饰。连线越粗，共同提及的记录越多。外沿朱红色标出同一件器物的主题。</p>
  <h3>工艺解码 · 环形工艺图谱</h3><p>中央为当前工艺的生成插画。左侧弧带区分彩绘、刻划、模制和镶嵌四种做法，右侧弧带展开当前做法的三个原理步骤；弧长、粗细均不代表数量。四种工艺是比较项，不是先后工序。下方小图鉴展示同一主题的四种器表效果。</p>
  <p>点击工具或图鉴，联动中央插画、右侧制作步骤、器表局部与馆藏实例。点步骤或拖动制作进度，观察纹样与 A—A′ 剖面同步改变。模制只以浅浮雕为例，镶嵌以异色泥料为例。图示的厚度、高低经过夸张，不代表实测尺寸。插画与器表示意用于解释原理，馆藏照片保留各自记录与来源。</p>
  <p>馆藏实物按 originalTechnique 的英文字段检索彩绘（painted / painting）、刻划（incised / incising）、模制（moulded / molded / moulding / molding）和镶嵌（inlaid / inlay），以记录 ID 去重。同一记录可属于多类；其余记录不等于没有工艺。插画与 SVG 不能据此还原每件藏品的具体制作顺序。</p>
  <p>原理参考：<a href="https://www.vam.ac.uk/articles/a-z-of-ceramics" target="_blank" rel="noopener noreferrer">V&amp;A 陶瓷工艺词典</a>；<a href="https://islamicceramics.ashmolean.org/Technology/decoration.htm" target="_blank" rel="noopener noreferrer">阿什莫林博物馆陶瓷装饰技术</a>。点击器物查看原始技法字段与馆藏来源。</p></dialog>`;
  if(circular){mountSpectrum(this.el.querySelector('.rv-root'),this);return}
  if(tab===3)this.craft.mount(this.el.querySelector('.craft-root'),rows=>{this.matches=rows;});
  if(tab===1){this.el.querySelector('.sample-ribbon').scrollLeft=ribbonOffset;this.measure(this.pos);this.fitLotus()}
  if(tab===2&&this.view===2)this.zoom();
 }
 selectRepresentatives(){
  const pool=this.all.filter(p=>!this.filter||describe(p,this.k)===this.filter);
  const picks=(this.groups.length?this.groups:[pool.some(p=>p.group===1)?1:pool[0]?.group]).map(g=>{
   const rows=pool.filter(p=>p.group===g),mid=metricSummary(rows,this.k).mid;
   return rows.slice().sort((a,b)=>Math.abs(a.metrics[this.k]-mid)-Math.abs(b.metrics[this.k]-mid))[0];
  }).filter(Boolean);
  if(picks.length){
   this.a=picks[0];
   this.b=picks[1]||pool.filter(p=>p!==this.a).sort((a,b)=>distance(this.a,a,this.k)-distance(this.a,b,this.k))[0]||this.all.find(p=>p!==this.a);
  }
  this.comparing=this.groups.length===2&&picks.length===2;
  this.pairK=this.k;
  this.sampleSide='a';
 }
 workbench(){
  this.explore=false;
  const pool=this.all.filter(p=>!this.filter||describe(p,this.k)===this.filter);
  const list=pool.filter(p=>!this.groups.length||this.groups.includes(p.group));
  const options=[...new Set(this.all.slice().sort((a,b)=>a.metrics[this.k]-b.metrics[this.k]).map(p=>describe(p,this.k)))];
  const heading=this.comparing?[this.a.group,this.b.group].map(g=>eras[g]).join(' · '):eras[this.a.group];
  return `<section class="form-workbench" aria-label="器形千年单屏工作台">
   <div class="workbench-toolbar"><div class="workbench-title"><h2>历代瓶影</h2><span>从左到右看年代 · 选一瓣观察，选两瓣对读</span><div class="workbench-extras">${button('explore','样本分布 ↗')}${button('statistics','整体统计 ↗')}</div></div>
   <div class="fan-controls"><div class="fan-parts" aria-label="观察部位">${parts.map((s,i)=>button('part:'+i,s,i===this.k)).join('')}</div><div class="fan-filters" aria-label="瓶形筛选">${options.map(t=>button('filter:'+t,t,this.filter===t)).join('')}${button('all','全部',!this.groups.length&&!this.filter)}</div></div></div>
   <div class="form-workbench-body">${this.evolution()}<aside class="form-inspector ${this.comparing?'is-comparing':''}" aria-label="所选器物观察"><div class="inspector-heading"><div><span>${this.comparing?'双器对读':'器形观察'}</span><h3>${esc(heading)}</h3></div>${this.comparing?button('overview','单器观察'):button('readpair','双器对读')}</div>${list.length?this.comparing?this.pair():this.reading(pool,list):'<div class="inspector-empty"><p>这一时期没有符合筛选的样本</p>'+button('all','查看全部样本')+'</div>'}</aside></div>
   <section class="form-samples" aria-label="替换观察样本"><div class="sample-bar-heading"><span>样本 <b>${list.length}</b></span><div>${button('sample-side:a',this.comparing?'替换左器':'替换观察器',this.sampleSide==='a')}${this.comparing?button('sample-side:b','替换右器',this.sampleSide==='b'):''}</div><small>${this.groups.length?this.groups.map(g=>eras[g]).join(' · '):'全部时期'}${this.filter?' · '+this.filter:''}</small></div><div class="sample-ribbon">${list.map(p=>`<button data-f="sample:${p.id}" aria-pressed="${p===this[this.sampleSide]}" aria-label="${esc(p.name)}，${eras[p.group]}，样本 ${p.id}"><span class="sample-picture">${vessel(p,p===this.b&&this.comparing?rust:blue,this.k,'实物','ribbon')}</span><span>${esc(p.name)}</span><small>${eras[p.group]} · ${p.id}</small>${p===this.a?'<i>正在观察'+(this.comparing?' · 左':'')+'</i>':p===this.b&&this.comparing?'<i>正在观察 · 右</i>':''}</button>`).join('')||'<p>没有符合条件的样本</p>'}</div></section>
   <dialog class="form-extra" aria-label="补充图表"><form method="dialog"><button autofocus>关闭 ×</button></form><div class="form-extra-content"></div></dialog><output class="fs-tip" hidden></output>
  </section>`;
 }
 fitLotus(){
  const fan=this.el.querySelector('.era-fan');if(!fan)return;
  const stage=fan.closest('.fan-stage');
  if(stage&&window.innerWidth>1000){fan.style.setProperty('--lotus-height',Math.max(120,stage.clientHeight-36)+'px');return}
  const top=fan.getBoundingClientRect().top+(window.scrollY||0),height=window.innerHeight||900;
  // Size against the original top-of-page position, so selections never change size mid-scroll.
  fan.style.setProperty('--lotus-height',Math.max(170,height-top-18)+'px');
 }
 motifs(){
  const tabs=this.view?button('view:0','← 返回八纹共生'):'';
  if(!this.view)this.matches=this.wheel.list;
  return '<div class="mw-tabs">'+tabs+'</div>'+(this.view===0?this.wheel.html():this.view===1?workshops(this.by,this.workshop):this.patterns())
 }
 pair(){
  const {a,b,pairK:k}=this;
  const scale=p=>this.real?p.cm/Math.max(a.cm,b.cm):1;
  const card=(p,side,color)=>`<section class="pair-object" style="--accent:${color}"><select aria-label="选择${side==='a'?'主器':'参照器'}" name="${side}">${this.all.map(x=>`<option value="${x.id}" ${p===x?'selected':''}>${x.name} · ${x.id}</option>`).join('')}</select>
  <small>${eras[p.group]}${p.cm?' · 高 '+p.cm+' cm':''}</small>
  <button class="fs-pot" data-scan data-f="pin" aria-label="${side==='a'?'左器':'右器'}${measureTitles[k]}，点击锁定测量线">${vessel(p,color,k,'实物','hero',true)}<i></i></button>
  <button data-object="${p.x.id}" aria-label="查看${esc(p.name)}原图">查看原图 ↗</button></section>`;
  const diff=a.w.map((v,i)=>i<3||i>97?0:Math.abs(v-b.w[i]));this.delta=diff.indexOf(Math.max(...diff));
  return `<div class="fs-pair">${card(a,'a',blue)}
  <section class="fs-center"><h3>${measureTitles[k]}</h3><div class="pair-alignment">${a.cm&&b.cm?button('real',this.real?'轮廓按实高 · 切换等高':'轮廓等高 · 切换实高'):'轮廓等高'}</div>
  <div class="pair-overlay" data-scan><svg viewBox="-54 -4 108 109" role="img" aria-label="两器外形叠合，蓝色左器，赭色右器">${[a,b].map((p,i)=>`<path d="${shape(p.w)}" transform="translate(0 ${100*(1-scale(p))}) scale(${scale(p)})" fill="${i?rust:blue}" fill-opacity=".12" stroke="${i?rust:blue}" stroke-width=".75"/>`).join('')}</svg><i></i></div>
  <div class="overlay-caption"><span>左器</span>轮廓叠合<span>右器</span></div>
  <label class="pair-scan-label" for="pair-line">沿器身查看宽度</label><input id="pair-line" name="line" type="range" min="0" max="100" aria-label="自口沿向下的相对位置"><output></output>
  <div class="pair-scan-actions">${button('max','差异最大处')} ${button('pin','锁定横线')} ${button('swap','交换两器')}</div></section>${card(b,'b',rust)}</div>
  <div class="pair-measurement" aria-live="polite"><div class="pair-measure-left"><span>左器 · ${measureUnits[k]}</span><strong>${measureValue(a,k)}</strong></div><p>${compareMeasurement(a,b,k)}</p><div class="pair-measure-right"><span>右器 · ${measureUnits[k]}</span><strong>${measureValue(b,k)}</strong></div></div><p class="inspector-footnote">${esc(eras[a.group])} ${a.id} / ${esc(eras[b.group])} ${b.id} · 轮廓由照片估算</p>`;
 }
 measure(pos){
  this.pos=Math.min(100,Math.max(0,pos));
  const i=this.pos,q=s=>this.el.querySelector(s);
  this.el.querySelectorAll('[data-scan] i').forEach(e=>e.style.top=(e.parentElement.classList.contains('fs-pot')?(i+9)/116:(i+4)/109)*100+'%');
  if(!q('input[name=line]'))return;
  q('input[name=line]').value=i;
  q('.fs-center output').innerHTML='距口沿 '+i+'% · 宽度 / 器高<br><b>'+pct(this.a.w[i]*2)+'</b> <span>／</span> <em>'+pct(this.b.w[i]*2)+'</em>';
  q('.fs-center [data-f=pin]').textContent=this.locked?'解除锁定':'锁定横线';
 }
 evolution(){
  const {k,groups,a}=this;
  const pool=this.all.filter(p=>!this.filter||describe(p,k)===this.filter);
  const list=pool.filter(p=>!groups.length||groups.includes(p.group));
  const series=[];
  const cols=eras.map((label,g)=>{
   const rows=pool.filter(p=>p.group===g),med=quantile(rows,.5);
   if(!rows.length){series[g]={count:0};return fanSector(g,label,0,'','',false,'暂无样本')}
   const representative=rows.slice().sort((x,y)=>distance({w:med},x,0)-distance({w:med},y,0))[0];
   const lines=rows.map(p=>`<path d="${shape(p.w)}" stroke="#315d72" opacity=".26" stroke-width=".55" fill="none"/>${k?`<path d="${shape(p.w,...range(p,k))}" fill="#b6643e33"/>`:''}`).join('');
   const middle=rows.length>=5?`<path fill-rule="evenodd" d="${shape(quantile(rows,.25))} ${shape(quantile(rows,.75))}" fill="#518c9c40"/><path d="${shape(med)}" stroke="${blue}" fill="none" stroke-width="1.1"/>`:'';
   const summary=metricSummary(rows,k);
   series[g]={...summary,label,selected:groups.includes(g)};
   const detail=eraYears[g]+'；'+(rows.length>=5?'中间50% '+pct(summary.low)+'—'+pct(summary.high)+'；中位 '+pct(summary.mid):'少于五件，逐件看');
   return fanSector(g,label,rows.length,lines+middle,vessel(representative,blue,k,'实物','rep'),groups.includes(g),detail);
  }).join('');
  const points=list.map(p=>({p,x:Math.round((50/p.r[4]-1)*205+58),y:Math.round(p.y[4]*2.65+12)}));
  if(!this.explore)return `<section class="fan-stage" aria-label="六期莲花器形总览"><div class="fan-main">${fan(cols,pool.length,series)}</div><div class="lotus-key"><span><i></i>时期中位数</span><span><i></i>中间一半样本</span><button data-f="guide">图例与方法 ⓘ</button></div></section>`;
  return `<h2>样本分布</h2><div class="backline">${list.length} 件样本</div>
  <div class="fs-analysis"><section><h2>最宽处在哪里？</h2>
  <small>横向越靠右越修长，纵向越靠下，腹部最宽处越低。拖动框选，点选圆点与 ${a.name} 对读。</small>
  <svg class="fs-map" viewBox="0 0 720 330"><rect width="0" height="0" fill="#22557916" stroke="#225579" pointer-events="none"/>
  ${[0,25,50,75,100].map(v=>`<path d="M48 ${12+v*2.65}H708" stroke="#dedad0"/><text x="4" y="${17+v*2.65}">${v}%</text>`).join('')}
  ${[1,2,3,4].map(v=>`<text x="${58+(v-1)*205}" y="300">${v}</text>`).join('')}<text x="560" y="301">器高 / 腹宽 →</text>
  ${points.map(({p,x,y})=>`<circle tabindex="0" role="button" data-f="compare:${p.id}" cx="${x}" cy="${y}" r="7" fill="${[blue,'#538980','#bc8940',rust,'#82698b','#535046'][p.group]}" aria-label="${p.name} ${p.id} · ${eras[p.group]} · 最宽处 ${pct(p.y[4])}"/>`).join('')}</svg>
  <div class="fs-legend">${eras.map((s,i)=>`<span style="color:${[blue,'#538980','#bc8940',rust,'#82698b','#535046'][i]}">● ${s}</span>`).join('')}</div></section>
  <section><h2>${parts[k]}对照 · <span class="fs-total">${list.length}</span> 件</h2>${button("clear","清除框选")}<small>按${metrics[k]}从小到大排列，点选进入双器对读</small>
  <p hidden class="fs-empty">框内没有器物，请重新框选或清除框选。</p><div class="fs-results">${list.sort((x,y)=>x.metrics[k]-y.metrics[k]).map(p=>button('compare:'+p.id,vessel(p,blue,k,'剪影','res')+'<small>'+p.id+' · '+pct(p.metrics[k])+'</small>')).join('')}</div></section></div>
  <output class="fs-tip" hidden></output>`;
 }
 reading(pool,list){
  const {a,k}=this,rows=pool.filter(p=>p.group===a.group);
  return `<section class="single-observation" aria-label="所选时期解读"><figure class="observed-vessel"><div>${vessel(a,blue,k,'实物','observed',true)}</div><figcaption><b>${esc(a.name)}</b><span>${eras[a.group]} · 样本 ${a.id}${a.cm?' · 高 '+a.cm+' cm':''}</span></figcaption></figure><div class="observed-value"><span>${measureUnits[k]}</span><strong>${measureValue(a,k)}</strong><em>${describe(a,k)}</em></div><p class="reading-summary" aria-live="polite">${readingText(rows,k,[a.group],pool)}</p><div class="observation-source"><span>本期 ${rows.length} 件 · 照片轮廓估算</span><button data-object="${a.x.id}">查看原图 ↗</button></div></section>`;
 }
 statistics(){
  const groups=this.groups;
  const sample=this.rows.filter(x=>['瓶','壶罐','碗','盘碟'].includes(data[x.mainId]?.[0])&&data[x.mainId][1]&&data[x.mainId][2]&&(!groups.length||groups.includes(formEra(x))));
  const show=sample.filter(x=>!this.size||data[x.mainId][0]===this.size);
  return `<section class="form-statistics" aria-label="陶瓷整体统计"><section class="forms-composition">${composition(this.rows)}</section><section class="forms-dimensions"><div class="statistics-heading"><h3>器物的高与宽</h3><span>${groups.length?groups.map(g=>eras[g]).join('、')+' · ':''}${show.length} 件</span></div><div class="size-legend" aria-label="尺寸图器类筛选">${Object.keys(palette).map(t=>button('size:'+t,'<i style="background:'+palette[t]+'"></i>'+t,this.size===t)).join('')}${this.size?button('size:'+this.size,'全部'):''}</div>${sizeChart(show)}</section></section>`;
 }
 patterns(){
  const [type,title,note,...items]=cases[this.story];
  return `<div class="fs-tools"><div>${cases.map((s,i)=>button('story:'+i,['莲花 · 瓶与碗','长颈 · 疏与密','花枝 · 中与英','盘面 · 中心与边缘'][i],this.story===i)).join('')}</div></div>
  <div class="fs-story"><small>${type}</small><h2>${title}</h2><p>${note}</p>${this.story===1?button("casepair","将这两件瓶放入器形解构 ↗"):""}</div>
  <div class="fs-objects">${items.map(([id,name,place,x,y,t,b])=>{
   const item=this.by.get(id);
   return `<section><div class="fs-detail"><div class="fs-original" data-x="${x}" data-y="${y}" tabindex="0" aria-label="方向键移动放大镜"><img src="${item.image}" alt="${name}"><i></i><u style="top:${t}%;height:${b-t}%"></u></div><div class="fs-lens" style="background-image:url('${item.image}')"></div></div>
   <button data-object="${item.id}">${name} · ${id} ↗</button><small>${place}　${esc(year({x:item}))}</small></section>`
  }).join('')}</div><div class="fs-zoom">移动或轻触原图查看局部　·　侧线标出观察区域　<input type="range" name="zoom" min="1.5" max="5" step=".1" value="${this.scale}" aria-label="放大倍数"><output></output></div>
`;
 }
 lens(box,x,y){
  const clamp=n=>Math.min(100,Math.max(0,n));
  x=clamp(x);y=clamp(y);box.dataset.x=x;box.dataset.y=y;
  const lens=box.nextElementSibling;
  const w=box.clientWidth*this.scale,h=box.clientHeight*this.scale;
  lens.style.backgroundSize=w+'px '+h+'px';
  lens.style.backgroundPosition=(lens.clientWidth/2-w*x/100)+'px '+(lens.clientHeight/2-h*y/100)+'px';
  const i=box.querySelector('i');i.style.cssText=`left:${x}%;top:${y}%;width:${lens.clientWidth/this.scale}px;height:${lens.clientHeight/this.scale}px`;
 }
 zoom(){
  this.el.querySelector('output').textContent=this.scale.toFixed(1)+' ×';
  this.el.querySelectorAll('.fs-original').forEach(box=>this.lens(box,+box.dataset.x,+box.dataset.y));
 }
}
function sizeChart(rows){
 const max=Math.ceil(Math.max(1,...rows.flatMap(x=>data[x.mainId].slice(1)))/10)*10;
 return `<svg class="fs-map sizes" viewBox="0 0 750 400" role="group" aria-label="器物尺寸散点图，横轴直径厘米，纵轴高度厘米"><text x="61" y="24" class="size-axis-title">高度（cm）</text><path d="M65 45V325H710" fill="none" stroke="#998965"/><path stroke-dasharray="7 7" d="M65 325L710 45" fill="none" stroke="#bcb7a9"><title>高度等于直径</title></path>
 ${[0,.25,.5,.75,1].map(v=>`<path d="M65 ${325-280*v}H710" stroke="#b9b3a3" opacity=".18"/><text x="48" y="${331-280*v}" text-anchor="end">${Math.round(max*v)}</text><text x="${65+645*v}" y="352" text-anchor="middle">${Math.round(max*v)}</text>`).join('')}
 <text x="710" y="389" text-anchor="end" class="size-axis-title">直径（cm）</text>
 ${rows.map(x=>{const [t,h,w]=data[x.mainId];return `<circle tabindex="0" role="button" data-object="${x.id}" aria-label="${t} ${x.mainId} · 高 ${h} cm · 直径 ${w} cm" cx="${65+645*w/max}" cy="${325-280*h/max}" r="5.5" fill="${palette[t]}" fill-opacity=".67"><title>${t} ${x.mainId} · 高 ${h} cm · 直径 ${w} cm</title></circle>`}).join('')}${rows.length?'':'<text x="380" y="190" text-anchor="middle">暂无完整尺寸记录</text>'}</svg>`;
}


const palette={瓶:'#214d77',碗:'#a45a36',盘碟:'#59958c',壶罐:'#99722d'};
function composition(rows){
 const icons={
 碗:'M2 20H46Q43 36 30 38V41H18V38Q5 36 2 20',
 壶罐:'M15 8H33L31 13Q49 23 36 42H12Q-1 23 17 13Z',
 瓶:'M17 3H31Q25 14 33 20C44 31 33 37 35 44H13C15 37 4 31 15 20Q23 14 17 3',
 残片:'M6 14L33 6L40 28L25 25L17 42L12 28Z',
 其他:'M5 13H43V36H5ZM10 6H38V11H10ZM10 38H38V42H10Z',
 塑像:'M18 14A7 7 0 1 1 30 14L39 23L34 27L31 24L40 44H8L17 24L14 27L9 23Z',
 盘碟:'M0 27Q24 32 48 27L32 37H16Z',
 杯盏:'M8 15H40L33 34H27V40H33V43H15V40H21V34H15Z',
 砖瓦:'M4 36V17L24 7L44 17V36L24 26Z'};
 const maximum=Math.max(...Object.keys(icons).map(t=>rows.filter(x=>data[x.mainId][0]===t).length));
 return '<div class="statistics-heading"><h3>九类陶瓷</h3><span>'+rows.length+' 件</span></div><div class="silhouettes">'+Object.entries(icons).map(([t,path])=>{
 const n=rows.filter(x=>data[x.mainId][0]===t).length;
 return `<div><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${path}" fill="${palette[t]||'#819590'}"/></svg><span>${t}</span><i style="width:${n/maximum*90}%"></i><b>${n}</b></div>`
 }).join('')+'</div>'
}

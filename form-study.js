import {fan,fanSector,MotifWheel,workshops} from './ceramic-graphics.js';
import {SeaStudy} from './camau.js';
import {forms,parts,range,era,eras,distance,quantile} from './form-model.js';
import data from './ceramic-data.js';
import {escapeHTML as esc} from './lib.js';
const blue='#20597b',rust='#aa5637';
const pct=v=>Math.round(v)+'%';
const metrics=['腹宽 / 器高','口沿宽 / 口下宽','颈长 / 器高','肩高 / 器高','最宽处距口沿 / 器高','足高 / 器高'];
const year=p=>p.x.originalDate.replace(/\(made\)/ig,'');
const button=(cmd,label,on=false)=>`<button data-f="${cmd}" aria-pressed="${on}">${label}</button>`;
const shape=(w,l=0,h=100)=>'M'+w.slice(l,h+1).map((v,i)=>v.toFixed(2)+','+(i+l)).join('L')+'L'+w.slice(l,h+1).reverse().map((v,i)=>(-v).toFixed(2)+','+(h-i)).join('L')+'Z';
function vessel(p,color,k,mode='线',key=''){
 const d=shape(p.w),id='v'+key+p.id,scale=100/p.height;
 return `<svg viewBox="-54 -4 108 109" aria-hidden="true">
 ${mode==='实物'?`<clipPath id="${id}"><path d="${d}"/></clipPath><image clip-path="url(#${id})" href="${p.x.image}" x="${-50*scale}" y="${-p.top*scale}" width="${100*scale}" height="${120*scale}"/>`:''}
 <path d="${d}" stroke="${color}" stroke-width=".55" fill="${color}" fill-opacity="${mode==='剪影' ? .85:mode==='实物'?0:.08}"/>
 ${k?`<path d="${shape(p.w,...range(p,k))}" fill="${color}" fill-opacity=".4" stroke="${color}" stroke-width=".6"/>`:''}
 </svg>`
}
const describe=(p,k)=> {
 const limits=[[42,60],[120,160],[10,24],[12,20],[45,65],[8,13]][k];
 const names=[['修长','适中','宽腹'],['近直口','微撇口','外展口'],['短颈','中颈','长颈'],['短肩','中肩','长肩'],['上腹宽','中腹宽','下腹宽'],['低足','中足','高足']][k];
 return names[p.metrics[k]<limits[0]?0:p.metrics[k]<limits[1]?1:2];
};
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
  this.all=forms.filter(p=>this.by.has(p.id)).map(p=>{const x=this.by.get(p.id);return {...p,x,group:era((x.start+x.end)/2),cm:data[p.id][1]}});
  this.find=id=>this.all.find(p=>p.id===+id);
  this.wheel=new MotifWheel(rows);this.workshop=0;this.view=0;
  this.sea=new SeaStudy(rows);
  Object.assign(this,{tab:1,k:0,a:this.find(5434),b:this.find(7915),pos:50,groups:[],story:0,real:false,scale:2.5});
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
   if(box.dataset.scan!==undefined){if(!this.locked)this.measure(Math.round(109*v-4))}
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
  this.observer=new ResizeObserver(()=>{if(this.tab===2&&this.view===2)this.zoom()});this.observer.observe(el);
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
  if(cmd==='tab'){this.tab=n;this.explore=false;window.scrollTo?.(0,0)}
  if(cmd==='explore')this.explore=!this.explore;
  if(cmd==='size')this.size=this.size===v?'':v;
  if(cmd==='guide'){this.el.querySelector('dialog').showModal();return}
  if(cmd==='part'){this.k=n;this.pos=Math.round(range(this.a,n).reduce((a,b)=>a+b)/2);this.filter='';this.groups=[]}
  if(cmd==='filter'){this.filter=this.tab===1&&this.filter===v?'':v;this.tab=1;this.groups=[]}
  if(cmd==='group')this.groups=this.groups.includes(n)?this.groups.filter(g=>g!==n):[...this.groups,n].slice(-2);
  if(cmd==='all'){this.groups=[];this.filter=''}

  if(cmd==='real')this.real=!this.real;
  if(cmd==='story')this.story=n;
  if(cmd==='casepair'){
   this.a=this.find(9305);this.b=this.find(11735);this.k=2;this.filter='';this.tab=0;this.el.scrollIntoView()
  }
  if(cmd==='pattern'){this.tab=2;this.view=2;this.story=1;this.el.scrollIntoView()}
  if(cmd==='swap')[this.a,this.b]=[this.b,this.a];
  if(cmd==='pin'){this.locked=!this.locked;this.measure(this.pos);return}
  if(cmd==='max'){this.locked=true;this.measure(this.delta);return}
  if(['a','b','compare'].includes(cmd)){
   const side=cmd==='a'?'a':'b',other=side==='a'?'b':'a';
   if(this[other].id===n)this[other]=this[side];
   this[side]=this.find(n);
   if(cmd==='compare'){this.tab=0;this.el.scrollIntoView()}
  }
  if(!this.a.cm||!this.b.cm)this.real=false;
  if(cmd!=='group')this.locked=false;
  this.drag=null;
  this.render();
 } 
 render(){
  const {tab,k}=this;
  this.matches=this.rows;
  this.el.innerHTML=`<nav aria-label="陶瓷形谱专题">${['器形千年','异域同纹','一船同纹'].map((s,i)=>button('tab:'+(i+1),'0'+(i+1)+' '+s,(tab||1)===i+1)).join('')}</nav>
  ${tab===3?'<div class="sea"></div>':tab===2?this.motifs():`<div class="fs-tools"><div>${parts.map((s,i)=>button('part:'+i,s,i===k)).join('')}</div><span>${metrics[k]} · 照片估算</span>${tab?button('tab:0','双器对读 →'):button('tab:1','← 返回扇谱')}</div>
  ${tab?this.evolution():this.pair()}`}
  <dialog class="cf-guide" aria-label="图例与方法"><form method="dialog"><button>关闭 ×</button></form>
  <h2>图例与方法</h2><h3>器形千年 · 瓶影</h3><p>扇面从左向右按年代排列，各瓣等宽。外侧实物最接近该组中位轮廓。深蓝线为中位，青色带为中间 50%，少于五件只绘单件。</p><p>从 172 条瓶类记录中选取 ${this.all.length} 件侧面轮廓清楚的样本。在照片上标记口沿、口下、颈肩交界、肩下、腹部最宽处、近足和底部，以中轴对称拟合外形，沿高度取 101 个截面。各部位的分界为观察估计。形态名称是本页的分组简称。按全形腹宽比 42/60%、口沿与口下宽比 120/160%、颈长比 10/24%、肩高比 12/20%、腹部最宽位置 45/65%、足高比 8/13% 各划分三档。相似器按所选区段的半宽差绝对值均值由小到大排列。年代按起止年中点分组。尺寸以馆藏字段为准，纹饰色带标记画面中的观察范围。</p>
  <h3>馆藏尺寸</h3><p>从瓶、碗、盘碟、壶罐中选取同时记载 Height 与 Diameter 的厘米数据。圆点为单条记录，虚线表示高与直径相等。时期筛选同步作用于尺寸图，瓶身部位与比例筛选仅影响瓶器样本。</p>
  <h3>异域同纹 · 八纹图鉴</h3><p>1,211 条陶瓷中，361 条的馆藏文字提到八种主题之一，63 条含多个主题。圆瓣按主题等分，短柱顺时针对应瓶、碗、盘碟、壶罐和其余器类在本主题的占比。金色线描为主题示意，局部照片保留原始纹饰。连线越粗，共同提及的记录越多。外沿朱红色标出同一件器物的主题。</p>
  <h3>一船同纹 · 青花分布</h3><p>在 1,211 条陶瓷记录的英文描述里检索 Ca Mau，找到 85 个不同的 V&amp;A 馆藏号。记录提到馆方从沉船收购了 182 件瓷器，此处只统计赛题表中匹配的茶碗。主题词取自 Metadata_EN。移出整组时，分子和分母同时扣除，原记录保留。<br>在每张 400 × 300 像素的照片中定位右侧碟沿，取半径内侧 85% 的圆面，从正上方顺时针分成 24 区。蓝通道高出红通道 32、绿通道 14 以上的像素计为蓝色。色环越厚，该方向蓝色占比越高。碗身色块来自左侧碗壁中心小块的 RGB 中位数。光照、残损和摆放角度都会影响读数。可点编号查看原图。</p>
  <p>将每张照片的 24 个蓝色占比按角度排列。每对托碟尝试全部 24 种旋转，以最小均方根差排序，单位为百分点。主图中保留照片原方向，旋转量用于比较分布。颜色分布相近的图案仍可能画着不同的景物。</p></dialog>`;
  if(tab===3)this.sea.mount(this.el.querySelector('.sea'),omit=>{
   const rows=this.rows.filter(x=>data[x.mainId][0]==='碗'&&x.motifs.includes('人物')&&(!omit||!this.sea.get(x.mainId)));
   this.matches=rows;
   this.el.querySelector('.sea-list').innerHTML=rows.map(x=>'<button data-object="'+x.id+'"><img loading="lazy" src="'+x.thumbnail+'" alt="'+esc(x.title)+'">'+x.mainId+'</button>').join('');
  });
  if(!tab)this.measure(this.pos);
  if(tab===2&&this.view===2)this.zoom();
 }
 motifs(){
  const tabs=this.view?button('view:0','← 返回八纹图鉴'):'';
  if(!this.view)this.matches=this.wheel.list;
  return '<div class="mw-tabs">'+tabs+'</div>'+(this.view===0?this.wheel.html():this.view===1?workshops(this.by,this.workshop):this.patterns())
 }
 pair(){
  const {a,b,k}=this;
  const scale=p=>this.real?p.cm/Math.max(a.cm,b.cm):1;
  const card=(p,side,color)=>`<section style="--accent:${color}"><select aria-label="选择${side==='a'?'主器':'参照器'}" name="${side}">${this.all.map(x=>`<option value="${x.id}" ${p===x?'selected':''}>${x.name} · ${x.id}</option>`).join('')}</select>
  <small>${esc(year(p))}　${p.cm?p.cm+' cm':''}</small>
  <button class="fs-pot" data-scan data-f="pin" aria-label="锁定或释放测量线">${vessel(p,color,k,'实物','hero')}<i></i></button>
  ${button("filter:"+describe(p,k),describe(p,k)+" ↗")}　<button data-object="${p.x.id}">原图</button>　<strong>${pct(p.metrics[k])}</strong></section>`;
  const diff=a.w.map((v,i)=>i<3||i>97?0:Math.abs(v-b.w[i]));this.delta=diff.indexOf(Math.max(...diff));
  const curve=p=>p.w.map((v,i)=>(2*v).toFixed(2)+','+i).join(' ');
  return `<div class="fs-pair">${card(a,'a',blue)}
  <section class="fs-center"><h2>${a.cm&&a.cm===b.cm?'同高异形':'双器对读'}</h2>
  <small>${button('swap','⇄ 交换两器')}　${a.cm&&b.cm?button('real',this.real?'按实高 · 切换等高':'等高 · 切换实高'):'等高对照'}</small>
  <div class="fs-plots"><svg viewBox="-54 -4 108 109">${[a,b].map((p,i)=>`<path d="${shape(p.w)}" transform="translate(0 ${100*(1-scale(p))}) scale(${scale(p)})" fill="${i?rust:blue}" fill-opacity=".12" stroke="${i?rust:blue}" stroke-width=".75"/>`).join('')}</svg>
  <div data-scan><svg viewBox="-5 -4 110 109"><path d="M0 0V100H100 M0 25H100 M0 50H100 M0 75H100" fill="none" stroke="#c8c1b4" stroke-width=".45" stroke-dasharray="2 2"/>
  <polygon points="${curve(a)} ${curve(b).split(' ').reverse().join(' ')}" fill="#c4aa7855"/>
  ${[a,b].map((p,i)=>`<polyline points="${curve(p)}" fill="none" stroke="${i?rust:blue}" stroke-width="1.1"/>`).join('')}</svg><i></i></div></div>
  <small>外形叠合　　　　宽度 / 器高</small>
  <input name="line" type="range" min="0" max="100" aria-label="自口沿向下的相对位置"><output></output>
  ${button('max','定位差异最大处')}　${button('pin','锁定','')}</section>${card(b,'b',rust)}</div>
  <div class="fs-explain">${parts[k]} · ${metrics[k]}　左右相差 ${Math.abs(Math.round(a.metrics[k])-Math.round(b.metrics[k]))} 个百分点。点击器物下方的形态名称，查看同类样本。 ${button("pattern","比较长颈瓶上的花枝 →")}</div><div class="fs-rule">两件瓶在样本中的位置 <small>每个灰点为一件瓶 · 蓝为左器，赭为右器 · 点击切换测量部位</small></div>
  <div class="fs-ranks">${parts.slice(1).map((part,j)=>{
    const i=j+1,values=this.all.map(p=>p.metrics[i]),max=Math.max(...values),x=v=>6+168*v/max;
    return button('part:'+i,part+' · '+metrics[i].split(' /')[0]+'<svg viewBox="0 0 180 40">'+values.map((v,h)=>'<circle fill="#bdb7aa" cx="'+x(v)+'" cy="'+(12+4*(h%5))+'" r="1.9"/>').join('')+'<circle r="5" fill="'+blue+'" cx="'+x(a.metrics[i])+'" cy="13"/><circle r="5" fill="'+rust+'" cx="'+x(b.metrics[i])+'" cy="27"/></svg><small style="color:'+blue+'">'+pct(a.metrics[i])+'　<span style="color:'+rust+'">'+pct(b.metrics[i])+'</span></small>',i===k)
  }).join('')}</div><div class="fs-rule">与${a.name}的${parts[k]}相近 <small>点选下方器物替换右侧参照</small></div>
  <div class="fs-near">${this.all.filter(p=>p!==a).sort((x,y)=>distance(a,x,k)-distance(a,y,k)).slice(0,8).map(p=>button('b:'+p.id,vessel(p,p===b?rust:blue,k,'实物','near')+'<small>'+p.name+' · '+p.id+'</small>',p===b)).join('')}</div>`;
 }
 measure(pos){
  this.pos=Math.min(100,Math.max(0,pos));
  const i=this.pos,q=s=>this.el.querySelector(s);
  this.el.querySelectorAll('[data-scan] i').forEach(e=>e.style.top=(i+4)/109*100+'%');
  q('input').value=i;
  q('output').innerHTML='距口沿 '+i+'%　宽高比　<b>'+pct(this.a.w[i]*2)+'</b> / <em>'+pct(this.b.w[i]*2)+'</em>';
  q('.fs-center [data-f=pin]').textContent=this.locked?'解除锁定':'锁定横线';
 }
 evolution(){
  const {k,groups,a}=this;
  const pool=this.all.filter(p=>!this.filter||describe(p,k)===this.filter);
  const list=pool.filter(p=>!groups.length||groups.includes(p.group));
  const series=[];
  const cols=eras.map((label,g)=>{
   const rows=pool.filter(p=>p.group===g),med=quantile(rows,.5);
   if(!rows.length)return fanSector(g,label,0,'','',false,'暂无样本');
   const representative=rows.slice().sort((x,y)=>distance({w:med},x,0)-distance({w:med},y,0))[0];
   const lines=rows.map(p=>`<path d="${shape(p.w)}" stroke="#315d72" opacity=".26" stroke-width=".55" fill="none"/>${k?`<path d="${shape(p.w,...range(p,k))}" fill="#b6643e33"/>`:''}`).join('');
   const middle=rows.length>=5?`<path fill-rule="evenodd" d="${shape(quantile(rows,.25))} ${shape(quantile(rows,.75))}" fill="#518c9c40"/><path d="${shape(med)}" stroke="${blue}" fill="none" stroke-width="1.1"/>`:'';
   const vs=rows.map(p=>p.metrics[k]).sort((a,b)=>a-b);
   const mid=vs.length>=5?'中位 '+pct((vs[Math.floor(vs.length/2)]+vs[Math.floor((vs.length-1)/2)])/2):'逐件看';
   series[g]=vs.length>=5?(vs[Math.floor(vs.length/2)]+vs[Math.floor((vs.length-1)/2)])/2:null;
   return fanSector(g,label,rows.length,lines+middle,vessel(representative,blue,k,'实物','rep'),groups.includes(g),mid);
  }).join('');
  const points=list.map(p=>({p,x:Math.round((50/p.r[4]-1)*205+58),y:Math.round(p.y[4]*2.65+12)}));
  const sample=this.rows.filter(x=>['瓶','壶罐','碗','盘碟'].includes(data[x.mainId]?.[0])&&data[x.mainId][1]&&data[x.mainId][2]&&(!groups.length||groups.includes(era((x.start+x.end)/2))));
  const show=sample.filter(x=>!this.size||data[x.mainId][0]===this.size);
  if(!this.explore)return `<div class="fan-stage"><div class="fan-main">
  <small>瓶器研究　 /　 172 条瓶类中选取 52 件</small><h2>历代瓶影</h2>
  ${fan(cols,pool.length,series)}
  <div class="fan-caption">${groups.length?groups.map(i=>eras[i]).join(' 与 '):'全部时期'} · ${list.length} 件　${button('explore','查看样本分布 ↗')}</div>
  <small>点选一至两个时期比较。外沿为${metrics[k]}中位数，少于五件留空。</small>
  <div class="mw-tabs">${[...new Set(this.all.slice().sort((a,b)=>a.metrics[k]-b.metrics[k]).map(p=>describe(p,k)))].map(t=>button("filter:"+t,t,this.filter===t)).join("")} ${button('all','全部',!groups.length&&!this.filter)}</div>
  </div><section class="forms-side">${composition(this.rows)}
  <h3>器物的高与宽 <small>${show.length} 条 · 厘米</small></h3>
  <div class="size-legend">${Object.keys(palette).map(t=>button('size:'+t,'<i style="background:'+palette[t]+'"></i>'+t,this.size===t)).join('')}</div>
  ${sizeChart(show)}<small>横轴直径　纵轴高度　点选藏品查看原图</small>
  </section></div><output class="fs-tip" hidden></output>`;
  return `<div class="backline">${button('explore','← 返回扇谱')}　${list.length} 件样本</div>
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
 const max=Math.max(1,...rows.flatMap(x=>data[x.mainId].slice(1)));
 return `<svg class="fs-map sizes" viewBox="-10 -15 750 340"><path d="M45 8V277H705" fill="none" stroke="#998965"/><path stroke-dasharray="7 7" d="M45 277L705 8" fill="none" stroke="#aaa"/>
 ${[0,.25,.5,.75,1].map(v=>`<text x="1" y="${282-269*v}">${(max*v).toFixed(1)}</text><text x="${37+650*v}" y="302">${(max*v).toFixed(1)}</text>`).join('')}
 ${rows.map(x=>{const [t,h,w]=data[x.mainId];return `<circle tabindex="0" role="button" data-object="${x.id}" aria-label="${t} ${x.mainId} · 高 ${h} cm · 直径 ${w} cm" cx="${45+660*w/max}" cy="${277-269*h/max}" r="7" fill="${palette[t]}" fill-opacity=".67"/>`}).join('')}</svg>`;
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
 return '<h3>九类陶瓷 <small>'+rows.length+' 条馆藏记录</small></h3><div class="silhouettes">'+Object.entries(icons).map(([t,path])=>{
 const n=rows.filter(x=>data[x.mainId][0]===t).length;
 return `<div><svg viewBox="0 0 48 48"><path d="${path}" fill="${palette[t]||'#819590'}"/></svg>${t}<i style="width:${n/181*90}%"></i>${n}</div>`
 }).join('')+'</div>'
}

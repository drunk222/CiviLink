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
  this.sea=new SeaStudy(rows);
  Object.assign(this,{tab:this.sea.group.length===85?3:0,k:0,a:this.find(5434),b:this.find(7915),pos:50,mode:'轮廓',groups:[],story:0,real:false,scale:2.5});
  el.onclick=e=>{const b=e.target.closest('[data-f]');if(b)this.act(...b.dataset.f.split(':'))};
  el.onchange=e=>{const t=e.target;if(t.matches('select'))this.act(t.name,t.value)};
  el.oninput=e=>{const t=e.target;if(t.name==='line')this.measure(+t.value);if(t.name==='zoom'){this.scale=+t.value;this.zoom()}};
  el.onpointermove=e=>{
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
   if(e.target.matches('.fs-map circle')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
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
  this.observer=new ResizeObserver(()=>{if(this.tab===2)this.zoom()});this.observer.observe(el);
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
  if(cmd==='flowers'){this.onFlower(v);return}
  const n=+v;
  if(cmd==='tab')this.tab=n;
  if(cmd==='part'){this.k=n;this.pos=Math.round(range(this.a,n).reduce((a,b)=>a+b)/2);this.filter='';this.groups=[]}
  if(cmd==='filter'){this.filter=this.tab===1&&this.filter===v?'':v;this.tab=1;this.groups=[]}
  if(cmd==='group')this.groups=this.groups.includes(n)?this.groups.filter(g=>g!==n):[...this.groups,n].slice(-2);
  if(cmd==='all'){this.groups=[];this.filter=''}
  if(cmd==='mode')this.mode=v;
  if(cmd==='real')this.real=!this.real;
  if(cmd==='story')this.story=n;
  if(cmd==='casepair'){
   this.a=this.find(9305);this.b=this.find(11735);this.k=2;this.filter='';this.tab=0;this.el.scrollIntoView()
  }
  if(cmd==='pattern'){this.tab=2;this.story=1;this.el.scrollIntoView()}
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
  if(cmd!=='mode'&&cmd!=='group')this.locked=false;
  this.drag=null;
  this.render();
 } 
 render(){
  const {tab,k}=this;
  this.el.innerHTML=`<nav>${['一船同纹','器形解构','器形演变','形纹相映'].map((s,i)=>button('tab:'+((i+3)%4),'0'+(i+1)+'　'+s,(i+3)%4===tab)).join('')}</nav>
  ${tab===3?'<div class="sea"></div>':tab===2?this.patterns():`<div class="fs-tools"><div>${parts.map((s,i)=>button('part:'+i,s,i===k)).join('')}</div><span>${metrics[k]}　·　照片估算</span></div>
  ${tab?this.evolution():this.pair()}`}
  <details class="fs-method"><summary>样本和读图方法</summary>从 172 条瓶类记录中选取 ${this.all.length} 件侧面轮廓清楚的样本。在照片上标记口沿、口下、颈肩交界、肩下、腹部最宽处、近足和底部，以中轴对称拟合外形，沿高度取 101 个截面。各部位的分界为观察估计。形态名称是本页的分组简称。按全形腹宽比 42/60%、口沿与口下宽比 120/160%、颈长比 10/24%、肩高比 12/20%、腹部最宽位置 45/65%、足高比 8/13% 各划分三档。相似器按所选区段的半宽差绝对值均值由小到大排列。年代按起止年中点分组。尺寸以馆藏字段为准，纹饰色带标记画面中的观察范围。</details>`;
  if(tab===3){
   this.el.querySelector('.fs-method').remove();
   this.sea.mount(this.el.querySelector('.sea'),omit=>this.onBowls(omit));
  }
  if(!tab)this.measure(this.pos);
  if(tab===2)this.zoom();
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
  const cols=eras.map((label,g)=>{
   const rows=pool.filter(p=>p.group===g),med=quantile(rows,.5);
   if(!rows.length)return '<span>'+label+'<small>暂无样本</small></span>';
   const representative=rows.slice().sort((x,y)=>distance({w:med},x,0)-distance({w:med},y,0))[0];
   const lines=rows.map(p=>`<path d="${shape(p.w)}" stroke="#315d72" opacity=".26" stroke-width=".55" fill="none"/>${k?`<path d="${shape(p.w,...range(p,k))}" fill="#b6643e33"/>`:''}`).join('');
   const middle=rows.length>=5?`<path fill-rule="evenodd" d="${shape(quantile(rows,.25))} ${shape(quantile(rows,.75))}" fill="#518c9c40"/><path d="${shape(med)}" stroke="${blue}" fill="none" stroke-width="1.1"/>`:'';
   const vs=rows.map(p=>p.metrics[k]).sort((a,b)=>a-b);
   return button('group:'+g,`<span>${label}</span><svg viewBox="-54 -6 108 115">${this.mode==='轮廓'?lines+middle:''}</svg>
   ${this.mode==='轮廓'?'':vessel(representative,blue,k,this.mode,'rep')}
   <small>${rows.length} 件 · ${vs.length>=5?'中位 '+pct((vs[Math.floor(vs.length/2)]+vs[Math.floor((vs.length-1)/2)])/2):'逐件看'}</small>`.replace('<svg viewBox="-54 -6 108 115"></svg>',''),groups.includes(g))
  }).join('');
  const points=list.map(p=>({p,x:Math.round((50/p.r[4]-1)*205+58),y:Math.round(p.y[4]*2.65+12)}));
  const sample=this.rows.filter(x=>['瓶','壶罐','碗','盘碟'].includes(data[x.mainId]?.[0])&&data[x.mainId][1]&&data[x.mainId][2]&&(!groups.length||groups.includes(era((x.start+x.end)/2))));
  return `<div class="fs-rule">历代瓶影　<div>${[...new Set(this.all.slice().sort((a,b)=>a.metrics[k]-b.metrics[k]).map(p=>describe(p,k)))].map(t=>button("filter:"+t,t,this.filter===t)).join("")}</div>${button('all','全部时期',!groups.length)} <div>${['轮廓','剪影','实物'].map(m=>button('mode:'+m,m,m===this.mode)).join('')}</div></div>
  <div class="fs-cols">${cols}</div>
  <small>${this.mode==='轮廓'?'细线为单件，深蓝为中位轮廓，浅蓝带为中间 50% 的范围。少于 5 件只画单件。':'每期展示与中位轮廓最接近的一件。'} 点选一至两个时期，比较下方 ${list.length} 件样本。</small>
  <div class="fs-analysis"><section><h2>最宽处在哪里？</h2>
  <small>横向越靠右越修长，纵向越靠下，腹部最宽处越低。拖动框选，点选圆点与 ${a.name} 对读。</small>
  <svg class="fs-map" viewBox="0 0 720 330"><rect width="0" height="0" fill="#22557916" stroke="#225579" pointer-events="none"/>
  ${[0,25,50,75,100].map(v=>`<path d="M48 ${12+v*2.65}H708" stroke="#dedad0"/><text x="4" y="${17+v*2.65}">${v}%</text>`).join('')}
  ${[1,2,3,4].map(v=>`<text x="${58+(v-1)*205}" y="300">${v}</text>`).join('')}<text x="560" y="301">器高 / 腹宽 →</text>
  ${points.map(({p,x,y})=>`<circle tabindex="0" role="button" data-f="compare:${p.id}" cx="${x}" cy="${y}" r="7" fill="${[blue,'#538980','#bc8940',rust,'#82698b','#535046'][p.group]}" aria-label="${p.name} ${p.id} · ${eras[p.group]} · 最宽处 ${pct(p.y[4])}"/>`).join('')}</svg>
  <div class="fs-legend">${eras.map((s,i)=>`<span style="color:${[blue,'#538980','#bc8940',rust,'#82698b','#535046'][i]}">● ${s}</span>`).join('')}</div></section>
  <section><h2>${parts[k]}对照 · <span class="fs-total">${list.length}</span> 件</h2>${button("clear","清除框选")}<small>按${metrics[k]}从小到大排列，点选进入双器对读</small>
  <p hidden class="fs-empty">框内没有器物，请重新框选或清除框选。</p><div class="fs-results">${list.sort((x,y)=>x.metrics[k]-y.metrics[k]).map(p=>button('compare:'+p.id,vessel(p,blue,k,this.mode,'res')+'<small>'+p.id+' · '+pct(p.metrics[k])+'</small>')).join('')}</div></section></div>
  <details class="fs-method"><summary>查看馆藏实测尺寸 · ${sample.length} 条</summary>横轴为直径，纵轴为高度，单位为厘米。选择点查看实物。仅取同时记载英文 Height 与 Diameter 的厘米尺寸。
  ${sizeChart(sample)}</details><output class="fs-tip" hidden></output>`;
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
  <div class="fs-rule">文字中的花卉 <small>点选器类查看对应实物</small></div><div class="fs-bars">${['瓶','碗','盘碟','壶罐'].map(t=>{
   const rows=this.rows.filter(x=>data[x.mainId]?.[0]===t),n=rows.filter(x=>x.motifs.includes('花卉')).length;
   return button('flowers:'+t,`${t}　${n}/${rows.length}　${(100*n/rows.length).toFixed(1)}%<i style="--n:${100*n/rows.length}%"></i>`)
  }).join('')}</div>`;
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
 return `<svg class="fs-map" viewBox="0 0 720 310"><path d="M45 8V277H705 M45 277L705 8" fill="none" stroke="#aaa"/>
 ${[0,.25,.5,.75,1].map(v=>`<text x="1" y="${282-269*v}">${(max*v).toFixed(1)}</text><text x="${37+650*v}" y="302">${(max*v).toFixed(1)}</text>`).join('')}
 ${rows.map(x=>{const [t,h,w]=data[x.mainId];return `<circle tabindex="0" role="button" data-object="${x.id}" aria-label="${t} ${x.mainId} · 高 ${h} cm · 直径 ${w} cm" cx="${45+660*w/max}" cy="${277-269*h/max}" r="5" fill="${blue}"/>`}).join('')}</svg>`;
}


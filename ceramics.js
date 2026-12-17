import {inWreck} from './camau.js';
import {FormStudy} from './form-study.js';
import data from './ceramic-data.js';
import {profiles} from './ceramic-profiles.js';
import {escapeHTML as h} from './lib.js';

const periods=['公元前','1–599','600–959','960–1279','1280–1367','1368–1643','1644–1911','1912至今','年代待考'];
const types=['瓶','碗','盘碟','杯盏','壶罐','塑像','砖瓦','残片','其他'];
export function period(x){
 if(!Number.isFinite(x.start)||!Number.isFinite(x.end))return 8;
 const y=(x.start+x.end)/2;
 return [0,600,960,1280,1368,1644,1912,Infinity].findIndex(n=>y<n);
}
const num=i=>String(i+1).padStart(2,'0');
const photo=(p,key,small=false)=>`<svg viewBox="0 0 160 220" aria-hidden="true"><defs><clipPath id="c${key}"><path d="${p.path}"/></clipPath></defs><image width="160" height="220" preserveAspectRatio="xMidYMid meet" href="${small?p.x.thumbnail:p.x.image}" clip-path="url(#c${key})"/></svg>`;
function trace(p,scale,color){
 const s=180/(p.bottom-p.top)*scale;
 return `<path d="${p.path}" transform="translate(110 198) scale(${s}) translate(-80 -${p.bottom})" stroke="${color}" stroke-width="1.65" vector-effect="non-scaling-stroke" fill="${color}" fill-opacity=".075"/>`;
}
export class CeramicForms{
 constructor(root,items){
  this.rows=items.filter(x=>x.material==='陶瓷');
  const byId=new Map(this.rows.map(x=>[+x.mainId,x]));
  this.samples=profiles.filter(([id])=>byId.has(id)).map(([id,name,date,place,note,top,bottom,path])=>({id,name,date,place,note,top,bottom,path,x:byId.get(id),height:data[id][1]}));
  if(this.samples.length<2){root.innerHTML='<p class="loading">瓶器样本未能加载</p>';return}
  this.i=Math.min(8,this.samples.length-1);this.j=this.samples.length>8?6:0;
  this.motif='';this.cell='';this.offset=0;
  root.innerHTML=`<article class="cf">
   <header><a href="#home">万象同纹</a><span>陶瓷形谱</span><button data-cf="down">器形与纹样　↓</button></header>
   <div class="fs"></div><details class="fs-old"><summary>十器精读 · 馆藏尺寸与轮廓</summary><section class="cf-stage" aria-label="瓶器比较"></section>
   <div class="cf-band"><span>十器对读</span><i></i><small>按年代排列　·　点选换器</small></div>
   <div class="cf-strip">${this.samples.map((p,k)=>`<button data-cf="pick" data-k="${k}" aria-label="${p.name} ${p.date}">${photo(p,k,true)}<span>${['前3世纪','7世纪','960','1025','1100','1200','1300','1368','1700','2012'][k]}</span></button>`).join('')}</div>
   </details><section class="cf-survey"><div class="cf-band">器形与纹样<i></i><button data-cf="reset">清除筛选 ↺</button></div>
   <h2>同一种纹样，落在哪些器物上？</h2>
   <p>从 ${this.rows.length.toLocaleString('en-US')} 条陶瓷记录里选一种纹样，再点选色块，查看这一时期的实物。</p>
   <div class="cf-scope"></div><div class="cf-tags"></div><div class="cf-reading" aria-live="polite"></div><div class="cf-scroll"><div class="cf-grid"></div></div>
   <p class="cf-key">颜色越深，记录越多。年代按起止年中点分组，各时段跨度不同。</p>
   <details><summary>器类和纹样如何划分？</summary>优先查找英文分类，再查藏品英文名。残片单列，其余按瓶、碗、盘碟、杯盏、壶罐、塑像、砖瓦的顺序取首个匹配类别，其余归入其他。纹样来自名称和描述等文字，一件器物可以有多种纹样。上方十件瓶器的轮廓依照片描绘，高度来自馆藏尺寸。</details>
   <div class="cf-band cf-count" aria-live="polite"></div><div class="cf-gallery"></div>
   <div class="cf-nav"><button data-cf="prev">← 上一组</button><span></span><button data-cf="next">下一组 →</button></div></section>
  </article>`;
  this.el=root.querySelector('.cf');
  this.el.onclick=e=>{const b=e.target.closest('[data-cf]');if(b)this.act(b)};
  this.el.onchange=e=>{if(e.target.matches('.cf-stage select')){this.j=+e.target.value;this.stage();this.q('select').focus({preventScroll:true})}};
  this.stage();this.matrix();
  this.study=new FormStudy(this.q('.fs'),this.rows);
  this.study.onBowls=omit=>{this.omit=omit;this.motif='人物';this.cell='';this.selectedType='碗';this.offset=0;this.matrix();this.q('.cf-count').scrollIntoView({block:'center'})};
  this.study.onFlower=t=>{this.omit=false;this.motif='花卉';this.cell='';this.selectedType=t;this.offset=0;this.matrix();this.q('.cf-survey').scrollIntoView()};
  this.q('.fs-old').ontoggle=()=>this.centerStrip();
 }
 q(s){return this.el.querySelector(s)}
 centerStrip(){
  const strip=this.q('.cf-strip'),active=strip.querySelector('[aria-pressed=true]');
  strip.scrollLeft+=active.getBoundingClientRect().left-strip.getBoundingClientRect().left+(active.offsetWidth-strip.clientWidth)/2;
 }
 destroy(){this.study?.observer.disconnect();if(this.el)this.el.onclick=this.el.onchange=null}
 act(b){
  const {cf,k}=b.dataset;
  if(cf==='down')return this.q('.cf-survey').scrollIntoView();
  if(cf==='pick'||cf==='scale'||cf==='swap'){
   if(cf==='pick'){if(+k===this.j)this.j=this.i;this.i=+k}
   if(cf==='swap')[this.i,this.j]=[this.j,this.i];
   if(cf==='scale')this.real=k==='real';
   this.stage();
   if(cf==='swap')this.centerStrip();
   if(cf!=='pick')this.q('[data-cf="'+cf+'"]'+(k?'[data-k="'+k+'"]':'')).focus({preventScroll:true});
   return;
  }
  if(cf==='prev'||cf==='next'){this.offset+=cf==='next'?10:-10;this.gallery();return}
  if(cf==='reset'){this.selectedType='';this.omit=false}if(cf==='tag'){this.motif=k;this.cell=''}
  if(cf==='cell')this.cell=this.cell===k?'':k;
  if(cf==='reset')this.cell=this.motif='';
  this.offset=0;this.matrix();
  if(k!==undefined)this.q('[data-cf="'+cf+'"][data-k="'+k+'"]')?.focus({preventScroll:true});
 }
 stage(){
  const a=this.samples[this.i],b=this.samples[this.j],max=Math.max(a.height,b.height);
  this.q('.cf-stage').innerHTML=`
  <div class="cf-info" aria-live="polite"><div class="cf-no">瓶器卷　/　${num(this.i)} — ${num(this.samples.length-1)}</div>
  <h1>${a.name}</h1><div class="cf-date">${a.place}　·　${a.date}</div>
  <p>${a.note}</p><button class="cf-open" data-object="${a.x.id}">查看藏品　↗</button></div>
  <button class="cf-focus" data-object="${a.x.id}" aria-label="查看${a.name}原图与详情"><i></i>${photo(a,'hero')}<span>高 ${a.height} cm</span></button>
  <div class="cf-compare"><div class="cf-mode"><button data-cf="scale" data-k="same" aria-pressed="${!this.real}">等高看形</button><button data-cf="scale" data-k="real" aria-pressed="${!!this.real}">按实高比</button></div>
  <svg viewBox="0 0 220 216" role="img" aria-label="${a.name}与${b.name}的轮廓叠图">
  <path d="M110 6V205 M20 18H200 M20 63H200 M20 108H200 M20 153H200" stroke="#c9c4b9" stroke-dasharray="2 4" fill="none"/>
  <path d="M15 198H205" stroke="#bdb6a7"/>${trace(b,this.real?b.height/max:1,'#af5739')}${trace(a,this.real?a.height/max:1,'#23567d')}</svg>
  <div class="cf-legend"><b>${a.name}</b><span>${a.height} cm</span></div>
  <div class="cf-legend alt"><select aria-label="选择参照瓶器">${this.samples.map((p,k)=>`<option value="${k}" ${this.j===k?'selected':''} ${this.i===k?'disabled':''}>${p.name}</option>`).join('')}</select><span>${b.height} cm</span></div>
  <button class="cf-swap" data-cf="swap">⇄　交换两器</button></div>`;
  this.el.querySelectorAll('[data-cf="pick"]').forEach((btn,i)=>btn.setAttribute('aria-pressed',this.i===i));
 }
 matrix(){
  const scope=this.rows.filter(x=>(!this.omit||!inWreck(x))&&(!this.selectedType||data[x.mainId][0]===this.selectedType));
  this.q('.cf-scope').innerHTML=this.selectedType?'<button data-cf="reset">当前范围 · '+this.selectedType+(this.omit?'（移出沉船组）':'')+'　× 恢复全部</button>':'';
  const tags=[...new Set(scope.flatMap(x=>x.motifs))].map(m=>[m,scope.filter(x=>x.motifs.includes(m)).length]).sort((a,b)=>b[1]-a[1]);
  this.q('.cf-tags').innerHTML=[['',scope.length],...tags].map(([m,n])=>`<button data-cf="tag" data-k="${h(m)}" aria-pressed="${this.motif===m}">${h(m)||'全部'} <small>${n}</small></button>`).join('');
  const rows=scope.filter(x=>!this.motif||x.motifs.includes(this.motif)),groups=new Map();
  for(const x of rows){
   const key=(data[x.mainId]?.[0]||'其他')+'-'+period(x);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(x);
  }
  const [top,records]=[...groups].sort((a,b)=>b[1].length-a[1].length)[0]||['',[]];
  const [type,bin]=(this.cell||top).split('-');
  const count=this.cell?groups.get(this.cell).length:records.length;
  this.q('.cf-reading').textContent=rows.length?(this.cell?'已选':'记录最多的一格')+'　'+periods[bin]+' · '+type+'　'+count+' 条，占'+(this.motif||'全部陶瓷')+'记录的 '+(100*count/rows.length).toFixed(1)+'%':'暂无记录';
  const peak=Math.max(1,...Array.from(groups.values(),g=>g.length));
  this.q('.cf-grid').innerHTML='<span>器类</span>'+periods.map(t=>'<span>'+t+'</span>').join('')+types.map(t=>'<span>'+t+'</span>'+periods.map((p,i)=>{
   const key=t+'-'+i,n=groups.get(key)?.length||0,v=Math.sqrt(n/peak);
   return `<button data-cf="cell" data-k="${key}" aria-label="${p} ${t} ${n}条" aria-pressed="${key===this.cell}" ${n?'':'disabled'} style="background:rgba(26,75,111,${n ? .09+.9*v : .025});color:${v>.58?'white':'#183b55'}">${n||'·'}</button>`
  }).join('')).join('');
  this.matches=groups.get(this.cell)||(this.selectedType?rows.filter(x=>data[x.mainId][0]===this.selectedType):rows);this.gallery();
 }
 gallery(){
  const [t,i]=this.cell.split('-'),n=this.matches.length;
  this.q('.cf-count').textContent=(this.omit?'已移出沉船组 · ':'')+[this.motif,t||this.selectedType,periods[i]].filter(Boolean).join(' · ')+(this.motif||t||this.selectedType?'　':'全部陶瓷　')+n+' 条';
  this.q('.cf-gallery').innerHTML=this.matches.slice(this.offset,this.offset+10).map(x=>`<button data-object="${x.id}"><img loading="lazy" src="${x.thumbnail}" alt=""><span>${h(x.title)}</span><small>${h(x.originalDate||'年代待考')}</small></button>`).join('');
  this.q('.cf-nav span').textContent=(this.offset/10+1)+' / '+Math.ceil(n/10);
  this.q('[data-cf="prev"]').disabled=!this.offset;this.q('[data-cf="next"]').disabled=this.offset+10>=n;
 }
}

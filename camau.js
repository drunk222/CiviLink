import {align,compareAll} from './ceramic-distance.js';
import samples from './camau-data.js';
import data from './ceramic-data.js';

const btn=(cmd,label,pressed=false)=>`<button data-sea="${cmd}" aria-pressed="${pressed}">${label}</button>`;
export const inWreck=x=>Object.hasOwn(samples,x.mainId);
export function countBowls(rows,exclude){
 const bowls=rows.filter(x=>data[x.mainId]?.[0]==='碗'&&(!exclude||!inWreck(x)));
 return [bowls.filter(x=>x.motifs.includes('人物')).length,bowls.length];
}
function ring(x,side,sector){
 const [u,v,r,blue,angles]=samples[x.mainId];
 const path=(i,radius,span)=>{
  const xy=t=>[radius*Math.sin(t*Math.PI/12),-radius*Math.cos(t*Math.PI/12)].join(',');
  return 'M'+xy(i)+' A'+radius+' '+radius+' 0 0 1 '+xy(i+span)
 };
 return `<section class="sea-piece">
 <svg viewBox="-124 -124 248 248" aria-label="托碟 ${x.mainId} 的蓝色分布">
 <defs><clipPath id="plate${side}"><circle r="94"/></clipPath></defs>
 <image href="${x.image}" x="${-94*u/r}" y="${-94*v/r}" width="${37600/r}" height="${28200/r}" clip-path="url(#plate${side})"/>
 <circle r="94" fill="none" stroke="#bdb39d" stroke-width=".6"/>
 ${angles.map((n,i)=>`<g data-sea="sector:${i}" tabindex="0" role="button" aria-label="${i*15} 至 ${(i+1)*15} 度 蓝色 ${n}%">
 <path d="${path(i+.045,108,.91)}" stroke="transparent" stroke-width="27" fill="none"/>
 <path class="sea-arc" d="${path(i+.045,101+n*.108,.91)}" stroke="#215375" stroke-width="${1+n*.216}" stroke-opacity="${.3+n*.007}" fill="none"/>
 </g>`).join('')}
 <path class="sea-ray" d="M0 0 L0 -80 A80 80 0 0 1 20.71 -77.27Z" fill="#fff6d522" stroke="#bf6637" stroke-width=".8" transform="rotate(${sector*15})"/>
 </svg>
 <div class="sea-name"><button data-object="${x.id}">${x.mainId}　↗</button><span>碟面 ${blue}%</span></div>
 </section>`
}
export class SeaStudy{
 constructor(rows){
  this.medians=Array.from({length:24},(_,i)=>Object.values(samples).map(x=>x[4][i]).sort((a,b)=>a-b)[42]);
  this.rows=rows;this.group=rows.filter(inWreck);this.a='58640';this.b='58655';this.side='b';this.sector=9;this.order='ink';this.omit=false;
  this.get=id=>this.group.find(x=>x.mainId===id);
 }
 mount(root,onList){
  this.root=root;
  root.onclick=e=>{
   const el=e.target.closest('[data-sea]');if(!el)return;
   const [what,key]=el.dataset.sea.split(':');
   if(what==='match'){
    const pair=key==='near'?this.pairs[0]:this.pairs.at(-1);
    this.a=pair.a;this.b=pair.b;this.draw();this.strip();return
   }
   if(what==='neighbor'){this.b=key;this.draw();this.strip();return}
   if(what==='sector'){this.highlight(+key);return}
   if(what==='step'){this.highlight((this.sector+Number(key)+24)%24);return}
   if(what==='list'){onList(this.omit);root.querySelector('.sea-list').scrollIntoView({block:'nearest'});return}
   if(what==='omit'){this.omit=!this.omit;this.stats();root.querySelector('.sea-list').replaceChildren();return}
   if(what==='layout'){this.round=!this.round;this.layout();return}
   if(what==='side'){this.side=key;this.strip();return}
   if(what==='sort'){this.order=key;this.strip();return}
   if(what==='diff'){
    const diff=samples[this.a][4].map((z,i)=>Math.abs(z-samples[this.b][4][i]));
    this.highlight(diff.indexOf(Math.max(...diff)));return
   }
   if(what==='pick'){
    const other=this.side==='a'?'b':'a';
    if(this[other]===key)this[other]=this[this.side];
    this[this.side]=key;root.querySelector(".sea-options").value=key;this.draw();
    this.root.querySelectorAll('[data-sea^="pick:"]').forEach(b=>this.mark(b));
    this.cursors();
   }
  };
  const point=e=>{
   const rect=e.target.getBoundingClientRect();
   const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   const radius=Math.hypot(x-.5,y-.5)*800;
   if(this.round&&(radius<52||radius>=392)){root.querySelector('.sea-pop').hidden=true;return}
   const col=this.round?Math.floor((radius-52)/4):Math.min(84,Math.max(0,Math.floor(85*x)));
   const row=this.round?Math.floor((Math.atan2(x-.5,.5-y)/Math.PI*12+24)%24):Math.min(23,Math.max(0,Math.floor(24*y)));
   const id=this.ids[col];
   root.querySelector('.sea-stack').style.setProperty('--cursor',(col+.5)*100/85+'%');
   const tip=root.querySelector('.sea-pop'),[u,v,r]=samples[id];
   const plate=tip.querySelector('svg');
   plate.setAttribute('viewBox',[u-r,v-r,2*r,2*r].join(' '));
   if(tip.dataset.id!==id){tip.dataset.id=id;tip.querySelector('image').setAttribute('href',this.get(id).thumbnail)}
   tip.querySelector('path').setAttribute('transform','translate('+u+' '+v+') rotate('+row*15+') scale('+r/100+')');
   tip.querySelector('span').textContent=id+' · '+samples[id][4][row]+'%';
   tip.style.left=Math.min(innerWidth-151,Math.max(5,e.clientX+(e.clientX>innerWidth/2?-162:22)))+'px';
   tip.style.top=Math.max(6,Math.min(innerHeight-179,e.clientY-87))+'px';tip.hidden=false;
   this.highlight(row);root.querySelector('.sea-hover').textContent='编号 '+id+'　'+row*15+'°–'+(row+1)*15+'°　蓝色 '+samples[id][4][row]+'%　整组中位数 '+this.medians[row]+'%';
   return id
  };
  root.onchange=e=>{if(e.target.matches('.sea-options'))root.querySelector('[data-sea="pick:'+e.target.value+'"]').click()};
  root.onpointerout=e=>{if(e.target.matches('canvas')){root.querySelector('.sea-pop').hidden=true;root.querySelector('.sea-stack').style.removeProperty('--cursor')}};
  root.onpointermove=e=>{if(e.target.matches('canvas'))point(e)};
  root.onpointerdown=e=>{if(e.target.matches('canvas')){
   const id=point(e);if(id)root.querySelector('[data-sea="pick:'+id+'"]').click();
  }};
  root.onpointerover=root.onfocusin=e=>{
   const hit=e.target.closest('[data-sea^="sector:"]');
   if(hit)this.highlight(+hit.dataset.sea.split(':')[1]);
  };
  root.onkeydown=e=>{
   if(!e.target.closest('g[data-sea]'))return;
   if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();e.target.closest('svg').querySelectorAll('g')[(this.sector+(e.key==='ArrowRight'?1:23))%24].focus();
   }
  };
  this.pairs??=compareAll(samples);
  root.innerHTML=`<div class="sea-lead"><div><small>金瓯沉船　 /　约 1725 年　·　中国制作，越南海域发现</small><h2>一船茶碗，八十五幅水景</h2></div>
  <p>这批茶碗的馆藏直径都是 6.5 厘米，主题词也都写着“人物、舟、桥”。把同框的托碟放大，看看青花在哪些地方最密。</p></div>
  <div class="sea-stage"><div class="sea-pair"></div><div class="sea-distance"></div></div>
  <div class="sea-choose"></div><div class="sea-track"></div>
  <div class="sea-fold"><h3>一圈青花，二十四个方向</h3><button data-sea="layout"></button><p class="sea-guide"></p>
  <canvas class="sea-round" width="800" height="800" hidden aria-label="由内向外排列的 85 件托碟"></canvas>
  <div class="sea-chart"><div class="sea-axis"><span>上 0°</span><span>右 90°</span><span>下 180°</span><span>左 270°</span><span>上 360°</span></div>
  <div class="sea-scroll"><div class="sea-stack"><svg class="ink-wave" viewBox="0 0 1020 70" preserveAspectRatio="none"></svg><div class="sea-field"><canvas width="1020" height="240" role="img" aria-label="85 件托碟与 24 个方向的蓝色分布。也可用编号和方向按钮选择。"></canvas><i></i><b></b><b></b></div><div class="ink-band"></div></div></div></div>
  <div class="sea-scale"><span class="sea-hover"></span><span>0%　<em></em>　100%</span></div>
  <p>按照片摆放方向统计，整组里，右下方 135°–150° 的蓝色占比中位数为 ${this.medians[9]}%，右上方 60°–75° 为 ${this.medians[4]}%。沿这两个方向回看碟面，比较近岸的人物、树干与水面留白。 ${btn('sector:9','看右下方')} ${btn('sector:4','看右上方')}</p></div>
  <div class="sea-pop" hidden><svg><image width="400" height="300"/><path d="M0 0 L0 -85 A85 85 0 0 1 22 -82.1Z" fill="#ffc45866" stroke="#b05528" stroke-width="1.8"/></svg><span></span></div>
  <aside class="sea-stats"></aside><div class="sea-list"></div>
  `;
  root.insertAdjacentHTML('beforeend','<a class="voyage-link" href="#journeys">从金瓯沉船出发，继续看陶瓷远行 ↗</a>');
  this.draw();this.stats();this.strip();this.layout();
 }
 layout(){
  this.root.querySelector('.sea-chart').hidden=!!this.round;
  this.root.querySelector('.sea-round').hidden=!this.round;
  this.root.querySelector('[data-sea="layout"]').textContent=this.round?'展开为矩形 ↗':'收拢为圆环 ↗';
  this.root.querySelector('.sea-guide').textContent=(this.round?'每圈一件，由内向外对应上方排序。蓝圈为左器，赭圈为右器。':'上方山形为整碟蓝色占比，每列一件，底边为碗身取色。')+'从正上方顺时针每 15° 一格，颜色越深，蓝色占比越高。点选色块换器。';
  this.paintRound();
 }
 paintRound(){
  if(!this.round||!this.ids)return;
  const canvas=this.root.querySelector('.sea-round'),ctx=canvas.getContext('2d');
  if(this.cachedIds!==this.ids){
   this.cachedIds=this.ids;
   this.base=document.createElement('canvas');this.base.width=this.base.height=800;
   const g=this.base.getContext('2d');
   g.fillStyle='#fcfaf7';g.fillRect(0,0,800,800);
   this.ids.forEach((id,j)=>samples[id][4].forEach((v,i)=>{
    g.beginPath();g.arc(400,400,54+j*4,(i-6)*Math.PI/12,(i-5)*Math.PI/12);
    g.lineWidth=4;g.strokeStyle='rgba(10,61,105,'+v/100+')';g.stroke();
   }));
  }
  ctx.drawImage(this.base,0,0);
  [this.a,this.b].forEach((id,i)=>{
   ctx.beginPath();ctx.arc(400,400,54+4*this.ids.indexOf(id),0,2*Math.PI);
   ctx.lineWidth=2;ctx.strokeStyle=i?'#a44c30':'#193750';ctx.stroke();
  });
  for(const i of [this.sector,this.sector+1]){
   ctx.beginPath();ctx.moveTo(400,400);ctx.lineTo(400+392*Math.sin(i*Math.PI/12),400-392*Math.cos(i*Math.PI/12));ctx.stroke();
  }
 }
 draw(){
  const a=this.get(this.a),b=this.get(this.b);
  this.root.querySelector('.sea-pair').innerHTML=ring(a,0,this.sector)+ring(b,1,this.sector)+`<div class="sea-read">${btn('step:-1','‹')}<output></output>${btn('step:1','›')}</div><small>本方向整组中位数 <span class="sea-med"></span>　·　${btn("diff","找差异最大的方向 ↗")}</small>`;
  const {score,offset}=align(samples[this.a][4],samples[this.b][4]);
  const nearest=this.pairs.filter(p=>p.a===this.a||p.b===this.a).slice(0,5);
  this.root.querySelector('.sea-distance').innerHTML=`<small>3,570 对托碟　 /　 蓝色分布</small>
   <div>${btn('match:near','最相似')}${btn('match:far','差异最大')}</div>
   <strong>${score.toFixed(2)}</strong> 个百分点
   <p>${offset?'右碟逆时针转 '+offset*15+'° 时差异最小':'原方向差异最小'}</p>
   <svg viewBox="0 0 288 86" aria-label="旋转对齐后的左右碟蓝色占比"><path d="M0 84H288M0 44H288" stroke="#d5c9b0"/>
   ${[this.a,this.b].map((id,j)=>'<polyline fill="none" stroke="'+(j?'#b85832':'#295874')+'" stroke-width="2" points="'+samples[id][4].map((_,i)=>(6+i*12)+','+(84-samples[id][4][(i+j*offset)%24]*.8)).join(' ')+'"/>').join('')}</svg>
   <small>蓝线为左碟，赭线为旋转后的右碟</small>
   <p>与左碟最相近的五件</p>${nearest.map(p=>{
    const id=p.a===this.a?p.b:p.a;
    return btn('neighbor:'+id,'<img src="'+this.get(id).thumbnail+'" alt="'+id+'">'+p.score.toFixed(1),id===this.b)
   }).join('')}`;
  this.highlight(this.sector)
 }
 highlight(i){
  this.sector=i;
  this.paintRound();
  this.root.querySelector('.sea-med').textContent=this.medians[i]+'%';
  this.root.querySelector('.sea-field i').style.top=(100*i/24)+'%';
  this.root.querySelector('.sea-hover').textContent=i*15+'°–'+(i+1)*15+'°　整组中位数 '+this.medians[i]+'%　·　左右两列标记为当前对读样本';
  this.root.querySelectorAll('.sea-piece svg').forEach(svg=>{
   svg.querySelector('.active')?.classList.remove('active');
   svg.querySelectorAll('g')[i].classList.add('active');
   svg.querySelector('.sea-ray').setAttribute('transform','rotate('+i*15+')');
  });
  const l=samples[this.a][4][i],r=samples[this.b][4][i];
  this.root.querySelector('.sea-read output').innerHTML=`<b>${l.toFixed(1)}%</b>　${15*i}°–${15*i+15}°　<b>${r.toFixed(1)}%</b>`;
 }
 stats(){
  const [n,total]=countBowls(this.rows,this.omit);
  this.root.querySelector('.sea-stats').innerHTML=`<h3>碗类记录中，多少提到人物？</h3>
  <div class="sea-stat"><strong>${(n*100/total).toFixed(1)}%</strong>　${n} / ${total} 条</div>
  <div class="sea-dots" aria-label="每点一条碗类记录">${this.rows.filter(x=>data[x.mainId]?.[0]==='碗').sort((a,b)=>Number(inWreck(b))-Number(inWreck(a))||Number(b.motifs.includes('人物'))-Number(a.motifs.includes('人物'))).map(x=>`<i class="${inWreck(x)?this.omit?'gone':'wreck':x.motifs.includes('人物')?'single':''}"></i>`).join('')}</div>
  <small>每点一条碗类记录 · 蓝为沉船组<br>赭色为其余提到人物的记录</small>
  ${btn('omit',this.omit?'恢复 85 条沉船记录':'暂时移出这 85 条',this.omit)}
  <p>${this.omit?'剩下的 96 条里，只有 1 条提到人物。原先接近一半的占比，主要来自同一船货。':'86 条文字提到人物，其中 85 条来自同一艘沉船。把它们暂时移出，比例会怎样变化？'}</p>
  ${btn('list','查看这 '+n+' 条记录 ↘')}`;
 }
 mark(el){
  const id=el.dataset.sea.split(':')[1];
  el.dataset.side=id===this.a?'左':id===this.b?'右':'';
  el.setAttribute('aria-pressed',String(!!el.dataset.side))
 }
 cursors(){
  this.root.querySelectorAll('.sea-field b').forEach((b,i)=>{
   b.style.left=this.ids.indexOf(i?this.b:this.a)*100/85+'%';
   b.dataset.name=i?'右':'左';
  });
 }
 strip(){
  const order=this.order,light=id=>samples[id][5].reduce((s,n,i)=>s+n*[.299,.587,.114][i],0);
  this.root.querySelector('.sea-choose').innerHTML=`<span>换一件对读　${btn('side:a','左侧',this.side==='a')}${btn('side:b','右侧',this.side==='b')}</span><span>排序　${btn('sort:ink','碟面蓝色少 → 多',order==='ink')}${btn('sort:cup','碗身暗 → 明',order==='cup')}</span>`;
  const ids=this.group.map(x=>x.mainId).sort((a,b)=>order==='ink'?samples[a][3]-samples[b][3]:light(a)-light(b));
  this.ids=ids;
  this.root.querySelector('.sea-choose span').insertAdjacentHTML('beforeend','<select class="sea-options" aria-label="按编号选择托碟">'+ids.map(id=>'<option '+(id===this[this.side]?'selected':'')+'>'+id+'</option>').join('')+'</select>');
  const wave=ids.map((id,i)=>(6+i*12)+','+(70-samples[id][3]*1.65)).join(' ');
  this.root.querySelector('.ink-wave').innerHTML='<path d="M0 70L'+wave+'L1020 70Z" fill="#97b4b3" fill-opacity=".48" stroke="#447781" stroke-width="2"/>';
  this.root.querySelector('.ink-band').innerHTML=ids.map(id=>'<i style="background:rgb('+samples[id][5]+')"></i>').join('');
  this.paintRound();
  this.cursors();
  const ctx=this.root.querySelector('.sea-field canvas').getContext('2d');
  ctx.fillStyle='#fcfaf7';ctx.fillRect(0,0,1020,240);
  ids.forEach((id,x)=>samples[id][4].forEach((v,y)=>{
    ctx.fillStyle='rgba(10,61,105,'+v/100+')';ctx.fillRect(x*12,y*10,11,9)
  }));
  const el=this.root.querySelector('.sea-track');
  el.innerHTML=ids.map(id=>{
   const [u,v,r,z,,rgb]=samples[id];
   return `<button data-sea="pick:${id}" aria-label="茶碗 ${id} 蓝色占比 ${z}%"><svg viewBox="${u-r} ${v-r} ${2*r} ${2*r}"><image width="400" height="300" href="${this.get(id).thumbnail}"/></svg><i style="background:rgb(${rgb})"></i><small>${order==='ink'?z+'%':id}</small></button>`
  }).join('');
  el.querySelectorAll('button').forEach(b=>this.mark(b));
  const active=el.querySelector('[data-side="'+(this.side==='a'?'左':'右')+'"]');
  el.scrollLeft+=active.getBoundingClientRect().left-el.getBoundingClientRect().left-el.clientWidth/2+35;
 }
}

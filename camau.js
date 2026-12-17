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
   if(what==='sector'){this.highlight(+key);return}
   if(what==='step'){this.highlight((this.sector+Number(key)+24)%24);return}
   if(what==='list'){onList(this.omit);return}
   if(what==='omit'){this.omit=!this.omit;this.stats();return}
   if(what==='side'){this.side=key;this.strip();return}
   if(what==='sort'){this.order=key;this.strip();return}
   if(what==='diff'){
    const diff=samples[this.a][4].map((z,i)=>Math.abs(z-samples[this.b][4][i]));
    this.highlight(diff.indexOf(Math.max(...diff)));return
   }
   if(what==='pick'){
    const other=this.side==='a'?'b':'a';
    if(this[other]===key)this[other]=this[this.side];
    this[this.side]=key;this.draw();
    this.root.querySelectorAll('[data-sea^="pick:"]').forEach(b=>this.mark(b));
    this.cursors();
   }
  };
  const point=e=>{
   const rect=e.target.getBoundingClientRect();
   const col=Math.min(84,Math.max(0,Math.floor(85*(e.clientX-rect.left)/rect.width)));
   const row=Math.min(23,Math.max(0,Math.floor(24*(e.clientY-rect.top)/rect.height)));
   const id=this.ids[col];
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
  root.onpointerout=e=>{if(e.target.matches('canvas'))root.querySelector('.sea-pop').hidden=true};
  root.onpointermove=e=>{if(e.target.matches('canvas'))point(e)};
  root.onpointerdown=e=>{if(e.target.matches('canvas')){
   const id=point(e);root.querySelector('[data-sea="pick:'+id+'"]').click();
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
  root.innerHTML=`<div class="sea-lead"><div><small>金瓯沉船　 /　约 1725 年　·　中国制作，越南海域发现</small><h2>一船茶碗，八十五幅水景</h2></div>
  <p>这批茶碗的馆藏直径都是 6.5 厘米，主题词也都写着“人物、舟、桥”。把同框的托碟放大，看看青花在哪些地方最密。</p></div>
  <div class="sea-stage"><div class="sea-pair"></div><aside class="sea-stats"></aside></div>
  <div class="sea-choose"></div><div class="sea-track"></div>
  <div class="sea-fold"><h3>把一圈青花展开</h3><p>竖着读一幅碟面，横着比较 85 幅。自正上方顺时针读数，颜色越深，蓝色占比越高。点选色块换器，按上方左右按钮指定位置。</p>
  <div class="sea-chart"><div class="sea-axis"><span>上 0°</span><span>右 90°</span><span>下 180°</span><span>左 270°</span><span>上 360°</span></div>
  <div class="sea-scroll"><div class="sea-field"><canvas width="1020" height="240" role="img" aria-label="85 件托碟与 24 个方向的蓝色分布。也可用缩略图和方向按钮选择。"></canvas><i></i><b></b><b></b></div></div></div>
  <div class="sea-scale"><span class="sea-hover"></span><span>0%　<em></em>　100%</span></div>
  <p>按照片摆放方向统计，整组里，右下方 135°–150° 的蓝色占比中位数为 ${this.medians[9]}%，右上方 60°–75° 为 ${this.medians[4]}%。沿这两个方向回看碟面，比较近岸的人物、树干与水面留白。 ${btn('sector:9','看右下方')} ${btn('sector:4','看右上方')}</p></div>
  <div class="sea-pop" hidden><svg><image width="400" height="300"/><path d="M0 0 L0 -85 A85 85 0 0 1 22 -82.1Z" fill="#ffc45866" stroke="#b05528" stroke-width="1.8"/></svg><span></span></div>
  <div class="sea-source"></div>
  <details class="fs-method"><summary>这 85 条记录与图上的色环是怎么来的？</summary>在 1,211 条陶瓷记录的英文描述里检索 Ca Mau，找到 85 个不同的 V&amp;A 馆藏号。记录提到馆方从沉船收购了 182 件瓷器，此处只统计赛题表中匹配的茶碗。主题词取自 Metadata_EN。移出整组时，分子和分母同时扣除，原记录保留。<br>在每张 400 × 300 像素的照片中定位右侧碟沿，取半径内侧 85% 的圆面，从正上方顺时针分成 24 区。蓝通道高出红通道 32、绿通道 14 以上的像素计为蓝色。色环越厚，该方向蓝色占比越高。碗身色块来自左侧碗壁中心小块的 RGB 中位数。光照、残损和摆放角度都会影响读数。可点编号查看原图。</details>`;
  this.draw();this.stats();this.strip();
 }
 draw(){
  const a=this.get(this.a),b=this.get(this.b);
  this.root.querySelector('.sea-pair').innerHTML=ring(a,0,this.sector)+ring(b,1,this.sector)+`<div class="sea-read">${btn('step:-1','‹')}<output></output>${btn('step:1','›')}</div><small>本方向整组中位数 <span class="sea-med"></span>　·　${btn("diff","找差异最大的方向 ↗")}</small>`;
  this.root.querySelector('.sea-source').innerHTML=[a,b].map(x=>`<button data-object="${x.id}"><img src="${x.thumbnail}" alt="茶碗与托碟原图"><span>V&amp;A　${x.accession} ↗<small>茶碗 · ${x.mainId}　直径 6.5 cm</small></span></button>`).join('');
  this.highlight(this.sector)
 }
 highlight(i){
  this.sector=i;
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
  this.cursors();
  const ctx=this.root.querySelector('canvas').getContext('2d');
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

import data from './ceramic-data.js';
import {escapeHTML as h} from './lib.js';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const polar=(r,a)=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)];
function arc(r,R,a,b){
 return 'M'+polar(r,a)+'A'+r+' '+r+' 0 0 1 '+polar(r,b)+'L'+polar(R,b)+'A'+R+' '+R+' 0 0 0 '+polar(R,a)+'Z'
}
function lotus(n,r,half=false){
 return repeat(half?n/2:n,i=>'<path transform="rotate('+(360*i/n+(half?180/n-90:0))+') scale('+r/80+')" d="M0 -78Q-19 -56 0 -46Q19 -56 0 -78ZM0 -70V-54" fill="none" stroke="#dbc38e"/>')
}
export function fanSector(g,title,count,paths,photo,selected,metric){
 const angle=(g-2.5)*28;
 return `<g class="fan-period" transform="rotate(${angle})" data-f="group:${g}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${title}，${count} 件">
 <path class="petal" d="M-30 -130 L-103 -430 Q-96 -505 0 -552 Q96 -505 103 -430 L30 -130Z" fill="${selected?'#e5cead':g%2?'#dee7df':'#ede6d6'}" stroke="#baab84"/>
 <path d="M-90 -423Q-87 -492 0 -540Q87 -492 90 -423M-75 -379Q0 -406 75 -379" stroke="#a48d60" fill="none"/>
 ${repeat(13,i=>'<circle transform="rotate('+((i-6)*1.94)+')" cy="-266" r="'+(i%3?1.6:3)+'" fill="#aa8c55"/>')}
 <path fill="${selected?'#a54c32':g%2?'#476e71':'#234b60'}" d="${arc(138,262,-13.3,13.3)}"/>
 <g fill="#fff8e7" transform="translate(0 -208) rotate(${angle>40?-90:angle< -40?90:0})">
 <text font-size="16" y="-12">${title}</text><text y="13" font-size="18">${count} 件</text></g>
 <svg x="-64" y="-384" width="128" height="112" viewBox="-54 -6 108 115">${paths}</svg>
 ${photo.replace('<svg ','<svg x="-78" y="-521" width="156" height="134" ')}
 <title>${title} · ${metric}</title></g>`
}
export function fan(parts,count,series){
 const max=Math.max(...series.flatMap(s=>s?.values||[]),1);
 const radius=v=>566+v/max*133,angle=i=>(i-2.5)*28;
 const runs=[];
 for(let i=0;i<series.length;i++){
  if((series[i]?.count||0)<5)continue;
  if(!i||(series[i-1]?.count||0)<5)runs.push([]);
  runs.at(-1).push(i);
 }
 // Interpolate the three quantiles together in polar coordinates. Their order is preserved.
 // A broad pale area anchors the curve to the lotus; only the darker band encodes the IQR.
 const curves=runs.map(indices=>{
  const first=indices[0],last=indices.at(-1),start=angle(first)-14,end=angle(last)+14;
  const values=key=>Array.from({length:Math.round(end-start)+1},(_,n)=>{
   const a=start+n,f=Math.max(first,Math.min(last,a/28+2.5)),lo=Math.floor(f),hi=Math.min(last,lo+1),t=f-lo,ease=t*t*(3-2*t);
   return polar(radius(series[lo][key]+(series[hi][key]-series[lo][key])*ease),a);
  });
  const low=values('low'),mid=values('mid'),high=values('high');
  const line=p=>'M'+p.map(v=>v.join(',')).join('L');
  const area=line(mid)+'L'+polar(264,end)+'A264 264 0 0 0 '+polar(264,start)+'Z';
  const band=line(high)+'L'+low.slice().reverse().map(v=>v.join(',')).join('L')+'Z';
  return `<path class="fan-area" d="${area}" fill="url(#fan-area-wash)"/><path class="fan-envelope" d="${band}" fill="#ad6441" opacity=".19"/><path class="fan-median" d="${line(mid)}" stroke="#aa5637" stroke-width="1.7" fill="none"/>`;
 }).join('');
 const trend=series.map((s,i)=>{
  if(!s?.count)return '';
  const a=angle(i),p=polar(radius(s.mid),a);
  if(s.count<5){
   const points=s.values.map(v=>polar(radius(v),a));
   return `<g class="fan-range fan-sparse"><title>${s.label}：${s.values.map(v=>Math.round(v)+'%').join('、')}；少于五件，逐件显示</title><path d="M${points[0]}L${points.at(-1)}" stroke="#ad6441" stroke-width="1"/>${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#aa5637"/>`).join('')}</g>`;
  }
  return `<g class="fan-range" data-f="group:${i}"><title>${s.label}：中间50% ${Math.round(s.low)}%—${Math.round(s.high)}%；中位数 ${Math.round(s.mid)}%</title><circle cx="${p[0]}" cy="${p[1]}" r="${s.selected?5:3.5}" fill="#aa5637"/></g>`;
 }).join('');

 return `<svg class="era-fan" viewBox="-730 -740 1460 754" aria-label="历代瓶影，六片莲瓣从左向右按时期排列，深色范围带表示中间一半样本，淡色面连接莲花与中位线"><defs><linearGradient id="fan-area-wash" gradientUnits="userSpaceOnUse" x1="0" y1="-710" x2="0" y2="-264"><stop offset="0" stop-color="#b8774a" stop-opacity=".2"/><stop offset=".55" stop-color="#c99560" stop-opacity=".11"/><stop offset="1" stop-color="#d7b78a" stop-opacity=".025"/></linearGradient></defs><path d="${arc(536,538,-84,84)}" fill="#b7a277"/>${parts}<g class="fan-distribution" aria-hidden="true" pointer-events="none">${curves}</g>${trend}
 ${repeat(85,i=>'<path transform="rotate('+(-84+i*2)+')" d="M0 -118v-'+(i%7?5:13)+'" stroke="#96743d"/>')}
 <path d="M-110 0 A110 110 0 0 1 110 0Z" fill="#244959"/>${lotus(20,104,true)}
 <text y="-29" fill="#fff8de" font-size="23">${count} 件</text></svg>`
}
const themes=['莲花','花卉','鸟禽','葡萄','人物','龙凤','海浪','几何'];
// Original navigation marks, not tracings of individual objects.
const marks=[
 'M0 13Q-15 3 0 -18Q15 3 0 13ZM0 13Q-17 13 -19 -8Q-12 -6 -7 -1M0 13Q17 13 19 -8Q12 -6 7 -1M-12 17H12',
 'M0 -6C-20 -31 -30 5 -7 0C-31 18 6 30 0 7C16 31 32 -5 7 0C28 -18 -5 -30 0 -6ZM-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0',
 'M-21 7L-6 4Q-15 -1 -16 -16Q-4 -13 3 -4Q9 -16 15 -7L21 -5L15 -3Q9 18 -6 9L-21 7ZM-3 8L-6 16M4 9L2 16',
 'M0 -7Q0 -20 14 -18Q15 -9 0 -10L-5 -19M-14 -3a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M-3 -3a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M-9 7a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M2 7a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M-3 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0',
 'M-6 -12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M-5 -5L-18 7L-11 11L-6 6L-10 17H11L6 6L11 10L18 6L5 -5L-4 5L-5 -5',
 'M-18 -8L-8 -11L-13 -19L-3 -14L6 -18L2 -10C28 -1 -16 4 1 11Q10 16 18 5C18 25 -16 21 -9 4Q-6 -1 3 -3L-12 -2ZM-18 2Q-6 0 -12 10',
 'M-21 11Q-7 11 -5 -4C-1 -22 20 -18 18 -3C10 -13 5 -2 12 3L20 7M-19 17Q-4 17 1 4Q8 15 20 13M-19 4Q-13 3 -12 -5',
 'M-18 -18H18V18H-18ZM-12 0L0 -12L12 0L0 12ZM-4 0L0 -4L4 0L0 4Z'
];
const examples=[[14600,22771],[50065,58989],[37020,76809],[28501],[58640,28428],[14649,17122],[20044,7440],[1402,92182]];
const types=['瓶','碗','盘碟','壶罐','其余'];
const type=x=>types.slice(0,4).includes(data[x.mainId][0])?data[x.mainId][0]:'其余';
const notes=['莲花与花卉在 35 条记录中同时出现。看看同一朵莲如何从瓶腹延伸到碗壁。','在花卉主题中，壶罐占 53 条，瓶占 39 条。比较花枝怎样顺着器身展开。','有 5 条盘碟类记录同时提到花卉与鸟禽。对照景德镇的盘与英国的茶杯和茶托。','只有这只罐命中葡萄。点选下方标签，跟着它去找另外三种纹样。','86 条碗类记录提到人物，其中 85 条来自金瓯沉船。','砖瓦与瓶各有 7 条龙凤记录。观察不同器物上龙身的走向。','13 条记录里有 5 条是瓶，4 条是壶罐。沿器身寻找水波的位置。','一瓶一罐。试着沿口沿与器腹寻找重复的几何图案。'];
function chords(j,group,selected){
 return themes.map((m,i)=>{
  const n=group.filter(x=>x.motifs.includes(m)).length;
  if(i===j||!n)return '';
  const a=polar(84,j*45),b=polar(84,i*45);
  const d='M'+a+'Q0 0 '+b;
  const x=(a[0]+b[0])/4,y=(a[1]+b[1])/4;
  return `<g role="button" tabindex="0" data-f="shared:${i}" aria-label="${themes[j]}与${m}共 ${n} 条"><title>${m} · ${n} 条</title>
  <path d="${d}" stroke="transparent" stroke-width="19" fill="none"/>
  <path d="${d}" fill="none" stroke="${selected===i?'#ec9563':'#f1cf8c'}" stroke-width="${1.5+Math.sqrt(n)}"/>
  <circle cx="${x}" cy="${y}" r="6" fill="#efc781" stroke="#633927"/></g>`
 }).join('')
}
function wedge(j,group,current,active){
 const angle=j*45,link=current.motifs.includes(themes[j]);
 let pics=examples[j].map(id=>group.find(x=>+x.mainId===id)).filter(Boolean);
 if(active&&!pics.includes(current))pics=[current,...pics].slice(0,2);
 return `<g transform="rotate(${angle})">
 <g data-f="theme:${j}" role="button" tabindex="0" aria-label="${themes[j]} ${group.length} 条" aria-pressed="${active}">
 <path class="petal" d="${arc(85,398,-22.2,22.2)}" fill="${active?'#ecdfc4':j%2?'#e6ede8':'#f1eddf'}"/>
 <path d="${arc(86,157,-22,22)}" fill="${active?'#ac4c33':j%2?'#416d73':'#214959'}"/>
 <text transform="translate(0 -122) rotate(${-angle})" fill="white" font-size="24">${themes[j]}</text>
 ${types.map((t,i)=>{
 const a=(i-2)*7,n=group.filter(x=>type(x)===t).length;
 return `<g><title>${t} · ${n} 条</title><path d="${arc(169,231,a-2.35,a+2.35)}" fill="#d8d9c9"/><path d="${arc(169,169+62*n/group.length,a-2.35,a+2.35)}" fill="${active?'#ae5036':'#397583'}"/></g>`
 }).join('')}
 <path transform="translate(-82 -361) rotate(${-angle})" d="${marks[j]}" fill="none" stroke="#986331" stroke-width="2" stroke-linejoin="round"/>
 <text font-size="22" transform="translate(0 -373) rotate(${-angle})">${group.length} 条</text>
 <path d="${arc(402,410,-22,22)}" fill="${link?'#ad4b30':'#c3b391'}"/>
 ${repeat(17,i=>'<path transform="rotate('+((i-8)*2.5)+')" d="M0 -415v-'+(i===8?16:i%4?4:8)+'" stroke="#9a8459"/>')}</g>
 ${pics.map((x,i)=>{
 const a=pics.length===1?0:i*23-11.5;
 return `<g role="button" tabindex="0" aria-label="${h(x.title)}" data-f="theme:${j},${x.mainId}" transform="rotate(${a}) translate(0 -294) rotate(${-angle-a})"><circle r="50" fill="none" stroke="${x===current?'#b74d31':'#ac956c'}" stroke-width="2"/><image x="-47" y="-47" width="94" height="94" clip-path="url(#disc)" preserveAspectRatio="xMidYMid slice" href="${x.thumbnail}"/><title>${h(x.title)}</title></g>`
 }).join('')}</g>`
}
export class MotifWheel {
 constructor(rows){
  this.rows=rows.filter(x=>x.motifs.length);
  this.groups=themes.map(m=>rows.filter(x=>x.motifs.includes(m)));
  this.select('theme','3');
 }
 select(cmd,value){
  const [j,id]=value.split(',');
  if(cmd==='shared'){
   this.shared=this.shared===+j?null:+j;
   this.filter='';this.idx=0;
   this.list=this.shared===null?this.groups[this.j]:this.groups[this.j].filter(y=>y.motifs.includes(themes[j]));
  }else if(cmd==='theme'){
   this.shared=null;
   this.j=+j;this.list=this.groups[this.j];this.filter='';
   this.idx=Math.max(0,this.list.findIndex(x=>+x.mainId===+(id||examples[j][0])));
  }else if(cmd==='kind'){
   this.shared=null;this.filter=types[j]||'';
   this.list=this.groups[this.j].filter(x=>!this.filter||type(x)===this.filter);this.idx=0;
  }else this.idx=(this.idx+Number(j)+this.list.length)%this.list.length;
 }
 html(){
  const {groups,j,idx,list}=this,x=list[idx],g=groups[j];
  const shared=themes.map((m,i)=>({m,i,n:g.filter(x=>x.motifs.includes(m)).length})).filter(o=>o.i!==j&&o.n).sort((a,b)=>b.n-a.n);
  return `<div class="mw"><svg viewBox="-445 -445 890 890" aria-label="八纹图鉴"><defs><clipPath id="disc"><circle r="47"/></clipPath></defs>
  ${groups.map((r,i)=>wedge(i,r,x,i===j)).join('')}
  <circle r="84" fill="#163d51"/>${lotus(16,80)}
  <path d="${marks[j]}" stroke="#e8d0a1" fill="none" opacity=".45" transform="scale(2.1)" stroke-width="1.1"/>
  ${chords(j,g,this.shared)}</svg>
  <section><small>八纹共生　 /　 361 条主题记录</small><h2>${themes[j]} <em>${g.length} 条</em></h2><p>${notes[j]}</p>
  <button class="mw-photo" data-object="${x.id}"><span class="mw-study"><img src="${x.image}" alt="${h(x.title)}"><span class="mw-crop"><img src="${x.image}" alt=""></span></span>${h(x.title)}　${h((x.originalDate||'').split('_x')[0].replace('(made)',''))} ↗</button>
  <div>${x.motifs.map(m=>`<button data-f="theme:${themes.indexOf(m)},${x.mainId}" aria-pressed="${m===themes[j]}">${m}</button>`).join('')}</div>
  <div class="mw-rel">同器共现　${shared.map(({m,i,n})=>`<button data-f="shared:${i}" aria-pressed="${i===this.shared}">${m} · ${n}</button>`).join('')||'暂无其他主题'}</div>
  <div class="mw-pages"><button data-f="kind:-1">全部器类</button><button data-f="leaf:-1" ${list.length===1?'disabled':''}>←</button>${idx+1} / ${list.length}<button data-f="leaf:1" ${list.length===1?'disabled':''}>→</button></div>
  ${types.map((t,i)=>{const n=g.filter(y=>type(y)===t).length;return n?`<button class="mw-bar" data-f="kind:${i}" aria-pressed="${this.filter===t}">${t}<i style="width:${n/g.length*62}%"></i>${n}</button>`:''}).join('')}
  <small>朱红外缘标出同器主题，盘心金线连接共同出现的纹样。</small>
  <div class="deep-links"><button data-f="view:1">一器两地 ↗</button><button data-f="view:2">实物对读 ↗</button></div></section></div>`
 }
}

const paths=[
 [136,'英格兰','内壁的莲瓣以釉下蓝彩绘制，褐釉外壁另有彩绘长脚鸟与花束。'],
 [150,'荷兰','梨形瓶上，橙红色纹饰沿器身盘旋。馆藏分别记载了制作和装饰的年代。'],
 [175,'代尔夫特','梅花与牡丹之间，两只野鸡一栖一飞。沿盘沿向内看，找到花间的蝴蝶。'],
 [176,'荷兰','盘心画山水，人物、鸟禽和花卉围成一圈。'],
 [207,'伦敦','茶壶一侧绘郁金香和玫瑰枝，花叶间还有三只昆虫。'],
 [213,'伦敦','六瓣形茶壶托的边缘向上翻起，花枝和蝴蝶点缀其间。'],
 [56300,'荷兰','记录将瓶身的制作时间与后来的装饰时间分列。'],
 [59283,'伯明翰','沿着壶身观察彩饰的分布，对照馆藏中分别列出的制作与装饰时间。'],
 [50048,'奥格斯堡','景德镇制作的瓶抵达德国后加装了镀金铜座。留意金属与瓷身相接的位置。']
];
export function workshops(by,n){
 const [id,place,note]=paths[n],x=by.get(id),mount=id===50048;
 const date=x.originalDate.replaceAll('_x000D_',' ').replace(/\(made\)/ig,' 制作　').replace(/\(decorated\)/ig,' 装饰');
 return `<div class="workshops">
 <button data-object="${x.id}"><img src="${x.image}" alt="${h(x.title)}">查看原图与馆藏记录 ↗</button>
 <section><small>跨地加工　 /　 0${n+1}　共 9 条记录</small><h2>${h(x.title)}</h2>
 <div class="work-route"><span>${mount?'景德镇':'中国'}<small>制作</small></span><i></i><span>${place}<small>${mount?'加装铜座':'装饰'}</small></span></div>
 <p>${note}</p><small>${h(date)}</small></section></div>
 <div class="work-strip">${paths.map(([key,city],i)=>`<button data-f="workshop:${i}" aria-pressed="${i===n}"><img src="${by.get(key).thumbnail}" alt="${key}">${city}</button>`).join('')}</div>`
}

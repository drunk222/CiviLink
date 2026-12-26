import {escapeHTML as h} from './lib.js';
import {PATTERN_RELATIONS,LINEAGE_MOTIFS,lineageLayout,ribbonPath} from './pattern-lineage.js';

// Display regions describe these photographs, not a reconstructed historical object.
export const PATTERN_CASES=[
  {id:'met-451841',name:'葡萄纹青花盘',short:'葡萄与海浪',date:'1525—1550',image:'assets/objects/451841.jpg',source:'https://www.metmuseum.org/art/collection/search/451841',photo:[600,480,90,25,420],intro:'葡萄、花枝与海浪，不同来源的装饰在一只盘中相遇。',parts:[
    {id:'grapes',name:'盘心 · 葡萄',motif:'葡萄',title:'葡萄，在盘心舒展',text:'三组葡萄与卷曲的枝叶构成盘心。馆方将这一设计联系到明代青花瓷。',source:'明代青花设计资源',crop:[175,110,260,245]},
    {id:'flowers',name:'盘壁 · 花枝',motif:'花卉',title:'花枝，围成一圈韵律',text:'花枝环绕盘心，在中心主题与外缘边饰之间形成装饰带。馆方指出盘壁花枝同样借鉴明代青花。',source:'明代青花设计资源',crop:[180,65,260,120]},
    {id:'waves',name:'盘沿 · 海浪',motif:'海浪',title:'海浪，留在器物边缘',text:'盘沿的海浪与山石纹联系到更早的元代瓷器设计。一件作品中，几种设计资源被重新组合。',source:'元代瓷器设计资源',crop:[170,27,280,95]}
  ],observations:{shape:'葡萄果实、叶片与卷须保留可辨认的植物形态。',composition:'中心葡萄、盘壁花枝与盘沿海浪构成三个层次。',color:'蓝色装饰与浅色釉地形成对比，浓淡线条组织细节。',pairing:'葡萄、花枝与海浪并置，馆方指出它们联系到不同时期的中国瓷器设计。'}},
  {id:'met-453599',name:'花卉纹多彩盘',short:'花卉与新色',date:'约1545—1560',image:'assets/objects/453599.jpg',source:'https://www.metmuseum.org/art/collection/search/453599',photo:[467,624,49,130,366],intro:'熟悉的盘沿之内，花卉与新的配色展开另一种表达。',parts:[
    {id:'palmette',name:'盘心 · 棕榈叶饰',motif:'花卉',title:'盘心，长出繁复的叶饰',text:'馆方将中心装饰描述为复杂的大型棕榈叶饰，周围有卷曲的羽状叶片。',source:'馆方对中心叶饰的解读',crop:[155,230,160,170]},
    {id:'flowers',name:'盘壁 · 花卉',motif:'花卉',title:'花枝，带来当地的表达',text:'风信子与郁金香参与构图。馆方将它们联系到16世纪后半叶广泛发展的奥斯曼花卉风格。',source:'奥斯曼花卉风格',crop:[105,290,250,160]},
    {id:'waves',name:'盘沿 · 浪与石',motif:'海浪',title:'盘沿，延续设计的线索',text:'波浪、泡沫与山石组成盘沿装饰，花口轮廓也与中国明代原型有关联。',source:'中国来源的器形与盘沿设计',crop:[130,135,230,85]}
  ],observations:{shape:'大型棕榈叶饰与卷曲的羽状叶片占据盘心，花口边缘强化器形。',composition:'中心叶饰由两侧花枝框起，郁金香位于构图下部，呈现明显方向。',color:'蓝与绿松石色之外，馆方特别指出鼠尾草绿和锰紫的组合。',pairing:'中国来源的器形与盘沿元素，与郁金香、风信子共同出现在一件作品中。'}},
  {id:'met-453324',name:'万花筒纹盘',short:'莲瓣与几何',date:'约1580—1585',image:'assets/objects/453324.jpg',source:'https://www.metmuseum.org/art/collection/search/453324',photo:[560,624,42,68,478],intro:'莲瓣被几何化，向外展开成放射的秩序。',parts:[
    {id:'lotus',name:'盘心 · 放射花心',motif:'莲花',title:'花心，展开几何的秩序',text:'中心图案以放射的方式展开。馆方将作品中的莲瓣变体联系到中国灵感与当地几何设计。',source:'中国灵感与当地几何构图',crop:[175,205,200,200]},
    {id:'petals',name:'盘壁 · 莲瓣变体',motif:'莲花',title:'莲瓣，被重新组织',text:'莲瓣的风格化变体组成层叠的装饰圈。这里可以观察植物形态如何被纳入几何秩序。',source:'馆方对莲瓣几何化的解读',crop:[100,155,350,160]},
    {id:'border',name:'盘沿 · 重复边饰',motif:'几何',title:'重复，把边缘连成一体',text:'沿着外圈观察连续的装饰单元，比较它与中心放射图案之间的重复、间隔和方向。',source:'实物图像的构图观察',crop:[145,70,280,100]}
  ],observations:{shape:'莲瓣被处理为风格化的变体，轮廓成为反复出现的单元。',composition:'从中心向外放射，层叠的环带用重复与对称组织盘面。',color:'钴蓝装饰与浅色釉地相衬，色块与留白强调放射结构。',pairing:'馆方强调中国灵感的莲瓣与当地几何构图之间的结合。'}}
];
const caseById=id=>PATTERN_CASES.find(x=>x.id===id)||PATTERN_CASES[0];
const annulus=(r,inner)=>`M250 ${250-r}a${r} ${r} 0 1 0 0 ${r*2}a${r} ${r} 0 1 0 0 -${r*2}${inner?`M250 ${250-inner}a${inner} ${inner} 0 1 0 0 ${inner*2}a${inner} ${inner} 0 1 0 0 -${inner*2}`:''}`;
export function plateMarkup(item,prefix,interactive=false){
  const [w,ht,x,y,side]=item.photo,s=500/side,ranges=[[158,0],[211,158],[245,211]];
  return `<svg class="pattern-plate ${interactive?'is-interactive':''}" viewBox="0 0 500 500" ${interactive?'role="group"':'role="img"'} aria-label="${h(item.name)}${interactive?'，可探索盘心、盘壁与盘沿':''}"><defs>${ranges.map(([r,inner],i)=>`<clipPath id="${prefix}-${i}"><path d="${annulus(r,inner)}" clip-rule="evenodd"/></clipPath>`).join('')}</defs><circle cx="250" cy="250" r="245" class="plate-ground"/>${ranges.map(([r,inner],i)=>`<g class="plate-layer" ${interactive?`data-ring="${i}" role="button" tabindex="0" aria-label="${h(item.parts[i].name)}" aria-pressed="false" data-study-feature="${item.parts[i].id}"`:''}><g clip-path="url(#${prefix}-${i})"><image href="${item.image}" x="${-x*s}" y="${-y*s}" width="${w*s}" height="${ht*s}" preserveAspectRatio="none"/></g>${interactive?`<path class="plate-hit" d="${annulus(r,inner)}" fill-rule="evenodd"/><path class="plate-highlight" d="${annulus(r,inner)}" fill-rule="evenodd"/>`:''}</g>`).join('')}</svg>`;
}
function cropMarkup(item,part){const [x,y,w,ht]=part.crop;return `<svg viewBox="${x} ${y} ${w} ${ht}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${h(item.name+'，'+part.name+'局部')}"><image href="${item.image}" width="${item.photo[0]}" height="${item.photo[1]}"/></svg>`;}
function heroInfo(item,index){const part=item.parts[index];return `<h2>${part.title}</h2><div class="pattern-detail-crop">${cropMarkup(item,part)}</div><p>${part.text}</p>`;}
function orbitMarkup(){return PATTERN_CASES.flatMap((c,i)=>[0,1].map(j=>`<button class="pattern-orbit orbit-${i*2+j}" data-pattern-case="${c.id}" aria-label="探索${c.name}">${cropMarkup(c,c.parts[j?2:0])}</button>`)).join('');}
function lineageGraph(active){
  const edges=lineageLayout(),positions=[156,362,574];
  const flowLine=(x1,y1,x2,y2)=>{const c=(x2-x1)*.52;return `M${x1},${y1}C${x1+c},${y1} ${x2-c},${y2} ${x2},${y2}`;};
  const flow=edges.map((e,i)=>`<g class="lineage-flow ${e.origin==='local'?'is-local':''}" aria-hidden="true"><path id="lflow-${i}-a" d="${flowLine(147,e.from+e.thickness/2,482,e.middle+e.thickness/2)}"/><path id="lflow-${i}-b" d="${flowLine(580,e.middle+e.thickness/2,935,e.to+e.thickness/2)}"/><circle class="lineage-particle" r="2.6"><animateMotion dur="3.2s" begin="0s" repeatCount="indefinite"><mpath href="#lflow-${i}-a"/></animateMotion></circle><circle class="lineage-particle" r="2.6"><animateMotion dur="3.2s" begin="1.6s" repeatCount="indefinite"><mpath href="#lflow-${i}-b"/></animateMotion></circle></g>`).join('');
  return `<svg class="pattern-river" viewBox="0 0 1200 700" role="group" aria-label="中国设计资源与当地表达，经过六类纹样，连接三件伊兹尼克陶盘。每条等宽色带表示一项有馆方解读支持的装饰联系。"><g aria-hidden="true"><text x="40" y="65" class="river-place">中国</text><text x="40" y="96" class="river-subtitle">青花与莲瓣</text><text x="40" y="476" class="river-place">当地</text><text x="40" y="507" class="river-subtitle">花卉与构图</text><path class="river-origin" d="M145 160v100"/><path class="river-origin river-local" d="M145 541v40"/><text x="951" y="57" class="river-place">伊兹尼克</text><text x="951" y="88" class="river-subtitle">三件陶盘，新的表达</text><text x="40" y="300" class="river-route-hint">青花沿贸易之路远行</text><text x="40" y="328" class="river-route-sub">中国 · 伊兹尼克</text></g>${edges.map(e=>`<g class="river-connection ${e.origin==='local'?'is-local':''} ${e.motif===active?'is-selected':''}" data-lineage-path="${e.motif}" aria-hidden="true"><path d="${ribbonPath(147,e.from,482,e.middle,e.thickness)}"/><path d="${ribbonPath(580,e.middle,935,e.to,e.thickness)}"/></g>`).join('')}${flow}${LINEAGE_MOTIFS.map(m=>`<g class="river-motif ${m.origin==='local'?'is-local':''} ${m.id===active?'is-selected':''}" data-lineage-motif="${m.id}" role="button" tabindex="0" aria-label="探索${m.label}的装饰联系" aria-pressed="${m.id===active}"><rect x="478" y="${m.y-30}" width="106" height="60" rx="30"/><text x="531" y="${m.y+7}" text-anchor="middle">${m.label}</text></g>`).join('')}${PATTERN_CASES.map((c,i)=>`<g class="river-object" data-lineage-object="${c.id}" aria-label="${c.name}"><path class="river-target" d="M938 ${positions[i]-30}v${i?40:60}"/>${plateMarkup(c,'river-'+i).replace('<svg ',`<svg x="957" y="${positions[i]-66}" style="width:132px;height:132px" width="132" height="132" `)}<text x="1100" y="${positions[i]-5}" class="river-object-title">${i===0?'葡萄纹':i===1?'花卉纹':'万花筒'}</text><text x="1100" y="${positions[i]+22}" class="river-object-title">${i===0?'青花盘':i===1?'多彩盘':'纹盘'}</text></g>`).join('')}</svg>`;
}
function mobileLineageGraph(active){
  const motifX={grapes:45,flowers:145,waves:245,lotus:345,garden:130,geometry:280},motifY={grapes:220,flowers:220,waves:220,lotus:220,garden:365,geometry:365},targetX={'met-451841':70,'met-453599':195,'met-453324':320};
  const counts={},origins={china:0,local:0},outputs={};
  const vertical=(x1,y1,x2,y2)=>`M${x1} ${y1}C${x1} ${y1+(y2-y1)*.48} ${x2} ${y2-(y2-y1)*.48} ${x2} ${y2}h8C${x2+8} ${y2-(y2-y1)*.48} ${x1+8} ${y1+(y2-y1)*.48} ${x1+8} ${y1}Z`;
  return `<svg class="pattern-river-mobile" viewBox="0 0 390 710" role="group" aria-label="中国设计资源与当地表达，经过纹样元素，汇入三件伊兹尼克陶盘"><text x="45" y="42" class="river-place">中国</text><text x="265" y="42" class="river-place">当地</text><text x="45" y="72" class="river-subtitle">青花与莲瓣</text><text x="265" y="72" class="river-subtitle">花卉与构图</text>${PATTERN_RELATIONS.map(e=>{const mx=motifX[e.motif]+(counts[e.motif]||0)*8-4;counts[e.motif]=(counts[e.motif]||0)+1;const sx=(e.origin==='china'?50:290)+(origins[e.origin]++)*8,tx=targetX[e.object]+(outputs[e.object]||0)*8-8;outputs[e.object]=(outputs[e.object]||0)+1;return `<g class="river-connection ${e.origin==='local'?'is-local':''} ${e.motif===active?'is-selected':''}" data-lineage-path="${e.motif}" aria-hidden="true"><path d="${vertical(sx,95,mx,motifY[e.motif]-24)}"/><path d="${vertical(mx,motifY[e.motif]+24,tx,555)}"/></g>`;}).join('')}${LINEAGE_MOTIFS.map(m=>`<g class="river-motif ${m.origin==='local'?'is-local':''} ${m.id===active?'is-selected':''}" data-lineage-motif="${m.id}" role="button" tabindex="0" aria-label="探索${m.label}的装饰联系" aria-pressed="${m.id===active}"><rect x="${motifX[m.id]-44}" y="${motifY[m.id]-24}" width="88" height="48" rx="24"/><text x="${motifX[m.id]}" y="${motifY[m.id]+6}" text-anchor="middle">${m.label}</text></g>`).join('')}<text x="195" y="507" class="river-destination" text-anchor="middle">伊兹尼克</text>${PATTERN_CASES.map((c,i)=>`<g class="river-object" data-lineage-object="${c.id}">${plateMarkup(c,'river-phone-'+i).replace('<svg ',`<svg x="${targetX[c.id]-50}" y="555" style="width:100px;height:100px" width="100" height="100" `)}<text x="${targetX[c.id]}" y="681" class="river-object-title" text-anchor="middle">${c.short}</text></g>`).join('')}</svg>`;
}
function detailMarkup(active){
  const motif=LINEAGE_MOTIFS.find(m=>m.id===active)||LINEAGE_MOTIFS[2],edges=PATTERN_RELATIONS.filter(e=>e.motif===motif.id);
  return `<div class="pattern-story-copy"><h3>${motif.sentence}</h3><p>${motif.detail}</p></div><div class="pattern-story-images ${edges.length===1?'is-single':''}">${edges.map((e,i)=>{const item=caseById(e.object);return `<figure><div class="pattern-story-full">${plateMarkup(item,'detail-'+i)}</div><div class="pattern-story-crop">${cropMarkup(item,item.parts[e.part])}</div><figcaption>${item.name}</figcaption></figure>`;}).join('')}</div>`;
}
export function patternsPageMarkup(w){
  const item=caseById(w.views.patternCase),active=LINEAGE_MOTIFS.some(m=>m.id===w.views.patternMotif)?w.views.patternMotif:'waves';
  return `<div class="patterns-experience"><section class="pattern-hero" aria-labelledby="pattern-title"><header class="pattern-page-brand"><span>万象同纹</span><span>纹样共生</span></header><div class="pattern-hero-heading"><h1 id="pattern-title">一器之中，<br>万纹相生。</h1><p>相似的纹样，<br>在不同地方被重新表达。</p></div><div class="pattern-disc-stage">${orbitMarkup()}<div class="pattern-disc-wrap"><div class="pattern-disc" data-pattern-disc>${plateMarkup(item,'hero',true)}</div></div><div class="pattern-disc-caption"><span data-pattern-disc-name>${item.name}</span></div><div class="pattern-part-controls" role="group" aria-label="探索器物部位">${item.parts.map((p,i)=>`<button data-pattern-part="${i}" aria-pressed="${i===0}">${p.name.split(' · ')[0]}</button>`).join('')}</div></div><aside class="pattern-detail" data-pattern-detail aria-label="当前纹样部位">${heroInfo(item,0)}</aside><div class="pattern-hero-bottom"><div class="pattern-case-switcher" role="group" aria-label="切换研究器物">${PATTERN_CASES.map(c=>`<button data-pattern-case="${c.id}" aria-pressed="${item.id===c.id}">${c.short}</button>`).join('')}</div><button class="pattern-scroll" data-pattern-scroll="pattern-lineage" aria-label="继续探索纹样共生">↓</button></div></section><section id="pattern-lineage" class="pattern-lineage" aria-labelledby="lineage-title"><div class="pattern-lineage-heading"><h2 id="lineage-title">纹样相遇，<br>在此共生。</h2><p>葡萄、花枝、海浪与莲瓣，<br>在伊兹尼克的陶盘上，与当地的花卉和构图相融。</p></div><div class="pattern-river-stage" data-pattern-river>${lineageGraph(active)}${mobileLineageGraph(active)}</div><div class="pattern-motif-controls" role="group" aria-label="选择纹样联系">${LINEAGE_MOTIFS.map(m=>`<button data-lineage-motif="${m.id}" aria-pressed="${m.id===active}">${m.label}</button>`).join('')}</div><section class="pattern-story" data-pattern-story aria-live="polite" aria-atomic="true">${detailMarkup(active)}</section></section><div class="pattern-end"><p>同一种灵感，生长出不同的表达。</p></div></div>`;
}

export class PatternExperience{
  constructor(root,{views,onCase}){
    this.onCase=onCase;
    this.root=root;this.views=views;this.item=caseById(views.patternCase);this.index=Number.isInteger(views.patternPart)?Math.max(0,Math.min(2,views.patternPart)):0;this.locked=!!views.patternLocked;this.listeners=[];
    this.reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const on=(el,type,fn)=>{el.addEventListener(type,fn);this.listeners.push(()=>el.removeEventListener(type,fn));};
    this.disc=root.querySelector('[data-pattern-disc]');
    on(this.disc,'pointermove',e=>{if(e.pointerType==='touch')return;const ring=e.target.closest('[data-ring]');if(!this.locked&&ring)this.setPart(Number(ring.dataset.ring));if(!this.reduced){const r=this.disc.getBoundingClientRect();if(r.width&&r.height){this.disc.style.setProperty('--disc-x',`${(e.clientY-r.top-r.height/2)/r.height*-4}deg`);this.disc.style.setProperty('--disc-y',`${(e.clientX-r.left-r.width/2)/r.width*4}deg`);}}});
    on(this.disc,'pointerleave',()=>{this.disc.style.setProperty('--disc-x','0deg');this.disc.style.setProperty('--disc-y','0deg');if(!this.locked)this.setPart(0);});
    on(this.disc,'focusin',e=>{const ring=e.target.closest('[data-ring]');if(ring&&!this.locked)this.setPart(Number(ring.dataset.ring));});
    on(root,'click',e=>this.click(e));
    on(root,'pointerover',e=>{if(e.pointerType==='touch')return;const motif=e.target.closest('[data-lineage-motif]');if(motif)this.setMotif(motif.dataset.lineageMotif,false);});
    on(root,'focusin',e=>{const motif=e.target.closest('[data-lineage-motif]');if(motif)this.setMotif(motif.dataset.lineageMotif,false);});
    on(root,'pointerout',e=>{const motif=e.target.closest('[data-lineage-motif]');if(motif&&!motif.contains(e.relatedTarget))this.setMotif(this.views.patternMotif||'waves',false);});
    on(root,'keydown',e=>{if(e.key==='Escape'){this.locked=false;this.setPart(0);return;}const ring=e.target.closest('[data-ring]'),motif=e.target.closest('[data-lineage-motif]');if(e.key==='Enter'||e.key===' '){if(ring||motif){e.preventDefault();this.click({target:ring||motif});}return;}if(ring&&['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();this.locked=false;this.setPart((Number(ring.dataset.ring)+(e.key==='ArrowLeft'||e.key==='ArrowUp'?2:1))%3);this.disc.querySelector(`[data-ring="${this.index}"]`).focus();}});
    this.setPart(this.index);this.updateCases();this.setMotif(views.patternMotif||'waves');
  }
  setPart(index){if(this.index===index&&this.renderedLocked===this.locked&&this.renderedCase===this.item.id)return;this.index=index;this.views.patternPart=index;this.views.patternLocked=this.locked;this.renderedLocked=this.locked;this.renderedCase=this.item.id;this.disc.querySelectorAll('[data-ring]').forEach((el,i)=>{el.classList.toggle('is-active',i===index);el.setAttribute('aria-pressed',String(i===index&&this.locked));});this.disc.classList.toggle('is-locked',this.locked);this.root.querySelectorAll('[data-pattern-part]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.patternPart)===index)));this.root.querySelector('[data-pattern-detail]').innerHTML=heroInfo(this.item,index);
    if(this.onCase)this.compareParts(index);
  }
  syncPart(){
    const edge=PATTERN_RELATIONS.find(r=>r.object===this.item.id&&r.part===this.index);
    if(edge)this.setMotif(edge.motif);
  }
  compareParts(index){
    const heading=this.root.querySelector('#pattern-title');
    heading.textContent='三只陶盘的'+['盘心','盘壁','盘沿'][index];
    this.root.querySelectorAll('.pattern-case-switcher button').forEach(button=>{
      const item=caseById(button.dataset.patternCase);
      const part=item.parts[index];
      button.innerHTML=cropMarkup(item,part)+h(item.short);
      button.setAttribute('aria-label',item.name+'，'+part.name);
    });
  }
  updateCases(){this.root.querySelectorAll('[data-pattern-case]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.patternCase===this.item.id)));}
  selectCase(id,part=0){this.item=caseById(id);this.views.patternCase=this.item.id;this.locked=false;this.disc.innerHTML=plateMarkup(this.item,'hero',true);this.root.querySelector('[data-pattern-disc-name]').textContent=this.item.name;this.updateCases();this.locked=part!==0;this.setPart(part);
    if(this.onCase){
      this.onCase(this.item);
      this.setMotif({'met-451841':'waves','met-453599':'garden','met-453324':'lotus'}[this.item.id]);
    }
  }
  setMotif(id,updateStory=true){if(!LINEAGE_MOTIFS.some(m=>m.id===id))return;this.root.querySelectorAll('[data-lineage-motif]').forEach(el=>{el.classList.toggle('is-selected',el.dataset.lineageMotif===id);el.setAttribute('aria-pressed',String(el.dataset.lineageMotif===id));});this.root.querySelectorAll('[data-lineage-path]').forEach(el=>el.classList.toggle('is-selected',el.dataset.lineagePath===id));const targets=new Set(PATTERN_RELATIONS.filter(e=>e.motif===id).map(e=>e.object));this.root.querySelectorAll('[data-lineage-object]').forEach(el=>el.classList.toggle('is-selected',targets.has(el.dataset.lineageObject)));if(updateStory&&id!==this.views.patternMotif){this.views.patternMotif=id;this.root.querySelector('[data-pattern-story]').innerHTML=detailMarkup(id);}}
  click(e){const button=e.target.closest('button,[data-ring],[data-lineage-motif]');if(!button){if(e.target.closest('.pattern-hero')&&!e.target.closest('.pattern-detail')){this.locked=false;this.setPart(0);}return;}const d=button.dataset;if(d.patternCase){this.selectCase(d.patternCase,this.onCase?this.index:0);if(this.onCase)this.syncPart();return;}if(d.ring!==undefined||d.patternPart!==undefined){const index=Number(d.ring??d.patternPart);this.locked=!(this.locked&&this.index===index);this.setPart(index);
      if(this.onCase)this.syncPart();
      return;}if(d.patternScroll){this.root.querySelector('#'+d.patternScroll)?.scrollIntoView?.({behavior:this.reduced?'auto':'smooth',block:'start'});return;}if(d.lineageMotif)this.setMotif(d.lineageMotif);}
  destroy(){for(const remove of this.listeners)remove();this.listeners=[];}
}

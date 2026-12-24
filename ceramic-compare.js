import {objectStory} from './ceramic-stories.js';
import {escapeHTML as h} from './lib.js';

const places = {China:'中国',Jingdezhen:'景德镇',Dehua:'德化',Zhejiang:'浙江',Henan:'河南',Hebei:'河北',Handan:'邯郸',Korea:'朝鲜半岛',Iran:'伊朗',Japan:'日本',England:'英格兰',London:'伦敦',Meissen:'迈森',Derby:'德比',Augsburg:'奥格斯堡',Paris:'巴黎',Sweden:'瑞典',Karatsu:'唐津',Iraq:'伊拉克'};
const terms = {carved:'雕刻','blue and white':'青花',stoneware:'炻器',porcelain:'瓷',earthenware:'陶',celadon:'青瓷',glaze:'釉',slip:'化妆土',glazed:'施釉',painted:'彩绘',incised:'刻花',sgraffito:'剔花',gilded:'描金',moulded:'模制',inlaid:'镶嵌'};
const translate = (raw,fallback) => {
  const en = raw?.split('|')[0].trim();
  if(!en || /未提供|未标注|——/.test(en)) return fallback;
  return en.split(/;\s*/).map(s=>terms[s.toLowerCase()]||s).join('、');
};
function facts(o){
  const x=o.x;
  const title=o.id===12657?'龙泉窑青瓷高足杯':o.name||x.title.replace(/\s*·\s*\d+$/,'');
  const date=x.dateLabel.replace(/\s*\(made\)/ig,'').replace(/(\d+)(th|st|nd|rd) century/ig,'$1世纪').replace(/^ca\.\s*/i,'约').replace(/^(约?\d+)-(\d+)$/,'$1—$2年');
  const place=x.place.replace(/_x000D_/g,' ').replace(/England\s*\(decorated\)/i,'英格兰加彩').split(/\s*\(made\)\s*/i).filter(Boolean).map(s=>places[s]||s).join('、');
  const material=translate(x.originalMedium,x.materialLabel||x.material);
  const technique=translate(x.originalTechnique,x.technique);
  const size=[o.h && '高 '+o.h+' cm',o.d && '直径 '+o.d+' cm'].filter(Boolean).join('　');
  return {title,date,place,material,technique,size};
}
function record(o){
  const x=o.x, f=facts(o);
  const entries=[['年代',f.date],['地域',f.place],['材质',f.material],['工艺',f.technique],['尺寸',f.size],['馆藏号',x.accession]];
  return '<dl class="rv-facts">'+entries.filter(([,v])=>v&&v!=='——').map(([k,v])=>'<dt>'+k+'</dt><dd>'+h(v)+'</dd>').join('')+'</dl>';
}
const artwork=(o)=>'<a href="'+h(o.img)+'" target="_blank" rel="noopener">查看原图 ↗</a>';
const nameOf=o=>h(facts(o).title)+' · '+o.id;
const emblem=svg=>'<svg aria-hidden="true" viewBox="-55 -55 110 110">'+svg+'</svg>';
function overlay(a,b){
  function trace(o,color,dashed){
    const side=o.w.map((v,i)=>[v,i]);
    const path=side.concat(side.map(([v,i])=>[-v,i]).reverse()).map(([x,y])=>x.toFixed(2)+','+y).join('L');
    return '<path d="M'+path+'Z" stroke="'+color+'" fill="'+color+'" fill-opacity=".08" stroke-width="1.2" '+(dashed?'stroke-dasharray="3 1.6"':'')+'/>';
  }
  const r=Math.ceil(Math.max(...a.w,...b.w))+5;
  return '<svg class="rv-overlay" role="img" aria-label="两瓶等高轮廓，青色实线为左瓶，赭色虚线为右瓶" viewBox="-'+r+' -3 '+2*r+' 106"><path d="M0 0V100" stroke="#bba77c" stroke-dasharray="1 2"/>'+trace(a,'#176175',false)+trace(b,'#b14c2b',true)+'</svg>';
}

function shapes(a,b,{labels,names,glyph}){
  const same=[],diff=[];
  const cell=(k,side)=>k==null?'<span>未辨</span>':'<span>'+emblem(glyph(k,side))+labels[k]+'</span>';
  const lines=names.map((name,i)=>{
    const l=a.k[i],r=b.k[i],known=l!=null&&r!=null;
    if(known)(l===r?same:diff).push(i);
    return '<div class="rv-feature '+(known&&l!==r?'different':'')+'">'+cell(l,false)+'<b>'+name+'</b>'+cell(r,true)+'</div>';
  }).join('');
  const parts=ids=>ids.map(i=>names[i]).join('、');
  let note=same.length?'两件的'+parts(same)+'相同。':'';
  if(diff.length){
    const i=diff[0];
    note+='两件的'+parts(diff)+'不同。以'+names[i]+'为例，左侧为'+labels[a.k[i]]+'，右侧为'+labels[b.k[i]]+'。';
  }
  if(!note)note='两张照片能辨认的部位不同，暂时无法逐项比较。';
  if(a.w && b.w){
    const index=[1,2,3,4].sort((i,j)=>Math.abs(a.m[j]-b.m[j])-Math.abs(a.m[i]-b.m[i]))[0];
    const key=['','颈长占器高','肩高占器高','从口沿到最宽处占器高','足高占器高'][index];
    note=key+'的比例，左瓶为 '+a.m[index].toFixed(1)+'%，右瓶为 '+b.m[index].toFixed(1)+'%。'+(same.length?'两瓶都是'+same.map(i=>labels[a.k[i]]).join('、')+'。':'');
  }
  return (a.w?'<div class="rv-contours">'+overlay(a,b)+'<div>等高叠合 · 青实线为左，赭虚线为右</div></div>':'')+lines+'<p>'+note+'</p>';
}
function motifs(a,b,{labels,seal}){
  const common=a.k.filter(i=>b.k.includes(i));
  const only=o=>o.k.filter(i=>!common.includes(i));
  const row=(title,keys)=>'<div class="rv-motif-row"><b>'+title+'</b><div>'+(keys.map(i=>'<span>'+emblem(seal(i,false))+labels[i]+'</span>').join('')||'—')+'</div></div>';
  const list=keys=>keys.map(i=>labels[i]).join('、');
  const note=common.length?'两件的馆藏记录都提到'+list(common)+'。':'两件在这八类纹样中没有共同标签。';
  const left=facts(a),right=facts(b);
  const craft=left.technique!==right.technique && ![left.technique,right.technique].includes('未标注')
    ? '左侧用到'+h(left.technique)+'，右侧用到'+h(right.technique)+'。' : '';
  return row('共同纹样',common)+row('仅左侧',only(a))+row('仅右侧',only(b))+'<p>'+note+craft+'</p>';
}

export function setupComparison(dlg,context,show){
  const top=(title,action='')=>`<div class="rv-bar">${action}<b>${title}</b></div>`;
  let first,part;
  function display(html){
    dlg.innerHTML=html;
    if(!dlg.open)dlg.showModal();
    dlg.scrollTop=0;
    dlg.querySelector('input[type=search], [data-action=pick], [data-action=change]')?.focus({preventScroll:true});
  }
  let deck;
  function sequence(){
    const {filtered,rows}=context();
    if(!dlg.open||!deck?.includes(first))deck=filtered.includes(first)?filtered:rows;
    return deck;
  }
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? {matches:true};
  function slide(card,from,to,duration=340){
    return card.animate([from,to].map(x=>({transform:'translate3d('+x+'px,0,0)'})),
      {duration,easing:'cubic-bezier(.22,.7,.22,1)'});
  }
  function turn(direction,offset=0){
    const old=dlg.querySelector('.rv-card:not([inert])');
    if(!old)return;
    const scroll=old.scrollTop;
    const distance=direction*(old.clientWidth+18);
    const list=sequence();
    if(list.length<2)return;
    const next=list[(list.indexOf(first)+direction+list.length)%list.length];
    const selected=old.querySelector('.rv-icons [aria-pressed=true]')?.dataset.rv.split(':')[1];
    show(next.id,selected==null?undefined:+selected);
    dlg.querySelector(direction>0?'[data-action=next]':'[data-action=prev]').focus({preventScroll:true});
    if(reduced.matches)return;
    const current=dlg.querySelector('.rv-card');
    old.inert=true;
    old.style.transform='';
    current.after(old);
    old.scrollTop=scroll;
    slide(current,distance+offset,0);
    const leaving=slide(old,offset,-distance);
    leaving.onfinish=()=>old.remove();
  }

  // Only claim horizontal gestures. Native vertical scrolling and taps stay intact.
  let drag;
  dlg.addEventListener('pointerdown',e=>{
    const card=e.target.closest('.rv-card:not([inert])');
    if(!card||!e.isPrimary||e.button!==0||sequence().length<2||e.target.closest('button,a,summary'))return;
    if(e.pointerType==='mouse'&&e.target.tagName!=='IMG')return;
    drag={card,id:e.pointerId,x:e.clientX,y:e.clientY,offset:0};
  });
  dlg.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active){
      if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
      if(Math.abs(dy)>=Math.abs(dx)){drag=null;return}
      drag.active=true;
      drag.card.setPointerCapture(e.pointerId);
      drag.card.getAnimations().forEach(a=>a.cancel());
    }
    const limit=drag.card.clientWidth*.38;
    drag.offset=Math.max(-limit,Math.min(limit,dx*.78));
    if(!reduced.matches)drag.card.style.transform='translateX('+drag.offset+'px)';
  });
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {card,active,offset}=drag;
    drag=null;
    if(!active||!card.isConnected)return;
    card.style.transform='';
    if(e.type==='pointerup'&&Math.abs(offset)>Math.min(62,card.clientWidth*.13)){
      turn(-Math.sign(offset),offset);
    }else if(!reduced.matches)slide(card,offset,0,200);
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])dlg.addEventListener(event,release);
  dlg.addEventListener('close',()=>{drag=null});
  dlg.addEventListener('keydown',e=>{
    if(!dlg.querySelector('.rv-detail')||e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    turn(e.key==='ArrowRight'?1:-1);
  });
  function detail(o,icons){
    first=o;
    const x=o.x, link=/^https?:\/\//.test(x.source)?'<a target="_blank" rel="noopener" href="'+h(x.source)+'">馆藏链接 ↗</a>':'';
    const list=sequence();
    const pager=list.length>1?`<span class="rv-pager"><button data-action="prev" aria-label="上一件">←</button><span aria-live="polite">${list.indexOf(o)+1} / ${list.length}</span><button data-action="next" aria-label="下一件">→</button></span>`:'藏品详情';
    display(top(pager,'<button class="rv-join" data-action="pick">加入对照 ＋</button>')+
      `<div class="rv-deck"><div class="rv-card"><div class="rv-detail"><img draggable="false" src="${h(o.img)}" alt="${nameOf(o)}"><div class="rv-bio"><small>${h(x.museum)}</small><h3>${nameOf(o)}</h3>
       ${objectStory(o,context(),facts(o))}${record(o)}${icons}
       <div class="rv-sources">${artwork(o)} ${link}</div></div></div></div></div>`);
  }
  function pick(){
    const {rows,mode,filtered,atlas,labels}=context();
    const score=o=>Number(filtered.includes(o))*10+o.k.filter((k,i)=>k!=null&&(mode?first.k.includes(k):first.k[i]===k)).length;
    const choices=rows.filter(o=>o!==first).sort((a,b)=>score(b)-score(a));
    display(top('选择第二件','<button data-action="back">← 返回详情</button>')+
      `<div class="rv-search"><span>已选　${nameOf(first)}</span><input type="search" aria-label="查找第二件" placeholder="名称、编号、地域或年代"></div>
      <p class="rv-scope">${mode?'全部纹样藏品':atlas.name+'类藏品'} · 优先显示当前筛选中的相似器物</p><div class="rv-options"></div>`);
    const input=dlg.querySelector('input');
    input.oninput=()=>{
      const q=input.value.trim().toLowerCase();
      dlg.querySelector('.rv-options').innerHTML=choices.filter(o=>[o.id,o.x.title,o.x.accession,o.x.place,...Object.values(facts(o)),...o.k.map(i=>labels[i])].join(' ').toLowerCase().includes(q)).map(o=>{
        const f=facts(o);
        return `<button data-other="${o.id}"><img loading="lazy" src="${h(o.t)}" alt=""><span>${nameOf(o)}</span><small>${h(f.place)} · ${h(f.date)}</small></button>`;
      }).join('')||'没有找到符合条件的器物。';
    };
    input.oninput();
  }
  function compare(second){
    const ctx=context(), mode=ctx.mode;
    const item=(o,i)=>`<section class="rv-piece"><h3>${nameOf(o)}</h3><div class="rv-lens" tabindex="0" aria-label="${i?'右':'左'}侧图片，方向键移动放大位置"><img draggable="false" src="${h(o.img)}" alt="${nameOf(o)}"></div>
      <div>${h(o.x.museum)}　${artwork(o)}</div>${record(o)}</section>`;
    display(top('双器对照','<button data-action="back">← 返回详情</button>')+
      `<div class="rv-controls"><button data-action="change">换一件 ↻</button><label>同步放大 <input type="range" min="1" max="5" step=".25" value="1"><output>1×</output></label><button data-action="reset">复位</button></div>
      <div class="rv-duo">${item(first,0)}<section class="rv-visual">${mode?motifs(first,second,ctx):shapes(first,second,ctx)}</section>${item(second,1)}</div>`);
    const range=dlg.querySelector('input'), lenses=[...dlg.querySelectorAll('.rv-lens')];
    const positions=lenses.map(()=>[50,50]);
    function zoom(){
      dlg.querySelector('output').textContent=range.value+'×';
      lenses.forEach((box,i)=>{
        const img=box.firstElementChild;
        img.style.transformOrigin=positions[i].join('% ')+'%';
        img.style.transform='scale('+range.value+')';
      });
    }
    range.oninput=zoom;
    lenses.forEach((box,i)=>{
      const move=e=>{
        const r=box.getBoundingClientRect();
        positions[i]=[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];
        zoom();
      };
      box.onpointermove=e=>{if(+range.value>1)move(e)};
      box.onclick=e=>{if(+range.value===1)range.value='2.5';move(e)};
      box.onkeydown=e=>{
        const step={ArrowUp:[0,-5],ArrowDown:[0,5],ArrowLeft:[-5,0],ArrowRight:[5,0]}[e.key];
        if(!step)return;
        e.preventDefault();
        positions[i]=positions[i].map((n,j)=>Math.max(0,Math.min(100,n+step[j])));
        zoom();
      };
    });
    dlg.querySelector('[data-action=reset]').onclick=()=>{range.value='1';positions.forEach(p=>p.fill(50));zoom()};
  }
  dlg.addEventListener('click',e=>{
    const target=e.target.closest('[data-action],[data-other]');
    if(!target)return;
    const action=target.dataset.action;
    if(action==='next'||action==='prev')return turn(action==='next'?1:-1);
    if(action==='pick'||action==='change'){
      if(action==='pick')part=dlg.querySelector('.rv-icons [aria-pressed=true]')?.dataset.rv.split(':')[1];
      pick();
    }
    if(action==='back')show(first.id,part==null?undefined:+part);
    if(target.dataset.other)compare(context().rows.find(o=>o.id===+target.dataset.other));
  });
  return detail;
}

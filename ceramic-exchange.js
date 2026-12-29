import {cases} from './exchange-cases.js';
import {drawing} from './exchange-art.js';
import {escapeHTML as esc} from './lib.js';

const shape=[['用途之变',[50048]],['异地装配',[240,234]],['形制借鉴',[131791,132680,5491,220]]];
const patterns=[['异地加彩',[164,136,175,176,150,56300,207,213,59463,59283,60277]],['日式构图',[142,239]],['纹章入瓷',[153,158,190]],['欧式景物',[228]]];
// Caption, observation and focal point in percentages of the untrimmed photograph.
const parts={
  50048:[['瓶身','青花彩绘的瓷瓶，颈间隆起一节。',46,73],['壶流','长流从瓶肩向上弯起，伸出瓶身。',25,42],['执柄','弧柄连接颈、肩，倾倒时有了握持处。',77,43],['盖与座','瓶口和底部都装上了镀金铜件。',49,17]],
  240:[['瓷身','青花莲纹沿梨形瓶身铺开。',47,66],['银顶','原来的长颈经磨短后，顶端加上银装。',49,17]],
  131791:[['壶腹','腹部修长，塑贴纹饰绕器身一周。',51,56],['凤首','壶盖与口沿相合，勾出凤鸟的喙。',42,18],['龙柄','龙口衔住口沿，龙身弯作壶柄。',75,32]],
  132680:[['壶腹','壶腹圆鼓，表面刻划出花纹。',51,68],['凤首','凤冠高耸，注水口藏在冠顶。',50,23],['流与柄','一侧出流，另一侧曲柄与凤头相接。',23,46]],
  164:[['原绘','沿青花边饰往里看，山水之间已有一只小船。',50,56],['加绘','舟中添了人物，山间多了塔、鸟和蝶。',54,43]],
  136:[['内壁','六个莲瓣形开光围住碗心的莲花。',49,43],['外壁','褐釉上另加四组彩绘，长脚鸟与花束相间。',51,68]],
  142:[['外围六格','两组纹饰相间排列，蓝地上衬着红花与金彩。',50,23],['盘心','中心开光画一瓶花，六格纹饰围着它展开。',50,51]],
  239:[['菊石','菊花和山石压在下沿，盘面留下大片空白。',48,68],['单蝶','一只蝴蝶悬在花丛上方，打破空白。',48,34]]
};
import {readings, pins, layers, temporal, details} from './exchange-process.js';
const pairs=[
 [50048,240,'同是中国瓷瓶，一件增添了流与柄，另一件的变化集中在颈端。'],
 [131791,132680,'两把壶都保留凤首。左壶修长，龙身成柄，右壶腹部圆鼓，另有一支弯流。'],
 [164,136,'一件在山水间添笔，一件在褐釉外壁加彩。两件瓷器都在英格兰完成了第二次装饰。'],
 [142,239,'左盘以花瓶为中心，六格相间。右盘把菊石移向下缘，用单蝶平衡留白。']
];
const compareSteps={
  50048:[['原瓷',0,0],['金属装具',3,1]],
  131791:[['凤首',1,1],['壶腹',0,0],['执柄',2,2]],
  164:[['原有青花',0,0],['后加彩绘',1,1]],
  142:[['六格与菊石',0,0],['花瓶与单蝶',1,1]]
};
const date=row=>+row.mainId===131791?'北朝至隋（故宫） · 唐（赛题）':row.dateLabel.replaceAll('_x000D_',' ').replaceAll('(made)',' 制 ').replaceAll('(decorated)',' 加彩 ').replaceAll('(painted)',' 绘制 ').replaceAll('(mounted)',' 改装 ').replace('early 19th century','19世纪初').replace('early 17th century','17世纪初').replace('19th century','19世纪').replace('mid 18th century','18世纪中叶').replaceAll('ca. ','约');
const p=(r,a)=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)];
const arc=(r,a,b)=>`M${p(r,a)} A${r} ${r} 0 ${b-a>180?1:0} 1 ${p(r,b)}`;
const at=(r,a)=>`translate(${p(r,a)})`;
const text=(r,a,t,size,color)=>`<text transform="${at(r,a)}" font-size="${size}" fill="${color}" dy=".34em">${t}</text>`;
const button=(key,label,on=false)=>`<button data-ex="${key}" aria-pressed="${on}">${label}</button>`;
const ink='#164556';
function disk(groups,id,layer,lookup,phase){
  const ids=groups.flatMap(g=>g[1]),step=360/ids.length;
  const s=readings[id], focus=phase===2 ? -1 : phase;
  let svg=`<svg viewBox="-401 -379 802 758" text-anchor="middle" aria-label="${s[0]} · ${s[1]}，${s[2]} · ${s[3]}">
    <defs><radialGradient id="ex-paper"><stop stop-color="#fffefa"/><stop offset=".86" stop-color="#faf6ec"/><stop offset="1" stop-color="#efe7d5"/></radialGradient></defs>
    <circle r="339" fill="#f5efe1" stroke="#cab691"/>
    <circle r="256" fill="url(#ex-paper)" stroke="#c1a77c"/>
    <circle r="248" fill="none" stroke="#c5b597" stroke-dasharray="1 5"/> `;
  let bands="";
  groups.forEach(([title,list])=>{
    const start=(ids.indexOf(list[0])-.5)*step,end=start+list.length*step,mid=(start+end)/2,on=list.includes(id);
    bands+=`<path d="${arc(352,start+1,end-1)}" fill="none" stroke="${on?'#ad512d':'#73928d'}" stroke-width="${on?2.5:1}"/><g transform="${at(352,mid)} rotate(${mid+(mid>90&&mid<270?180:0)})"><rect x="-49" y="-13" width="98" height="26" fill="#fbfaf6"/>${text(0,0,title,20,on?'#a54529':ink)}</g>`;
  });
  ids.forEach((item,i)=>{
    const a=i*step,on=item===id;
    svg+=`<g data-piece="${item}" role="button" tabindex="0" aria-label="${cases[item].title}" aria-pressed="${on}">
      <title>${cases[item].title}</title>
      <path d="${arc(298,a-step/2+.45,a+step/2-.45)}" stroke="${on?'#f0d3a9':i%2?'#e1ebe6':'#f4efdf'}" stroke-width="77" fill="none"/>
      <g transform="${at(298,a)}"><circle r="34" fill="#fffcf4" stroke="${on?'#b45132':'#b89659'}" stroke-width="${on?3:1}"/>
      <clipPath id="med${item}"><circle r="30"/></clipPath><image clip-path="url(#med${item})" href="${esc(lookup(item).thumbnail)}" x="-30" y="-30" width="60" height="60" preserveAspectRatio="xMidYMid slice"/></g>
      ${on?'<path transform="rotate('+a+')" d="M-7-258L0-247L7-258Z" fill="#ae502e"/>':''}</g>`;
  });
  const visible = layers[id]?.[focus];
  const art = drawing(id,layer,visible,temporal.has(id));
  if(art){
    svg+=`<g class="ex-engraving" transform="scale(1.6) translate(-120 -120)">${art}</g>`;
    pins[id].forEach(([x,y,u,v],k)=>{
      const group=layers[id][0].includes(k)?0:1;
      if(visible && !visible.includes(k))return;
      const color=group?'#ac502a':'#205962',hot=k===layer;
      const px=(x-120)*1.6,py=(y-120)*1.6;
      const caption=parts[id][k][0],w=caption.length*22+18;
      const line='M'+px+' '+py+' L'+(u*.72)+' '+v+' H'+u;
      svg+=`<g class="ex-pin" data-pin="${k}" tabindex="0" role="button" aria-label="${caption}" aria-pressed="${hot}">
        <path d="${line}" stroke="#fffbf0" stroke-width="4.5" fill="none"/><path d="${line}" stroke="${color}" stroke-width="1.8" fill="none"/>
        <circle cx="${px}" cy="${py}" r="5" stroke="#fffdf5" stroke-width="2" fill="${color}"/>
        <rect x="${u-w/2}" y="${v-17}" width="${w}" height="34" rx="4" fill="${hot?color:'#fffcf3'}" stroke="${color}"/>
        <text x="${u}" y="${v}" dy=".34em" font-size="21" fill="${hot?'#fff':color}">${caption}</text></g>`;
    });
  }else{
    const [x,y,caption]=details[id];
    svg+=focus===1
      ? `<foreignObject x="-153" y="-153" width="306" height="306"><div xmlns="http://www.w3.org/1999/xhtml" class="ex-macro"><img src="${esc(lookup(id).image)}" alt="${caption}" style="transform:translate(-${x}%,-${y}%)"/></div></foreignObject>`
      : `<image href="${esc(lookup(id).image)}" x="-155" y="-155" width="310" height="310" preserveAspectRatio="xMidYMid meet"/>`;
    for (const [i,y] of [[0,-188],[1,188]]) {
      const c=i?'#ac502a':'#205962';
      svg+=`<g opacity="${focus===-1||focus===i?1:.38}">
        <path d="${arc(232,i?139:-41,i?221:41)}" fill="none" stroke="${c}" stroke-width="3"/>
        ${text(Math.abs(y),i?180:0,s[2*i+1],22,c)}</g>`;
    }
  }
  return svg+bands+'</svg>';
}

export function mountExchange(root,study,state,mode){
  const groups=mode?patterns:shape;
  const list=groups.flatMap(g=>g[1]);
  const rows=new Map(study.rows.map(x=>[+x.mainId,x])),lookup=i=>rows.get(i);
  let id=state.caseId||list[0],layer=-1,phase=2;
  root.innerHTML='<div class="ex-grid"><section class="ex-left"></section><div class="ex-disc"></div><section class="ex-right"></section></div><div class="rv-strip ex-strip"></div><dialog class="ex-dialog" aria-label="互鉴实物对照"></dialog>';
  const $=q=>root.querySelector(q),dlg=$('dialog'),strip=$('.ex-strip');
  strip.innerHTML=list.map(i=>`<button data-photo="${i}" aria-label="${cases[i].title} ${i}"><img src="${esc(lookup(i).thumbnail)}">${i}</button>`).join('');
  const photo=(i,l,point=null)=>`<span class="ex-photo"><img alt="${cases[i].title}" src="${esc(lookup(i).image)}">${point?`<b style="left:${point[0]}%;top:${point[1]}%"></b>`:l>=0&&parts[i]?`<b style="left:${parts[i][l][2]}%;top:${parts[i][l][3]}%"></b>`:''}</span>`;
  function paint(){
    const item=cases[id],row=lookup(id),steps=parts[id]||[],pair=pairs.find(t=>t.slice(0,2).includes(id));
    const stageText=phase===2?null:parts[id] ? layers[id][phase].map(k=>steps[k][1]).join('') : null;
    const theme=groups.find(g=>g[1].includes(id))[0];
    const [from,source,to,result,note]=readings[id];
    const stage=(i,place,what)=>`<button class="ex-step" data-ex="phase:${i}" aria-pressed="${phase===i}"><span>0${i+1}</span><span>${place}<em>${what}</em></span></button>`;
    $('.ex-left').innerHTML=`<small>${theme}　/　${id}</small><h3>${item.title}</h3>
      <div class="ex-steps">${stage(0,from,source)}${stage(1,to,result)}</div>
      ${button('phase:2',temporal.has(id)?'合看改动':'合看',phase===2)}
      <p>${note||item.note}</p>`;
    $('.ex-disc').innerHTML=disk(groups,id,layer,lookup,phase);
    const detail=layer>=0?steps[layer][1]:stageText || (phase===2?(steps.length?'点图中标注，在实物上找对应位置。':item.note):readings[id][phase*2]+' · '+readings[id][phase*2+1]);
    $('.ex-right').innerHTML=(steps.length?`<button data-ex="view" aria-label="查看实物">${photo(id,layer>=0?layer:layers[id][phase]?.length===1?layers[id][phase][0]:-1)}</button>
      <div class="ex-actions">${steps.map(([name],i)=>button('layer:'+i,name,layer===i||layers[id][phase]?.includes(i))).join('')}</div><p aria-live="polite">${detail}</p>`:
      `<button data-ex="magnify" aria-label="${phase===1?'还原全图':'放大局部'}" >${photo(id,-1,details[id])}</button><p>${details[id][2]} · ${phase===1?'点击还原':'点击放大'}</p><small>${esc(row.museum)}</small><p>${esc(date(row))}</p>`)+
      '<hr>'+button('view','实物详情 ↗')+(pair?button('pair','双器对照 ↗'):'')+
      ([150,56300].includes(id)?button('other',id===150?'同组 · 56300':'同组 · 150'):'');
    strip.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.photo===id));
  }
  function choose(i){
    if(i!==id){id=i;layer=-1;phase=2;paint()}
    state.caseId=id;
    const b=strip.querySelector('[data-photo="'+id+'"]');
    strip.scrollLeft=b.offsetLeft-strip.offsetLeft-(strip.clientWidth-b.offsetWidth)/2;
  }
  function modal(compare=false,index=-1){
    const pair=compare&&pairs.find(t=>t.slice(0,2).includes(id));
    const chosen=pair?pair.slice(0,2):[id];
    const options=pair?compareSteps[pair[0]]:parts[id];
    dlg.innerHTML=`<div class="ex-pages">${button('prev','← 上一件')}<small>${pair?'双器对照':'馆藏细读'}</small>${button('next','下一件 →')}</div>${options?'<div class="ex-actions">'+button('spot:-1','合看',index===-1)+options.map(([label],n)=>button('spot:'+n,label,n===index)).join('')+'</div>':''}<div class="ex-items">${chosen.map((i,col)=>{
      const row=lookup(i),c=cases[i],spot=pair&&index>=0?options[index][col+1]:index;
      return `<section><h3>${c.title} · ${i}</h3><div class="ex-visual">${photo(i,spot)}${parts[i]?`<svg viewBox="0 0 240 240">${drawing(i,spot)}${pair&&i===142?'<path d="M120 10V230M10 120H230" stroke="#bc492e" stroke-dasharray="3 4"/>':pair&&i===239?'<path d="M10 120H230M120 10V230" stroke="#bc492e" stroke-dasharray="3 4"/>':''}</svg>`:''}</div>
      <small>${row.museum}　·　${esc(date(row))}</small>
      ${row.motifs?.length ? '<small>纹样题材　'+esc(row.motifs.join(' · '))+'</small>' : ''}<p>${spot>=0?parts[i][spot][1]:c.note}</p>
      <a href="${esc(row.image)}" target="_blank" rel="noopener">查看原图 ↗</a>　${c.source?`<a href="${c.source}" target="_blank" rel="noopener">故宫馆页 ↗</a>`:''}</section>`;
    }).join('')}</div>${pair?`<p class="ex-summary">${pair[2]}　<small>等幅示意</small></p>`:''}`;
    if(!dlg.open)dlg.showModal();
    dlg.scrollTop=0;
  }
  function move(delta){
    choose(list[(list.indexOf(id)+delta+list.length)%list.length]);
    if(dlg.open)modal();
  }
  root.onclick=e=>{
    const b=e.target.closest('button,[data-piece],[data-pin]');
    if(!b)return;
    const {piece,photo,ex}=b.dataset;
    if(piece||photo){choose(+(piece||photo));if(photo)modal();else $('.ex-disc [data-piece="'+piece+'"]').focus({preventScroll:true});return}
    if(ex==='view'||ex==='pair')modal(ex==='pair',ex==='pair'?-1:layer);
    if(ex?.startsWith('spot:')){
      modal(!!dlg.querySelector('.ex-summary'),+ex.split(':')[1]);
      dlg.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }
    if(ex==='other')choose(id===150?56300:150);
    if(ex==='next'||ex==='prev')move(ex==='next'?1:-1);
    if(ex==='magnify'){
      phase=phase===1?2:1;
      paint();
      $('[data-ex="magnify"]').focus({preventScroll:true});
    }
    if(ex?.startsWith('phase:')){
      phase=Number(ex.split(':')[1]); layer=-1;
      paint();
      $('.ex-left [data-ex="'+ex+'"]').focus({preventScroll:true});
    }
    if(ex?.startsWith('layer:')||b.hasAttribute('data-pin')){
      const spot=Number(b.dataset.pin??ex.split(':')[1]);
      layer=spot===layer?-1:spot;
      phase=2;
      paint();
      $(b.hasAttribute('data-pin')?'[data-pin="'+spot+'"]':'[data-ex="'+ex+'"]').focus({preventScroll:true});
    }
  };
  root.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
      if(!dlg.open)strip.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }
    if((e.target.dataset.piece||e.target.hasAttribute('data-pin'))&&['Enter',' '].includes(e.key)){
      e.preventDefault();e.stopPropagation();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    }
  };
  strip.onpointerover=e=>{
    const i=e.target.closest('button')?.dataset.photo;
    if(!i||e.pointerType==='touch'||dlg.open)return;
    $('.ex-disc .preview')?.classList.remove('preview');
    $('.ex-disc [data-piece="'+i+'"]')?.classList.add('preview');
  };
  strip.onpointerleave=()=>$('.ex-disc .preview')?.classList.remove('preview');
  paint();
  return list.map(lookup);
}

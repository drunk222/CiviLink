import {cases} from './exchange-cases.js';
import {drawing} from './exchange-art.js';
import {escapeHTML as esc} from './lib.js';

const shape=[['用途之变',[50048]],['异地装配',[240,234]],['形制借鉴',[131791,132680,5491,220]]];
const patterns=[['异地加彩',[164,136,175,176,150,207,213,59463,59283,60277]],['日式构图',[142,239]],['纹章入瓷',[153,158,190]],['欧式景物',[228]]];
// Caption, observation and focal point in percentages of the untrimmed photograph.
const parts={
  50048:[['瓶身','青花彩绘的瓷瓶，颈间隆起一节。',49,73],['壶流','长流从瓶肩向上弯起，伸出瓶身。',26,43],['执柄','弧柄连接颈、肩，倾倒时有了握持处。',76,42],['盖与座','瓶口和底部都装上了镀金铜件。',49,17]],
  240:[['瓷身','青花莲纹沿梨形瓶身铺开。',47,66],['银顶','原来的长颈经磨短后，顶端加上银装。',49,17]],
  131791:[['壶腹','腹部修长，塑贴纹饰绕器身一周。',51,56],['凤首','壶盖与口沿相合，勾出凤鸟的喙。',42,18],['龙柄','龙口衔住口沿，龙身弯作壶柄。',75,32]],
  132680:[['壶腹','壶腹圆鼓，表面刻划出花纹。',51,68],['凤首','凤冠高耸，注水口藏在冠顶。',50,23],['流与柄','一侧出流，另一侧曲柄与凤头相接。',23,46]],
  164:[['原绘','沿青花边饰往里看，山水之间已有一只小船。',50,56],['加绘','舟中添了人物，山间多了塔、鸟和蝶。',48,34]],
  136:[['内壁','六个莲瓣形开光围住碗心的莲花。',49,38],['外壁','褐釉上另加四组彩绘，长脚鸟与花束相间。',51,63]],
  142:[['外围六格','两组纹饰相间排列，蓝地上衬着红花与金彩。',50,23],['盘心','中心开光画一瓶花，六格纹饰围着它展开。',50,51]],
  239:[['菊石','菊花和山石压在下沿，盘面留下大片空白。',48,68],['单蝶','一只蝴蝶悬在花丛上方，打破空白。',55,36]]
};
const names={50048:'瓶改壶',240:'磨颈',234:'铜口',131791:'龙柄',132680:'圆腹',5491:'金属器',220:'盐器',164:'添绘',136:'内外彩',175:'雉鸡',176:'山水',150:'螺旋纹',207:'花束',213:'蝶纹',59463:'黑彩',59283:'茶壶',60277:'杯绘',142:'分格',239:'偏心',153:'贝饰',158:'花鸟',190:'双盾',228:'喷泉'};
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
const canonical=id=>id===56300?150:id;
const ink='#164556',gold='#ca9b54';
function disk(groups,id,layer,lookup){
  const ids=groups.flatMap(g=>g[1]),step=360/ids.length,active=canonical(id);
  let s='<circle r="341" fill="#f7f1e4" stroke="#b99d6c"/><circle r="214" fill="#133a48" stroke="#c9a365" stroke-width="3"/>';
  for(let i=0;i<120;i++) s+=`<path transform="rotate(${3*i})" d="M0 -337v${i%5?4:9}" stroke="#b4996c"/>`;
  let bands='';
  groups.forEach(([title,list])=>{
    const start=(ids.indexOf(list[0])-.5)*step,end=start+list.length*step,mid=(start+end)/2;
    bands+=`<path d="${arc(354,start+1,end-1)}" fill="none" stroke="${list.includes(active)?'#ad512d':'#73928d'}" stroke-width="2"/><g transform="${at(354,mid)}"><rect x="-44" y="-12" width="88" height="24" fill="#fbfaf6"/>${text(0,0,title,19,list.includes(active)?'#a54529':ink)}</g>`;
  });
  ids.forEach((item,i)=>{
    const a=i*step,on=item===active,cur=on?id:item,r=ids.length>8?39:48;
    s+=`<g data-piece="${item}" role="button" tabindex="0" aria-label="${cases[item].title}" aria-pressed="${on}">
    <path d="${arc(272,a-step/2+.6,a+step/2-.6)}" stroke="${on?'#f3dfc1':i%2?'#e5ece5':'#f3ecda'}" stroke-width="111" fill="none"/>
    <g transform="${at(273,a)}"><circle r="${r+3}" fill="#fffcf4" stroke="${on?'#b45132':'#b89659'}" stroke-width="${on?3:1}"/>
    <clipPath id="med${item}"><circle r="${r}"/></clipPath><image clip-path="url(#med${item})" href="${esc(lookup(cur).thumbnail)}" x="-${r}" y="-${r}" width="${r*2}" height="${r*2}" preserveAspectRatio="xMidYMid slice"/></g>
    <path d="${arc(194,a-step/2+.4,a+step/2-.4)}" stroke="${on?'#b04e30':i%2?'#326568':'#245465'}" stroke-width="36" fill="none"/>
    ${text(194,a,names[item],names[item].length>2?14:18,'#fff7df')}<circle transform="${at(171,a)}" r="${on?5:2}" fill="${on?'#ffe6a6':gold}"/></g>`;
  });
  const angle=ids.indexOf(active)*step,art=drawing(id,layer);
  s+='<circle r="149" fill="#f7f0dc" stroke="#ddbe7a" stroke-width="2"/>';
  if(art){
    parts[id].forEach((l,i)=>{
      if(layer>=0&&i!==layer)return;
      const pos=angle+(i-(parts[id].length-1)/2)*44;
      s+=`<path d="M${p(171,angle)} Q${p(183,(angle+pos)/2)} ${p(151,pos)}" stroke="#f6ce80" stroke-width="2" fill="none"/><circle transform="${at(151,pos)}" r="3" fill="#ffe6a6"/>`;
    });
    s+=`<g transform="translate(-147 -147) scale(1.225)">${art}</g>`;
  }else if(id===175){
    s+=`<clipPath id="exphoto"><circle r="91"/></clipPath><image href="${esc(lookup(id).image)}" x="-91" y="-91" width="182" height="182" preserveAspectRatio="xMidYMid slice" clip-path="url(#exphoto)"/>
      <path d="${arc(140,-87,87)}" stroke="#327170" stroke-width="6" fill="none"/>
      <path d="${arc(140,93,267)}" stroke="#aa512f" stroke-width="6" fill="none"/>
      ${text(110,0,'中国制瓷',17,ink)}${text(110,180,'代尔夫特加彩',17,'#994728')}`;
  }else s+=`<clipPath id="exphoto"><circle r="144"/></clipPath><image href="${esc(lookup(id).image)}" x="-144" y="-144" width="288" height="288" preserveAspectRatio="xMidYMid slice" clip-path="url(#exphoto)"/>`;
  return `<svg viewBox="-404 -376 808 752" text-anchor="middle" aria-label="互鉴器物图谱">${s}${bands}</svg>`;
}

export function mountExchange(root,study,state,mode){
  const groups=mode?patterns:shape;
  const list=groups.flatMap(g=>g[1]).flatMap(i=>i===150?[150,56300]:[i]);
  const rows=new Map(study.rows.map(x=>[+x.mainId,x])),lookup=i=>rows.get(i);
  let id=state.caseId||list[0],layer=-1;
  root.innerHTML='<div class="ex-grid"><section class="ex-left"></section><div class="ex-disc"></div><section class="ex-right"></section></div><div class="rv-strip ex-strip"></div><dialog class="ex-dialog" aria-label="互鉴实物对照"></dialog>';
  const $=q=>root.querySelector(q),dlg=$('dialog'),strip=$('.ex-strip');
  strip.innerHTML=list.map(i=>`<button data-photo="${i}" aria-label="${cases[i].title} ${i}"><img src="${esc(lookup(i).thumbnail)}">${i}</button>`).join('');
  const photo=(i,l)=>`<span class="ex-photo"><img alt="${cases[i].title}" src="${esc(lookup(i).image)}">${l>=0&&parts[i]?`<b style="left:${parts[i][l][2]}%;top:${parts[i][l][3]}%"></b>`:''}</span>`;
  function paint(){
    const item=cases[id],row=lookup(id),steps=parts[id]||[],pair=pairs.find(t=>t.slice(0,2).includes(id));
    const theme=groups.find(g=>g[1].includes(canonical(id)))[0];
    $('.ex-left').innerHTML=`<small>${theme}　/　${id}</small><h3>${item.title}</h3><p>${item.note}</p><hr>${button('view','实物详情 ↗')}${pair?button('pair','双器对照 ↗'):''}`;
    $('.ex-disc').innerHTML=disk(groups,id,layer,lookup);
    $('.ex-right').innerHTML=`<button data-ex="view">${photo(id,layer)}</button>`+(steps.length?
      `<div class="ex-actions">${button('layer:-1','合看',layer===-1)}${steps.map(([name],i)=>button('layer:'+i,name,i===layer)).join('')}</div><p>${steps[layer]?.[1]||'点选局部，对照线稿与实物。'}</p>`:
      `<small>${row.museum}</small><p>${esc(date(row))}</p>`)+
      (canonical(id)===150?button('other',id===150?'同组 · 56300':'同组 · 150'):'');
    strip.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.photo===id));
  }
  function choose(i){
    if(i!==id){id=i;layer=-1;paint()}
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
      <small>${row.museum}　·　${esc(date(row))}</small><p>${spot>=0?parts[i][spot][1]:c.note}</p>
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
    const b=e.target.closest('button,[data-piece]');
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
    if(ex?.startsWith('layer:')){
      layer=Number(ex.split(':')[1]);paint();
      $('.ex-actions [aria-pressed=true]').focus({preventScroll:true});
    }
  };
  root.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
      if(!dlg.open)strip.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }
    if(e.target.dataset.piece&&['Enter',' '].includes(e.key)){
      e.preventDefault();e.stopPropagation();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    }
  };
  strip.onpointerover=e=>{
    const i=+e.target.closest('button')?.dataset.photo;
    if(!i||e.pointerType==='touch'||dlg.open)return;
    $('.ex-disc').innerHTML=disk(groups,i,i===id?layer:-1,lookup);
  };
  strip.onpointerleave=()=>$('.ex-disc').innerHTML=disk(groups,id,layer,lookup);
  paint();
  return list.map(lookup);
}

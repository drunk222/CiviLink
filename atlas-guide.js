import {escapeHTML as h} from './lib.js';

const galleryIds=['cv-1003','cv-175','cv-130981','cv-2211'];
const photo=item=>item?`<img src="${h(item.image||item.thumbnail)}" alt="${h(item.title)}" decoding="async">`:'';
const museum=item=>h(item?.museum||'馆藏记录');
const pairIds=['cv-8586','cv-130981'];
const pairDetails=item=>`<strong>${h(item.title)}</strong><span>${h(item.dateLabel||'年代未标注')}</span><span>${museum(item)}</span><em>${item.id==='cv-8586'?'碗壁浅刻莲瓣，沿器身环绕排列':'器身层叠莲瓣，沿器身环绕排列'}</em>`;

export function guideSteps(items){
  const lookup=new Map(items.map(item=>[item.id,item]));
  const count=items.length,institutions=new Set(items.map(item=>item.museum).filter(Boolean)).size;
  const gallery=galleryIds.map(id=>lookup.get(id)).filter(Boolean);
  const pair=pairIds.map(id=>lookup.get(id)).filter(Boolean);
  const plate=lookup.get('cv-175');
  return [
    {label:'为什么相聚',eyebrow:'万象同纹 · 一份观看指南',title:'让分散的文物，\n重新相遇。',
      text:'在不同博物馆的展柜里，相似的纹样可能出现在不同年代、材料与地方。把这些记录放在一起，我们想追问：一件器物如何连接不同地区，又如何被历史改变？',
      note:'万象图卷是这次探索的起点。按年份、博物馆或图像色彩发现文物，再进入地理交汇看空间分工、纹样共生看文化变化、陶瓷远行看跨地域交流中的改变。',
      scene:`<div class="guide-image-constellation">${gallery.map((item,i)=>`<figure style="--card:${i}">${photo(item)}<figcaption>${museum(item)}<span>${h(item.title)}</span></figcaption></figure>`).join('')}</div>`,
      footer:`<div class="guide-data-line"><span><strong>${count.toLocaleString()}</strong>条馆藏记录</span><span><strong>${institutions}</strong>类来源机构</span><span>一条记录，一份可回查的线索</span></div>`},
    {label:'从纹样提问',eyebrow:'01 / 看见相似',title:'一个纹样，\n留下多少相遇的线索？',
      text:'一只碗，一件尊：两件器物都以莲瓣环绕器身。一件用浅刻勾出轮廓，一件将花瓣做成立体层叠；不同的器形与年代，留下了相似的装饰语言。',
      note:'相似是提问的起点。我们继续核对年代、材料与文字说明，判断这些相似之处能够支持怎样的解释。',
      pair,
      scene:`<div class="guide-pair">${pair.map(item=>`<figure>${photo(item)}<figcaption>${pairDetails(item)}</figcaption></figure>`).join('')}</div>`,
      footer:'<p class="guide-source-note">共同之处：莲瓣环绕器身。视觉相似是进一步提问的起点。</p>'},
    {label:'让地点说话',eyebrow:'02 / 寻找参与者',title:'一只瓷盘，\n可能由两地接力完成。',
      text:plate?'这只盘子的原始记录写下了两个地方：中国制作，荷兰代尔夫特加彩。把“在哪里”和“做了什么”一起读，一件器物背后便出现了更多参与者。':'设计、制作与装饰可能发生在不同地方。把地点与活动一起读，器物的产地背后便出现了更多参与者。',
      note:'我们希望让这些分散在文字里的关系变得可见：谁提供设计，谁完成制作，谁又赋予它新的样貌。',
      scene:plate?`<figure class="guide-plate">${photo(plate)}<figcaption><span>中国 · 制作</span><span>代尔夫特 · 加彩</span></figcaption><button data-guide-object="${h(plate.id)}">查看这条记录 ↗</button></figure>`:'<div class="guide-quiet-scene">设计 · 制作 · 装饰</div>',
      footer:plate?'<p class="guide-source-note">依据：官方原表 Main_ID 175 的地点与年代字段。馆方原页待补核，可在详情中查看完整原文。</p>':''},
    {label:'带着问题出发',eyebrow:'03 / 回到依据',title:'从看见联系，\n到看清依据。',
      text:'贸易、工艺协作、收藏、战争掠夺与返还，给器物留下了不同的历史。我们把图像与档案放在同一个探索过程中，让每一次解释都有机会回到它的出处。',
      note:'按年份或博物馆重排图卷。拖动遇见文物，放大观察细节，打开记录核对它的年代、地点和原文。你也可以走进其他工作台，继续追问这些联系。',
      scene:`<div class="guide-explore-links"><a href="#encounters"><span>01</span><strong>地理交汇</strong><small>哪些地方通过制作活动连接，各自承担什么角色？</small><b>↗</b></a><a href="#patterns"><span>02</span><strong>纹样共生</strong><small>相似的文化元素，在不同地方发生了什么变化？</small><b>↗</b></a><a href="#journeys"><span>03</span><strong>陶瓷远行</strong><small>陶瓷如何抵达、被改造，又在交流中发生了什么？</small><b>↗</b></a></div>`,
      footer:'<p class="guide-source-note">图像并置帮助发现线索；原始记录与独立档案支持具体解释。当前馆藏样本呈现的是收录范围内的记录。</p>'},
  ];
}

export class AtlasGuide{
  constructor(root,items,onOpen,onScene=()=>{}){
    Object.assign(this,{root,onOpen,onScene});this.steps=guideSteps(items);this.index=0;this.abort=new AbortController();
    this.panel=document.createElement('aside');this.panel.className='atlas-guide-story';this.panel.hidden=true;
    this.panel.id='atlas-guide-story';this.panel.setAttribute('role','region');
    this.panel.setAttribute('aria-label','万象同纹导览');this.panel.setAttribute('aria-labelledby','atlas-guide-title');root.append(this.panel);
    this.comparison=document.createElement('div');this.comparison.className='atlas-guide-comparison';this.comparison.hidden=true;
    this.comparison.setAttribute('role','group');this.comparison.setAttribute('aria-label','两件文物的莲瓣装饰对照');
    this.comparison.innerHTML=this.steps[1].pair.map(item=>`<article data-guide-pair="${h(item.id)}" aria-label="${h(item.title)}">${pairDetails(item)}</article>`).join('');
    root.querySelector('.atlas-stage').append(this.comparison);
    const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:this.abort.signal});
    on(root.querySelector('[data-atlas-guide]'),'click',()=>this.open());
    on(this.panel,'click',event=>{
      const button=event.target.closest('button');
      if(event.target.closest('a[href^="#"]')){this.close(false);return;}
      if(!button)return;
      if(button.hasAttribute('data-guide-close')||button.hasAttribute('data-guide-start'))this.close();
      else if(button.hasAttribute('data-guide-next'))this.go(this.index+1);
      else if(button.hasAttribute('data-guide-prev'))this.go(this.index-1);
      else if(button.hasAttribute('data-guide-step'))this.go(Number(button.dataset.guideStep));
      else if(button.dataset.guideObject){this.close(false);this.onOpen?.(button.dataset.guideObject);}
    });
    on(this.panel,'keydown',event=>{
      if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();event.stopPropagation();this.go(this.index+(event.key==='ArrowRight'?1:-1));}
    });
    on(document,'keydown',event=>{if(!event.defaultPrevented&&event.key==='Escape'&&!this.panel.hidden){event.preventDefault();this.close();}});
  }
  scene(){return [{category:'year'},{category:'pair',ids:this.steps[1].pair.map(item=>item.id)},{category:'case',ids:['cv-175']},{category:'museum'}][this.index];}
  open(){
    if(!this.panel.hidden)return;this.returnFocus=document.activeElement;this.index=0;this.panel.hidden=false;
    this.root.querySelector('[data-atlas-guide]').setAttribute('aria-expanded','true');
    this.root.classList.add('atlas-touring');this.render();this.onScene(this.scene());this.focusTitle();
  }
  render(){
    const step=this.steps[this.index],last=this.index===this.steps.length-1;
    this.comparison.hidden=this.index!==1;
    const extra=this.index===2?'<button class="guide-record-link" data-guide-object="cv-175">查看这条记录 ↗</button>':last?'<div class="guide-story-links"><a href="#encounters">地理交汇 ↗</a><a href="#patterns">纹样共生 ↗</a><a href="#journeys">陶瓷远行 ↗</a></div>':'';
    this.panel.innerHTML=`<div class="guide-story-head"><span>GUIDE / ${String(this.index+1).padStart(2,'0')}—04</span><button data-guide-close aria-label="关闭导览">关闭 ×</button></div>
      <div data-guide-current="${this.index}"><h2 id="atlas-guide-title" tabindex="-1">${h(step.title.replace('\n',''))}</h2><p id="atlas-guide-text">${h(step.text)}</p>${this.index===1?'<p class="guide-story-note">相似是提问的起点。联系的解释仍需核对年代、材料和原始记录。</p>':''}${extra}</div>
      <footer class="guide-story-footer"><button data-guide-prev ${this.index===0?'disabled':''} aria-label="上一节">←</button><div class="guide-story-progress" role="group" aria-label="导览章节">${this.steps.map((item,i)=>`<button data-guide-step="${i}" aria-label="第${i+1}节：${h(item.label)}" ${i===this.index?'aria-current="step"':''}>${String(i+1).padStart(2,'0')}</button>`).join('')}</div>${last?'<button data-guide-start>开始探索 ↗</button>':'<button data-guide-next>下一章 →</button>'}</footer>`;
  }
  go(index){
    index=Math.max(0,Math.min(this.steps.length-1,index));if(index===this.index)return;
    this.index=index;this.render();this.onScene(this.scene());this.focusTitle();
  }
  focusTitle(){this.panel.querySelector('#atlas-guide-title')?.focus({preventScroll:true});}
  positionPair(cards,camera){
    if(this.comparison.hidden)return;
    const positions=new Map(cards.map(card=>[card.id,card]));
    for(const caption of this.comparison.children){
      const card=positions.get(caption.dataset.guidePair);caption.hidden=!card;if(!card)continue;
      const width=card.width*camera.scale;
      Object.assign(caption.style,{left:`${camera.x+card.x*camera.scale}px`,top:`${camera.y+(card.y+card.height)*camera.scale+12}px`,width:`${width}px`,opacity:String((card.opacity??1)*Math.max(0,Math.min(1,(width-90)/50)))});
    }
  }
  close(restoreFocus=true){
    if(this.panel.hidden)return;this.panel.hidden=true;this.comparison.hidden=true;this.root.classList.remove('atlas-touring');this.onScene(null);
    this.root.querySelector('[data-atlas-guide]')?.setAttribute('aria-expanded','false');
    if(restoreFocus&&this.returnFocus?.isConnected)this.returnFocus.focus({preventScroll:true});
  }
  destroy(){this.close(false);this.abort.abort();this.panel.remove();this.comparison.remove();}
}

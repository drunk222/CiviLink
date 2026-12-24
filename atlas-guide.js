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
    {label:'首页',eyebrow:'01 / 首页',title:'让分散的文物，\n重新相遇。',
      text:'这里汇集了四千余条馆藏记录，涵盖不同年代、地区、材料与工艺。把它们放在一起，可以看到文物之间的差异，也能发现一些跨越地域的共同之处。',
      note:'五个页面，一条从全景发现到陶瓷专题的探索路径。',
      cameraScene:{category:'all'},
      scene:`<div class="guide-image-constellation">${gallery.map((item,i)=>`<figure style="--card:${i}">${photo(item)}<figcaption>${museum(item)}<span>${h(item.title)}</span></figcaption></figure>`).join('')}</div>`,
      footer:`<div class="guide-data-line"><span><strong>${count.toLocaleString()}</strong>条馆藏记录</span><span><strong>${institutions}</strong>类来源机构</span><span>一条记录，一份可回查的线索</span></div>`},
    {label:'万象图卷',eyebrow:'02 / 万象图卷',title:'在图像之间，\n遇见一件文物。',
      text:'按年代排列，能看到器物的形制与装饰如何变化。有些特征长期延续，有些只出现在特定时期。不同材料和工艺，也记录着当时人们的生活方式与审美。',
      note:'拖动浏览，缩放看细节，点击图片打开文物档案。',
      cameraScene:{category:'year'},
      scene:`<div class="guide-image-constellation">${gallery.map((item,i)=>`<figure style="--card:${i}">${photo(item)}<figcaption>${museum(item)}<span>${h(item.title)}</span></figcaption></figure>`).join('')}</div>`,
      footer:'<p class="guide-source-note">每张图片对应一条馆藏记录，可打开详情核对原文。</p>'},
    {label:'馆藏总览',eyebrow:'03 / 馆藏总览',title:'从一件器物，\n看见馆藏的整体面貌。',
      text:'按博物馆聚合，又会看到不同的收藏面貌。同类器物可能分藏在多家机构，同一馆藏中也包含来自不同地区的作品。这些记录，让分散的文物有了放在一起观察和比较的机会。',
      note:'从全部馆藏中聚焦陶瓷，下一步进入陶瓷形谱。',
      cameraScene:{category:'museum'},
      scene:`<div class="guide-data-line"><span><strong>${count.toLocaleString()}</strong>条馆藏记录</span><span><strong>${institutions}</strong>类来源机构</span></div>`,
      footer:'<p class="guide-source-note">图表呈现收录样本的分布，计数单位为馆藏记录。</p>'},
    {label:'陶瓷形谱',eyebrow:'04 / 陶瓷形谱',title:'陶瓷怎样成形，\n又怎样拥有纹样？',
      text:'接下来，我们把重点放在陶瓷上。从瓶、碗、盘的形状，到器表的纹样与制作工艺，陶瓷提供了丰富的观察角度：不同时代喜欢怎样的器形，同一种纹样又有哪些不同的做法？',
      note:'先认识陶瓷的形、纹与工艺，再到器物远行追问：它们到达远方后，发生了什么变化？',
      cameraScene:{category:'pair',ids:pair.map(item=>item.id)},
      pair,
      scene:`<div class="guide-pair">${pair.map(item=>`<figure>${photo(item)}<figcaption>${pairDetails(item)}</figcaption></figure>`).join('')}</div>`,
      footer:'<p class="guide-source-note">共同之处：莲瓣环绕器身。视觉相似是进一步提问的起点。</p>'},
    {label:'器物远行',eyebrow:'05 / 器物远行 · 陶瓷远行',title:'从陶瓷形谱出发，\n看陶瓷如何远行。',
      text:'这些差异也与地域交流有关。陶瓷被运往海外，有的在当地加彩，有的成为工匠借鉴的对象。我们将从器形、纹样和工艺出发，继续观察陶瓷如何连接不同地区，又在交流中发生变化。',
      note:'把“陶瓷是什么样、怎样做”与“去了哪里、如何改变”连起来，读懂器物与文化的交流。',
      cameraScene:{category:'case',ids:plate?[plate.id]:[]},
      objectId:plate?.id,
      links:[{href:'#home',label:'首页'},{href:'#atlas',label:'万象图卷'},{href:'overview.html#explore',label:'馆藏总览'},{href:'#ceramics',label:'陶瓷形谱'},{href:'#encounters',label:'器物远行'}],
      scene:plate?`<figure class="guide-plate">${photo(plate)}<figcaption><span>中国 · 制作</span><span>代尔夫特 · 加彩</span></figcaption><button data-guide-object="${h(plate.id)}">查看这条记录 ↗</button></figure>`:'<div class="guide-quiet-scene">设计 · 制作 · 装饰</div>',
      footer:plate?'<p class="guide-source-note">依据：官方原表 Main_ID 175 的地点与年代字段。馆方原页待补核，可在详情中查看完整原文。</p>':''},
  ];
}

export class AtlasGuide{
  constructor(root,items,onOpen,onScene=()=>{}){
    Object.assign(this,{root,onOpen,onScene});this.steps=guideSteps(items);this.index=0;this.abort=new AbortController();
    this.panel=document.createElement('aside');this.panel.className='atlas-guide-story';this.panel.hidden=true;
    this.panel.id='atlas-guide-story';this.panel.setAttribute('role','region');
    this.panel.setAttribute('aria-label','万象同纹导览');this.panel.setAttribute('aria-describedby','atlas-guide-text');root.append(this.panel);
    this.comparison=document.createElement('div');this.comparison.className='atlas-guide-comparison';this.comparison.hidden=true;
    this.comparison.setAttribute('role','group');this.comparison.setAttribute('aria-label','两件文物的莲瓣装饰对照');
    this.comparison.innerHTML=this.steps.find(step=>step.pair).pair.map(item=>`<article data-guide-pair="${h(item.id)}" aria-label="${h(item.title)}">${pairDetails(item)}</article>`).join('');
    root.querySelector('.atlas-stage').append(this.comparison);
    const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:this.abort.signal});
    on(root.querySelector('[data-atlas-guide]'),'click',()=>this.open());
    on(this.panel,'click',event=>{
      const button=event.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-guide-next'))this.next();
      else if(button.hasAttribute('data-guide-prev'))this.go(this.index-1);
    });
    on(this.panel,'keydown',event=>{
      if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();event.stopPropagation();if(event.key==='ArrowRight')this.next();else this.go(this.index-1);}
    });
    on(document,'keydown',event=>{if(!event.defaultPrevented&&event.key==='Escape'&&!this.panel.hidden){event.preventDefault();this.close();}});
  }
  scene(){return this.steps[this.index].cameraScene;}
  open(){
    if(!this.panel.hidden)return;this.returnFocus=document.activeElement;this.index=0;this.panel.hidden=false;
    this.root.querySelector('[data-atlas-guide]').setAttribute('aria-expanded','true');
    this.root.classList.add('atlas-touring');this.render();this.onScene(this.scene());this.focusTitle();
  }
  render(){
    const step=this.steps[this.index];
    this.comparison.hidden=!step.pair;
    this.panel.innerHTML=`<div data-guide-current="${this.index}"><p id="atlas-guide-text" tabindex="-1">${h(step.text)}</p></div>
      <footer class="guide-story-footer"><button data-guide-prev ${this.index===0?'disabled':''}>← 上一张</button><button data-guide-next>下一张 →</button></footer>`;
  }
  next(){if(this.index===this.steps.length-1)this.close();else this.go(this.index+1);}
  go(index){
    index=Math.max(0,Math.min(this.steps.length-1,index));if(index===this.index)return;
    this.index=index;this.render();this.onScene(this.scene());this.focusTitle();
  }
  focusTitle(){this.panel.querySelector('#atlas-guide-text')?.focus({preventScroll:true});}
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

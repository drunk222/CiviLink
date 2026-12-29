import {escapeHTML as h,formatYears} from './lib.js';
const rawCache=new Map();
const present=v=>v&&!/^(未标注|未提供|未识别|——|原始.*未提供)$/.test(v);
const medium=x=>present(x.materialLabel)?x.materialLabel:x.material;
const technique=x=>present(x.originalTechnique)?x.originalTechnique.split('|').at(-1).trim():x.technique;
const year=x=>present(formatYears(x))?formatYears(x):x.dateLabel;
const marks=x=>x.motifs?.join('、');
const caption=x=>[x.museum,year(x)].filter(present).join('　·　');
const textValue=value=>value===null||value===undefined?'未提供':typeof value==='object'?JSON.stringify(value,null,2):String(value);
const fieldsHTML=fields=>`<dl class="object-fields">${fields.map(([key,value])=>`<dt>${h(key)}</dt><dd>${h(textValue(value))}</dd>`).join('')}</dl>`;

export class ObjectDrawer{
  constructor({lookup,onLocate=null,canLocate=()=>true}){
    this.lookup=lookup;this.onLocate=onLocate;this.canLocate=canLocate;this.sequence=[];this.compared=new Map();this.ticket=0;
    this.el=document.createElement('aside');this.el.className='object-drawer';this.el.hidden=true;
    this.el.setAttribute('role','dialog');this.el.setAttribute('aria-label','文物完整信息');this.el.setAttribute('aria-modal','false');
    this.el.addEventListener('click',e=>this.click(e));document.body.append(this.el);
    this.tray=document.createElement('div');this.tray.className='comparison-tray';this.tray.hidden=true;document.body.append(this.tray);
    this.tray.addEventListener('click',e=>{if(e.target.closest('[data-compare-open]'))this.showComparison();if(e.target.closest('[data-compare-clear]')){this.compared.clear();this.updateTray();this.updateCompareButton();}});
    this.comparison=document.createElement('dialog');this.comparison.className='object-comparison';document.body.append(this.comparison);
    this.comparison.addEventListener('click',e=>{
      const r=this.comparison.getBoundingClientRect();
      if(e.target.closest('[data-comparison-close]')||e.target===this.comparison&&
        (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))this.comparison.close();
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!this.comparison.open&&!this.el.hidden){e.preventDefault();this.close();}});
    document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){document.body.append(this.el,this.tray,this.comparison);}});
  }
  setSequence(items){this.sequence=items.map(x=>x.id);}
  open(id){
    const x=this.lookup(id);if(!x)return;
    if(this.el.hidden)this.returnFocus=document.activeElement;
    this.current=x;this.ticket++;this.tab='info';this.photoIndex=0;
    if(document.fullscreenElement)document.fullscreenElement.append(this.el,this.tray,this.comparison);
    this.el.hidden=false;this.render();this.el.querySelector('[data-drawer-close]').focus({preventScroll:true});
  }
  close(){if(this.el.hidden)return;this.ticket++;this.el.hidden=true;this.returnFocus?.isConnected&&this.returnFocus.focus({preventScroll:true});}
  render(){
    const x=this.current,index=this.sequence.indexOf(x.id);
    this.el.innerHTML=`<header class="object-drawer-header"><div><span class="object-kicker">${x.id.startsWith('cv-')?'馆藏图录':'补充馆藏'}　/　${h(x.mainId||x.id)}</span><h2>${h(x.title)}</h2><p>${h(caption(x))}</p></div><button class="icon-button" data-drawer-close aria-label="关闭文物详情">×</button></header>
      <div class="object-paging"><button data-drawer-prev ${index<=0?'disabled':''}>← 上一条</button><span>${index>=0?`${index+1} / ${this.sequence.length.toLocaleString()}`:'文物档案'}</span><button data-drawer-next ${index<0||index>=this.sequence.length-1?'disabled':''}>下一条 →</button></div>
      <div class="object-tabs" role="tablist" aria-label="文物资料"><button id="object-tab-info" data-drawer-tab="info" role="tab" aria-controls="object-tab-content" aria-selected="${this.tab==='info'}">文物信息</button><button id="object-tab-raw" data-drawer-tab="raw" role="tab" aria-controls="object-tab-content" aria-selected="${this.tab==='raw'}">全部原始字段</button></div>
      <div class="object-drawer-body" id="object-tab-content" role="tabpanel" aria-labelledby="object-tab-${this.tab}"></div><footer class="object-drawer-actions"><button class="button secondary" data-drawer-compare>${this.compared.has(x.id)?'移出比较':'加入比较'}</button>${this.onLocate?`<button class="button secondary" data-drawer-locate ${this.canLocate(x.id)?'':'disabled'}>${this.canLocate(x.id)?'在图卷中定位':'补充研究档案'}</button>`:''}<span class="drawer-message" role="status"></span></footer>`;
    this.renderTab();
  }
  renderTab(){
    const x=this.current,body=this.el.querySelector('.object-drawer-body');
    this.el.querySelectorAll('[data-drawer-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.drawerTab===this.tab));
    body.setAttribute('aria-labelledby',`object-tab-${this.tab}`);body.scrollTop=0;
    if(this.tab==='raw'){body.innerHTML='<p role="status">正在读取全部原始字段…</p>';this.loadRaw();return;}
    const images=x.images?.length?x.images:[{image:x.image,original:x.image,thumbnail:x.thumbnail}];
    const photo=images[this.photoIndex]||images[0];
    const fields=[['材质',medium(x)],['工艺',technique(x)],['纹样线索',marks(x)],['来源地',x.region],['原名',x.originalTitle!==x.title?x.originalTitle:''],['馆藏编号',x.accession]].filter(([,v])=>present(v));
    const summary=x.summary?.replace(/^(?:没有作品描述|Bandstatus)\s*[:：]\s*/i,'').trim();
    const fragment=/^(片段|碎片|残片)[。.]?$/.test(summary);
    if(fragment)fields.unshift(['保存形态','残片']);
    body.innerHTML=`${photo.image?`<a class="object-full-image" href="${h(photo.original||photo.image)}" target="_blank" rel="noopener"><img src="${h(photo.image)}" alt="${h(x.title)}完整图片"><span>查看原图 ↗</span></a>`:'<div class="object-no-image"><span class="object-no-image-seal">图像未接入</span><p>此记录为补充研究档案，器物图像未接入本项目；可在「全部原始字段」查看馆方资料，或通过下方来源链接查阅原出处。</p></div>'}
      ${images.length>1?`<div class="object-photo-strip" aria-label="关联图像">${images.map((im,i)=>`<button data-drawer-photo="${i}" aria-pressed="${i===this.photoIndex}"><img src="${h(im.thumbnail||im.image)}" alt="图像${i+1}"></button>`).join('')}</div>`:''}
      ${summary&&!fragment&&summary!==x.title?`<section class="object-description"><h3>馆藏简述</h3><p>${h(summary)}</p></section>`:''}
      ${fieldsHTML(fields)}
      ${x.material==='陶瓷' && x.motifEvidence?.length ? `<details class="object-notes"><summary>纹样出处</summary>${fieldsHTML(x.motifEvidence.map(({motif,hits})=>[motif,hits.map(hit=>hit.field.split('_')[0].replace('Metadata','主题词')+' · '+hit.term).join(' / ')]))}</details>` : ''}
      <details class="object-notes"><summary>编目与整理说明</summary><p>${h(x.annotation)}</p><p>${h(x.dateNote)}</p>${fieldsHTML(Object.entries(x))}</details>
      <section class="object-rights"><h3>图像与来源</h3><p>${h(x.rights||'未提供')}</p>${x.source?`<a class="text-link" href="${h(x.source)}" target="_blank" rel="noopener">馆方原始记录 ↗</a>`:''}${x.id.startsWith('cv-')?`<a class="text-link" href="data/records/${h(x.id)}.json" target="_blank" rel="noopener">原始数据文件 ↗</a>`:''}</section>`;
  }
  async loadRaw(){
    const x=this.current,ticket=++this.ticket;
    try{
      let raw=x;
      if(x.id.startsWith('cv-')){
        if(!rawCache.has(x.id))rawCache.set(x.id,fetch(`data/records/${encodeURIComponent(x.id)}.json`).then(r=>{if(!r.ok)throw Error('读取失败');return r.json();}).catch(error=>{rawCache.delete(x.id);throw error;}));
        raw=await rawCache.get(x.id);
      }
      if(this.el.hidden||this.current.id!==x.id||ticket!==this.ticket||this.tab!=='raw')return;
      this.el.querySelector('.object-drawer-body').innerHTML=`<p class="raw-count">${Object.keys(raw).length} 项原始字段 · 保留原文与缺失标记</p>${fieldsHTML(Object.entries(raw))}`;
    }catch{
      if(!this.el.hidden&&ticket===this.ticket&&this.tab==='raw')this.el.querySelector('.object-drawer-body').innerHTML='<p>原始字段读取失败。</p><button class="button secondary" data-drawer-retry>重新读取</button>';
    }
  }
  click(e){
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.hasAttribute('data-drawer-close'))this.close();
    else if(b.dataset.drawerTab){this.ticket++;this.tab=b.dataset.drawerTab;this.renderTab();}
    else if(b.hasAttribute('data-drawer-retry'))this.loadRaw();
    else if(b.hasAttribute('data-drawer-photo')){this.photoIndex=Number(b.dataset.drawerPhoto);this.renderTab();}
    else if(b.hasAttribute('data-drawer-prev')||b.hasAttribute('data-drawer-next')){
      const index=this.sequence.indexOf(this.current.id)+(b.hasAttribute('data-drawer-prev')?-1:1),id=this.sequence[index];
      if(id){this.open(id);this.onLocate?.(id,false);}
    }else if(b.hasAttribute('data-drawer-locate')){this.onLocate?.(this.current.id,true);this.close();}
    else if(b.hasAttribute('data-drawer-compare')){
      if(this.compared.has(this.current.id))this.compared.delete(this.current.id);
      else if(this.compared.size<4)this.compared.set(this.current.id,this.current);
      else{this.el.querySelector('.drawer-message').textContent='最多比较4条，请先移出一条。';return;}
      this.updateTray();this.updateCompareButton();
    }
  }
  addComparison(id){const x=this.lookup(id);if(!x)return false;if(this.compared.has(id))this.compared.delete(id);else if(this.compared.size<4)this.compared.set(id,x);else return false;this.updateTray();this.updateCompareButton();return true;}
  updateCompareButton(){const b=this.el.querySelector('[data-drawer-compare]');if(b&&this.current)b.textContent=this.compared.has(this.current.id)?'移出比较':'加入比较';}
  updateTray(){
    this.tray.hidden=!this.compared.size;
    this.el.classList.toggle('with-comparison',!!this.compared.size);
    this.tray.innerHTML=`<div class="compare-thumbnails">${[...this.compared.values()].map(x=>x.thumbnail||x.image?`<img src="${h(x.thumbnail||x.image)}" alt="${h(x.title)}">`:`<span class="compare-no-image">${h(x.title.slice(0,2))}</span>`).join('')}</div><span>已选 ${this.compared.size} / 4</span><button class="button" data-compare-open ${this.compared.size<2?'disabled':''}>并置比较</button><button class="icon-button" data-compare-clear aria-label="清空比较">×</button>`;
  }
  showComparison(){
    const items=[...this.compared.values()];if(items.length<2)return;
    const rows=[['材质',medium],['工艺',technique],['年代',year],['收藏机构',x=>x.museum],['来源地',x=>x.region],['纹样线索',marks],['馆藏编号',x=>x.accession],['原名',x=>x.originalTitle]];
    const common=[],different=[];
    for(const [label,get] of rows){
      const values=items.map(get);
      if(!values.some(present))continue;
      if(values.every(v=>v===values[0]))common.push([label,values[0]]);
      else different.push([label,values]);
    }
    this.comparison.style.setProperty('--pieces',items.length);
    this.comparison.setAttribute('aria-label','文物并置比较');
    this.comparison.innerHTML=`<div class="comparison-header"><h2>文物并置比较</h2><button data-comparison-close aria-label="关闭比较">×</button></div>
      <div class="museum-scroll">
        <div class="museum-grid">${items.map(x=>`<figure>${x.image?`<a href="${h(x.images?.[0]?.original||x.image)}" target="_blank" rel="noopener"><img src="${h(x.image)}" alt="${h(x.title)}"></a>`:'<div class="museum-empty">暂无图片</div>'}
          <figcaption>${h(x.title)}<small>${h(x.mainId||x.id)}</small></figcaption></figure>`).join('')}
          ${different.map(([label,values])=>`<div class="museum-label">${label}</div>${values.map(v=>`<div class="museum-value">${present(v)?h(v):'—'}</div>`).join('')}`).join('')}
        </div>
      </div>
      ${common.length?`<div class="museum-common"><strong>共同信息</strong>${common.map(([label,v])=>`<span>${label}　${h(v)}</span>`).join('')}</div>`:''}`;
    this.comparison.showModal();
    this.comparison.scrollTop=0;
  }
}

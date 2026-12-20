import {escapeHTML as h} from './lib.js';
import {CRAFTS,CRAFT_SOURCES,craftRecords} from './craft-model.js';
import {DEMOS,boundedProgress,stageAt,surfaceStudy} from './craft-graphics.js';
import {craftAtlas} from './craft-layout.js';
const asset=name=>`assets/crafts/${name}.png`;
const byId=id=>CRAFTS.find(c=>c.id===id);
const button=(cmd,label,pressed)=>`<button data-craft-act="${cmd}"${pressed===undefined?'':` aria-pressed="${pressed}"`}>${label}</button>`;
const date=x=>x.originalDate?.replace(/_x000D_/g,' ').replace(/\(made\)/g,'').trim()||'年代未详';

export class CraftStudy{
 constructor(rows){this.records=craftRecords(rows.filter(x=>x.material==='陶瓷'));this.selected='paint';this.galleryId='paint';this.progress=1;this.page=0;this.playing=false;}
 get matches(){return this.records.filter(r=>r.crafts.includes(this.selected)).map(r=>r.x)}
 get galleryMatches(){return this.records.filter(r=>!this.galleryId||r.crafts.includes(this.galleryId)).map(r=>r.x)}
 mount(root,onList){
  this.unmount();this.root=root;this.onList=onList;
  this.media=globalThis.matchMedia?.('(max-width: 700px)');this.compact=this.media?.matches??globalThis.innerWidth<=700;
  this.onMedia=()=>{this.compact=this.media.matches;this.stop();this.draw()};this.media?.addEventListener('change',this.onMedia);
  this.events=new AbortController();
  const listen=(name,fn)=>root.addEventListener(name,fn,{signal:this.events.signal});
  listen('click',e=>{
   const el=e.target.closest('[data-craft-act]');
   if(el){e.stopPropagation();this.act(el.dataset.craftAct);return}
   if(e.target.closest('.craft-detail [data-object]'))root.querySelector('.craft-detail').close();
  });
  listen('keydown',e=>{const el=e.target.closest('g[role="button"]');if(el&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();this.act(el.dataset.craftAct)}});
  listen('input',e=>{if(e.target.matches('.craft-progress')){this.stop();this.setProgress(+e.target.value/100)}});
  listen('pointerover',e=>{const el=e.target.closest('[data-craft-family]');if(el&&!el.contains(e.relatedTarget))this.highlight(el.dataset.craftFamily)});
  listen('focusin',e=>this.highlight(e.target.closest('[data-craft-family]')?.dataset.craftFamily));
  listen('pointerout',e=>{const el=e.target.closest('[data-craft-family]');if(el&&!el.contains(e.relatedTarget))this.highlight()});
  listen('focusout',()=>this.highlight());this.draw();
 }
 unmount(){this.stop();this.events?.abort();this.media?.removeEventListener('change',this.onMedia)}
 stop(){
  this.playing=false;if(this.frame)globalThis.cancelAnimationFrame?.(this.frame);this.frame=null;
  const el=this.root?.querySelector('[data-craft-act="play"]');if(el){el.textContent='重演制作 ↻';el.setAttribute('aria-pressed','false')}
 }
 act(cmd){
  const [what,id]=cmd.split(':');
  if(what==='craft'){
   if(!byId(id))return;this.stop();this.selected=id;this.galleryId=id;this.progress=1;this.page=0;this.draw();return;
  }
  if(what==='reset'){this.act('craft:paint');return}
  if(what==='step'){this.stop();this.setProgress([0,.5,1][+id]??1);return}
  if(what==='play'){this.play();return}
  if(what==='gallery'||what==='gallery-more'){this.stop();this.galleryId=this.selected;this.page=0;this.gallery();return}
  if(what==='gallery-back'){this.gallery();return}
  if(what==='gallery-craft'){this.galleryId=id==='all'?null:byId(id)?.id||null;this.page=0;this.gallery();return}
  if(what==='page'){this.page+=+id;this.gallery();return}
  if(what==='evidence'){this.evidence(id);return}
  if(what==='learn'){this.learn(id||this.selected);return}
  if(what==='close'){this.root.querySelector('.craft-detail').close();return}
 }
 draw(){
  const c=byId(this.selected),previousFocus=globalThis.document?.activeElement?.closest('[data-craft-act]')?.dataset.craftAct;
  this.root.innerHTML=`<section class="craft-study craft-atlas-study" style="--craft-accent:${c.color}" aria-label="工艺解码环形图谱">
   <div class="craft-heading"><div class="craft-title"><h2>工艺解码</h2><span>一叶四法</span></div><div class="craft-heading-rule"></div><div class="craft-actions">${button('gallery','馆藏实物 ↗')}${button('learn:'+c.id,'做法与依据')}</div></div>
   <div class="craft-canvas">${craftAtlas(c,{compact:this.compact,progress:this.progress,records:this.records})}</div>
   <div class="craft-controls">${button('play','重演制作 ↻',false)}<label class="craft-progress-control"><span>制作进度</span><input class="craft-progress" aria-label="制作进度" type="range" min="0" max="100" step="1" value="${Math.round(this.progress*100)}"><output class="craft-stage-live" aria-live="polite">${DEMOS[c.id].steps[stageAt(this.progress)]}</output></label></div>
   <dialog class="craft-detail" aria-label="工艺说明与馆藏依据"></dialog></section>`;
  this.onList?.(this.matches);
  if(previousFocus){[...this.root.querySelectorAll('[data-craft-act]')].find(el=>el.dataset.craftAct===previousFocus)?.focus?.({preventScroll:true})}
 }
 setProgress(value){this.progress=boundedProgress(value);this.updateDemo()}
 updateDemo(){
  const c=byId(this.selected),detail=this.root?.querySelector('.craft-section-detail');if(!detail)return;
  detail.innerHTML=surfaceStudy(c.id,this.progress);
  this.root.querySelector('.craft-process-progress').setAttribute('stroke-dasharray',`${this.progress} 1`);
  this.root.querySelectorAll('.craft-step').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===stageAt(this.progress))));
  this.root.querySelector('.craft-progress').value=String(Math.round(this.progress*100));
  const output=this.root.querySelector('.craft-stage-live'),stage=DEMOS[c.id].steps[stageAt(this.progress)];if(output.textContent!==stage)output.textContent=stage;
 }
 play(){
  if(this.playing){this.stop();return}
  if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||typeof globalThis.requestAnimationFrame!=='function'){this.setProgress(1);return}
  this.playing=true;this.setProgress(0);let start;
  const el=this.root.querySelector('[data-craft-act="play"]');el.textContent='暂停演示 Ⅱ';el.setAttribute('aria-pressed','true');
  const tick=now=>{if(!this.playing)return;start??=now;this.setProgress((now-start)/4200);if(this.progress<1)this.frame=requestAnimationFrame(tick);else this.stop()};this.frame=requestAnimationFrame(tick);
 }
 highlight(id){this.root?.querySelectorAll('[data-craft-family]').forEach(el=>el.classList.toggle('is-linked',el.dataset.craftFamily===id))}
 openDialog(html){
  this.stop();const dialog=this.root.querySelector('.craft-detail');dialog.innerHTML=`<div class="craft-dialog-bar">${button('close','关闭 ×')}</div>${html}`;
  if(!dialog.open)dialog.showModal();else dialog.scrollTop=0;
 }
 gallery(){
  const rows=this.galleryMatches,size=8,max=Math.max(0,Math.ceil(rows.length/size)-1);this.page=Math.max(0,Math.min(max,this.page));
  this.openDialog(`<div class="craft-detail-heading"><span>CATALOGUE / 馆藏工艺记载</span><h2>${this.galleryId?byId(this.galleryId).name:'四种工艺'} · 实物对照</h2></div><div class="craft-gallery-tabs">${button('gallery-craft:all','全部',!this.galleryId)}${CRAFTS.map(c=>button('gallery-craft:'+c.id,c.name,this.galleryId===c.id)).join('')}</div><div class="craft-objects">${rows.slice(this.page*size,(this.page+1)*size).map(x=>`<button class="craft-object" data-craft-act="evidence:${h(x.id)}"><img src="${h(x.thumbnail||x.image)}" alt="${h(x.title)}" loading="lazy"><span>${h(x.title)}</span><small>${h(date(x))}</small></button>`).join('')||'<p>当前没有对应馆藏记录。</p>'}</div><div class="craft-gallery-paging">${this.page?button('page:-1','← 上一组'):''}<span>${this.page+1} / ${max+1}</span>${this.page<max?button('page:1','下一组 →'):''}</div><p class="craft-catalogue-note">${rows.length} 条匹配记录，依据馆藏技法字段归类；同一器物可能采用多种做法。示意插画与剖面用于解释原理，不能代替实物的制作记录。</p>`);
 }
 learn(id){
  const c=byId(id);if(!c)return;
  this.openDialog(`<div class="craft-detail-heading"><span>${c.english} / 工艺原理</span><h2>${c.name} · ${DEMOS[id].effect}</h2></div><div class="craft-explain"><figure><img src="${asset('craft-leaf-'+id)}" alt="${c.name}效果插画"><figcaption>生成插画 · ${DEMOS[id].hint}</figcaption></figure><div><h3>怎么做</h3><p>${c.how}</p><h3>适合什么</h3><p>${c.fit}</p><h3>如何理解示意图</h3><p>${c.condition}</p><p>左侧弧带区分四种工具与做法，右侧弧带只表示当前工艺的原理步骤。四种工艺并非连续工序。器表局部和 A—A′ 剖面同步变化，厚度与高低经过夸张，不代表实测尺寸。模制图仅演示模制浅浮雕，镶嵌图以异色泥料为例。</p><div class="craft-source-links">${CRAFT_SOURCES.map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.name} ↗</a>`).join('')}</div></div></div><div class="craft-other-tools">${CRAFTS.map(k=>button('learn:'+k.id,k.name,k===c)).join('')}</div>`);
 }
 evidence(id){
  const r=this.records.find(r=>r.x.id===id);if(!r)return;const x=r.x;
  this.openDialog(`<div class="craft-detail-heading"><span>CATALOGUE / 原始工艺记载</span><h2>${h(x.title)}</h2></div><div class="craft-explain"><figure><img class="craft-real-image" src="${h(x.image)}" alt="${h(x.title)}"><figcaption>${h(x.museum||'')} · ${h(x.accession||x.mainId||'')}</figcaption></figure><div><p>${h(date(x))}</p><div class="craft-evidence-tags">${r.crafts.map(id=>button('learn:'+id,byId(id).name)).join('')}</div><h3>馆藏技法字段</h3><blockquote>${h(x.originalTechnique)}</blockquote><h3>馆藏地点字段</h3><p>${h(x.place||'未提供')}</p>${x.summary?`<details><summary>查看馆藏摘要</summary><p>${h(x.summary)}</p></details>`:''}<div class="craft-source-links">${x.source?`<a href="${h(x.source)}" target="_blank" rel="noopener noreferrer">原馆藏记录 ↗</a>`:''}<button data-object="${h(x.id)}">完整藏品档案 ↗</button></div></div></div><div class="craft-evidence-back">${button('gallery-back','← 返回实物对照')}</div>`);
 }
}

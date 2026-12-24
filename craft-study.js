import {CRAFTS,craftRecords} from './craft-model.js';
import {craftProcess,PROCESS_STAGES} from './craft-process.js';
const byId=id=>CRAFTS.find(c=>c.id===id);

export class CraftStudy{
 constructor(rows){
  this.records=craftRecords(rows.filter(x=>x.material==='陶瓷'));
  this.selected='paint';this.phase='decorate';
 }
 get matches(){return this.records.filter(r=>r.crafts.includes(this.selected)).map(r=>r.x)}
 mount(root,onList){
  this.unmount();this.root=root;this.onList=onList;
  this.events=new AbortController();
  root.addEventListener('click',e=>{
   const el=e.target.closest('[data-craft-act]');
   if(el){e.stopPropagation();this.act(el.dataset.craftAct)}
  },{signal:this.events.signal});
  root.addEventListener('keydown',e=>{
   const el=e.target.closest('g[role="button"]');
   if(el&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();this.act(el.dataset.craftAct)}
  },{signal:this.events.signal});
  this.draw();
 }
 unmount(){this.events?.abort()}
 act(cmd){
  const [what,id]=cmd.split(':');
  if(what==='phase'){
   if(!PROCESS_STAGES.some(s=>s.id===id)||this.phase===id)return;
   this.phase=id;this.draw();return;
  }
  if(what==='craft'){
   if(!byId(id))return;
   this.phase='decorate';this.selected=id;this.draw();return;
  }
  if(what==='reset')this.act('craft:paint');
 }
 draw(){
  const c=byId(this.selected),previousFocus=globalThis.document?.activeElement?.closest('[data-craft-act]')?.dataset.craftAct;
  this.root.innerHTML=`<section class="craft-study craft-process-study" style="--craft-accent:${c.color}" aria-label="工艺解码：从泥到瓷">
   <div class="craft-heading"><div class="craft-title"><h2>工艺解码</h2></div></div>
   <div class="craft-canvas">${craftProcess(c,{phase:this.phase})}</div></section>`;
  this.onList?.(this.matches);
  if(previousFocus)[...this.root.querySelectorAll('[data-craft-act]')].find(el=>el.dataset.craftAct===previousFocus)?.focus?.({preventScroll:true});
 }
}

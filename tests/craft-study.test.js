import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {parseHTML} from 'linkedom';
import {CraftStudy} from '../craft-study.js';
import {CRAFTS} from '../craft-model.js';
import {PROCESS_SCENES,DECORATION_STEPS} from '../craft-process.js';
const rows=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url)));
function fixture(run){
 const {window,document}=parseHTML('<html><body><main></main></body></html>');
 const previous=globalThis.document;globalThis.document=document;
 const root=document.querySelector('main'),study=new CraftStudy(rows);let selected=[];
 const click=(cmd,scope='')=>{const el=root.querySelector(`${scope} [data-craft-act="${cmd}"]`.trim());assert.ok(el,cmd);el.dispatchEvent(new window.Event('click',{bubbles:true}))};
 try{study.mount(root,records=>selected=records);run({window,root,study,click,selected:()=>selected})}
 finally{study.unmount();globalThis.document=previous}
}
test('三段半瓶切换保留相同器形和图片尺寸，移除全部辅助标题与底部控件',()=>fixture(({root,study,click})=>{
 const shape=()=>[...root.querySelectorAll('.craft-vase')].map(el=>({viewBox:el.getAttribute('viewBox'),image:el.querySelector('image').outerHTML}));
 const initial=shape();
 const removed='.craft-process-intro,.craft-stage-analysis,.craft-sequence,.craft-decoration-reading,.craft-section-detail,.craft-controls,.craft-illustration-note,.craft-actions,.craft-vessel-heading,.craft-vessel-foot,.craft-action-icon,.craft-scene-note';
 for(const phase of ['form','decorate','fire']){
  click('phase:'+phase,'.craft-phase-labels');assert.equal(study.phase,phase);assert.deepEqual(shape(),initial);
  assert.equal(root.querySelectorAll(removed).length,0);
  assert.equal(root.querySelectorAll('dialog,input[type=range],.craft-step[role=button],.craft-scene[data-craft-act]').length,0);
  assert.ok(!root.textContent.includes('如何成为'));assert.equal(root.querySelectorAll('small,.craft-vessel-result p').length,0);
  if(phase==='decorate')assert.equal(root.querySelectorAll('.craft-tool').length,4);
  else{assert.equal(root.querySelectorAll('.craft-scene').length,4);for(const s of PROCESS_SCENES[phase])assert.ok(root.textContent.includes(s.description))}
  for(const el of root.querySelectorAll('img,svg image')){const src=el.getAttribute('src')||el.getAttribute('href');assert.ok(existsSync(new URL('../'+src,import.meta.url)),src)}
 }
}));
test('四种装饰保留切换和具体步骤说明，馆藏筛选回调保持真实记录',()=>fixture(({root,study,click,selected})=>{
 assert.equal(selected().length,289);
 for(const c of CRAFTS){
  click('craft:'+c.id);assert.equal(study.phase,'decorate');assert.equal(study.selected,c.id);
  assert.equal(root.querySelectorAll('.craft-step').length,3);
  assert.equal(root.querySelector('.craft-tool[aria-pressed=true]').dataset.craftAct,'craft:'+c.id);
  for(const s of DECORATION_STEPS[c.id]){assert.ok(root.textContent.includes(s.description));assert.ok(s.description.length>35)}
 }
 assert.equal(selected().length,4);click('phase:form','.craft-phase-labels');click('phase:decorate','.craft-phase-labels');assert.equal(study.selected,'inlay');
 study.act('phase:missing');study.act('craft:missing');assert.equal(study.phase,'decorate');assert.equal(study.selected,'inlay');
 assert.ok(!/NaN|undefined|Infinity/.test(root.innerHTML));
}));
test('瓶身分区支持键盘切换，重新挂载保留工序与所选装饰',()=>fixture(({window,root,study,click})=>{
 click('craft:incise');
 for(const [phase,key] of [['form','Enter'],['fire',' '],['decorate','Enter']]){
  const event=new window.Event('keydown',{bubbles:true});event.key=key;
  root.querySelector('.craft-vase-zone[data-craft-act="phase:'+phase+'"]').dispatchEvent(event);assert.equal(study.phase,phase);
 }
 study.unmount();study.mount(root,()=>{});assert.equal(study.phase,'decorate');assert.equal(study.selected,'incise');
}));

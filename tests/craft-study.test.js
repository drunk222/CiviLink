import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {parseHTML} from 'linkedom';
import {CraftStudy} from '../craft-study.js';
import {CRAFTS} from '../craft-model.js';
import {DEMOS,boundedProgress,stageAt,surfaceStudy,crossSection,polar,arc} from '../craft-graphics.js';
import {proofRecords} from '../craft-layout.js';
const rows=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url))).filter(x=>x.material==='陶瓷');

test('环形图谱：稳定构图、工具联动、SVG 制作进度、实物依据与切页生命周期',()=>{
 const {window,document,HTMLElement}=parseHTML('<html><body><main></main></body></html>');
 const previous=Object.fromEntries(['document','innerWidth','requestAnimationFrame','cancelAnimationFrame'].map(k=>[k,globalThis[k]]));
 Object.assign(globalThis,{document,innerWidth:1440});
 HTMLElement.prototype.showModal=function(){this.open=true};HTMLElement.prototype.close=function(){this.open=false};
 const root=document.querySelector('main'),study=new CraftStudy(rows);let selected=[];
 const click=cmd=>{const el=root.querySelector(`[data-craft-act="${cmd}"]`);assert.ok(el,cmd);el.dispatchEvent(new window.Event('click',{bubbles:true}))};
 try{
  study.mount(root,records=>selected=records);
  assert.equal(selected.length,289);assert.equal(root.querySelectorAll('.craft-tool').length,4);assert.equal(root.querySelectorAll('.craft-leaf').length,4);
  assert.equal(root.querySelectorAll('.craft-central-figure image').length,1);assert.equal(root.querySelector('.craft-central-figure image').getAttribute('width'),'270');
  assert.ok([...root.querySelectorAll('.craft-leaf image')].every(el=>+el.getAttribute('width')<=80));
  assert.equal(root.querySelectorAll('.craft-proof').length,3);assert.equal(root.querySelectorAll('.craft-section-comparison,.craft-cell,.craft-timeline,.craft-demo-art').length,0);
  for(const c of CRAFTS)for(const name of [c.image,c.scene,'craft-leaf-'+c.id])assert.ok(existsSync(new URL(`../assets/crafts/${name}.png`,import.meta.url)));
  const hover=new window.Event('pointerover',{bubbles:true});root.querySelector('.craft-leaf').dispatchEvent(hover);
  assert.equal(root.querySelectorAll('.is-linked').length,2);
  const viewBox=root.querySelector('svg').getAttribute('viewBox');
  click('craft:inlay');assert.equal(selected.length,4);assert.equal(root.querySelectorAll('.craft-step').length,3);
  assert.equal(root.querySelector('svg').getAttribute('viewBox'),viewBox);
  assert.equal(root.querySelector('.craft-tool[aria-pressed=true]').dataset.craftAct,'craft:inlay');
  click('step:0');assert.equal(study.progress,0);assert.equal(root.querySelectorAll('.craft-section-fill').length,0);
  click('step:1');assert.equal(study.progress,.5);assert.ok(root.querySelector('.craft-section-fill'));assert.equal(root.querySelector('.craft-stage-live').textContent,'填入异色泥');
  const slider=root.querySelector('.craft-progress');slider.value='100';slider.dispatchEvent(new window.Event('input',{bubbles:true}));
  assert.equal(study.progress,1);assert.equal(root.querySelector('.craft-section-fill').dataset.flush,'true');
  assert.equal(root.querySelector('.craft-section-detail .craft-section').dataset.progress,'1');
  assert.equal(root.querySelector('.craft-step[aria-pressed=true]').dataset.craftAct,'step:2');
  const mainImage=root.querySelector('.craft-central-figure image').getAttribute('href');click('step:1');assert.equal(root.querySelector('.craft-central-figure image').getAttribute('href'),mainImage);
  const key=new window.Event('keydown',{bubbles:true});key.key='Enter';root.querySelector('[data-craft-act="craft:paint"]').dispatchEvent(key);
  assert.equal(selected.length,289);assert.equal(root.querySelector('.craft-surface-study').dataset.kind,'surface');
  let frame,cancelled=0;globalThis.requestAnimationFrame=fn=>(frame=fn,17);globalThis.cancelAnimationFrame=()=>cancelled++;
  click('play');assert.equal(study.playing,true);frame(0);frame(2100);assert.equal(study.progress,.5);
  click('play');assert.equal(study.playing,false);assert.ok(cancelled>0);
  click('craft:inlay');click('gallery');assert.equal(root.querySelectorAll('.craft-object').length,4);assert.equal(root.querySelector('.craft-detail').open,true);
  const id=selected[0].id;click('evidence:'+id);assert.match(root.querySelector('blockquote').textContent,/inlaid|inlay/);
  assert.ok(root.querySelector('.craft-detail [data-object]'));click('gallery');click('gallery-craft:paint');
  assert.equal(selected.length,4);assert.equal(study.selected,'inlay');assert.equal(study.galleryMatches.length,289);assert.equal(root.querySelectorAll('.craft-object').length,8);
  const first=root.querySelector('.craft-object').dataset.craftAct;click('page:1');assert.notEqual(root.querySelector('.craft-object').dataset.craftAct,first);
  click('page:-1');assert.equal(root.querySelector('.craft-object').dataset.craftAct,first);click('close');
  click('learn:inlay');click('learn:mould');assert.match(root.querySelector('.craft-detail').textContent,/模制|浅浮雕/);assert.equal(root.querySelectorAll('.craft-source-links a').length,2);
  click('close');click('step:1');study.unmount();study.mount(root,records=>selected=records);
  assert.equal(study.progress,.5);assert.equal(selected.length,4);
  click('gallery');click('gallery-craft:all');assert.equal(study.galleryMatches.length,404);click('close');
  click('craft:paint');assert.equal(selected.length,289);assert.equal(root.querySelectorAll('.craft-leaf').length,4);
  globalThis.innerWidth=390;study.mount(root,()=>{});assert.equal(root.querySelector('.craft-graph').getAttribute('viewBox'),'0 0 760 1770');
  click('craft:incise');assert.equal(root.querySelector('.craft-graph').getAttribute('viewBox'),'0 0 760 1770');
  assert.ok(!/NaN|undefined|Infinity/.test(root.innerHTML));
 }finally{study.unmount();Object.assign(globalThis,previous)}
});

test('SVG 剖面编码四种不同器表变化，所有中间状态保持有限值',()=>{
 assert.equal(boundedProgress(-4),0);assert.equal(boundedProgress(7),1);assert.equal(boundedProgress(NaN),1);
 assert.deepEqual([0,.5,1].map(stageAt),[0,1,2]);
 const finals=new Set();
 for(const c of CRAFTS){
  finals.add(crossSection(c.id));assert.equal(DEMOS[c.id].steps.length,3);
  assert.notEqual(crossSection(c.id,0),crossSection(c.id,1));
  for(const p of [0,.1,.33,.5,.66,.9,1]){
   const html=surfaceStudy(c.id,p);
   assert.ok(!/NaN|undefined|Infinity/.test(html));
   assert.match(html,new RegExp('data-kind="'+DEMOS[c.id].kind+'"'));
  }
 }
 assert.equal(finals.size,4);
 assert.match(crossSection('paint'),/craft-section-pigment/);
 assert.ok(!crossSection('paint',0).includes('craft-section-pigment'));
 assert.match(crossSection('incise'),/L164 217/);
 assert.match(crossSection('mould'),/C148 194 194 187 206 209/);
 assert.match(crossSection('inlay'),/data-flush="true"/);
 for(const a of [-248,-163,-58,0,58,72]){const p=polar(450,270,203,a);assert.ok(Math.abs((p.x-450)**2+(p.y-270)**2-203**2)<1);assert.ok(!/NaN|undefined/.test(arc(450,270,203,a,a+30)))}
});

test('图谱实物印证只使用当前陶瓷技法下的真实唯一记录',()=>{
 const all=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url))),study=new CraftStudy(all);
 assert.equal(study.records.length,404);
 for(const c of CRAFTS){const proofs=proofRecords(study.records,c);assert.equal(proofs.length,3);assert.equal(new Set(proofs.map(r=>r.x.id)).size,3);for(const r of proofs){assert.equal(r.x.material,'陶瓷');assert.ok(r.crafts.includes(c.id));assert.ok(existsSync(new URL('../'+r.x.thumbnail,import.meta.url)))}}
});

// Real records and DOM interactions; browser geometry is tested separately.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {parseHTML} from 'linkedom';
import {CraftStudy} from '../craft-study.js';
import {CRAFTS} from '../craft-model.js';
const rows=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url))).filter(x=>x.material==='陶瓷');

test('工艺工作台使用真实记录完成节点、共现、年代与依据联动',()=>{
 const {window,document,HTMLElement,Element}=parseHTML('<html><body><main></main></body></html>');
 const previous=Object.fromEntries(['document','CSS','innerWidth','innerHeight'].map(k=>[k,globalThis[k]]));
 Object.assign(globalThis,{document,CSS:{escape:String},innerWidth:1440,innerHeight:900});
 Element.prototype.focus=function(){Object.defineProperty(document,'activeElement',{value:this,configurable:true})};
 Element.prototype.getBoundingClientRect=()=>({left:0,top:0,width:120,height:100,bottom:100});
 HTMLElement.prototype.showModal=function(){this.open=true};HTMLElement.prototype.close=function(){this.open=false};
 const root=document.querySelector('main'),study=new CraftStudy(rows);let selected=[];
 const click=cmd=>{const el=root.querySelector(`[data-craft-act="${cmd}"]`);assert.ok(el,cmd);el.dispatchEvent(new window.Event('click',{bubbles:true}))};
 try{
  study.mount(root,records=>selected=records);
  assert.equal(selected.length,404);assert.equal(root.querySelectorAll('.craft-tool').length,4);assert.equal(root.querySelectorAll('.craft-cell').length,16);
  for(const c of CRAFTS)assert.ok(existsSync(new URL(`../assets/crafts/${c.image}.png`,import.meta.url)));
  click('craft:inlay');assert.equal(selected.length,4);assert.equal(root.querySelectorAll('.craft-object').length,4);
  assert.equal(root.querySelector('[data-craft-act="craft:inlay"]').getAttribute('aria-pressed'),'true');
  assert.ok(root.querySelectorAll('.craft-link.is-dim').length>0);
  const id=selected[0].id;click('evidence:'+id);
  assert.equal(root.querySelector('.craft-detail').open,true);assert.match(root.querySelector('.craft-detail blockquote').textContent,/inlaid|inlay/);
  assert.ok(root.querySelector('.craft-detail [data-object]'));
  click('learn:inlay');assert.match(root.querySelector('.craft-detail').textContent,/填入|镶嵌/);
  assert.equal(root.querySelectorAll('.craft-detail .craft-source-links a').length,2);
  root.querySelector('.craft-detail').close();
  click('pair:paint,incise');assert.equal(selected.length,6);assert.match(root.querySelector('.craft-reading').textContent,/同时明确记载/);
  assert.ok(selected.every(x=>/paint/.test(x.originalTechnique)&&/incis/.test(x.originalTechnique)));
  click('pair:paint,inlay');assert.equal(selected.length,0);assert.ok(root.querySelector('.craft-empty'));
  click('reset');assert.equal(selected.length,404);
  const key=new window.Event('keydown',{bubbles:true});key.key='Enter';root.querySelector('[data-craft-act="effect:gesture"]').dispatchEvent(key);
  assert.equal(selected.length,346);
  root.querySelector('[data-craft-year="from"]').value='1700';root.querySelector('[data-craft-year="to"]').value='1800';click('apply-years');
  assert.ok(selected.length>0&&selected.length<346);assert.ok(selected.every(x=>(x.start+x.end)/2>=1700&&(x.start+x.end)/2<=1800));
  assert.match(root.querySelector('.craft-time-label').textContent,/1700—1800/);
  click('time-reset');assert.equal(selected.length,346);
  click('undated');assert.equal(selected.length,0);assert.ok(root.querySelector('.craft-empty'));click('undated');assert.equal(selected.length,346);
  click('reset');click('page:1');assert.equal(study.page,1);assert.equal(root.querySelectorAll('.craft-object').length,12);
  click('page:-1');assert.equal(study.page,0);
  assert.ok(!/NaN|undefined|Infinity/.test(root.textContent));
 }finally{study.unmount();Object.assign(globalThis,previous)}
});

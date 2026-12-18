import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {profiles} from '../ceramic-profiles.js';
import data from '../ceramic-data.js';
import {period} from '../ceramics.js';
const rows=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url))).filter(x=>x.material==='陶瓷');
test('形谱逐条覆盖陶瓷记录，独立保留缺失年代',()=>{
 assert.equal(rows.length,1211);
 assert.deepEqual(new Set(Object.keys(data)),new Set(rows.map(x=>x.mainId)));
 assert.equal(rows.filter(x=>period(x)===8).length,3);
 assert.equal(rows.filter(x=>x.motifs.includes('花卉')).length,175);
 assert.equal(period({start:960,end:1279}),3);
 assert.equal(period({start:1280,end:1280}),4);
});
test('十件对读样本均有实物图和厘米高度',()=>{
 assert.equal(new Set(profiles.map(p=>p[0])).size,10);
 for(const [id,,,,,y1,y2,path] of profiles){
  assert.ok(rows.find(x=>+x.mainId===id)?.image);
  assert.equal(data[id][0],'瓶');
  assert.ok(data[id][1]>0&&y1<y2&&path.endsWith('Z'));
 }
});

import {forms,distance,range,quantile} from '../form-model.js';
test('轮廓样本、截面和五段边界可复核',()=>{
 assert.equal(forms.length,52);
 assert.equal(new Set(forms.map(p=>p.id)).size,forms.length);
 for(const p of forms){
  assert.equal(data[p.id][0],'瓶');
  assert.equal(p.w.length,101);
  assert.ok(p.w.every(v=>Number.isFinite(v)&&v>0));
  let last=0;
  for(let k=1;k<=5;k++){
   const [l,h]=range(p,k);
   assert.equal(l,last);assert.ok(h>l);last=h;
   assert.equal(distance(p,p,k),0);
   assert.equal(distance(p,forms[0],k),distance(forms[0],p,k));
  }
  assert.equal(last,100);
 }
 const low=quantile(forms,.25),high=quantile(forms,.75);
 assert.ok(quantile(forms,.5).every((v,i)=>low[i]<=v&&v<=high[i]));
});
test('四类实测尺寸与花卉检索',()=>{
 const sample=rows.filter(x=>['瓶','碗','盘碟','壶罐'].includes(data[x.mainId][0])&&data[x.mainId][1]&&data[x.mainId][2]);
 assert.equal(sample.length,217);
 assert.equal(rows.filter(x=>data[x.mainId][0]==='瓶'&&x.motifs.includes('花卉')).length,39);
});

import {countBowls,inWreck} from '../camau.js';
import measures from '../camau-data.js';
test('沉船组采用不同馆藏号，筛选时分子和分母同步变化',()=>{
 const group=rows.filter(inWreck);
 assert.equal(new Set(group.map(x=>x.accession)).size,85);
 assert.deepEqual(countBowls(rows,false),[86,181]);
 assert.deepEqual(countBowls(rows,true),[1,96]);
 assert.ok(group.every(x=>x.summary.toLowerCase().includes('ca mau')&&x.motifs.includes('人物')));
});
test('色环的二十四个扇区与整幅读数一致',()=>{
 assert.equal(Object.keys(measures).length,85);
 for(const [u,v,r,p,angles,rgb] of Object.values(measures)){
  assert.ok(u-r>0&&u+r<400&&v-r>0&&v+r<300);
  assert.equal(angles.length,24);
  assert.ok(angles.every(x=>x>=0&&x<=100));
  assert.ok(Math.abs(angles.reduce((a,b)=>a+b,0)/24-p)<0.3);
  assert.ok(rgb.every(x=>x>=0&&x<=255));
 }
});

import {align,compareAll} from '../ceramic-distance.js';
test('按 15 度步长对齐青花方向，覆盖全部无序对',()=>{
 assert.deepEqual(align([4,1,2,3],[3,4,1,2]),{score:0,offset:1});
 assert.equal(align([1,1],[4,4]).score,3);
 const pairs=compareAll(measures);
 assert.equal(new Set(pairs.map(p=>p.a+'-'+p.b)).size,3570);
 assert.ok(pairs.every((p,i)=>p.a!==p.b&&Number.isFinite(p.score)&&(!i||pairs[i-1].score<=p.score)));
});

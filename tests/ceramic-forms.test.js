import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {profiles} from '../ceramic-profiles.js';
import data from '../ceramic-data.js';
import {period} from '../ceramics.js';
const rows=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url))).filter(x=>x.material==='陶瓷');
test('形谱逐条覆盖陶瓷记录，独立保留缺失年代',()=>{
 assert.equal(rows.length,1279);
 assert.deepEqual(new Set(Object.keys(data)),new Set(rows.map(x=>x.mainId)));
 assert.equal(rows.filter(x=>period(x)===8).length,3);
 assert.equal(rows.filter(x=>x.motifs.includes('花卉')).length,178);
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

import {forms,distance,range,quantile,metricSummary,percentile,formEra,eras} from '../form-model.js';
import {readingText,catalogueExamples} from '../form-reading.js';
import {dimensionLines,measureValue,compareMeasurement} from '../form-measurements.js';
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
 assert.equal(sample.length,229);
 assert.equal(rows.filter(x=>data[x.mainId][0]==='瓶'&&x.motifs.includes('花卉')).length,39);
});

test('范围带采用插值四分位数，稀少样本不冒充时期分布',()=>{
 assert.equal(percentile([],0.5),null);
 assert.equal(percentile([40,10,30,20],.25),17.5);
 const measured=forms.map(p=>({...p,group:formEra(rows.find(x=>+x.mainId===p.id))}));
 for(let g=0;g<6;g++)for(let k=0;k<6;k++){
  const group=measured.filter(p=>p.group===g),s=metricSummary(group,k);
  assert.ok(s.low<=s.mid&&s.mid<=s.high);
  const text=readingText(group,k,[g],measured);
  assert.ok(!/NaN|undefined|Infinity/.test(text));
  if(s.count<5)assert.match(text,/逐件|样本较少/);
 }
 assert.equal(formEra(rows.find(x=>x.mainId==='240')),3,'后期装配时间不能改变制作时期');
 assert.deepEqual(eras,['宋以前','宋','元','明','清','民国及以后']);
 assert.equal(catalogueExamples.length,6);
 assert.ok(catalogueExamples.every(x=>x.rights==='Public Domain'&&x.source.includes('metmuseum.org')));
});

test('对读尺寸线对应实物测量端点，口部使用倍数、腹部使用位置',()=>{
 for(const p of forms){
  const mouth=dimensionLines(p,1);
  assert.equal(mouth[0].to-mouth[0].from,2*p.r[0]);
  assert.equal(mouth[1].to-mouth[1].from,2*p.r[1]);
  assert.equal(mouth[0].y,p.y[0]);assert.equal(mouth[1].y,p.y[1]);
  assert.match(measureValue(p,1),/倍$/);assert.ok(!measureValue(p,1).includes('%'));
  for(const [k,a,b] of [[2,1,2],[3,2,3],[5,5,6]]){
   const line=dimensionLines(p,k).find(d=>d.x===48);
   assert.equal(line.from,p.y[a]);assert.equal(line.to,p.y[b]);
   assert.ok(Math.abs((line.to-line.from)-p.metrics[k])<1e-9);
  }
  const belly=dimensionLines(p,4).find(d=>d.x===48);
  assert.equal(belly.from,0);assert.equal(belly.to,p.y[4]);
 }
 const a={metrics:[50,200,28,12,66,8]},b={metrics:[45,150,23,28,78,6]};
 assert.equal(measureValue(a,1),'2 倍');
 assert.equal(compareMeasurement(a,b,2),'左器颈部相对更长');
 assert.equal(compareMeasurement(a,b,4),'右器最宽处相对更靠下');
 assert.equal(compareMeasurement(a,a,2),'两器的相对颈长接近');
});

import {countBowls,inWreck} from '../camau.js';
import measures from '../camau-data.js';
test('沉船组采用不同馆藏号，筛选时分子和分母同步变化',()=>{
 const group=rows.filter(inWreck);
 assert.equal(new Set(group.map(x=>x.accession)).size,85);
 assert.deepEqual(countBowls(rows,false),[87,192]);
 assert.deepEqual(countBowls(rows,true),[2,107]);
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

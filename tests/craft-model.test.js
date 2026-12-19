import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CRAFTS,CRAFT_EFFECTS,CRAFT_USES,CRAFT_ROUTES,craftRecords,craftMatrix,filterCraftRecords,techniqueIds,craftYear} from '../craft-model.js';
const rows=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url))).filter(x=>x.material==='陶瓷');
const records=craftRecords(rows);

test('工艺分类保留多标签、缺失值，词边界避免误认未绘制或中文误译',()=>{
 assert.deepEqual(techniqueIds({originalTechnique:'unpainted;inlaid | 彩绘'}),['inlay']);
 assert.deepEqual(techniqueIds({originalTechnique:'MOLDED;incised;painting | 原字段'}),['paint','incise','mould']);
 assert.deepEqual(techniqueIds({originalTechnique:null}),[]);
 assert.deepEqual(techniqueIds({originalTechnique:'carved | 雕刻'}),[]);
 assert.equal(craftYear({start:null,end:null}),null);
 assert.equal(craftYear({start:-200,end:-100}),-150);
 assert.equal(craftRecords([...rows,...rows]).length,records.length);
});
test('真实数据的共现矩阵与去重集合交集一致',()=>{
 assert.equal(records.length,404);
 const matrix=craftMatrix(records);
 assert.deepEqual(matrix.map((row,i)=>row[i]),[289,63,64,4]);
 assert.equal(records.filter(r=>r.crafts.length>1).length,16);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const expected=filterCraftRecords(records,{crafts:[CRAFTS[i].id,CRAFTS[j].id],all:true});
  assert.equal(matrix[i][j],expected.length);
  assert.equal(matrix[i][j],matrix[j][i]);
 }
 assert.equal(matrix[0][1],6);
 assert.equal(matrix[0][3],0);
});
test('年份筛选对各视图使用同一范围，缺失年代不混入公元零年',()=>{
 const sample=[{year:null,crafts:['paint']},{year:0,crafts:['paint']},{year:1500,crafts:['paint','mould']},{year:1800,crafts:['incise']}];
 assert.equal(filterCraftRecords(sample,{range:[0,1500]}).length,2);
 assert.equal(filterCraftRecords(sample,{undated:true}).length,1);
 assert.equal(filterCraftRecords(sample,{crafts:['paint','mould'],all:true,range:[1500,1700]}).length,1);
 assert.equal(filterCraftRecords(sample,{crafts:['paint','incise']}).length,4);
 assert.equal(filterCraftRecords(sample,{crafts:['inlay']}).length,0);
});
test('每条解释路径都有有效的工艺、特性和适用方向，知识关系不捏造权重',()=>{
 for(const route of CRAFT_ROUTES){
  assert.ok(CRAFTS.some(x=>x.id===route.craft));assert.ok(CRAFT_EFFECTS.some(x=>x.id===route.effect));assert.ok(CRAFT_USES.some(x=>x.id===route.use));
  assert.ok(route.why);assert.equal(route.weight,undefined);
 }
});

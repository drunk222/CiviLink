import test from 'node:test';
import assert from 'node:assert/strict';
import {atlases,partKeys,vesselGlyph} from '../vessel-atlas.js';
import data from '../ceramic-data.js';

for(const [type,atlas] of atlases.entries()){
  if(!type)continue;
  test(atlas.name+' · 形态编码、样本归属与独立图标',()=>{
    const seen=new Set();
    assert.equal(atlas.labels.length,atlas.parts.length*3);
    assert.equal(atlas.notes.length,atlas.labels.length);
    for(const [id,code] of Object.entries(atlas.codes)){
      assert.equal(data[id]?.[0],atlas.name,id);
      assert.match(code,/^[012-]+$/);
      assert.equal(code.length,atlas.parts.length);
      const keys=partKeys(code);
      assert.ok(keys.some(k=>k!==null));
      keys.forEach((k,p)=>{
        if(code[p]==='-')assert.equal(k,null);
        else {assert.equal(Math.floor(k/3),p);seen.add(k)}
      });
    }
    assert.equal(seen.size,atlas.labels.length);
    const glyphs=atlas.labels.map((_,i)=>vesselGlyph(type,i,false));
    assert.equal(new Set(glyphs).size,atlas.labels.length);
    assert.doesNotMatch(glyphs.join(''),/NaN|undefined/);
  })
}

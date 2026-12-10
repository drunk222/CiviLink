import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PATTERN_RELATIONS,LINEAGE_MOTIFS,lineageLayout} from '../pattern-lineage.js';
test('every ribbon resolves to a sourced object and shared motifs conserve their relationships',()=>{
  const history=JSON.parse(fs.readFileSync(new URL('../data/history-archives.json',import.meta.url)));
  const objectIds=new Set(history.patternStudies.map(s=>s.objectId));
  assert.equal(PATTERN_RELATIONS.length,7);assert.equal(new Set(PATTERN_RELATIONS.filter(e=>e.origin==='china').map(e=>e.motif)).size,4);
  for(const e of PATTERN_RELATIONS){assert.ok(objectIds.has(e.object));assert.ok(LINEAGE_MOTIFS.some(m=>m.id===e.motif));assert.ok(history.sources.some(s=>s.id===e.object));}
  const edges=lineageLayout();assert.equal(edges.length,7);assert.equal(edges.filter(e=>e.motif==='waves').length,2);
  for(const edge of edges){assert.equal(edge.thickness,20);assert.ok([edge.from,edge.middle,edge.to].every(Number.isFinite));}
  for(const key of ['origin','motif','object'])for(const value of new Set(edges.map(e=>e[key]))){
    const subset=edges.filter(e=>e[key]===value),position=key==='origin'?'from':key==='motif'?'middle':'to';
    const sorted=subset.map(e=>e[position]).sort((a,b)=>a-b);for(let i=1;i<sorted.length;i++)assert.ok(sorted[i]-sorted[i-1]>=20);
  }
});
